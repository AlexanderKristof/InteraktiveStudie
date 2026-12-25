/* MiTudi – 🌍 Földrajzi térképjáték.
 * Saját, egyszerűsített SVG-térképek valós koordinátákból (Natural Earth, közkincs – data/terkep-geo.js).
 * Térképek: Európa országai, a világ országai (kontinensenként is), Magyarország megyéi, magyar és európai
 * folyók / tavak / hegységek. Játékmódok: Hol van? · Mi ez? · Fővárosok párosítása · Térképes tipp · Időre · Felfedező.
 * Útvonalak: #/terkep  ·  #/terkep/<mód>?m=<térkép>   (mód: holvan, mieza, fovaros, tipp, verseny, felfedez)
 *
 * Újrahasználható motor (pl. a későbbi online „Dühöngő” módhoz):
 *   S.mapGuess = { maps, render(container, mapId, opts), distanceKm(a, b), score(km, maxKm), questions, item(mapId, id), ready(cb) }
 *   – a, b: [hosszúság, szélesség] fokban; distanceKm: gömbi (haversine) távolság km-ben, R = 6371 km
 *   – score(km, maxKm): 0–1000 pont, 10-re kerekítve; telitalálat (≈0 km) = 1000
 *   – render(...) egy vezérlőt ad vissza: { pick, distanceTo(id, ll), highlight, mark, line, focus, reset, clearMarks, destroy, … }
 *     opts: { onPick(ll, info), labels, quizOnly, hide: ['p', 'tiny'], height } – 'tiny': a mikroállamok jelölőköre se – info: { x, y, id (a bökött terület), tiny } */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var W = 1000, R_EARTH = 6371, RAD = Math.PI / 180;
  function hyp(a, b) { return Math.sqrt(a * a + b * b); }

  /* ---------------------------------------------------------------- dekódolás */
  var ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', DEC = {};
  for (var ai = 0; ai < ALPH.length; ai++) DEC[ALPH.charAt(ai)] = ai;
  function decRing(s, q) {
    var out = [], x = 0, y = 0, i = 0, n = s.length;
    while (i < n) {
      for (var k = 0; k < 2; k++) {
        var z = 0, sh = 0, c;
        do { c = DEC[s.charAt(i++)]; z += (c & 31) * Math.pow(2, sh); sh += 5; } while (c & 32 && i < n);
        var v = (z % 2) ? -(z + 1) / 2 : z / 2;
        if (k === 0) x += v; else y += v;
      }
      out.push([x / q, y / q]);
    }
    return out;
  }
  function decGeom(s, q) { return s ? s.split(' ').map(function (r) { return decRing(r, q); }) : []; }

  /* ---------------------------------------------------------------- vetületek */
  function miller() {
    return {
      f: function (lon, lat) { var la = Math.max(-85, Math.min(85, lat)) * RAD; return [lon * RAD, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * la))]; },
      i: function (x, y) { return [x / RAD, (2.5 * Math.atan(Math.exp(0.8 * y)) - 0.625 * Math.PI) / RAD]; },
      cosc: function () { return 1; }
    };
  }
  function laea(lon0, lat0) {
    var l0 = lon0 * RAD, p0 = lat0 * RAD, sp0 = Math.sin(p0), cp0 = Math.cos(p0);
    return {
      f: function (lon, lat) {
        var l = lon * RAD - l0, p = lat * RAD, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
        var k = Math.sqrt(2 / Math.max(1e-9, 1 + sp0 * sp + cp0 * cp * cl));
        return [k * cp * Math.sin(l), k * (cp0 * sp - sp0 * cp * cl)];
      },
      i: function (x, y) {
        var r = Math.sqrt(x * x + y * y);
        if (r < 1e-12) return [lon0, lat0];
        var c = 2 * Math.asin(Math.min(1, r / 2)), sc = Math.sin(c), cc = Math.cos(c);
        var lat = Math.asin(cc * sp0 + y * sc * cp0 / r), lon = l0 + Math.atan2(x * sc, r * cp0 * cc - y * sp0 * sc);
        lon = lon / RAD; while (lon > 180) lon -= 360; while (lon < -180) lon += 360;
        return [lon, lat / RAD];
      },
      cosc: function (lon, lat) { var p = lat * RAD; return sp0 * Math.sin(p) + cp0 * Math.cos(p) * Math.cos(lon * RAD - l0); }
    };
  }

  /* ---------------------------------------------------------------- térképek */
  var KONT = { eu: S.t('Európa'), as: S.t('Ázsia'), af: S.t('Afrika'), na: S.t('Észak- és Közép-Amerika'), sa: S.t('Dél-Amerika'), oc: S.t('Óceánia') };
  var MAPS = {
    europa: { t: S.t('Európa országai'), ico: '🇪🇺', layer: 'eu', proj: [15, 52], view: [-24, 34, 47, 71], maxKm: 1200, kind: 'orszag', caps: S.t('Fővárosok') },
    vilag: { t: S.t('A világ országai'), ico: '🌍', layer: 'world', proj: 'miller', view: [-180, -57, 180, 83], maxKm: 4000, kind: 'orszag', caps: S.t('Fővárosok') },
    afrika: { t: S.t('Afrika országai'), ico: '🦁', layer: 'world', proj: [18, 3], view: [-19, -36, 53, 38], maxKm: 2500, kind: 'orszag', kont: 'af', caps: S.t('Fővárosok') },
    azsia: { t: S.t('Ázsia országai'), ico: '🐼', layer: 'world', proj: [88, 32], view: [26, -11, 148, 56], maxKm: 3000, kind: 'orszag', kont: 'as', caps: S.t('Fővárosok') },
    amerika: { t: S.t('Észak- és Közép-Amerika'), ico: '🦅', layer: 'world', proj: [-96, 38], view: [-168, 7, -52, 72], maxKm: 3000, kind: 'orszag', kont: 'na', caps: S.t('Fővárosok') },
    delamerika: { t: S.t('Dél-Amerika országai'), ico: '🦙', layer: 'world', proj: [-60, -22], view: [-84, -56, -33, 13], maxKm: 2500, kind: 'orszag', kont: 'sa', caps: S.t('Fővárosok') },
    oceania: { t: S.t('Óceánia országai'), ico: '🦘', layer: 'world', proj: [155, -18], view: [110, -48, 192, 12], maxKm: 3000, kind: 'orszag', kont: 'oc', caps: S.t('Fővárosok') },
    magyarorszag: { t: S.t('Magyarország megyéi'), ico: '🇭🇺', layer: 'hu', proj: [19.5, 47.2], view: [16.05, 45.72, 22.95, 48.6], maxKm: 200, kind: 'megye', caps: S.t('Megyeszékhelyek'), deco: true },
    huviz: { t: S.t('Magyarország vizei és hegyei'), ico: '🏞️', layer: 'huw', base: 'hu', proj: [19.5, 47.2], view: [15.9, 45.6, 23.1, 48.7], maxKm: 200, kind: 'termeszet' },
    euviz: { t: S.t('Európa folyói, tavai, hegyei'), ico: '🏔️', layer: 'euw', base: 'eu', proj: [15, 52], view: [-24, 34, 62, 71], maxKm: 1000, kind: 'termeszet' }
  };
  var MAP_ORDER = ['europa', 'vilag', 'afrika', 'azsia', 'amerika', 'delamerika', 'oceania', 'magyarorszag', 'huviz', 'euviz'];
  var KIND = { orszag: S.t('ország'), megye: 'megye', folyo: S.t('folyó'), to: S.t('tó'), hegyseg: S.t('hegység'), csucs: S.t('hegycsúcs') };
  function G() { return S.terkepGeo; }

  var cache = {};
  function prepMap(id) {
    if (cache[id]) return cache[id];
    var m = MAPS[id]; if (!m || !G()) return null;
    var P = m.proj === 'miller' ? miller() : laea(m.proj[0], m.proj[1]);
    var v = m.view, xs = [], ys = [], i;
    for (i = 0; i <= 24; i++) {
      var t = i / 24;
      [[v[0] + (v[2] - v[0]) * t, v[1]], [v[0] + (v[2] - v[0]) * t, v[3]], [v[0], v[1] + (v[3] - v[1]) * t], [v[2], v[1] + (v[3] - v[1]) * t]].forEach(function (p) {
        var q = P.f(p[0], p[1]); xs.push(q[0]); ys.push(q[1]);
      });
    }
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    if (m.proj !== 'miller') { /* az oldalak közepe kifelé ível – a téglalap a sarkokhoz és oldalközepekhez igazodjon */
      var c = [P.f(v[0], v[1]), P.f(v[2], v[1]), P.f(v[0], v[3]), P.f(v[2], v[3]), P.f((v[0] + v[2]) / 2, v[1]), P.f((v[0] + v[2]) / 2, v[3]), P.f(v[0], (v[1] + v[3]) / 2), P.f(v[2], (v[1] + v[3]) / 2)];
      x0 = Math.min.apply(null, c.map(function (p) { return p[0]; })); x1 = Math.max.apply(null, c.map(function (p) { return p[0]; }));
      y0 = Math.min.apply(null, c.map(function (p) { return p[1]; })); y1 = Math.max.apply(null, c.map(function (p) { return p[1]; }));
    }
    var sc = W / (x1 - x0), H = Math.round((y1 - y0) * sc);
    var M = { id: id, m: m, P: P, H: H, sc: sc };
    M.fwd = function (ll) { var q = P.f(ll[0], ll[1]); return [(q[0] - x0) * sc, (y1 - q[1]) * sc]; };
    M.inv = function (xy) { return P.i(xy[0] / sc + x0, y1 - xy[1] / sc); };
    var lim = m.proj === 'miller' ? -2 : Math.cos(100 * RAD);
    function build(it, q, layerKind) {
      var o = { id: it.id, n: it.n, k: it.k || layerKind, t: it.t || 'a', q: !!it.q, cap: it.cap, cp: it.cp, raw: it, kont: it.k };
      if (o.t === 'p') {
        o.p = it.p; o.xy = M.fwd(it.p); o.c = o.xy; o.bb = [o.xy[0], o.xy[1], o.xy[0], o.xy[1]];
        return o;
      }
      var lab = it.c || null;
      if (lab && P.cosc(lab[0], lab[1]) < lim) return null;
      var rings = [], bb = [1e9, 1e9, -1e9, -1e9];
      decGeom(it.g, q).forEach(function (r) {
        for (var j = 0; j < r.length; j++) if (P.cosc(r[j][0], r[j][1]) < lim) return;
        var pr = r.map(function (p) { var xy = M.fwd(p); if (xy[0] < bb[0]) bb[0] = xy[0]; if (xy[1] < bb[1]) bb[1] = xy[1]; if (xy[0] > bb[2]) bb[2] = xy[0]; if (xy[1] > bb[3]) bb[3] = xy[1]; return xy; });
        rings.push(pr);
      });
      if (!rings.length) { /* túl apró (pl. Vatikán a világtérképen): pontként, jelölőkörrel */
        if (!lab || o.t !== 'a') return null;
        var cc = M.fwd(lab); rings = [[cc, [cc[0] + 0.05, cc[1]], [cc[0], cc[1] + 0.05]]]; bb = [cc[0], cc[1], cc[0] + 0.05, cc[1] + 0.05];
      }
      o.rings = rings; o.bb = bb;
      o.d = rings.map(function (r) { return 'M' + r.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + (o.t === 'a' ? 'Z' : ''); }).join('');
      if (lab) o.c = M.fwd(lab);
      else { var r0 = rings[0]; o.c = r0[Math.floor(r0.length / 2)]; }
      if (it.cp) o.cxy = M.fwd(it.cp);
      o.tiny = o.t === 'a' && Math.max(bb[2] - bb[0], bb[3] - bb[1]) < 7;
      return o;
    }
    function layer(name, kind) {
      var L = G().layers[name], out = [];
      L.items.forEach(function (it) { var o = build(it, L.q, kind); if (o) out.push(o); });
      return { items: out, ctx: (L.ctx || []).map(function (it) { return build(it, L.q, kind); }).filter(Boolean) };
    }
    var main = layer(m.layer, m.kind);
    M.items = main.items;
    M.ctx = main.ctx;
    if (m.base) { var b = layer(m.base, 'hatter'); M.back = b.items.concat(b.ctx); } else M.back = [];
    if (m.deco) { /* a megyetérképen a nagy folyók és a Balaton díszítésként */
      var dw = layer('huw', 'deco').items.filter(function (o) { return ['duna', 'tisza', 'balaton', 'drava', 'ferto', 'velencei-to'].indexOf(o.id) >= 0 && o.t !== 'p'; });
      M.deco = dw;
    } else M.deco = [];
    M.byId = {}; M.items.forEach(function (o) { M.byId[o.id] = o; });
    M.pool = M.items.filter(function (o) {
      if (m.layer === 'world' || m.layer === 'eu') { if (!o.q) return false; if (m.kont && o.kont !== m.kont && !(m.kont === 'as' && o.id === 'RUS')) return false; }
      return true;
    });
    cache[id] = M;
    return M;
  }

  /* ---------------------------------------------------------------- geometria */
  function distanceKm(a, b) {
    var p1 = a[1] * RAD, p2 = b[1] * RAD, dp = p2 - p1, dl = (b[0] - a[0]) * RAD;
    var h = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 2 * R_EARTH * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function score(km, maxKm) {
    maxKm = maxKm || 1000;
    if (km <= maxKm * 0.004) return 1000;
    var s = 1000 * Math.exp(-4 * km / maxKm);
    return s < 10 ? 0 : Math.round(s / 10) * 10;
  }
  function inside(o, x, y) {
    var ins = false;
    for (var r = 0; r < o.rings.length; r++) {
      var ring = o.rings[r];
      for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
      }
    }
    return ins;
  }
  function nearest(o, x, y) {
    if (o.t === 'p') return { d: Math.sqrt((o.xy[0] - x) * (o.xy[0] - x) + (o.xy[1] - y) * (o.xy[1] - y)), x: o.xy[0], y: o.xy[1] };
    var best = { d: 1e12, x: 0, y: 0 };
    o.rings.forEach(function (ring) {
      var n = ring.length, last = o.t === 'a' ? n : n - 1;
      for (var i = 0; i < last; i++) {
        var a = ring[i], b = ring[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
        var t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
        var px = a[0] + t * dx, py = a[1] + t * dy, d = (px - x) * (px - x) + (py - y) * (py - y);
        if (d < best.d) best = { d: d, x: px, y: py };
      }
      if (n === 1) { var d1 = (ring[0][0] - x) * (ring[0][0] - x) + (ring[0][1] - y) * (ring[0][1] - y); if (d1 < best.d) best = { d: d1, x: ring[0][0], y: ring[0][1] }; }
    });
    best.d = Math.sqrt(best.d);
    return best;
  }

  /* ---------------------------------------------------------------- megjelenítés (nagyítás, mozgatás, bökés) */
  var uid = 0;
  function render(container, mapId, opts) {
    opts = opts || {};
    var M = prepMap(mapId); if (!M) { container.innerHTML = S.t('<p class="muted">A térkép nem tölthető be.</p>'); return null; }
    var my = ++uid, H = M.H, hide = opts.hide || [];
    var view = { x: 0, y: 0, w: W, h: H };
    function pathEl(o, cls) {
      if (o.t === 'p') return '';
      return '<path class="' + cls + (o.t === 'l' ? ' tj-ln tj-k-' + o.k : '') + (o.raw.mc && cls.indexOf('tj-ar') === 0 ? ' tj-c' + (o.raw.mc % 4) : '') + '" data-id="' + esc(o.id) + '" d="' + o.d + '"/>';
    }
    var svg = '<svg class="tj-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(M.m.t) + S.t(' – térkép" style="aspect-ratio:') + W + '/' + H + '">' +
      '<rect class="tj-sea" x="-5000" y="-5000" width="' + (W + 10000) + '" height="' + (H + 10000) + '"/>' +
      '<g class="tj-back">' + M.back.filter(function (o) { return o.t === 'a'; }).map(function (o) { return pathEl(o, 'tj-bk'); }).join('') + '</g>' +
      '<g class="tj-ctx">' + M.ctx.map(function (o) { return pathEl(o, 'tj-cx'); }).join('') + '</g>' +
      '<g class="tj-areas">' + M.items.filter(function (o) { return o.t === 'a' && (o.k !== 'to'); }).map(function (o) { return pathEl(o, 'tj-ar' + (o.q || M.m.layer === 'hu' ? ' tj-qa' : ' tj-na')); }).join('') + '</g>' +
      '<g class="tj-deco">' + M.deco.map(function (o) { return pathEl(o, o.t === 'a' ? 'tj-lake' : 'tj-dr'); }).join('') + '</g>' +
      '<g class="tj-lakes">' + M.items.filter(function (o) { return o.t === 'a' && o.k === 'to'; }).map(function (o) { return pathEl(o, 'tj-lake tj-ar'); }).join('') + '</g>' +
      '<g class="tj-lines">' + M.items.filter(function (o) { return o.t === 'l'; }).map(function (o) { return pathEl(o, 'tj-line'); }).join('') + '</g>' +
      '<g class="tj-tiny">' + (hide.indexOf('tiny') >= 0 ? [] : M.items).filter(function (o) { return o.tiny && (o.q || M.m.layer === 'hu'); }).map(function (o) { return '<circle class="tj-tm" data-id="' + esc(o.id) + '" data-r="5" cx="' + o.c[0].toFixed(1) + '" cy="' + o.c[1].toFixed(1) + '" r="5"/>'; }).join('') + '</g>' +
      '<g class="tj-pts">' + (hide.indexOf('p') >= 0 ? '' : M.items.filter(function (o) { return o.t === 'p'; }).map(function (o) { return '<circle class="tj-pt tj-k-' + o.k + '" data-id="' + esc(o.id) + '" data-r="4" cx="' + o.xy[0].toFixed(1) + '" cy="' + o.xy[1].toFixed(1) + '" r="4"/>'; }).join('')) + '</g>' +
      '<g class="tj-labels"></g><g class="tj-marks"></g></svg>';
    container.innerHTML = '<div class="tj-map" id="tjm' + my + '"><div class="tj-svgbox">' + svg + '</div>' +
      S.t('<div class="tj-zoom"><button type="button" class="tj-zb" data-z="in" aria-label="Nagyítás">+</button><button type="button" class="tj-zb" data-z="out" aria-label="Kicsinyítés">−</button><button type="button" class="tj-zb" data-z="reset" aria-label="Teljes térkép">⟲</button></div>') +
      '<div class="tj-tip" hidden></div></div>';
    var root = container.querySelector('.tj-map'), el = root.querySelector('svg'), marks = el.querySelector('.tj-marks'), labG = el.querySelector('.tj-labels'), tip = root.querySelector('.tj-tip');
    var NS = 'http://www.w3.org/2000/svg';
    function k() { return view.w / W; }
    function upp() { var m = el.getScreenCTM(); if (m && m.a) return 1 / m.a; var r = el.getBoundingClientRect(); return view.w / Math.max(1, r.width); }
    function apply() {
      el.setAttribute('viewBox', view.x.toFixed(2) + ' ' + view.y.toFixed(2) + ' ' + view.w.toFixed(2) + ' ' + view.h.toFixed(2));
      var u = upp();
      [].forEach.call(el.querySelectorAll('[data-r]'), function (c) { c.setAttribute('r', (+c.getAttribute('data-r') * u).toFixed(3)); });
      [].forEach.call(el.querySelectorAll('[data-fs]'), function (t) { t.setAttribute('font-size', (+t.getAttribute('data-fs') * u).toFixed(3)); });
      if (labelsOn) paintLabels();
    }
    function clampView() {
      var minW = W / (M.m.layer === 'world' ? 40 : 16);
      if (view.w < minW) { view.h *= minW / view.w; view.w = minW; }
      if (view.w > W) { view.w = W; view.h = H; }
      var mx = view.w * 0.3, my2 = view.h * 0.3;
      view.x = Math.max(-mx, Math.min(W - view.w + mx, view.x));
      view.y = Math.max(-my2, Math.min(H - view.h + my2, view.y));
    }
    function zoomAt(f, X, Y) {
      var nw = view.w / f, nh = view.h / f;
      var minW = W / (M.m.layer === 'world' ? 40 : 16);
      if (nw < minW) { f = view.w / minW; nw = minW; nh = view.h / f; }
      if (nw > W) { nw = W; nh = H; f = view.w / W; }
      view.x = X - (X - view.x) / f; view.y = Y - (Y - view.y) / f; view.w = nw; view.h = nh;
      clampView(); apply();
    }
    function toSvg(cx, cy) {
      var m = el.getScreenCTM();
      if (m && el.createSVGPoint) { var pt = el.createSVGPoint(); pt.x = cx; pt.y = cy; pt = pt.matrixTransform(m.inverse()); return [pt.x, pt.y]; }
      var r = el.getBoundingClientRect();
      return [view.x + (cx - r.left) / r.width * view.w, view.y + (cy - r.top) / r.height * view.h];
    }
    /* mutató-események: egy ujj = mozgatás, két ujj = csippentéses nagyítás, rövid koppintás = bökés */
    var ptrs = {}, start = null, moved = false, pinch = null, multi = false;
    function cnt() { return Object.keys(ptrs).length; }
    el.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      if (e.isPrimary) { ptrs = {}; pinch = null; }
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (cnt() === 1) { start = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; moved = false; multi = false; }
      else if (cnt() === 2) {
        var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]];
        pinch = { d: Math.max(10, hyp(a.x - b.x, a.y - b.y)), w: view.w, h: view.h, mid: toSvg((a.x + b.x) / 2, (a.y + b.y) / 2) };
        multi = true; moved = true;
      }
    });
    el.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var r = el.getBoundingClientRect();
      if (cnt() >= 2 && pinch) {
        var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.max(10, hyp(a.x - b.x, a.y - b.y));
        var f = d / pinch.d, nw = pinch.w / f, minW = W / (M.m.layer === 'world' ? 40 : 16);
        nw = Math.max(minW, Math.min(W, nw)); var nh = nw * H / W;
        view.w = nw; view.h = nh; apply();
        var cur = toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
        view.x += pinch.mid[0] - cur[0]; view.y += pinch.mid[1] - cur[1];
        clampView(); apply(); return;
      }
      if (start && cnt() === 1) {
        var dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!moved && hyp(dx, dy) > 7) moved = true;
        if (moved) { var u = start.u || (start.u = upp()); view.x = start.vx - dx * u; view.y = start.vy - dy * u; clampView(); apply(); }
      }
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return;
      var was = cnt(); delete ptrs[e.pointerId];
      if (was === 1 && !moved && !multi && e.type === 'pointerup') tap(e.clientX, e.clientY);
      if (cnt() === 1) { var id = Object.keys(ptrs)[0]; start = { x: ptrs[id].x, y: ptrs[id].y, vx: view.x, vy: view.y }; pinch = null; }
      if (!cnt()) { start = null; pinch = null; }
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', function (e) { e.preventDefault(); var p = toSvg(e.clientX, e.clientY); zoomAt(e.deltaY < 0 ? 1.3 : 1 / 1.3, p[0], p[1]); }, { passive: false });
    el.addEventListener('dblclick', function (e) { e.preventDefault(); });
    root.querySelector('.tj-zoom').addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return;
      var z = b.getAttribute('data-z');
      if (z === 'reset') { view = { x: 0, y: 0, w: W, h: H }; apply(); return; }
      zoomAt(z === 'in' ? 1.6 : 1 / 1.6, view.x + view.w / 2, view.y + view.h / 2);
    });
    function pxTol(px) { return px * upp(); }
    function areaAt(x, y) {
      var tol = pxTol(14), best = null, bd = 1e9;
      M.items.forEach(function (o) { if (o.tiny) { var d = hyp(o.c[0] - x, o.c[1] - y); if (d < tol && d < bd) { bd = d; best = o; } } });
      if (best) return best;
      for (var i = M.items.length - 1; i >= 0; i--) {
        var o = M.items[i]; if (o.t !== 'a') continue;
        if (x < o.bb[0] || x > o.bb[2] || y < o.bb[1] || y > o.bb[3]) continue;
        if (inside(o, x, y)) { if (o.k === 'to') return o; best = best || o; }
      }
      return best;
    }
    function nearHit(x, y) { /* folyó / pont a bökés közelében (felfedezőhöz) */
      var tol = pxTol(12), best = null, bd = tol;
      M.items.forEach(function (o) { if (o.t === 'a') return; var n = nearest(o, x, y); if (n.d < bd) { bd = n.d; best = o; } });
      return best;
    }
    function tap(cx, cy) {
      var p = toSvg(cx, cy), ll = M.inv(p), a = areaAt(p[0], p[1]);
      if (opts.onPick) opts.onPick(ll, { x: p[0], y: p[1], id: a ? a.id : null, item: a, near: nearHit(p[0], p[1]) });
    }
    function distanceTo(id, ll, xy) {
      var o = M.byId[id]; if (!o) return null;
      xy = xy || M.fwd(ll);
      if (o.t === 'p') return { km: distanceKm(ll, o.p), to: o.p, hit: false };
      if (o.t === 'a') {
        if (o.tiny && hyp(o.c[0] - xy[0], o.c[1] - xy[1]) < pxTol(14)) return { km: 0, to: M.inv(o.c), hit: true };
        if (inside(o, xy[0], xy[1])) return { km: 0, to: ll, hit: true };
      }
      var n = nearest(o, xy[0], xy[1]);
      if (o.t === 'l' && n.d < pxTol(10)) return { km: 0, to: ll, hit: true };
      var to = M.inv([n.x, n.y]);
      return { km: distanceKm(ll, to), to: to, hit: false };
    }
    function svgEl(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs).forEach(function (k2) { e.setAttribute(k2, attrs[k2]); });
      (parent || marks).appendChild(e); return e;
    }
    function highlight(id, cls) {
      var o = M.byId[id]; if (!o) return;
      cls = cls || 'tj-hl';
      [].forEach.call(el.querySelectorAll('[data-id="' + id.replace(/"/g, '') + '"]'), function (p) { p.classList.add(cls); });
      if (o.t === 'p' || o.tiny) svgEl('circle', { 'class': 'tj-ring ' + cls, cx: o.c[0].toFixed(1), cy: o.c[1].toFixed(1), 'data-r': o.t === 'p' ? 9 : 11, r: 9 });
      if (o.t === 'p') svgEl('circle', { 'class': 'tj-dot ' + cls, cx: o.xy[0].toFixed(1), cy: o.xy[1].toFixed(1), 'data-r': 4.5, r: 4 });
      apply();
    }
    function unhighlight() { [].forEach.call(el.querySelectorAll('.tj-hl,.tj-ok,.tj-bad,.tj-sel,.tj-done'), function (p) { p.classList.remove('tj-hl', 'tj-ok', 'tj-bad', 'tj-sel', 'tj-done'); }); }
    function mark(ll, cls, label) {
      var xy = M.fwd(ll);
      svgEl('circle', { 'class': 'tj-mk ' + (cls || ''), cx: xy[0].toFixed(2), cy: xy[1].toFixed(2), 'data-r': 6, r: 6 });
      if (label) { var t = svgEl('text', { 'class': 'tj-mlab', x: xy[0].toFixed(2), y: xy[1].toFixed(2), 'data-fs': 13, dy: '-0.9em' }); t.textContent = label; }
      apply(); return xy;
    }
    function line(a, b, cls) {
      var p = M.fwd(a), q = M.fwd(b), n = 16, d = '';
      for (var i = 0; i <= n; i++) { /* főkör menti ív, hogy nagy távolságnál is helyes legyen */
        var ll = gcPoint(a, b, i / n), xy = M.fwd(ll); d += (i ? 'L' : 'M') + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1);
      }
      if (Math.abs(p[0] - q[0]) > W / 2) d = 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
      svgEl('path', { 'class': 'tj-gl ' + (cls || ''), d: d });
    }
    function focus(id, pad, minW) {
      var o = M.byId[id]; if (!o) return;
      var bb = o.bb, cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
      var w = Math.max((bb[2] - bb[0]) * (pad || 3), (bb[3] - bb[1]) * (pad || 3) * W / H, minW || W / 5);
      if (w >= W * 0.8) { view = { x: 0, y: 0, w: W, h: H }; apply(); return; }
      view = { w: w, h: w * H / W, x: cx - w / 2, y: cy - w * H / W / 2 }; clampView(); apply();
    }
    function focusPoints(lls) {
      var xs = lls.map(function (l) { return M.fwd(l); });
      var x0 = Math.min.apply(null, xs.map(function (p) { return p[0]; })), x1 = Math.max.apply(null, xs.map(function (p) { return p[0]; }));
      var y0 = Math.min.apply(null, xs.map(function (p) { return p[1]; })), y1 = Math.max.apply(null, xs.map(function (p) { return p[1]; }));
      var w = Math.max((x1 - x0) * 1.6, (y1 - y0) * 1.6 * W / H, W / 8);
      if (w >= W) { view = { x: 0, y: 0, w: W, h: H }; apply(); return; }
      view = { w: w, h: w * H / W, x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - w * H / W / 2 }; clampView(); apply();
    }
    var labelsOn = !!opts.labels, labRaf = 0;
    function paintLabels() {
      if (labRaf) return;
      labRaf = requestAnimationFrame(function () {
        labRaf = 0;
        var kk = k(), pxu = upp(), fs = 12 * pxu, html = '';
        M.items.forEach(function (o) {
          if (!labelsOn) return;
          var size = Math.max(o.bb[2] - o.bb[0], o.bb[3] - o.bb[1]);
          var need = o.t === 'p' ? 0 : o.t === 'l' ? 60 * pxu : (M.m.layer === 'world' ? 70 : 45) * pxu;
          if (!o.tiny && size < need) return;
          if (o.tiny && kk > 0.25) return;
          var c = o.c; if (c[0] < view.x || c[0] > view.x + view.w || c[1] < view.y || c[1] > view.y + view.h) return;
          html += '<text class="tj-lab tj-lab-' + o.t + '" x="' + c[0].toFixed(1) + '" y="' + c[1].toFixed(1) + '" font-size="' + fs.toFixed(2) + '"' + (o.t === 'p' ? ' dy="-0.7em"' : '') + '>' + esc(o.n.replace(/ \(.*\)$/, '')) + '</text>';
        });
        labG.innerHTML = html;
      });
    }
    function showTip(html, ms) {
      tip.innerHTML = html; tip.hidden = false;
      clearTimeout(tip._t); if (ms) tip._t = setTimeout(function () { tip.hidden = true; }, ms);
    }
    function setLabels(on) { labelsOn = on; if (!on) labG.innerHTML = ''; else paintLabels(); }
    var ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(function () { apply(); }); ro.observe(el); }
    setTimeout(apply, 0);
    return {
      el: el, root: root, map: M, item: function (id) { return M.byId[id]; }, fwd: M.fwd, inv: M.inv,
      distanceTo: distanceTo, highlight: highlight, unhighlight: unhighlight, mark: mark, line: line, focus: focus, focusPoints: focusPoints,
      reset: function () { view = { x: 0, y: 0, w: W, h: H }; apply(); },
      clearMarks: function () { marks.innerHTML = ''; }, setLabels: setLabels, tip: showTip, hideTip: function () { tip.hidden = true; },
      areaAt: areaAt, destroy: function () { if (ro) ro.disconnect(); container.innerHTML = ''; }
    };
  }
  function gcPoint(a, b, t) {
    var p1 = a[1] * RAD, l1 = a[0] * RAD, p2 = b[1] * RAD, l2 = b[0] * RAD;
    var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((p2 - p1) / 2), 2) + Math.cos(p1) * Math.cos(p2) * Math.pow(Math.sin((l2 - l1) / 2), 2)));
    if (d < 1e-9) return a;
    var A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
    var x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), z = A * Math.sin(p1) + B * Math.sin(p2);
    return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.sqrt(x * x + y * y)) / RAD];
  }

  /* ---------------------------------------------------------------- Térképes tipp – kérdések
   * p: [hosszúság, szélesség] (valós koordináták, kerekítve); m: térkép; i: rövid magyarázat a válasz után. */
  var TIPP = [
    /* történelem */
    { id: 'thermopulai', m: 'europa', c: 'tort', q: S.t('Hol volt a thermopülai csata (Kr. e. 480), ahol a spártaiak feltartóztatták a perzsa sereget?'), p: [22.537, 38.797], i: S.t('A Thermopülai-szoros Közép-Görögországban, a Maliai-öböl partján van.') },
    { id: 'karthago', m: 'europa', c: 'tort', q: S.t('Hol feküdt Karthágó, Róma nagy ellenfele a pun háborúkban?'), p: [10.323, 36.853], i: S.t('Karthágó romjai a mai Tunisz (Tunézia) mellett, a tengerparton vannak.') },
    { id: 'troja', m: 'europa', c: 'tort', q: S.t('Hol feküdt Trója, az Iliász városa (a mai Hisarlik-domb)?'), p: [26.239, 39.958], i: S.t('Trója a mai Törökország északnyugati sarkában, a Dardanellák bejáratánál feküdt.') },
    { id: 'marathon', m: 'europa', c: 'tort', q: S.t('Hol volt a marathóni csata (Kr. e. 490)?'), p: [23.978, 38.118], i: S.t('Marathón síksága Athéntól északkeletre, kb. 40 km-re van – innen ered a maratoni futás távja.') },
    { id: 'szalamisz', m: 'europa', c: 'tort', q: S.t('Hol volt a szalamiszi tengeri csata (Kr. e. 480)?'), p: [23.565, 37.955], i: S.t('A csata a Szalamisz-sziget és Attika partja közötti szorosban zajlott, Athén közelében.') },
    { id: 'cannae', m: 'europa', c: 'tort', q: S.t('Hol aratott Hannibál nagy győzelmet a rómaiak felett (cannae-i csata, Kr. e. 216)?'), p: [16.132, 41.306], i: S.t('Cannae Dél-Olaszországban, Apuliában, az Ofanto folyó mellett feküdt.') },
    { id: 'pompeji', m: 'europa', c: 'tort', q: S.t('Hol van Pompeji, amelyet Kr. u. 79-ben a Vezúv kitörése temetett be?'), p: [14.485, 40.749], i: S.t('Pompeji Nápoly mellett, a Vezúv lábánál fekszik.') },
    { id: 'konstantinapoly', m: 'europa', c: 'tort', q: S.t('Melyik várost foglalták el a törökök 1453-ban, a Bizánci Birodalom fővárosát? Bökj a helyére!'), p: [28.980, 41.009], i: S.t('Konstantinápoly a mai Isztambul, a Boszporusz partján.') },
    { id: 'hastings', m: 'europa', c: 'tort', q: S.t('Hol volt a hastingsi csata (1066), amely után Hódító Vilmos Anglia királya lett?'), p: [0.488, 50.913], i: S.t('A csata helyén ma Battle városka áll, Dél-Angliában, Hastings közelében.') },
    { id: 'wittenberg', m: 'europa', c: 'tort', q: S.t('Melyik városban tette közzé Luther Márton a 95 tételét (1517)? Bökj a helyére!'), p: [12.643, 51.866], i: S.t('Wittenberg Németország keleti részén, az Elba partján fekszik.') },
    { id: 'austerlitz', m: 'europa', c: 'tort', q: S.t('Hol volt Napóleon austerlitzi győzelme („három császár csatája”, 1805)?'), p: [16.762, 49.128], i: S.t('Austerlitz (ma Slavkov u Brna) Csehországban, Brno közelében van.') },
    { id: 'waterloo', m: 'europa', c: 'tort', q: S.t('Hol szenvedett végső vereséget Napóleon 1815-ben?'), p: [4.412, 50.680], i: S.t('Waterloo Belgiumban, Brüsszeltől délre fekszik.') },
    { id: 'verdun', m: 'europa', c: 'tort', q: S.t('Hol volt az első világháború egyik legvéresebb csatája, a verduni csata (1916)?'), p: [5.388, 49.160], i: S.t('Verdun Északkelet-Franciaországban, a Meuse (Maas) folyó partján van.') },
    { id: 'doberdo', m: 'europa', c: 'tort', q: S.t('Hol volt a Doberdó-fennsík, ahol az első világháborúban sok magyar katona harcolt az olasz fronton?'), p: [13.542, 45.844], i: S.t('A Doberdó-fennsík az Isonzó folyó alsó szakaszánál, a mai Olaszország és Szlovénia határán van.') },
    { id: 'trianon', m: 'europa', c: 'tort', q: S.t('Hol írták alá 1920-ban a trianoni békeszerződést (a Nagy-Trianon palota)?'), p: [2.105, 48.814], i: S.t('A Nagy-Trianon palota a versailles-i kastélypark része, Párizs mellett.') },
    { id: 'normandia', m: 'europa', c: 'tort', q: S.t('Hol volt a normandiai partraszállás egyik leghíresebb partszakasza, az Omaha Beach (1944)?'), p: [-0.880, 49.370], i: S.t('Az Omaha Beach Észak-Franciaországban, Normandia partján van.') },
    { id: 'sztalingrad', m: 'europa', c: 'tort', q: S.t('Hol volt a második világháború fordulópontját jelentő sztálingrádi csata (1942–1943)?'), p: [44.513, 48.708], i: S.t('Sztálingrád ma Volgográd, Oroszországban, a Volga partján.') },
    { id: 'berlinifal', m: 'europa', c: 'tort', q: S.t('Hol áll a Brandenburgi kapu, amely mellett 1989-ig a berlini fal húzódott?'), p: [13.378, 52.516], i: S.t('A Brandenburgi kapu Berlin közepén van – a fal leomlása után a német egység jelképe lett.') },
    { id: 'csernobil', m: 'europa', c: 'tort', q: S.t('Hol történt 1986-ban a csernobili atomerőmű-baleset?'), p: [30.099, 51.389], i: S.t('Az erőmű Észak-Ukrajnában, a fehérorosz határ közelében, Pripjaty város mellett van.') },
    { id: 'rodosto', m: 'europa', c: 'tort', q: S.t('Hol élt száműzetésben II. Rákóczi Ferenc és Mikes Kelemen (Rodostó)?'), p: [27.511, 40.978], i: S.t('Rodostó a mai Tekirdağ, Törökország európai részén, a Márvány-tenger partján.') },
    { id: 'nandorfehervar', m: 'europa', c: 'tort', q: S.t('Hol aratott győzelmet Hunyadi János a török felett 1456-ban (nándorfehérvári diadal)?'), p: [20.450, 44.823], i: S.t('Nándorfehérvár a mai Belgrád, a Száva és a Duna találkozásánál. Ennek emlékére szól a déli harangszó.') },
    { id: 'muhi', m: 'magyarorszag', c: 'tort', q: S.t('Hol volt a tatárjárás idején a muhi csata (1241)?'), p: [20.928, 47.979], i: S.t('Muhi a Sajó partján, Miskolctól délkeletre fekszik.') },
    { id: 'mohacs', m: 'magyarorszag', c: 'tort', q: S.t('Hol volt a mohácsi csata (1526)? (A Mohácsi Nemzeti Emlékhely a csatatér egy részén áll.)'), p: [18.647, 45.942], i: S.t('Az emlékhely Sátorhely mellett, Mohácstól délnyugatra van.') },
    { id: 'eger', m: 'magyarorszag', c: 'tort', q: S.t('Hol áll az a vár, amelyet Dobó István 1552-ben megvédett a török ellen?'), p: [20.378, 47.904], i: S.t('Az egri vár a Bükk lábánál, Eger belvárosa felett áll.') },
    { id: 'szigetvar', m: 'magyarorszag', c: 'tort', q: S.t('Hol esett el Zrínyi Miklós a vár védelmében (1566)?'), p: [17.802, 46.048], i: S.t('Szigetvár Somogy megyében, Pécstől nyugatra fekszik.') },
    { id: 'koszeg', m: 'magyarorszag', c: 'tort', q: S.t('Melyik várat védte meg Jurisics Miklós 1532-ben a török fősereg ellen? Bökj a helyére!'), p: [16.540, 47.389], i: S.t('Kőszeg Vas megyében, az osztrák határ mellett, a Kőszegi-hegység lábánál van.') },
    { id: 'pakozd', m: 'magyarorszag', c: 'tort', q: S.t('Hol volt 1848. szeptember 29-én az a csata, amelyben a honvédsereg megállította Jellasics előrenyomulását?'), p: [18.540, 47.214], i: S.t('A pákozdi csata a Velencei-tó északi partján, Fejér megyében zajlott; emlékére szeptember 29. a magyar honvédelem napja.') },
    { id: 'szekesfehervar', m: 'magyarorszag', c: 'tort', q: S.t('Hol volt a középkori magyar királyok koronázó- és temetkezési temploma?'), p: [18.410, 47.191], i: S.t('Székesfehérváron – a királyi bazilika romjai a Nemzeti Emlékhelyen láthatók.') },
    { id: 'tihany', m: 'magyarorszag', c: 'tort', q: S.t('Hol áll az az apátság, amelynek alapítólevele (1055) az első ismert magyar nyelvű szavakat őrzi?'), p: [17.889, 46.914], i: S.t('A Tihanyi Bencés Apátság a Balaton északi partján, a Tihanyi-félszigeten áll.') },
    { id: 'pannonhalma', m: 'magyarorszag', c: 'tort', q: S.t('Hol van Magyarország legrégebbi bencés főapátsága (996)?'), p: [17.755, 47.553], i: S.t('Pannonhalma Győr közelében, egy domb tetején áll. A világörökség része.') },
    { id: 'kolumbusz', m: 'vilag', c: 'tort', q: S.t('Hol lépett partra Kolumbusz Kristóf először 1492-ben (Guanahani, a mai San Salvador-sziget)?'), p: [-74.480, 24.050], i: S.t('San Salvador a Bahama-szigeteken van, a Karib-térség északi szélén.') },
    { id: 'tenochtitlan', m: 'vilag', c: 'tort', q: S.t('Hol állt az aztékok fővárosa, Tenochtitlán?'), p: [-99.133, 19.433], i: S.t('Tenochtitlán helyén ma Mexikóváros belvárosa áll.') },
    { id: 'machupicchu', m: 'vilag', c: 'tort', q: S.t('Hol van az inkák hegyi városa, Machu Picchu?'), p: [-72.545, -13.163], i: S.t('Machu Picchu Peruban, az Andokban, Cuzco közelében van.') },
    { id: 'piramisok', m: 'vilag', c: 'tort', q: S.t('Hol állnak a gízai piramisok?'), p: [31.134, 29.979], i: S.t('Gíza Kairó mellett, a Nílus nyugati partján van, Egyiptomban.') },
    { id: 'babilon', m: 'vilag', c: 'tort', q: S.t('Hol feküdt az ókori Babilon?'), p: [44.421, 32.536], i: S.t('Babilon romjai a mai Irakban, az Eufrátesz mellett, Bagdadtól délre vannak.') },
    { id: 'alexandria', m: 'vilag', c: 'tort', q: S.t('Hol van Alexandria, amelyet Nagy Sándor alapított, és ahol a híres könyvtár állt?'), p: [29.919, 31.200], i: S.t('Alexandria Egyiptomban, a Nílus-delta nyugati szélén, a Földközi-tenger partján van.') },
    { id: 'pearlharbor', m: 'vilag', c: 'tort', q: S.t('Hol van Pearl Harbor, amelyet Japán 1941-ben megtámadott?'), p: [-157.950, 21.364], i: S.t('Pearl Harbor a Hawaii-szigeteken, Oahu szigetén van, a Csendes-óceán közepén.') },
    { id: 'hirosima', m: 'vilag', c: 'tort', q: S.t('Melyik várost érte 1945. augusztus 6-án az első atombomba? Bökj a helyére!'), p: [132.454, 34.395], i: S.t('Hirosima Japánban, Honsú szigetének délnyugati részén van.') },
    /* földrajz */
    { id: 'balatonmely', m: 'magyarorszag', c: 'fold', q: S.t('Hol van a Balaton legmélyebb pontja (a Tihanyi-kút, kb. 11–13 m)?'), p: [17.893, 46.893], i: S.t('A Tihanyi-félsziget és Szántód közötti szorosban, a komp útvonala közelében – itt a legkeskenyebb és legmélyebb a tó.') },
    { id: 'kekes', m: 'magyarorszag', c: 'fold', q: S.t('Hol van Magyarország legmagasabb pontja, a Kékes (1014 m)?'), p: [20.009, 47.873], i: S.t('A Kékes a Mátrában van, Heves megyében.') },
    { id: 'legalacsonyabb', m: 'magyarorszag', c: 'fold', q: S.t('Hol van Magyarország legalacsonyabb pontja (kb. 76 m, Gyálarét)?'), p: [20.10, 46.20], i: S.t('Szeged déli részén, a Tisza mentén, a szerb határ közelében.') },
    { id: 'tokaj', m: 'magyarorszag', c: 'fold', q: S.t('Hol ömlik a Bodrog a Tiszába?'), p: [21.408, 48.122], i: S.t('Tokajnál – a település a Tokaji-hegy lábánál, a két folyó találkozásánál fekszik.') },
    { id: 'hevizto', m: 'magyarorszag', c: 'fold', q: S.t('Hol van Európa legnagyobb, fürdésre alkalmas természetes termálvizű tava?'), p: [17.190, 46.790], i: S.t('A Hévízi-tó Zala megyében, Keszthelytől néhány kilométerre van.') },
    { id: 'baradla', m: 'magyarorszag', c: 'fold', q: S.t('Hol van a Baradla-barlang, az Aggteleki Nemzeti Park cseppkőbarlangja?'), p: [20.495, 48.472], i: S.t('Aggtelek a szlovák határ mellett, Borsod-Abaúj-Zemplén megye északi részén fekszik.') },
    { id: 'hortobagy', m: 'magyarorszag', c: 'fold', q: S.t('Hol van Hortobágy, Magyarország első nemzeti parkjának névadó települése (a Kilenclyukú híddal)?'), p: [21.151, 47.583], i: S.t('Hortobágy Hajdú-Bihar megyében, Debrecentől nyugatra van.') },
    { id: 'dunaforras', m: 'europa', c: 'fold', q: S.t('Hol „ered” a Duna (ahol a Breg és a Brigach összefolyik)?'), p: [8.500, 47.950], i: S.t('Donaueschingennél, Németország délnyugati részén, a Fekete-erdőben.') },
    { id: 'dunatorkolat', m: 'europa', c: 'fold', q: S.t('Hol ömlik a Duna középső ága (a Sulina-ág) a Fekete-tengerbe?'), p: [29.660, 45.155], i: S.t('Sulinánál, Romániában – a Duna-delta Európa egyik legnagyobb vizes élőhelye.') },
    { id: 'gibraltar', m: 'europa', c: 'fold', q: S.t('Hol van a Gibraltári-szoros, amely Európát és Afrikát elválasztja?'), p: [-5.600, 35.960], i: S.t('Spanyolország déli csúcsa és Marokkó között – a legkeskenyebb pontján kb. 14 km széles.') },
    { id: 'greenwich', m: 'europa', c: 'fold', q: S.t('Hol halad át a kezdő hosszúsági kör (0°) a róla elnevezett csillagvizsgálónál?'), p: [0.000, 51.477], i: S.t('Greenwichben, London délkeleti részén.') },
    { id: 'elbrusz', m: 'europa', c: 'fold', q: S.t('Hol van az Elbrusz (5642 m), amelyet gyakran Európa legmagasabb hegyének tartanak?'), p: [42.439, 43.355], i: S.t('Az Elbrusz a Kaukázusban, Oroszország déli részén emelkedik.') },
    { id: 'montblanc', m: 'europa', c: 'fold', q: S.t('Hol van a Mont Blanc, az Alpok legmagasabb csúcsa?'), p: [6.865, 45.833], i: S.t('Franciaország és Olaszország határán, Chamonix közelében.') },
    { id: 'eyjafjalla', m: 'europa', c: 'fold', q: S.t('Hol van az Eyjafjallajökull vulkán, amelynek 2010-es kitörése miatt napokig leállt az európai légi forgalom?'), p: [-19.620, 63.630], i: S.t('Izland déli részén, egy gleccser alatt.') },
    { id: 'everest', m: 'vilag', c: 'fold', q: S.t('Hol van a Föld legmagasabb hegye, a Mount Everest?'), p: [86.925, 27.988], i: S.t('A Himalájában, Nepál és Kína (Tibet) határán.') },
    { id: 'challenger', m: 'vilag', c: 'fold', q: S.t('Hol van az óceánok legmélyebb pontja, a Challenger-mélység (Mariana-árok)?'), p: [142.200, 11.350], i: S.t('A Csendes-óceán nyugati részén, Guam szigetétől délnyugatra – közel 11 km mély.') },
    { id: 'holttenger', m: 'vilag', c: 'fold', q: S.t('Hol van a Holt-tenger, a szárazföld legmélyebb pontja (kb. 430 m-rel a tengerszint alatt)?'), p: [35.500, 31.500], i: S.t('Izrael, Ciszjordánia és Jordánia között.') },
    { id: 'kilimandzsaro', m: 'vilag', c: 'fold', q: S.t('Hol van Afrika legmagasabb hegye, a Kilimandzsáró?'), p: [37.356, -3.067], i: S.t('Tanzánia északi részén, a kenyai határ közelében.') },
    { id: 'viktoria', m: 'vilag', c: 'fold', q: S.t('Hol van a Viktória-vízesés?'), p: [25.857, -17.924], i: S.t('A Zambézi folyón, Zambia és Zimbabwe határán.') },
    { id: 'niagara', m: 'vilag', c: 'fold', q: S.t('Hol van a Niagara-vízesés?'), p: [-79.075, 43.080], i: S.t('Az Egyesült Államok és Kanada határán, az Erie- és az Ontario-tó között.') },
    { id: 'bajkal', m: 'vilag', c: 'fold', q: S.t('Hol van a Föld legmélyebb tava, a Bajkál-tó?'), p: [108.000, 53.500], i: S.t('Oroszországban, Dél-Szibériában, a mongol határtól északra.') },
    { id: 'uluru', m: 'vilag', c: 'fold', q: S.t('Hol van az Uluru (Ayers Rock), az őslakosok szent vörös sziklája?'), p: [131.037, -25.344], i: S.t('Ausztrália közepén, a sivatagban.') },
    { id: 'grandcanyon', m: 'vilag', c: 'fold', q: S.t('Hol van a Grand Canyon, a Colorado folyó által kivájt kanyon?'), p: [-112.113, 36.107], i: S.t('Az Egyesült Államok délnyugati részén, Arizonában.') },
    { id: 'ararat', m: 'vilag', c: 'fold', q: S.t('Hol van az Ararát hegy, ahol a hagyomány szerint Noé bárkája megfeneklett?'), p: [44.298, 39.702], i: S.t('Törökország keleti csücskében, az örmény és az iráni határ közelében.') },
    { id: 'krakatau', m: 'vilag', c: 'fold', q: S.t('Hol van a Krakatau vulkán, amelynek 1883-as kitörése az egész Földön hatott?'), p: [105.423, -6.102], i: S.t('Indonéziában, Szumátra és Jáva között, a Szunda-szorosban.') },
    { id: 'nullpont', m: 'vilag', c: 'fold', q: S.t('Hol metszi egymást az Egyenlítő és a kezdő hosszúsági kör (0° szélesség, 0° hosszúság)?'), p: [0, 0], i: S.t('A Guineai-öbölben, a nyílt óceánon, Ghánától délre.') }
  ];

  /* ---------------------------------------------------------------- közös segédek */
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function kmTxt(km) { return km < 10 ? S.fmtNum(km, 1, 'fix') + ' km' : fmt(km) + ' km'; }
  function db() { var d = S.store.get('terkep', null); if (!d || typeof d !== 'object') d = { rek: {}, pont: 0, db: 0 }; d.rek = d.rek || {}; return d; }
  var MODES = {
    holvan: { t: S.t('Hol van?'), ico: '📍', d: S.t('Megnevezünk egy országot, megyét, folyót vagy hegyet – bökj rá a térképen! Minél közelebb, annál több pont.') },
    mieza: { t: 'Mi ez?', ico: '❓', d: S.t('Kiemelünk egy területet vagy helyet – válaszd ki a 4 lehetőség közül, mi az!') },
    fovaros: { t: S.t('Fővárosok párosítása'), ico: '🏛️', d: S.t('Párosítsd az országokat a fővárosukkal (Magyarországon: a megyéket a megyeszékhellyel)!') },
    tipp: { t: S.t('Térképes tipp'), ico: '🎯', d: S.t('Történelmi helyszínek és földrajzi csodák: hol volt a csata, hol van a mélypont? Tippelj – a távolság számít!') },
    verseny: { t: S.t('Időre!'), ico: '⏱️', d: S.t('60 másodperc: hány területet találsz meg? Sorozatban egyre több pont jár.') },
    felfedez: { t: S.t('Felfedező'), ico: '🔎', d: S.t('Böngészd szabadon a térképet: bökj bárhová, és megtudod, mi az.') }
  };
  function finish(mode, mapId, o) {
    var d = db(), key = mode + (mapId ? '-' + mapId : ''), r = d.rek[key] || { pont: 0, db: 0 }, prev = r.pont, p = Math.max(0, Math.round(o.pont));
    r.db++; if (p > r.pont) r.pont = p;
    d.rek[key] = r; d.pont = (d.pont || 0) + p; d.db = (d.db || 0) + 1;
    S.store.set('terkep', d);
    var title = MODES[mode].t + (mapId && MAPS[mapId] ? ' – ' + MAPS[mapId].t : '');
    if (S.classEvent && p > 0) {
      try { S.classEvent({ type: 'terkep', gid: 'terkep', tid: key, sn: S.t('🗺️ Térképjáték'), tn: title, score: p, correct: o.correct, total: o.total, label: '🗺️ ' + title + ' – ' + fmt(p) + S.t(' pont'), href: '#/terkep/' + mode + (mapId ? '?m=' + mapId : '') }); } catch (e) {}
    }
    return { p: p, rec: p > prev && prev > 0, first: !prev && p > 0, prev: prev };
  }
  function resultCard(mode, mapId, res, lines, max) {
    return '<div class="card pad tj-result" role="status"><div class="tj-big">' + (res.p > 0 ? fmt(res.p) + S.t(' pont') : S.t('Most nem lett pont')) + (max ? '<small> / ' + fmt(max) + '</small>' : '') + '</div>' +
      (res.rec ? S.t('<p class="tj-rec">🏆 Új rekord! (az eddigi: ') + fmt(res.prev) + ')</p>' : res.prev ? S.t('<p class="muted">Rekordod: ') + fmt(Math.max(res.prev, res.p)) + S.t(' pont</p>') : '') +
      (lines || '') +
      S.t('<p class="tj-actions"><button type="button" class="btn primary" data-again>🔁 Újra</button> <a class="btn" href="#/terkep">🗺️ Vissza a térképjátékokhoz</a></p></div>');
  }
  function crumbs(t) { return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (t ? S.t('<a href="#/terkep">Térképjáték</a><span>›</span><span>') + esc(t) + '</span>' : S.t('<span>Térképjáték</span>')) + '</nav>'; }
  function mapOk(mode, id) {
    var m = MAPS[id]; if (!m) return false;
    if (mode === 'fovaros') return !!m.caps;
    if (mode === 'verseny') return m.kind !== 'termeszet';
    if (mode === 'tipp') return false;
    return true;
  }
  function mapChips(mode, cur) {
    return S.t('<div class="tj-maps" role="group" aria-label="Térkép választása">') + MAP_ORDER.filter(function (id) { return mapOk(mode, id); }).map(function (id) {
      var m = MAPS[id]; return '<a class="chip' + (id === cur ? ' on' : '') + '" href="#/terkep/' + mode + '?m=' + id + '">' + m.ico + ' ' + esc(m.t) + '</a>';
    }).join('') + '</div>';
  }
  function easyPool(M) { /* iskolai szinten a nagyon apró szigetországok és törpeállamok nélkül */
    if (S.level === 'egyetem' || M.m.layer === 'hu' || M.m.kind === 'termeszet') return M.pool;
    return M.pool.filter(function (o) { return !o.tiny; });
  }
  function kindLabel(o) { return KIND[o.k] || ''; }
  function itemName(o) { return o.n; }

  /* ---------------------------------------------------------------- HUB */
  function hub(main) {
    var d = db(), nQ = TIPP.length;
    var w = G().layers.world.items.filter(function (i) { return i.q; }).length, e = G().layers.eu.items.filter(function (i) { return i.q; }).length;
    main.innerHTML = crumbs() + S.t('<h1>🗺️ Földrajzi térképjáték</h1>') +
      '<p class="lead">' + (S.level === 'egyetem' ? S.t('Valós koordinátákból vetített térképek (Natural Earth): ') + w + S.t(' ország, ') + e + S.t(' európai állam, Magyarország 19 megyéje és Budapest, folyók, tavak, hegységek. A távolságot gömbi (haversine) képlettel számoljuk.') :
        S.t('Országok, fővárosok, megyék, folyók és hegyek – bökj a térképre, és gyűjts pontot! Nagyíthatsz is: két ujjal vagy a + gombbal.')) + '</p>' +
      (d.pont ? S.t('<p class="tj-total">🏅 Eddig összesen: <b>') + fmt(d.pont) + S.t('</b> pont · ') + fmt(d.db) + S.t(' játék</p>') : '') +
      '<div class="tj-modes">' + Object.keys(MODES).map(function (k) {
        var md = MODES[k], best = 0;
        Object.keys(d.rek).forEach(function (rk) { if (rk.indexOf(k) === 0 && (rk === k || rk.charAt(k.length) === '-')) best = Math.max(best, d.rek[rk].pont); });
        var href = '#/terkep/' + k + (k === 'tipp' ? '' : '?m=' + (k === 'verseny' || k === 'fovaros' ? 'europa' : S.store.get('terkep.map', 'europa')));
        return '<a class="card pad tj-mode" href="' + href + '"><span class="tj-mico">' + md.ico + '</span><b>' + esc(md.t) + '</b><span class="muted">' + esc(md.d) + '</span>' +
          (k === 'tipp' ? '<span class="chip">' + nQ + S.t(' kérdés</span>') : '') + (best ? '<span class="tj-best">🏆 ' + fmt(best) + '</span>' : '') + '</a>';
      }).join('') + '</div>' +
      S.t('<h2>Térképek</h2><div class="tj-maplist">') + MAP_ORDER.map(function (id) {
        var m = MAPS[id], M = prepMap(id);
        return '<div class="card pad tj-mapcard"><b>' + m.ico + ' ' + esc(m.t) + '</b><span class="muted">' + M.pool.length + ' ' + (m.kind === 'termeszet' ? 'objektum' : m.kind === 'megye' ? S.t('terület') : S.t('ország')) + '</span>' +
          '<span class="tj-mlinks"><a href="#/terkep/holvan?m=' + id + S.t('">📍 Hol van?</a><a href="#/terkep/mieza?m=') + id + '">❓ Mi ez?</a><a href="#/terkep/felfedez?m=' + id + S.t('">🔎 Böngész</a>') + (m.caps ? '<a href="#/terkep/fovaros?m=' + id + '">🏛️ ' + esc(m.caps) + '</a>' : '') + '</span></div>';
      }).join('') + '</div>' +
      S.t('<p class="muted tj-src">Térképadatok: Natural Earth (közkincs), erősen egyszerűsítve. A határok vázlatosak; a vitatott területeket nem kérdezzük.</p>');
    return true;
  }

  /* ---------------------------------------------------------------- HOL VAN? */
  function gameHolvan(main, mapId) {
    var M = prepMap(mapId), N = 10, maxKm = M.m.maxKm;
    var qs = shuf(easyPool(M)).slice(0, N), i = 0, total = 0, hits = 0, pin = null, done = false, ctl;
    main.innerHTML = crumbs(MODES.holvan.t) + S.t('<h1>📍 Hol van? <small class="muted">') + esc(M.m.t) + '</small></h1>' + mapChips('holvan', mapId) +
      '<div class="tj-bar"><div class="tj-q" aria-live="polite"></div><div class="tj-stat"></div></div><div class="tj-host"></div>' +
      S.t('<div class="tj-ctrl"><button type="button" class="btn primary" data-ok disabled>✔ Ez az!</button><button type="button" class="btn" data-next hidden>Következő ▶</button></div><div class="tj-res"></div>') +
      '<p class="muted tj-help">' + (M.m.kind === 'termeszet' ? S.t('A hegyeket és csúcsokat nem rajzoljuk ki: bökj oda, ahol szerinted vannak – a távolság számít. ') : '') + S.t('Koppints a térképre (egy pin jelenik meg), szükség esetén nagyíts rá, majd nyomd meg: „Ez az!”.</p>');
    var q = main.querySelector('.tj-q'), stat = main.querySelector('.tj-stat'), ok = main.querySelector('[data-ok]'), nx = main.querySelector('[data-next]');
    ctl = render(main.querySelector('.tj-host'), mapId, { hide: ['p'], onPick: function (ll) {
      if (done) return;
      pin = ll; ctl.clearMarks(); ctl.mark(ll, 'tj-pin'); ok.disabled = false;
    } });
    function ask() {
      var o = qs[i]; pin = null; done = false; ctl.clearMarks(); ctl.unhighlight(); ctl.hideTip();
      ok.disabled = true; ok.hidden = false; nx.hidden = true;
      q.innerHTML = '<span class="tj-qn">' + (i + 1) + '/' + qs.length + S.t('</span> Hol van: <b>') + esc(itemName(o)) + '</b>' + (kindLabel(o) && M.m.kind === 'termeszet' ? ' <span class="muted">(' + kindLabel(o) + ')</span>' : '') + '?';
      stat.textContent = fmt(total) + S.t(' pont');
    }
    ok.addEventListener('click', function () {
      if (!pin || done) return; done = true;
      var o = qs[i], r = ctl.distanceTo(o.id, pin), pts = r.hit ? 1000 : score(r.km, maxKm);
      total += pts; if (r.hit || pts >= 900) hits++;
      ctl.highlight(o.id, r.hit ? 'tj-ok' : 'tj-hl');
      if (!r.hit) { ctl.line(pin, r.to); ctl.mark(r.to, 'tj-target'); ctl.focusPoints([pin, r.to]); }
      ctl.tip((r.hit ? S.t('🎯 Telitalálat! ') : '📏 ' + kmTxt(r.km) + ' – ') + '<b>+' + fmt(pts) + S.t(' pont</b>') + (o.cap ? '<br><span class="muted">' + (M.m.layer === 'hu' ? S.t('Megyeszékhely') : S.t('Főváros')) + ': ' + esc(o.cap) + '</span>' : ''));
      stat.textContent = fmt(total) + S.t(' pont');
      ok.hidden = true; nx.hidden = false; nx.textContent = i + 1 < qs.length ? S.t('Következő ▶') : S.t('Eredmény ▶'); nx.focus();
    });
    nx.addEventListener('click', function () {
      i++; if (i < qs.length) { ctl.reset(); ask(); return; }
      var res = finish('holvan', mapId, { pont: total, correct: hits, total: qs.length });
      main.querySelector('.tj-ctrl').hidden = true;
      main.querySelector('.tj-res').innerHTML = resultCard('holvan', mapId, res, '<p>' + hits + ' / ' + qs.length + S.t(' találat (vagy nagyon közeli tipp).</p>'), qs.length * 1000);
      main.querySelector('[data-again]').addEventListener('click', function () { gameHolvan(main, mapId); });
    });
    ask();
  }

  /* ---------------------------------------------------------------- MI EZ? */
  function gameMieza(main, mapId) {
    var M = prepMap(mapId), N = 10, pool = easyPool(M);
    var qs = shuf(pool).slice(0, N), i = 0, total = 0, good = 0, t0 = 0, ctl;
    main.innerHTML = crumbs(MODES.mieza.t) + '<h1>❓ Mi ez? <small class="muted">' + esc(M.m.t) + '</small></h1>' + mapChips('mieza', mapId) +
      '<div class="tj-bar"><div class="tj-q" aria-live="polite"></div><div class="tj-stat"></div></div><div class="tj-host"></div><div class="tj-opts"></div><div class="tj-res"></div>';
    var q = main.querySelector('.tj-q'), stat = main.querySelector('.tj-stat'), box = main.querySelector('.tj-opts');
    ctl = render(main.querySelector('.tj-host'), mapId, { hide: ['p'] });
    function distractors(o) {
      var same = pool.filter(function (x) { return x !== o && (M.m.kind !== 'termeszet' || x.k === o.k); });
      if (same.length < 3) same = pool.filter(function (x) { return x !== o; });
      if (S.level === 'egyetem') { /* nehezebb: a közeli (szomszédos) elemek közül */
        same.sort(function (a, b) { return hyp(a.c[0] - o.c[0], a.c[1] - o.c[1]) - hyp(b.c[0] - o.c[0], b.c[1] - o.c[1]); });
        return shuf(same.slice(0, 6)).slice(0, 3);
      }
      return shuf(same).slice(0, 3);
    }
    function ask() {
      var o = qs[i]; ctl.clearMarks(); ctl.unhighlight(); ctl.hideTip(); ctl.reset();
      ctl.highlight(o.id, 'tj-hl');
      if (o.t === 'p') ctl.focus(o.id, 1, W / 2.2);
      else if (o.tiny || Math.max(o.bb[2] - o.bb[0], o.bb[3] - o.bb[1]) < W * 0.05) ctl.focus(o.id, 8);
      q.innerHTML = '<span class="tj-qn">' + (i + 1) + '/' + qs.length + S.t('</span> Mi a kiemelt ') + (M.m.kind === 'termeszet' ? 'hely' : kindLabel(o)) + S.t(' neve?');
      stat.textContent = fmt(total) + S.t(' pont');
      var opts = shuf([o].concat(distractors(o)));
      box.innerHTML = opts.map(function (x) { return '<button type="button" class="btn tj-opt" data-id="' + esc(x.id) + '">' + esc(x.n) + '</button>'; }).join('');
      t0 = Date.now();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.tj-opt'); if (!b || box.dataset.lock) return;
      var o = qs[i], right = b.getAttribute('data-id') === o.id, sec = (Date.now() - t0) / 1000;
      var pts = right ? Math.max(500, Math.min(1000, Math.round((1000 - Math.max(0, sec - 5) * 33) / 10) * 10)) : 0;
      total += pts; if (right) good++;
      box.dataset.lock = '1';
      [].forEach.call(box.querySelectorAll('.tj-opt'), function (x) { x.disabled = true; if (x.getAttribute('data-id') === o.id) x.classList.add('tj-right'); });
      if (!right) b.classList.add('tj-wrong');
      ctl.tip((right ? S.t('✅ Helyes! <b>+') + fmt(pts) + S.t(' pont</b>') : '❌ Ez: <b>' + esc(o.n) + '</b>') + (o.cap ? '<br><span class="muted">' + (M.m.layer === 'hu' ? S.t('Megyeszékhely') : S.t('Főváros')) + ': ' + esc(o.cap) + '</span>' : ''));
      stat.textContent = fmt(total) + S.t(' pont');
      var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn primary tj-nextb'; nb.textContent = i + 1 < qs.length ? S.t('Következő ▶') : S.t('Eredmény ▶');
      box.appendChild(nb); nb.focus();
      nb.addEventListener('click', function () {
        delete box.dataset.lock; i++;
        if (i < qs.length) { ask(); return; }
        box.innerHTML = '';
        var res = finish('mieza', mapId, { pont: total, correct: good, total: qs.length });
        main.querySelector('.tj-res').innerHTML = resultCard('mieza', mapId, res, '<p>' + good + ' / ' + qs.length + S.t(' helyes válasz.</p>'), qs.length * 1000);
        main.querySelector('[data-again]').addEventListener('click', function () { gameMieza(main, mapId); });
      });
    });
    ask();
  }

  /* ---------------------------------------------------------------- FŐVÁROSOK */
  function gameFovaros(main, mapId) {
    var M = prepMap(mapId), PER = 5;
    var pool = shuf(easyPool(M).filter(function (o) { return o.cap; }));
    /* kevés fővárosú térképen (pl. Óceánia) kevesebb kör – a kijelzés („1/N”) és a maximum is ehhez igazodik */
    var ROUNDS = Math.max(1, Math.min(3, Math.floor(pool.length / PER))), round = 0, total = 0, good = 0, miss = 0, ctl, sel = null, left = 0;
    var hu = M.m.layer === 'hu';
    main.innerHTML = crumbs(MODES.fovaros.t) + '<h1>🏛️ ' + (hu ? S.t('Megyék és megyeszékhelyek') : S.t('Országok és fővárosok')) + ' <small class="muted">' + esc(M.m.t) + '</small></h1>' + mapChips('fovaros', mapId) +
      '<div class="tj-bar"><div class="tj-q" aria-live="polite"></div><div class="tj-stat"></div></div>' +
      '<div class="tj-pairwrap"><div class="tj-pairs"><div class="tj-col" data-col="a"></div><div class="tj-col" data-col="b"></div></div><div class="tj-host tj-small"></div></div><div class="tj-res"></div>' +
      S.t('<p class="muted tj-help">Válassz ki egy ') + (hu ? S.t('megyét') : S.t('országot')) + S.t(' (a térképen is látod, hol van), majd a ') + (hu ? S.t('székhelyét') : S.t('fővárosát')) + S.t('. Jó pár: +200 pont, hibás próba: −50 pont.</p>');
    var q = main.querySelector('.tj-q'), stat = main.querySelector('.tj-stat'), A = main.querySelector('[data-col="a"]'), B = main.querySelector('[data-col="b"]');
    ctl = render(main.querySelector('.tj-host'), mapId, { hide: ['p'] });
    function deal() {
      var set = pool.slice(round * PER, round * PER + PER); left = set.length; sel = null;
      ctl.clearMarks(); ctl.unhighlight(); ctl.hideTip();
      set.forEach(function (o) { ctl.highlight(o.id, 'tj-sel'); });
      q.innerHTML = '<span class="tj-qn">' + (round + 1) + '/' + ROUNDS + S.t('</span> Párosítsd!');
      A.innerHTML = shuf(set).map(function (o) { return '<button type="button" class="btn tj-pa" data-id="' + esc(o.id) + '">' + esc(o.n) + '</button>'; }).join('');
      B.innerHTML = shuf(set).map(function (o) { return '<button type="button" class="btn tj-pb" data-id="' + esc(o.id) + '">' + esc(o.cap) + '</button>'; }).join('');
      if (set.length) ctl.focusPoints(set.map(function (o) { return o.raw.cp || M.inv(o.c); }));
      stat.textContent = fmt(total) + S.t(' pont');
    }
    A.addEventListener('click', function (e) {
      var b = e.target.closest('.tj-pa'); if (!b || b.disabled) return;
      [].forEach.call(A.querySelectorAll('.tj-pa'), function (x) { x.classList.remove('on'); });
      b.classList.add('on'); sel = b.getAttribute('data-id');
      ctl.unhighlight(); [].forEach.call(A.querySelectorAll('.tj-pa'), function (x) { ctl.highlight(x.getAttribute('data-id'), x.disabled ? 'tj-done' : 'tj-sel'); });
      ctl.highlight(sel, 'tj-hl');
    });
    B.addEventListener('click', function (e) {
      var b = e.target.closest('.tj-pb'); if (!b || b.disabled) return;
      if (!sel) { ctl.tip(S.t('Először válassz ') + (hu ? S.t('megyét') : S.t('országot')) + S.t(' a bal oldali oszlopból!'), 1800); return; }
      var o = M.byId[sel];
      if (b.getAttribute('data-id') === sel) {
        total += 200; good++; left--;
        b.disabled = true; b.classList.add('tj-right');
        var ab = A.querySelector('[data-id="' + sel + '"]'); ab.disabled = true; ab.classList.remove('on'); ab.classList.add('tj-right');
        ctl.unhighlight(); [].forEach.call(A.querySelectorAll('.tj-pa'), function (x) { ctl.highlight(x.getAttribute('data-id'), x.disabled ? 'tj-done' : 'tj-sel'); });
        if (o.raw.cp) ctl.mark(o.raw.cp, 'tj-cap', o.cap);
        sel = null;
        if (!left) {
          round++;
          if (round < ROUNDS && pool.length >= (round + 1) * PER) { setTimeout(deal, 700); }
          else setTimeout(end, 600);
        }
      } else {
        total = Math.max(0, total - 50); miss++;
        b.classList.add('tj-wrong'); setTimeout(function () { b.classList.remove('tj-wrong'); }, 600);
      }
      stat.textContent = fmt(total) + S.t(' pont');
    });
    function end() {
      var res = finish('fovaros', mapId, { pont: total, correct: good, total: good + miss });
      main.querySelector('.tj-res').innerHTML = resultCard('fovaros', mapId, res, '<p>' + good + S.t(' jó pár, ') + miss + S.t(' hibás próbálkozás.</p>'), ROUNDS * PER * 200);
      main.querySelector('[data-again]').addEventListener('click', function () { gameFovaros(main, mapId); });
    }
    deal();
  }

  /* ---------------------------------------------------------------- TÉRKÉPES TIPP */
  function gameTipp(main, cat) {
    var N = 10, list = TIPP.filter(function (t) { return !cat || t.c === cat; });
    var qs = shuf(list).slice(0, N), i = 0, total = 0, near = 0, pin = null, done = false, ctl = null, curMap = null;
    main.innerHTML = crumbs(MODES.tipp.t) + S.t('<h1>🎯 Térképes tipp</h1>') +
      '<div class="tj-maps"><a class="chip' + (!cat ? ' on' : '') + '" href="#/terkep/tipp">🎲 Vegyes</a><a class="chip' + (cat === 'tort' ? ' on' : '') + S.t('" href="#/terkep/tipp?c=tort">🏛️ Történelem</a><a class="chip') + (cat === 'fold' ? ' on' : '') + S.t('" href="#/terkep/tipp?c=fold">🏔️ Földrajz</a></div>') +
      '<div class="tj-bar"><div class="tj-q" aria-live="polite"></div><div class="tj-stat"></div></div><div class="tj-host"></div>' +
      S.t('<div class="tj-ctrl"><button type="button" class="btn primary" data-ok disabled>✔ Itt van!</button><button type="button" class="btn" data-next hidden>Következő ▶</button></div><div class="tj-info"></div><div class="tj-res"></div>') +
      S.t('<p class="muted tj-help">Bökj a térképre (nagyíthatsz is), majd nyomd meg az „Itt van!” gombot. A pont a valós helytől mért távolságtól függ (legfeljebb 1000 kérdésenként).</p>');
    var q = main.querySelector('.tj-q'), stat = main.querySelector('.tj-stat'), ok = main.querySelector('[data-ok]'), nx = main.querySelector('[data-next]'), info = main.querySelector('.tj-info');
    function ask() {
      var t = qs[i]; pin = null; done = false; info.innerHTML = '';
      if (!ctl || curMap !== t.m) {
        curMap = t.m;
        ctl = render(main.querySelector('.tj-host'), t.m, { hide: ['p'], onPick: function (ll) { if (done) return; pin = ll; ctl.clearMarks(); ctl.mark(ll, 'tj-pin'); ok.disabled = false; } });
      } else { ctl.clearMarks(); ctl.unhighlight(); ctl.hideTip(); ctl.reset(); }
      ok.disabled = true; ok.hidden = false; nx.hidden = true;
      q.innerHTML = '<span class="tj-qn">' + (i + 1) + '/' + qs.length + '</span> ' + esc(t.q) + ' <span class="muted">(' + MAPS[t.m].ico + ' ' + esc(MAPS[t.m].t.replace(' országai', '').replace(' megyéi', '')) + ')</span>';
      stat.textContent = fmt(total) + S.t(' pont');
    }
    ok.addEventListener('click', function () {
      if (!pin || done) return; done = true;
      var t = qs[i], km = distanceKm(pin, t.p), pts = score(km, MAPS[t.m].maxKm);
      total += pts; if (pts >= 700) near++;
      ctl.mark(t.p, 'tj-target'); ctl.line(pin, t.p); ctl.focusPoints([pin, t.p]);
      ctl.tip('📏 ' + kmTxt(km) + ' – <b>+' + fmt(pts) + S.t(' pont</b>'));
      info.innerHTML = '<div class="note tj-note"><b>' + (pts >= 900 ? S.t('🎯 Szinte pontosan!') : pts >= 500 ? S.t('👍 Közel jártál!') : S.t('📍 A helyes válasz')) + '</b><p>' + esc(t.i) + '</p></div>';
      stat.textContent = fmt(total) + S.t(' pont');
      ok.hidden = true; nx.hidden = false; nx.textContent = i + 1 < qs.length ? S.t('Következő ▶') : S.t('Eredmény ▶'); nx.focus();
    });
    nx.addEventListener('click', function () {
      i++; if (i < qs.length) { ask(); return; }
      main.querySelector('.tj-ctrl').hidden = true; info.innerHTML = '';
      var res = finish('tipp', cat || '', { pont: total, correct: near, total: qs.length });
      main.querySelector('.tj-res').innerHTML = resultCard('tipp', cat, res, '<p>' + near + ' / ' + qs.length + S.t(' tipp volt nagyon közel (legalább 700 pont).</p>'), qs.length * 1000);
      main.querySelector('[data-again]').addEventListener('click', function () { gameTipp(main, cat); });
    });
    ask();
  }

  /* ---------------------------------------------------------------- IDŐRE */
  function gameVerseny(main, mapId) {
    var M = prepMap(mapId), SEC = 60, pool = shuf(easyPool(M)), i = 0, total = 0, good = 0, bad = 0, streak = 0, end = 0, timer = 0, busy = false, ctl;
    main.innerHTML = crumbs(MODES.verseny.t) + S.t('<h1>⏱️ Időre! <small class="muted">') + esc(M.m.t) + '</small></h1>' + mapChips('verseny', mapId) +
      S.t('<div class="tj-bar"><div class="tj-q" aria-live="polite"></div><div class="tj-stat"><span class="tj-time">60</span> mp · <span class="tj-pts">0</span> pont</div></div>') +
      S.t('<div class="tj-host"></div><div class="tj-ctrl"><button type="button" class="btn primary" data-start>▶ Indulás (60 másodperc)</button></div><div class="tj-res"></div>') +
      S.t('<p class="muted tj-help">Itt egy koppintás azonnal válasz. Jó válasz: 100 pont, sorozatban +50-nel több (legfeljebb 300). Rossz válasznál megmutatjuk a helyet, és jön a következő.</p>');
    var q = main.querySelector('.tj-q'), tEl = main.querySelector('.tj-time'), pEl = main.querySelector('.tj-pts'), st = main.querySelector('[data-start]');
    ctl = render(main.querySelector('.tj-host'), mapId, { hide: ['p'], onPick: function (ll, info) {
      if (!end || busy) return;
      var o = pool[i % pool.length], r = ctl.distanceTo(o.id, ll, [info.x, info.y]);
      if (r.hit) { streak++; good++; var p = Math.min(300, 100 + 50 * (streak - 1)); total += p; ctl.highlight(o.id, 'tj-ok'); ctl.tip('✅ +' + p, 600); next(350); }
      else { streak = 0; bad++; ctl.highlight(o.id, 'tj-bad'); var nm = info.item && info.item.n; ctl.tip('❌ ' + (nm ? 'Ez ' + esc(nm) + '. ' : '') + S.t('Itt van: ') + esc(o.n), 1100); next(1100); }
      pEl.textContent = fmt(total);
    } });
    function next(ms) { busy = true; setTimeout(function () { busy = false; if (!end) return; ctl.unhighlight(); ctl.clearMarks(); i++; ask(); }, ms); }
    function ask() { var o = pool[i % pool.length]; q.innerHTML = S.t('Hol van: <b>') + esc(o.n) + '</b>?' + (streak > 1 ? ' <span class="tj-streak">🔥 ' + streak + '</span>' : ''); }
    function tick() {
      if (!main.contains(tEl)) { clearInterval(timer); return; }
      var left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); tEl.textContent = left;
      if (left <= 0) {
        clearInterval(timer); end = 0; q.innerHTML = S.t('⏰ Lejárt az idő!'); ctl.unhighlight(); ctl.hideTip();
        var res = finish('verseny', mapId, { pont: total, correct: good, total: good + bad });
        main.querySelector('.tj-res').innerHTML = resultCard('verseny', mapId, res, '<p>' + good + S.t(' találat, ') + bad + S.t(' tévedés 60 másodperc alatt.</p>'));
        main.querySelector('[data-again]').addEventListener('click', function () { gameVerseny(main, mapId); });
      }
    }
    st.addEventListener('click', function () {
      st.parentNode.hidden = true; end = Date.now() + SEC * 1000; ask(); timer = setInterval(tick, 250);
    });
    q.innerHTML = S.t('Készen állsz? A térképet előre is nagyíthatod.');
  }

  /* ---------------------------------------------------------------- FELFEDEZŐ */
  function explore(main, mapId) {
    var M = prepMap(mapId), ctl;
    main.innerHTML = crumbs(MODES.felfedez.t) + S.t('<h1>🔎 Felfedező <small class="muted">') + esc(M.m.t) + '</small></h1>' + mapChips('felfedez', mapId) +
      S.t('<div class="tj-bar"><div class="tj-q" aria-live="polite">Bökj a térképre!</div><label class="tj-lbl"><input type="checkbox" data-lab checked> nevek</label></div><div class="tj-host"></div>') +
      '<p class="tj-actions"><a class="btn" href="#/terkep/holvan?m=' + mapId + S.t('">📍 Hol van? – játék ezen a térképen</a> <a class="btn" href="#/terkep/mieza?m=') + mapId + '">❓ Mi ez?</a></p>';
    var q = main.querySelector('.tj-q');
    S.store.set('terkep.map', mapId);
    ctl = render(main.querySelector('.tj-host'), mapId, { labels: true, onPick: function (ll, info) {
      var o = info.near || info.item;
      ctl.unhighlight(); ctl.clearMarks();
      var coord = S.fmtNum(Math.abs(ll[1]), 2, 'fix') + '° ' + (ll[1] >= 0 ? S.t('É') : 'D') + ', ' + S.fmtNum(Math.abs(ll[0]), 2, 'fix') + '° ' + (ll[0] >= 0 ? 'K' : 'Ny');
      if (!o) { ctl.mark(ll, 'tj-pin'); q.innerHTML = (M.m.layer === 'hu' ? S.t('Határon túli terület') : S.t('Tenger, óceán vagy nem kérdezett terület')) + ' · <span class="muted">' + coord + '</span>'; return; }
      ctl.highlight(o.id, 'tj-hl');
      q.innerHTML = '<b>' + esc(o.n) + '</b>' + (kindLabel(o) && M.m.kind === 'termeszet' ? ' <span class="muted">(' + kindLabel(o) + ')</span>' : '') +
        (o.cap ? ' · ' + (M.m.layer === 'hu' ? S.t('székhely') : S.t('főváros')) + ': ' + esc(o.cap) : '') + (o.kont && KONT[o.kont] && M.m.layer === 'world' ? ' · ' + KONT[o.kont] : '') + ' <span class="muted">· ' + coord + '</span>';
      if (o.raw.cp) ctl.mark(o.raw.cp, 'tj-cap', o.cap);
    } });
    main.querySelector('[data-lab]').addEventListener('change', function (e) { ctl.setLabels(e.target.checked); });
  }

  /* ---------------------------------------------------------------- útvonal */
  S.addRoute('terkep', { title: S.t('Térképjáték'), nav: '', page: function (main, rest, params) {
    if (!G()) { main.innerHTML = crumbs() + S.t('<h1>🗺️ Földrajzi térképjáték</h1><p class="muted">A térképadatok még töltődnek…</p>'); if (S.need) S.need(function () { if (/^#\/terkep/.test(location.hash)) S.routes.terkep.page(main, rest, params); }); return true; }
    var mode = rest[0] || '', mapId = params && params.m && MAPS[params.m] ? params.m : 'europa';
    if (!mode) return hub(main);
    if (!MODES[mode]) return false;
    if (mode === 'tipp') { gameTipp(main, params && (params.c === 'tort' || params.c === 'fold') ? params.c : ''); return true; }
    if (!mapOk(mode, mapId)) mapId = 'europa';
    if (mode !== 'felfedez') S.store.set('terkep.map', mapId);
    ({ holvan: gameHolvan, mieza: gameMieza, fovaros: gameFovaros, verseny: gameVerseny, felfedez: explore })[mode](main, mapId);
    return true;
  } });

  /* ---------------------------------------------------------------- nyilvános motor */
  S.mapGuess = {
    get maps() { return MAPS; },
    render: render,
    distanceKm: distanceKm,
    score: score,
    questions: TIPP,
    item: function (mapId, id) { var M = prepMap(mapId); return M ? M.byId[id] : null; },
    pool: function (mapId) { var M = prepMap(mapId); return M ? M.pool.slice() : []; },
    ready: function (cb) { if (G()) cb(); else if (S.need) S.need(cb); }
  };
})();
