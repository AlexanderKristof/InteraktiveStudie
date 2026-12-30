/* Zene – 🎼 Szolmizációs lapkészítő és 🧑‍🏫 Táblajáték (a js/zene.js kiegészítője).
 *   Oldalak:  #/zene/lapkeszito  ·  #/zene/tablajatek[?forras=lap|gen]
 * A lapkészítőben a tanár 3 / 5 (G- vagy F-kulcs) / 2 / 1 vonalas vonalrendszerre tesz pontokat, hangjegyeket, akkordokat,
 * színezi őket, szolmizációs szótagot / betűnevet / ritmusnevet / kézjelet ír alájuk, és PNG-, SVG-, PDF- (nyomtatás) vagy
 * JSON-fájlba menti. A táblajáték interaktív táblára / kivetítőre készült: nagy kotta, nagy gombok, csapatok, pontok.
 * A „zene” útvonalat a js/zene.js regisztrálja; ez a fájl becsomagolja (a két új al-oldal itt van, a többit továbbadja).
 * Hang: a js/zene.js szintézise (S.zene.play), a 🔇 némítás ugyanaz ('zene.nema').
 * Tárolás: 'zene.lap.aktualis' → a szerkesztett lap, 'zene.lapok' → [{ id, name, t, sh }] saját lapok,
 *          'zene.lap.szinek' → a szolmizációs színtáblázat, 'zene.lap.tempo' → BPM, 'zene.tabla' → a táblajáték beállításai. */
