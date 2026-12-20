/* „Miért? Hogyan?” képes füzetek – lapozható ismeretterjesztő füzetek gyerekeknek (és felnőtteknek).
 * Útvonalak: #/fuzetek (füzetpolc)  ·  #/fuzetek/<id> (lapozható könyv, ?p=<oldal>)  ·  #/fuzetek/<id>/nyomtat (A5-ös nyomtatható)
 *            #/fuzetek/matricak (matricaalbum).
 * Adat: data/fuzetek/<id>.js – S.addFuzet({...}); a formátum leírása a fájlok elején és a lenti S.kf rajzsegédeknél.
 * Automatikus oldalak: borító, tartalomjegyzék, (tartalmi oldalak), kvíz, vég (matricák, kapcsolódó tartalom).
 * Tárolás: S.store 'kepesfuzet' = { seen:{id:[i…]}, quiz:{id:legjobb}, stickers:{'id:read'|'id:quiz': dátum}, pos:{id:oldal} }. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var KEY = 'kepesfuzet', PTS = 200;
  S.fuzetek = [];
  S.addFuzet = function (f) {
    if (!f || !f.id) return;
    S.fuzetek = S.fuzetek.filter(function (x) { return x.id !== f.id; });
    S.fuzetek.push(f);
    S.fuzetek.sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
  };
  function byId(id) { return S.fuzetek.filter(function (f) { return f.id === id; })[0] || null; }

  /* ---------- rajzsegédek a data fájloknak ---------- */
  function xesc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lines(x, y, s, size) {
    var parts = String(s).split('\n');
    if (parts.length === 1) return xesc(s);
    var dy = Math.round(size * 1.15);
    return parts.map(function (p, i) { return '<tspan x="' + x + '" dy="' + (i ? dy : -Math.round(dy * (parts.length - 1) / 2)) + '">' + xesc(p) + '</tspan>'; }).join('');
  }
  /* ---------- rajz-kiegészítők: színkeverés, gradiens, kitöltésminta (az id-k egyediek: kfg1, kfg2, …) ---------- */
  var defBuf = [], defKey = {}, defN = 0;
  function flushDefs() { var d = defBuf.length ? '<defs>' + defBuf.join('') + '</defs>' : ''; defBuf = []; defKey = {}; return d; }
  function addDef(key, make) {
    if (defKey[key]) return 'url(#' + defKey[key] + ')';
    var id = 'kfg' + (++defN); defKey[key] = id; defBuf.push(make(id)); return 'url(#' + id + ')';
  }
  function hex(c) {
    c = String(c || '#888').replace('#', '');
    if (c.length === 3) c = c.charAt(0) + c.charAt(0) + c.charAt(1) + c.charAt(1) + c.charAt(2) + c.charAt(2);
    return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)];
  }
  /* mix('#c0392b', 0.4) → világosabb (fehér felé), mix(c, -0.3) → sötétebb (fekete felé) */
  function mix(c, k) {
    var a = hex(c), t = k > 0 ? 255 : 0, m = Math.abs(k);
    return '#' + a.map(function (v) { var x = Math.round(v + (t - v) * m); return (x < 16 ? '0' : '') + Math.max(0, Math.min(255, x)).toString(16); }).join('');
  }
  function stopsOf(st) {
    return st.map(function (x, i) {
      if (typeof x === 'string') x = [st.length > 1 ? i / (st.length - 1) : 0, x];
      return '<stop offset="' + x[0] + '" stop-color="' + x[1] + '"' + (x[2] != null ? ' stop-opacity="' + x[2] + '"' : '') + '/>';
    }).join('');
  }
  /* minták: 20×20 körüli csempék, átlátszó háttérrel – egy alakzat fölé másodszor rárajzolva textúrát adnak */
  var PATS = {
    scales: [10, 8, function (c, w) { return '<path d="M0 8 Q5 2 10 8 M-5 4 Q0 -2 5 4 M5 4 Q10 -2 15 4" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    feather: [12, 10, function (c, w) { return '<path d="M0 10 Q6 1 12 10 M-6 5 Q0 -4 6 5 M6 5 Q12 -4 18 5" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    dots: [10, 10, function (c, w) { return '<circle cx="3" cy="3" r="' + (w * 1.2) + '" fill="' + c + '"/><circle cx="8" cy="8" r="' + (w * 0.9) + '" fill="' + c + '"/>'; }],
    bricks: [20, 10, function (c, w) { return '<path d="M0 0 H20 M0 5 H20 M5 0 V5 M15 5 V10" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    stones: [28, 16, function (c, w) { return '<path d="M1 1 h11 q2 0 2 2 v3 q0 2 -2 2 h-11 q-2 0 -2 -2 v-3 q0 -2 2 -2 Z M16 1 h10 q2 0 2 2 v3 q0 2 -2 2 h-10 q-2 0 -2 -2 v-3 q0 -2 2 -2 Z M8 9 h11 q2 0 2 2 v3 q0 2 -2 2 h-11 q-2 0 -2 -2 v-3 q0 -2 2 -2 Z M23 9 h6 M-6 9 h4" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    waves: [24, 9, function (c, w) { return '<path d="M0 5 Q6 1 12 5 T24 5" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    hatch: [6, 6, function (c, w) { return '<path d="M-1 7 L7 -1 M-4 4 L4 -4 M2 10 L10 2" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    cross: [7, 7, function (c, w) { return '<path d="M-1 8 L8 -1 M-1 -1 L8 8" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    grass: [16, 10, function (c, w) { return '<path d="M2 10 L3 5 M4 10 L6 4 M6 10 L6 6 M11 10 L10 6 M12 10 L14 5" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }],
    wood: [40, 8, function (c, w) { return '<path d="M0 3 Q10 1 20 3 T40 3 M0 7 Q12 9 24 7 T40 7" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }],
    fur: [10, 9, function (c, w) { return '<path d="M2 8 l2 -5 M6 9 l1 -5 M8 4 l2 -4" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }],
    sand: [12, 12, function (c, w) { return '<circle cx="2" cy="3" r="' + (w * .7) + '" fill="' + c + '"/><circle cx="8" cy="5" r="' + (w * .5) + '" fill="' + c + '"/><circle cx="5" cy="10" r="' + (w * .6) + '" fill="' + c + '"/><circle cx="11" cy="11" r="' + (w * .4) + '" fill="' + c + '"/>'; }],
    cells: [14, 12, function (c, w) { return '<path d="M0 6 L3.5 0 H10.5 L14 6 L10.5 12 H3.5 Z" fill="none" stroke="' + c + '" stroke-width="' + w + '"/>'; }]
  };
  function patOf(kind, c, o) {
    o = o || {};
    var P = PATS[kind] || PATS.dots, s = o.s || 1, w = o.w || 0.9, op = o.op == null ? 0.45 : o.op, r = o.r || 0;
    return addDef('p|' + kind + '|' + c + '|' + s + '|' + w + '|' + op + '|' + r, function (id) {
      return '<pattern id="' + id + '" patternUnits="userSpaceOnUse" width="' + P[0] + '" height="' + P[1] + '" patternTransform="scale(' + s + ')' + (r ? ' rotate(' + r + ')' : '') + '"><g opacity="' + op + '">' + P[2](c, w) + '</g></pattern>';
    });
  }

  S.kf = {
    esc: xesc,
    mix: mix,
    /* K.grad('l', ['#fff', '#888'], { x1: 0, y1: 0, x2: 0, y2: 1 }) vagy K.grad('r', [[0, '#fff'], [1, '#c00', .8]], { cx: .35, cy: .3, r: .75 })
     * → 'url(#kfgN)' – fill/stroke értéknek; a definíció a következő K.svg-be kerül. Arányos (objectBoundingBox) koordináták; o.u = true: rajzlap-koordináták. */
    grad: function (kind, stops, o) {
      o = o || {};
      return addDef('g|' + kind + '|' + JSON.stringify(stops) + '|' + JSON.stringify(o), function (id) {
        var u = o.u ? ' gradientUnits="userSpaceOnUse"' : '';
        if (kind === 'r') return '<radialGradient id="' + id + '"' + u + ' cx="' + (o.cx == null ? 0.5 : o.cx) + '" cy="' + (o.cy == null ? 0.5 : o.cy) + '" r="' + (o.r == null ? 0.5 : o.r) + '"' +
          (o.fx != null ? ' fx="' + o.fx + '" fy="' + o.fy + '"' : '') + '>' + stopsOf(stops) + '</radialGradient>';
        return '<linearGradient id="' + id + '"' + u + ' x1="' + (o.x1 || 0) + '" y1="' + (o.y1 || 0) + '" x2="' + (o.x2 == null ? 0 : o.x2) + '" y2="' + (o.y2 == null ? 1 : o.y2) + '">' + stopsOf(stops) + '</linearGradient>';
      });
    },
    /* testárnyalás egy alapszínből: világos fent-balra, sötét lent-jobbra (fill értéknek) */
    body: function (c, o) {
      o = o || {};
      var k = o.k == null ? 0.28 : o.k;
      return S.kf.grad('l', [mix(c, k), c, mix(c, -k)], { x1: o.x1 == null ? 0.15 : o.x1, y1: o.y1 == null ? 0 : o.y1, x2: o.x2 == null ? 0.55 : o.x2, y2: o.y2 == null ? 1 : o.y2 });
    },
    /* gömbárnyalás (bolygó, gyümölcs, fej): fénypont balra fent */
    ball: function (c, o) {
      o = o || {};
      var k = o.k == null ? 0.45 : o.k;
      return S.kf.grad('r', [[0, mix(c, k)], [0.55, c], [1, mix(c, -k * 0.8)]], { cx: o.cx == null ? 0.38 : o.cx, cy: o.cy == null ? 0.34 : o.cy, r: o.r == null ? 0.75 : o.r });
    },
    /* kitöltésminta: K.pat('scales'|'feather'|'dots'|'bricks'|'stones'|'waves'|'hatch'|'cross'|'grass'|'wood'|'fur'|'sand'|'cells', szín, { s: méret, w: vonalvastagság, op: átlátszóság, r: forgatás }) */
    pat: patOf,
    /* árnyék a talajon */
    shadow: function (cx, cy, rx, ry, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + (ry || rx * 0.18) + '" fill="#000" opacity="' + (op || 0.16) + '"/>'; },
    /* teljes lapos háttér függőleges színátmenettel (ég, víz, papír) */
    sky: function (c1, c2, vb) {
      var w = vb ? vb[0] : 400, h = vb ? vb[1] : 300;
      return '<rect width="' + w + '" height="' + h + '" fill="' + S.kf.grad('l', [c1, c2 || mix(c1, 0.5)]) + '"/>';
    },
    /* talaj y-tól lefelé, enyhén hullámos felszínnel; o: { c, pat: 'grass'|'sand'|…, w: szélesség } */
    ground: function (y, o) {
      o = o || {};
      var c = o.c || '#b9cf8a', w = o.w || 400, d = 'M0 ' + y + ' C' + (w * 0.2) + ' ' + (y - 4) + ' ' + (w * 0.4) + ' ' + (y + 3) + ' ' + (w * 0.6) + ' ' + y + ' S' + (w * 0.9) + ' ' + (y - 3) + ' ' + w + ' ' + y + ' V' + (y + 400) + ' H0 Z';
      return '<path d="' + d + '" fill="' + S.kf.grad('l', [mix(c, 0.15), mix(c, -0.12)]) + '" stroke="#2b2b2b" stroke-width="1.5"/>' + (o.pat ? '<path d="' + d + '" fill="' + patOf(o.pat, mix(c, -0.45), { op: 0.5 }) + '"/>' : '');
    },
    sun: function (x, y, r) {
      var h = '', i;
      for (i = 0; i < 12; i++) { var a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); h += 'M' + (x + c * (r + 5)).toFixed(1) + ' ' + (y + s * (r + 5)).toFixed(1) + 'L' + (x + c * (r + (i % 2 ? 11 : 15))).toFixed(1) + ' ' + (y + s * (r + (i % 2 ? 11 : 15))).toFixed(1); }
      return '<path d="' + h + '" stroke="#f0a92b" stroke-width="3" stroke-linecap="round"/><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + S.kf.grad('r', ['#fff6c2', '#ffd447', '#f4a92a'], { cx: 0.4, cy: 0.38, r: 0.7 }) + '" stroke="#c9861a" stroke-width="1.5"/>';
    },
    /* gomolyfelhő: (x, y) a felhő alja-közepe, s méret (1 = kb. 80 széles); c: alapszín */
    cloud: function (x, y, s, c) {
      s = s || 1; c = c || '#ffffff';
      var d = 'M' + (x - 40 * s) + ' ' + y + ' C' + (x - 52 * s) + ' ' + y + ' ' + (x - 52 * s) + ' ' + (y - 18 * s) + ' ' + (x - 36 * s) + ' ' + (y - 18 * s) +
        ' C' + (x - 36 * s) + ' ' + (y - 36 * s) + ' ' + (x - 12 * s) + ' ' + (y - 40 * s) + ' ' + (x - 4 * s) + ' ' + (y - 28 * s) +
        ' C' + (x + 2 * s) + ' ' + (y - 46 * s) + ' ' + (x + 32 * s) + ' ' + (y - 44 * s) + ' ' + (x + 32 * s) + ' ' + (y - 22 * s) +
        ' C' + (x + 50 * s) + ' ' + (y - 24 * s) + ' ' + (x + 54 * s) + ' ' + y + ' ' + (x + 40 * s) + ' ' + y + ' Z';
      return '<path d="' + d + '" fill="' + S.kf.grad('l', [c, mix(c, -0.16)]) + '" stroke="#5b6670" stroke-width="1.3" stroke-linejoin="round"/>';
    },
    /* ember (szemből), talppont (x, y), magasság h; o: { c: felső ruha, p: nadrág, skin, hair, arm: 'up' (integet) } */
    human: function (x, y, h, o) {
      o = o || {};
      var c = o.c || '#4f86c6', p = o.p || '#3d4a66', sk = o.skin || '#f1c7a1', hr = o.hair || '#5a3b22', k = h / 100, I = '#2b2b2b';
      var g = '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(3) + ')" stroke="' + I + '" stroke-width="' + (1.5 / k).toFixed(2) + '" stroke-linejoin="round">';
      g += '<path d="M-10 -50 L-11 -3 L-2 -3 L-1 -38 L1 -38 L2 -3 L11 -3 L10 -50 Z" fill="' + S.kf.body(p) + '"/>' +
        '<path d="M-12 -3 h11 v3 h-13 Z M1 -3 h11 l2 3 h-13 Z" fill="#3a2a20"/>' +
        (o.arm === 'up' ? '<path d="M11 -80 C18 -84 22 -96 24 -106 L19 -107 C17 -98 14 -90 9 -86 Z" fill="' + c + '"/><circle cx="22" cy="-109" r="3.4" fill="' + sk + '"/>'
          : '<path d="M11 -80 C16 -76 16 -62 16 -48 L11 -48 C11 -60 10 -70 8 -74 Z" fill="' + S.kf.body(c) + '"/><circle cx="13.5" cy="-45" r="3.3" fill="' + sk + '"/>') +
        '<path d="M-11 -80 C-16 -76 -16 -62 -16 -48 L-11 -48 C-11 -60 -10 -70 -8 -74 Z" fill="' + S.kf.body(c) + '"/><circle cx="-13.5" cy="-45" r="3.3" fill="' + sk + '"/>' +
        '<path d="M-6 -84 C-10 -84 -12 -80 -12 -76 L-11 -48 L11 -48 L12 -76 C12 -80 10 -84 6 -84 Z" fill="' + S.kf.body(c) + '"/>' +
        '<rect x="-2.5" y="-89" width="5" height="6" fill="' + sk + '" stroke="none"/>' +
        '<ellipse cx="0" cy="-95" rx="7" ry="8" fill="' + S.kf.ball(sk, { k: 0.25 }) + '"/>' +
        '<path d="M-7.2 -95 C-8 -103 -3 -105 0 -105 C5 -105 8 -102 7.2 -96 C5 -100 -2 -101 -7.2 -95 Z" fill="' + hr + '"/></g>';
      return g;
    },
    /* fa: (x, y) a törzs alja, s méret (1 = kb. 60 magas); kind: 'lomb' | 'fenyo' */
    tree: function (x, y, s, kind) {
      s = s || 1;
      var T = 'translate(' + x + ' ' + y + ') scale(' + s + ')';
      if (kind === 'fenyo') return '<g transform="' + T + '" stroke="#2b2b2b" stroke-width="' + (1.3 / s).toFixed(2) + '"><rect x="-3" y="-10" width="6" height="10" fill="#7a5233"/><path d="M0 -62 L14 -36 L8 -37 L20 -16 L12 -17 L24 -8 L-24 -8 L-12 -17 L-20 -16 L-8 -37 L-14 -36 Z" fill="' + S.kf.grad('l', ['#5f9a58', '#2f6b3a'], { x1: 0, x2: 1, y2: 0 }) + '"/></g>';
      return '<g transform="' + T + '" stroke="#2b2b2b" stroke-width="' + (1.3 / s).toFixed(2) + '"><path d="M-3 0 L-2 -24 L-8 -32 L-6 -33 L0 -27 L5 -36 L7 -35 L2 -24 L3 0 Z" fill="#7a5233"/>' +
        '<path d="M-18 -30 C-30 -32 -30 -50 -18 -50 C-18 -62 -2 -66 4 -58 C14 -64 28 -56 22 -44 C32 -38 26 -24 14 -28 C8 -20 -10 -22 -18 -30 Z" fill="' + S.kf.ball('#6aa84f', { k: 0.3 }) + '"/></g>';
    },
    svg: function (inner, alt, vb) {
      /* a rajz közben K.grad / K.pat stb. által kért definíciók ide kerülnek (egyedi id-vel) */
      var d = flushDefs();
      return '<svg viewBox="' + (vb || '0 0 400 300') + '" class="kf-svg" role="img" aria-label="' + xesc(alt || '') + '" xmlns="http://www.w3.org/2000/svg">' + d + inner + '</svg>';
    },
    defs: function () { return flushDefs(); },
    t: function (x, y, s, o) {
      o = o || {};
      var size = o.s || 13;
      return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + (o.a || 'middle') + '"' + (o.w ? ' font-weight="' + o.w + '"' : '') +
        ' fill="' + (o.c || '#1d1d1d') + '"' + (o.h === false || /^#(f{3}|f{6})$/i.test(o.c || '') ? '' : ' class="kf-tx"') + '>' + lines(x, y, s, size) + '</text>';
    },
    lab: function (x1, y1, x2, y2, s, anchor) {
      var a = anchor || (x2 < x1 ? 'end' : 'start'), dx = a === 'start' ? 3 : a === 'end' ? -3 : 0, dy = a === 'middle' ? (y2 < y1 ? -4 : 13) : 4;
      /* több soros, középre igazított címke: a blokk a vezetővonal végétől elfelé nő (felfelé mutató vonalnál az utolsó sor alja, lefelé mutatónál az első sor teteje van a vonal végénél) */
      var nl = String(s).split('\n').length;
      if (a === 'middle' && nl > 1) dy += (y2 < y1 ? -1 : 1) * Math.round(12.5 * 1.15) * (nl - 1) / 2;
      return '<g class="kf-lab"><line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#1d1d1d" stroke-width="1"/>' +
        '<circle cx="' + x1 + '" cy="' + y1 + '" r="2.4" fill="#1d1d1d"/>' +
        '<text x="' + (x2 + dx) + '" y="' + (y2 + dy) + '" font-size="12.5" text-anchor="' + a + '" fill="#1d1d1d" class="kf-lb">' + lines(x2 + dx, y2 + dy, s, 12.5) + '</text></g>';
    },
    /* Vázlatos Magyarország-térkép (határ, Duna, Tisza, Balaton) jelölt helyekkel.
     * marks: [{ lon, lat, t: 'Eger', a: 'start'|'end'|'middle', c: '#c0392b' }]; vissza: SVG belső rész a 400×300-as rajzlapra. */
    huMap: function (marks, o) {
      o = o || {};
      var P = function (lon, lat) { return [(20 + (lon - 16) * 52).toFixed(1), (40 + (48.7 - lat) * 76).toFixed(1)]; };
      var path = function (pts, close) { return pts.map(function (p, i) { var q = P(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ') + (close ? ' Z' : ''); };
      var border = [[16.11, 46.87], [16.42, 47.0], [16.48, 47.42], [16.7, 47.74], [17.07, 48.02], [17.25, 48.0], [17.8, 47.75], [18.75, 47.8], [18.85, 48.05], [19.6, 48.25], [20.25, 48.25], [20.5, 48.53], [21.1, 48.5], [21.6, 48.55], [22.15, 48.4], [22.9, 47.97], [22.3, 47.75], [21.95, 47.35], [21.6, 46.9], [21.3, 46.55], [20.75, 46.17], [20.26, 46.12], [19.6, 46.17], [18.85, 45.92], [18.4, 45.75], [17.6, 45.95], [17.25, 46.25], [16.85, 46.43], [16.6, 46.47], [16.3, 46.7]];
      var duna = [[17.07, 48.02], [17.8, 47.75], [18.75, 47.8], [18.95, 47.78], [19.05, 47.6], [19.05, 47.35], [18.95, 46.95], [18.9, 46.4], [18.85, 45.92]];
      var tisza = [[22.1, 48.38], [21.5, 48.15], [21.05, 47.65], [20.45, 47.45], [20.2, 47.1], [20.15, 46.6], [20.2, 46.15]];
      var b1 = P(17.3, 46.72), b2 = P(18.15, 47.02);
      var h = '<path d="' + path(border, true) + '" fill="' + (o.fill || '#e9f0d8') + '" stroke="#333" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="' + path(duna) + '" fill="none" stroke="#3b7fc4" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="' + path(tisza) + '" fill="none" stroke="#3b7fc4" stroke-width="2.2" stroke-linecap="round"/>' +
        '<line x1="' + b1[0] + '" y1="' + b1[1] + '" x2="' + b2[0] + '" y2="' + b2[1] + '" stroke="#3b7fc4" stroke-width="7" stroke-linecap="round"/>';
      if (o.names !== false) h += S.kf.t(+P(18.6, 46.2)[0], +P(18.6, 46.2)[1], 'Duna', { s: 11, c: '#1f5f9e' }) + S.kf.t(+P(20.55, 46.55)[0], +P(20.55, 46.55)[1], 'Tisza', { s: 11, c: '#1f5f9e' }) + S.kf.t(+P(17.75, 46.6)[0], +P(17.75, 46.6)[1], 'Balaton', { s: 11, c: '#1f5f9e' });
      (marks || []).forEach(function (m) {
        var q = P(m.lon, m.lat), a = m.a || 'start', dx = a === 'start' ? 8 : a === 'end' ? -8 : 0, dy = a === 'middle' ? -9 : 4;
        h += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="5" fill="' + (m.c || '#c0392b') + '" stroke="#fff" stroke-width="1.5"/>' + S.kf.t(+q[0] + dx, +q[1] + dy, m.t, { s: 12.5, a: a, w: 700 });
      });
      return h;
    }
  };

  /* ---------- tárolás ---------- */
  function st() { var d = S.store.get(KEY, null) || {}; d.seen = d.seen || {}; d.quiz = d.quiz || {}; d.stickers = d.stickers || {}; d.pos = d.pos || {}; return d; }
  function save(fn) { var d = st(); fn(d); S.store.set(KEY, d); return d; }
  function today() { return new Date().toISOString().slice(0, 10); }

  /* ---------- oldalak összeállítása ---------- */
  function build(f) {
    var pages = [{ kind: 'cover' }, { kind: 'toc' }];
    (f.pages || []).forEach(function (p, i) { pages.push({ kind: 'content', p: p, n: i }); });
    pages.push({ kind: 'quiz' }, { kind: 'end' });
    return pages;
  }
  function para(arr) { return (arr || []).map(function (t) { return '<p>' + S.inline(t) + '</p>'; }).join(''); }
  function art(svg, cap, big) { return svg ? '<figure class="kf-art' + (big ? ' kf-big' : '') + '">' + svg + (cap ? '<figcaption>' + S.inline(cap) + '</figcaption>' : '') + '</figure>' : ''; }
  function extraBox(p) {
    if (!p.extra) return '';
    if (S.level === 'egyetem') return '<div class="kf-extra"><b>🎓 Bővebben</b><p>' + S.inline(p.extra) + '</p></div>';
    return '<details class="kf-extra"><summary>🎓 Felnőtteknek: bővebben</summary><p>' + S.inline(p.extra) + '</p></details>';
  }
  function sticker(f, kind, earned, big) {
    var s = f.stickers && f.stickers[kind]; if (!s) return '';
    var col = f.color || '#3a6ea5', teeth = '';
    for (var i = 0; i < 24; i++) { var a = i * Math.PI / 12; teeth += '<circle cx="' + (50 + 46 * Math.cos(a)).toFixed(1) + '" cy="' + (50 + 46 * Math.sin(a)).toFixed(1) + '" r="5" fill="#fff" stroke="' + col + '" stroke-width="1.5"/>'; }
    return '<span class="kf-stk' + (earned ? ' on' : '') + (big ? ' big' : '') + '"><svg viewBox="0 0 100 100" role="img" aria-label="' + xesc(s.name) + '">' + teeth +
      '<circle cx="50" cy="50" r="45" fill="#fff" stroke="' + col + '" stroke-width="3"/><g transform="translate(50 50) scale(.78) translate(-50 -50)">' + s.svg + '</g></svg>' +
      '<b>' + esc(s.name) + '</b><small>' + (kind === 'read' ? '📖 végigolvasva' : '🧠 kvízben ≥ 4 jó válasz') + '</small></span>';
  }

  function pageHtml(f, pages, i, ctx) {
    var pg = pages[i], h = '', no = '<div class="kf-no">' + (i + 1) + '</div>';
    if (pg.kind === 'cover') {
      h = '<div class="kf-cover" style="--kf-c:' + esc(f.color || '#3a6ea5') + '"><div class="kf-series">Miért? Hogyan?</div><h2>' + esc(f.icon || '') + ' ' + esc(f.title) + '</h2>' +
        (f.cover ? '<div class="kf-art kf-cart">' + f.cover + '</div>' : '') + '<p>' + esc(f.blurb || '') + '</p><div class="kf-cmeta">' + pages.length + ' oldal · kvízzel és 2 matricával</div></div>';
      return '<section class="kf-page kf-pcover" data-i="' + i + '">' + h + '</section>';
    }
    if (pg.kind === 'toc') {
      h = '<h2 class="kf-h">📑 Tartalom</h2><ol class="kf-toc">' + pages.map(function (x, k) {
        if (x.kind === 'cover' || x.kind === 'toc') return '';
        var t = x.kind === 'quiz' ? '🧠 Mini-kvíz' : x.kind === 'end' ? '🏅 Matricák és még több' : x.p.title;
        return '<li><a href="#/fuzetek/' + f.id + '?p=' + (k + 1) + '" data-go="' + k + '"><span>' + esc(t) + '</span><i></i><b>' + (k + 1) + '</b></a></li>';
      }).join('') + '</ol><p class="kf-hint">👉 Lapozz a nyilakkal, a ← → billentyűkkel vagy húzással!</p>';
    } else if (pg.kind === 'content') {
      var p = pg.p, ty = p.type || 'kerdes';
      if (ty === 'kerdes') h = '<h2 class="kf-h kf-q"><span class="kf-qm">?</span>' + esc(p.title) + '</h2>' + para(p.text) + art(p.art, p.caption) + (p.tudtad ? '<div class="kf-tudtad"><b>💡 Tudtad?</b> ' + S.inline(p.tudtad) + '</div>' : '');
      else if (ty === 'abra') h = '<h2 class="kf-h">🔍 ' + esc(p.title) + '</h2>' + art(p.art, p.caption, true) + para(p.text) + (p.tudtad ? '<div class="kf-tudtad"><b>💡 Tudtad?</b> ' + S.inline(p.tudtad) + '</div>' : '');
      else if (ty === 'tudtad') h = '<h2 class="kf-h">💡 ' + esc(p.title) + '</h2>' + para(p.text) + (p.art ? art(p.art, p.caption) : '') + '<div class="kf-facts">' + (p.items || []).map(function (it) {
        return '<div class="kf-fact"><span class="kf-fi" aria-hidden="true">' + esc(it.icon || '💡') + '</span><p>' + S.inline(it.t) + '</p></div>'; }).join('') + '</div>';
      else if (ty === 'idovonal') h = '<h2 class="kf-h">⏳ ' + esc(p.title) + '</h2>' + para(p.text) + (p.art ? art(p.art, p.caption) : '') + '<ol class="kf-tl">' + (p.items || []).map(function (it) {
        return '<li><b>' + esc(it.y) + '</b><span>' + S.inline(it.t) + '</span></li>'; }).join('') + '</ol>';
      h += extraBox(p);
    } else if (pg.kind === 'quiz') {
      h = quizHtml(f, ctx);
    } else if (pg.kind === 'end') {
      var d = st();
      h = '<h2 class="kf-h">🏅 Matricák</h2><p>Minden füzetért két matrica jár: egy azért, ha <b>minden oldalt megnéztél</b>, egy pedig azért, ha a kvízben legalább <b>4 jó választ</b> adsz.</p>' +
        '<div class="kf-stks">' + sticker(f, 'read', d.stickers[f.id + ':read']) + sticker(f, 'quiz', d.stickers[f.id + ':quiz']) + '</div>' +
        '<p><a class="btn" href="#/fuzetek/matricak">🗂️ A matricaalbumom</a></p>' +
        (f.links && f.links.length ? '<h3 class="kf-h3">🔗 Nézz utána itt is!</h3><div class="kf-links">' + f.links.map(function (l) { return '<a class="chip" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('') + '</div>' : '') +
        (S.fuzetek.length < 2 ? '' : '<h3 class="kf-h3 kf-more">📚 Másik füzet?</h3><div class="kf-links kf-more">' + S.fuzetek.filter(function (x) { return x.id !== f.id; }).map(function (x) {
          return '<a class="chip" href="#/fuzetek/' + x.id + '">' + esc((x.icon || '') + ' ' + x.title) + '</a>'; }).join('') + '</div>');
    }
    return '<section class="kf-page kf-k-' + pg.kind + (pg.p ? ' kf-t-' + (pg.p.type || 'kerdes') : '') + '" data-i="' + i + '"><div class="kf-in">' + h + '</div>' + no + '</section>';
  }

  /* ---------- kvíz ---------- */
  function quizHtml(f, ctx) {
    var q = f.quiz || [], ans = ctx.ans, done = q.length && ans.filter(function (a) { return a != null; }).length === q.length;
    var good = 0; ans.forEach(function (a, k) { if (a === q[k].answer) good++; });
    var best = st().quiz[f.id];
    return '<h2 class="kf-h">🧠 Mini-kvíz</h2><p class="kf-muted">' + q.length + ' kérdés, mindegyikre egy jó válasz van. Jó válaszonként ' + PTS + ' pont jár.' + (best != null ? ' Eddigi legjobb: <b>' + best + ' / ' + q.length + '</b>.' : '') + '</p>' +
      q.map(function (x, k) {
        var a = ans[k];
        return '<div class="kf-qz' + (a != null ? (a === x.answer ? ' ok' : ' bad') : '') + '"><p class="kf-qq"><b>' + (k + 1) + '.</b> ' + S.inline(x.q) + '</p><div class="kf-opts">' +
          x.options.map(function (o, j) {
            var cls = a == null ? '' : j === x.answer ? ' right' : j === a ? ' wrong' : ' dim';
            return '<button type="button" class="kf-opt' + cls + '" data-q="' + k + '" data-o="' + j + '"' + (a != null ? ' disabled' : '') + '><span>' + 'ABCD'.charAt(j) + '</span>' + S.inline(String(o)) + '</button>';
          }).join('') + '</div>' + (a != null ? '<p class="kf-exp">' + (a === x.answer ? '✅ Igen! ' : '❌ Nem egészen. ') + S.inline(x.explain || '') + '</p>' : '') + '</div>';
      }).join('') +
      (done ? '<div class="kf-result"><div class="kf-big-n">' + (good * PTS) + ' pont</div><p>' + good + ' / ' + q.length + ' jó válasz. ' +
        (good === q.length ? '🌟 Hibátlan! Igazi kis tudós vagy!' : good >= 4 ? '🎉 Nagyon ügyes! Megszerezted a kvízmatricát!' : '💪 Lapozz vissza, olvasd el újra, és próbáld meg még egyszer!') + '</p>' +
        '<button type="button" class="btn" data-again="1">🔁 Újra</button></div>' : '');
  }

  /* ---------- felolvasás ---------- */
  var tts = { on: false, gen: 0, btn: null };
  var hasTTS = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  function pageText(f, pages, i) {
    var pg = pages[i];
    if (pg.kind === 'cover') return f.title + '. ' + (f.blurb || '');
    if (pg.kind === 'toc') return 'Tartalom. ' + pages.map(function (x, k) { return x.kind === 'content' ? (k + 1) + '. oldal: ' + x.p.title + '.' : ''; }).join(' ');
    if (pg.kind === 'quiz') return 'Mini-kvíz. ' + (f.quiz || []).map(function (x, k) { return (k + 1) + '. kérdés: ' + x.q + ' ' + x.options.map(function (o, j) { return 'ABCD'.charAt(j) + ': ' + o + '.'; }).join(' '); }).join(' ');
    if (pg.kind === 'end') return 'Matricák. Minden füzetért két matrica jár: egy a végigolvasásért, egy a kvízért.';
    var p = pg.p;
    if (p.read) return p.read;
    var t = [p.title].concat(p.text || []);
    if (p.caption) t.push('A képen: ' + p.caption);
    (p.items || []).forEach(function (it) { t.push((it.y ? it.y + ': ' : '') + it.t); });
    if (p.tudtad) t.push('Tudtad? ' + p.tudtad);
    if (p.extra && S.level === 'egyetem') t.push('Bővebben: ' + p.extra);
    return t.join(' \n');
  }
  function clean(t) {
    t = String(t).replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1').replace(/\*\*/g, '');
    if (S.hangos && S.hangos.toSpeech) { try { t = S.hangos.toSpeech(t); } catch (e) { /* */ } }
    return t;
  }
  function split(t) {
    if (S.hangos && S.hangos.chunks) { try { return S.hangos.chunks(t); } catch (e) { /* */ } }
    return String(t).match(/[^.!?]+[.!?]*/g) || [String(t)];
  }
  function voice() {
    try {
      var all = speechSynthesis.getVoices() || [], want = (S.store.get('hangos', {}) || {}).voice;
      return all.filter(function (v) { return v.voiceURI === want; })[0] || all.filter(function (v) { return /^hu/i.test(v.lang); })[0] || null;
    } catch (e) { return null; }
  }
  function ttsStop() { tts.gen++; tts.on = false; if (hasTTS) { try { speechSynthesis.cancel(); } catch (e) { /* */ } } if (tts.btn) tts.btn.innerHTML = '🔊 Felolvasás'; }
  function ttsPlay(text) {
    if (!hasTTS) { alert('Ez a böngésző nem tud felolvasni. Próbáld Chrome-, Edge- vagy Safari-böngészőben.'); return; }
    ttsStop(); tts.on = true; var g = tts.gen, parts = split(clean(text)), k = 0, v = voice(), rate = ((S.store.get('hangos', {}) || {}).rate || 1) * 0.92;
    if (tts.btn) tts.btn.innerHTML = '⏹ Állj';
    function next() {
      if (g !== tts.gen) return;
      if (k >= parts.length) { ttsStop(); return; }
      var u = new SpeechSynthesisUtterance(parts[k++]); u.lang = v ? v.lang : 'hu-HU'; if (v) u.voice = v; u.rate = rate;
      u.onend = next; u.onerror = function (e) { if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; next(); };
      tts.u = u; try { speechSynthesis.speak(u); } catch (e) { ttsStop(); }
    }
    next();
  }
  if (window.addEventListener) window.addEventListener('hashchange', function () {
    if (tts.on) ttsStop();
    if (!/^#\/fuzetek\/[^/?]+\/nyomtat/.test(location.hash)) { var el = document.getElementById('kf-page-style'); if (el) el.remove(); }
  });

  /* ---------- matrica-felugró ---------- */
  function award(f, kind) {
    var key = f.id + ':' + kind;
    if (st().stickers[key]) return false;
    save(function (d) { d.stickers[key] = today(); });
    var ov = document.createElement('div'); ov.className = 'kf-pop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Új matrica');
    ov.innerHTML = '<div class="kf-popin"><div class="kf-popt">🎉 Új matrica!</div>' + sticker(f, kind, true, true) + '<p>' + (kind === 'read' ? 'Végigolvastad a füzetet!' : 'Szuper kvízeredmény!') + '</p>' +
      '<div class="kf-poprow"><a class="btn" href="#/fuzetek/matricak">🗂️ Album</a><button type="button" class="btn primary">Szuper! 👍</button></div></div>';
    document.body.appendChild(ov);
    var back = document.activeElement;
    function close() { ov.remove(); document.removeEventListener('keydown', esc1, true); if (back && document.body.contains(back)) back.focus(); }
    /* billentyűzet: a fókusz a gombra kerül, Esc bezár, a Tab a két gomb között marad */
    function esc1(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') { var fs = ov.querySelectorAll('a, button'), a0 = fs[0], a1 = fs[fs.length - 1]; if (e.shiftKey && document.activeElement === a0) { e.preventDefault(); a1.focus(); } else if (!e.shiftKey && document.activeElement === a1) { e.preventDefault(); a0.focus(); } else if (!ov.contains(document.activeElement)) { e.preventDefault(); a1.focus(); } }
    }
    document.addEventListener('keydown', esc1, true);
    setTimeout(function () { var pb = ov.querySelector('button'); if (pb) pb.focus(); }, 30);
    ov.querySelector('button').addEventListener('click', close);
    ov.querySelector('a').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    return true;
  }

  /* ---------- polc ---------- */
  function progress(f) {
    var d = st(), n = build(f).length, seen = (d.seen[f.id] || []).length;
    return { n: n, seen: Math.min(seen, n), best: d.quiz[f.id], read: !!d.stickers[f.id + ':read'], quiz: !!d.stickers[f.id + ':quiz'] };
  }
  function countStickers() {
    var d = st(), have = 0, all = 0;
    S.fuzetek.forEach(function (f) { ['read', 'quiz'].forEach(function (k) { if (f.stickers && f.stickers[k]) { all++; if (d.stickers[f.id + ':' + k]) have++; } }); });
    return { have: have, all: all };
  }
  function shelf(main) {
    var c = countStickers();
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Képes füzetek</span></nav>' +
      '<h1>📚 Miért? Hogyan? – képes füzetek</h1><p class="lead">Lapozható, rajzos füzetek kíváncsi gyerekeknek (és felnőtteknek). Minden füzet végén mini-kvíz vár, és matricákat gyűjthetsz az albumodba!</p>' +
      '<p class="kf-shelfbar"><a class="btn primary kf-bigbtn" href="#/fuzetek/matricak">🗂️ Matricaalbum <b>' + c.have + ' / ' + c.all + '</b></a></p>' +
      '<div class="kf-shelf">' + S.fuzetek.map(function (f) {
        var p = progress(f);
        return '<a class="kf-cbook" href="#/fuzetek/' + f.id + '" style="--kf-c:' + esc(f.color || '#3a6ea5') + '"><div class="kf-spine"></div><div class="kf-cface"><div class="kf-series">Miért? Hogyan?</div>' +
          '<h2>' + esc(f.icon || '') + ' ' + esc(f.title) + '</h2>' + (f.cover ? '<div class="kf-cimg">' + f.cover + '</div>' : '') + '</div>' +
          '<div class="kf-cinfo"><p>' + esc(f.blurb || '') + '</p><div class="kf-bar"><i style="width:' + Math.round(100 * p.seen / p.n) + '%"></i></div>' +
          '<small>' + (p.seen ? p.seen + ' / ' + p.n + ' oldal megnézve' : p.n + ' oldal') + (p.best != null ? ' · kvíz: ' + p.best + '/5' : '') + ' · matrica: ' + ((p.read ? 1 : 0) + (p.quiz ? 1 : 0)) + '/2' + '</small></div></a>';
      }).join('') + '</div>' +
      '<p class="kf-muted" style="margin-top:18px">🖨️ Minden füzet kinyomtatható A5-ös füzetként is (a füzetben: „Nyomtatás”).</p>';
    return true;
  }

  /* ---------- matricaalbum ---------- */
  function album(main) {
    var d = st(), c = countStickers();
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/fuzetek">Képes füzetek</a><span>›</span><span>Matricaalbum</span></nav>' +
      '<h1>🗂️ Matricaalbumom</h1><p class="lead">' + c.have + ' / ' + c.all + ' matrica. Olvasd végig a füzeteket, és töltsd ki a kvízeket!</p>' +
      '<div class="kf-bar kf-albar"><i style="width:' + (c.all ? Math.round(100 * c.have / c.all) : 0) + '%"></i></div>' +
      '<div class="kf-album">' + S.fuzetek.map(function (f) {
        return '<div class="kf-alrow" style="--kf-c:' + esc(f.color || '#3a6ea5') + '"><h2><a href="#/fuzetek/' + f.id + '">' + esc((f.icon || '') + ' ' + f.title) + '</a></h2><div class="kf-stks">' +
          sticker(f, 'read', d.stickers[f.id + ':read']) + sticker(f, 'quiz', d.stickers[f.id + ':quiz']) + '</div></div>';
      }).join('') + '</div>';
    return true;
  }

  /* ---------- nyomtatható A5 ---------- */
  function printView(main, f) {
    var pages = build(f), ctx = { ans: [] };
    var el = document.getElementById('kf-page-style');
    if (!el) { el = document.createElement('style'); el.id = 'kf-page-style'; document.head.appendChild(el); }
    el.textContent = '@page { size: A5; margin: 9mm 9mm 11mm; }';
    var body = pages.map(function (pg, i) {
      if (pg.kind === 'quiz') {
        return '<section class="kf-page kf-k-quiz" data-i="' + i + '"><div class="kf-in"><h2 class="kf-h">🧠 Mini-kvíz</h2><p class="kf-muted">Karikázd be a jó választ! Mindegyik kérdésre egy jó válasz van.</p>' + (f.quiz || []).map(function (x, k) {
          return '<div class="kf-qz"><p class="kf-qq"><b>' + (k + 1) + '.</b> ' + S.inline(x.q) + '</p><ol class="kf-popts">' + x.options.map(function (o, j) { return '<li><b>' + 'ABCD'.charAt(j) + '</b> ' + S.inline(String(o)) + '</li>'; }).join('') + '</ol></div>';
        }).join('') + '<p class="kf-sol">Megoldás: ' + (f.quiz || []).map(function (x, k) { return (k + 1) + '–' + 'ABCD'.charAt(x.answer); }).join(', ') + '</p></div><div class="kf-no">' + (i + 1) + '</div></section>';
      }
      return pageHtml(f, pages, i, ctx);
    }).join('');
    main.innerHTML = '<nav class="crumbs kf-noprint"><a href="#/">Kezdőlap</a><span>›</span><a href="#/fuzetek">Képes füzetek</a><span>›</span><a href="#/fuzetek/' + f.id + '">' + esc(f.title) + '</a><span>›</span><span>Nyomtatás</span></nav>' +
      '<div class="kf-noprint kf-ptools"><h1>🖨️ ' + esc(f.title) + ' – nyomtatható A5-ös füzet</h1><p class="lead">' + pages.length + ' oldal, A5-ös méretben. Fekete-fehér nyomtatón is olvasható. Tipp: a nyomtatási ablakban válaszd az „A5” papírt, vagy A4-re „2 oldal laponként”.</p>' +
      '<p><button type="button" class="btn primary kf-bigbtn" id="kf-print">🖨️ Nyomtatás / mentés PDF-be</button> <a class="btn" href="#/fuzetek/' + f.id + '">📖 Vissza a füzethez</a></p></div>' +
      '<div class="kf-print">' + body + '</div>';
    main.querySelectorAll('.kf-print details').forEach(function (x) { x.open = true; });
    /* a sok füzet listája nyomtatásban nem fér a végoldalra – ott elhagyjuk */
    main.querySelectorAll('.kf-print .kf-more').forEach(function (x) { x.parentNode.removeChild(x); });
    main.querySelector('#kf-print').addEventListener('click', function () { window.print(); });
    return true;
  }

  /* ---------- a lapozható könyv ---------- */
  function book(main, f, params) {
    var pages = build(f), ctx = { ans: (f.quiz || []).map(function () { return null; }) };
    var d0 = st(), cur = params && params.p ? Math.max(0, Math.min(pages.length - 1, (+params.p || 1) - 1)) : Math.min(d0.pos[f.id] || 0, pages.length - 1);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function dual() { return window.innerWidth >= 900; }
    function spreadStart(i) { return dual() ? i - (i % 2) : i; }
    cur = spreadStart(cur);
    main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/fuzetek">Képes füzetek</a><span>›</span><span>' + esc(f.title) + '</span></nav><h1 class="sr-only">' + esc(f.title) + '</h1>' +
      '<div class="kf-bar-top"><button type="button" class="btn kf-bigbtn" id="kf-read">🔊 Felolvasás</button>' +
      '<button type="button" class="btn" id="kf-tocbtn">📑 Tartalom</button><a class="btn" href="#/fuzetek/' + f.id + '/nyomtat">🖨️ Nyomtatás</a><a class="btn" href="#/fuzetek/matricak">🗂️ Matricák</a></div>' +
      '<div class="kf-stage" tabindex="-1"><button type="button" class="kf-arrow kf-prev" aria-label="Előző oldal">‹</button><div class="kf-spread" aria-live="polite"></div><button type="button" class="kf-arrow kf-next" aria-label="Következő oldal">›</button></div>' +
      '<div class="kf-nav"><button type="button" class="btn kf-bigbtn kf-prev">◀ Vissza</button><span class="kf-pnum"></span><button type="button" class="btn primary kf-bigbtn kf-next">Tovább ▶</button></div>' +
      '<div class="kf-dots"></div>';
    var stage = main.querySelector('.kf-stage'), spread = main.querySelector('.kf-spread'), pnum = main.querySelector('.kf-pnum'), dots = main.querySelector('.kf-dots');
    tts.btn = main.querySelector('#kf-read');
    function visible() { return dual() ? [cur, cur + 1].filter(function (i) { return i < pages.length; }) : [cur]; }
    function markSeen() {
      var v = visible();
      var d = save(function (x) { var s = x.seen[f.id] || []; v.forEach(function (i) { if (s.indexOf(i) < 0) s.push(i); }); x.seen[f.id] = s; x.pos[f.id] = cur; });
      if ((d.seen[f.id] || []).length >= pages.length) award(f, 'read');
    }
    function render() {
      var v = visible(), ae = document.activeElement, keep = ae && main.contains(ae) ? (ae.dataset && ae.dataset.go != null && dots.contains(ae) ? '.kf-dots [data-go="' + ae.dataset.go + '"]' : ae.classList.contains('kf-next') || ae.classList.contains('kf-prev') ? ae : null) : null;
      spread.className = 'kf-spread' + (v.length > 1 ? ' two' : ' one') + (dual() && v.length === 1 ? ' last' : '');
      spread.innerHTML = v.map(function (i) { return pageHtml(f, pages, i, ctx); }).join('');
      pnum.textContent = v.map(function (i) { return i + 1; }).join('–') + ' / ' + pages.length;
      var seen = st().seen[f.id] || [];
      dots.innerHTML = pages.map(function (x, k) { return '<button type="button" data-go="' + k + '" class="' + (v.indexOf(k) >= 0 ? 'cur' : '') + (seen.indexOf(k) >= 0 ? ' seen' : '') + '" aria-label="' + (k + 1) + '. oldal"' + (v[0] === k ? ' aria-current="page"' : '') + '></button>'; }).join('');
      main.querySelectorAll('.kf-prev').forEach(function (b) { b.disabled = cur <= 0; });
      main.querySelectorAll('.kf-next').forEach(function (b) { b.disabled = cur + v.length >= pages.length; });
      bindPage();
      if (keep) {
        var ke = typeof keep === 'string' ? main.querySelector(keep) : keep;
        if (ke && ke.disabled) ke = ke.parentNode.querySelector(ke.classList.contains('kf-next') ? '.kf-prev' : '.kf-next');
        if (ke && !ke.disabled) ke.focus();
      }
    }
    function bindPage() {
      spread.querySelectorAll('[data-go]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); go(+a.dataset.go); }); });
      spread.querySelectorAll('.kf-opt').forEach(function (b) { b.addEventListener('click', function () { answer(+b.dataset.q, +b.dataset.o); }); });
      var ag = spread.querySelector('[data-again]'); if (ag) ag.addEventListener('click', function () { ctx.ans = ctx.ans.map(function () { return null; }); render(); });
    }
    function answer(k, o) {
      if (ctx.ans[k] != null) return;
      ctx.ans[k] = o;
      var q = f.quiz, all = ctx.ans.every(function (a) { return a != null; });
      var sc = spread.querySelector('.kf-k-quiz .kf-in'), top = sc ? sc.scrollTop : 0;
      render();
      var sc2 = spread.querySelector('.kf-k-quiz .kf-in'); if (sc2) sc2.scrollTop = top;
      var qz = spread.querySelectorAll('.kf-qz')[k], ex = qz && qz.querySelector('.kf-exp');
      if (ex) { ex.setAttribute('tabindex', '-1'); ex.focus({ preventScroll: true }); } /* a letiltott gombok helyett a visszajelzésre kerül a fókusz */
      if (all) {
        var good = 0; ctx.ans.forEach(function (a, j) { if (a === q[j].answer) good++; });
        save(function (x) { x.quiz[f.id] = Math.max(x.quiz[f.id] || 0, good); });
        if (S.classEvent) S.classEvent({ type: 'fuzet', gid: 'fuzetek', tid: f.id, sn: '📚 Képes füzetek', tn: f.title, correct: good, total: q.length, score: good * PTS, label: '📚 Képes füzet kvíz: ' + f.title, href: '#/fuzetek/' + f.id });
        if (good >= 4) award(f, 'quiz');
        var res = spread.querySelector('.kf-result'); if (res && res.scrollIntoView) res.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    function go(i, dir) {
      i = spreadStart(Math.max(0, Math.min(pages.length - 1, i)));
      if (i === cur) return;
      if (tts.on) ttsStop();
      dir = dir || (i > cur ? 1 : -1);
      if (!reduce) {
        var src = spread.querySelector(dir > 0 ? '.kf-page:last-child' : '.kf-page:first-child');
        if (src) {
          var r = src.getBoundingClientRect(), sr = stage.getBoundingClientRect(), cl = src.cloneNode(true);
          cl.className += ' kf-turn ' + (dir > 0 ? 'fwd' : 'back');
          cl.style.left = (r.left - sr.left) + 'px'; cl.style.top = (r.top - sr.top) + 'px'; cl.style.width = r.width + 'px'; cl.style.height = r.height + 'px';
          stage.appendChild(cl);
          setTimeout(function () { cl.remove(); }, 520);
        }
      }
      cur = i; render(); markSeen();
      if (!dual() && stage.getBoundingClientRect().top < 0) stage.scrollIntoView({ block: 'start' });
    }
    function step(dir) { go(cur + dir * (dual() ? 2 : 1), dir); }
    main.querySelectorAll('.kf-prev').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    main.querySelectorAll('.kf-next').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
    dots.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
    main.querySelector('#kf-tocbtn').addEventListener('click', function () { go(1); });
    tts.btn.addEventListener('click', function () {
      if (tts.on) { ttsStop(); return; }
      ttsPlay(visible().map(function (i) { return pageText(f, pages, i); }).join(' \n'));
    });
    function key(e) {
      if (!document.body.contains(stage)) { document.removeEventListener('keydown', key); return; }
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
    }
    document.addEventListener('keydown', key);
    /* húzás / pöccintés */
    var sx = null, sy = 0, st0 = 0;
    stage.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st0 = Date.now(); }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx == null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - st0 < 900) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    var mx = null;
    stage.addEventListener('mousedown', function (e) { if (e.button === 0 && !e.target.closest('button,a,summary,input')) mx = e.clientX; });
    stage.addEventListener('mouseup', function (e) { if (mx == null) return; var dx = e.clientX - mx; mx = null; if (Math.abs(dx) > 80) step(dx < 0 ? 1 : -1); });
    var wasDual = dual();
    function rs() { if (!document.body.contains(stage)) { window.removeEventListener('resize', rs); return; } if (dual() !== wasDual) { wasDual = dual(); cur = spreadStart(cur); render(); } }
    window.addEventListener('resize', rs);
    render(); markSeen();
    return true;
  }

  S.addRoute('fuzetek', { title: 'Képes füzetek', nav: '', page: function (main, rest, params) {
    if (!rest || !rest[0]) return shelf(main);
    if (rest[0] === 'matricak') return album(main);
    var f = byId(rest[0]); if (!f) return false;
    if (rest[1] === 'nyomtat') return printView(main, f);
    return book(main, f, params);
  } });
})();
