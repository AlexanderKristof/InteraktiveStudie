/* Egyetem: Differenciálegyenletek (BSc) – szakszótár. */
(function () {
  var T = 'class="svg-text"', M = 'class="svg-muted"', LN = 'class="svg-line"';

  /* ---------- rajzsegédek ---------- */
  function r1(v) { return Math.round(v * 10) / 10; }
  // Matematikai koordináták → képpont (x0..x1, y0..y1 a [L, L+W] × [Tp, Tp+H] téglalapra).
  function frame(x0, x1, y0, y1, L, Tp, W, H) {
    return {
      X: function (x) { return r1(L + (x - x0) / (x1 - x0) * W); },
      Y: function (y) { return r1(Tp + (y1 - y) / (y1 - y0) * H); }
    };
  }
  // Függvénygörbe path-ként; a [ylo, yhi] sávból kilépő részeknél megszakad.
  function curve(fr, fn, a, b, n, ylo, yhi) {
    var d = '', pen = false;
    for (var i = 0; i <= n; i++) {
      var x = a + (b - a) * i / n, y = fn(x);
      if (!isFinite(y) || y < ylo || y > yhi) { pen = false; continue; }
      d += (pen ? 'L' : 'M') + fr.X(x) + ' ' + fr.Y(y) + ' ';
      pen = true;
    }
    return d;
  }
  // Nyíl (vonal + nyílhegy).
  function arrow(x1, y1, x2, y2, col, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = 8;
    var p1 = [x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)], p2 = [x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)];
    return '<line x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke="' + col + '" stroke-width="' + (w || 1.5) + '"/>' +
      '<path d="M' + r1(x2) + ' ' + r1(y2) + ' L' + r1(p1[0]) + ' ' + r1(p1[1]) + ' L' + r1(p2[0]) + ' ' + r1(p2[1]) + ' z" fill="' + col + '"/>';
  }
  // Csak nyílhegy a (px, py) pontban, a (dx, dy) képpont-irányba.
  function head(px, py, dx, dy, col) {
    var len = Math.sqrt(dx * dx + dy * dy);
    if (!(len > 0)) return '';
    var a = Math.atan2(dy, dx), s = 8, tx = px + 4 * Math.cos(a), ty = py + 4 * Math.sin(a);
    return '<path d="M' + r1(tx) + ' ' + r1(ty) + ' L' + r1(tx - s * Math.cos(a - 0.45)) + ' ' + r1(ty - s * Math.sin(a - 0.45)) + ' L' + r1(tx - s * Math.cos(a + 0.45)) + ' ' + r1(ty - s * Math.sin(a + 0.45)) + ' z" fill="' + col + '" stroke="none"/>';
  }
  function axes(xa, ya, xb, yb, x0, y0) { // x tengely ya magasságban xa→xb, y tengely x0-nál y0→yb (felfelé)
    return arrow(xa, ya, xb, ya, 'var(--fg-2)') + arrow(x0, y0, x0, yb, 'var(--fg-2)');
  }
  function txt(x, y, s, cls, size, anchor, extra) {
    return '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + (size || 12) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' ' + (extra && /fill=/.test(extra) ? 'style="font-family:var(--font)"' : (cls || T)) + (extra ? ' ' + extra : '') + '>' + s + '</text>';
  }
  // Iránymező: rövid szakaszok a (gx, gy) rácspontokban, f(x, y) meredekséggel.
  function slopeField(fr, f, xa, xb, dxg, ya, yb, dyg, sx, sy) {
    var s = '';
    for (var gx = xa; gx < xb; gx += dxg) for (var gy = ya; gy < yb; gy += dyg) {
      var m = f(gx, gy), vx = sx, vy = -m * sy, len = Math.sqrt(vx * vx + vy * vy), hx = vx / len * 7, hy = vy / len * 7;
      s += '<line x1="' + r1(fr.X(gx) - hx) + '" y1="' + r1(fr.Y(gy) - hy) + '" x2="' + r1(fr.X(gx) + hx) + '" y2="' + r1(fr.Y(gy) + hy) + '" stroke="var(--muted)" stroke-width="1.3"/>';
    }
    return s;
  }

  /* ---------- 1. Iránymező: y′ = x − y ---------- */
  var im = frame(-1, 4, -2, 3, 40, 10, 480, 200);
  var imSvg = '<svg viewBox="0 0 560 245"><defs><clipPath id="de-im-clip"><rect x="40" y="10" width="480" height="200"/></clipPath></defs>' +
    slopeField(im, function (x, y) { return x - y; }, -0.75, 4, 0.5, -1.75, 3, 0.5, 480 / 5, 200 / 5) +
    axes(40, im.Y(0), 535, 6, im.X(0), 212) + '<g clip-path="url(#de-im-clip)" fill="none">';
  [[-2, '#2f7bf6'], [-1, '#2f9e6a'], [1, '#f08c2e'], [2.5, '#e5484d']].forEach(function (c) {
    imSvg += '<path d="' + curve(im, function (x) { return x - 1 + c[0] * Math.exp(-x); }, -1, 4, 120, -5, 6) + '" stroke="' + c[1] + '" stroke-width="2.3"/>';
  });
  imSvg += '<path d="' + curve(im, function (x) { return x - 1; }, -1, 4, 10, -5, 6) + '" stroke="#7c5cd6" stroke-width="3"/></g>' +
    '<rect x="' + (im.X(1.35) - 6) + '" y="' + (im.Y(-1.45) - 15) + '" width="196" height="21" rx="4" style="fill:var(--surface)" opacity=".9"/>' +
    txt(im.X(1.35), im.Y(-1.45), 'lila: y = x − 1 (maga is megoldás)', T, 12, null, 'fill="#7c5cd6" font-weight="700"') +
    txt(530, im.Y(0) + 16, 'x', M, 12, 'end') + txt(im.X(0) + 8, 18, 'y', M, 12) +
    txt(280, 236, 'vonalkák: a meredekség x − y; színes görbék: y = x − 1 + C·e^(−x)', M, 11, 'middle') + '</svg>';

  /* ---------- 2. Peano: y′ = √|y|, y(0) = 0 – végtelen sok megoldás ---------- */
  var pe = frame(-1, 4, -0.4, 3.2, 40, 10, 450, 200);
  var peSvg = '<svg viewBox="0 0 560 245"><defs><clipPath id="de-pe-clip"><rect x="40" y="10" width="450" height="200"/></clipPath></defs>' +
    axes(40, pe.Y(0), 500, 6, pe.X(0), 212) + '<g clip-path="url(#de-pe-clip)" fill="none">';
  [[0, '#e5484d'], [0.8, '#f08c2e'], [1.6, '#2f9e6a'], [2.4, '#2f7bf6']].forEach(function (c) {
    peSvg += '<path d="' + curve(pe, function (x) { return x < c[0] ? 0 : (x - c[0]) * (x - c[0]) / 4; }, -1, 4, 200, -1, 4) + '" stroke="' + c[1] + '" stroke-width="2.4"/>';
  });
  peSvg += '<line x1="40" y1="' + pe.Y(0) + '" x2="490" y2="' + pe.Y(0) + '" stroke="#7c5cd6" stroke-width="3.5" opacity=".55"/></g>' +
    '<circle cx="' + pe.X(0) + '" cy="' + pe.Y(0) + '" r="5" fill="#7c5cd6"/>' +
    txt(pe.X(0) - 8, pe.Y(0) + 18, '(0; 0)', T, 12, 'end') +
    txt(pe.X(0) - 10, 30, 'y ≡ 0 és', T, 11, 'end') + txt(pe.X(0) - 10, 46, 'y = (x − c)²/4', T, 11, 'end') + txt(pe.X(0) - 10, 62, '(x ≥ c)', T, 11, 'end') +
    txt(pe.X(2.4), pe.Y(1.9), 'c = 0', T, 11, 'end', 'fill="#e5484d"') + txt(494, pe.Y(2.56) + 4, 'c = 0,8', T, 11, null, 'fill="#f08c2e"') +
    txt(494, pe.Y(1.44) + 4, 'c = 1,6', T, 11, null, 'fill="#2f9e6a"') + txt(494, pe.Y(0.64) + 4, 'c = 2,4', T, 11, null, 'fill="#2f7bf6"') +
    txt(500, pe.Y(0) + 16, 'x', M, 12, 'end') + txt(280, 236, 'f(y) = √|y| folytonos, de y = 0-ban nem Lipschitz: a megoldás nem egyértelmű', M, 11, 'middle') + '</svg>';

  /* ---------- 3. Euler-módszer: y′ = y, y(0) = 1 ---------- */
  var eu = frame(0, 1.08, 0.8, 2.9, 50, 10, 400, 200);
  var euSvg = '<svg viewBox="0 0 560 245">' + axes(50, eu.Y(0.8), 460, 6, 50, eu.Y(0.8)) +
    '<path d="' + curve(eu, Math.exp, 0, 1.05, 80, 0, 3) + '" fill="none" stroke="#7c5cd6" stroke-width="3"/>';
  [[0.5, '#e5484d'], [0.25, '#f08c2e']].forEach(function (c) {
    var y = 1, x = 0, d = 'M' + eu.X(0) + ' ' + eu.Y(1), dots = '<circle cx="' + eu.X(0) + '" cy="' + eu.Y(1) + '" r="4" fill="' + c[1] + '"/>';
    while (x < 1 - 1e-9) { y = y + c[0] * y; x += c[0]; d += ' L' + eu.X(x) + ' ' + eu.Y(y); dots += '<circle cx="' + eu.X(x) + '" cy="' + eu.Y(y) + '" r="4" fill="' + c[1] + '"/>'; }
    euSvg += '<path d="' + d + '" fill="none" stroke="' + c[1] + '" stroke-width="2" stroke-dasharray="6 3"/>' + dots;
  });
  euSvg += '<line x1="' + eu.X(1) + '" y1="' + eu.Y(0.8) + '" x2="' + eu.X(1) + '" y2="' + eu.Y(2.85) + '" stroke="var(--muted)" stroke-dasharray="2 3"/>' +
    txt(eu.X(1), eu.Y(0.8) + 16, '1', M, 11, 'middle') + txt(eu.X(0), eu.Y(0.8) + 16, '0', M, 11, 'middle') +
    txt(eu.X(1) + 8, eu.Y(Math.E) + 4, 'e ≈ 2,718', T, 12, null, 'fill="#7c5cd6" font-weight="700"') +
    txt(eu.X(1) + 8, eu.Y(2.4414) + 4, '2,441 (h = 0,25)', T, 12, null, 'fill="#f08c2e"') +
    txt(eu.X(1) + 8, eu.Y(2.25) + 14, '2,25 (h = 0,5)', T, 12, null, 'fill="#e5484d"') +
    txt(70, 30, 'pontos megoldás: y = eˣ', T, 12, null, 'fill="#7c5cd6"') + txt(70, 48, 'Euler-töröttvonal: yₖ₊₁ = yₖ + h·yₖ', T, 12) +
    txt(280, 238, 'a lépésköz felezése nagyjából felezi a hibát: elsőrendű módszer', M, 11, 'middle') + '</svg>';

  /* ---------- 4. Fázisportrék: x′ = Ax ---------- */
  function phase(id, A, starts, Tend, opts) {
    var fr = frame(-3, 3, -3, 3, 20, 10, 220, 220), col = opts.col;
    function F(x, y) { return [A[0][0] * x + A[0][1] * y, A[1][0] * x + A[1][1] * y]; }
    var s = '<svg viewBox="0 0 560 240"><defs><clipPath id="de-' + id + '"><rect x="20" y="10" width="220" height="220"/></clipPath></defs>' +
      '<rect x="20" y="10" width="220" height="220" fill="none" stroke="var(--line)"/>' +
      '<line x1="20" y1="' + fr.Y(0) + '" x2="240" y2="' + fr.Y(0) + '" ' + LN + '/><line x1="' + fr.X(0) + '" y1="10" x2="' + fr.X(0) + '" y2="230" ' + LN + '/>' +
      '<g clip-path="url(#de-' + id + ')" fill="none">';
    (opts.eig || []).forEach(function (v) {
      var k = 5 / Math.sqrt(v[0] * v[0] + v[1] * v[1]);
      s += '<line x1="' + fr.X(-v[0] * k) + '" y1="' + fr.Y(-v[1] * k) + '" x2="' + fr.X(v[0] * k) + '" y2="' + fr.Y(v[1] * k) + '" stroke="' + v[2] + '" stroke-width="2.5" stroke-dasharray="7 4"/>';
    });
    starts.forEach(function (p0) {
      var x = p0[0], y = p0[1], n = 500, h = Tend / n, d = 'M' + fr.X(x) + ' ' + fr.Y(y), pts = [[x, y]];
      for (var i = 0; i < n; i++) {
        var k1 = F(x, y), k2 = F(x + h / 2 * k1[0], y + h / 2 * k1[1]), k3 = F(x + h / 2 * k2[0], y + h / 2 * k2[1]), k4 = F(x + h * k3[0], y + h * k3[1]);
        x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        if (Math.abs(x) > 3.6 || Math.abs(y) > 3.6 || x * x + y * y < 4e-4) break;
        pts.push([x, y]);
        if (i % 3 === 2) d += ' L' + fr.X(x) + ' ' + fr.Y(y);
      }
      s += '<path d="' + d + '" stroke="' + col + '" stroke-width="1.7"/>';
      var inside = pts.filter(function (p) { return Math.abs(p[0]) < 2.8 && Math.abs(p[1]) < 2.8 && p[0] * p[0] + p[1] * p[1] > 0.15; });
      if (inside.length > 3) {
        var q = inside[Math.floor(inside.length * (opts.at || 0.4))], v = F(q[0], q[1]);
        s += head(fr.X(q[0]), fr.Y(q[1]), v[0], -v[1], col);
      }
    });
    s += '</g><circle cx="' + fr.X(0) + '" cy="' + fr.Y(0) + '" r="4.5" style="fill:var(--fg)"/>' + txt(232, fr.Y(0) - 6, 'x₁', M, 11, 'end') + txt(fr.X(0) + 6, 24, 'x₂', M, 11);
    opts.lines.forEach(function (l, i) { s += txt(262, 36 + i * 23, l[0], l[1] || T, l[2] || 13, null, l[3]); });
    return s + '</svg>';
  }
  function ring(r, stepDeg) { var out = []; for (var a = 0; a < 360; a += stepDeg) out.push([r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)]); return out; }

  var nodeSvg = phase('node', [[-3, 1], [1, -3]], ring(3.4, 20), 4, { col: '#2f9e6a', at: 0.45,
    eig: [[1, 1, '#7c5cd6'], [1, -1, '#f08c2e']],
    lines: [['A = [−3 1; 1 −3]', T, 14, 'font-weight="700"'], ['λ₁ = −2, v₁ = (1; 1)', T, 13, 'fill="#7c5cd6"'], ['λ₂ = −4, v₂ = (1; −1)', T, 13, 'fill="#f08c2e"'],
      ['Mindkét sajátérték negatív:', M, 12], ['stabil csomópont.', M, 12], ['A pályák a lassabb (λ₁) sajátirány', M, 12], ['mentén érkeznek az origóba.', M, 12]] });
  var saddleStarts = [];
  [1, -1].forEach(function (sg) { [-0.6, -0.12, -0.02, -0.002, 0.002, 0.02, 0.12, 0.6].forEach(function (o) { saddleStarts.push([(sg * 3.3 + o) / Math.SQRT2, (-sg * 3.3 + o) / Math.SQRT2]); }); });
  var saddleSvg = phase('saddle', [[1, 2], [2, 1]], saddleStarts, 4, { col: '#e5484d', at: 0.5,
    eig: [[1, 1, '#f08c2e'], [1, -1, '#2f7bf6']],
    lines: [['A = [1 2; 2 1]', T, 14, 'font-weight="700"'], ['λ₁ = 3, v₁ = (1; 1): kifelé', T, 13, 'fill="#f08c2e"'], ['λ₂ = −1, v₂ = (1; −1): befelé', T, 13, 'fill="#2f7bf6"'],
      ['Ellentétes előjelű valós sajátértékek', M, 12], ['(det A = −3 &lt; 0): nyeregpont.', M, 12], ['Csak a v₂ egyenesén indulók tartanak', M, 12], ['0-hoz – az egyensúly instabil.', M, 12]] });
  var spiralSvg = phase('spiral', [[-0.5, -2], [2, -0.5]], [[3.4, 0], [-3.4, 0], [0, 3.4], [0, -3.4]], 7, { col: '#2f7bf6', at: 0.12,
    lines: [['A = [−0,5 −2; 2 −0,5]', T, 14, 'font-weight="700"'], ['λ = −0,5 ± 2i', T, 13, 'fill="#2f7bf6"'],
      ['Komplex sajátértékek, Re λ &lt; 0:', M, 12], ['stabil fókusz (spirálpont).', M, 12], ['Egy körülfordulás ideje π,', M, 12], ['eközben a sugár e^(−π/2) ≈ 0,208-szorosára', M, 12], ['csökken. Forgásirány: a₂₁ = 2 > 0, pozitív.', M, 12]] });
  var centerSvg = phase('center', [[0, 1], [-4, 0]], [[0.35, 0], [0.7, 0], [1.05, 0], [1.4, 0]], Math.PI + 0.05, { col: '#f08c2e', at: 0.2,
    lines: [['A = [0 1; −4 0]', T, 14, 'font-weight="700"'], ['λ = ±2i', T, 13, 'fill="#f08c2e"'],
      ['Tisztán képzetes sajátértékek:', M, 12], ['centrum. A pályák zárt ellipszisek,', M, 12], ['4x₁² + x₂² = állandó, periódus π.', M, 12], ['Stabil, de nem aszimptotikusan:', M, 12], ['a pályák nem tartanak 0-hoz.', M, 12]] });

  /* ---------- 5. Csillapított rezgés: x″ + c·x′ + 4x = 0, x(0) = 0,1, x′(0) = 0 ---------- */
  var dm = frame(0, 20, -0.11, 0.11, 50, 10, 460, 200), wd = 2 * Math.sqrt(0.99), envA = Math.sqrt(0.01 + Math.pow(0.02 / wd, 2));
  var l1 = -4 + Math.sqrt(12), l2 = -4 - Math.sqrt(12), C1 = 0.1 * l2 / (l2 - l1), C2 = -0.1 * l1 / (l2 - l1);
  var dampSvg = '<svg viewBox="0 0 560 245">' + axes(50, dm.Y(0), 525, 6, 50, 214) +
    '<path d="' + curve(dm, function (t) { return envA * Math.exp(-0.2 * t); }, 0, 20, 80, -1, 1) + '" fill="none" stroke="var(--muted)" stroke-dasharray="5 4"/>' +
    '<path d="' + curve(dm, function (t) { return -envA * Math.exp(-0.2 * t); }, 0, 20, 80, -1, 1) + '" fill="none" stroke="var(--muted)" stroke-dasharray="5 4"/>' +
    '<path d="' + curve(dm, function (t) { return Math.exp(-0.2 * t) * (0.1 * Math.cos(wd * t) + 0.02 / wd * Math.sin(wd * t)); }, 0, 20, 400, -1, 1) + '" fill="none" stroke="#7c5cd6" stroke-width="2.5"/>' +
    '<path d="' + curve(dm, function (t) { return 0.1 * (1 + 2 * t) * Math.exp(-2 * t); }, 0, 20, 200, -1, 1) + '" fill="none" stroke="#2f9e6a" stroke-width="2.5"/>' +
    '<path d="' + curve(dm, function (t) { return C1 * Math.exp(l1 * t) + C2 * Math.exp(l2 * t); }, 0, 20, 200, -1, 1) + '" fill="none" stroke="#f08c2e" stroke-width="2.5"/>' +
    txt(525, dm.Y(0) + 16, 't [s]', M, 11, 'end') + txt(58, 18, 'x [m]', M, 11) +
    '<rect x="300" y="22" width="16" height="4" fill="#7c5cd6"/>' + txt(322, 28, 'c = 0,4: ζ = 0,1 (alulcsillapított)', T, 12) +
    '<rect x="300" y="40" width="16" height="4" fill="#2f9e6a"/>' + txt(322, 46, 'c = 4: ζ = 1 (kritikus)', T, 12) +
    '<rect x="300" y="58" width="16" height="4" fill="#f08c2e"/>' + txt(322, 64, 'c = 8: ζ = 2 (túlcsillapított)', T, 12) +
    txt(280, 238, 'm = 1 kg, k = 4 N/m; szaggatott: a burkoló ±A·e^(−0,2t)', M, 11, 'middle') + '</svg>';

  /* ---------- 6. Rezonanciagörbék ---------- */
  var rz = frame(0, 2.5, 0, 5.6, 50, 10, 460, 200);
  var resSvg = '<svg viewBox="0 0 560 245"><defs><clipPath id="de-rz-clip"><rect x="50" y="10" width="460" height="200"/></clipPath></defs>' + axes(50, rz.Y(0), 525, 6, 50, rz.Y(0)) +
    '<line x1="' + rz.X(1) + '" y1="' + rz.Y(0) + '" x2="' + rz.X(1) + '" y2="14" stroke="var(--muted)" stroke-dasharray="3 4"/>' +
    '<line x1="50" y1="' + rz.Y(1) + '" x2="510" y2="' + rz.Y(1) + '" stroke="var(--line)"/>' + '<g clip-path="url(#de-rz-clip)" fill="none">';
  [[0.1, '#e5484d'], [0.2, '#f08c2e'], [0.5, '#2f9e6a'], [1, '#2f7bf6']].forEach(function (z) {
    resSvg += '<path d="' + curve(rz, function (r) { return 1 / Math.sqrt(Math.pow(1 - r * r, 2) + Math.pow(2 * z[0] * r, 2)); }, 0, 2.5, 300, -1, 9) + '" stroke="' + z[1] + '" stroke-width="2.4"/>';
  });
  resSvg += '</g>' + txt(rz.X(1), rz.Y(0) + 16, '1', M, 11, 'middle') + txt(rz.X(2), rz.Y(0) + 16, '2', M, 11, 'middle') + txt(44, rz.Y(1) + 4, '1', M, 11, 'end') +
    txt(525, rz.Y(0) + 16, 'ω/ω₀', M, 12, 'end') + txt(58, 18, 'A / (F₀/k)', M, 12) +
    txt(rz.X(1) + 8, rz.Y(5) + 4, 'ζ = 0,1: csúcs ≈ 5,03', T, 12, null, 'fill="#e5484d"') +
    txt(rz.X(1.12), rz.Y(2.55), 'ζ = 0,2', T, 12, null, 'fill="#f08c2e"') +
    txt(rz.X(1.5), rz.Y(1.05) - 6, 'ζ = 0,5', T, 12, null, 'fill="#2f9e6a"') +
    txt(rz.X(0.55), rz.Y(0.62), 'ζ = 1', T, 12, null, 'fill="#2f7bf6"') +
    txt(280, 238, 'a csúcs kis csillapításnál ω ≈ ω₀-nál van; ζ ≥ 1/√2 esetén nincs csúcs', M, 11, 'middle') + '</svg>';

  /* ---------- 7. Logisztikus növekedés ---------- */
  var lg = frame(0, 16, 0, 1650, 50, 10, 460, 200);
  function logi(P0) { return function (t) { return 1000 / (1 + (1000 - P0) / P0 * Math.exp(-0.5 * t)); }; }
  var logSvg = '<svg viewBox="0 0 560 245">' + axes(50, lg.Y(0), 525, 6, 50, lg.Y(0)) +
    '<line x1="50" y1="' + lg.Y(1000) + '" x2="510" y2="' + lg.Y(1000) + '" stroke="#7c5cd6" stroke-width="1.5" stroke-dasharray="6 4"/>' +
    '<path d="' + curve(lg, function (t) { return 100 * Math.exp(0.5 * t); }, 0, 16, 200, 0, 1650) + '" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4"/>' +
    '<path d="' + curve(lg, logi(100), 0, 16, 200, 0, 2000) + '" fill="none" stroke="#2f9e6a" stroke-width="3"/>' +
    '<path d="' + curve(lg, logi(1500), 0, 16, 200, 0, 2000) + '" fill="none" stroke="#e5484d" stroke-width="2.5"/>' +
    '<path d="' + curve(lg, logi(20), 0, 16, 200, 0, 2000) + '" fill="none" stroke="#2f7bf6" stroke-width="2.5"/>' +
    '<circle cx="' + lg.X(Math.log(9) / 0.5) + '" cy="' + lg.Y(500) + '" r="5" fill="#2f9e6a"/>' +
    txt(lg.X(Math.log(9) / 0.5) + 8, lg.Y(500) + 14, 'inflexió: P = K/2, t ≈ 4,39', T, 12) +
    txt(512, lg.Y(1000) - 6, 'K = 1000', T, 12, 'end', 'fill="#7c5cd6" font-weight="700"') +
    txt(lg.X(4.6), lg.Y(1450), '100·e^(0,5t) (korlátlan)', M, 11) +
    txt(525, lg.Y(0) + 16, 't', M, 12, 'end') + txt(58, 18, 'P', M, 12) +
    txt(280, 238, 'r = 0,5; P₀ = 20, 100 és 1500: minden pozitív kezdőérték K-hoz tart', M, 11, 'middle') + '</svg>';

  /* ---------- 8. Hővezetés: u(x, t) pillanatképek ---------- */
  var hv = frame(0, 1, -0.1, 1.3, 50, 10, 460, 200);
  var heatSvg = '<svg viewBox="0 0 560 245">' + axes(50, hv.Y(0), 525, 6, 50, 214);
  [[0, '#e5484d', 't = 0'], [0.005, '#f08c2e', 't = 0,005'], [0.02, '#2f9e6a', 't = 0,02'], [0.06, '#2f7bf6', 't = 0,06'], [0.15, '#7c5cd6', 't = 0,15']].forEach(function (c, i) {
    heatSvg += '<path d="' + curve(hv, function (x) { return Math.exp(-Math.PI * Math.PI * c[0]) * Math.sin(Math.PI * x) + 0.5 * Math.exp(-9 * Math.PI * Math.PI * c[0]) * Math.sin(3 * Math.PI * x); }, 0, 1, 160, -1, 2) + '" fill="none" stroke="' + c[1] + '" stroke-width="2.4"/>' +
      '<rect x="' + (68 + i * 92) + '" y="226" width="14" height="4" fill="' + c[1] + '"/>' + txt(86 + i * 92, 232, c[2], T, 11);
  });
  heatSvg += txt(hv.X(1), hv.Y(0) + 16, 'L = 1', M, 11, 'middle') + txt(hv.X(0), hv.Y(0) + 16, '0', M, 11, 'middle') + txt(58, 18, 'u', M, 12) +
    txt(330, 30, 'u(x, 0) = sin πx + 0,5·sin 3πx', T, 12) + txt(330, 48, 'a 3. módus 9-szer gyorsabban cseng le', M, 11) + '</svg>';

  STUDIE.addCourse({
    id: 'diffegyenletek',
    title: 'Differenciálegyenletek',
    icon: '∂',
    color: '#2f7bf6',
    level: 'BSc 2–3. félév (mérnök, fizikus, matematikus)',
    field: 'termtud',
    builds: ['analizis', 'linearis-algebra'],
    description: 'Egzisztencia és unicitás, elsőrendű és magasabb rendű egyenletek, lineáris rendszerek és fázisportrék, Laplace-transzformáció, rezgések, bevezetés a parciális egyenletekbe és a numerikus módszerekbe – pontos feltételekkel és ellenőrzött számpéldákkal.',
    intro: 'A **differenciálegyenlet** olyan egyenlet, amelyben az ismeretlen egy függvény, és szerepelnek benne a deriváltjai is. A természet törvényei többnyire így szólnak: nem azt mondják meg, mennyi egy mennyiség, hanem azt, hogyan **változik** (Newton második törvénye, a hővezetés, egy áramkör, egy populáció). A tárgy három kérdése: **van-e** megoldás és **egyértelmű-e** (Picard–Lindelöf, Peano), hogyan lehet **kiszámolni** (képlettel, Laplace-transzformációval vagy numerikusan), és hogyan **viselkedik** hosszú távon (stabilitás, fázisportré). Minden tételnél kiemeljük a **feltételeket** is – a tipikus vizsgahibák abból adódnak, hogy egy tételt a feltételei nélkül alkalmaznak.',
    topics: [
      { id: 'alapok', title: 'Alapfogalmak, egzisztencia, numerikus közelítés' },
      { id: 'elsorendu', title: 'Elsőrendű egyenletek' },
      { id: 'linearis', title: 'Magasabb rendű lineáris egyenletek' },
      { id: 'rendszer', title: 'Lineáris rendszerek, fázissík, stabilitás' },
      { id: 'laplace', title: 'Laplace-transzformáció' },
      { id: 'alkalmazas', title: 'Alkalmazások: rezgések, áramkörök, növekedés' },
      { id: 'pde', title: 'Bevezetés a parciális differenciálegyenletekbe' }
    ],
    formulas: [
      {
        id: 'lipschitz-f', title: 'Lipschitz-feltétel y-ban', en: 'Lipschitz condition in y',
        parts: [{ t: '|f(x, y_1) − f(x, y_2)|', d: 'A jobb oldal megváltozása, ha x rögzített és csak y változik' }, { t: '≤' },
          { t: 'L', d: 'Lipschitz-állandó: ugyanaz a szám a teljes R tartományon (x-től és y-tól független)', more: 'Ha ∂f/∂y folytonos a zárt téglalapon, akkor L = max |∂f/∂y| megfelel.' }, { t: '·' },
          { t: '|y_1 − y_2|', d: 'A két y-érték távolsága; (x, y₁) és (x, y₂) bármely két pont R-ben' }],
        text: 'A Picard–Lindelöf-tétel unicitási feltétele. Elégséges, de nem szükséges az egyértelműséghez. Folytonos ∂f/∂y esetén (konvex R-en) a Lagrange-középértéktételből következik.',
        example: 'f(x, y) = y² az R = [−1; 1] × [0; 2] téglalapon: `|y₁² − y₂²| = |y₁ + y₂|·|y₁ − y₂| ≤ 4|y₁ − y₂|`, tehát L = 4. A teljes síkon viszont nincs közös L. Az f(y) = √|y| a 0 körül egyáltalán nem Lipschitz: `√|y|/|y| = 1/√|y| → ∞`.'
      },
      {
        id: 'linearis-f', title: 'Elsőrendű lineáris egyenlet megoldóképlete', en: 'solution formula of the first-order linear ODE',
        parts: [{ t: 'y(x)', d: 'Az y′ + p(x)y = q(x) egyenlet általános megoldása' }, { t: '=' },
          { t: 'e^{−P(x)}', d: 'P a p egy primitív függvénye (P′ = p); e^{−P} a homogén egyenlet egy megoldása', more: 'A μ = e^{P} szorzó az integráló tényező.' }, { t: '·' }, { t: '(' },
          { t: '∫ q(x) e^{P(x)} dx', d: 'A jobb oldal és az integráló tényező szorzatának egy primitív függvénye' }, { t: '+' },
          { t: 'C', d: 'Tetszőleges állandó; a kezdeti feltétel rögzíti' }, { t: ')' }],
        text: 'Feltétel: p és q folytonos az I intervallumon. Ekkor minden x₀ ∈ I, y₀ kezdeti értékre pontosan egy megoldás van, és az a **teljes I-n** értelmezett. Az egyenletet előbb y′ együtthatójával el kell osztani.',
        example: 'y′ + 2y = 4x: P = 2x, `∫ 4x·e^(2x) dx = (2x − 1)e^(2x)`, így `y = 2x − 1 + C·e^(−2x)`.'
      },
      {
        id: 'egzakt-f', title: 'Egzaktság feltétele', en: 'condition for exactness',
        parts: [{ t: 'M(x, y) dx + N(x, y) dy = 0', d: 'Az egyenlet differenciálformában' }, { t: 'egzakt ⟺' },
          { t: '∂M/∂y', d: 'M parciális deriváltja y szerint' }, { t: '=' },
          { t: '∂N/∂x', d: 'N parciális deriváltja x szerint', more: 'M és N folytonosan differenciálható, a tartomány egyszeresen összefüggő (pl. téglalap, körlap).' }],
        text: 'Ha teljesül, létezik F potenciálfüggvény: `∂F/∂x = M`, `∂F/∂y = N`, és a megoldások az `F(x, y) = C` szintvonalak. Egyszeresen összefüggő tartomány nélkül a feltétel csak lokálisan elég.',
        example: '(2xy + 1) dx + (x² + 2y) dy = 0: `∂M/∂y = 2x = ∂N/∂x`, a potenciál `F = x²y + x + y²`.'
      },
      {
        id: 'karakterisztikus-f', title: 'Karakterisztikus egyenlet', en: 'characteristic equation',
        parts: [{ t: 'a_n λ^n + a_{n−1} λ^{n−1} + … + a_1 λ + a_0', d: 'A karakterisztikus polinom: y^{(k)} helyére λ^k kerül', more: 'Csak állandó (valós) együtthatók esetén, a_n ≠ 0.' }, { t: '=' }, { t: '0' }],
        text: 'Az `aₙy⁽ⁿ⁾ + … + a₁y′ + a₀y = 0` egyenlet y = e^(λx) próbafüggvényéből adódik. Egy m-szeres λ gyökhöz az `e^(λx), x·e^(λx), …, x^(m−1)·e^(λx)` megoldások tartoznak; az α ± iβ komplex gyökpárhoz `e^(αx) cos βx` és `e^(αx) sin βx`.',
        example: 'y″ + 2y′ + 10y = 0: `λ² + 2λ + 10 = 0` ⟹ λ = −1 ± 3i, így `y = e^(−x)(C₁ cos 3x + C₂ sin 3x)`.'
      },
      {
        id: 'wronski-f', title: 'Wronski-determináns és Abel–Liouville-formula', en: 'Wronskian, Abel–Liouville formula',
        parts: [{ t: 'W(x)', d: 'Két függvény Wronski-determinánsa: det [y₁ y₂; y₁′ y₂′] = y₁y₂′ − y₂y₁′' }, { t: '=' },
          { t: 'W(x_0)', d: 'A Wronski-determináns értéke egy tetszőleges x₀ ∈ I pontban' }, { t: '·' },
          { t: 'exp(−∫_{x_0}^{x} p(t) dt)', d: 'p az y′ együtthatója a normált y″ + p(x)y′ + q(x)y = 0 egyenletben', more: 'n-edrendű esetben az y⁽ⁿ⁻¹⁾ együtthatója szerepel.' }],
        text: 'Feltétel: y₁, y₂ a homogén egyenlet megoldásai, p és q folytonos I-n. Következmény: W vagy azonosan 0, vagy **sehol sem** 0 az I-n. Tetszőleges (nem megoldás) függvényekre ez nem igaz.',
        example: 'y″ − 3y′ + 2y = 0, y₁ = eˣ, y₂ = e^(2x): `W = eˣ·2e^(2x) − e^(2x)·eˣ = e^(3x)`. A formulával: p = −3, W(0) = 1, `W = e^(3x)`. ✓'
      },
      {
        id: 'allando-varialas-f', title: 'Állandók variálása (partikuláris megoldás)', en: 'variation of parameters',
        parts: [{ t: 'y_p', d: 'Az y″ + p(x)y′ + q(x)y = r(x) egyenlet egy partikuláris megoldása' }, { t: '=' },
          { t: '−y_1 ∫ (y_2 r / W) dx', d: 'y₁, y₂ a homogén egyenlet alaprendszere, W a Wronski-determinánsuk' }, { t: '+' },
          { t: 'y_2 ∫ (y_1 r / W) dx', d: 'r a normált egyenlet jobb oldala (y″ együtthatója 1!)' }],
        text: 'Feltétel: p, q, r folytonos I-n. Állandó együtthatók nélkül és tetszőleges r-re is működik, szemben a próbafüggvény-módszerrel. Levezetés: `y = c₁(x)y₁ + c₂(x)y₂`, ahol `c₁′y₁ + c₂′y₂ = 0` és `c₁′y₁′ + c₂′y₂′ = r`.',
        example: 'y″ + y = 1/cos x a (−π/2; π/2)-n: y₁ = cos x, y₂ = sin x, W = 1 ⟹ `y_p = cos x·ln(cos x) + x·sin x`.'
      },
      {
        id: 'matrixexp-f', title: 'Mátrixexponenciális', en: 'matrix exponential',
        parts: [{ t: 'e^{At}', d: 'Az x′ = Ax rendszer alapmátrixa, e^{A·0} = E (egységmátrix)' }, { t: '=' },
          { t: 'Σ_{k=0}^{∞}', d: 'Minden négyzetes A-ra és minden t-re abszolút konvergens sor' },
          { t: '(At)^k / k!', d: 'Ugyanaz a sor, mint eˣ-nél, x helyén At' }],
        text: 'Az x′ = Ax, x(0) = x₀ feladat egyetlen megoldása `x(t) = e^(At)·x₀`. `e^(A+B) = e^A·e^B` csak akkor garantált, ha AB = BA.',
        example: 'A = [0 1; 0 0] (A² = 0): `e^(At) = E + At = [1 t; 0 1]`.'
      },
      {
        id: 'laplace-f', title: 'A Laplace-transzformált definíciója', en: 'definition of the Laplace transform',
        parts: [{ t: 'F(s) = ℒ{f}(s)', d: 'Az f(t) függvény Laplace-transzformáltja, s (valós vagy komplex) változóval' }, { t: '=' },
          { t: '∫_0^∞', d: 'Improprius integrál: a [0; T]-n vett integrál határértéke, T → ∞' },
          { t: 'e^{−st}', d: 'Exponenciálisan lecsengő súly; s > α esetén „elnyomja” f növekedését' }, { t: '·' },
          { t: 'f(t) dt', d: 'f szakaszonként folytonos minden [0; T]-n és α exponenciális rendű', more: 'Ekkor F(s) minden s > α-ra (komplex s-nél Re s > α) létezik.' }],
        text: 'A feltételek elégségesek, nem szükségesek. A transzformált csak a t ≥ 0 értékeket „látja”.',
        example: '`ℒ{e^(at)} = ∫₀^∞ e^(−(s−a)t) dt = 1/(s − a)`, ha s > a.'
      },
      {
        id: 'laplace-derivalt-f', title: 'A derivált Laplace-transzformáltja', en: 'Laplace transform of derivatives',
        parts: [{ t: 'ℒ{f′}', d: 'A derivált transzformáltja; f folytonos [0; ∞)-en, α exponenciális rendű, f′ szakaszonként folytonos' }, { t: '=' },
          { t: 's·F(s)', d: 'A deriválásból s-sel való szorzás lesz' }, { t: '−' },
          { t: 'f(0)', d: 'A kezdeti érték (szakadás esetén a jobb oldali határérték, f(0+))' },
          { t: ';  ℒ{f″} = s²F(s) − s·f(0) − f′(0)', d: 'Második derivált: f és f′ folytonos és exponenciális rendű, f″ szakaszonként folytonos' }],
        text: 'Érvényes minden s > α-ra. Ez teszi lehetővé, hogy a kezdetiérték-probléma algebrai egyenletté váljon, amelybe a kezdeti feltételek automatikusan beépülnek.',
        example: 'y′ + 2y = 0, y(0) = 5: `sY − 5 + 2Y = 0` ⟹ `Y = 5/(s + 2)` ⟹ `y = 5e^(−2t)`.'
      },
      {
        id: 'konvolucio-f', title: 'Konvolúció és konvolúciótétel', en: 'convolution theorem',
        parts: [{ t: '(f ∗ g)(t)', d: 'f és g konvolúciója (a t ≥ 0 félegyenesen)' }, { t: '=' },
          { t: '∫_0^t f(τ) g(t − τ) dτ', d: 'f „elcsúsztatott, megfordított” g-vel vett súlyozott összege' }, { t: ',   ' },
          { t: 'ℒ{f ∗ g} = F(s)·G(s)', d: 'A szorzat inverz transzformáltja a konvolúció', more: 'f, g szakaszonként folytonos és exponenciális rendű.' }],
        text: 'A konvolúció kommutatív és asszociatív. Nulla kezdeti feltételű lineáris rendszer válasza a bemenet és az impulzusválasz konvolúciója.',
        example: '`ℒ⁻¹{1/((s + 1)(s + 2))} = e^(−t) ∗ e^(−2t) = e^(−t) − e^(−2t)`.'
      },
      {
        id: 'rezges-f', title: 'Csillapított, gerjesztett rezgés egyenlete', en: 'damped forced oscillator',
        parts: [{ t: 'm·x″', d: 'Tömeg × gyorsulás', unit: 'N', more: 'm > 0 [kg]' }, { t: '+' },
          { t: 'c·x′', d: 'Viszkózus csillapítás, c ≥ 0 [N·s/m]', unit: 'N' }, { t: '+' },
          { t: 'k·x', d: 'Rugóerő, k > 0 [N/m]', unit: 'N' }, { t: '=' },
          { t: 'F(t)', d: 'Külső gerjesztő erő', unit: 'N' }, { t: ';  ω_0 = √(k/m),  ζ = c / (2√(mk))', d: 'Sajátkörfrekvencia [rad/s] és csillapítási tényező (dimenzió nélküli)', more: 'ζ < 1 alul-, ζ = 1 kritikusan, ζ > 1 túlcsillapított.' }],
        text: 'Ugyanez az egyenlet írja le a soros RLC-kört: m ↔ L, c ↔ R, k ↔ 1/C, x ↔ q (töltés), F ↔ E (feszültség).',
        example: 'm = 1 kg, c = 0,4 N·s/m, k = 4 N/m: `ω₀ = 2 rad/s`, `ζ = 0,4/(2·2) = 0,1`, `ω_d = ω₀√(1 − ζ²) ≈ 1,990 rad/s`.'
      },
      {
        id: 'logisztikus-f', title: 'Logisztikus egyenlet megoldása', en: 'solution of the logistic equation',
        parts: [{ t: 'P(t)', d: 'A populáció nagysága t-ben; P′ = rP(1 − P/K)' }, { t: '=' },
          { t: 'K', d: 'Eltartóképesség (K > 0): a stabil egyensúly' }, { t: '/' }, { t: '(' }, { t: '1 +' },
          { t: '((K − P_0)/P_0)', d: 'A kezdeti érték (P₀ > 0) határozza meg' }, { t: '·' },
          { t: 'e^{−rt}', d: 'r > 0: belső (kis populációs) növekedési ráta' }, { t: ')' }],
        text: 'Minden P₀ > 0 kezdőértékre P(t) → K. 0 < P₀ < K/2 esetén a görbének inflexiója van a P = K/2 szintnél.',
        example: 'K = 1000, P₀ = 100, r = 0,5: `P(5) = 1000/(1 + 9e^(−2,5)) ≈ 575`.'
      },
      {
        id: 'rk4-f', title: 'Klasszikus negyedrendű Runge–Kutta-lépés', en: 'classical fourth-order Runge–Kutta step',
        parts: [{ t: 'y_{k+1}', d: 'A közelítés az x_{k+1} = x_k + h pontban' }, { t: '=' },
          { t: 'y_k', d: 'Az előző közelítés' }, { t: '+' }, { t: 'h/6', d: 'h a lépésköz' }, { t: '·' },
          { t: '(k_1 + 2k_2 + 2k_3 + k_4)', d: 'Négy meredekség súlyozott átlaga', more: 'k₁ = f(xₖ, yₖ); k₂ = f(xₖ + h/2, yₖ + h·k₁/2); k₃ = f(xₖ + h/2, yₖ + h·k₂/2); k₄ = f(xₖ + h, yₖ + h·k₃).' }],
        text: 'Elég sima (pl. négyszer folytonosan differenciálható) f esetén a globális hiba O(h⁴). Lépésenként négy f-kiértékelés kell.',
        example: 'y′ = y, y(0) = 1, h = 0,1: egy lépés után `1,1051708` (pontos: 1,1051709); 10 lépés után y(1) ≈ 2,7182797, a hiba ≈ 2,1·10⁻⁶.'
      },
      {
        id: 'fourier-l-f', title: 'Fourier-sor a [−L; L] intervallumon', en: 'Fourier series on [−L, L]',
        parts: [{ t: 'f(x) ~', d: 'f 2L szerint periodikus (vagy a [−L; L]-ről periodikusan kiterjesztett) függvény' },
          { t: 'a_0/2 + Σ_{n=1}^{∞}', d: 'a₀/2 a függvény átlaga egy perióduson' },
          { t: '(a_n cos(nπx/L) + b_n sin(nπx/L))', d: 'Az n-edik harmonikus, körfrekvenciája nπ/L' }, { t: ';  ' },
          { t: 'a_n = (1/L) ∫_{−L}^{L} f(x) cos(nπx/L) dx', d: 'Koszinusz-együttható (n ≥ 0)' }, { t: ',  ' },
          { t: 'b_n = (1/L) ∫_{−L}^{L} f(x) sin(nπx/L) dx', d: 'Szinusz-együttható (n ≥ 1)', more: 'Páratlan f-re aₙ = 0 és bₙ = (2/L)∫₀^L f(x) sin(nπx/L) dx.' }],
        text: 'Dirichlet-tétel: ha f szakaszonként folytonosan differenciálható egy perióduson, a sor minden x-ben `[f(x+) + f(x−)]/2`-höz konvergál – folytonossági pontban f(x)-hez. A „~” jel arra utal, hogy feltételek nélkül a konvergencia nem garantált.',
        example: 'f(x) = x a (−1; 1)-en (L = 1): páratlan, `bₙ = 2(−1)ⁿ⁺¹/(nπ)`; b₁ ≈ 0,6366, b₂ ≈ −0,3183.'
      }
    ],
    terms: [
      /* ----- Alapfogalmak, egzisztencia, numerikus közelítés ----- */
      { id: 'kozonseges-de', term: 'Közönséges differenciálegyenlet, rend, megoldás', en: 'ordinary differential equation, order, solution', topic: 'alapok',
        short: 'Olyan egyenlet, amely egy egyváltozós ismeretlen y(x) függvényt és deriváltjait kapcsolja össze: F(x, y, y′, …, y⁽ⁿ⁾) = 0. Rendje a legmagasabb előforduló derivált rendje; megoldása egy intervallumon n-szer differenciálható függvény, amely ott azonosan kielégíti az egyenletet.',
        prereq: ['analizis/derivalt', 'analizis/linearis-de'],
        text: '**Közönséges** (ODE) az egyenlet, ha az ismeretlen függvény egyváltozós; ha több változótól függ és parciális deriváltak szerepelnek, **parciális** (PDE).\n\nOsztályozás:\n\n- **rend**: a legmagasabb derivált rendje (y″ + y = 0 másodrendű);\n- **explicit alak**: `y⁽ⁿ⁾ = f(x, y, …, y⁽ⁿ⁻¹⁾)`;\n- **lineáris**, ha y-ban és deriváltjaiban elsőfokú: `aₙ(x)y⁽ⁿ⁾ + … + a₀(x)y = r(x)` – az együtthatók x-től bármilyen módon függhetnek; **homogén**, ha r ≡ 0;\n- **autonóm**, ha a független változó nem szerepel explicit módon (y′ = f(y)).\n\n**Megoldás** mindig egy **intervallumon** értelmezett függvény. Az n-edrendű egyenlet megoldáscsaládja tipikusan n tetszőleges állandót tartalmaz (**általános megoldás**); egy konkrét megoldást (partikuláris megoldás) n további feltétel választ ki.',
        example: 'y = C₁ cos 2x + C₂ sin 2x megoldása az y″ + 4y = 0 egyenletnek minden x-re: `y″ = −4C₁ cos 2x − 4C₂ sin 2x = −4y`. ✓ Másodrendű egyenlet, két állandó.',
        pitfall: 'Az „általános megoldás” nem mindig tartalmazza az összes megoldást: y′ = y² esetén a szétválasztással kapott `y = −1/(x + C)` családból hiányzik az y ≡ 0 megoldás (**szinguláris** vagy elvesztett megoldás). És a megoldás értelmezési tartománya intervallum: `y = −1/x` a (0; ∞)-en és a (−∞; 0)-n két különböző megoldás, nem egy.',
        related: ['kezdetiertek-problema', 'iranymezo', 'linearis-n-edrendu', 'parcialis-de', 'rendszerre-visszavezetes'] },
      { id: 'kezdetiertek-problema', term: 'Kezdetiérték-probléma (Cauchy-feladat)', en: 'initial value problem (IVP)', topic: 'alapok',
        short: 'Differenciálegyenlet és ugyanabban az x₀ pontban előírt feltételek: elsőrendű esetben y′ = f(x, y), y(x₀) = y₀; n-edrendű esetben y(x₀), y′(x₀), …, y⁽ⁿ⁻¹⁾(x₀) adott. Megoldás az az x₀-t tartalmazó intervallumon értelmezett függvény, amely kielégíti mindkettőt.',
        prereq: ['analizis/linearis-de'],
        text: 'Fizikai értelme: a jelen állapotból (hely és sebesség) a törvény meghatározza a jövőt. A három alapkérdés (**Hadamard-féle korrekt kitűzés**):\n\n1. **létezés**: van-e megoldás (Peano-tétel);\n2. **egyértelműség**: csak egy van-e (Picard–Lindelöf-tétel);\n3. **folytonos függés** az adatoktól: kis változás a kezdeti értékben kis változást okoz-e a megoldásban (véges időintervallumon, Lipschitz-feltétel mellett igen: a Grönwall-lemma szerint az eltérés legfeljebb `e^(L|x − x₀|)`-szeresére nő).\n\nA **peremérték-feladat** ezzel szemben **különböző** pontokban ír elő feltételeket (pl. y(0) és y(L)); ott a létezés és az egyértelműség egészen másképp alakul.',
        example: 'y′ = −2y, y(0) = 3: az általános megoldás `y = C·e^(−2x)`, a feltételből C = 3, tehát `y = 3e^(−2x)`, és ez az egyetlen megoldás (a jobb oldal Lipschitz y-ban).',
        pitfall: 'A peremérték-feladatra nem vihetők át a kezdetiérték-tételek. y″ + y = 0 esetén y(0) = 0, y(π) = 0 mellett **végtelen sok** megoldás van (y = C sin x), y(0) = 0, y(π) = 1 mellett pedig **egy sincs** – pedig az egyenlet „szép”.',
        related: ['kozonseges-de', 'picard-lindelof', 'peano-tetel', 'maximalis-megoldas', 'valtozok-szetvalasztasa'] },
      { id: 'iranymezo', term: 'Iránymező és izoklinák', en: 'direction field (slope field), isoclines', topic: 'alapok',
        short: 'Az y′ = f(x, y) egyenlet iránymezője a sík pontjaihoz rendelt kis szakaszok összessége, amelyek meredeksége f(x, y); a megoldásgörbék minden pontjukban érintik ezeket. Izoklina: az f(x, y) = k görbe, amely mentén a meredekség állandó.',
        prereq: ['analizis/erinto'],
        visual: imSvg, caption: 'Az y′ = x − y iránymezője. Az y = x − 1 egyenes maga is megoldás (k = 1 izoklina), és minden más megoldás exponenciálisan közelít hozzá.',
        text: 'Az iránymező képlet nélkül is megmutatja a megoldások **minőségi viselkedését**: hol nőnek, hol csökkennek, mihez tartanak. Szerkesztés izoklinákkal: az `f(x, y) = k` görbék mentén minden szakasz k meredekségű.\n\n- A k = 0 izoklina mentén a megoldásoknak vízszintes az érintőjük (lokális szélsőérték lehet).\n- Ha egy izoklina egyenes, és meredeksége megegyezik k-val, akkor maga is megoldás.\n\nAz **Euler-módszer** pontosan az iránymező követése kis lépésekkel.',
        example: 'y′ = x − y. Izoklinák: `x − y = k` ⟹ `y = x − k`, párhuzamos egyenesek. A k = 1 izoklina, `y = x − 1`, meredeksége 1 – tehát megoldás. Az általános megoldás `y = x − 1 + C·e^(−x)` (ellenőrzés: `y′ = 1 − C·e^(−x) = x − y`), így x → ∞ esetén minden megoldás az y = x − 1 egyeneshez tart.',
        pitfall: 'Az iránymező szakaszai nem a megoldásgörbék darabjai, csak érintőirányok. Ahol az egyértelműség nem teljesül (lásd Peano-tétel), ott több megoldásgörbe is érintheti ugyanazt a szakaszt.',
        related: ['kozonseges-de', 'euler-modszer', 'egyensulyi-pont', 'peano-tetel', 'fazisportre'] },
      { id: 'lipschitz-feltetel', term: 'Lipschitz-feltétel', en: 'Lipschitz condition', topic: 'alapok',
        short: 'Az f(x, y) függvény az R tartományon y-ban Lipschitz-feltételt teljesít, ha van olyan, x-től és y-tól független L ≥ 0, hogy minden (x, y₁), (x, y₂) ∈ R pontpárra |f(x, y₁) − f(x, y₂)| ≤ L·|y₁ − y₂|.',
        prereq: ['analizis/kozepertektetel', 'analizis/parcialis-derivalt'],
        text: 'A feltétel azt korlátozza, milyen gyorsan változhat a jobb oldal, ha y változik – ez akadályozza meg, hogy két megoldásgörbe „szétváljon” egy közös pontból.\n\n**Gyakorlati elégséges feltétel**: ha `∂f/∂y` létezik és **folytonos** a zárt, korlátos R téglalapon, akkor f ott Lipschitz y-ban, `L = max_R |∂f/∂y|` állandóval (a Lagrange-középértéktétel miatt).\n\nFogalmak:\n\n- **globálisan** Lipschitz: egy L jó a teljes tartományon (pl. f = sin y, L = 1; lineáris f = a(x)y + b(x) korlátos a-val);\n- **lokálisan** Lipschitz: minden pontnak van olyan környezete, ahol Lipschitz (pl. f = y² a teljes síkon).\n\nA Lipschitz-tulajdonság erősebb a folytonosságnál, de gyengébb a folytonos differenciálhatóságnál: |y| Lipschitz (L = 1), mégsem differenciálható 0-ban.',
        formulas: ['lipschitz-f'],
        example: 'f(x, y) = x·y² az R = [0; 1] × [−2; 2] téglalapon: `∂f/∂y = 2xy`, ennek legnagyobb abszolút értéke R-en 2·1·2 = 4, tehát L = 4 megfelel.',
        pitfall: 'f = √|y| folytonos, de y = 0 környezetében **nem** Lipschitz: `|√|y| − 0| / |y − 0| = 1/√|y| → ∞`. Ezért y′ = √|y|, y(0) = 0 megoldása nem egyértelmű. Fordítva: a Lipschitz-feltétel csak **elégséges** az egyértelműséghez – például y′ = y·ln|y| (0-ban 0 értékkel) nem Lipschitz y = 0-nál, a megoldások mégis egyértelműek (Osgood-kritérium).',
        related: ['picard-lindelof', 'peano-tetel', 'maximalis-megoldas', 'kezdetiertek-problema'] },
      { id: 'picard-lindelof', term: 'Picard–Lindelöf-tétel (egzisztencia és unicitás)', en: 'Picard–Lindelöf theorem', topic: 'alapok',
        short: 'Legyen R = [x₀ − a; x₀ + a] × [y₀ − b; y₀ + b], f folytonos R-en és y-ban Lipschitz-feltételt teljesít R-en, M = max_R |f|. Ekkor az y′ = f(x, y), y(x₀) = y₀ feladatnak az [x₀ − h; x₀ + h] intervallumon pontosan egy megoldása van, ahol h = min(a, b/M) (M = 0 esetén h = a).',
        prereq: ['analizis/newton-leibniz', 'analizis/cauchy-sorozat'],
        text: 'A tétel **két** feltétele: (1) f **folytonos** R-en (x-ben és y-ban együtt); (2) f **Lipschitz y-ban**, egy közös L-lel. A h = min(a, b/M) intervallumhossz biztosítja, hogy a megoldásgörbe ne lépjen ki a téglalapból (a meredekség legfeljebb M).\n\n**A bizonyítás ötlete – Picard-iteráció**: a feladat ekvivalens az\n\n`y(x) = y₀ + ∫ₓ₀ˣ f(t, y(t)) dt`\n\nintegrálegyenlettel. Az `y₀(x) ≡ y₀`, `yₖ₊₁(x) = y₀ + ∫ₓ₀ˣ f(t, yₖ(t)) dt` sorozat egyenletesen konvergál a megoldáshoz (Banach-féle fixponttétel; a Lipschitz-feltétel miatt az iteráció kontrakció egy alkalmas normában).\n\n**Változatok**:\n\n- rendszerekre (y ∈ ℝⁿ) szó szerint ugyanígy, abszolút érték helyett normával – ezért az n-edrendű egyenletekre is;\n- **globális változat**: ha f folytonos az [α; β] × ℝ sávon és ott **globálisan** Lipschitz y-ban, akkor a megoldás a teljes [α; β]-n létezik és egyértelmű (ez a helyzet a folytonos együtthatós lineáris egyenleteknél).',
        formulas: ['lipschitz-f'],
        example: 'y′ = y², y(0) = 1, a = b = 1: R-en y ∈ [0; 2], tehát `M = 4`, `L = max |2y| = 4`, és `h = min(1; 1/4) = 1/4`. A tétel a [−1/4; 1/4]-en garantál egyértelmű megoldást. A tényleges megoldás `y = 1/(1 − x)`, amely a (−∞; 1)-en létezik – a tétel csak egy **biztosan jó**, nem a lehető legnagyobb intervallumot adja.\n\nPicard-iteráció y′ = y, y(0) = 1-re: y₀ = 1, y₁ = 1 + x, y₂ = 1 + x + x²/2, … – éppen eˣ Taylor-polinomjai.',
        pitfall: 'A tétel **lokális**: nem állítja, hogy a megoldás minden x-re létezik. A Lipschitz-feltétel elhagyásával az egyértelműség elveszhet (y′ = √|y|), a folytonosság elhagyásával a létezés is. A tétel feltételei elégségesek, nem szükségesek.',
        related: ['lipschitz-feltetel', 'peano-tetel', 'maximalis-megoldas', 'kezdetiertek-problema', 'rendszerre-visszavezetes'] },
      { id: 'peano-tetel', term: 'Peano-féle egzisztenciatétel', en: 'Peano existence theorem', topic: 'alapok',
        short: 'Ha f folytonos az R = [x₀ − a; x₀ + a] × [y₀ − b; y₀ + b] téglalapon és M = max_R |f|, akkor az y′ = f(x, y), y(x₀) = y₀ feladatnak az [x₀ − h; x₀ + h] intervallumon (h = min(a, b/M)) van legalább egy megoldása – de nem feltétlenül csak egy.',
        prereq: ['analizis/folytonossag'],
        visual: peSvg, caption: 'Az y′ = √|y|, y(0) = 0 feladat megoldásai: y ≡ 0 és minden c ≥ 0-ra az „ideig a tengelyen haladó, majd parabolán elváló” görbe.',
        text: 'A Peano-tétel csak **folytonosságot** kér, ezért gyengébb a feltétele, de gyengébb a következtetése is: **létezést** ad, **egyértelműséget nem**. Bizonyítása kompaktsági érveléssel történik (Euler-töröttvonalak egyenletesen konvergens részsorozata, Arzelà–Ascoli-tétel).\n\n**A klasszikus ellenpélda**: `y′ = √|y|`, `y(0) = 0`. Az f(y) = √|y| folytonos, tehát van megoldás – de minden c ≥ 0-ra\n\n`y(x) = 0`, ha x < c, és `y(x) = (x − c)²/4`, ha x ≥ c\n\nis megoldás, és y ≡ 0 is. Ellenőrzés x ≥ c-re: `y′ = (x − c)/2` és `√y = (x − c)/2`. ✓ Az x = c pontban mindkét oldali derivált 0, tehát y differenciálható. Fizikai olvasat: a „kezdeti állapot” nem határozza meg, mikor indul el a folyamat.\n\nAz egyértelműséghez a Lipschitz-feltétel kell (Picard–Lindelöf), amely itt y = 0-ban sérül.',
        example: 'A c = 1 választással y(3) = (3 − 1)²/4 = 1, a c = 0 választással y(3) = 9/4 = 2,25, az y ≡ 0 megoldással y(3) = 0 – ugyanabból a kezdeti feltételből három különböző érték.',
        pitfall: 'Gyakori tévedés: „f folytonos, tehát a megoldás egyértelmű”. Nem: a folytonosság csak a **létezéshez** elég. Ha f nem is folytonos, a létezés is elveszhet: y′ = sgn-jellegű, ugró jobb oldalra (pl. y′ = −1, ha y > 0, és y′ = 1, ha y ≤ 0) az y(0) = 0 feladatnak nincs klasszikus (differenciálható) megoldása x > 0-ra.',
        related: ['picard-lindelof', 'lipschitz-feltetel', 'kezdetiertek-problema', 'szetvalaszthato', 'iranymezo'] },
      { id: 'maximalis-megoldas', term: 'Maximális megoldás és „felrobbanás”', en: 'maximal solution, finite-time blow-up', topic: 'alapok',
        short: 'Ha f folytonos a D nyílt tartományon és ott y-ban lokálisan Lipschitz, akkor minden (x₀, y₀) ∈ D kezdeti feltételhez egyértelmű maximális megoldás tartozik egy (ω₋; ω₊) nyílt intervallumon, és ha ω₊ véges, a (x, y(x)) pont x → ω₊ esetén D minden kompakt részhalmazát elhagyja.',
        prereq: ['analizis/szetvalaszthato-de'],
        text: 'A lokális megoldás továbbfolytatható, amíg a görbe D-ben marad és nem „szalad el”. A **maximális megoldás** a már tovább nem folytatható megoldás.\n\n**Kilépési tétel**: ha D = (α; β) × ℝ és ω₊ < β, akkor `|y(x)| → ∞`, ha x → ω₊ – vagyis a megoldás véges időn belül **felrobban**. Ezért a véges létezési intervallum nem az egyenlet „hibája”, hanem a nemlineáris dinamika jellemzője.\n\n**Globális létezés** biztosított, ha f lineáris növekedésű: `|f(x, y)| ≤ A + B|y|` (pl. folytonos együtthatós lineáris egyenletek) – ilyenkor a megoldás az egész (α; β)-n létezik.',
        example: 'y′ = y², y(0) = y₀ > 0: `y = y₀/(1 − y₀x)`, a maximális intervallum (−∞; 1/y₀). y₀ = 2 esetén x = 0,5-nél a megoldás végtelenbe tart, pedig f(y) = y² mindenhol végtelenszer differenciálható.\n\ny′ = 2x(1 + y²), y(0) = 0: `y = tg(x²)`, a maximális intervallum `|x| < √(π/2) ≈ 1,2533`.',
        pitfall: 'A „sima jobb oldal ⟹ a megoldás minden x-re létezik” következtetés hamis (lásd y′ = y²). A felrobbanás helye a kezdeti értéktől függ, nem csak az egyenlettől.',
        related: ['picard-lindelof', 'lipschitz-feltetel', 'szetvalaszthato', 'egyensulyi-pont', 'logisztikus'] },
      { id: 'egyensulyi-pont', term: 'Autonóm egyenlet egyensúlyi pontja', en: 'equilibrium of an autonomous equation', topic: 'alapok',
        short: 'Az y′ = f(y) autonóm egyenletnek y ≡ c pontosan akkor megoldása, ha f(c) = 0. Ha f folytonosan differenciálható, akkor f′(c) < 0 esetén c aszimptotikusan stabil, f′(c) > 0 esetén instabil; f′(c) = 0 esetén a linearizálás nem dönt.',
        prereq: ['analizis/derivalt', 'analizis/szelsoertek'],
        text: 'Autonóm egyenletben a jobb oldal nem függ x-től (időtől), ezért a megoldások eltolhatók: ha y(x) megoldás, y(x − τ) is az.\n\n**Fázisegyenes**: az y tengelyen bejelöljük f zérushelyeit (egyensúlyok), és köztük f előjelét. Ahol f > 0, a megoldás nő, ahol f < 0, csökken. Mivel a megoldások egyértelműek (f ∈ C¹ ⟹ lokálisan Lipschitz), **nem metszhetik** az egyensúlyi megoldásokat: minden nem állandó megoldás szigorúan monoton, és vagy egy szomszédos egyensúlyhoz, vagy ±∞-hez tart.\n\n**Stabilitás f′(c) alapján**:\n\n- f′(c) < 0: a közeli megoldások c-hez tartanak (**nyelő**, aszimptotikusan stabil);\n- f′(c) > 0: távolodnak (**forrás**, instabil);\n- f′(c) = 0: bármi lehet: y′ = −y³-nál 0 aszimptotikusan stabil, y′ = y³-nál instabil, y′ = y²-nél félig stabil (alulról vonz, felülről taszít).',
        example: 'y′ = y² − 1: egyensúlyok ±1. f′(y) = 2y: `f′(−1) = −2 < 0` ⟹ −1 stabil; `f′(1) = 2 > 0` ⟹ 1 instabil. Az y(0) = 0 megoldás `y = −th x` → −1. Az y₀ > 1 kezdőértékű megoldások véges időn belül felrobbannak.',
        pitfall: 'A „stabil” egyensúly csak a közeli kezdőértékekre vonatkozik: a logisztikus egyenletben K stabil, de negatív kezdőértékről a megoldás nem K-hoz tart. f′(c) = 0 esetén a derivált előjelszabálya semmit sem mond.',
        related: ['logisztikus', 'stabilitas', 'linearizalas', 'iranymezo', 'newton-lehules'] },
      { id: 'euler-modszer', term: 'Explicit Euler-módszer', en: 'explicit Euler method', topic: 'alapok',
        short: 'Az y′ = f(x, y), y(x₀) = y₀ feladat közelítése h lépésközzel: yₖ₊₁ = yₖ + h·f(xₖ, yₖ), xₖ₊₁ = xₖ + h. Elsőrendű módszer: ha a megoldás kétszer folytonosan differenciálható és f Lipschitz y-ban, a globális hiba O(h).',
        prereq: ['analizis/erinto', 'analizis/taylor-polinom'],
        visual: euSvg, caption: 'Az y′ = y, y(0) = 1 feladat Euler-közelítései h = 0,5 és h = 0,25 lépésközzel a pontos eˣ megoldáshoz képest.',
        text: 'Minden lépésben az iránymező szerinti érintő mentén lépünk h-t: ez az elsőrendű Taylor-közelítés, `y(x + h) ≈ y(x) + h·y′(x)`.\n\n**Hibák**:\n\n- **lokális (csonkítási) hiba**: egy lépés hibája O(h²);\n- **globális hiba**: rögzített [x₀; X] intervallumon a lépések száma (X − x₀)/h, így a hiba O(h): a lépésköz felezése nagyjából felezi a hibát.\n\n**Stabilitás**: az y′ = −λy (λ > 0) tesztegyenletre `yₖ₊₁ = (1 − hλ)·yₖ`, ezért a numerikus megoldás csak `h < 2/λ` esetén cseng le. A gyorsan lecsengő komponenseket tartalmazó (**merev**) egyenleteknél ez nagyon kis lépésközt kényszerít ki – ilyenkor implicit módszer (pl. implicit Euler: `yₖ₊₁ = yₖ + h·f(xₖ₊₁, yₖ₊₁)`) kell.',
        example: 'y′ = y, y(0) = 1, cél: y(1) = e ≈ 2,718282.\n\n- h = 0,1: `y₁₀ = 1,1¹⁰ ≈ 2,593742`, hiba ≈ 0,1245;\n- h = 0,05: `y₂₀ = 1,05²⁰ ≈ 2,653298`, hiba ≈ 0,0650.\n\nA hiba közel a felére csökkent – elsőrendű módszer.',
        pitfall: 'Instabilitás: y′ = −20y, y(0) = 1, h = 0,15 esetén `1 − hλ = 1 − 3 = −2`, így `yₖ = (−2)ᵏ` – a közelítés előjelváltva felrobban, miközben a pontos megoldás e^(−20x) → 0. A kis lépésköz nem „kényelmi” kérdés, hanem a stabilitás feltétele.',
        related: ['runge-kutta', 'iranymezo', 'picard-lindelof', 'peano-tetel'] },
      { id: 'runge-kutta', term: 'Runge–Kutta-módszerek (RK4)', en: 'Runge–Kutta methods (RK4)', topic: 'alapok',
        short: 'Egylépéses módszerek, amelyek egy lépésen belül több pontban számított meredekség súlyozott átlagával lépnek. A klasszikus RK4 globális hibája O(h⁴), ha f elég sima (pl. négyszer folytonosan differenciálható).',
        prereq: ['analizis/taylor-polinom'],
        text: 'Az Euler-módszer csak a lépés elején nézi a meredekséget. A **Runge–Kutta-módszerek** a lépésen belül több „próbalépést” tesznek, és a meredekségeket úgy súlyozzák, hogy a közelítés a Taylor-sor egyre több tagjával egyezzen.\n\n- **Javított Euler (Heun)**: két meredekség, O(h²).\n- **Klasszikus RK4**: négy meredekség (k₁ a kezdőpontban, k₂ és k₃ a felezőpontban, k₄ a végpontban), súlyok 1 : 2 : 2 : 1 – a Simpson-formula rokona. Lokális hiba O(h⁵), globális O(h⁴): a lépésköz felezése a hibát kb. 16-odára csökkenti.\n\nA gyakorlatban **lépésköz-szabályozott** változatokat használnak (pl. Dormand–Prince 5(4), a MATLAB ode45 és a SciPy RK45 alapja): két különböző rendű becslés eltéréséből becsülik a hibát, és ehhez igazítják h-t.',
        formulas: ['rk4-f'],
        example: 'y′ = y, y(0) = 1, h = 0,1. Egy lépés: k₁ = 1, k₂ = 1,05, k₃ = 1,0525, k₄ = 1,10525, `y₁ = 1 + 0,1/6·(1 + 2,1 + 2,105 + 1,10525) = 1,1051708` (pontos: e^0,1 = 1,1051709). Tíz lépés után y(1) ≈ 2,7182797, a hiba ≈ 2,1·10⁻⁶ – az ugyanennyi lépéses Euler-módszer hibája ≈ 0,12 volt.',
        pitfall: 'A magas rend csak akkor érvényesül, ha a megoldás elég sima; szakadó jobb oldalnál (pl. kapcsoló, súrlódás) a pontosság romlik. Az RK4 is explicit, ezért merev egyenleteknél ugyanúgy stabilitási korlátja van, mint az Euler-módszernek.',
        related: ['euler-modszer', 'rendszerre-visszavezetes', 'picard-lindelof'] },

      /* ----- Elsőrendű egyenletek ----- */
      { id: 'szetvalaszthato', term: 'Szétválasztható változójú egyenlet', en: 'separable equation', topic: 'elsorendu',
        short: 'y′ = f(x)·g(y) alakú egyenlet, ahol f folytonos egy I, g folytonos egy J intervallumon. Ahol g(y) ≠ 0, a megoldások az ∫ dy/g(y) = ∫ f(x) dx + C összefüggésből adódnak; g minden c zérushelye az y ≡ c állandó megoldást adja.',
        prereq: ['analizis/szetvalaszthato-de', 'analizis/primitiv-fuggveny'],
        text: '**Módszer**:\n\n1. Keressük meg g zérushelyeit: ezek **állandó megoldások**.\n2. g(y) ≠ 0 esetén osszunk: `y′/g(y) = f(x)`, majd integráljunk mindkét oldalt: `G(y) = F(x) + C`, ahol G′ = 1/g, F′ = f.\n3. Fejezzük ki y-t (ha lehet), és a C állandót a kezdeti feltételből határozzuk meg.\n4. Állapítsuk meg, melyik **intervallumon** érvényes a megoldás.\n\nAz indoklás a láncszabály: `(G(y(x)))′ = y′/g(y) = f(x)`.\n\n**Egyértelműség**: ha g ráadásul Lipschitz (pl. folytonosan differenciálható), egy nem állandó megoldás sosem érheti el az állandó megoldásokat. Ha g nem Lipschitz egy zérushelyénél, a megoldások „leválhatnak” az állandó megoldásról (y′ = √|y|).',
        example: 'y′ = 2x(1 + y²), y(0) = 0. Itt g(y) = 1 + y² > 0, nincs állandó megoldás. `∫ dy/(1 + y²) = ∫ 2x dx` ⟹ `arctg y = x² + C`; y(0) = 0-ból C = 0, így `y = tg(x²)`. A megoldás csak ott érvényes, ahol x² < π/2, vagyis `|x| < √(π/2) ≈ 1,2533` – ott felrobban.',
        pitfall: 'Az osztásnál elvesznek a g(y) = 0 megoldások (y′ = y² esetén y ≡ 0). A konstanst az integráláskor kell beírni: `ln|y| = x + C`-ből `y = K·eˣ` lesz (K = ±e^C, és K = 0 az elvesztett y ≡ 0), nem `eˣ + C`.',
        related: ['elsorendu-linearis', 'peano-tetel', 'maximalis-megoldas', 'logisztikus', 'newton-lehules'] },
      { id: 'elsorendu-linearis', term: 'Elsőrendű lineáris egyenlet (integráló tényezővel)', en: 'first-order linear equation, integrating factor', topic: 'elsorendu',
        short: 'y′ + p(x)·y = q(x), ahol p és q folytonos az I intervallumon. A μ(x) = e^(P(x)) (P′ = p) szorzóval (μy)′ = μq, így y = e^(−P)(∫ q·e^P dx + C); minden x₀ ∈ I, y₀ kezdeti feltételhez pontosan egy, a teljes I-n értelmezett megoldás tartozik.',
        prereq: ['analizis/linearis-de', 'analizis/lancszabaly'],
        text: '**Integráló tényező**: a bal oldalt μ(x)-szel szorozva szorzat deriváltját szeretnénk kapni: `μy′ + μpy = (μy)′`, ami pontosan akkor teljesül, ha `μ′ = μp`, azaz `μ = e^(∫p dx)`. Ezután:\n\n`(μy)′ = μq` ⟹ `μy = ∫ μq dx + C`.\n\n**A megoldás szerkezete**: `y = C·e^(−P)` (a homogén egyenlet általános megoldása) + egy partikuláris megoldás. Ugyanezt adja az **állandó variálása** is: y = C(x)e^(−P) behelyettesítésével `C′ = q·e^P`.\n\n**Globális létezés**: mivel a jobb oldal y-ban lineáris, a megoldás nem robbanhat fel, és a teljes I-n létezik – szemben a nemlineáris egyenletekkel.',
        formulas: ['linearis-f'],
        example: 'y′ + 2y = 4x, y(0) = 1. μ = e^(2x): `(y·e^(2x))′ = 4x·e^(2x)`, parciális integrálással `y·e^(2x) = (2x − 1)e^(2x) + C`, így `y = 2x − 1 + C·e^(−2x)`. y(0) = −1 + C = 1 ⟹ C = 2. Megoldás: `y = 2x − 1 + 2e^(−2x)`, y(1) = 1 + 2e^(−2) ≈ 1,2707.',
        pitfall: 'A képlet a **normált** alakra (y′ együtthatója 1) vonatkozik. Az x·y′ − 2y = 0 egyenletnél osztás után p = −2/x, ami x = 0-ban nem folytonos – és ott valóban elromlik minden: a megoldások `y = C₁x²` (x < 0) és `y = C₂x²` (x > 0) tetszőleges C₁, C₂-vel összeillesztve, így y(0) = 0 esetén **végtelen sok**, y(0) = 1 esetén **egy sincs** megoldás.',
        related: ['integralo-tenyezo', 'bernoulli', 'szetvalaszthato', 'linearis-n-edrendu', 'newton-lehules', 'heaviside'] },
      { id: 'bernoulli', term: 'Bernoulli-féle differenciálegyenlet', en: 'Bernoulli equation', topic: 'elsorendu',
        short: 'y′ + p(x)·y = q(x)·yⁿ, ahol p, q folytonos és n valós, n ≠ 0, 1. A z = y^(1−n) helyettesítés (y > 0 tartományban; egész n-re y ≠ 0) lineáris egyenletre vezet: z′ + (1 − n)p·z = (1 − n)q.',
        prereq: ['analizis/lancszabaly'],
        text: 'n = 0 vagy n = 1 esetén az egyenlet eleve lineáris. Egyébként osszunk yⁿ-nel:\n\n`y⁻ⁿy′ + p·y^(1−n) = q`.\n\nMivel `(y^(1−n))′ = (1 − n)·y⁻ⁿ·y′`, a z = y^(1−n) új ismeretlenre\n\n`z′ + (1 − n)p·z = (1 − n)q`\n\nadódik – ez már elsőrendű lineáris, integráló tényezővel megoldható. Végül `y = z^(1/(1−n))`.\n\n**Elvesztett megoldás**: n > 0 esetén y ≡ 0 is megoldás, de az yⁿ-nel való osztásnál kiesik – külön kell feltüntetni. Nem egész n-nél (pl. n = 1/2) az yⁿ csak y ≥ 0-ra értelmes, és 0 < n < 1 esetén y = 0-nál az egyértelműség is sérülhet.',
        example: 'y′ + y = x·y², y(0) = 1/2 (n = 2). z = 1/y: `z′ − z = −x`, megoldása `z = x + 1 + C·eˣ`. z(0) = 2 ⟹ C = 1, így `y = 1/(x + 1 + eˣ)`. A nevező az x ≈ −1,2785 pontban 0, ezért a megoldás a (−1,2785; ∞) intervallumon létezik; y(1) = 1/(2 + e) ≈ 0,2119.',
        pitfall: 'A z-re kapott kezdeti feltételt is át kell számolni (z(0) = 1/y(0) = 2, nem 1/2). És a végén ellenőrizni kell, hol nem 0 a nevező: a lineáris z-egyenlet globálisan megoldható, az y = 1/z viszont nem.',
        related: ['elsorendu-linearis', 'logisztikus', 'szetvalaszthato'] },
      { id: 'egzakt', term: 'Egzakt differenciálegyenlet', en: 'exact differential equation', topic: 'elsorendu',
        short: 'Az M(x, y) dx + N(x, y) dy = 0 egyenlet egzakt a D tartományon, ha van olyan F, amelyre ∂F/∂x = M és ∂F/∂y = N; ekkor a megoldások az F(x, y) = C szintvonalak. Ha M, N folytonosan differenciálható és D egyszeresen összefüggő, az egzaktság ekvivalens a ∂M/∂y = ∂N/∂x feltétellel.',
        prereq: ['analizis/parcialis-derivalt', 'analizis/gradiens'],
        text: 'Az y′ = −M/N egyenlet differenciálformában `M dx + N dy = 0`. Ha ez egy F függvény **teljes differenciálja**, `dF = M dx + N dy`, akkor a megoldásgörbék mentén `dF = 0`, vagyis F állandó.\n\n**A feltétel** (folytonosan differenciálható M, N esetén): a Young-tétel miatt szükséges, hogy `∂M/∂y = ∂N/∂x`; egyszeresen összefüggő (például konvex: téglalap, körlap, félsík) tartományon ez elégséges is.\n\n**F meghatározása**: `F = ∫ M dx + φ(y)`, majd `∂F/∂y = N`-ből φ′(y) adódik.\n\nAz F(x, y) = C egyenletből y ott fejezhető ki x függvényeként, ahol `N = ∂F/∂y ≠ 0` (implicitfüggvény-tétel).',
        formulas: ['egzakt-f'],
        example: '(2xy + 1) dx + (x² + 2y) dy = 0, y(0) = 1. `∂M/∂y = 2x = ∂N/∂x` ✓. `F = x²y + x + φ(y)`, `∂F/∂y = x² + φ′ = x² + 2y` ⟹ φ = y². Megoldás: `x²y + x + y² = C`, a kezdeti feltételből C = 1. y-ra másodfokú: `y = (−x² + √(x⁴ − 4x + 4))/2` (a + előjel ad y(0) = 1-et). Mivel x⁴ − 4x + 4 ≥ 1 > 0, a megoldás minden x-re létezik; y(1) = 0.',
        pitfall: 'Nem egyszeresen összefüggő tartományon a ∂M/∂y = ∂N/∂x feltétel nem elég: `M = −y/(x² + y²)`, `N = x/(x² + y²)` a lyukas síkon kielégíti, de globális F nincs (az origó körüli körre vett vonalintegrál 2π, nem 0). Lokálisan F = arctg(y/x), a polárszög.',
        related: ['integralo-tenyezo', 'elsorendu-linearis', 'szetvalaszthato'] },
      { id: 'integralo-tenyezo', term: 'Integráló tényező (Euler-multiplikátor)', en: 'integrating factor', topic: 'elsorendu',
        short: 'Olyan μ(x, y) ≠ 0 függvény, amellyel szorozva a nem egzakt M dx + N dy = 0 egyenlet egzakttá válik: ∂(μM)/∂y = ∂(μN)/∂x. Ha (∂M/∂y − ∂N/∂x)/N csak x-től függ, μ(x) = exp ∫ (∂M/∂y − ∂N/∂x)/N dx megfelel.',
        prereq: ['analizis/parcialis-derivalt'],
        text: 'Az egzaktsági feltétel μ-re egy parciális differenciálegyenlet, ami általában nehezebb az eredetinél. Két könnyen kezelhető speciális eset:\n\n- **μ = μ(x)**: ha `(∂M/∂y − ∂N/∂x)/N` csak x-től függ, akkor `μ(x) = exp ∫ (∂M/∂y − ∂N/∂x)/N dx`;\n- **μ = μ(y)**: ha `(∂N/∂x − ∂M/∂y)/M` csak y-tól függ, akkor `μ(y) = exp ∫ (∂N/∂x − ∂M/∂y)/M dy`.\n\nAz elsőrendű lineáris egyenlet (`(py − q) dx + dy = 0`) éppen az első eset: `(∂M/∂y − ∂N/∂x)/N = p`, tehát `μ = e^(∫p dx)` – ez a lineáris egyenlet integráló tényezője.',
        formulas: ['egzakt-f'],
        example: '(3xy + y²) dx + (x² + xy) dy = 0. `∂M/∂y = 3x + 2y`, `∂N/∂x = 2x + y`, nem egzakt. `(∂M/∂y − ∂N/∂x)/N = (x + y)/(x(x + y)) = 1/x` ⟹ `μ = x`. Szorzás után `(3x²y + xy²) dx + (x³ + x²y) dy = 0`, amelyre mindkét vegyes derivált `3x² + 2xy` ✓. A potenciál `F = x³y + x²y²/2`, a megoldások `x³y + x²y²/2 = C`.',
        pitfall: 'A μ-vel való szorzás új megoldásokat hozhat be vagy eltüntethet ott, ahol μ = 0 vagy μ nincs értelmezve (itt az x = 0 egyenes mentén) – ezeket a pontokat külön meg kell vizsgálni. Az (x + y)-nal való egyszerűsítés is csak x + y ≠ 0-ra érvényes.',
        related: ['egzakt', 'elsorendu-linearis'] },

      /* ----- Magasabb rendű lineáris egyenletek ----- */
      { id: 'linearis-n-edrendu', term: 'n-edrendű lineáris egyenlet és a megoldások szerkezete', en: 'n-th order linear ODE, structure of solutions', topic: 'linearis',
        short: 'y⁽ⁿ⁾ + aₙ₋₁(x)y⁽ⁿ⁻¹⁾ + … + a₀(x)y = r(x), ahol az aᵢ és r folytonos az I intervallumon. Ekkor minden x₀ ∈ I-hez és n kezdeti értékhez pontosan egy, a teljes I-n létező megoldás van; a homogén egyenlet megoldásai n-dimenziós vektorteret alkotnak.',
        prereq: ['linearis-algebra/vektorter', 'linearis-algebra/dimenzio', 'analizis/masodrendu-de'],
        text: '**Egzisztencia és unicitás**: az egyenlet elsőrendű rendszerré írható, amelynek jobb oldala globálisan Lipschitz minden kompakt részintervallumon, ezért a megoldás a **teljes I-n** létezik és egyértelmű.\n\n**Homogén egyenlet** (r ≡ 0): megoldások lineáris kombinációja is megoldás (**szuperpozíció**), a megoldáshalmaz **n-dimenziós vektortér**. Egy bázisa az **alaprendszer**: n lineárisan független megoldás, y₁, …, yₙ.\n\n**Inhomogén egyenlet**: az általános megoldás\n\n`y = y_p + c₁y₁ + … + cₙyₙ`,\n\nahol y_p **egy** partikuláris megoldás. Két inhomogén megoldás különbsége a homogén egyenletet elégíti ki.\n\n**Partikuláris megoldás keresése**: állandó együtthatóknál és speciális r-nél próbafüggvénnyel, általában állandók variálásával.',
        example: 'y″ − y = 0: alaprendszer `eˣ, e^(−x)` (vagy `ch x, sh x` – ugyanannak a térnek másik bázisa). Az y″ − y = −2 egyenletnek `y_p = 2` megoldása, tehát az általános megoldás `y = 2 + c₁eˣ + c₂e^(−x)`.',
        pitfall: 'A tétel a **normált** alakra szól (y⁽ⁿ⁾ együtthatója 1). Ha az eredeti főegyüttható valahol 0, ott a feltétel sérül: `x²y″ − 2xy′ + 2y = 0`-nak x és x² is megoldása, és az y(0) = 0, y′(0) = 0 feltételt minden `y = C·x²` kielégíti – végtelen sok megoldás, mert x = 0 szinguláris pont.',
        related: ['wronski', 'karakterisztikus-egyenlet', 'probafuggveny', 'allando-varialas', 'rendszerre-visszavezetes', 'elsorendu-linearis'] },
      { id: 'wronski', term: 'Wronski-determináns', en: 'Wronskian', topic: 'linearis',
        short: 'Az y₁, …, yₙ függvények Wronski-determinánsa a függvényekből és első n − 1 deriváltjukból álló mátrix determinánsa. Ha az yᵢ egy folytonos együtthatós, homogén lineáris egyenlet megoldásai az I-n, akkor pontosan akkor alkotnak alaprendszert, ha W(x₀) ≠ 0 valamely x₀ ∈ I-ben – ekkor W sehol sem 0 az I-n.',
        prereq: ['linearis-algebra/determinans', 'linearis-algebra/linearis-fuggetlenseg'],
        text: 'Két függvényre `W = det [y₁ y₂; y₁′ y₂′] = y₁y₂′ − y₂y₁′`.\n\n**Két különböző állítás** – ezeket gyakran összekeverik:\n\n1. **Tetszőleges** (elég sokszor differenciálható) függvényekre: ha W(x₀) ≠ 0 **valamely** pontban, akkor a függvények lineárisan függetlenek I-n. Fordítva nem igaz.\n2. **Megoldásokra** (homogén lineáris egyenlet, folytonos együtthatók I-n): vagy W ≡ 0 az I-n (a megoldások függők), vagy W(x) ≠ 0 minden x ∈ I-re (függetlenek). Ezt az **Abel–Liouville-formula** mutatja: `W(x) = W(x₀)·exp(−∫ₓ₀ˣ aₙ₋₁(t) dt)`, és az exponenciális sosem 0.\n\nAlkalmazás: ha W egyetlen pontban nem 0, már alaprendszerünk van; ha egy megoldás ismert, az Abel-formula alapján a második is megkereshető (rendcsökkentés).',
        formulas: ['wronski-f'],
        example: 'y″ − 3y′ + 2y = 0, y₁ = eˣ, y₂ = e^(2x): `W = eˣ·2e^(2x) − e^(2x)·eˣ = e^(3x) ≠ 0` – alaprendszer. Az Abel-formulával: aₙ₋₁ = −3, W(0) = 1 ⟹ `W(x) = e^(3x)` ✓.',
        pitfall: 'W ≡ 0 tetszőleges függvényekre **nem** jelent lineáris összefüggést: y₁ = x² és y₂ = x·|x| a teljes ℝ-en differenciálható, `W = x²·2|x| − x|x|·2x = 0` minden x-re, mégis függetlenek (x > 0-n y₂ = y₁, x < 0-n y₂ = −y₁). Ellentmondás nincs: ez a két függvény nem lehet egy normált, folytonos együtthatós másodrendű egyenlet közös alaprendszere.',
        related: ['linearis-n-edrendu', 'allando-varialas', 'karakterisztikus-egyenlet', 'linearis-rendszer'] },
      { id: 'karakterisztikus-egyenlet', term: 'Állandó együtthatós homogén egyenlet, karakterisztikus egyenlet', en: 'constant-coefficient homogeneous equation, characteristic equation', topic: 'linearis',
        short: 'Az aₙy⁽ⁿ⁾ + … + a₁y′ + a₀y = 0 (aᵢ valós állandók, aₙ ≠ 0) egyenletnek y = e^(λx) pontosan akkor megoldása, ha λ gyöke a p(λ) = aₙλⁿ + … + a₁λ + a₀ = 0 karakterisztikus egyenletnek. n különböző valós gyök esetén e^(λ₁x), …, e^(λₙx) alaprendszer.',
        prereq: ['analizis/masodrendu-de', 'linearis-algebra/sajatertek'],
        text: 'Behelyettesítve: `(e^(λx))⁽ᵏ⁾ = λᵏe^(λx)`, így az egyenlet `p(λ)·e^(λx) = 0` alakú, és e^(λx) ≠ 0. A deriválást D operátorral jelölve az egyenlet `p(D)y = 0`, és p(D) a gyöktényezők szorzatára bomlik.\n\nA gyökök típusa szerint:\n\n- **különböző valós gyökök**: `e^(λᵢx)`;\n- **többszörös gyök**: m-szeres λ-hoz `e^(λx), x·e^(λx), …, x^(m−1)e^(λx)`;\n- **komplex gyökpár** α ± iβ: `e^(αx) cos βx`, `e^(αx) sin βx`.\n\nÖsszesen mindig n független megoldás jön ki – ez az alaprendszer. A karakterisztikus polinom megegyezik az ekvivalens elsőrendű rendszer mátrixának karakterisztikus polinomjával (sajátértékek!).',
        formulas: ['karakterisztikus-f'],
        example: 'y″ − 3y′ + 2y = 0, y(0) = 0, y′(0) = 1. `λ² − 3λ + 2 = (λ − 1)(λ − 2) = 0` ⟹ `y = C₁eˣ + C₂e^(2x)`. Feltételek: C₁ + C₂ = 0, C₁ + 2C₂ = 1 ⟹ C₂ = 1, C₁ = −1. Megoldás: `y = e^(2x) − eˣ`.',
        pitfall: 'A módszer csak **állandó** együtthatókra működik: x²y″ + xy′ − y = 0-ban e^(λx) nem vezet célra (ez Euler–Cauchy-egyenlet, ott y = xʳ a jó próbafüggvény x > 0-ra). Többszörös gyöknél a két „egyforma” e^(λx) nem két független megoldás.',
        related: ['tobbszoros-gyok', 'komplex-gyok', 'probafuggveny', 'linearis-n-edrendu', 'sajatertek-modszer', 'rugo-tomeg'] },
      { id: 'tobbszoros-gyok', term: 'Többszörös karakterisztikus gyök', en: 'repeated characteristic root', topic: 'linearis',
        short: 'Ha λ a karakterisztikus polinom m-szeres gyöke, akkor e^(λx), x·e^(λx), …, x^(m−1)·e^(λx) m lineárisan független megoldás; másodrendű esetben kettős gyöknél y = (C₁ + C₂x)e^(λx).',
        prereq: ['linearis-algebra/multiplicitas'],
        text: 'Ha p(λ) = (λ − λ₀)ᵐ·q(λ), akkor a megfelelő operátor tartalmazza a `(D − λ₀)ᵐ` tényezőt. Mivel\n\n`(D − λ₀)(xᵏe^(λ₀x)) = k·x^(k−1)e^(λ₀x)`,\n\na `(D − λ₀)ᵐ` operátor minden k < m-re eltünteti az `xᵏe^(λ₀x)` függvényt.\n\nFizikai jelentés: a másodrendű rezgőegyenletben a kettős gyök a **kritikus csillapítás**: a rendszer a leggyorsabban tér vissza túllendülés nélkül.\n\nÁltalánosítás komplex többszörös gyökre: m-szeres α ± iβ esetén `xᵏe^(αx) cos βx` és `xᵏe^(αx) sin βx`, k = 0, …, m − 1.',
        example: 'y″ + 4y′ + 4y = 0, y(0) = 1, y′(0) = 0. `λ² + 4λ + 4 = (λ + 2)² = 0`, kettős gyök −2: `y = (C₁ + C₂x)e^(−2x)`. y(0) = C₁ = 1; `y′(0) = −2C₁ + C₂ = 0` ⟹ C₂ = 2. Megoldás: `y = (1 + 2x)e^(−2x)`, y(1) = 3e^(−2) ≈ 0,4060.',
        pitfall: 'Kettős gyöknél a `C₁e^(λx) + C₂e^(λx) = (C₁ + C₂)e^(λx)` valójában egy állandó, így két kezdeti feltételt nem lehet vele kielégíteni. Az x-szel szorzott tag nem „javítás”, hanem a második független megoldás.',
        related: ['karakterisztikus-egyenlet', 'komplex-gyok', 'rugo-tomeg', 'matrixexponencialis'] },
      { id: 'komplex-gyok', term: 'Komplex karakterisztikus gyökök', en: 'complex characteristic roots', topic: 'linearis',
        short: 'Valós együtthatós egyenletnél a komplex gyökök konjugált párokban lépnek fel; az α ± iβ (β ≠ 0) gyökpárhoz az e^(αx) cos βx és e^(αx) sin βx valós, lineárisan független megoldások tartoznak.',
        prereq: ['linearis-algebra/komplex-sajatertek'],
        text: 'Az e^((α + iβ)x) komplex megoldás az Euler-formulával `e^(αx)(cos βx + i sin βx)`. Valós együtthatós egyenletnél a valós és a képzetes rész külön-külön is megoldás, ezek adják a két valós megoldást.\n\nA megoldás **amplitúdó–fázis alakban**: `C₁ cos βx + C₂ sin βx = R cos(βx − φ)`, ahol `R = √(C₁² + C₂²)`, `tg φ = C₂/C₁`.\n\nJelentés:\n\n- α < 0: **csillapodó** rezgés (burkoló e^(αx));\n- α = 0: **harmonikus** rezgés, állandó amplitúdó;\n- α > 0: **gerjedő** rezgés.\n\nA kvázi-periódus 2π/β, a körfrekvencia β.',
        formulas: ['karakterisztikus-f'],
        example: 'y″ + 2y′ + 10y = 0, y(0) = 1, y′(0) = 2. `λ = −1 ± 3i` ⟹ `y = e^(−x)(C₁ cos 3x + C₂ sin 3x)`. y(0) = C₁ = 1; `y′(0) = −C₁ + 3C₂ = 2` ⟹ C₂ = 1. Megoldás: `y = e^(−x)(cos 3x + sin 3x) = √2·e^(−x)cos(3x − π/4)`.',
        pitfall: 'A deriválásnál a szorzatszabályt e^(αx)-re is alkalmazni kell: `y′(0) = α·C₁ + β·C₂`, nem csak β·C₂. A komplex megoldást nem szabad „valós részére” cserélni, ha az egyenlet együtthatói komplexek.',
        related: ['karakterisztikus-egyenlet', 'tobbszoros-gyok', 'fokusz', 'rugo-tomeg', 'rlc-kor'] },
      { id: 'probafuggveny', term: 'Próbafüggvény-módszer (határozatlan együtthatók)', en: 'method of undetermined coefficients', topic: 'linearis',
        short: 'Állandó együtthatós egyenletre, ha a jobb oldal r(x) = e^(αx)(P(x) cos βx + Q(x) sin βx) alakú (P, Q polinomok): a partikuláris megoldást x^m·e^(αx)(A(x) cos βx + B(x) sin βx) alakban keressük, ahol A, B ismeretlen együtthatós, max(deg P, deg Q) fokú polinomok, m pedig α + iβ multiplicitása mint karakterisztikus gyök (0, ha nem gyök).',
        prereq: ['analizis/masodrendu-de'],
        text: '**Alkalmazhatósági feltételek**: (1) **állandó** együtthatók; (2) a jobb oldal polinomok, exponenciálisok, szinuszok és koszinuszok szorzataiból és összegeiből áll. Más esetben (pl. 1/x, tg x, ln x) az állandók variálása kell.\n\n**Tipikus próbafüggvények** (m = 0, azaz nincs rezonancia):\n\n- r = polinom (k-adfokú) ⟹ k-adfokú polinom;\n- r = c·e^(αx) ⟹ A·e^(αx);\n- r = c·cos βx vagy c·sin βx ⟹ A cos βx + B sin βx (**mindkét** tag kell!).\n\n**Rezonancia-szabály**: ha a próbafüggvény (egy tagja) a homogén egyenletnek is megoldása, szorozzuk x^m-mel, ahol m a megfelelő gyök multiplicitása.\n\n**Szuperpozíció**: összeg alakú jobb oldalnál tagonként keresünk partikuláris megoldást, és összeadjuk őket.',
        example: 'y″ − 3y′ + 2y = 4x: próba `Ax + B` ⟹ `−3A + 2Ax + 2B = 4x` ⟹ A = 2, B = 3, `y_p = 2x + 3`.\n\ny″ − 3y′ + 2y = eˣ: az eˣ a homogén egyenlet megoldása (λ = 1 egyszeres gyök), ezért m = 1, próba `A·x·eˣ`. Behelyettesítve `−A·eˣ = eˣ` ⟹ A = −1, `y_p = −x·eˣ`.',
        pitfall: 'Rezonanciánál a „kézenfekvő” A·eˣ próba 0-t ad, és nincs megoldás A-ra – ez nem azt jelenti, hogy nincs partikuláris megoldás, hanem hogy x-szel szorozni kell. A kezdeti feltételeket mindig a **teljes** megoldásra (homogén + partikuláris) kell kiírni.',
        related: ['allando-varialas', 'karakterisztikus-egyenlet', 'rezonancia', 'linearis-n-edrendu', 'laplace-kezdetiertek'] },
      { id: 'allando-varialas', term: 'Állandók variálása (Lagrange-módszer)', en: 'variation of parameters', topic: 'linearis',
        short: 'Az y″ + p(x)y′ + q(x)y = r(x) egyenletnél (p, q, r folytonos I-n, y₁, y₂ alaprendszer, W a Wronski-determinánsuk) egy partikuláris megoldás y_p = −y₁∫(y₂r/W)dx + y₂∫(y₁r/W)dx. Tetszőleges folytonos r-re és változó együtthatókra is működik.',
        prereq: ['analizis/primitiv-fuggveny'],
        text: 'A homogén megoldás `c₁y₁ + c₂y₂` állandóit függvényekkel helyettesítjük: `y = c₁(x)y₁ + c₂(x)y₂`. Két ismeretlen függvényhez két egyenlet kell; az egyiket szabadon választjuk úgy, hogy y′-ben ne jelenjen meg c₁′, c₂′:\n\n`c₁′y₁ + c₂′y₂ = 0`,\n`c₁′y₁′ + c₂′y₂′ = r`.\n\nEz egy lineáris egyenletrendszer c₁′-re és c₂′-re, amelynek determinánsa éppen W ≠ 0 – a Cramer-szabályból adódik a képlet.\n\nn-edrendű esetre ugyanígy: n − 1 „segédfeltétel” és a Wronski-mátrix. Elsőrendű rendszerekre: `x_p(t) = Φ(t)∫Φ(s)⁻¹b(s) ds` (Φ alapmátrix).',
        formulas: ['allando-varialas-f', 'wronski-f'],
        example: 'y″ + y = 1/cos x a (−π/2; π/2) intervallumon (itt a próbafüggvény-módszer nem alkalmazható). y₁ = cos x, y₂ = sin x, W = 1.\n\n- `c₁′ = −y₂r/W = −tg x` ⟹ `c₁ = ln(cos x)`;\n- `c₂′ = y₁r/W = 1` ⟹ `c₂ = x`.\n\n`y_p = cos x·ln(cos x) + x·sin x`. (Numerikus ellenőrzés: a maradék y_p″ + y_p − 1/cos x a gépi pontosságon belül 0.)',
        pitfall: 'A képletben r a **normált** egyenlet jobb oldala: 2y″ + 2y = 2/cos x esetén is r = 1/cos x. A megoldás csak olyan intervallumon érvényes, ahol p, q, r folytonos – itt (−π/2; π/2)-n, nem az egész számegyenesen.',
        related: ['probafuggveny', 'wronski', 'linearis-n-edrendu', 'konvolucio'] },

      /* ----- Lineáris rendszerek, fázissík, stabilitás ----- */
      { id: 'rendszerre-visszavezetes', term: 'Magasabb rendű egyenlet átírása elsőrendű rendszerré', en: 'reduction to a first-order system', topic: 'rendszer',
        short: 'Az y⁽ⁿ⁾ = f(x, y, y′, …, y⁽ⁿ⁻¹⁾) egyenlet az x₁ = y, x₂ = y′, …, xₙ = y⁽ⁿ⁻¹⁾ új ismeretlenekkel az x₁′ = x₂, …, xₙ₋₁′ = xₙ, xₙ′ = f(x, x₁, …, xₙ) elsőrendű rendszerrel ekvivalens; ezért n-edrendű egyenlethez n kezdeti feltétel kell.',
        prereq: ['linearis-algebra/matrix'],
        text: 'Ez az átírás az elmélet és a numerika közös alapja:\n\n- a Picard–Lindelöf-tétel rendszerekre kimondott változata így azonnal érvényes n-edrendű egyenletekre is (f folytonos, és a második változócsoportban Lipschitz);\n- a numerikus megoldók (Euler, RK4, ode45) elsőrendű rendszereket kezelnek;\n- az **állapotváltozók** (pl. hely és sebesség, töltés és áram) természetes fizikai leírást adnak.\n\nLineáris, állandó együtthatós egyenlet esetén a rendszer `x′ = Ax` alakú, ahol A a **kísérőmátrix** (companion matrix), és A karakterisztikus polinomja megegyezik az egyenlet karakterisztikus polinomjával.',
        example: 'x″ + 0,4x′ + 4x = 0 (csillapított rugó). x₁ = x, x₂ = x′: `x₁′ = x₂`, `x₂′ = −4x₁ − 0,4x₂`, azaz `A = [0 1; −4 −0,4]`. A karakterisztikus polinomja `λ² + 0,4λ + 4` – ugyanaz, mint az eredeti egyenleté.',
        pitfall: 'A második derivált nem lesz új „független” változó: az x₁′ = x₂ összefüggés a rendszer része, nem szabad elhagyni. A kezdeti feltételeket is át kell írni: x(0) és x′(0) helyett x₁(0) és x₂(0).',
        related: ['linearis-rendszer', 'picard-lindelof', 'runge-kutta', 'karakterisztikus-egyenlet', 'fazisportre'] },
      { id: 'linearis-rendszer', term: 'Lineáris differenciálegyenlet-rendszer, alapmátrix', en: 'linear system of ODEs, fundamental matrix', topic: 'rendszer',
        short: 'x′ = A(t)x + b(t), ahol az n×n-es A(t) és a b(t) folytonos az I intervallumon. Ekkor minden t₀ ∈ I, x₀ ∈ ℝⁿ kezdeti feltételhez egyetlen, a teljes I-n létező megoldás van; a homogén rendszer megoldásai n-dimenziós teret alkotnak.',
        prereq: ['linearis-algebra/linearis-de-rendszer', 'linearis-algebra/bazis'],
        text: '**Alapmátrix**: az a Φ(t) mátrix, amelynek oszlopai a homogén rendszer n lineárisan független megoldása. Ekkor `Φ′ = AΦ`, és minden megoldás `x(t) = Φ(t)c` alakú. A függetlenséget a **Liouville-formula** ellenőrzi:\n\n`det Φ(t) = det Φ(t₀)·exp ∫ₜ₀ᵗ tr A(s) ds`,\n\ntehát det Φ vagy sehol sem 0, vagy azonosan 0 (a skaláris Wronski-determináns általánosítása).\n\n**Állandó A** esetén Φ(t) = e^(At) (a mátrixexponenciális), és az inhomogén feladat megoldása az **állandók variálásával**:\n\n`x(t) = e^(A(t − t₀))x₀ + ∫ₜ₀ᵗ e^(A(t − s))b(s) ds`.\n\nAz első tag a kezdeti állapot hatása (szabad válasz), a második a gerjesztésé (kényszerválasz).',
        formulas: ['matrixexp-f'],
        example: 'x₁′ = x₂, x₂′ = −x₁ (`A = [0 1; −1 0]`). Két megoldás: (cos t; −sin t) és (sin t; cos t), így `Φ(t) = [cos t sin t; −sin t cos t]`, det Φ = 1. Liouville: tr A = 0 ⟹ det Φ állandó ✓. Az x(0) = (1; 0) megoldás `(cos t; −sin t)`.',
        pitfall: 'Változó együtthatós rendszereknél a megoldás **nem** `exp(∫A dt)·x₀`, hacsak A(t) és A(s) nem felcserélhetők minden t, s-re. A pillanatnyi sajátértékekből sem lehet a stabilitásra következtetni (vannak olyan A(t)-k, amelyeknek minden időpontban negatív valós részű sajátértékei vannak, a rendszer mégis instabil).',
        related: ['sajatertek-modszer', 'matrixexponencialis', 'rendszerre-visszavezetes', 'wronski', 'stabilitas'] },
      { id: 'sajatertek-modszer', term: 'Megoldás sajátvektorokkal', en: 'eigenvector method', topic: 'rendszer',
        short: 'Ha Av = λv, akkor x(t) = e^(λt)v megoldása az x′ = Ax rendszernek. Ha A-nak n lineárisan független sajátvektora van (A diagonalizálható), az általános megoldás x(t) = c₁e^(λ₁t)v₁ + … + cₙe^(λₙt)vₙ.',
        prereq: ['linearis-algebra/sajatertek', 'linearis-algebra/diagonalizalas'],
        text: 'Behelyettesítve: `(e^(λt)v)′ = λe^(λt)v = e^(λt)Av`. A sajátvektor iránya „invariáns”: az ott induló megoldás végig ezen az egyenesen marad, és csak e^(λt) szerint nyúlik vagy zsugorodik.\n\n**Komplex sajátérték** λ = α + iβ, v = a + ib (a, b valós vektorok): a komplex megoldás valós és képzetes része\n\n`e^(αt)(a cos βt − b sin βt)` és `e^(αt)(a sin βt + b cos βt)`\n\nkét valós, független megoldás.\n\n**Nem diagonalizálható A** (a geometriai multiplicitás kisebb az algebrainál): általánosított sajátvektor kell. Kétszeres λ, egy v sajátvektor esetén `(A − λE)w = v`, és a második megoldás `e^(λt)(w + t·v)`.',
        example: 'A = [1 2; 2 1], x(0) = (2; 0). λ₁ = 3, v₁ = (1; 1); λ₂ = −1, v₂ = (1; −1). x(0) = v₁ + v₂, így `x(t) = e^(3t)(1; 1) + e^(−t)(1; −1)`. Ellenőrzés t = 0-ban: (2; 0) ✓.',
        pitfall: 'Nem diagonalizálható mátrixnál a „sajátvektoros” megoldások nem adnak elég független megoldást, és a t·e^(λt) tag elmaradása rossz stabilitási következtetéshez is vezethet (lásd A = [0 1; 0 0]).',
        related: ['linearis-rendszer', 'matrixexponencialis', 'csomopont', 'nyeregpont', 'fokusz', 'karakterisztikus-egyenlet'] },
      { id: 'matrixexponencialis', term: 'Mátrixexponenciális', en: 'matrix exponential', topic: 'rendszer',
        short: 'e^(At) = E + At + (At)²/2! + … minden négyzetes A-ra és minden t-re konvergens sor; az x′ = Ax, x(0) = x₀ feladat egyetlen megoldása x(t) = e^(At)x₀.',
        prereq: ['linearis-algebra/diagonalizalas', 'linearis-algebra/cayley-hamilton', 'analizis/taylor-sor'],
        text: '**Tulajdonságok**:\n\n- `d/dt e^(At) = A·e^(At)`, `e^(A·0) = E`;\n- `e^(A(t+s)) = e^(At)·e^(As)`, és `(e^(At))⁻¹ = e^(−At)` – tehát mindig invertálható;\n- `e^(A+B) = e^A·e^B`, **ha AB = BA**;\n- `det e^(At) = e^(t·tr A)`.\n\n**Kiszámítás**:\n\n- diagonalizálható A = VDV⁻¹: `e^(At) = V·diag(e^(λᵢt))·V⁻¹`;\n- Jordan-blokk A = λE + N (N nilpotens): `e^(At) = e^(λt)(E + Nt + N²t²/2! + …)`, a sor véges;\n- Cayley–Hamilton-tétellel: e^(At) kifejezhető E, A, …, Aⁿ⁻¹ kombinációjaként;\n- Laplace-transzformációval: `e^(At) = ℒ⁻¹{(sE − A)⁻¹}`.',
        formulas: ['matrixexp-f'],
        example: 'A = [−1 1; 0 −1] = −E + N, N = [0 1; 0 0], N² = 0. Mivel −E és N felcserélhető: `e^(At) = e^(−t)(E + Nt) = e^(−t)[1 t; 0 1]`. A t·e^(−t) tag a kettős sajátérték „nyoma”.',
        pitfall: 'Felcserélhetőség nélkül `e^(A+B) ≠ e^A·e^B`. Ellenpélda: A = [0 1; 0 0], B = [0 0; 1 0]: `e^A·e^B = [2 1; 1 1]`, míg `e^(A+B) = [ch 1 sh 1; sh 1 ch 1] ≈ [1,543 1,175; 1,175 1,543]`. És e^(At) **nem** az elemenkénti exponenciális.',
        related: ['linearis-rendszer', 'sajatertek-modszer', 'tobbszoros-gyok', 'stabilitas', 'inverz-laplace'] },
      { id: 'fazisportre', term: 'Fázissík és fázisportré', en: 'phase plane, phase portrait', topic: 'rendszer',
        short: 'Kétdimenziós autonóm rendszer (x′ = f(x), x ∈ ℝ²) megoldásainak pályái (trajektóriái) az (x₁, x₂) síkon, az idő paraméterként. Ha f lokálisan Lipschitz, a pályák nem metszik egymást; lineáris x′ = Ax rendszernél (det A ≠ 0) egyetlen egyensúlyi pont az origó.',
        prereq: ['linearis-algebra/sajatertek'],
        text: 'A fázisportré a megoldások **minőségi** képe: nem az x(t) grafikonját rajzoljuk, hanem az állapot útját a fázissíkon. Egy rugónál a két koordináta a kitérés és a sebesség.\n\n**Alaptények** (f lokálisan Lipschitz):\n\n- minden ponton pontosan egy pálya megy át, ezért a pályák **nem metszik egymást** és nem ágaznak el;\n- az **egyensúlyi pontok** (f(x̄) = 0) maguk is pályák (egy pontból állnak);\n- a zárt pályák **periodikus** megoldásoknak felelnek meg.\n\n**Lineáris rendszerek osztályozása** a sajátértékek szerint (det A ≠ 0):\n\n- valós, azonos előjelű: **csomópont**;\n- valós, ellentétes előjelű: **nyeregpont**;\n- komplex, nem nulla valós résszel: **fókusz** (spirálpont);\n- tisztán képzetes: **centrum**.\n\nHa det A = 0, az egyensúlyi pontok egy egyenest (vagy az egész síkot) alkotnak.',
        example: 'A rugóegyenlet x″ + 4x = 0 rendszere `x₁′ = x₂`, `x₂′ = −4x₁` (centrum): a pályák a `4x₁² + x₂² = állandó` ellipszisek, ami az energiamegmaradás – `½·x₂² + 2x₁²` a mozgási és a rugalmas energia összege (m = 1, k = 4).',
        pitfall: 'A pályák metszéspontja a fázisportrén csak az egyensúlyi pontban „látszik” – valójában ott sem metszenek, csak végtelen idő alatt érkeznek oda. Nem autonóm rendszereknél (f függ t-től) a pályák metszhetik egymást, ott a fázissík nem ad teljes képet.',
        related: ['csomopont', 'nyeregpont', 'fokusz', 'centrum', 'nyom-determinans', 'linearizalas', 'iranymezo'] },
      { id: 'csomopont', term: 'Csomópont', en: 'node', topic: 'rendszer',
        short: 'A kétdimenziós x′ = Ax rendszer origója csomópont, ha A sajátértékei valósak, nem nullák és azonos előjelűek (det A > 0, (tr A)² ≥ 4 det A). Mindkettő negatív: stabil (aszimptotikusan stabil) csomópont; mindkettő pozitív: instabil.',
        prereq: ['linearis-algebra/sajatertek'],
        visual: nodeSvg, caption: 'Stabil csomópont: minden pálya az origóba fut; a sajátirányokon (szaggatott) a pályák egyenesek.',
        text: 'λ₁ ≠ λ₂ esetén a megoldás `x(t) = c₁e^(λ₁t)v₁ + c₂e^(λ₂t)v₂`. Stabil esetben (λ₂ < λ₁ < 0) a gyorsabban lecsengő v₂-komponens hamar eltűnik, ezért a pályák – a v₂ egyenesén haladók kivételével – a **lassú sajátirány** (v₁) **érintőjével** érkeznek az origóba, a végtelen felől pedig a gyors irányral párhuzamosan jönnek.\n\nEgyenlő sajátértékek (λ₁ = λ₂ = λ):\n\n- ha A = λE, minden irány sajátirány: **csillagpont** (a pályák félegyenesek);\n- ha csak egy sajátvektor van: **elfajult (egyirányú) csomópont**, a megoldásban `t·e^(λt)` tag jelenik meg.',
        example: 'A = [−3 1; 1 −3]: `λ₁ = −2`, v₁ = (1; 1); `λ₂ = −4`, v₂ = (1; −1). `x(t) = c₁e^(−2t)(1; 1) + c₂e^(−4t)(1; −1)` – mindkét tag 0-hoz tart, a pályák az (1; 1) irány mentén érkeznek.',
        pitfall: 'Nem a mátrixelemek előjele dönt: A = [−1 3; 3 −1] átlója negatív, mégis λ = 2 és −4 – nyeregpont, instabil. Mindig a sajátértékeket (vagy a nyomot és a determinánst) kell nézni.',
        related: ['fazisportre', 'nyeregpont', 'fokusz', 'nyom-determinans', 'stabilitas', 'sajatertek-modszer'] },
      { id: 'nyeregpont', term: 'Nyeregpont', en: 'saddle point', topic: 'rendszer',
        short: 'A kétdimenziós x′ = Ax rendszer origója nyeregpont, ha A sajátértékei valósak és ellentétes előjelűek – ez pontosan akkor van, ha det A < 0. A nyeregpont mindig instabil.',
        prereq: ['linearis-algebra/sajatertek', 'linearis-algebra/determinans'],
        visual: saddleSvg, caption: 'Nyeregpont: a v₂ egyenesén indulók az origóba tartanak, minden más pálya végül a v₁ irány mentén távolodik.',
        text: 'Ha λ₁ > 0 > λ₂, a megoldás `x(t) = c₁e^(λ₁t)v₁ + c₂e^(λ₂t)v₂`. Csak a c₁ = 0 esetben (a **stabil sokaság**, itt a v₂ egyenese) tart a megoldás 0-hoz; ha c₁ ≠ 0, az e^(λ₁t) tag miatt a megoldás végtelenbe tart.\n\nMivel det A = λ₁λ₂, a nyeregpont feltétele egyszerűen **det A < 0** – a sajátértékeket ki sem kell számolni.\n\nFizikai példa: a fordított inga (felső egyensúlyi helyzet) linearizáltja nyeregpont: elméletileg van olyan pontosan beállított indítás, amely az egyensúlyhoz tart, de bármilyen kis zavar eltávolít tőle.',
        example: 'A = [1 2; 2 1]: det A = −3 < 0 ⟹ nyeregpont. λ₁ = 3, v₁ = (1; 1); λ₂ = −1, v₂ = (1; −1). Az x(0) = (1; −1) megoldás `e^(−t)(1; −1)` → 0, az x(0) = (1,01; −1) megoldásban viszont `c₁ = 0,005 ≠ 0`, így ez végül végtelenbe tart.',
        pitfall: '„Van olyan megoldás, amely 0-hoz tart, tehát stabil” – hibás. A stabilitás azt kívánja, hogy **minden** elég közeli kezdőértékből induló megoldás közel maradjon; a nyeregpontnál tetszőlegesen közel is vannak távolodó megoldások.',
        related: ['fazisportre', 'csomopont', 'nyom-determinans', 'stabilitas', 'linearizalas'] },
      { id: 'fokusz', term: 'Fókusz (spirálpont)', en: 'focus, spiral point', topic: 'rendszer',
        short: 'A kétdimenziós x′ = Ax rendszer origója fókusz, ha A sajátértékei λ = α ± iβ alakúak, α ≠ 0 és β ≠ 0. α < 0 esetén a pályák befelé csavarodó spirálok (aszimptotikusan stabil), α > 0 esetén kifelé (instabil).',
        prereq: ['linearis-algebra/komplex-sajatertek'],
        visual: spiralSvg, caption: 'Stabil fókusz: e^(−t/2) szerint zsugorodó, 2 rad/s szögsebességgel forgó pályák.',
        text: 'A valós alakú megoldások `e^(αt)(a cos βt − b sin βt)` típusúak: a β körfrekvenciás forgás és az e^(αt) szerinti nyúlás/zsugorodás együtt spirált ad.\n\n- A **kvázi-periódus** (egy körülfordulás ideje) 2π/β.\n- Egy körülfordulás alatt a távolság (alkalmas koordinátákban) `e^(2πα/β)`-szorosára változik.\n- **Forgásirány**: az (1; 0) pontban a sebesség (a₁₁; a₂₁); komplex sajátértékeknél a₂₁ ≠ 0, és a₂₁ > 0 esetén a forgás pozitív (az óramutatóval ellentétes), a₂₁ < 0 esetén negatív.\n\nA csillapított rezgés (ζ < 1) fázisportréja stabil fókusz.',
        example: 'A = [−0,5 −2; 2 −0,5]: `λ = −0,5 ± 2i`. Ekkor `e^(At) = e^(−t/2)[cos 2t −sin 2t; sin 2t cos 2t]`: forgatás 2t szöggel és zsugorítás. Egy körülfordulás ideje π, ezalatt a sugár `e^(−π/2) ≈ 0,208`-szorosára csökken.',
        pitfall: 'A komplex sajátérték önmagában nem dönti el a stabilitást – a **valós rész** előjele dönt. α = 0 esetén nem fókusz, hanem centrum van, és a „kicsit pozitív/negatív” α teljesen más hosszú távú viselkedést ad.',
        related: ['centrum', 'csomopont', 'komplex-gyok', 'nyom-determinans', 'stabilitas', 'rugo-tomeg'] },
      { id: 'centrum', term: 'Centrum (örvénypont)', en: 'center', topic: 'rendszer',
        short: 'A kétdimenziós x′ = Ax rendszer origója centrum, ha A sajátértékei tisztán képzetesek, λ = ±iβ, β ≠ 0 (tr A = 0, det A > 0). A pályák zárt görbék (ellipszisek), a megoldások 2π/β szerint periodikusak; az egyensúly stabil, de nem aszimptotikusan stabil.',
        prereq: ['linearis-algebra/komplex-sajatertek'],
        visual: centerSvg, caption: 'Centrum: a pályák zárt ellipszisek; az origóhoz közel indulók közel maradnak, de nem tartanak hozzá.',
        text: 'A megoldásokban nincs exponenciális tényező (α = 0), csak forgás: a pályák az origót körülvevő ellipszisek. Fizikailag ez a **csillapítatlan** rezgés: az energia megmarad.\n\n**Stabilitás**: Ljapunov szerint stabil (közelről indulva közel maradunk), de **nem aszimptotikusan** stabil, mert a pályák nem tartanak az egyensúlyhoz.\n\n**Szerkezeti instabilitás**: a centrum „határeset” – tetszőlegesen kis csillapítás (tr A < 0) stabil fókusszá, kis „gerjesztés” (tr A > 0) instabil fókusszá alakítja. Ezért a centrum a valóságos (mindig kicsit csillapított) rendszerekben idealizáció.',
        example: 'A = [0 1; −4 0] (x″ + 4x = 0): λ = ±2i, a periódus `2π/2 = π`. A pályák a `4x₁² + x₂² = állandó` ellipszisek: `d/dt(4x₁² + x₂²) = 8x₁x₂ + 2x₂(−4x₁) = 0` ✓.',
        pitfall: 'Nemlineáris rendszerben a linearizált centrum **semmit sem** dönt el: az `x′ = −y − x(x² + y²)`, `y′ = x − y(x² + y²)` rendszer linearizáltja centrum, de polárkoordinátákban `r′ = −r³`, tehát az origó valójában aszimptotikusan stabil; az előjelet megfordítva instabil.',
        related: ['fokusz', 'fazisportre', 'stabilitas', 'linearizalas', 'rezonancia'] },
      { id: 'nyom-determinans', term: 'Nyom–determináns osztályozás', en: 'trace–determinant classification', topic: 'rendszer',
        short: 'A 2×2-es valós A mátrix sajátértékei a λ² − p·λ + q = 0 egyenlet gyökei, ahol p = tr A és q = det A. Ebből: q < 0 nyeregpont; q > 0 és p² − 4q ≥ 0 csomópont; q > 0 és p² − 4q < 0 esetén p ≠ 0 fókusz, p = 0 centrum; q > 0 mellett p < 0 stabil, p > 0 instabil.',
        prereq: ['linearis-algebra/determinans', 'linearis-algebra/sajatertek'],
        text: 'Mivel `λ₁ + λ₂ = p` és `λ₁λ₂ = q`, a sajátértékek kiszámítása nélkül is eldönthető a típus:\n\n- **q < 0**: valós, ellentétes előjelű gyökök – **nyeregpont** (instabil);\n- **q > 0, Δ = p² − 4q > 0**: valós, azonos előjelű gyökök – **csomópont**;\n- **q > 0, Δ = 0**: kettős gyök – csillag- vagy elfajult csomópont;\n- **q > 0, Δ < 0, p ≠ 0**: komplex gyökök – **fókusz**;\n- **q > 0, p = 0**: tisztán képzetes – **centrum**;\n- **q = 0**: legalább egy sajátérték 0 – nem izolált egyensúly (egyensúlyi egyenes).\n\nA stabilitást q > 0 esetén p előjele dönti el: **p < 0 és q > 0 ⟺ mindkét sajátérték valós része negatív** (aszimptotikus stabilitás). A (p; q) síkon a határ a Δ = 0 parabola.',
        example: 'A = [1 −5; 1 −3]: p = −2, q = −3 + 5 = 2 > 0, Δ = 4 − 8 = −4 < 0 ⟹ **stabil fókusz**. Ellenőrzés: `λ² + 2λ + 2 = 0` ⟹ λ = −1 ± i ✓.',
        pitfall: 'A „p < 0, q > 0 ⟹ aszimptotikusan stabil” szabály csak **2×2**-es mátrixra igaz. 3×3-as esetben a nyom és a determináns nem elég (ott pl. a Routh–Hurwitz-feltételek kellenek).',
        related: ['csomopont', 'nyeregpont', 'fokusz', 'centrum', 'stabilitas', 'linearizalas'] },
      { id: 'stabilitas', term: 'Stabilitás és aszimptotikus stabilitás (Ljapunov)', en: 'Lyapunov stability, asymptotic stability', topic: 'rendszer',
        short: 'Az x̄ egyensúly stabil, ha minden ε > 0-hoz van δ > 0, hogy |x(0) − x̄| < δ esetén |x(t) − x̄| < ε minden t ≥ 0-ra; aszimptotikusan stabil, ha stabil és van δ₀ > 0, hogy |x(0) − x̄| < δ₀ esetén x(t) → x̄. Az x′ = Ax rendszerre: aszimptotikusan stabil ⟺ minden sajátérték valós része negatív; stabil ⟺ minden Re λ ≤ 0, és a Re λ = 0 sajátértékek félig egyszerűek.',
        prereq: ['linearis-algebra/linearis-de-rendszer', 'linearis-algebra/multiplicitas'],
        text: '**Két különböző fogalom**:\n\n- **stabilitás** (Ljapunov): közelről indulva közel maradunk;\n- **aszimptotikus stabilitás**: ráadásul a közeli megoldások az egyensúlyhoz is tartanak.\n\n**Lineáris, állandó együtthatós rendszer** (x′ = Ax, x̄ = 0) – teljes jellemzés:\n\n1. **aszimptotikusan stabil ⟺ minden λ sajátértékre Re λ < 0**. Ekkor a stabilitás globális és exponenciális: `|x(t)| ≤ K·e^(−γt)|x(0)|` valamely K, γ > 0-val.\n2. **stabil ⟺ minden Re λ ≤ 0, és minden Re λ = 0 sajátérték félig egyszerű** (algebrai multiplicitása = geometriai multiplicitása, azaz a Jordan-blokkjai 1×1-esek).\n3. Egyébként **instabil** – például ha van Re λ > 0, vagy egy Re λ = 0 sajátértékhez nagyobb Jordan-blokk tartozik.\n\nA 2. pont indoka: Re λ = 0 mellett egy k×k-as Jordan-blokk t^(k−1) nagyságú tagot ad, ami korlátlanul nő.',
        example: 'A = [0 1 0; −1 0 0; 0 0 −2]: sajátértékek ±i (egyszeresek) és −2. Minden Re λ ≤ 0, a nulla valós részűek egyszeresek ⟹ **stabil**, de nem aszimptotikusan (az x₁, x₂ komponens örökké forog).',
        pitfall: 'A „Re λ ≤ 0 ⟹ stabil” szabály a félig egyszerűség nélkül **hamis**: A = [0 1; 0 0] sajátértéke 0 (kétszeres), de csak egy sajátvektora van; a megoldás `x₁ = c₁ + c₂t`, ami korlátlanul nő – **instabil**. Nemlineáris rendszerekben a vonzás (x(t) → x̄) önmagában még nem jelent stabilitást (Vinograd példája).',
        related: ['nyom-determinans', 'linearizalas', 'csomopont', 'centrum', 'egyensulyi-pont', 'matrixexponencialis'] },
      { id: 'linearizalas', term: 'Linearizálás egyensúlyi pont körül (Hartman–Grobman)', en: 'linearization, Hartman–Grobman theorem', topic: 'rendszer',
        short: 'Legyen x′ = f(x), f folytonosan differenciálható, f(x̄) = 0 és J = Df(x̄) a Jacobi-mátrix. Ha J minden sajátértékének valós része negatív, x̄ aszimptotikusan stabil; ha van pozitív valós részű sajátérték, instabil. Ha J-nek nincs nulla valós részű sajátértéke (hiperbolikus egyensúly), a fázisportré x̄ közelében topologikusan ekvivalens a linearizáltéval.',
        prereq: ['analizis/parcialis-derivalt', 'analizis/taylor-polinom'],
        text: 'Az egyensúly közelében `f(x̄ + u) = J·u + o(|u|)`, ezért kis kitérésekre a `u′ = Ju` lineáris rendszer a jó közelítés.\n\n**Mit dönt el a linearizálás?**\n\n- minden Re λ < 0: **aszimptotikusan stabil** (Ljapunov első módszere);\n- van Re λ > 0: **instabil**;\n- hiperbolikus eset (nincs Re λ = 0): a pályák típusa is megmarad (**Hartman–Grobman-tétel**): nyeregpontból nyeregpont, csomópontból csomópont-szerű, fókuszból fókusz-szerű lesz;\n- van Re λ = 0 (és nincs pozitív): **a linearizálás nem dönt** – a nemlineáris tagok határoznak. Ilyenkor más eszköz kell (pl. Ljapunov-függvény).',
        example: 'Csillapított inga: `θ″ + 0,5θ′ + sin θ = 0`, rendszerként x₁ = θ, x₂ = θ′.\n\n- x̄ = (0; 0): `J = [0 1; −1 −0,5]`, p = −0,5, q = 1, Δ = 0,25 − 4 < 0 ⟹ **stabil fókusz** (az inga csillapodva leng);\n- x̄ = (π; 0): `J = [0 1; 1 −0,5]`, q = −1 < 0 ⟹ **nyeregpont** (a felső helyzet instabil).',
        pitfall: 'Linearizált centrumból (vagy nulla sajátértékből) nem szabad stabilitásra következtetni: `x′ = −y ∓ x(x² + y²)`, `y′ = x ∓ y(x² + y²)` linearizáltja mindkét előjelre ugyanaz a centrum, a valódi viselkedés viszont aszimptotikusan stabil, illetve instabil. A linearizálás csak **lokális** állítás: semmit nem mond a távoli kezdőértékekről.',
        related: ['stabilitas', 'nyom-determinans', 'egyensulyi-pont', 'centrum', 'nyeregpont', 'fazisportre'] },

      /* ----- Laplace-transzformáció ----- */
      { id: 'laplace-transzformacio', term: 'Laplace-transzformáció', en: 'Laplace transform', topic: 'laplace',
        short: 'Az f: [0; ∞) → ℝ függvény Laplace-transzformáltja F(s) = ∫₀^∞ e^(−st)f(t) dt. Ha f minden [0; T] intervallumon szakaszonként folytonos és α exponenciális rendű, F(s) minden s > α-ra létezik (az integrál abszolút konvergens), és F(s) → 0, ha s → ∞.',
        prereq: ['analizis/improprius-integral', 'analizis/parcialis-integralas'],
        text: 'A transzformáció a t (idő) tartományból az s (frekvencia) tartományba visz: a **deriválásból szorzás**, a **lineáris differenciálegyenletből algebrai egyenlet** lesz.\n\n**Egzisztencia-feltételek** (elégségesek):\n\n1. f **szakaszonként folytonos** minden véges [0; T]-n: véges sok szakadása lehet, mindegyik véges ugrás;\n2. f **exponenciális rendű**: `|f(t)| ≤ M·e^(αt)`, ha t ≥ t₀.\n\nEkkor `|e^(−st)f(t)| ≤ M·e^(−(s−α)t)`, ami s > α-ra integrálható.\n\n**Alaptáblázat** (s > a, illetve s > 0):\n\n- `ℒ{1} = 1/s`, `ℒ{tⁿ} = n!/sⁿ⁺¹`;\n- `ℒ{e^(at)} = 1/(s − a)`;\n- `ℒ{sin ωt} = ω/(s² + ω²)`, `ℒ{cos ωt} = s/(s² + ω²)`.\n\nA transzformáció **lineáris**: `ℒ{af + bg} = aF + bG`.',
        formulas: ['laplace-f'],
        example: '`ℒ{3 − 2e^(−t) + sin 2t} = 3/s − 2/(s + 1) + 2/(s² + 4)`, s > 0.\n\nDefinícióból: `ℒ{t} = ∫₀^∞ t·e^(−st) dt` – parciális integrálással `[−t·e^(−st)/s]₀^∞ + (1/s)∫₀^∞ e^(−st) dt = 0 + 1/s²`, ha s > 0.',
        pitfall: 'A feltételek elégségesek, nem szükségesek: f(t) = t^(−1/2) a 0-ban nem korlátos (nem szakaszonként folytonos), mégis `ℒ{t^(−1/2)} = √(π/s)`. Ezzel szemben e^(t²)-nek egyetlen s-re sincs Laplace-transzformáltja. Mivel minden „rendes” f-re F(s) → 0, az F(s) = 1 vagy F(s) = s nem lehet függvény transzformáltja (az 1 a Dirac-delta transzformáltja).',
        related: ['exponencialis-rend', 'laplace-derivalt', 'inverz-laplace', 'laplace-kezdetiertek', 'eltolasi-tetelek'] },
      { id: 'exponencialis-rend', term: 'Exponenciális rend', en: 'exponential order', topic: 'laplace',
        short: 'Az f függvény α exponenciális rendű, ha vannak olyan M > 0 és t₀ ≥ 0 állandók, hogy |f(t)| ≤ M·e^(αt) minden t ≥ t₀-ra – vagyis f legfeljebb exponenciálisan nő.',
        prereq: ['analizis/nevezetes-hatarertekek'],
        text: 'Ez a feltétel biztosítja, hogy az e^(−st) súly s > α esetén „legyőzze” f növekedését, és a Laplace-integrál konvergens legyen.\n\n**Exponenciális rendű függvények**:\n\n- korlátos függvények (sin, cos, ugrásfüggvény): α = 0;\n- polinomok, tⁿ: **minden α > 0** megfelel (mert tⁿ/e^(αt) → 0);\n- e^(at): α = a;\n- ezek összegei, szorzatai.\n\n**Nem exponenciális rendű**: e^(t²), mert `e^(t²)/e^(αt) = e^(t(t − α)) → ∞` minden α-ra.\n\nFontos különbség: az exponenciális rend a **végtelenben** való viselkedésről szól; a 0 közeli viselkedést a szakaszonkénti folytonosság (vagy integrálhatóság) feltétele szabályozza.',
        example: 't³ ≤ 6eᵗ minden t ≥ 0-ra, hiszen eᵗ Taylor-sorában szerepel a t³/6 tag és minden tag nemnegatív. Tehát t³ 1 exponenciális rendű, M = 6-tal – sőt bármely α > 0-val is az.',
        pitfall: 'Az exponenciális rend nem jelenti, hogy f „kicsi”: e^(100t) is exponenciális rendű (α = 100), csak a transzformáltja s > 100-ra létezik. Az 1/t függvény sem okoz gondot a végtelenben, de a 0-ban nem integrálható, ezért nincs Laplace-transzformáltja.',
        related: ['laplace-transzformacio', 'laplace-derivalt'] },
      { id: 'laplace-derivalt', term: 'Deriválási szabály a Laplace-tartományban', en: 'Laplace transform of a derivative', topic: 'laplace',
        short: 'Ha f folytonos a [0; ∞)-en, α exponenciális rendű, és f′ minden [0; T]-n szakaszonként folytonos, akkor ℒ{f′}(s) = s·F(s) − f(0) minden s > α-ra. Másodrendű: ℒ{f″} = s²F(s) − s·f(0) − f′(0), ha f és f′ folytonos és exponenciális rendű, f″ szakaszonként folytonos.',
        prereq: ['analizis/parcialis-integralas'],
        text: 'Bizonyítás parciális integrálással: `∫₀^T e^(−st)f′(t) dt = [e^(−st)f(t)]₀^T + s∫₀^T e^(−st)f(t) dt`, és T → ∞ esetén az exponenciális rend miatt `e^(−sT)f(T) → 0`.\n\n**Általánosan**: `ℒ{f⁽ⁿ⁾} = sⁿF(s) − sⁿ⁻¹f(0) − sⁿ⁻²f′(0) − … − f⁽ⁿ⁻¹⁾(0)`, ha f, …, f⁽ⁿ⁻¹⁾ folytonos és exponenciális rendű, f⁽ⁿ⁾ szakaszonként folytonos.\n\nRokon szabályok:\n\n- **integrálás**: `ℒ{∫₀ᵗ f(τ) dτ} = F(s)/s`;\n- **szorzás t-vel**: `ℒ{t·f(t)} = −F′(s)`.\n\nHa f-nek a t = a > 0 pontban ugrása van, a szabály egy `−e^(−as)·[f(a+) − f(a−)]` taggal módosul.',
        formulas: ['laplace-derivalt-f'],
        example: 'ℒ{cos ωt} levezetése: f = sin ωt, f(0) = 0, f′ = ω cos ωt. `ℒ{ω cos ωt} = s·ω/(s² + ω²) − 0`, tehát `ℒ{cos ωt} = s/(s² + ω²)`. ✓',
        pitfall: 'A leggyakoribb hiba a kezdeti értékek elhagyása: ℒ{f′} **nem** s·F(s), csak ha f(0) = 0. A t = 0-ban szakadó f-nél (pl. bekapcsolás) f(0) helyett f(0+) áll; a disztribúciós (Dirac-deltás) számításoknál pedig következetesen a 0− pontban vett értékeket kell használni.',
        related: ['laplace-transzformacio', 'laplace-kezdetiertek', 'exponencialis-rend', 'dirac-delta'] },
      { id: 'laplace-kezdetiertek', term: 'Kezdetiérték-feladat megoldása Laplace-transzformációval', en: 'solving initial value problems with the Laplace transform', topic: 'laplace',
        short: 'Állandó együtthatós lineáris kezdetiérték-feladatnál az egyenletet tagonként transzformáljuk, a deriválási szabállyal a kezdeti feltételek beépülnek, a kapott algebrai egyenletből kifejezzük Y(s)-t, majd (pl. parciális törtekre bontással) visszatranszformálunk.',
        prereq: ['analizis/masodrendu-de'],
        text: '**Lépések**:\n\n1. Transzformáljuk az egyenlet mindkét oldalát (a jobb oldal legyen szakaszonként folytonos és exponenciális rendű; ekkor a megoldás is az).\n2. A deriválási szabállyal: `ℒ{y′} = sY − y(0)`, `ℒ{y″} = s²Y − s·y(0) − y′(0)`.\n3. Rendezzük Y(s)-re: `Y = (kezdeti feltételekből adódó tag + gerjesztés transzformáltja) / p(s)`, ahol p a karakterisztikus polinom.\n4. Bontsuk parciális törtekre, és a táblázattal transzformáljuk vissza.\n\n**Előnyök**: a homogén és a partikuláris megoldást egyszerre kapjuk; a kezdeti feltételeket nem kell utólag illeszteni; szakaszosan megadott (kapcsolt) és impulzusszerű gerjesztés is kezelhető.\n\n**Végértéktétel**: `lim f(t) = lim s·F(s)` (t → ∞, illetve s → 0), **ha** s·F(s) minden pólusa a bal félsíkban van (Re s < 0).',
        example: 'y″ + 3y′ + 2y = 6, y(0) = 0, y′(0) = 0. `(s² + 3s + 2)Y = 6/s` ⟹ `Y = 6/(s(s + 1)(s + 2)) = 3/s − 6/(s + 1) + 3/(s + 2)`. Így `y = 3 − 6e^(−t) + 3e^(−2t)`. Ellenőrzés: y(0) = 0, y′(0) = 6 − 6 = 0 ✓; y(1) ≈ 1,1987; a végérték `lim s·Y = 6/2 = 3` ✓.',
        pitfall: 'A végértéktétel feltétel nélkül hamis eredményt adhat: F(s) = 1/(s − 1) esetén `s·F(s) → 0` (s → 0), pedig f(t) = eᵗ → ∞; F(s) = ω/(s² + ω²)-nél szintén 0 jön ki, pedig sin ωt nem tart sehová. Mindig ellenőrizni kell a pólusok helyét.',
        related: ['laplace-derivalt', 'inverz-laplace', 'konvolucio', 'heaviside', 'dirac-delta', 'probafuggveny'] },
      { id: 'inverz-laplace', term: 'Inverz Laplace-transzformáció, parciális törtek', en: 'inverse Laplace transform, partial fractions', topic: 'laplace',
        short: 'Az F(s)-hez tartozó f(t) = ℒ⁻¹{F}. Lerch tétele szerint két folytonos (exponenciális rendű) függvény, amelynek egy félegyenesen azonos a transzformáltja, egyenlő; szakaszonként folytonos függvényeknél legfeljebb a szakadási helyeken különbözhetnek.',
        prereq: ['analizis/primitiv-fuggveny'],
        text: 'A gyakorlatban F(s) racionális törtfüggvény, `P(s)/Q(s)`, **deg P < deg Q**. Ekkor parciális törtekre bontjuk:\n\n- egyszeres valós gyök: `A/(s − a)` ⟶ `A·e^(at)`;\n- k-szoros gyök: `A/(s − a)ᵏ` ⟶ `A·t^(k−1)e^(at)/(k − 1)!`;\n- komplex gyökpár: teljes négyzetté alakítva `((s − α)·B + β·C)/((s − α)² + β²)` ⟶ `e^(αt)(B cos βt + C sin βt)`.\n\nEgyszeres gyököknél a **letakarásos módszer** (Heaviside) gyors: `A = [(s − a)F(s)]` az s = a helyen.\n\nAz F(s) pólusai (Q gyökei) a rendszer **sajátértékei**: a bal félsíkbeli pólusok lecsengő, a jobb félsíkbeliek növekvő tagokat adnak.',
        example: '`(s + 3)/((s + 1)(s + 2))`: letakarással s = −1-nél `2/1 = 2`, s = −2-nél `1/(−1) = −1` ⟹ `2/(s + 1) − 1/(s + 2)` ⟶ `2e^(−t) − e^(−2t)`.\n\n`(s + 1)/(s² + 2s + 5) = (s + 1)/((s + 1)² + 4)` ⟶ `e^(−t)cos 2t`.',
        pitfall: 'Ha deg P ≥ deg Q, F(s) nem tart 0-hoz, így nem egy függvény transzformáltja: előbb polinomosztás kell, és a polinomrész a Dirac-delta (és deriváltjai) transzformáltja. Komplex gyököknél a számlálót is az (s − α) eltolt alakra kell hozni.',
        related: ['laplace-transzformacio', 'laplace-kezdetiertek', 'eltolasi-tetelek', 'konvolucio', 'matrixexponencialis'] },
      { id: 'eltolasi-tetelek', term: 'Eltolási tételek', en: 'shifting theorems', topic: 'laplace',
        short: 'Első eltolási tétel: ℒ{e^(at)f(t)} = F(s − a), s > α + a. Második eltolási tétel: a ≥ 0 esetén ℒ{u(t − a)·f(t − a)} = e^(−as)·F(s), ahol u a Heaviside-függvény.',
        prereq: ['analizis/helyettesites'],
        text: '**Első eltolás (s-tengelyen)**: az e^(at)-vel való szorzás az s változót tolja el a-val. Ezért jelenik meg (s + 1)² + 4 típusú nevező a csillapított rezgéseknél.\n\n**Második eltolás (t-tengelyen)**: a jel a-val való **késleltetése** (és a t < a rész kinullázása) e^(−as)-sel való szorzást jelent. Bizonyítás: τ = t − a helyettesítéssel `∫ₐ^∞ e^(−st)f(t − a) dt = e^(−as)∫₀^∞ e^(−sτ)f(τ) dτ`.\n\nA második tétel teszi lehetővé a kapcsolt, szakaszonként megadott gerjesztések kezelését.',
        example: '`ℒ{e^(−t)cos 2t} = (s + 1)/((s + 1)² + 4)`.\n\n`ℒ{u(t − 2)·t}`: a t-t (t − 2)-vel kell kifejezni: `t = (t − 2) + 2`, így `ℒ{u(t − 2)·t} = e^(−2s)·ℒ{t + 2} = e^(−2s)(1/s² + 2/s)`.',
        pitfall: 'ℒ{u(t − a)·f(t)} **nem** e^(−as)F(s)! A tétel az eltolt f(t − a)-ra szól; előbb f(t)-t (t − a) függvényeként kell felírni. Hasonlóan: ℒ⁻¹{e^(−as)F(s)} = u(t − a)f(t − a), és az u(t − a) tényező nem hagyható el.',
        related: ['heaviside', 'laplace-transzformacio', 'inverz-laplace', 'dirac-delta'] },
      { id: 'heaviside', term: 'Heaviside-féle egységugrás', en: 'Heaviside step function', topic: 'laplace',
        short: 'u(t − a) = 0, ha t < a, és 1, ha t ≥ a (a ≥ 0); ℒ{u(t − a)} = e^(−as)/s, s > 0. A t = a pontbeli érték a transzformált szempontjából közömbös.',
        prereq: ['analizis/folytonossag'],
        text: 'Az egységugrás a **bekapcsolás** matematikai modellje: kapcsoló zárása, hirtelen terhelés, adagolás indítása.\n\n**Szakaszos függvények felírása**: ha f(t) = f₁(t) a t < a és f₂(t) a t ≥ a szakaszon, akkor\n\n`f(t) = f₁(t) + [f₂(t) − f₁(t)]·u(t − a)`.\n\nEgy [a; b) időtartamú impulzus: `u(t − a) − u(t − b)`.\n\n**A megoldás értelmezése**: szakadó jobb oldalú egyenletnél (pl. y′ + y = u(t − 1)) a megoldás folytonos, de y′ ugrik; az egyenlet a szakadási ponton kívül teljesül (általánosított megoldás). Másodrendű egyenletnél ugró gerjesztés esetén y és y′ is folytonos, y″ ugrik.',
        example: 'y′ + y = u(t − 1), y(0) = 0. `(s + 1)Y = e^(−s)/s` ⟹ `Y = e^(−s)(1/s − 1/(s + 1))` ⟹ `y = u(t − 1)·(1 − e^(−(t − 1)))`. A t < 1 szakaszon y = 0, utána exponenciálisan közelít 1-hez; y(2) = 1 − e^(−1) ≈ 0,632.\n\nAz 1 ≤ t < 3 közötti egységnyi impulzus: `u(t − 1) − u(t − 3)`, transzformáltja `(e^(−s) − e^(−3s))/s`.',
        pitfall: 'Az u(t − a) nem azonos az u(t) − a-val, és az u(t − a)·f(t) szorzat transzformálásához a második eltolási tétel csak f(t − a) alakban alkalmazható. Az ugrás a deriváltban Dirac-deltát okoz: u′(t − a) = δ(t − a) (disztribúció-értelemben).',
        related: ['eltolasi-tetelek', 'dirac-delta', 'laplace-kezdetiertek', 'elsorendu-linearis'] },
      { id: 'dirac-delta', term: 'Dirac-delta (egységimpulzus)', en: 'Dirac delta, unit impulse', topic: 'laplace',
        short: 'Nem függvény, hanem disztribúció: minden, az a pontban folytonos φ-re ∫ δ(t − a)φ(t) dt = φ(a). Egyre keskenyebb, egységnyi területű impulzusok határértékeként szemléltethető; ℒ{δ(t − a)} = e^(−as) (a ≥ 0; a = 0 esetén a 0−-tól integrálva).',
        prereq: ['analizis/riemann-integral'],
        text: '**Szemléltetés**: `dₑ(t) = 1/ε` a [a; a + ε) szakaszon, egyébként 0. Minden ε-ra a terület 1, és `∫ dₑ(t)φ(t) dt → φ(a)`, ha ε → 0 és φ folytonos. Ilyen függvény határértékként nem létezik (a „végtelen magas, nulla széles” tüske nem függvény), a δ a **hatását** írja le.\n\n**Fizikai jelentés**: rövid idejű, nagy erő (kalapácsütés), amely egységnyi **impulzust** (lendületváltozást) ad át. Mechanikai rendszerben a sebesség ugrik, a hely folytonos marad.\n\n**Impulzusválasz**: a nulla kezdeti feltételű rendszer válasza δ(t)-re h(t) = ℒ⁻¹{1/p(s)}; bármely r gerjesztésre a válasz `y = h ∗ r` (konvolúció).',
        example: 'y″ + y = δ(t − π), y(0) = 0, y′(0) = 0 (nyugvó rugót t = π-kor megütünk). `(s² + 1)Y = e^(−πs)` ⟹ `y = u(t − π)·sin(t − π) = −u(t − π)·sin t`. t = π-ig nyugalom, utána egységnyi amplitúdójú rezgés; a sebesség 0-ról 1-re ugrik: `y′(π+) = −cos π = 1`.',
        pitfall: 'A δ-nak nincs „értéke” a t = a pontban (a δ(0) = ∞ írásmód csak szemléltetés), és δ² értelmetlen. A δ(t)-t tartalmazó feladatoknál a kezdeti feltételek t = 0− pillanatra vonatkoznak, különben a 0-beli impulzus „elveszhet”.',
        related: ['heaviside', 'konvolucio', 'laplace-kezdetiertek', 'laplace-derivalt'] },
      { id: 'konvolucio', term: 'Konvolúció és konvolúciótétel', en: 'convolution, convolution theorem', topic: 'laplace',
        short: 'Az f és g függvény konvolúciója (f ∗ g)(t) = ∫₀ᵗ f(τ)·g(t − τ) dτ. Ha f és g szakaszonként folytonos és exponenciális rendű, ℒ{f ∗ g} = F(s)·G(s).',
        prereq: ['analizis/kettos-integral'],
        text: 'A konvolúciótétel a szorzat **inverz** transzformálására szolgál: ha `Y(s) = F(s)·G(s)`, és mindkét tényező inverze ismert, akkor `y = f ∗ g`.\n\n**Tulajdonságok**: kommutatív (`f ∗ g = g ∗ f`), asszociatív, disztributív, és `f ∗ δ = f`.\n\n**Rendszerelméleti jelentés**: nulla kezdeti feltételek mellett a `p(D)y = r` egyenlet megoldása\n\n`y(t) = ∫₀ᵗ h(t − τ)·r(τ) dτ`, ahol `h = ℒ⁻¹{1/p(s)}` az **impulzusválasz**.\n\nA t időpontbeli válasz tehát a korábbi bemenetek súlyozott összege; a súly azt méri, mennyire „emlékszik” a rendszer a τ-beli bemenetre (Duhamel-elv).',
        formulas: ['konvolucio-f'],
        example: '`ℒ⁻¹{1/((s + 1)(s + 2))} = e^(−t) ∗ e^(−2t) = ∫₀ᵗ e^(−τ)e^(−2(t−τ)) dτ = e^(−2t)(eᵗ − 1) = e^(−t) − e^(−2t)` – ugyanaz, mint parciális törtekkel. t = 1-nél ≈ 0,2325 (numerikus integrálással is).\n\ny″ + y = r(t), y(0) = y′(0) = 0: `y(t) = ∫₀ᵗ sin(t − τ)·r(τ) dτ`.',
        pitfall: 'A szorzat transzformáltja **nem** a transzformáltak szorzata: ℒ{f·g} ≠ F·G. És a konvolúció nem a szokásos szorzás: `1 ∗ 1 = t`, nem 1.',
        related: ['laplace-kezdetiertek', 'dirac-delta', 'inverz-laplace', 'allando-varialas'] },

      /* ----- Alkalmazások ----- */
      { id: 'newton-lehules', term: 'Newton-féle lehűlési törvény', en: "Newton's law of cooling", topic: 'alkalmazas',
        short: 'Egy test hőmérsékletének változási sebessége arányos a környezettel való hőmérséklet-különbséggel: T′ = −k(T − Tₖ), k > 0. Állandó Tₖ mellett T(t) = Tₖ + (T₀ − Tₖ)e^(−kt).',
        prereq: ['analizis/exponencialis-novekedes'],
        text: 'Az egyenlet elsőrendű, lineáris és szétválasztható is. Az y = T − Tₖ különbségre `y′ = −ky`, ezért a különbség exponenciálisan cseng le; az **időállandó** τ = 1/k.\n\n**A modell feltételei**:\n\n- a környezeti hőmérséklet Tₖ **állandó** (a környezet „végtelen nagy” hőtartály);\n- a test hőmérséklete **egyenletes** (a belső hővezetés gyors a felületi hőátadáshoz képest: kis Biot-szám);\n- a hőátadás a különbséggel **lineáris** (konvekció mérsékelt hőmérséklet-különbségnél; erős sugárzásnál a T⁴-es Stefan–Boltzmann-törvény miatt nem).\n\nUgyanez az egyenlet írja le az RC-kör kondenzátorának töltődését: `U′ = −(U − U₀)/(RC)`.',
        example: '90 °C-os kávé 20 °C-os szobában 5 perc alatt 70 °C-ra hűl. `50/70 = e^(−5k)` ⟹ `k = ln(7/5)/5 ≈ 0,0673 1/perc`. Mikor lesz 40 °C? `20/70 = e^(−kt)` ⟹ `t = ln 3,5/k ≈ 18,6 perc`.',
        pitfall: 'A törvény nem azt mondja, hogy a hőmérséklet egyenletesen csökken: az első percekben gyors, később egyre lassabb a hűlés. A „k” nem anyagállandó, hanem a test méretétől, felületétől és a környezettől (szél, edény) is függ.',
        related: ['elsorendu-linearis', 'szetvalaszthato', 'egyensulyi-pont', 'logisztikus'] },
      { id: 'logisztikus', term: 'Logisztikus populációs modell', en: 'logistic growth model', topic: 'alkalmazas',
        short: 'P′ = r·P·(1 − P/K), ahol r > 0 a belső növekedési ráta és K > 0 az eltartóképesség. Megoldása P₀ > 0 kezdőértékre P(t) = K/(1 + ((K − P₀)/P₀)e^(−rt)), amely K-hoz tart; egyensúlyok: 0 (instabil) és K (aszimptotikusan stabil).',
        prereq: ['analizis/exponencialis-novekedes', 'analizis/szetvalaszthato-de'],
        visual: logSvg, caption: 'Logisztikus görbék K = 1000, r = 0,5 mellett, összevetve a korlátlan exponenciális növekedéssel (szürke szaggatott).',
        text: 'Kis P mellett `P′ ≈ rP`: exponenciális növekedés. Ahogy P közelít K-hoz, az `(1 − P/K)` tényező fékez: a **relatív növekedési ráta** `P′/P = r(1 − P/K)` lineárisan csökken.\n\n**Megoldás**: az egyenlet szétválasztható (és Bernoulli-típusú, n = 2). Parciális törtekkel `∫ dP/(P(1 − P/K)) = ln|P/(K − P)|`, ebből a képlet adódik.\n\n**Minőségi viselkedés** (fázisegyenes):\n\n- 0 < P₀ < K: P monoton nő K-hoz; ha P₀ < K/2, a görbe **S alakú**, az inflexió a **P = K/2** szintnél van (ott a leggyorsabb a növekedés, rK/4);\n- P₀ > K: P monoton csökken K-hoz;\n- P₀ = 0 vagy K: állandó.\n\n`f(P) = rP(1 − P/K)`, `f′(0) = r > 0` (instabil), `f′(K) = −r < 0` (stabil).',
        formulas: ['logisztikus-f'],
        example: 'K = 1000, P₀ = 100, r = 0,5: `P(t) = 1000/(1 + 9e^(−0,5t))`. P(5) = 1000/(1 + 9e^(−2,5)) ≈ 575. Az inflexió (P = 500) ideje: `9e^(−0,5t) = 1` ⟹ `t = ln 9/0,5 ≈ 4,39`.',
        pitfall: 'A modell feltételezi, hogy a ráták állandók és a populáció folytonos mennyiség; kis populációknál (néhány egyed) és késleltetett hatásoknál (pl. szaporodási ciklus) pontatlan. A diszkrét idejű logisztikus leképezés (xₙ₊₁ = r·xₙ(1 − xₙ)) egészen más: ott káosz is felléphet, a folytonos egyenletnél soha.',
        related: ['egyensulyi-pont', 'szetvalaszthato', 'bernoulli', 'maximalis-megoldas', 'newton-lehules'] },
      { id: 'rugo-tomeg', term: 'Rugó–tömeg–csillapító rendszer', en: 'mass–spring–damper system', topic: 'alkalmazas',
        short: 'm·x″ + c·x′ + k·x = F(t), ahol m > 0 a tömeg, c ≥ 0 a csillapítási, k > 0 a rugóállandó. ω₀ = √(k/m) a sajátkörfrekvencia, ζ = c/(2√(mk)) a csillapítási tényező: ζ < 1 alulcsillapított, ζ = 1 kritikus, ζ > 1 túlcsillapított.',
        prereq: ['analizis/masodrendu-de'],
        visual: dampSvg, caption: 'Szabad rezgés x(0) = 0,1 m, x′(0) = 0 kezdőfeltételekkel három csillapításnál: a kritikus csillapítás tér vissza leggyorsabban túllendülés nélkül.',
        text: 'Newton második törvénye: tömeg × gyorsulás = rugóerő (−kx) + csillapítóerő (−cx′) + külső erő. A homogén egyenlet karakterisztikus egyenlete `mλ² + cλ + k = 0`, gyökei `λ = −ζω₀ ± ω₀√(ζ² − 1)`.\n\n- **ζ < 1**: `x = e^(−ζω₀t)(A cos ω_d t + B sin ω_d t)`, a **csillapított sajátkörfrekvencia** `ω_d = ω₀√(1 − ζ²)`;\n- **ζ = 1** (kritikus): `x = (A + Bt)e^(−ω₀t)`;\n- **ζ > 1**: két negatív valós gyök, túllendülés nélküli, lassú visszatérés.\n\n**Logaritmikus dekrementum** (ζ < 1): két egymást követő, egy irányú kitérési maximum hányadosának logaritmusa, `δ = 2πζ/√(1 − ζ²)`. Mérésből így becsülhető a csillapítás.\n\nc > 0 esetén minden szabad rezgés 0-hoz tart (Re λ < 0): az egyensúly aszimptotikusan stabil; c = 0 esetén centrum.',
        formulas: ['rezges-f'],
        example: 'm = 1 kg, c = 0,4 N·s/m, k = 4 N/m, x(0) = 0,1 m, x′(0) = 0. `ω₀ = 2 rad/s`, `ζ = 0,1`, `ω_d = 2√0,99 ≈ 1,990 rad/s`. Megoldás: `x(t) = e^(−0,2t)(0,1 cos ω_d t + 0,01005 sin ω_d t)`. Egy periódus (T_d ≈ 3,157 s) után `x(T_d) = 0,1·e^(−δ) ≈ 0,0532 m`, ahol `δ = 2π·0,1/√0,99 ≈ 0,6315`.',
        pitfall: 'A csillapított rezgés frekvenciája ω_d, nem ω₀ – kis csillapításnál alig, nagynál erősen különböznek. A „kritikus csillapítás” nem a legnagyobb csillapítás: a túlcsillapított rendszer lassabban tér vissza.',
        related: ['rlc-kor', 'rezonancia', 'komplex-gyok', 'tobbszoros-gyok', 'fokusz', 'rendszerre-visszavezetes'] },
      { id: 'rlc-kor', term: 'Soros RLC-kör', en: 'series RLC circuit', topic: 'alkalmazas',
        short: 'A soros RLC-kör kondenzátortöltésére L·q″ + R·q′ + q/C = E(t) teljesül (i = q′), ahol L > 0, R ≥ 0, C > 0. Ugyanez az egyenlet, mint a rugó–tömeg rendszeré (L ↔ m, R ↔ c, 1/C ↔ k); R² < 4L/C esetén alulcsillapított, R² = 4L/C kritikus, R² > 4L/C túlcsillapított.',
        prereq: ['analizis/masodrendu-de'],
        text: 'Kirchhoff huroktörvénye: a tekercs (`L·di/dt`), az ellenállás (`R·i`) és a kondenzátor (`q/C`) feszültségének összege a forrásfeszültség. Az áramra deriválással `L·i″ + R·i′ + i/C = E′(t)` adódik.\n\n**Jellemzők**:\n\n- sajátkörfrekvencia (rezonancia-körfrekvencia): `ω₀ = 1/√(LC)`;\n- csillapítási tényező: `ζ = (R/2)·√(C/L)`;\n- kritikus ellenállás: `R_krit = 2√(L/C)`.\n\n**Elektromechanikai analógia**: tömeg ↔ induktivitás (tehetetlenség), csillapítás ↔ ellenállás (disszipáció), rugóállandó ↔ 1/C (energiatárolás), kitérés ↔ töltés, sebesség ↔ áram. Ezért egy mechanikai rendszert elektromos modellel lehet szimulálni, és fordítva.\n\n**Kezdeti feltételek** fizikailag: a tekercs árama és a kondenzátor feszültsége (töltése) nem ugorhat – ezek az állapotváltozók.',
        example: 'L = 1 H, R = 2 Ω, C = 0,2 F, E = 10 V egyenfeszültség, q(0) = 0, i(0) = 0. `q″ + 2q′ + 5q = 10`, `λ = −1 ± 2i` (R² = 4 < 4L/C = 20: alulcsillapított). Partikuláris megoldás q_p = CE = 2 C. `q(t) = 2 − e^(−t)(2 cos 2t + sin 2t)`, és `i(t) = q′(t) = 5e^(−t)sin 2t` A; i(1) ≈ 1,673 A.',
        pitfall: 'Az ellenállás csak csillapít, a rezgés frekvenciáját nem ω₀ = 1/√(LC) adja, hanem `ω_d = √(1/(LC) − R²/(4L²))`. Párhuzamos RLC-körben a csillapítás és R kapcsolata fordított (nagy R = kis csillapítás).',
        related: ['rugo-tomeg', 'rezonancia', 'komplex-gyok', 'laplace-kezdetiertek', 'heaviside'] },
      { id: 'rezonancia', term: 'Rezonancia', en: 'resonance', topic: 'alkalmazas',
        short: 'Harmonikus gerjesztésnél (F(t) = F₀ cos ωt) a stacionárius amplitúdó A(ω) = F₀/√((k − mω²)² + (cω)²). Csillapítatlan esetben ω = ω₀-nál a kitérés lineárisan nő (x_p = F₀/(2mω₀)·t·sin ω₀t); csillapítással az amplitúdó korlátos, és ζ < 1/√2 esetén ω_r = ω₀√(1 − 2ζ²)-nél maximális.',
        prereq: ['analizis/masodrendu-de'],
        visual: resSvg, caption: 'Amplitúdó-nagyítás (a statikus kitéréshez, F₀/k-hoz viszonyítva) a gerjesztő és a sajátfrekvencia hányadosának függvényében, négy csillapításnál.',
        text: '**Csillapítatlan eset** (c = 0): `m·x″ + k·x = F₀ cos ωt`.\n\n- ω ≠ ω₀: `x_p = F₀/(m(ω₀² − ω²))·cos ωt` – korlátos, de ω → ω₀ esetén nő;\n- ω = ω₀: a próbafüggvény-módszer rezonancia-szabálya szerint `x_p = F₀/(2mω₀)·t·sin ω₀t` – **korlátlanul növő** amplitúdó.\n- ω ≈ ω₀ (de nem egyenlő): **lebegés** – lassan változó amplitúdójú rezgés.\n\n**Csillapított eset** (c > 0): a homogén rész lecseng, a **stacionárius** válasz `A(ω)·cos(ωt − φ)`, ahol\n\n`A(ω) = F₀/√((k − mω²)² + (cω)²)`, `tg φ = cω/(k − mω²)`.\n\nAz amplitúdó maximuma `ω_r = ω₀√(1 − 2ζ²)`-nél van, **csak ha ζ < 1/√2**; értéke `A_max = F₀/(2kζ√(1 − ζ²))`. ω = ω₀-nál a nagyítás pontosan 1/(2ζ), a fáziskésés 90°.',
        example: 'm = 1 kg, k = 4 N/m, c = 0,4 N·s/m (ζ = 0,1), F₀ = 1 N. Statikus kitérés F₀/k = 0,25 m. ω = ω₀ = 2 rad/s-nál `A = 1/(0,4·2) = 1,25 m` – ötszörös nagyítás (1/(2ζ) = 5). A maximum `ω_r = 2√0,98 ≈ 1,980 rad/s`-nál van, `A_max ≈ 1,2563 m` (numerikus kereséssel is ennyi).',
        pitfall: 'A rezonancia-frekvencia nem mindig ω₀: csillapítással a maximum ω₀ alá tolódik, és ζ ≥ 1/√2 esetén egyáltalán nincs csúcs. Csillapított rendszerben a kitérés nem nő végtelenre – a hidak és gépek tönkremenetelét a nagy, de véges amplitúdó (fáradás) vagy nemlineáris hatások okozzák.',
        related: ['rugo-tomeg', 'rlc-kor', 'probafuggveny', 'centrum', 'komplex-gyok'] },

      /* ----- Parciális differenciálegyenletek ----- */
      { id: 'parcialis-de', term: 'Parciális differenciálegyenlet, osztályozás, korrekt kitűzés', en: 'partial differential equation, classification, well-posedness', topic: 'pde',
        short: 'Olyan egyenlet, amelyben a többváltozós u(x, t) vagy u(x, y) ismeretlen parciális deriváltjai szerepelnek. A kétváltozós, másodrendű lineáris A·u_xx + 2B·u_xy + C·u_yy + (alacsonyabb rendű tagok) = 0 egyenlet egy pontban elliptikus, ha B² − AC < 0, parabolikus, ha = 0, hiperbolikus, ha > 0.',
        prereq: ['analizis/parcialis-derivalt'],
        text: 'A **három alapegyenlet** a három típus prototípusa:\n\n- **hővezetési (diffúziós) egyenlet** `u_t = α·u_xx`: parabolikus – kiegyenlítődés, simítás;\n- **hullámegyenlet** `u_tt = c²·u_xx`: hiperbolikus – terjedés véges sebességgel;\n- **Laplace-egyenlet** `u_xx + u_yy = 0`: elliptikus – egyensúlyi (időfüggetlen) állapot.\n\nA típus a megfelelő mellékfeltételeket is meghatározza: parabolikus és hiperbolikus esetben **kezdeti** és **perem**feltétel, elliptikus esetben csak **perem**feltétel kell.\n\n**Hadamard-féle korrekt kitűzés**: a megoldás létezik, egyértelmű, és folytonosan függ az adatoktól. A rossz típusú mellékfeltétel elrontja ezt.',
        example: 'u(x, t) = e^(−t)·sin x megoldása az u_t = u_xx egyenletnek: `u_t = −e^(−t)sin x`, `u_xx = −e^(−t)sin x` ✓. A Tricomi-egyenlet, `y·u_xx + u_yy = 0` (A = y, B = 0, C = 1) típusa változik: B² − AC = −y, tehát y > 0-n elliptikus, y < 0-n hiperbolikus.',
        pitfall: 'Hadamard ellenpéldája: a Laplace-egyenlet **kezdetiérték**-feladata nem korrekt. Az `uₙ = sin(nx)·sh(ny)/n²` megoldásokra `u(x, 0) = 0` és `u_y(x, 0) = sin(nx)/n → 0`, de bármely y > 0-ra uₙ korlátlanul nő. Az időben visszafelé futtatott hővezetési egyenlet ugyanígy nem korrekt.',
        related: ['hovezetes', 'hullamegyenlet', 'laplace-egyenlet', 'valtozok-szetvalasztasa', 'kozonseges-de'] },
      { id: 'hovezetes', term: 'Hővezetési (diffúziós) egyenlet', en: 'heat equation, diffusion equation', topic: 'pde',
        short: 'u_t = α·u_xx (α > 0 a hőmérséklet-vezetési tényező). A 0 < x < L rúdon u(0, t) = u(L, t) = 0 peremfeltétellel és u(x, 0) = f(x) kezdeti feltétellel (f szakaszonként sima) a megoldás u(x, t) = Σ bₙ·e^(−α(nπ/L)²t)·sin(nπx/L), ahol bₙ = (2/L)∫₀^L f(x)·sin(nπx/L) dx.',
        prereq: ['analizis/fourier-sor', 'analizis/parcialis-derivalt'],
        visual: heatSvg, caption: 'A hőmérséklet-eloszlás simul és lecseng: a magasabb módusok (sin 3πx) sokkal gyorsabban tűnnek el, mint az alapmódus.',
        text: '**Levezetés**: Fourier hővezetési törvénye (a hőáram arányos a hőmérséklet-gradienssel) és az energiamérleg együtt adja; `α = λ/(ρ·c)`, ahol λ a hővezetési tényező, ρ a sűrűség, c a fajhő.\n\n**A megoldás szerkezete**: minden módus `e^(−α(nπ/L)²t)` szerint cseng le – az n-edik módus n²-szer gyorsabban, mint az első. Ezért\n\n- a megoldás t > 0-ra **végtelenszer differenciálható**, akkor is, ha f szakadásos volt (simító hatás);\n- nagy t-re az első módus dominál: `u ≈ b₁e^(−απ²t/L²)·sin(πx/L)`.\n\n**Maximumelv**: a megoldás maximuma és minimuma a kezdeti időpontban vagy a peremen van – ebből következik az egyértelműség.\n\n**Inhomogén perem** (u(0, t) = T₁, u(L, t) = T₂): először az időfüggetlen `T₁ + (T₂ − T₁)x/L` stacionárius megoldást vonjuk le, a maradékra a fenti képlet érvényes.',
        formulas: ['fourier-l-f'],
        example: 'L = 1, α = 1, f(x) = sin πx + 0,5·sin 3πx. Itt b₁ = 1, b₃ = 0,5, a többi 0: `u = e^(−π²t)sin πx + 0,5·e^(−9π²t)sin 3πx`. t = 0,1-nél az első módus tényezője `e^(−0,987) ≈ 0,373`, a harmadiké `e^(−8,88) ≈ 1,4·10⁻⁴` – a harmadik módus gyakorlatilag eltűnt.',
        pitfall: 'A hővezetési egyenletben a zavar **végtelen sebességgel** terjed (t > 0-ra a megoldás mindenhol azonnal változik) – ez a modell idealizációja. Időben visszafelé a feladat nem korrekt: a magas módusok e^(+…t) szerint felerősödnek, a mérési zaj felrobban.',
        related: ['valtozok-szetvalasztasa', 'fourier-sor-l', 'parcialis-de', 'laplace-egyenlet', 'newton-lehules'] },
      { id: 'hullamegyenlet', term: 'Hullámegyenlet', en: 'wave equation', topic: 'pde',
        short: 'u_tt = c²·u_xx (c > 0 a terjedési sebesség). A végtelen húron u(x, 0) = f(x), u_t(x, 0) = g(x) (f kétszer, g egyszer folytonosan differenciálható) mellett a d’Alembert-formula: u = [f(x − ct) + f(x + ct)]/2 + (1/(2c))·∫ g(s) ds, az integrál x − ct-től x + ct-ig.',
        prereq: ['analizis/parcialis-derivalt', 'analizis/fourier-sor'],
        text: '**Fizikai háttér**: kifeszített húr kis kitérései (`c² = F/μ`, F a húrerő, μ a hosszegységre jutó tömeg), hang a csőben, elektromágneses hullámok.\n\n**d’Alembert-megoldás**: az általános megoldás `u = φ(x − ct) + ψ(x + ct)` – egy jobbra és egy balra haladó, **alakját megtartó** hullám összege.\n\n**Két végén rögzített húr** (u(0, t) = u(L, t) = 0): változók szétválasztásával\n\n`u = Σ [Aₙ cos(nπct/L) + Bₙ sin(nπct/L)]·sin(nπx/L)`,\n\nahol Aₙ az f, Bₙ·nπc/L a g szinusz-Fourier-együtthatója. Az n-edik módus (**állóhullám**) frekvenciája `fₙ = n·c/(2L)`: az alaphang többszörösei, a felhangok.\n\n**Energiamegmaradás**: `E = ½∫(u_t² + c²u_x²) dx` állandó – ezért nincs lecsengés, és ebből következik az egyértelműség.',
        example: 'Gitárhúr: L = 0,65 m, c = 286 m/s ⟹ alaphang `f₁ = c/(2L) = 286/1,3 = 220 Hz` (A3), felhangok 440, 660, 880 Hz…',
        pitfall: 'A hullámegyenlet **nem simít**: a kezdeti adat szakadása vagy törése változatlanul tovaterjed a karakterisztikák (x ± ct = állandó) mentén. A d’Alembert-formula csak végtelen húrra érvényes; véges húron a peremről visszaverődő hullámokat is figyelembe kell venni (páratlan periodikus kiterjesztés).',
        related: ['valtozok-szetvalasztasa', 'fourier-sor-l', 'parcialis-de', 'rezonancia', 'centrum'] },
      { id: 'laplace-egyenlet', term: 'Laplace-egyenlet, harmonikus függvények', en: 'Laplace equation, harmonic functions', topic: 'pde',
        short: 'Δu = u_xx + u_yy = 0; a kétszer folytonosan differenciálható megoldások a harmonikus függvények. Korlátos tartományon a Dirichlet-feladat (u a peremen előírt, folytonos) megoldása – ha létezik – egyértelmű, és a maximumelv szerint maximumát és minimumát a peremen veszi fel.',
        prereq: ['analizis/parcialis-derivalt'],
        text: 'Az időfüggetlen (**stacionárius**) állapotok egyenlete: beállt hőmérséklet-eloszlás, elektrosztatikus potenciál töltésmentes térben, ideális folyadék potenciálja. Jobb oldallal (Δu = f) **Poisson-egyenlet**.\n\n**Tulajdonságok**:\n\n- **középértéktulajdonság**: u értéke egy pontban egyenlő a pont körüli (a tartományban fekvő) kör mentén vett átlagával;\n- **maximumelv**: nem állandó harmonikus függvénynek nincs belső szélsőértéke – ebből következik a Dirichlet-feladat **egyértelműsége** (két megoldás különbsége harmonikus, és a peremen 0);\n- harmonikus függvények végtelenszer differenciálhatók.\n\n**Peremfeltételek**: Dirichlet (u adott), Neumann (∂u/∂n adott), vegyes (Robin).\n\n**Téglalapon** (0 < x < a, 0 < y < b), ha u = 0 három oldalon és u(x, b) = f(x): `u = Σ cₙ·sin(nπx/a)·sh(nπy/a)`, ahol `cₙ·sh(nπb/a)` az f szinusz-Fourier-együtthatója.',
        example: 'Egységnégyzet, u = 0 az alsó és két oldalsó peremen, u(x, 1) = sin πx a felsőn: `u = sin πx·sh πy/sh π`. A középpontban `u(0,5; 0,5) = sh(π/2)/sh π ≈ 0,1993`. Ellenőrzés: `u_xx = −π²u`, `u_yy = +π²u`, összegük 0 ✓.',
        pitfall: 'A Neumann-feladatnak csak akkor van megoldása, ha teljesül a kompatibilitási feltétel (a perem mentén ∮ ∂u/∂n ds = 0), és a megoldás csak **additív konstans erejéig** egyértelmű. A Laplace-egyenlet kezdetiérték-feladata nem korrekt (Hadamard).',
        related: ['parcialis-de', 'valtozok-szetvalasztasa', 'hovezetes', 'fourier-sor-l'] },
      { id: 'valtozok-szetvalasztasa', term: 'Változók szétválasztása (Fourier-módszer)', en: 'separation of variables (Fourier method)', topic: 'pde',
        short: 'Lineáris, homogén PDE-nél homogén peremfeltételekkel a megoldást u = X(x)·T(t) szorzatok összegeként keressük. Behelyettesítés után mindkét oldal ugyanazzal a −λ állandóval egyenlő, és X-re sajátérték-feladat adódik (pl. X″ + λX = 0, X(0) = X(L) = 0, amelynek sajátértékei λₙ = (nπ/L)², n = 1, 2, …).',
        prereq: ['analizis/fourier-sor', 'linearis-algebra/sajatertek'],
        text: '**Lépések a hővezetési egyenletre** (u_t = α·u_xx, u(0, t) = u(L, t) = 0):\n\n1. u = X(x)T(t) ⟹ `X·T′ = α·X″·T` ⟹ `T′/(αT) = X″/X = −λ`. A bal oldal csak t-től, a jobb csak x-től függ, ezért mindkettő **állandó**.\n2. **Sajátérték-feladat**: `X″ + λX = 0`, X(0) = X(L) = 0.\n   - λ = 0: X = a + bx, a peremfeltételekből a = b = 0 – csak triviális megoldás;\n   - λ = −μ² < 0: X = a·ch μx + b·sh μx, szintén csak a triviális;\n   - λ = μ² > 0: X = sin μx, ha `sin μL = 0`, azaz `μ = nπ/L`.\n3. Időfüggés: `T′ = −αλₙT` ⟹ `Tₙ = e^(−αλₙt)`.\n4. **Szuperpozíció**: `u = Σ bₙ·Tₙ(t)·Xₙ(x)`, és a bₙ-eket a kezdeti feltétel Fourier-sorfejtéséből kapjuk (a sin(nπx/L) függvények **ortogonálisak** a [0; L]-en).\n\nA módszer a lineáris algebra sajátvektoros felbontásának végtelen dimenziós megfelelője (Sturm–Liouville-elmélet).',
        example: 'L = π esetén a sajátértékek λₙ = n², a sajátfüggvények sin nx. A hővezetési egyenlet u(x, 0) = 3 sin x − sin 4x kezdeti feltétellel: `u = 3e^(−αt)sin x − e^(−16αt)sin 4x`.',
        pitfall: 'A szuperpozíció csak **lineáris, homogén** egyenletre és **homogén** peremfeltételekre működik. Inhomogén peremnél (pl. u(0, t) = 100) előbb a stacionárius megoldást kell levonni. A sajátérték-feladat λ ≤ 0 eseteit sem szabad kihagyni – Neumann-peremnél például λ = 0 is sajátérték (állandó sajátfüggvénnyel).',
        related: ['hovezetes', 'hullamegyenlet', 'laplace-egyenlet', 'fourier-sor-l', 'sajatertek-modszer', 'kezdetiertek-problema'] },
      { id: 'fourier-sor-l', term: 'Fourier-sor a [−L; L] intervallumon, szinuszsor', en: 'Fourier series on [−L, L], sine series', topic: 'pde',
        short: 'A 2L szerint periodikus f Fourier-sora a₀/2 + Σ (aₙ cos(nπx/L) + bₙ sin(nπx/L)), aₙ = (1/L)∫₋L^L f cos(nπx/L) dx, bₙ = (1/L)∫₋L^L f sin(nπx/L) dx. Dirichlet-tétel: ha f egy perióduson szakaszonként folytonosan differenciálható, a sor minden x-ben [f(x+) + f(x−)]/2-höz konvergál.',
        prereq: ['analizis/fourier-sor', 'linearis-algebra/ortogonalitas'],
        text: 'A 2π-periodikus eset átskálázása: x helyére πx/L kerül. Az együtthatók az **ortogonalitásból** adódnak: `∫₋L^L sin(mπx/L)·sin(nπx/L) dx = L·δₘₙ` (m, n ≥ 1), és a szinuszok ortogonálisak a koszinuszokra.\n\n**Konvergencia** (Dirichlet-feltételek): ha f 2L-periodikus és egy perióduson szakaszonként folytonos, véges sok szélsőértékkel és ugrással (például szakaszonként folytonosan differenciálható), akkor a sor\n\n- folytonossági pontban f(x)-hez,\n- ugrási pontban a két oldali határérték átlagához konvergál.\n\nHa f ráadásul folytonos (a periodikus kiterjesztés is!) és szakaszonként C¹, a konvergencia **egyenletes**.\n\n**Szinuszsor peremérték-feladatokhoz**: a [0; L]-en adott f-et **páratlanul** terjesztjük ki a [−L; L]-re; ekkor aₙ = 0 és `bₙ = (2/L)∫₀^L f(x)·sin(nπx/L) dx`. Ez illeszkedik a u(0) = u(L) = 0 (Dirichlet) peremfeltételhez. Neumann-peremhez (u_x = 0) a páros kiterjesztés és a koszinuszsor való.',
        formulas: ['fourier-l-f'],
        example: 'f(x) = x a (−1; 1)-en, 2-periodikusan kiterjesztve (fűrészfog). Páratlan, ezért aₙ = 0, és `bₙ = 2∫₀¹ x·sin(nπx) dx = 2(−1)ⁿ⁺¹/(nπ)`: b₁ ≈ 0,6366, b₂ ≈ −0,3183, b₃ ≈ 0,2122. Az x = 0,5 pontban a részletösszegek 0,5-höz tartanak (2000 taggal 0,49984); az x = 1 ugrási helyen a sor összege 0 = (1 + (−1))/2.',
        pitfall: 'A puszta folytonosság **nem elég** a pontonkénti konvergenciához (du Bois-Reymond: van folytonos függvény, amelynek Fourier-sora egy pontban divergál) – ezért kellenek a Dirichlet-feltételek. Ugrásnál a részletösszegek a Gibbs-jelenség miatt az ugrás kb. 9%-ával túllőnek, és ez a túllövés több taggal sem tűnik el, csak keskenyebb lesz.',
        related: ['valtozok-szetvalasztasa', 'hovezetes', 'hullamegyenlet', 'laplace-egyenlet'] }
    ]
  });
})();