(function () {
  'use strict';
  var S = window.STUDIE;
  if (!S || !S.addRoute) return;
  var esc = S.esc, T = S.t;

  /* ================= zenei alapok ================= */
  var SYS = ['d', 'r', 'm', 'f', 's', 'l', 't'];
  var SYL = ['dó', 'ré', 'mi', 'fá', 'szó', 'lá', 'ti'];
  var RAISE = { 0: 'di', 1: 'ri', 3: 'fi', 4: 'szi', 5: 'li' }, LOWER = { 6: 'ta', 2: 'ma', 5: 'lo', 1: 'ra' };
  var HUN = ['c', 'd', 'e', 'f', 'g', 'a', 'h'];
  var NAT = [0, 2, 4, 5, 7, 9, 11];
  /* hangnem („dó =”): [betű indexe C=0…H=6, módosítás, előjegyzés { betű: ±1 }] */
  var KEYS = { C: [0, 0, {}], G: [4, 0, { 3: 1 }], D: [1, 0, { 3: 1, 0: 1 }], A: [5, 0, { 3: 1, 0: 1, 4: 1 }], F: [3, 0, { 6: -1 }], B: [6, -1, { 6: -1, 2: -1 }], Esz: [2, -1, { 6: -1, 2: -1, 5: -1 }] };
  var KEY_ORDER = ['C', 'G', 'D', 'A', 'F', 'B', 'Esz'];
  /* előjegyzések helye (abszolút diatonikus index: oktáv·7 + betű) */
  var SIGPOS = { g: { s: [38, 35, 39], f: [34, 37, 33] }, f: { s: [24, 21, 25], f: [20, 23, 19] } };
  var STAFF = { '3': { L: 3, lo: -4, hi: 8 }, '5g': { L: 5, lo: -6, hi: 14, ref: 30 }, '5f': { L: 5, lo: -6, hi: 14, ref: 18 }, '2': { L: 2, lo: -3, hi: 5 }, '1': { L: 1, lo: -2, hi: 2 } };
  var DUR = { dot: 1, q: 1, ee: 1, h: 2, w: 4, rq: 1, re: 0.5 };
  var RHY = { dot: '', q: 'tá', ee: 'ti-ti', h: 'tá-á', w: 'tá-á-á-á', rq: 'szün', re: 'szün' };
  var TOOLS = [['dot', 'Pont'], ['q', 'Negyed (tá)'], ['ee', 'Nyolcadpár (ti-ti)'], ['h', 'Fél (tá-á)'], ['w', 'Egész (tá-á-á-á)'], ['rq', 'Negyedszünet (szün)'], ['re', 'Nyolcadszünet']];
  var PALETTE = [['#e11d48', 'piros'], ['#f97316', 'narancs'], ['#d4a106', 'sárga'], ['#16a34a', 'zöld'], ['#0891b2', 'türkiz'], ['#2563eb', 'kék'], ['#7c3aed', 'lila'], ['#db2777', 'rózsaszín'], ['#92400e', 'barna'], ['#1b1f2a', 'fekete']];
  var SOLCOL = ['#e11d48', '#f97316', '#d4a106', '#16a34a', '#0891b2', '#2563eb', '#7c3aed'];
  var INK = '#1b1f2a', FONT = 'Arial, Helvetica, sans-serif', PAGE = { p: [794, 1123], l: [1123, 794] };

  function mod(a, n) { return ((a % n) + n) % n; }
  function clamp(v, a, b) { v = +v; if (isNaN(v)) v = a; return Math.max(a, Math.min(b, v)); }
  function f1(n) { return Math.round(n * 10) / 10; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function isRest(t) { return t === 'rq' || t === 're'; }
  function solCols() { var c = S.store.get('zene.lap.szinek', null); return Array.isArray(c) && c.length === 7 && c.every(okCol) ? c : SOLCOL.slice(); }
  function okCol(c) { return typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c); }

  function info(sh) {
    var st = STAFF[sh.staff] || STAFF['3'], k = KEYS[sh.key] || KEYS.C, doPos = 0, ref, p;
    if (st.ref != null) { ref = st.ref; for (p = -2; p <= 4; p++) if (mod(ref + p - k[0], 7) === 0) { doPos = p; break; } }
    else { doPos = clamp(Math.round(sh.doPos || 0), st.lo + 2, st.hi - 2); ref = 28 + k[0] - doPos; }
    return { L: st.L, lo: st.lo, hi: st.hi, ref: ref, doPos: doPos, k: k, sig: k[2], clef: sh.staff === '5g' ? 'g' : sh.staff === '5f' ? 'f' : '' };
  }
  function syl(p, inf) { var d = p - inf.doPos; return { i: mod(d, 7), o: Math.floor(d / 7) }; }
  function midiOf(p, inf, acc) { var A = inf.ref + p, li = mod(A, 7); return 12 * (Math.floor(A / 7) + 1) + NAT[li] + (inf.sig[li] || 0) + (acc || 0); }
  function hunName(li, a) { var b = HUN[li]; if (a > 0) return b + 'isz'; if (a < 0) return li === 6 ? 'b' : li === 2 ? 'esz' : li === 5 ? 'asz' : b + 'esz'; return b; }
  function letterOf(p, inf, acc) { var li = mod(inf.ref + p, 7); return hunName(li, (inf.sig[li] || 0) + (acc || 0)); }
  function sylName(p, inf, acc, long) {
    var s = syl(p, inf), mod2 = acc > 0 ? RAISE[s.i] : acc < 0 ? LOWER[s.i] : null;
    var t = mod2 || ((long ? SYL : SYS)[s.i] + (acc > 0 ? '♯' : acc < 0 ? '♭' : ''));
    if (s.o > 0) t += new Array(s.o + 1).join('\''); else if (s.o < 0) t += new Array(-s.o + 1).join(',');
    return t;
  }
  function autoLabel(n, p, sh, inf, mode) {
    mode = mode || sh.labels;
    if (mode === 'letter') return letterOf(p, inf, n.acc);
    if (mode === 'none') return '';
    return sylName(p, inf, n.acc, mode === 'long');
  }
  /* a hely (vonal / vonalköz) neve a „dó” választóhoz */
  function posName(p, L) {
    if (p < 0) return T('a vonalrendszer alatt');
    if (p > 2 * (L - 1)) return T('a vonalrendszer fölött');
    if (p % 2 === 0) { var li = p / 2 + 1; return L === 3 && li === 2 ? T('középső vonal') : li === 1 ? T('alsó vonal') : li === L ? T('felső vonal') : T('{n}. vonal', { n: li }); }
    return T('{n}. vonalköz', { n: (p + 1) / 2 });
  }

  /* ================= a lap (adatmodell) ================= */
  function blank(staff) {
    return { v: 1, title: T('Szolmizációs gyakorló'), sub: '', nameLine: true, paper: 'p', staff: staff || '3', rows: 4, cols: 12, bars: true, meter: '2/4', key: 'C', doPos: 0,
      labels: 'short', rhythm: false, hand: false, lineW: 2, dot: 1, notes: [], chords: {} };
  }
  function normSheet(x) {
    var d = blank(), o = {};
    x = x && typeof x === 'object' ? x : {};
    Object.keys(d).forEach(function (k) { o[k] = x[k] != null && typeof x[k] === typeof d[k] && !Array.isArray(d[k]) ? x[k] : d[k]; });
    if (!STAFF[o.staff]) o.staff = '3';
    if (!KEYS[o.key]) o.key = 'C';
    if (o.paper !== 'l') o.paper = 'p';
    if (['', '2/4', '3/4', '4/4'].indexOf(o.meter) < 0) o.meter = '2/4';
    if (['short', 'long', 'letter', 'none'].indexOf(o.labels) < 0) o.labels = 'short';
    o.rows = clamp(Math.round(o.rows), 1, 8); o.cols = clamp(Math.round(o.cols), 4, 32);
    o.lineW = clamp(o.lineW, 1, 4); o.dot = clamp(o.dot, 0.6, 1.6); o.doPos = Math.round(clamp(o.doPos, -2, 6));
    o.title = String(o.title).slice(0, 120); o.sub = String(o.sub).slice(0, 160);
    o.nameLine = !!o.nameLine; o.bars = !!o.bars; o.rhythm = !!o.rhythm; o.hand = !!o.hand;
    var inf = info(o), used = {}, id = 0;
    (Array.isArray(x.notes) ? x.notes : []).forEach(function (n) { if (n && n.id > 0 && n.id % 1 === 0) id = Math.max(id, n.id); });
    o.notes = (Array.isArray(x.notes) ? x.notes : []).filter(function (n) { return n && DUR[n.t] && isFinite(n.r) && isFinite(n.c) && isFinite(n.p); }).map(function (n) {
      var nid = n.id > 0 && n.id % 1 === 0 && !used[n.id] ? n.id : ++id; used[nid] = 1;
      var r = { id: nid, r: Math.round(clamp(n.r, 0, 7)), c: Math.round(clamp(n.c, 0, 31)), p: Math.round(clamp(n.p, inf.lo, inf.hi)), t: n.t,
        col: okCol(n.col) ? n.col : '', acc: n.acc === 1 || n.acc === -1 ? n.acc : 0, lab: typeof n.lab === 'string' ? n.lab.slice(0, 12) : '' };
      if (n.t === 'ee') r.p2 = Math.round(clamp(isFinite(n.p2) ? n.p2 : n.p, inf.lo, inf.hi));
      return r;
    }).filter(function (n) { return n.r < o.rows && n.c < o.cols; }).slice(0, 2000);
    o.chords = {};
    if (x.chords && typeof x.chords === 'object') Object.keys(x.chords).forEach(function (k) { if (/^\d+:\d+$/.test(k) && typeof x.chords[k] === 'string' && x.chords[k].trim()) o.chords[k] = x.chords[k].trim().slice(0, 12); });
    if (typeof x.sid === 'string') o.sid = x.sid.slice(0, 40);
    return o;
  }

  /* ================= rajzolás (SVG) ================= */
  function layout(sh, o) {
    var inf = info(sh), W = o.W || PAGE[sh.paper][0], H = o.H || PAGE[sh.paper][1];
    var M = o.plain ? (o.m != null ? o.m : 14) : 46, top = M, hdr = [];
    if (!o.plain) {
      var y = M + 26; hdr.push(['t', y]);
      if (sh.sub) { y += 30; hdr.push(['s', y]); }
      if (sh.nameLine) { y += 36; hdr.push(['n', y]); }
      top = y + 20;
    }
    var L = inf.L, rowH = (H - top - (o.plain ? M : M * 0.7)) / sh.rows;
    var units = 3.6 + (L - 1) + (sh.labels !== 'none' ? 4.3 : 2.8) + (sh.rhythm ? 1.5 : 0) + (sh.hand ? 2.6 : 0);
    var g = Math.max(5, Math.min(o.gMax || 20, rowH / units));
    var nSig = inf.clef ? Object.keys(inf.sig).length : 0;
    var lead = inf.clef ? 3.1 * g : L >= 2 ? 3.0 * g : 0.8 * g;
    var x0 = M + lead + nSig * 1.05 * g + (sh.meter ? 2.4 * g : 0) + 0.4 * g;
    var x1 = W - M, slotW = (x1 - x0) / sh.cols, rows = [];
    for (var r = 0; r < sh.rows; r++) {
      var rt = top + r * rowH, extra = Math.max(0, rowH - units * g), st = rt + extra / 2 + 3.6 * g, yb = st + (L - 1) * g;
      rows.push({ top: rt, h: rowH, st: st, yb: yb, yl: yb + 3.5 * g });
    }
    return { W: W, H: H, M: M, top: top, hdr: hdr, g: g, x0: x0, x1: x1, slotW: slotW, rows: rows, inf: inf, rowH: rowH, lead: lead, nSig: nSig };
  }
  function line(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + c + '" stroke-width="' + f1(w) + '"' + (extra || '') + '/>'; }
  function txt(x, y, s, fs, c, extra) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + f1(fs) + '" fill="' + c + '"' + (extra || '') + '>' + esc(s) + '</text>'; }
  function accGlyph(a, x, y, g, c) {
    if (a > 0) return '<g stroke="' + c + '" stroke-linecap="butt">' + line(x - .22 * g, y - 1.15 * g, x - .22 * g, y + 1.25 * g, c, .12 * g) + line(x + .22 * g, y - 1.25 * g, x + .22 * g, y + 1.15 * g, c, .12 * g) +
      line(x - .5 * g, y - .2 * g, x + .5 * g, y - .5 * g, c, .26 * g) + line(x - .5 * g, y + .5 * g, x + .5 * g, y + .2 * g, c, .26 * g) + '</g>';
    if (a < 0) return '<g>' + line(x - .3 * g, y - 1.7 * g, x - .3 * g, y + .5 * g, c, .13 * g) +
      '<path d="M' + f1(x - .3 * g) + ' ' + f1(y + .5 * g) + 'C' + f1(x + .65 * g) + ' ' + f1(y - .05 * g) + ' ' + f1(x + .45 * g) + ' ' + f1(y - .85 * g) + ' ' + f1(x - .3 * g) + ' ' + f1(y - .1 * g) + '" fill="none" stroke="' + c + '" stroke-width="' + f1(.2 * g) + '"/></g>';
    return '<g>' + line(x - .26 * g, y - 1.1 * g, x - .26 * g, y + .6 * g, c, .12 * g) + line(x + .26 * g, y - .6 * g, x + .26 * g, y + 1.1 * g, c, .12 * g) +
      line(x - .26 * g, y - .15 * g, x + .26 * g, y - .4 * g, c, .24 * g) + line(x - .26 * g, y + .4 * g, x + .26 * g, y + .15 * g, c, .24 * g) + '</g>';
  }
  /* egyszerű saját kézjel-ikonok (Kodály-kézjelek sematikusan): dó ököl, ré ferde tenyér, mi vízszintes tenyér,
   * fá lefelé mutató hüvelykujj, szó függőleges tenyér, lá lelógó kéz, ti felfelé mutató mutatóujj */
  function hand(i, x, y, s, c) {
    var u = s / 10, cx = x, cy = y + s / 2, R = function (X, Y, w, h, rx, tr) { return '<rect x="' + f1(X) + '" y="' + f1(Y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + f1(rx) + '" fill="' + c + '"' + (tr ? ' transform="' + tr + '"' : '') + '/>'; };
    var W2 = '#fff', kn = function (X1, Y1, X2, Y2) { return line(X1, Y1, X2, Y2, W2, .5 * u); };
    switch (i) {
      case 0: return R(cx - 3.5 * u, cy - 3 * u, 7 * u, 6 * u, 1.8 * u) + kn(cx - 1.2 * u, cy - 3 * u, cx - 1.2 * u, cy - 1 * u) + kn(cx + 1.2 * u, cy - 3 * u, cx + 1.2 * u, cy - 1 * u);
      case 1: return R(cx - 4.5 * u, cy - 1.3 * u, 9 * u, 2.6 * u, 1.2 * u, 'rotate(-35 ' + f1(cx) + ' ' + f1(cy) + ')');
      case 2: return R(cx - 4.5 * u, cy - 1.3 * u, 9 * u, 2.6 * u, 1.2 * u);
      case 3: return R(cx - 3 * u, cy - 3.5 * u, 6 * u, 5 * u, 1.6 * u) + R(cx - 1 * u, cy + .5 * u, 2 * u, 4 * u, 1 * u) + kn(cx - 1 * u, cy - 3.5 * u, cx - 1 * u, cy - 1.8 * u) + kn(cx + 1 * u, cy - 3.5 * u, cx + 1 * u, cy - 1.8 * u);
      case 4: return R(cx - 1.3 * u, cy - 4.5 * u, 2.6 * u, 9 * u, 1.2 * u) + R(cx - 2.8 * u, cy - 1 * u, 2 * u, 1.4 * u, .7 * u);
      case 5: return '<path d="M' + f1(cx - 4.5 * u) + ' ' + f1(cy - 2.6 * u) + 'h' + f1(5 * u) + 'q' + f1(3.2 * u) + ' 0 ' + f1(3.2 * u) + ' ' + f1(3.2 * u) + 'v' + f1(3.6 * u) + 'h' + f1(-2.6 * u) + 'v' + f1(-3.2 * u) + 'q0 ' + f1(-1 * u) + ' ' + f1(-1 * u) + ' ' + f1(-1 * u) + 'h' + f1(-4.6 * u) + 'z" fill="' + c + '"/>';
      default: return R(cx - 3.5 * u, cy - .5 * u, 6 * u, 4.5 * u, 1.6 * u) + R(cx - 1 * u, cy - 5.5 * u, 2 * u, 5.5 * u, 1 * u, 'rotate(30 ' + f1(cx) + ' ' + f1(cy - .5 * u) + ')');
    }
  }
  function headSVG(t, x, y, g, ds, c) {
    var rx = .66 * g * ds, ry = .48 * g * ds;
    if (t === 'dot') return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(.62 * g * ds) + '" fill="' + c + '"/>';
    var hol = t === 'h' || t === 'w';
    if (t === 'w') { rx *= 1.18; return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx - .1 * g) + '" ry="' + f1(ry - .08 * g) + '" fill="none" stroke="' + c + '" stroke-width="' + f1(.26 * g) + '" transform="rotate(-25 ' + f1(x) + ' ' + f1(y) + ')"/>'; }
    return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(hol ? rx - .09 * g : rx) + '" ry="' + f1(hol ? ry - .08 * g : ry) + '" ' + (hol ? 'fill="none" stroke="' + c + '" stroke-width="' + f1(.18 * g) + '"' : 'fill="' + c + '"') + ' transform="rotate(-20 ' + f1(x) + ' ' + f1(y) + ')"/>';
  }
  function restSVG(t, x, m, g, c) {
    if (t === 'rq') return '<path d="M' + f1(x - .3 * g) + ' ' + f1(m - 1.5 * g) + 'L' + f1(x + .35 * g) + ' ' + f1(m - .6 * g) + 'L' + f1(x - .25 * g) + ' ' + f1(m + .1 * g) + 'L' + f1(x + .35 * g) + ' ' + f1(m + .9 * g) +
      'C' + f1(x - .35 * g) + ' ' + f1(m + .55 * g) + ' ' + f1(x - .55 * g) + ' ' + f1(m + 1.3 * g) + ' ' + f1(x + .05 * g) + ' ' + f1(m + 1.7 * g) + '" fill="none" stroke="' + c + '" stroke-width="' + f1(.3 * g) + '" stroke-linejoin="round" stroke-linecap="round"/>';
    return '<circle cx="' + f1(x - .3 * g) + '" cy="' + f1(m - .55 * g) + '" r="' + f1(.3 * g) + '" fill="' + c + '"/><path d="M' + f1(x - .3 * g) + ' ' + f1(m - .3 * g) + 'Q' + f1(x + .1 * g) + ' ' + f1(m - .15 * g) + ' ' + f1(x + .45 * g) + ' ' + f1(m - .8 * g) + 'L' + f1(x - .1 * g) + ' ' + f1(m + 1.2 * g) + '" fill="none" stroke="' + c + '" stroke-width="' + f1(.2 * g) + '" stroke-linecap="round"/>';
  }
  /* egy oszlop (ugyanaz a sor és hely) hangjai: a fejek, szárak, pótvonalak, kijelölés */
  function noteSVG(n, x, row, Lo, sh, o, cs) {
    var g = Lo.g, inf = Lo.inf, L = inf.L, ds = sh.dot, c = n.col || INK, out = '', yOf = function (p) { return row.yb - p * g / 2; };
    var cls = 'slk-n' + (o.blink === n.id ? ' stj-blink' : '');
    out += '<g class="' + cls + '" data-id="' + n.id + '">';
    var mid = row.yb - (L - 1) * g / 2;
    if (isRest(n.t)) {
      if (o.hl && o.hl[n.id]) out += '<rect x="' + f1(x - g) + '" y="' + f1(mid - 2 * g) + '" width="' + f1(2 * g) + '" height="' + f1(4 * g) + '" rx="' + f1(.5 * g) + '" fill="#fde68a"/>';
      if (o.sel && o.sel[n.id]) out += '<rect x="' + f1(x - g) + '" y="' + f1(mid - 2 * g) + '" width="' + f1(2 * g) + '" height="' + f1(4 * g) + '" rx="' + f1(.5 * g) + '" fill="none" stroke="#2563eb" stroke-width="' + f1(.16 * g) + '" stroke-dasharray="' + f1(.4 * g) + ' ' + f1(.3 * g) + '"/>';
      return out + restSVG(n.t, x, mid, g, c) + '</g>';
    }
    var d = Math.min(Lo.slotW * .26, 1.35 * g), xs = n.t === 'ee' ? [x - d, x + d] : [x], ps = n.t === 'ee' ? [n.p, n.p2] : [n.p];
    var rx = (n.t === 'dot' ? .62 : n.t === 'w' ? .78 : .66) * g * ds;
    xs.forEach(function (xh, k) {
      var p = ps[k], y = yOf(p), q;
      if (o.hl && o.hl[n.id]) out += '<circle cx="' + f1(xh) + '" cy="' + f1(y) + '" r="' + f1(rx + .55 * g) + '" fill="#fde68a"/>';
      if (o.blink === n.id) out += '<circle class="stj-ring" cx="' + f1(xh) + '" cy="' + f1(y) + '" r="' + f1(rx + .7 * g) + '" fill="#fde047" stroke="#f59e0b" stroke-width="' + f1(.2 * g) + '"/>';
      if (o.sel && o.sel[n.id]) out += '<circle cx="' + f1(xh) + '" cy="' + f1(y) + '" r="' + f1(rx + .45 * g) + '" fill="#dbeafe" stroke="#2563eb" stroke-width="' + f1(.16 * g) + '" stroke-dasharray="' + f1(.4 * g) + ' ' + f1(.3 * g) + '"/>';
      if (L > 1) {
        for (q = -2; q >= p; q -= 2) out += line(xh - rx - .4 * g, yOf(q), xh + rx + .4 * g, yOf(q), INK, Math.max(.8, g * .055 * sh.lineW));
        for (q = 2 * (L - 1) + 2; q <= p; q += 2) out += line(xh - rx - .4 * g, yOf(q), xh + rx + .4 * g, yOf(q), INK, Math.max(.8, g * .055 * sh.lineW));
      }
      if (k === 0 && n.acc) { var li = mod(inf.ref + p, 7), ra = (inf.sig[li] || 0) + n.acc; out += accGlyph(ra > 0 ? 1 : ra < 0 ? -1 : 0, xh - rx - 1.0 * g, y, g, c); }
      out += headSVG(n.t, xh, y, g, ds, c);
    });
    if (n.t === 'q' || n.t === 'h' || n.t === 'ee') {
      var avg = ps.reduce(function (a, b) { return a + b; }, 0) / ps.length, up = cs ? cs.up : avg < L - 1 || L === 1, sl = 3.3 * g, sw = Math.max(1, .12 * g);
      var ys = ps.map(yOf), sx = xs.map(function (xh) { return up ? xh + rx * .9 : xh - rx * .9; });
      if (n.t === 'ee') {
        var yB = up ? Math.min(ys[0], ys[1]) - sl : Math.max(ys[0], ys[1]) + sl;
        out += line(sx[0], ys[0], sx[0], yB, c, sw) + line(sx[1], ys[1], sx[1], yB, c, sw) + line(sx[0] - sw / 2, yB, sx[1] + sw / 2, yB, c, .5 * g, ' stroke-linecap="butt"');
      } else out += line(sx[0], ys[0], sx[0], cs ? cs.end : up ? ys[0] - sl : ys[0] + sl, c, sw);
    }
    return out + '</g>';
  }
  function render(sh, o) {
    o = o || {};
    var Lo = layout(sh, o), g = Lo.g, inf = Lo.inf, L = inf.L, W = Lo.W, H = Lo.H, M = Lo.M, sw = Math.max(.8, g * .055 * sh.lineW), out = [];
    out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="' + FONT + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.label ? ' role="img" aria-label="' + esc(o.label) + '"' : '') + '>');
    out.push('<rect width="' + W + '" height="' + H + '" fill="#ffffff"/>');
    Lo.hdr.forEach(function (h) {
      if (h[0] === 't') out.push(txt(M, h[1], sh.title || '', 28, INK, ' font-weight="700"'));
      else if (h[0] === 's') out.push(txt(M, h[1], sh.sub, 19, '#444'));
      else {
        var nw = (W - 2 * M) * .6, lbN = T('Név:'), lbD = T('Dátum:');
        out.push(txt(M, h[1], lbN, 16, '#333') + line(M + 12 + lbN.length * 8, h[1] + 3, M + nw, h[1] + 3, '#666', 1) +
          txt(M + nw + 24, h[1], lbD, 16, '#333') + line(M + nw + 36 + lbD.length * 8, h[1] + 3, W - M, h[1] + 3, '#666', 1));
      }
    });
    var byCol = {};
    sh.notes.forEach(function (n) { if (n.r < sh.rows && n.c < sh.cols) (byCol[n.r + ':' + n.c] = byCol[n.r + ':' + n.c] || []).push(n); });
    var barLen = sh.meter ? +sh.meter.split('/')[0] * 4 / +sh.meter.split('/')[1] : 4, cols = solCols();
    Lo.rows.forEach(function (row, r) {
      var yOf = function (p) { return row.yb - p * g / 2; }, i, c, top = L > 1 ? row.st : row.yb - g, bot = L > 1 ? row.yb : row.yb + g, mid = row.yb - (L - 1) * g / 2;
      /* szerkesztő: halvány oszlopsávok (a kattintás helye) – exportban nincs */
      if (o.guides) for (c = 0; c < sh.cols; c += 2) out.push('<rect x="' + f1(Lo.x0 + c * Lo.slotW) + '" y="' + f1(top - 2.2 * g) + '" width="' + f1(Lo.slotW) + '" height="' + f1(bot - top + 4.4 * g) + '" fill="#eef2ff"/>');
      if (o.box != null) out.push('<rect x="' + f1(Lo.x0 + o.box * Lo.slotW + 2) + '" y="' + f1(top - 3.4 * g) + '" width="' + f1(Lo.slotW - 4) + '" height="' + f1(bot - top + 6.8 * g) + '" rx="' + f1(.6 * g) + '" fill="#fef9c3" stroke="#f59e0b" stroke-width="' + f1(.12 * g) + '" stroke-dasharray="' + f1(.5 * g) + ' ' + f1(.35 * g) + '"/>');
      for (i = 0; i < L; i++) out.push(line(M, row.yb - i * g, Lo.x1, row.yb - i * g, INK, sw));
      if (L === 1) out.push(line(M, row.yb - g, M, row.yb + g, INK, sw));
      var xx = M + .2 * g;
      if (inf.clef === 'g') out.push('<g transform="translate(' + f1(M + 1.4 * g) + ' ' + f1(yOf(2)) + ') scale(' + f1(g) + ')"><path d="M0.25 0.7C-0.55 0.6 -0.55 -0.6 0.2 -0.65C1.1 -0.7 1.15 0.95 0.1 1.05C-1.05 1.1 -1.35 -0.35 -0.65 -1.25C-0.15 -1.9 0.75 -2.6 0.65 -3.6C0.6 -4.4 -0.05 -4.5 -0.25 -3.7C-0.45 -2.9 -0.15 -1.2 0.3 1.6C0.4 2.3 0.1 2.75 -0.35 2.65C-0.75 2.55 -0.75 2.05 -0.3 2" fill="none" stroke="' + INK + '" stroke-width=".17" stroke-linecap="round"/><circle cx="-0.42" cy="2.28" r=".27" fill="' + INK + '"/></g>');
      else if (inf.clef === 'f') out.push('<g transform="translate(' + f1(M + 1.1 * g) + ' ' + f1(yOf(6)) + ') scale(' + f1(g) + ')"><circle cx="-0.3" cy="0" r=".32" fill="' + INK + '"/><path d="M-0.55 0C-0.5 -1.05 1.2 -1.1 1.15 0.05C1.1 1.2 0.2 2 -0.7 2.4" fill="none" stroke="' + INK + '" stroke-width=".22" stroke-linecap="round"/><circle cx="1.65" cy="-0.5" r=".16" fill="' + INK + '"/><circle cx="1.65" cy="0.5" r=".16" fill="' + INK + '"/></g>');
      else if (L >= 2) {
        var dy = yOf(inf.doPos);
        out.push('<g class="slk-domark"><rect x="' + f1(xx) + '" y="' + f1(dy - .7 * g) + '" width="' + f1(2.3 * g) + '" height="' + f1(1.4 * g) + '" rx="' + f1(.35 * g) + '" fill="#fff" stroke="' + INK + '" stroke-width="' + f1(Math.max(1, .1 * g)) + '"/>' +
          txt(xx + 1.15 * g, dy + .38 * g, 'dó', 1.05 * g, INK, ' font-weight="700" text-anchor="middle"') + '</g>');
      }
      if (inf.clef) {
        var sp = SIGPOS[inf.clef], kk = Object.keys(inf.sig).length, sharp = inf.sig[3] === 1;
        for (i = 0; i < kk; i++) out.push(accGlyph(sharp ? 1 : -1, M + Lo.lead + (i + .5) * 1.05 * g, yOf((sharp ? sp.s : sp.f)[i] - inf.ref), g, INK));
      }
      if (sh.meter && r === 0) {
        var mp = sh.meter.split('/'), mx = M + Lo.lead + Lo.nSig * 1.05 * g + 1.1 * g, fs = L >= 5 ? 2.1 * g : L === 3 ? 1.45 * g : 1.3 * g;
        out.push(txt(mx, mid - .06 * g, mp[0], fs, INK, ' font-weight="700" text-anchor="middle"') + txt(mx, mid + fs * .74, mp[1], fs, INK, ' font-weight="700" text-anchor="middle"'));
      }
      /* ütemvonalak: a hangok időtartama szerint (üres hely = 1 negyed) */
      if (sh.bars) {
        var acc = 0;
        for (c = 0; c < sh.cols - 1; c++) {
          var lst = byCol[r + ':' + c] || [], dmax = lst.length ? Math.max.apply(null, lst.map(function (n) { return DUR[n.t]; })) : 1;
          acc += dmax;
          if (acc >= barLen - 1e-6) { acc = 0; var bx = Lo.x0 + (c + 1) * Lo.slotW; out.push(line(bx, top, bx, bot, INK, sw * 1.1)); }
        }
      }
      if (r === sh.rows - 1 && !o.plain) out.push(line(Lo.x1 - .55 * g, top, Lo.x1 - .55 * g, bot, INK, sw * 1.1) + line(Lo.x1 - .2 * g, top, Lo.x1 - .2 * g, bot, INK, .4 * g));
      else out.push(line(Lo.x1, top, Lo.x1, bot, INK, sw * 1.1));
      for (c = 0; c < sh.cols; c++) {
        var x = Lo.x0 + (c + .5) * Lo.slotW, ch = sh.chords[r + ':' + c], lst2 = (byCol[r + ':' + c] || []).slice().sort(function (a, b) { return b.p - a.p; });
        if (ch) out.push(txt(x, top - 2.7 * g, ch, 1.35 * g, INK, ' font-weight="700" text-anchor="middle"'));
        if (!lst2.length) continue;
        /* akkord: a szárak egy irányba, a legszélső hangig közösen */
        var stm = lst2.filter(function (n) { return n.t === 'q' || n.t === 'h'; }), cs = null;
        if (stm.length > 1) {
          var pv = stm.map(function (n) { return n.p; }), hi = Math.max.apply(null, pv), lo = Math.min.apply(null, pv), up2 = (hi + lo) / 2 < L - 1 || L === 1;
          cs = { up: up2, end: up2 ? yOf(hi) - 3.3 * g : yOf(lo) + 3.3 * g };
        }
        lst2.forEach(function (n) { out.push(noteSVG(n, x, row, Lo, sh, o, cs)); });
        var pitched = lst2.filter(function (n) { return !isRest(n.t); }), yl = row.yl, k = 0;
        var d = Math.min(Lo.slotW * .26, 1.35 * g);
        if (sh.labels !== 'none' || o.onlyLab) pitched.forEach(function (n) {
          if (o.onlyLab && !o.onlyLab[n.id]) return;
          var lm = o.onlyLab ? 'long' : sh.labels, fs = (lm === 'long' ? 1.05 : 1.2) * g, cc = n.col || '#333';
          if (n.t === 'ee' && !n.lab) {
            out.push(txt(x - d, yl + k * 1.2 * g, autoLabel(n, n.p, sh, inf, lm), fs * .92, cc, ' font-weight="700" text-anchor="middle"'));
            out.push(txt(x + d, yl + k * 1.2 * g, autoLabel(n, n.p2, sh, inf, lm), fs * .92, cc, ' font-weight="700" text-anchor="middle"'));
          } else out.push(txt(x, yl + k * 1.2 * g, n.lab || autoLabel(n, n.p, sh, inf, lm), fs, cc, ' font-weight="700" text-anchor="middle"'));
          k++;
        });
        var yr = yl + (sh.labels !== 'none' ? Math.max(1, k) * 1.2 * g + .3 * g : 0);
        if (sh.rhythm && RHY[lst2[0].t]) out.push(txt(x, yr, RHY[lst2[0].t], .95 * g, '#555', ' font-style="italic" text-anchor="middle"'));
        if (sh.hand && pitched.length) {
          var hs = 2.2 * g, s0 = syl(pitched[0].p, inf);
          out.push('<g class="slk-hand">' + hand(s0.i, x, yr + (sh.rhythm ? .5 * g : -.6 * g), hs, pitched[0].col || cols[s0.i] || INK) + '</g>');
        }
      }
    });
    out.push('</svg>');
    return { svg: out.join(''), L: Lo };
  }
  function toolIcon(t) {
    var sh = { staff: '1', key: 'C', doPos: 0, rows: 1, cols: 1, bars: false, meter: '', labels: 'none', rhythm: false, hand: false, lineW: 1, dot: 1.15, chords: {}, notes: [{ id: 1, r: 0, c: 0, p: 0, p2: 0, t: t, col: '', acc: 0 }] };
    var Lo = layout(sh, { plain: true, W: 40, H: 40, m: 2, gMax: 7.5 }), row = Lo.rows[0];
    row.yb = t === 'ee' || t === 'q' || t === 'h' ? 31 : 20;
    return '<svg viewBox="0 0 40 40" width="28" height="28" aria-hidden="true" focusable="false">' + noteSVG(sh.notes[0], 20, row, Lo, sh, {}).replace(/#1b1f2a/g, 'currentColor') + '</svg>';
  }

  /* ================= közös segédek ================= */
  function nema() { return !!S.store.get('zene.nema', false); }
  function play(m, when, dur) { if (S.zene && S.zene.play && !nema()) try { S.zene.play('zongora', m, when || 0, dur || .6, .34); } catch (e) { /* */ } }
  var TIMERS = [], CLEAN = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); TIMERS.push(id); return id; }
  function stopTimers() { TIMERS.forEach(clearTimeout); TIMERS = []; }
  function cleanup() { stopTimers(); var c = CLEAN; CLEAN = []; c.forEach(function (f) { try { f(); } catch (e) { /* */ } }); }
  /* oldalváltáskor minden leáll; a saját oldalainkra lépve a „zene” útvonal maga takarít (a router hashchange-kezelője
   * előbb futhat, mint ez – különben az új oldal billentyűkezelőjét is levennénk) */
  if (window.addEventListener) window.addEventListener('hashchange', function () { if (!/^#\/zene\/(lapkeszito|tablajatek)/.test(location.hash)) cleanup(); });
  function download(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
  }
  /* ékezet nélküli fájlnév (egyes böngészők az ékezetes letöltési nevet „download”-ra cserélik) */
  function fileName(sh, ext) {
    var A = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ö': 'o', 'ő': 'o', 'ú': 'u', 'ü': 'u', 'ű': 'u' };
    var s = String(sh.title || 'szolmizacios-lap').toLowerCase().replace(/[áéíóöőúüű]/g, function (c) { return A[c]; }).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return (s || 'szolmizacios-lap') + '.' + ext;
  }
  /* saját párbeszédablak (a natív alert/confirm/prompt helyett; a napló .nl-dlg stílusát használja) */
  function dlg(o, cb) {
    var ov = document.createElement('div'), kind = o.input != null ? 'prompt' : o.alert ? 'alert' : 'confirm', back = document.activeElement;
    ov.className = 'nl-dlgov slk-dlgov';
    ov.innerHTML = '<div class="nl-dlg card' + (o.danger ? ' nl-dlgd' : '') + '" role="' + (o.danger ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="slk-dlgh" tabindex="-1">' +
      '<h2 id="slk-dlgh">' + esc(o.title || T('❓ Biztos vagy benne?')) + '</h2>' + (o.msg ? '<div class="nl-dlgm">' + esc(o.msg) + '</div>' : '') +
      (kind === 'prompt' ? '<label class="nl-f nl-dlgf"><span>' + esc(o.label || T('Név')) + '</span><input class="nl-dlgin" maxlength="80" autocomplete="off"></label>' : '') +
      '<div class="row nl-dlgb"><button type="button" class="btn nl-big ' + (o.danger ? 'nl-danger' : 'primary') + '" data-r="ok">' + esc(o.ok || (kind === 'alert' ? T('Rendben') : T('✔ Igen'))) + '</button>' +
      (kind === 'alert' ? '' : '<button type="button" class="btn nl-big" data-r="cancel">' + esc(T('Mégse')) + '</button>') + '</div></div>';
    var inp = ov.querySelector('input');
    if (inp) inp.value = o.input;
    function done(r) {
      document.removeEventListener('keydown', key, true);
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (back && back.focus && document.contains(back)) try { back.focus({ preventScroll: true }); } catch (e) { /* */ }
      if (cb) cb(r);
    }
    function key(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(kind === 'prompt' ? null : false); }
      else if (e.key === 'Enter' && e.target === inp) { e.preventDefault(); done(inp.value.trim() || null); }
    }
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-r]'); if (!b) return;
      if (b.getAttribute('data-r') === 'ok') done(kind === 'prompt' ? (inp.value.trim() || null) : true); else done(kind === 'prompt' ? null : false);
    });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(ov);
    setTimeout(function () { var f = inp || ov.querySelector(o.danger ? '[data-r=cancel]' : '[data-r=ok]'); if (f) { f.focus(); if (inp) inp.select(); } }, 0);
  }
  function muteBtn() { return '<button type="button" class="btn sm zn-mute" data-slk="mute" aria-pressed="' + (nema() ? 'true' : 'false') + '">' + (nema() ? T('🔇 Hang: némítva') : T('🔊 Hang: be')) + '</button>'; }
  function bindMute(root) {
    root.querySelectorAll('[data-slk="mute"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = !nema(); S.store.set('zene.nema', v);
        root.querySelectorAll('[data-slk="mute"]').forEach(function (x) { x.textContent = v ? T('🔇 Hang: némítva') : T('🔊 Hang: be'); x.setAttribute('aria-pressed', v ? 'true' : 'false'); });
      });
    });
  }
  function crumbs(cur) {
    return '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><a href="#/zene">' + T('Zene') + '</a><span>›</span><span>' + esc(cur) + '</span></nav>';
  }

  /* ================= sablonok, generálás ================= */
  /* rövid jelölés: „s” negyed, „s/m” nyolcadpár, „s:” fél, „s::” egész, „*s” pont, „z” negyedszünet, „d'” felső, „l,” alsó oktáv, „|” sortörés */
  var DEG = { d: 0, r: 1, m: 2, f: 3, s: 4, l: 5, t: 6 };
  function tokDeg(s) { var m = /^([drmfslt])('*)(,*)$/.exec(s); return m ? DEG[m[1]] + 7 * m[2].length - 7 * m[3].length : null; }
  function fromTokens(sh, str) {
    var inf = info(sh), r = 0, c = 0, notes = [], id = 0;
    str.trim().split(/\s+/).forEach(function (tk) {
      if (tk === '|') { r++; c = 0; return; }
      if (c >= sh.cols) { r++; c = 0; }
      if (r >= sh.rows) return;
      var n = { id: ++id, r: r, c: c, t: 'q', col: '', acc: 0, lab: '' }, base = tk;
      if (tk === 'z') { n.t = 'rq'; n.p = inf.L - 1; }
      else {
        if (base.charAt(0) === '*') { n.t = 'dot'; base = base.slice(1); }
        if (/::$/.test(base)) { n.t = 'w'; base = base.slice(0, -2); } else if (/:$/.test(base)) { n.t = 'h'; base = base.slice(0, -1); }
        var pr = base.split('/');
        n.p = inf.doPos + tokDeg(pr[0]);
        if (pr.length > 1) { n.t = 'ee'; n.p2 = inf.doPos + tokDeg(pr[1]); }
      }
      notes.push(n); c++;
    });
    sh.notes = notes;
    return sh;
  }
  function songSheet(id, title) {
    var song = S.zene && (S.zene.songs || []).filter(function (x) { return x.id === id; })[0];
    var sh = blank('5g'); sh.key = 'C'; sh.title = title; sh.labels = 'short'; sh.rhythm = true; sh.rows = 4; sh.cols = id === 'boci' ? 4 : 7; sh.meter = id === 'boci' ? '2/4' : '4/4';
    if (!song) return sh;
    var inf = info(sh), notes = [], nid = 0;
    var pos = function (m) { var pc = m % 12, li = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][pc]; return (Math.floor(m / 12) - 1) * 7 + li - inf.ref; };
    song.phrases.slice(0, 4).forEach(function (ph, r) {
      var c = 0;
      for (var i = 0; i < ph.length; i++) {
        var a = ph[i], b = ph[i + 1];
        if (a[1] === 0.5 && b && b[1] === 0.5) { notes.push({ id: ++nid, r: r, c: c++, t: 'ee', p: pos(a[0]), p2: pos(b[0]), col: '', acc: 0 }); i++; }
        else notes.push({ id: ++nid, r: r, c: c++, t: a[1] >= 4 ? 'w' : a[1] >= 2 ? 'h' : 'q', p: pos(a[0]), col: '', acc: 0 });
      }
    });
    sh.notes = notes;
    return sh;
  }
  var TEMPLATES = [
    ['ures3', '📄 Üres 3 vonalas lap', function () { var s = blank('3'); s.title = T('Szolmizációs gyakorló'); return s; }],
    ['ures5', '📄 Üres 5 vonalas lap (G-kulcs)', function () { var s = blank('5g'); s.title = T('Kottaírás'); s.meter = '4/4'; return s; }],
    ['szomi', '🎵 Szó–mi gyakorló', function () { var s = blank('3'); s.title = T('Szó–mi gyakorló'); s.sub = T('Énekeld, mutasd kézjellel!'); s.rows = 3; s.cols = 8; s.rhythm = true; return fromTokens(s, 's s m z s/s m s m | s m s/s m s s m z | s/m s/m s m s s m z'); }],
    ['szomila', '🎵 Szó–mi–lá gyakorló', function () { var s = blank('3'); s.title = T('Szó–mi–lá gyakorló'); s.rows = 3; s.cols = 8; s.rhythm = true; return fromTokens(s, 's m l s s m z z | s/s l/l s m s l s z | l/l s/s m m s/m s m z'); }],
    ['penta', '🎵 Pentaton (dó ré mi szó lá)', function () { var s = blank('3'); s.title = T('Pentaton gyakorló'); s.sub = T('dó – ré – mi – szó – lá'); s.rows = 3; s.cols = 8; return fromTokens(s, 'd r m z m s l s | l s m r d r m z | s/l s m r m r d z'); }],
    ['dur', '🎼 Dúr skála (5 vonal)', function () { var s = blank('5g'); s.title = T('Dúr skála'); s.meter = '4/4'; s.rows = 2; s.cols = 8; s.labels = 'long'; return fromTokens(s, "d r m f s l t d' | d' t l s f m r d"); }],
    ['pontok', '● Szolmizációs pontsor (3 vonal)', function () { var s = blank('3'); s.title = T('Olvasd és énekeld!'); s.meter = ''; s.bars = false; s.rows = 3; s.cols = 10; return fromTokens(s, '*s *m *s *m *l *s *m *s *m *m | *d *r *m *r *d *m *s *l *s *m | *l *s *m *r *d *r *m *s *m *d'); }],
    ['boci', '🐮 Boci, boci tarka (közkincs gyermekdal)', function () { return songSheet('boci', T('Boci, boci tarka')); }],
    ['csillag', '⭐ Ah, vous dirai-je, maman (közkincs)', function () { return songSheet('csillag', T('Ah, vous dirai-je, maman')); }]
  ];
  var SETS = [['sm', 'szó–mi', [4, 2]], ['sml', 'szó–mi–lá', [2, 4, 5]], ['drm', 'dó–ré–mi', [0, 1, 2]], ['penta', 'pentaton: dó ré mi szó lá', [0, 1, 2, 4, 5]], ['dfs', 'dó–ré–mi–fá–szó', [0, 1, 2, 3, 4]], ['dur', 'dúr skála (dó–dó’)', [0, 1, 2, 3, 4, 5, 6, 7]]];
  var RHYS = [['ta', 'csak tá'], ['tati', 'tá és ti-ti'], ['mix', 'tá, ti-ti, tá-á, szün'], ['dot', 'csak pontok (ritmus nélkül)']];
  function setById(id) { return (SETS.filter(function (s) { return s[0] === id; })[0] || SETS[1])[2]; }
  /* véletlen dallam: lépésekben mozog a hangkészleten belül, a legmélyebb hangon (vagy dón) ér véget */
  function melody(set, n) {
    var s = set.slice().sort(function (a, b) { return a - b; }), i = s.indexOf(4) >= 0 ? s.indexOf(4) : ri(0, s.length - 1), out = [];
    for (var k = 0; k < n; k++) {
      out.push(s[i]);
      var w = s.map(function (x, j) { var d = Math.abs(j - i); return d === 0 ? 0.7 : d === 1 ? 3 : d === 2 ? 1.4 : 0.4; }), tot = w.reduce(function (a, b) { return a + b; }, 0), rr = Math.random() * tot;
      for (var j = 0; j < s.length; j++) { rr -= w[j]; if (rr <= 0) { i = j; break; } }
    }
    if (out.length > 1) out[out.length - 1] = s.indexOf(0) >= 0 ? 0 : s[0];
    return out;
  }
  function generate(sh, setId, bars, rhy) {
    var inf = info(sh), set = setById(setId), barLen = sh.meter ? +sh.meter.split('/')[0] * 4 / +sh.meter.split('/')[1] : 4, events = [];
    for (var b = 0; b < bars; b++) {
      var left = barLen, ev = [];
      while (left > 0) {
        var opts = rhy === 'ta' || rhy === 'dot' ? ['q'] : rhy === 'tati' ? ['q', 'q', 'ee'] : ['q', 'q', 'ee', 'ee', 'h', 'rq'];
        if (left < 2) opts = opts.filter(function (x) { return x !== 'h'; });
        if (b === 0 && !ev.length) opts = opts.filter(function (x) { return x !== 'rq'; });
        var t = b === bars - 1 && left === 2 && rhy === 'mix' ? 'h' : pick(opts);
        ev.push(t); left -= DUR[t];
      }
      events.push(ev);
    }
    var pitched = 0; events.forEach(function (ev) { ev.forEach(function (t) { pitched += t === 'ee' ? 2 : t === 'rq' ? 0 : 1; }); });
    var mel = melody(set, pitched), mi = 0, notes = [], id = 0, r = 0, c = 0;
    events.forEach(function (ev) {
      if (c + ev.length > sh.cols && c > 0) { r++; c = 0; }
      ev.forEach(function (t) {
        if (r >= 8) return;
        var n = { id: ++id, r: r, c: c++, t: rhy === 'dot' ? 'dot' : t, col: '', acc: 0, lab: '' };
        if (t === 'rq') n.p = inf.L - 1;
        else { n.p = inf.doPos + mel[mi++]; if (t === 'ee') n.p2 = inf.doPos + mel[mi++]; }
        n.p = clamp(n.p, inf.lo, inf.hi); if (n.p2 != null) n.p2 = clamp(n.p2, inf.lo, inf.hi);
        notes.push(n);
      });
    });
    sh.rows = Math.max(sh.rows, Math.min(8, r + 1));
    sh.notes = notes.filter(function (n) { return n.r < sh.rows && n.c < sh.cols; });
    sh.chords = {};
    return sh;
  }

  /* ================= 🎼 lapkészítő ================= */
  function pageLap(main) {
    var sh = normSheet(S.store.get('zene.lap.aktualis', null) || TEMPLATES[2][2]());
    var sel = {}, undo = [], redo = [], tool = 'q', chordMode = false, curCol = '', drag = null, playing = false, hl = null, lastGeo = null, preEdit = null;
    var tempo = clamp(S.store.get('zene.lap.tempo', 96), 50, 180);
    var gen = S.store.get('zene.lap.gen', { set: 'sml', bars: 4, rhy: 'tati' }) || {};

    main.innerHTML = crumbs(T('Szolmizációs lapkészítő')) +
      '<div class="zn-head"><h1>🎼 ' + T('Szolmizációs lapkészítő') + '</h1>' + muteBtn() + '</div>' +
      '<p class="lead slk-lead">' + T('Kattints a vonalra vagy a vonalközbe: oda kerül a hang. Húzással áthelyezheted, kijelölve színezheted, és PNG-, SVG- vagy PDF-fájlként letöltheted.') + '</p>' +
      '<div class="slk">' +
      '<div class="slk-main">' +
      '<div class="slk-bar card" role="toolbar" aria-label="' + esc(T('Hangjegyek és műveletek')) + '"><div class="slk-tools" data-s="tools">' + TOOLS.map(function (t) {
        return '<button type="button" class="btn slk-tool" data-tool="' + t[0] + '" title="' + esc(T(t[1])) + '" aria-label="' + esc(T(t[1])) + '">' + toolIcon(t[0]) + '<span>' + esc(T(t[1]).replace(/ \(.*\)$/, '')) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="slk-acts"><button type="button" class="btn" data-a="chord" aria-pressed="false" title="' + esc(T('Akkord mód: a hang a már ott lévő fölé / alá kerül (Shift+kattintás is)')) + '">🎹 ' + T('Akkord mód') + '</button>' +
      '<button type="button" class="btn" data-a="undo" title="Ctrl+Z">↶ ' + T('Vissza') + '</button><button type="button" class="btn" data-a="redo" title="Ctrl+Y">↷ ' + T('Újra') + '</button>' +
      '<button type="button" class="btn" data-a="del" title="Delete">🗑 ' + T('Törlés') + '</button>' +
      '<button type="button" class="btn primary" data-a="play">▶ ' + T('Lejátszás') + '</button>' +
      '<label class="slk-tempo">' + T('Tempó') + ' <input type="range" min="50" max="180" step="2" data-a="tempo" value="' + tempo + '"> <b data-s="bpm">' + tempo + '</b></label></div>' +
      '<div class="slk-colors" role="group" aria-label="' + esc(T('Színek')) + '">' + PALETTE.map(function (p) {
        return '<button type="button" class="slk-sw" data-col="' + p[0] + '" style="background:' + p[0] + '" title="' + esc(T(p[1])) + '" aria-label="' + esc(T(p[1])) + '"></button>';
      }).join('') + '<label class="slk-cust" title="' + esc(T('Egyéni szín')) + '">🎨 <input type="color" data-a="custom" value="#0f766e" aria-label="' + esc(T('Egyéni szín')) + '"></label>' +
      '<button type="button" class="btn sm" data-a="solcol">🌈 ' + T('Színezés szolmizáció szerint') + '</button><button type="button" class="btn sm" data-a="mono">⬛ ' + T('Egyszínű') + '</button></div></div>' +
      '<div class="slk-paper" data-s="paper"></div>' +
      '<div class="slk-selp card" data-s="selp"></div>' +
      '<p class="slk-st" data-s="st" role="status" aria-live="polite"></p>' +
      '<div class="slk-exp card"><h2>⬇ ' + T('Letöltés és mentés') + '</h2><div class="slk-row">' +
      '<button type="button" class="btn primary" data-a="png">🖼 ' + T('PNG letöltése') + '</button><select data-a="scale" aria-label="' + esc(T('PNG felbontás')) + '"><option value="2">2×</option><option value="3">3×</option></select>' +
      '<button type="button" class="btn" data-a="svg">✒ ' + T('SVG letöltése') + '</button>' +
      '<button type="button" class="btn" data-a="print">🖨 ' + T('PDF / nyomtatás') + '</button>' +
      '<button type="button" class="btn" data-a="json">💾 ' + T('Munkalap mentése (fájl)') + '</button>' +
      '<button type="button" class="btn" data-a="open">📂 ' + T('Megnyitás fájlból') + '</button><input type="file" accept=".json,application/json" data-a="file" hidden>' +
      '</div><div class="slk-row"><a class="btn" href="#/zene/tablajatek?forras=lap">🧑‍🏫 ' + T('Táblajáték ezzel a lappal') + '</a><a class="btn" href="#/zene/tablajatek?forras=gen">🎲 ' + T('Táblajáték generált sorral') + '</a></div></div>' +
      '</div>' +
      '<aside class="slk-side" data-s="side"></aside>' +
      '</div>' +
      '<p class="zn-foot"><a class="btn" href="#/zene">← ' + T('Vissza a Zene eszköztárhoz') + '</a></p>';
    bindMute(main);
    var root = main.querySelector('.slk'), paper = root.querySelector('[data-s="paper"]'), side = root.querySelector('[data-s="side"]'), selp = root.querySelector('[data-s="selp"]'), st = root.querySelector('[data-s="st"]');

    function status(m) { st.textContent = m || ''; }
    function save() { S.store.set('zene.lap.aktualis', sh); }
    function snap() { undo.push(JSON.stringify(sh)); if (undo.length > 120) undo.shift(); redo = []; }
    function commit() { save(); draw(); }
    function selIds() { return Object.keys(sel).map(Number).filter(function (id) { return sh.notes.some(function (n) { return n.id === id; }); }); }
    function selNotes() { return sh.notes.filter(function (n) { return sel[n.id]; }); }
    function nid() { return sh.notes.reduce(function (a, n) { return Math.max(a, n.id); }, 0) + 1; }

    function drawSvg() {
      var r = render(sh, { guides: true, sel: sel, hl: hl, cls: 'slk-svg', label: T('Kotta: {x}', { x: sh.title || '' }) });
      paper.innerHTML = r.svg; lastGeo = r.L;
      var svg = paper.querySelector('svg'); svg.removeAttribute('width'); svg.removeAttribute('height');
    }
    function drawSel() {
      var ns = selNotes(), one = ns.length === 1 ? ns[0] : null;
      if (!ns.length) {
        selp.innerHTML = '<p class="slk-hint">💡 ' + T('Kattints a vonalra vagy a vonalközbe: a hang a legközelebbi helyre pattan. Shift+kattintás vagy 🎹 Akkord mód: hang egymás fölé. Billentyűk: d r m f s l t (gyors beírás), nyilak (mozgatás), Delete, Ctrl+Z / Ctrl+Y.') + '</p>';
        return;
      }
      var ck = one ? one.r + ':' + one.c : '';
      selp.innerHTML = '<div class="slk-row"><b>' + T('Kijelölve: {n} hang', { n: ns.length }) + '</b>' +
        '<span class="slk-grp"><button type="button" class="btn sm" data-a="acc" data-v="1" title="' + esc(T('Felemelés (pl. fi, szi)')) + '">♯</button><button type="button" class="btn sm" data-a="acc" data-v="-1" title="' + esc(T('Leszállítás (pl. ta)')) + '">♭</button><button type="button" class="btn sm" data-a="acc" data-v="0" title="' + esc(T('Módosítás nélkül')) + '">♮</button></span>' +
        '<button type="button" class="btn sm" data-a="del">🗑 ' + T('Törlés') + '</button><button type="button" class="btn sm" data-a="desel">✕ ' + T('Kijelölés vége') + '</button></div>' +
        (one && !isRest(one.t) ? '<div class="slk-row"><label class="slk-f">' + T('Felirat (üres = automatikus)') + ' <input type="text" maxlength="12" data-a="lab" value="' + esc(one.lab || '') + '" placeholder="' + esc(autoLabel(one, one.p, sh, info(sh)) || '–') + '"></label>' +
          '<label class="slk-f">' + T('Akkordjel a hang fölé') + ' <input type="text" maxlength="12" data-a="chordtxt" value="' + esc(sh.chords[ck] || '') + '" placeholder="C, G7, Am, I, IV, V"></label></div>' +
          '<div class="slk-row slk-chips">' + ['C', 'F', 'G', 'G7', 'Am', 'Dm', 'Em', 'I', 'IV', 'V', 'V7'].map(function (x) { return '<button type="button" class="chip" data-a="chord1" data-v="' + x + '">' + x + '</button>'; }).join('') + '<button type="button" class="chip" data-a="chord1" data-v="">✕</button></div>' : '');
    }
    function draw() { drawSvg(); drawSel(); syncBar(); }
    function syncBar() {
      root.querySelectorAll('[data-tool]').forEach(function (b) { var on = b.getAttribute('data-tool') === tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var cb = root.querySelector('[data-a="chord"]'); cb.classList.toggle('on', chordMode); cb.setAttribute('aria-pressed', chordMode ? 'true' : 'false');
      root.querySelectorAll('[data-col]').forEach(function (b) { var on = b.getAttribute('data-col') === curCol; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      root.querySelector('[data-a="undo"]').disabled = !undo.length; root.querySelector('[data-a="redo"]').disabled = !redo.length;
      root.querySelector('[data-a="play"]').innerHTML = playing ? '■ ' + T('Leállítás') : '▶ ' + T('Lejátszás');
    }
    function opt(v, l, cur) { return '<option value="' + esc(String(v)) + '"' + (String(v) === String(cur) ? ' selected' : '') + '>' + esc(l) + '</option>'; }
    function chk(k, l) { return '<label class="slk-chk"><input type="checkbox" data-k="' + k + '"' + (sh[k] ? ' checked' : '') + '> ' + esc(l) + '</label>'; }
    function drawSide() {
      var inf = info(sh), i, doOpts = '';
      if (!inf.clef) for (i = -1; i <= Math.min(5, 2 * (inf.L - 1) + 1); i++) doOpts += opt(i, posName(i, inf.L), inf.doPos);
      var saved = S.store.get('zene.lapok', []) || [];
      var sc = solCols();
      side.innerHTML =
        '<details class="card slk-sec" open><summary>📄 ' + T('Lap') + '</summary>' +
        '<label class="slk-f">' + T('Cím') + ' <input type="text" maxlength="120" data-k="title" value="' + esc(sh.title) + '"></label>' +
        '<label class="slk-f">' + T('Alcím') + ' <input type="text" maxlength="160" data-k="sub" value="' + esc(sh.sub) + '" placeholder="' + esc(T('pl. Szó–mi gyakorló')) + '"></label>' +
        chk('nameLine', T('„Név: … Dátum: …” sor')) +
        '<label class="slk-f">' + T('Lapméret') + ' <select data-k="paper">' + opt('p', T('A4 álló'), sh.paper) + opt('l', T('A4 fekvő'), sh.paper) + '</select></label>' +
        '<div class="slk-2"><label class="slk-f">' + T('Sorok') + ' <select data-k="rows">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (x) { return opt(x, x, sh.rows); }).join('') + '</select></label>' +
        '<label class="slk-f">' + T('Hely soronként') + ' <select data-k="cols">' + [4, 6, 8, 10, 12, 14, 16, 20, 24].map(function (x) { return opt(x, x, sh.cols); }).join('') + '</select></label></div>' +
        '<label class="slk-f">' + T('Vonalvastagság') + ' <input type="range" min="1" max="4" step="0.5" data-k="lineW" value="' + sh.lineW + '"></label>' +
        '<label class="slk-f">' + T('Pontméret') + ' <input type="range" min="0.6" max="1.6" step="0.1" data-k="dot" value="' + sh.dot + '"></label></details>' +
        '<details class="card slk-sec" open><summary>🎼 ' + T('Vonalrendszer') + '</summary>' +
        '<label class="slk-f">' + T('Vonalak') + ' <select data-k="staff">' + opt('3', T('3 vonal (szolmizáció)'), sh.staff) + opt('5g', T('5 vonal, G-kulcs'), sh.staff) + opt('5f', T('5 vonal, F-kulcs'), sh.staff) + opt('2', T('2 vonal'), sh.staff) + opt('1', T('1 vonal (ritmus)'), sh.staff) + '</select></label>' +
        (inf.clef ? '' : '<label class="slk-f">' + T('A „dó” helye') + ' <select data-k="doPos">' + doOpts + '</select></label>') +
        '<label class="slk-f">' + T('dó =') + ' <select data-k="key">' + KEY_ORDER.map(function (k) { return opt(k, k + (k === 'C' ? '' : ' (' + Object.keys(KEYS[k][2]).length + (KEYS[k][1] < 0 || k === 'F' ? '♭' : '♯') + ')'), sh.key); }).join('') + '</select></label>' +
        '<label class="slk-f">' + T('Ütemmutató') + ' <select data-k="meter">' + opt('2/4', '2/4', sh.meter) + opt('3/4', '3/4', sh.meter) + opt('4/4', '4/4', sh.meter) + opt('', T('nincs'), sh.meter) + '</select></label>' +
        chk('bars', T('Ütemvonalak')) + '</details>' +
        '<details class="card slk-sec" open><summary>🔤 ' + T('Feliratok') + '</summary>' +
        '<label class="slk-f">' + T('A hang alatt') + ' <select data-k="labels">' + opt('short', T('szótag röviden (d r m …)'), sh.labels) + opt('long', T('szótag hosszan (dó ré mi …)'), sh.labels) + opt('letter', T('betűnév (c d e …)'), sh.labels) + opt('none', T('semmi'), sh.labels) + '</select></label>' +
        chk('rhythm', T('Ritmusnevek (tá, ti-ti, tá-á, szün)')) + chk('hand', T('Kézjel-ikon')) + '</details>' +
        '<details class="card slk-sec"><summary>🌈 ' + T('Szolmizációs színek') + '</summary><div class="slk-soltab">' + SYL.map(function (s, k) {
          return '<label><span>' + s + '</span><input type="color" data-solc="' + k + '" value="' + sc[k] + '" aria-label="' + esc(T('{x} színe', { x: s })) + '"></label>';
        }).join('') + '</div><button type="button" class="btn sm" data-a="solreset">↺ ' + T('Alapszínek') + '</button></details>' +
        '<details class="card slk-sec" open><summary>📚 ' + T('Sablonok és generálás') + '</summary>' +
        '<label class="slk-f">' + T('Sablon') + ' <select data-a="tpl">' + TEMPLATES.map(function (t) { return opt(t[0], T(t[1]), ''); }).join('') + '</select></label>' +
        '<button type="button" class="btn" data-a="tplgo">📥 ' + T('Sablon betöltése') + '</button>' +
        '<hr><b class="slk-sub">🎲 ' + T('Véletlen gyakorló sor') + '</b>' +
        '<label class="slk-f">' + T('Hangkészlet') + ' <select data-g="set">' + SETS.map(function (s) { return opt(s[0], T(s[1]), gen.set); }).join('') + '</select></label>' +
        '<div class="slk-2"><label class="slk-f">' + T('Ütemek') + ' <select data-g="bars">' + [2, 4, 6, 8, 12, 16].map(function (x) { return opt(x, x, gen.bars); }).join('') + '</select></label>' +
        '<label class="slk-f">' + T('Ritmus') + ' <select data-g="rhy">' + RHYS.map(function (s) { return opt(s[0], T(s[1]), gen.rhy); }).join('') + '</select></label></div>' +
        '<button type="button" class="btn primary" data-a="gen">🎲 ' + T('Generálás') + '</button></details>' +
        '<details class="card slk-sec" open><summary>💾 ' + T('Saját lapjaim') + '</summary>' +
        '<div class="slk-row"><button type="button" class="btn" data-a="lsave">💾 ' + T('Mentés') + '</button><button type="button" class="btn" data-a="lsavenew">➕ ' + T('Mentés újként') + '</button><button type="button" class="btn" data-a="new">📄 ' + T('Új lap') + '</button></div>' +
        (saved.length ? '<ul class="slk-list">' + saved.map(function (x) {
          return '<li' + (x.id === sh.sid ? ' class="cur"' : '') + '><span><b>' + esc(x.name) + '</b><small>' + esc(new Date(x.t).toLocaleDateString(S.lang === 'hu' ? 'hu-HU' : 'en-GB')) + '</small></span>' +
            '<button type="button" class="btn sm" data-lo="' + esc(x.id) + '">📂 ' + T('Megnyitás') + '</button><button type="button" class="btn sm" data-lc="' + esc(x.id) + '" title="' + esc(T('Másolat')) + '" aria-label="' + esc(T('Másolat: {x}', { x: x.name })) + '">⧉</button>' +
            '<button type="button" class="btn sm nl-danger" data-ld="' + esc(x.id) + '" title="' + esc(T('Törlés')) + '" aria-label="' + esc(T('Törlés: {x}', { x: x.name })) + '">🗑</button></li>';
        }).join('') + '</ul>' : '<p class="muted">' + T('Még nincs mentett lapod.') + '</p>') + '</details>';
    }
    function full() { drawSide(); draw(); }

    /* ---- beállítások ---- */
    var NUMK = { rows: 1, cols: 1, doPos: 1, lineW: 1, dot: 1 };
    function setKey(k, v) {
      var old = info(sh);
      if (NUMK[k]) v = +v;
      if (k === 'staff') {
        var deg = sh.notes.map(function (n) { return [n.p - old.doPos, n.p2 != null ? n.p2 - old.doPos : null]; });
        sh.staff = v; if (!STAFF[v].ref && (sh.doPos < -1 || sh.doPos > 2 * (STAFF[v].L - 1) + 1)) sh.doPos = 0;
        var nw = info(sh);
        sh.notes.forEach(function (n, i) { n.p = clamp(deg[i][0] + nw.doPos, nw.lo, nw.hi); if (n.p2 != null) n.p2 = clamp(deg[i][1] + nw.doPos, nw.lo, nw.hi); if (isRest(n.t)) n.p = nw.L - 1; });
      } else sh[k] = v;
      if (k === 'rows' || k === 'cols') {
        var before = sh.notes.length;
        sh.notes = sh.notes.filter(function (n) { return n.r < sh.rows && n.c < sh.cols; });
        if (sh.notes.length < before) status(T('{n} hang kikerült a lapról (↶ Vissza: visszahozható).', { n: before - sh.notes.length }));
      }
    }
    side.addEventListener('focusin', function (e) { if (e.target.matches('input[type=text]')) preEdit = JSON.stringify(sh); });
    side.addEventListener('input', function (e) {
      var k = e.target.getAttribute('data-k');
      if (k && (e.target.type === 'text' || e.target.type === 'range')) {
        if (e.target.type === 'range' && preEdit == null) preEdit = JSON.stringify(sh);
        setKey(k, e.target.value); save(); drawSvg();
      }
    });
    side.addEventListener('change', function (e) {
      var t = e.target, k = t.getAttribute('data-k');
      if (k) {
        if (t.type === 'text' || t.type === 'range') { if (preEdit != null && preEdit !== JSON.stringify(sh)) { undo.push(preEdit); redo = []; } preEdit = null; syncBar(); return; }
        snap(); setKey(k, t.type === 'checkbox' ? t.checked : t.value); save(); full(); return;
      }
      if (t.hasAttribute('data-solc')) { var sc = solCols(); sc[+t.getAttribute('data-solc')] = t.value; S.store.set('zene.lap.szinek', sc); drawSvg(); return; }
      if (t.hasAttribute('data-g')) { gen[t.getAttribute('data-g')] = t.getAttribute('data-g') === 'bars' ? +t.value : t.value; S.store.set('zene.lap.gen', gen); }
    });
    side.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a'), list = S.store.get('zene.lapok', []) || [], id;
      if (a === 'tplgo') {
        var tp = TEMPLATES.filter(function (t) { return t[0] === side.querySelector('[data-a="tpl"]').value; })[0];
        var go = function () { snap(); var ns = normSheet(tp[2]()); sh = ns; sel = {}; save(); full(); status(T('Sablon betöltve: {x}', { x: T(tp[1]) })); };
        if (sh.notes.length) dlg({ title: T('📥 Sablon betöltése'), msg: T('A sablon a mostani lap helyére kerül. (↶ Vissza gombbal visszahozható.)'), ok: T('📥 Betöltés') }, function (r) { if (r) go(); });
        else go();
      } else if (a === 'gen') {
        snap(); generate(sh, gen.set, gen.bars || 4, gen.rhy || 'tati'); sel = {}; save(); full();
        status(T('🎲 Új gyakorló sor: {n} hang.', { n: sh.notes.length }));
      } else if (a === 'solreset') { S.store.set('zene.lap.szinek', SOLCOL.slice()); full(); }
      else if (a === 'new') {
        dlg({ title: T('📄 Új lap'), msg: T('Üres lapot kezdesz? A mostani lap a ↶ Vissza gombbal visszahozható.'), ok: T('📄 Új lap') }, function (r) {
          if (!r) return; snap(); var ns = blank(sh.staff); ns.title = sh.title; sh = normSheet(ns); sel = {}; save(); full();
        });
      } else if (a === 'lsave' || a === 'lsavenew') {
        var ex = a === 'lsave' && sh.sid && list.filter(function (x) { return x.id === sh.sid; })[0];
        if (ex) { ex.sh = JSON.parse(JSON.stringify(sh)); ex.t = Date.now(); ex.name = sh.title || ex.name; S.store.set('zene.lapok', list); drawSide(); status(T('💾 Mentve: {x}', { x: ex.name })); return; }
        dlg({ title: T('💾 Mentés a saját lapjaim közé'), label: T('A lap neve'), input: sh.title || T('Szolmizációs lap'), ok: T('💾 Mentés') }, function (name) {
          if (!name) return;
          sh.sid = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          list.unshift({ id: sh.sid, name: name.slice(0, 80), t: Date.now(), sh: JSON.parse(JSON.stringify(sh)) });
          S.store.set('zene.lapok', list.slice(0, 200)); save(); drawSide(); status(T('💾 Mentve: {x}', { x: name }));
        });
      } else if ((id = b.getAttribute('data-lo'))) {
        var it = list.filter(function (x) { return x.id === id; })[0]; if (!it) return;
        snap(); sh = normSheet(Object.assign({}, it.sh, { sid: it.id })); sel = {}; save(); full(); status(T('📂 Megnyitva: {x}', { x: it.name }));
      } else if ((id = b.getAttribute('data-lc'))) {
        var it2 = list.filter(function (x) { return x.id === id; })[0]; if (!it2) return;
        var cp = { id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: T('{x} (másolat)', { x: it2.name }).slice(0, 80), t: Date.now(), sh: JSON.parse(JSON.stringify(it2.sh)) };
        cp.sh.sid = cp.id; list.splice(list.indexOf(it2) + 1, 0, cp); S.store.set('zene.lapok', list); drawSide(); status(T('⧉ Másolat készült: {x}', { x: cp.name }));
      } else if ((id = b.getAttribute('data-ld'))) {
        var it3 = list.filter(function (x) { return x.id === id; })[0]; if (!it3) return;
        dlg({ title: T('🗑 Lap törlése'), msg: T('Biztosan törlöd ezt a lapot: „{x}”? Ez nem vonható vissza.', { x: it3.name }), ok: T('🗑 Törlés'), danger: true }, function (r) {
          if (!r) return; S.store.set('zene.lapok', list.filter(function (x) { return x.id !== id; })); if (sh.sid === id) { delete sh.sid; save(); } drawSide(); status(T('🗑 Törölve: {x}', { x: it3.name }));
        });
      }
    });

    /* ---- eszköztár ---- */
    function applySel(fn) { var ns = selNotes(); if (!ns.length) return false; snap(); ns.forEach(fn); commit(); return true; }
    function delSel() {
      if (!selIds().length) { status(T('Előbb jelölj ki egy hangot (kattints rá).')); return; }
      snap(); sh.notes = sh.notes.filter(function (n) { return !sel[n.id]; }); sel = {}; commit();
    }
    function doUndo() { if (!undo.length) return; redo.push(JSON.stringify(sh)); sh = normSheet(JSON.parse(undo.pop())); sel = {}; save(); full(); }
    function doRedo() { if (!redo.length) return; undo.push(JSON.stringify(sh)); sh = normSheet(JSON.parse(redo.pop())); sel = {}; save(); full(); }
    function setColor(c) {
      curCol = c;
      if (!applySel(function (n) { n.col = c; })) { syncBar(); status(c ? T('Az új hangok színe: kiválasztva. (Kijelölt hangot is színezhetsz.)') : ''); }
    }
    root.querySelector('.slk-bar').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var t = b.getAttribute('data-tool'), a = b.getAttribute('data-a');
      if (t) {
        tool = t;
        var ns = selNotes();
        if (ns.length) { snap(); ns.forEach(function (n) { var was = n.t; n.t = t; if (t === 'ee' && n.p2 == null) n.p2 = n.p; if (isRest(t)) n.p = info(sh).L - 1; if (t !== 'ee') delete n.p2; if (isRest(was) && !isRest(t)) n.p = info(sh).L - 1; }); commit(); }
        else syncBar();
        return;
      }
      if (b.hasAttribute('data-col')) { setColor(b.getAttribute('data-col')); return; }
      if (a === 'chord') { chordMode = !chordMode; syncBar(); }
      else if (a === 'undo') doUndo();
      else if (a === 'redo') doRedo();
      else if (a === 'del') delSel();
      else if (a === 'play') { if (playing) stopPlay(); else startPlay(); }
      else if (a === 'solcol' || a === 'mono') {
        var inf = info(sh), sc = solCols(), targets = selNotes().length ? selNotes() : sh.notes;
        if (!targets.length) { status(T('Még nincs hang a lapon.')); return; }
        snap(); targets.forEach(function (n) { n.col = a === 'mono' || isRest(n.t) ? '' : sc[syl(n.p, inf).i]; }); commit();
        status(a === 'mono' ? T('⬛ Egyszínű: a színek visszaálltak.') : T('🌈 Kiszínezve a szolmizáció szerint.'));
      }
    });
    root.querySelector('.slk-bar').addEventListener('input', function (e) {
      if (e.target.getAttribute('data-a') === 'tempo') { tempo = +e.target.value; S.store.set('zene.lap.tempo', tempo); root.querySelector('[data-s="bpm"]').textContent = tempo; }
    });
    root.querySelector('.slk-bar').addEventListener('change', function (e) { if (e.target.getAttribute('data-a') === 'custom') setColor(e.target.value); });

    /* ---- kijelölés-panel ---- */
    selp.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'acc') { var v = +b.getAttribute('data-v'); applySel(function (n) { n.acc = v; }); }
      else if (a === 'del') delSel();
      else if (a === 'desel') { sel = {}; draw(); }
      else if (a === 'chord1') { var one = selNotes()[0]; if (!one) return; snap(); var k = one.r + ':' + one.c, v2 = b.getAttribute('data-v'); if (v2) sh.chords[k] = v2; else delete sh.chords[k]; commit(); }
    });
    selp.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT') preEdit = JSON.stringify(sh); });
    selp.addEventListener('input', function (e) {
      var a = e.target.getAttribute('data-a'), one = selNotes()[0]; if (!one) return;
      if (a === 'lab') one.lab = e.target.value.slice(0, 12);
      else if (a === 'chordtxt') { var k = one.r + ':' + one.c, v = e.target.value.trim().slice(0, 12); if (v) sh.chords[k] = v; else delete sh.chords[k]; }
      save(); drawSvg();
    });
    selp.addEventListener('change', function () { if (preEdit != null && preEdit !== JSON.stringify(sh)) { undo.push(preEdit); redo = []; } preEdit = null; syncBar(); });

    /* ---- letöltés ---- */
    var exp = root.querySelector('.slk-exp'), fileIn = exp.querySelector('[data-a="file"]');
    exp.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'png') {
        var sc = +exp.querySelector('[data-a="scale"]').value || 2;
        b.disabled = true;
        toPNG(sh, sc, function (blob) { b.disabled = false; if (!blob) { status(T('A PNG-kép nem készült el ebben a böngészőben – próbáld az SVG-t vagy a nyomtatást.')); return; } download(fileName(sh, 'png'), blob); status(T('🖼 PNG letöltve ({s}×).', { s: sc })); });
      } else if (a === 'svg') { download(fileName(sh, 'svg'), new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + render(sh, {}).svg], { type: 'image/svg+xml' })); status(T('✒ SVG letöltve.')); }
      else if (a === 'print') printView(sh);
      else if (a === 'json') { var d = JSON.parse(JSON.stringify(sh)); delete d.sid; download(fileName(sh, 'json'), new Blob([JSON.stringify({ app: 'MiTudi', kind: 'szolmizacios-lap', v: 1, sheet: d }, null, 1)], { type: 'application/json' })); status(T('💾 Munkalap mentve fájlba.')); }
      else if (a === 'open') fileIn.click();
    });
    fileIn.addEventListener('change', function () {
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var d = null; try { d = JSON.parse(String(rd.result)); } catch (e) { d = null; }
        var src = d && (d.sheet || (d.notes ? d : null));
        if (!src || !Array.isArray(src.notes)) { dlg({ alert: true, title: T('⚠️ Nem sikerült megnyitni'), msg: T('Ez a fájl nem a Szolmizációs lapkészítő munkalapja.') }); return; }
        snap(); sh = normSheet(src); sel = {}; save(); full(); status(T('📂 Megnyitva: {x}', { x: f.name }));
      };
      rd.readAsText(f); fileIn.value = '';
    });

    /* ---- lejátszás ---- */
    function startPlay() {
      var inf = info(sh), spb = 60 / tempo, t = 0, steps = [];
      for (var r = 0; r < sh.rows; r++) for (var c = 0; c < sh.cols; c++) {
        var lst = sh.notes.filter(function (n) { return n.r === r && n.c === c; });
        if (!lst.length) continue;
        steps.push({ t: t, ns: lst });
        t += Math.max.apply(null, lst.map(function (n) { return DUR[n.t]; })) * spb;
      }
      if (!steps.length) { status(T('Még nincs hang a lapon.')); return; }
      playing = true; syncBar();
      steps.forEach(function (s) {
        later(function () {
          var o = {}; s.ns.forEach(function (n) {
            o[n.id] = 1;
            if (isRest(n.t)) return;
            if (n.t === 'ee') { play(midiOf(n.p, inf, n.acc), 0, spb * .45); play(midiOf(n.p2, inf, n.acc), spb / 2, spb * .45); }
            else play(midiOf(n.p, inf, n.acc), 0, DUR[n.t] * spb * .9);
          });
          hl = o; drawSvg();
        }, s.t * 1000);
      });
      later(stopPlay, t * 1000 + 300);
    }
    function stopPlay() { stopTimers(); playing = false; hl = null; drawSvg(); syncBar(); }

    /* ---- kattintás, húzás ---- */
    function toSvg(e) {
      var svg = paper.querySelector('svg'); if (!svg || !svg.getScreenCTM) return null;
      var m = svg.getScreenCTM(); if (!m) return null;
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      return pt.matrixTransform(m.inverse());
    }
    function locate(pt) {
      var Lo = lastGeo; if (!Lo || !pt) return null;
      var r = -1; Lo.rows.forEach(function (row, i) { if (pt.y >= row.top - 4 && pt.y < row.top + row.h + 4 && r < 0) r = i; });
      if (r < 0) return null;
      if (pt.x < Lo.x0 - Lo.slotW * .5 || pt.x > Lo.x1 + 6) return null;
      var row = Lo.rows[r], c = clamp(Math.floor((pt.x - Lo.x0) / Lo.slotW), 0, sh.cols - 1);
      var p = clamp(Math.round((row.yb - pt.y) / (Lo.g / 2)), Lo.inf.lo, Lo.inf.hi);
      var xc = Lo.x0 + (c + .5) * Lo.slotW;
      return { r: r, c: c, p: p, side: pt.x > xc ? 1 : 0 };
    }
    function noteAt(h, exact) {
      var lst = sh.notes.filter(function (n) { return n.r === h.r && n.c === h.c; }), best = null, bd = 99;
      lst.forEach(function (n) {
        var pp = n.t === 'ee' ? (h.side ? n.p2 : n.p) : n.p, d = isRest(n.t) ? 0 : Math.abs(pp - h.p);
        if (d < bd) { bd = d; best = n; }
      });
      if (!best) return null;
      return { n: best, d: bd, head: best.t === 'ee' ? h.side : 0, count: lst.length };
    }
    paper.addEventListener('touchstart', function (e) {
      var t = e.touches && e.touches[0]; if (!t) return;
      var h = locate(toSvg(t)), f = h && noteAt(h);
      if (f && f.d <= 1) e.preventDefault();
    }, { passive: false });
    paper.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      var h = locate(toSvg(e)); if (!h) return;
      var f = noteAt(h), near = f && (chordMode || e.shiftKey ? f.d === 0 : f.d <= 1);
      drag = { x: e.clientX, y: e.clientY, h: h, f: near ? f : null, any: f, moved: false, shift: e.shiftKey, ctrl: e.ctrlKey || e.metaKey };
      if (near) { try { paper.setPointerCapture(e.pointerId); } catch (er) { /* */ } e.preventDefault(); }
    });
    paper.addEventListener('pointermove', function (e) {
      if (!drag || !drag.f) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) return;
      var h = locate(toSvg(e)); if (!h) return;
      var n = drag.f.n;
      if (!drag.moved) { snap(); drag.moved = true; if (!sel[n.id]) { sel = {}; sel[n.id] = 1; } }
      if (isRest(n.t)) { n.r = h.r; n.c = h.c; }
      else if (n.t === 'ee' && drag.f.head === 1 && h.r === n.r && h.c === n.c) n.p2 = h.p;
      else { var dp = h.p - (n.t === 'ee' && drag.f.head === 1 ? n.p2 : n.p); n.r = h.r; n.c = h.c; n.p = clamp(n.p + dp, lastGeo.inf.lo, lastGeo.inf.hi); if (n.t === 'ee') n.p2 = clamp(n.p2 + dp, lastGeo.inf.lo, lastGeo.inf.hi); }
      drawSvg();
    });
    function endDrag(e) {
      if (!drag) return;
      var d = drag; drag = null;
      if (d.moved) { save(); draw(); return; }
      if (e.type === 'pointercancel') return;
      var h = d.h;
      if (d.f) {
        if (d.ctrl) { if (sel[d.f.n.id]) delete sel[d.f.n.id]; else sel[d.f.n.id] = 1; }
        else { sel = {}; sel[d.f.n.id] = 1; }
        draw(); return;
      }
      var chord = chordMode || d.shift, inf = info(sh);
      if (d.any && !chord) {
        /* foglalt hely: egyetlen hang → oda kerül (áthelyezés), több hang (akkord) → a legközelebbi kijelölése */
        var n = d.any.n;
        if (d.any.count === 1 && !isRest(n.t)) { snap(); if (n.t === 'ee' && d.any.head === 1) n.p2 = h.p; else { if (n.t === 'ee') n.p2 = clamp(n.p2 + h.p - n.p, inf.lo, inf.hi); n.p = h.p; } sel = {}; sel[n.id] = 1; commit(); }
        else { sel = {}; sel[n.id] = 1; draw(); }
        return;
      }
      snap();
      var nn = { id: nid(), r: h.r, c: h.c, p: isRest(tool) ? inf.L - 1 : h.p, t: tool, col: curCol, acc: 0, lab: '' };
      if (tool === 'ee') nn.p2 = h.p;
      sh.notes.push(nn); sel = {}; sel[nn.id] = 1;
      commit();
      if (!isRest(tool)) play(midiOf(nn.p, inf, 0), 0, .45);
    }
    paper.addEventListener('pointerup', endDrag);
    paper.addEventListener('pointercancel', endDrag);

    /* ---- billentyűzet ---- */
    function nextSlot() {
      var ns = selNotes().length ? selNotes() : sh.notes, base = null;
      ns.forEach(function (n) { if (!base || n.r * 100 + n.c > base.r * 100 + base.c) base = n; });
      var r = base ? base.r : 0, c = base ? base.c + 1 : 0;
      for (var guard = 0; guard < 300; guard++) {
        if (c >= sh.cols) { r++; c = 0; }
        if (r >= sh.rows) { if (sh.rows < 8) sh.rows++; else return null; }
        var rr = r, cc = c;
        if (!sh.notes.some(function (n) { return n.r === rr && n.c === cc; })) return { r: r, c: c, base: base };
        c++;
      }
      return null;
    }
    function quick(deg) {
      var inf = info(sh), slot, prev, t = isRest(tool) ? 'q' : tool;
      snap();
      slot = nextSlot(); if (!slot) { undo.pop(); status(T('A lap megtelt.')); return; }
      prev = slot.base && !isRest(slot.base.t) ? (slot.base.t === 'ee' ? slot.base.p2 : slot.base.p) : inf.doPos + 2;
      var best = null;
      for (var p = inf.lo; p <= inf.hi; p++) if (mod(p - inf.doPos, 7) === deg && (best == null || Math.abs(p - prev) < Math.abs(best - prev))) best = p;
      var nn = { id: nid(), r: slot.r, c: slot.c, p: best, t: t, col: curCol, acc: 0, lab: '' };
      if (t === 'ee') nn.p2 = best;
      sh.notes.push(nn); sel = {}; sel[nn.id] = 1; save(); full();
      play(midiOf(best, inf, 0), 0, .45);
    }
    function onKey(e) {
      if (!document.contains(root)) return;
      if (document.querySelector('.nl-dlgov, .slk-pov')) return;
      var tg = e.target, tn = tg && tg.tagName;
      if (tn === 'INPUT' || tn === 'SELECT' || tn === 'TEXTAREA' || (tg && tg.isContentEditable)) return;
      var k = e.key, ctrl = e.ctrlKey || e.metaKey, ns = selNotes(), inf = info(sh);
      if (ctrl && (k === 'z' || k === 'Z')) { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
      if (ctrl && (k === 'y' || k === 'Y')) { e.preventDefault(); doRedo(); return; }
      if (ctrl && (k === 'a' || k === 'A')) { e.preventDefault(); sel = {}; sh.notes.forEach(function (n) { sel[n.id] = 1; }); draw(); return; }
      if (ctrl || e.altKey) return;
      if (k === 'Delete' || k === 'Backspace') { if (ns.length) { e.preventDefault(); delSel(); } return; }
      if (k === 'Escape') { if (ns.length) { sel = {}; draw(); } return; }
      if ((k === 'ArrowUp' || k === 'ArrowDown') && ns.length) {
        e.preventDefault(); var d = (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 7 : 1);
        applySel(function (n) { if (isRest(n.t)) return; n.p = clamp(n.p + d, inf.lo, inf.hi); if (n.t === 'ee') n.p2 = clamp(n.p2 + d, inf.lo, inf.hi); });
        var one = ns.length === 1 && !isRest(ns[0].t) ? ns[0] : null; if (one) play(midiOf(one.p, inf, one.acc), 0, .35);
        return;
      }
      if ((k === 'ArrowLeft' || k === 'ArrowRight') && ns.length) {
        e.preventDefault(); var dc = k === 'ArrowRight' ? 1 : -1;
        applySel(function (n) { var idx = clamp(n.r * sh.cols + n.c + dc, 0, sh.rows * sh.cols - 1); n.r = Math.floor(idx / sh.cols); n.c = idx % sh.cols; });
        return;
      }
      var low = k.length === 1 ? k.toLowerCase() : '';
      if (DEG[low] != null) { e.preventDefault(); quick(DEG[low]); return; }
      if (/^[1-7]$/.test(k)) { e.preventDefault(); quick(+k - 1); }
    }
    document.addEventListener('keydown', onKey);
    CLEAN.push(function () { document.removeEventListener('keydown', onKey); });

    save(); full();
    return true;
  }

  /* PNG: az SVG-t vászonra rajzoljuk (fehér háttér – sötét módban is nyomtatható) */
  function toPNG(sh, scale, cb) {
    var r = render(sh, {}), W = r.L.W, H = r.L.H, img = new Image(), url;
    try { url = URL.createObjectURL(new Blob([r.svg], { type: 'image/svg+xml;charset=utf-8' })); } catch (e) { cb(null); return; }
    img.onload = function () {
      try {
        var c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        var x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        if (c.toBlob) c.toBlob(function (b) { cb(b); }, 'image/png');
        else { var bin = atob(c.toDataURL('image/png').split(',')[1]), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); cb(new Blob([arr], { type: 'image/png' })); }
      } catch (e) { cb(null); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }
  /* nyomtatási nézet az oldalon belül (nem nyit új ablakot): 🖨 → window.print(), a PDF-et a nyomtatási ablak menti */
  function printView(sh) {
    var old = document.querySelector('.slk-pov'); if (old) old.parentNode.removeChild(old);
    var ov = document.createElement('div'), style = document.createElement('style');
    ov.className = 'slk-pov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T('Nyomtatási nézet'));
    style.id = 'slk-pagesize'; style.textContent = '@media print { @page { size: A4 ' + (sh.paper === 'l' ? 'landscape' : 'portrait') + '; margin: 8mm; } }';
    ov.innerHTML = '<div class="slk-pbar"><button type="button" class="btn" data-p="close">✕ ' + T('Bezárás') + '</button><button type="button" class="btn primary" data-p="print">🖨 ' + T('Nyomtatás / mentés PDF-be') + '</button>' +
      '<p>' + T('A nyomtatási ablakban a „Mentés PDF-ként” célt választva PDF-fájl készül.') + '</p></div><div class="slk-psheet' + (sh.paper === 'l' ? ' land' : '') + '">' + render(sh, {}).svg + '</div>';
    document.body.appendChild(ov); document.head.appendChild(style); document.documentElement.classList.add('slk-printing');
    function close() {
      document.removeEventListener('keydown', key, true);
      if (ov.parentNode) ov.parentNode.removeChild(ov); if (style.parentNode) style.parentNode.removeChild(style);
      document.documentElement.classList.remove('slk-printing');
      var b = document.querySelector('.slk-exp [data-a="print"]'); if (b) b.focus();
    }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-p]'); if (!b) return;
      if (b.getAttribute('data-p') === 'close') close();
      else try { window.print(); } catch (er) { /* */ }
    });
    document.addEventListener('keydown', key, true);
    CLEAN.push(close);
    setTimeout(function () { var c = ov.querySelector('[data-p="close"]'); if (c) c.focus(); }, 0);
  }

  /* ================= 🧑‍🏫 Táblajáték ================= */
  var MODES = [['nev', '🔤', 'Mi a neve?', 'Egy hang villog – a gyerek kiválasztja a nevét.'], ['hely', '📍', 'Tedd a helyére!', 'Kiírjuk a szótagot – a gyerek a helyére koppint.'], ['melyik', '👂', 'Melyik a jó?', '2–3 rövid dallam közül a jót kell megtalálni.'], ['szinez', '🖍️', 'Színezd ki!', 'A megadott hangokat kell kiszínezni.'], ['vegyes', '🎲', 'Vegyes', 'A négy játék felváltva.']];
  var TEAMS = [['Piros csapat', '#e11d48'], ['Kék csapat', '#2563eb'], ['Zöld csapat', '#16a34a'], ['Sárga csapat', '#ca8a04']];
  var RULECOL = [['piros', '#e11d48'], ['kék', '#2563eb'], ['zöld', '#16a34a'], ['lila', '#7c3aed'], ['narancs', '#ea580c']];
  var PTS = 10;
  function gameCfg() {
    var c = S.store.get('zene.tabla', {}) || {};
    return { mode: MODES.some(function (m) { return m[0] === c.mode; }) ? c.mode : 'nev', rounds: [5, 10, 15].indexOf(c.rounds) >= 0 ? c.rounds : 10, teams: [0, 2, 3, 4].indexOf(c.teams) >= 0 ? c.teams : 0,
      names: Array.isArray(c.names) && c.names.length === 4 ? c.names.map(function (x, i) { return String(x || T(TEAMS[i][0])).slice(0, 30); }) : TEAMS.map(function (t) { return T(t[0]); }),
      src: c.src === 'gen' ? 'gen' : 'lap', set: SETS.some(function (s) { return s[0] === c.set; }) ? c.set : 'sml' };
  }
  function makeSource(cfg) {
    var sh = cfg.src === 'lap' ? normSheet(S.store.get('zene.lap.aktualis', null) || {}) : null, note = '';
    var seq = [];
    if (sh && STAFF[sh.staff].L >= 3) {
      sh.notes.slice().sort(function (a, b) { return (a.r * 100 + a.c) - (b.r * 100 + b.c) || b.p - a.p; }).forEach(function (n) {
        if (isRest(n.t)) return; seq.push(n.p); if (n.t === 'ee') seq.push(n.p2);
      });
    }
    if (!sh || seq.length < 4) {
      if (cfg.src === 'lap') note = T('A lapon kevés hang van (vagy 1–2 vonalas), ezért generált sorral játszunk.');
      sh = normSheet({ staff: '3', key: 'C', doPos: 0 });
      var inf0 = info(sh); seq = melody(setById(cfg.set), 24).map(function (d) { return d + inf0.doPos; });
    }
    var inf = info(sh), set = {};
    seq.forEach(function (p) { set[syl(p, inf).i] = 1; });
    return { sh: { staff: sh.staff, key: sh.key, doPos: sh.doPos }, inf: inf, seq: seq, set: Object.keys(set).map(Number).sort(), note: note };
  }
  function mini(src, notes, cols, extra) {
    return normSheet(Object.assign({ staff: src.sh.staff, key: src.sh.key, doPos: src.sh.doPos, rows: 1, cols: cols, bars: false, meter: '', labels: 'none', rhythm: false, hand: false, lineW: 2.4, dot: 1.15, title: '', nameLine: false, notes: notes }, extra || {}));
  }
  function upName(i) { return SYL[i].toUpperCase(); }

  function pageTabla(main, params) {
    var cfg = gameCfg();
    if (params && (params.forras === 'gen' || params.forras === 'lap')) cfg.src = params.forras;
    var cur = normSheet(S.store.get('zene.lap.aktualis', null) || {}), nNotes = cur.notes.filter(function (n) { return !isRest(n.t); }).length;
    main.innerHTML = crumbs(T('Táblajáték')) +
      '<div class="zn-head"><h1>🧑‍🏫 ' + T('Táblajáték') + '</h1>' + muteBtn() + '</div>' +
      '<p class="lead">' + T('Interaktív táblára vagy kivetítőre: a gyerekek kijönnek, és bejelölik, szerintük mi a jó. Nagy kotta, nagy gombok, csapatok és pontok.') + '</p>' +
      '<div class="stj-setup">' +
      '<section class="card pad"><h2>1. ' + T('Miből játsszunk?') + '</h2><div class="stj-opts" data-c="src">' +
      '<button type="button" class="stj-opt" data-v="lap"><b>🎼 ' + T('A lapkészítő lapja') + '</b><small>' + esc(cur.title || '') + ' · ' + T('{n} hang', { n: nNotes }) + '</small></button>' +
      '<button type="button" class="stj-opt" data-v="gen"><b>🎲 ' + T('Generált sor') + '</b><small>' + T('véletlen dallam a választott hangokból') + '</small></button></div>' +
      '<label class="slk-f stj-set">' + T('Hangkészlet (generált sorhoz)') + ' <select data-c="set">' + SETS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === cfg.set ? ' selected' : '') + '>' + esc(T(s[1])) + '</option>'; }).join('') + '</select></label>' +
      '<p><a href="#/zene/lapkeszito">✏️ ' + T('Lap szerkesztése a lapkészítőben') + '</a></p></section>' +
      '<section class="card pad"><h2>2. ' + T('Játékmód') + '</h2><div class="stj-opts stj-modes" data-c="mode">' + MODES.map(function (m) {
        return '<button type="button" class="stj-opt" data-v="' + m[0] + '"><span class="stj-oico" aria-hidden="true">' + m[1] + '</span><b>' + esc(T(m[2])) + '</b><small>' + esc(T(m[3])) + '</small></button>';
      }).join('') + '</div></section>' +
      '<section class="card pad"><h2>3. ' + T('Körök és csapatok') + '</h2><div class="slk-row"><b>' + T('Körök:') + '</b><div class="stj-opts stj-inl" data-c="rounds">' + [5, 10, 15].map(function (x) { return '<button type="button" class="stj-opt" data-v="' + x + '">' + x + '</button>'; }).join('') + '</div></div>' +
      '<div class="slk-row"><b>' + T('Ki játszik?') + '</b><div class="stj-opts stj-inl" data-c="teams"><button type="button" class="stj-opt" data-v="0">👥 ' + T('Az osztály közösen') + '</button>' + [2, 3, 4].map(function (x) { return '<button type="button" class="stj-opt" data-v="' + x + '">' + T('{n} csapat', { n: x }) + '</button>'; }).join('') + '</div></div>' +
      '<div class="stj-names" data-c="names"></div></section>' +
      '<p class="stj-go"><button type="button" class="btn primary stj-start" data-c="start">▶ ' + T('Játék indítása') + '</button></p></div>' +
      '<p class="zn-foot"><a class="btn" href="#/zene/lapkeszito">← ' + T('Vissza a lapkészítőhöz') + '</a> <a class="btn" href="#/zene">🎵 ' + T('Zene eszköztár') + '</a></p>';
    bindMute(main);
    var box = main.querySelector('.stj-setup');
    function sync() {
      ['src', 'mode', 'rounds', 'teams'].forEach(function (k) {
        box.querySelectorAll('[data-c="' + k + '"] .stj-opt').forEach(function (b) { var on = b.getAttribute('data-v') === String(cfg[k]); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
      box.querySelector('.stj-set').hidden = cfg.src !== 'gen';
      var nm = box.querySelector('[data-c="names"]');
      nm.innerHTML = cfg.teams ? cfg.names.slice(0, cfg.teams).map(function (n, i) {
        return '<label class="stj-tn" style="--tc:' + TEAMS[i][1] + '"><i aria-hidden="true"></i><input type="text" maxlength="30" data-tn="' + i + '" value="' + esc(n) + '" aria-label="' + esc(T('{n}. csapat neve', { n: i + 1 })) + '"></label>';
      }).join('') : '';
      S.store.set('zene.tabla', cfg);
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.stj-opt'), g = b && b.parentNode.getAttribute('data-c');
      if (b && g) { var v = b.getAttribute('data-v'); cfg[g] = g === 'rounds' || g === 'teams' ? +v : v; sync(); return; }
      if (e.target.closest('[data-c="start"]')) game(main, cfg);
    });
    box.addEventListener('input', function (e) { var i = e.target.getAttribute('data-tn'); if (i != null) { cfg.names[+i] = e.target.value.slice(0, 30); S.store.set('zene.tabla', cfg); } });
    box.addEventListener('change', function (e) { if (e.target.getAttribute('data-c') === 'set') { cfg.set = e.target.value; sync(); } });
    sync();
    return true;
  }

  function game(main, cfg) {
    cleanup();
    var src = makeSource(cfg), inf = src.inf;
    var G = { q: 0, n: cfg.rounds, cur: 0, teams: (cfg.teams ? cfg.names.slice(0, cfg.teams) : [T('Az osztály')]).map(function (n, i) { return { name: n || T(TEAMS[i][0]), col: cfg.teams ? TEAMS[i][1] : '#7c3aed', pts: 0, ok: 0 }; }), Q: null, last: -1 };
    var stage = document.createElement('div');
    stage.className = 'stj-stage'; stage.setAttribute('role', 'dialog'); stage.setAttribute('aria-modal', 'true'); stage.setAttribute('aria-label', T('Táblajáték'));
    stage.innerHTML = '<div class="stj-top"><div class="stj-teams" data-g="teams"></div><div class="stj-round" data-g="round"></div></div>' +
      '<div class="stj-q" data-g="q" aria-live="polite"></div><div class="stj-board" data-g="board"></div><div class="stj-ans" data-g="ans"></div>' +
      '<div class="stj-msg" data-g="msg" aria-live="polite"></div>' +
      '<div class="stj-ctl" role="toolbar" aria-label="' + esc(T('Tanári vezérlés')) + '">' +
      '<button type="button" data-k="next" title="' + esc(T('Következő (Szóköz)')) + '">⏭ <span>' + T('Következő') + '</span></button>' +
      '<button type="button" data-k="skip" title="' + esc(T('Másik feladat, a kör nem számít')) + '">⤼ <span>' + T('Kihagyás') + '</span></button>' +
      '<button type="button" data-k="show" title="' + esc(T('Megmutatja a helyes választ (M)')) + '">👁 <span>' + T('Megmutatás') + '</span></button>' +
      '<button type="button" data-k="mute" aria-pressed="' + (nema() ? 'true' : 'false') + '">' + (nema() ? '🔇' : '🔊') + ' <span>' + T('Hang') + '</span></button>' +
      '<button type="button" data-k="fs">⛶ <span>' + T('Teljes képernyő') + '</span></button>' +
      '<button type="button" data-k="exit">✕ <span>' + T('Kilépés') + '</span></button></div>' +
      (src.note ? '<p class="stj-note">ℹ️ ' + esc(src.note) + '</p>' : '');
    stage.stjState = function () { return { q: G.q, n: G.n, cur: G.cur, teams: G.teams, Q: G.Q, inf: inf, geo: G.geo }; }; /* tesztekhez */
    document.body.appendChild(stage);
    document.documentElement.classList.add('stj-on');
    var $ = function (k) { return stage.querySelector('[data-g="' + k + '"]'); };
    function exitFs() { try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) { /* */ } }
    function close() {
      document.removeEventListener('keydown', key, true);
      exitFs();
      if (stage.parentNode) stage.parentNode.removeChild(stage);
      document.documentElement.classList.remove('stj-on');
    }
    CLEAN.push(close);

    function teamsHTML() {
      $('teams').innerHTML = G.teams.map(function (t, i) {
        return '<button type="button" class="stj-team' + (i === G.cur ? ' cur' : '') + '" data-t="' + i + '" style="--tc:' + t.col + '" aria-pressed="' + (i === G.cur) + '"' + (G.teams.length > 1 ? ' title="' + esc(T('Ez a csapat jön')) + '"' : '') + '><span>' + esc(t.name) + '</span><b class="stj-pts">' + t.pts + '</b></button>';
      }).join('');
      $('round').textContent = G.q > G.n ? '' : T('{a}. kör / {b}', { a: Math.min(G.q, G.n), b: G.n });
    }
    function modeOf(i) { return cfg.mode === 'vegyes' ? ['nev', 'hely', 'melyik', 'szinez'][(i - 1) % 4] : cfg.mode; }
    function svgOf(sh, o) { var r = render(sh, Object.assign({ plain: true, W: 1200, H: 430, gMax: 34, m: 22, cls: 'stj-svg' }, o || {})); return r; }
    function boardSvg(sh, o) { var r = svgOf(sh, o); $('board').innerHTML = r.svg; var s = $('board').querySelector('svg'); s.removeAttribute('width'); s.removeAttribute('height'); G.geo = r.L; return s; }
    function window8(len) { var k = ri(0, Math.max(0, src.seq.length - len)); return src.seq.slice(k, k + len); }

    function ask() {
      G.Q = null; $('msg').innerHTML = ''; $('ans').innerHTML = '';
      if (G.q >= G.n) return results();
      G.q++; teamsHTML();
      var mode = modeOf(G.q), Q = { mode: mode, done: false };
      G.Q = Q;
      if (mode === 'nev') {
        var ps = window8(6), k = ri(0, ps.length - 1);
        Q.notes = ps.map(function (p, i) { return { id: i + 1, r: 0, c: i, p: p, t: 'q' }; }); Q.target = k + 1; Q.ans = syl(ps[k], inf).i;
        var opts = src.set.slice(), extra = shuffle([0, 1, 2, 3, 4, 5, 6].filter(function (i) { return opts.indexOf(i) < 0; })).slice(0, opts.length >= 5 ? 1 : 2);
        opts = opts.concat(extra);
        if (opts.length > 6) opts = shuffle(opts.filter(function (i) { return i !== Q.ans; })).slice(0, 5).concat([Q.ans]);
        opts.sort(function (a, b) { return a - b; });
        $('q').innerHTML = '🔤 ' + T('Mi a neve a villogó hangnak?');
        drawNev();
        $('ans').innerHTML = '<div class="stj-sylbtns">' + opts.map(function (i) { return '<button type="button" class="stj-syl" data-a="' + i + '" style="--sc:' + SOLCOL[i] + '">' + upName(i) + '</button>'; }).join('') + '</div>';
      } else if (mode === 'hely') {
        var dd; do { dd = pick(src.set); } while (src.set.length > 1 && dd === G.last); G.last = dd;
        Q.ans = dd; Q.placed = null;
        $('q').innerHTML = '📍 ' + T('Tedd a helyére:') + ' <b class="stj-big" style="color:' + SOLCOL[dd] + '">' + upName(dd) + '</b>';
        drawHely();
        $('ans').innerHTML = '<p class="stj-tip">' + T('Koppints a vonalra vagy a vonalközbe a sárga oszlopban – a pont a legközelebbi helyre pattan.') + '</p><button type="button" class="stj-okbtn" data-a="check" disabled>✔ ' + T('Kész') + '</button>';
      } else if (mode === 'melyik') {
        var tgt = window8(4), seqs = [tgt], key = function (a) { return a.map(function (p) { return syl(p, inf).i; }).join(','); }, keys = {}, tries = 0;
        keys[key(tgt)] = 1;
        while (seqs.length < 3 && tries++ < 60) {
          var v = tgt.slice(), how = ri(0, 2);
          if (how === 0) v.reverse();
          else if (how === 1) { var j = ri(0, 3), alt = src.set.filter(function (i) { return i !== syl(v[j], inf).i; }); if (alt.length) { var nd = pick(alt), best = null; for (var p = inf.lo; p <= inf.hi; p++) if (mod(p - inf.doPos, 7) === nd && (best == null || Math.abs(p - v[j]) < Math.abs(best - v[j]))) best = p; v[j] = best; } }
          else { var s2 = ri(0, 2), tmp = v[s2]; v[s2] = v[s2 + 1]; v[s2 + 1] = tmp; }
          if (!keys[key(v)]) { keys[key(v)] = 1; seqs.push(v); }
        }
        for (var fbk = 0; seqs.length < 2 && fbk < 8; fbk++) { var v2 = tgt.slice(), jj = fbk % 4; v2[jj] = clamp(v2[jj] + (fbk < 4 ? 1 : -1), inf.lo, inf.hi); if (!keys[key(v2)]) { keys[key(v2)] = 1; seqs.push(v2); } }
        Q.hear = G.q % 2 === 1; Q.tgt = tgt;
        var order = shuffle(seqs.map(function (s, i) { return i; }));
        Q.cards = order.map(function (i) { return seqs[i]; }); Q.ans = order.indexOf(0);
        $('q').innerHTML = Q.hear ? '👂 ' + T('Hallgasd meg! Melyik dallam szól így?') + ' <button type="button" class="stj-listen" data-a="listen">▶ ' + T('Meghallgatom') + '</button>'
          : '👀 ' + T('Melyik ez a sorrend?') + ' <b class="stj-seq">' + tgt.map(function (p) { return upName(syl(p, inf).i); }).join(' – ') + '</b>';
        $('board').innerHTML = '';
        drawCards();
        if (Q.hear) later(function () { playSeq(Q.tgt); }, 400);
      } else {
        var ws = window8(8), present = {}; ws.forEach(function (p) { present[syl(p, inf).i] = 1; });
        var td = pick(Object.keys(present).map(Number)), rc = pick(RULECOL);
        Q.notes = ws.map(function (p, i) { return { id: i + 1, r: 0, c: i, p: p, t: 'q', col: '' }; }); Q.ans = td; Q.rc = rc;
        $('q').innerHTML = '🖍️ ' + T('Színezd ki: minden {s} legyen {c}!', { s: '<b class="stj-big">' + upName(td) + '</b>', c: '<b style="color:' + rc[1] + '">' + esc(T(rc[0])) + '</b>' });
        drawSzinez();
        $('ans').innerHTML = '<p class="stj-tip">' + T('Koppints a hangokra! Újra koppintva visszaváltozik.') + '</p><button type="button" class="stj-okbtn" data-a="check">✔ ' + T('Kész') + '</button>';
      }
    }
    function drawNev(showLab) { boardSvg(mini(src, G.Q.notes, 6), { blink: G.Q.done ? null : G.Q.target, hl: G.Q.done ? mk(G.Q.target) : null, onlyLab: showLab ? mk(G.Q.target) : null, label: T('Kotta') }); }
    function mk(id) { var o = {}; o[id] = 1; return o; }
    function refNote() { return { id: 9, r: 0, c: 0, p: inf.doPos, t: 'q', col: '#64748b' }; }
    function drawHely(correctP) {
      var notes = [refNote()], lab = { 9: 1 };
      if (G.Q.placed != null) notes.push({ id: 1, r: 0, c: 3, p: G.Q.placed, t: 'q', col: G.Q.done ? (G.Q.good ? '#16a34a' : '#94a3b8') : '#2563eb' });
      if (correctP != null) { notes.push({ id: 2, r: 0, c: 3, p: correctP, t: 'q', col: '#16a34a' }); lab[2] = 1; }
      var s = boardSvg(mini(src, notes, 6), { box: 3, onlyLab: lab, label: T('Kotta') });
      s.classList.add('stj-tap');
    }
    function drawSzinez(show) {
      var notes = G.Q.notes.map(function (n) {
        var c = n.col;
        if (show) { var isT = syl(n.p, inf).i === G.Q.ans; c = isT ? G.Q.rc[1] : (n.col ? '#94a3b8' : ''); }
        return Object.assign({}, n, { col: c });
      });
      var s = boardSvg(mini(src, notes, 8), { label: T('Kotta'), onlyLab: show ? (function () { var o = {}; notes.forEach(function (n) { if (syl(n.p, inf).i === G.Q.ans) o[n.id] = 1; }); return o; })() : null });
      s.classList.add('stj-tap');
    }
    function drawCards(show) {
      $('ans').innerHTML = '<div class="stj-cards">' + G.Q.cards.map(function (sq, i) {
        var r = render(mini(src, sq.map(function (p, j) { return { id: j + 1, r: 0, c: j, p: p, t: 'q' }; }), 4, { labels: show ? 'long' : 'none' }), { plain: true, W: 600, H: 300, gMax: 30, m: 14 });
        var cls = show ? (i === G.Q.ans ? ' ok' : i === G.Q.pickd ? ' bad' : '') : '';
        return '<button type="button" class="stj-card' + cls + '" data-a="' + i + '"><b class="stj-letter">' + 'ABC'.charAt(i) + '</b>' + r.svg.replace(/ width="600" height="300"/, '') + '</button>';
      }).join('') + '</div>';
    }
    function playSeq(ps) { ps.forEach(function (p, i) { play(midiOf(p, inf, 0), i * .55, .5); }); }
    function fb(good) {
      var d = document.createElement('div'); d.className = 'stj-fb ' + (good ? 'ok' : 'bad'); d.setAttribute('aria-hidden', 'true'); d.textContent = good ? '✔' : '✖';
      stage.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1300);
    }
    function finish(good, shown) {
      var Q = G.Q; if (!Q || Q.done) return;
      Q.done = true; Q.good = good;
      var t = G.teams[G.cur];
      if (good) { t.pts += PTS; t.ok++; }
      if (!shown) fb(good);
      teamsHTML();
      var name = Q.mode === 'melyik' ? T('a(z) {x} dallam', { x: 'ABC'.charAt(Q.ans) }) : upName(Q.ans);
      $('msg').innerHTML = shown ? '<p class="stj-m">👁 ' + T('Így kell: {x}', { x: '<b>' + esc(name) + '</b>' }) + '</p>'
        : good ? '<p class="stj-m ok">🎉 ' + T('Ügyes! +{n} pont', { n: PTS }) + (G.teams.length > 1 ? ' – ' + esc(t.name) : '') + '</p>'
          : '<p class="stj-m">💡 ' + T('Majdnem! Nézzük meg együtt: {x}', { x: '<b>' + esc(name) + '</b>' }) + '</p>';
      $('msg').innerHTML += '<button type="button" class="stj-next" data-k="next">' + (G.q >= G.n ? '🏆 ' + T('Eredmények') : '⏭ ' + T('Következő')) + '</button>';
    }
    function reveal(shown) {
      var Q = G.Q; if (!Q) return;
      if (shown) { if (Q.done) return; finish(false, true); }
      if (Q.mode === 'nev') {
        stage.querySelectorAll('.stj-syl').forEach(function (b) { b.disabled = true; if (+b.getAttribute('data-a') === Q.ans) b.classList.add('ok'); });
        drawNev(true); play(midiOf(Q.notes[Q.target - 1].p, inf, 0), 0, .8);
      } else if (Q.mode === 'hely') {
        var near = null, from = Q.placed != null ? Q.placed : inf.doPos + 2;
        for (var p = inf.lo; p <= inf.hi; p++) if (mod(p - inf.doPos, 7) === Q.ans && (near == null || Math.abs(p - from) < Math.abs(near - from))) near = p;
        drawHely(Q.good ? null : near);
        var cb = stage.querySelector('[data-a="check"]'); if (cb) cb.disabled = true;
        play(midiOf(near, inf, 0), 0, .8);
      } else if (Q.mode === 'melyik') { drawCards(true); playSeq(Q.tgt); }
      else { drawSzinez(true); var cb2 = stage.querySelector('[data-a="check"]'); if (cb2) cb2.disabled = true; }
    }
    function answer(good) { finish(good, false); reveal(false); }
    function next() {
      if (G.Q && !G.Q.done) { /* válasz nélkül tovább: a kör elmegy, pont nincs */ G.Q.done = true; }
      if (G.teams.length > 1) G.cur = (G.cur + 1) % G.teams.length;
      stopTimers(); ask();
    }
    function results() {
      G.q = G.n + 1; teamsHTML(); G.Q = null;
      stage.querySelectorAll('.stj-fb').forEach(function (x) { x.parentNode.removeChild(x); });
      var sorted = G.teams.slice().sort(function (a, b) { return b.pts - a.pts; }), medal = ['🥇', '🥈', '🥉', '🎖️'];
      $('q').innerHTML = '🏆 ' + T('Eredménytábla');
      $('board').innerHTML = '<ol class="stj-res">' + sorted.map(function (t, i) {
        return '<li style="--tc:' + t.col + '"><span class="stj-medal" aria-hidden="true">' + (G.teams.length > 1 ? medal[Math.min(3, sorted.filter(function (o) { return o.pts > t.pts; }).length)] : '⭐') + '</span><span class="stj-rn">' + esc(t.name) + '</span><b class="stj-pts big">' + t.pts + '</b><small>' + T('{a} jó válasz', { a: t.ok }) + '</small></li>';
      }).join('') + '</ol>' + (G.teams.length > 1 && sorted[0].pts === sorted[1].pts ? '<p class="stj-m">🤝 ' + T('Döntetlen – mindenki ügyes volt!') + '</p>' : '<p class="stj-m">🎉 ' + T('Szép munka, gratulálunk!') + '</p>');
      $('ans').innerHTML = '<div class="stj-endbtns"><button type="button" class="stj-okbtn" data-k="again">🔁 ' + T('Újra') + '</button><button type="button" class="stj-okbtn alt" data-k="setup">⚙ ' + T('Beállítások') + '</button></div>';
      $('msg').innerHTML = '';
    }
    stage.addEventListener('click', function (e) {
      var k = e.target.closest('[data-k]'), a = e.target.closest('[data-a]'), tm = e.target.closest('[data-t]');
      if (k) {
        var kk = k.getAttribute('data-k');
        if (kk === 'next') next();
        else if (kk === 'skip') { if (G.Q) { G.q--; stopTimers(); ask(); } }
        else if (kk === 'show') reveal(true);
        else if (kk === 'mute') { var v = !nema(); S.store.set('zene.nema', v); k.setAttribute('aria-pressed', v ? 'true' : 'false'); k.innerHTML = (v ? '🔇' : '🔊') + ' <span>' + T('Hang') + '</span>'; }
        else if (kk === 'fs') { try { if (document.fullscreenElement) exitFs(); else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () { }); } catch (er) { /* */ } }
        else if (kk === 'exit') { close(); }
        else if (kk === 'again') { close(); game(main, cfg); }
        else if (kk === 'setup') { close(); }
        return;
      }
      if (tm && G.Q && !G.Q.done) { G.cur = +tm.getAttribute('data-t'); teamsHTML(); return; }
      var Q = G.Q; if (!Q || Q.done || !a) return;
      var av = a.getAttribute('data-a');
      if (Q.mode === 'nev' && a.classList.contains('stj-syl')) {
        var good = +av === Q.ans; if (!good) a.classList.add('bad');
        answer(good);
      } else if (Q.mode === 'melyik') {
        if (av === 'listen') { playSeq(Q.tgt); return; }
        Q.pickd = +av; answer(+av === Q.ans);
      } else if (av === 'check') {
        if (Q.mode === 'hely') { if (Q.placed == null) return; answer(mod(Q.placed - inf.doPos, 7) === Q.ans); }
        else {
          var ok = Q.notes.every(function (n) { return (syl(n.p, inf).i === Q.ans) === !!n.col; });
          answer(ok);
        }
      }
    });
    /* koppintás a kottára (Tedd a helyére!, Színezd ki!) */
    stage.addEventListener('pointerup', function (e) {
      var Q = G.Q, svg = e.target.closest && e.target.closest('.stj-tap'); if (!Q || Q.done || !svg || !G.geo) return;
      var m = svg.getScreenCTM(); if (!m) return;
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; pt = pt.matrixTransform(m.inverse());
      var Lo = G.geo, row = Lo.rows[0];
      if (Q.mode === 'hely') {
        Q.placed = clamp(Math.round((row.yb - pt.y) / (Lo.g / 2)), inf.lo, inf.hi);
        drawHely(); play(midiOf(Q.placed, inf, 0), 0, .45);
        var cb = stage.querySelector('[data-a="check"]'); if (cb) cb.disabled = false;
      } else if (Q.mode === 'szinez') {
        var c = Math.floor((pt.x - Lo.x0) / Lo.slotW); if (c < 0 || c >= Q.notes.length) return;
        var n = Q.notes[c]; n.col = n.col ? '' : Q.rc[1]; drawSzinez(); if (n.col) play(midiOf(n.p, inf, 0), 0, .4);
      }
    });
    function key(e) {
      if (!document.contains(stage)) return;
      var tg = e.target && e.target.tagName;
      if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA') return;
      if (e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); if (G.q > G.n) return; next(); }
      else if (e.key === 'm' || e.key === 'M') reveal(true);
    }
    document.addEventListener('keydown', key, true);
    teamsHTML(); ask();
    setTimeout(function () { var f = stage.querySelector('.stj-syl, .stj-okbtn, .stj-card, [data-k="next"]'); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50);
  }

  /* ================= bekötés a „zene” útvonalba ================= */
  var base = S.routes && S.routes.zene;
  if (base && base.page && !base._stub) {
    S.addRoute('zene', {
      title: base.title, nav: base.nav,
      page: function (main, rest, params) {
        cleanup();
        var r0 = rest && rest[0];
        if (r0 === 'lapkeszito' || r0 === 'tablajatek') {
          if (S.zene && S.zene.stop) S.zene.stop();
          return r0 === 'lapkeszito' ? pageLap(main) : pageTabla(main, params || {});
        }
        var res = base.page.apply(this, arguments);
        if (!r0) {
          var tools = main.querySelector('.zn-tools');
          if (tools && !tools.querySelector('[href="#/zene/lapkeszito"]')) tools.insertAdjacentHTML('beforeend',
            '<a class="card zn-tool" href="#/zene/lapkeszito"><span class="zn-tico" aria-hidden="true">🎼</span><b>' + esc(T('Szolmizációs lapkészítő')) + '</b><small>' + esc(T('Pontok, hangjegyek, akkordok 3 vagy 5 vonalra, színezés, PNG / PDF letöltés – tanároknak.')) + '</small></a>' +
            '<a class="card zn-tool" href="#/zene/tablajatek"><span class="zn-tico" aria-hidden="true">🧑‍🏫</span><b>' + esc(T('Táblajáték')) + '</b><small>' + esc(T('Interaktív táblára: Mi a neve? Tedd a helyére! Melyik a jó? Színezd ki! – csapatokkal.')) + '</small></a>');
        }
        return res;
      }
    });
  }
  (S.searchPages = S.searchPages || []).push({ icon: '🎼', title: T('Szolmizációs lapkészítő'), sub: T('Pontok és hangjegyek 3 vagy 5 vonalra, akkordok, színezés, szótagok – PNG, SVG, PDF letöltés'), href: '#/zene/lapkeszito',
    tags: 'szolmizacio szolmizálás szolmizalas kotta kottairo kottaíró munkalap feladatlap enek-zene enekzene 3 vonal harom vonalas dó ré mi akkord png pdf tanar' });
  (S.searchPages = S.searchPages || []).push({ icon: '🧑‍🏫', title: T('Zenei táblajáték'), sub: T('Interaktív táblára: szolmizációs játékok csapatokkal'), href: '#/zene/tablajatek',
    tags: 'tablajatek tábla interaktiv kivetito szolmizacio enek-zene jatek csapat osztaly' });
  S.szolmiLap = { render: render, normSheet: normSheet, info: info, syl: syl, sylName: sylName, midiOf: midiOf, generate: generate, templates: TEMPLATES };
})();
