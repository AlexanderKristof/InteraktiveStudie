/* Biológiai szimulációk: populációdinamika, öröklődés, járványmodell, evolúció.
 * Oldalak:  #/biosim  (áttekintő)   ·   #/biosim/<szim>  (rokanyul, oroklodes, jarvany, evolucio)
 * Widgetek (leckébe is beilleszthetők: widget: { type: 'biosim-lv' }):
 *   biosim-lv, biosim-abm, biosim-punnett, biosim-csaladfa, biosim-sir, biosim-pottyok, biosim-bogarak, biosim-sodrodas
 * A számoló rész (STUDIE.biosim) DOM nélkül is fut – tesztje: node tools/biosim-teszt.js */
(function () {
  'use strict';
  var S = (window.STUDIE = window.STUDIE || {});

  /* =====================================================================
   * MODELLEK (tiszta függvények)
   * ===================================================================== */
  /* Kiszámítható véletlenszám-generátor (mulberry32) – tesztekhez és az újrajátszhatósághoz. */
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function binom(n, p, r) {
    if (p <= 0) return 0; if (p >= 1) return n;
    if (n > 400) { // normális közelítés nagy n-re
      var k = Math.round(n * p + gauss(r) * Math.sqrt(n * p * (1 - p)));
      return Math.max(0, Math.min(n, k));
    }
    var c = 0; for (var i = 0; i < n; i++) if (r() < p) c++;
    return c;
  }
  function rk4(f, y, h) {
    var n = y.length, k1 = f(y), t = [], i;
    for (i = 0; i < n; i++) t[i] = y[i] + h / 2 * k1[i];
    var k2 = f(t); for (i = 0; i < n; i++) t[i] = y[i] + h / 2 * k2[i];
    var k3 = f(t); for (i = 0; i < n; i++) t[i] = y[i] + h * k3[i];
    var k4 = f(t), o = [];
    for (i = 0; i < n; i++) o[i] = y[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return o;
  }

  /* ---------- 1. Lotka–Volterra ----------
   * x: nyulak, y: rókák.  dx/dt = a·x·(1 − x/K) − b·x·y,  dy/dt = e·b·x·y − c·y   (K = 0: nincs korlát) */
  var LV = {
    deriv: function (p) {
      return function (s) {
        var x = s[0], y = s[1], g = p.K > 0 ? 1 - x / p.K : 1;
        return [p.a * x * g - p.b * x * y, p.e * p.b * x * y - p.c * y];
      };
    },
    simulate: function (p, x0, y0, T, h) {
      h = h || 0.01;
      var f = LV.deriv(p), s = [x0, y0], n = Math.round(T / h), every = Math.max(1, Math.round(0.05 / h)), out = { t: [0], x: [x0], y: [y0] };
      for (var i = 1; i <= n; i++) {
        s = rk4(f, s, h);
        if (s[0] < 0) s[0] = 0; if (s[1] < 0) s[1] = 0;
        if (i % every === 0) { out.t.push(i * h); out.x.push(s[0]); out.y.push(s[1]); }
      }
      return out;
    },
    /* Megmaradó mennyiség (csak K = 0 esetén): V = e·b·x − c·ln x + b·y − a·ln y */
    invariant: function (p, x, y) { return p.e * p.b * x - p.c * Math.log(x) + p.b * y - p.a * Math.log(y); },
    equilibrium: function (p) {
      var x = p.c / (p.e * p.b);
      if (p.K > 0) { if (x >= p.K) return { x: p.K, y: 0 }; return { x: x, y: p.a / p.b * (1 - x / p.K) }; }
      return { x: x, y: p.a / p.b };
    },
    /* kis kilengésekre érvényes periódus: 2π/√(a·c) */
    period0: function (p) { return 2 * Math.PI / Math.sqrt(p.a * p.c); },
    /* csúcsok közti átlagos idő a szimulációból */
    period: function (sim) {
      var pk = [], x = sim.x;
      for (var i = 1; i < x.length - 1; i++) if (x[i] > x[i - 1] && x[i] >= x[i + 1]) pk.push(sim.t[i]);
      if (pk.length < 2) return null;
      return (pk[pk.length - 1] - pk[0]) / (pk.length - 1);
    }
  };

  /* ---------- 1b. Egyedalapú (agent-based) rácsmodell: fű, nyulak, rókák ----------
   * Tórusz alakú rács (ami kimegy jobbra, bejön balra). Minden lépésben:
   *  fű: a lelegelt cella `regrow` lépés után kinő újra;
   *  nyúl: lép egyet, 1 energiát éget; ha füvet talál, megeszi (+rGain); rRep valószínűséggel kettéoszlik (energiát megfelezik);
   *  róka: lép egyet, 1 energiát éget; ha nyulat talál a cellájában, megeszi (+fGain); fRep valószínűséggel szaporodik;
   *  akinek elfogy az energiája, elpusztul. */
  var ABM = {
    defaults: { W: 48, H: 32, rabbits: 300, foxes: 30, rRep: 0.05, fRep: 0.04, rGain: 4, fGain: 16, regrow: 10, maxR: 3000, maxF: 1500 },
    create: function (opt, seed) {
      var o = {}, k; for (k in ABM.defaults) o[k] = ABM.defaults[k]; for (k in opt || {}) if (opt[k] != null) o[k] = opt[k];
      var r = rng(seed || 1), n = o.W * o.H, w = { o: o, r: r, t: 0, grass: new Int16Array(n), R: [], F: [], hist: [] };
      for (var i = 0; i < n; i++) w.grass[i] = r() < 0.5 ? 0 : Math.floor(r() * o.regrow);
      for (i = 0; i < o.rabbits; i++) w.R.push({ x: Math.floor(r() * o.W), y: Math.floor(r() * o.H), e: 1 + Math.floor(r() * 2 * o.rGain) });
      for (i = 0; i < o.foxes; i++) w.F.push({ x: Math.floor(r() * o.W), y: Math.floor(r() * o.H), e: 1 + Math.floor(r() * 2 * o.fGain) });
      w.hist.push([0, w.R.length, w.F.length, ABM.grassShare(w)]);
      return w;
    },
    grassShare: function (w) { var g = 0; for (var i = 0; i < w.grass.length; i++) if (w.grass[i] === 0) g++; return g / w.grass.length; },
    step: function (w) {
      var o = w.o, r = w.r, W = o.W, H = o.H, i, a, nR = [], nF = [];
      function mv(a) { a.x = (a.x + Math.floor(r() * 3) - 1 + W) % W; a.y = (a.y + Math.floor(r() * 3) - 1 + H) % H; }
      for (i = 0; i < w.grass.length; i++) if (w.grass[i] > 0) w.grass[i]--;
      for (i = 0; i < w.R.length; i++) {
        a = w.R[i]; mv(a); a.e--;
        var c = a.y * W + a.x;
        if (w.grass[c] === 0) { w.grass[c] = o.regrow; a.e += o.rGain; }
        if (a.e <= 0) continue;
        nR.push(a);
        if (r() < o.rRep && w.R.length + nR.length < o.maxR * 2) { var h1 = Math.floor(a.e / 2); if (h1 > 0) { a.e -= h1; nR.push({ x: a.x, y: a.y, e: h1 }); } }
      }
      if (nR.length > o.maxR) { // túlnépesedés: véletlenszerű ritkítás (éhezés)
        for (i = nR.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), tmp = nR[i]; nR[i] = nR[j]; nR[j] = tmp; }
        nR.length = o.maxR;
      }
      // cellánkénti nyúllista a rókáknak
      var head = new Int32Array(W * H), next = new Int32Array(nR.length), alive = new Uint8Array(nR.length);
      for (i = 0; i < head.length; i++) head[i] = -1;
      for (i = 0; i < nR.length; i++) { var cc = nR[i].y * W + nR[i].x; next[i] = head[cc]; head[cc] = i; alive[i] = 1; }
      for (i = 0; i < w.F.length; i++) {
        a = w.F[i]; mv(a); a.e--;
        var cf = a.y * W + a.x, v = head[cf];
        while (v >= 0 && !alive[v]) v = next[v];
        if (v >= 0) { alive[v] = 0; head[cf] = next[v]; a.e += o.fGain; }
        if (a.e <= 0) continue;
        nF.push(a);
        if (r() < o.fRep && nF.length < o.maxF) { var h2 = Math.floor(a.e / 2); if (h2 > 0) { a.e -= h2; nF.push({ x: a.x, y: a.y, e: h2 }); } }
      }
      w.R = nR.filter(function (x, k) { return alive[k]; });
      w.F = nF; w.t++;
      w.hist.push([w.t, w.R.length, w.F.length, ABM.grassShare(w)]);
      if (w.hist.length > 4000) w.hist.splice(0, w.hist.length - 4000);
      return w;
    }
  };

  /* ---------- 2. Öröklődés ----------
   * Módok: dom (domináns–recesszív), int (intermedier), abo (vércsoport, kodomináns),
   *        x (X-hez kötött recesszív, színvakság), di (dihibrid, két gén). */
  var GEN = {
    MODES: {
      dom: { title: S.t('Domináns–recesszív (borsó magszíne)'), ord: ['A', 'a'], mom: ['AA', 'Aa', 'aa'], dad: ['AA', 'Aa', 'aa'] },
      int: { title: S.t('Intermedier (csodatölcsér virágszíne)'), ord: ['P', 'F'], mom: ['PP', 'PF', 'FF'], dad: ['PP', 'PF', 'FF'] },
      abo: { title: S.t('AB0 vércsoport (kodominancia)'), ord: ['IA', 'IB', 'i'], mom: ['IAIA', 'IAi', 'IBIB', 'IBi', 'IAIB', 'ii'], dad: ['IAIA', 'IAi', 'IBIB', 'IBi', 'IAIB', 'ii'] },
      x: { title: S.t('X-hez kötött recesszív (színvakság)'), ord: ['XA', 'Xa', 'Y'], mom: ['XAXA', 'XAXa', 'XaXa'], dad: ['XAY', 'XaY'] },
      di: { title: S.t('Dihibrid (borsó: szín és alak)'), ord: ['A', 'a', 'B', 'b'], mom: ['AABB', 'AABb', 'AAbb', 'AaBB', 'AaBb', 'Aabb', 'aaBB', 'aaBb', 'aabb'], dad: ['AABB', 'AABb', 'AAbb', 'AaBB', 'AaBb', 'Aabb', 'aaBB', 'aaBb', 'aabb'] }
    },
    tokens: function (mode, g) {
      var ord = GEN.MODES[mode].ord.slice().sort(function (a, b) { return b.length - a.length; }), out = [];
      while (g.length) {
        var hit = null;
        for (var i = 0; i < ord.length; i++) if (g.indexOf(ord[i]) === 0) { hit = ord[i]; break; }
        if (!hit) throw new Error(S.t('Ismeretlen allél: ') + g);
        out.push(hit); g = g.slice(hit.length);
      }
      return out;
    },
    norm: function (mode, toks) {
      var ord = GEN.MODES[mode].ord;
      function srt(a) { return a.slice().sort(function (x, y) { return ord.indexOf(x) - ord.indexOf(y); }); }
      if (mode === 'di') {
        var A = toks.filter(function (t) { return /^a$/i.test(t); }), B = toks.filter(function (t) { return /^b$/i.test(t); });
        return srt(A).join('') + srt(B).join('');
      }
      return srt(toks).join('');
    },
    gametes: function (mode, g) {
      var t = GEN.tokens(mode, g);
      if (mode === 'di') return [[t[0], t[2]], [t[0], t[3]], [t[1], t[2]], [t[1], t[3]]];
      return [[t[0]], [t[1]]];
    },
    cross: function (mode, mom, dad) {
      var rows = GEN.gametes(mode, mom), cols = GEN.gametes(mode, dad), cells = [], counts = {}, pheno = {}, order = [], porder = [];
      rows.forEach(function (rg) {
        var row = [];
        cols.forEach(function (cg) {
          var k = GEN.norm(mode, rg.concat(cg)), ph = GEN.pheno(mode, k);
          row.push(k);
          if (!counts[k]) { counts[k] = 0; order.push(k); } counts[k]++;
          if (!pheno[ph]) { pheno[ph] = 0; porder.push(ph); } pheno[ph]++;
        });
        cells.push(row);
      });
      var allPh = GEN.phenoList(mode);
      porder.sort(function (a, b) { return allPh.indexOf(a) - allPh.indexOf(b); });
      return { rows: rows, cols: cols, cells: cells, counts: counts, order: order, pheno: pheno, porder: porder, total: rows.length * cols.length };
    },
    phenoList: function (mode) {
      return {
        dom: ['sárga', 'zöld'], int: ['piros', 'rózsaszín', 'fehér'], abo: ['A', 'B', 'AB', '0'],
        x: ['ép látású lány', 'ép látású (hordozó) lány', 'színvak lány', 'ép látású fiú', 'színvak fiú'],
        di: ['sárga, sima', 'sárga, ráncos', 'zöld, sima', 'zöld, ráncos']
      }[mode];
    },
    pheno: function (mode, k) {
      if (mode === 'dom') return k.indexOf('A') >= 0 ? 'sárga' : 'zöld';
      if (mode === 'int') return k === 'PP' ? 'piros' : k === 'FF' ? 'fehér' : 'rózsaszín';
      if (mode === 'abo') { var a = k.indexOf('IA') >= 0, b = k.indexOf('IB') >= 0; return a && b ? 'AB' : a ? 'A' : b ? 'B' : '0'; }
      if (mode === 'x') {
        if (k.indexOf('Y') >= 0) return k.indexOf('XA') >= 0 ? 'ép látású fiú' : 'színvak fiú';
        return k === 'XAXA' ? 'ép látású lány' : k === 'XaXa' ? 'színvak lány' : 'ép látású (hordozó) lány';
      }
      if (mode === 'di') return (k.indexOf('A') >= 0 ? 'sárga' : 'zöld') + ', ' + (k.indexOf('B') >= 0 ? 'sima' : S.t('ráncos'));
      return k;
    },
    /* n véletlen utód: mindkét szülő 50–50%-kal adja egyik allélját (dihibridnél génenként függetlenül) */
    sample: function (mode, mom, dad, n, r) {
      var c = GEN.cross(mode, mom, dad), out = {};
      for (var i = 0; i < n; i++) {
        var ri = Math.floor(r() * c.rows.length), ci = Math.floor(r() * c.cols.length), ph = GEN.pheno(mode, c.cells[ri][ci]);
        out[ph] = (out[ph] || 0) + 1;
      }
      return out;
    }
  };

  /* ---------- 3. Járványmodell: SIR / SEIR ----------
   * dS/dt = −β·S·I/N,  dE/dt = β·S·I/N − σ·E,  dI/dt = σ·E − γ·I,  dR/dt = γ·I
   * β = R0/D, γ = 1/D (D: átlagos fertőző időszak), σ = 1/L (L: lappangási idő; L = 0 → SIR).
   * Az oltottak (V = v·N) kezdettől védettek, nem vesznek részt a terjedésben. */
  var SIR = {
    simulate: function (p) {
      var N = p.N || 10000, I0 = p.I0 == null ? 10 : p.I0, V = Math.round((p.v || 0) * N), D = p.D, L = p.L || 0, days = p.days || 365, h = p.h || 0.05;
      var beta = p.R0 / D, gamma = 1 / D, sigma = L > 0 ? 1 / L : 0, seir = L > 0;
      I0 = Math.min(I0, N - V);
      var y = [N - V - I0, 0, I0, 0];
      function f(s) {
        var inf = beta * s[0] * s[2] / N;
        return seir ? [-inf, inf - sigma * s[1], sigma * s[1] - gamma * s[2], gamma * s[2]] : [-inf, 0, inf - gamma * s[2], gamma * s[2]];
      }
      var out = { t: [0], S: [y[0]], E: [0], I: [y[2]], R: [0], V: V, N: N, peak: y[2], peakDay: 0 }, steps = Math.round(1 / h);
      for (var d = 1; d <= days; d++) {
        for (var k = 0; k < steps; k++) y = rk4(f, y, h);
        out.t.push(d); out.S.push(y[0]); out.E.push(y[1]); out.I.push(y[2]); out.R.push(y[3]);
        if (y[2] > out.peak) { out.peak = y[2]; out.peakDay = d; }
      }
      out.final = y;
      out.everInfected = I0 + (N - V - I0 - y[0]); // a kezdeti fertőzöttek + akik később fertőződtek
      return out;
    },
    threshold: function (R0) { return R0 <= 1 ? 0 : 1 - 1 / R0; },
    /* végső méret: z = s0·(1 − e^(−R0·z)) (z: a népesség megfertőződő hányada, s0: kezdeti fogékony hányad) – Newton-módszer */
    finalSize: function (R0, s0) {
      if (R0 * s0 <= 1) return 0;
      var z = s0;
      for (var i = 0; i < 60; i++) { var g = z - s0 * (1 - Math.exp(-R0 * z)), dg = 1 - s0 * R0 * Math.exp(-R0 * z); z -= g / dg; }
      return z;
    }
  };

  /* ---------- 4. Evolúció ----------
   * Bogárszín: c ∈ [0, 1] (0 = világos homokszín, 0,5 = fűzöld, 1 = sötétbarna). A madár a háttértől
   * jobban elütő bogarat nagyobb eséllyel veszi észre: súly = (0,03 + |c − háttér|)^k, ahol k a „madár szeme” (0 = vak, véletlen). */
  var EVO = {
    weight: function (c, bg, k) { return Math.pow(0.03 + Math.abs(c - bg), k); },
    /* nEat bogár elfogyasztása; visszaadja a túlélők indexeit */
    hunt: function (cols, bg, k, nEat, r) {
      var alive = cols.map(function (c, i) { return i; });
      for (var e = 0; e < nEat && alive.length > 1; e++) {
        var i = EVO.pick(cols, alive, bg, k, r);
        alive.splice(alive.indexOf(i), 1);
      }
      return alive;
    },
    pick: function (cols, alive, bg, k, r) {
      var tot = 0, i, w = [];
      for (i = 0; i < alive.length; i++) { w[i] = EVO.weight(cols[alive[i]], bg, k); tot += w[i]; }
      var x = r() * tot;
      for (i = 0; i < alive.length; i++) { x -= w[i]; if (x <= 0) return alive[i]; }
      return alive[alive.length - 1];
    },
    /* a túlélők véletlenszerűen szaporodnak, amíg vissza nem áll az N egyedszám; az utód színe = szülő + mutáció */
    reproduce: function (parents, N, sigma, r) {
      var out = [];
      for (var i = 0; i < N; i++) {
        var p = parents[i < parents.length ? i : Math.floor(r() * parents.length)];
        out.push(Math.max(0, Math.min(1, p + (sigma > 0 ? gauss(r) * sigma : 0))));
      }
      return out;
    },
    mean: function (a) { var s = 0; a.forEach(function (x) { s += x; }); return a.length ? s / a.length : 0; },
    /* Wright–Fisher-modell: 2N génkópia, p' = p(1+s)/(1+s·p), majd binomiális mintavétel */
    wf: function (p, N, s, r) {
      var q = s ? p * (1 + s) / (1 + s * p) : p;
      return binom(2 * N, q, r) / (2 * N);
    },
    fixProb: function (p0, N, s) { // Kimura-féle rögzülési valószínűség
      if (!s) return p0;
      return (1 - Math.exp(-4 * N * s * p0)) / (1 - Math.exp(-4 * N * s));
    },
    meanAbsorb: function (p0, N) { // semleges allél átlagos „kifutási” ideje nemzedékben (Kimura–Ohta)
      if (p0 <= 0 || p0 >= 1) return 0;
      return -4 * N * (p0 * Math.log(p0) + (1 - p0) * Math.log(1 - p0));
    }
  };

  S.biosim = { rng: rng, gauss: gauss, binom: binom, rk4: rk4, lv: LV, abm: ABM, gen: GEN, sir: SIR, evo: EVO };
  if (!S.addWidget || !S.addRoute) return; // csak a modellek (pl. node-teszt core.js nélkül)
  /* =====================================================================
   * FELÜLET – közös segédfüggvények
   * ===================================================================== */
  var esc = function (s) { return S.esc(s); }, fmt = function (n, d) { return S.fmt(n, d); };
  function isUni() { return S.level === 'egyetem'; }
  function q(el, n) { return el.querySelector('[data-bs="' + n + '"]'); }
  function reduced() {
    return document.documentElement.classList.contains('no-motion') || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function head(title, help) {
    return '<div class="w-title">' + esc(title) + '</div>' + (help ? '<p class="w-help">' + S.inline(help) + '</p>' : '');
  }
  function rngC(k, label, min, max, step, val, unit, d) {
    d = d == null ? 2 : d;
    return '<label><span class="lv"><span>' + esc(label) + '</span><b><span data-v="' + k + '">' + fmt(val, d) + '</span> ' + esc(unit || '') + '</b></span>' +
      '<input type="range" data-k="' + k + '" data-d="' + d + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '" aria-label="' + esc(label) + '"></label>';
  }
  function bind(box, update, show) {
    var inputs = box.querySelectorAll('input[type=range][data-k]');
    function read() {
      var v = {};
      Array.prototype.forEach.call(inputs, function (i) {
        v[i.dataset.k] = parseFloat(i.value);
        var o = box.querySelector('[data-v="' + i.dataset.k + '"]');
        if (o) o.textContent = show && show[i.dataset.k] ? show[i.dataset.k](v[i.dataset.k]) : fmt(v[i.dataset.k], +i.dataset.d);
      });
      return v;
    }
    Array.prototype.forEach.call(inputs, function (i) { i.addEventListener('input', function () { update(read(), i.dataset.k); }); });
    update(read(), null);
    return read;
  }
  function seg(name, opts, cur, label) {
    return '<div class="seg bs-seg" data-bseg="' + name + '" role="group"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + opts.map(function (o) {
      return '<button type="button" data-val="' + esc(o[0]) + '" aria-pressed="' + (o[0] === cur) + '" class="' + (o[0] === cur ? 'on' : '') + '">' + esc(o[1]) + '</button>';
    }).join('') + '</div>';
  }
  function onSeg(el, name, cb) {
    var box = el.querySelector('[data-bseg="' + name + '"]');
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        cb(b.dataset.val);
      });
    });
  }
  function res(items) {
    return '<div class="w-res bs-res">' + items.map(function (x) { return '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><small>' + esc(x[0]) + '</small><b>' + x[1] + '</b></div>'; }).join('') + '</div>';
  }
  function legend(items) {
    return '<div class="bs-legend">' + items.map(function (x) { return '<span><i style="background:' + x[0] + '"></i>' + esc(x[1]) + '</span>'; }).join('') + '</div>';
  }
  /* „Mit figyelj meg?” + „Miért?” + egyetemi szinten a modell egyenletei */
  function learn(obs, why, uniText) {
    return S.t('<div class="bs-learn"><div class="bs-obs"><b>🔍 Mit figyelj meg?</b><ol>') + obs.map(function (o) { return '<li>' + S.inline(o) + '</li>'; }).join('') + '</ol></div>' +
      '<details class="bs-why"' + (isUni() ? '' : ' open') + S.t('><summary>💡 Miért? – a magyarázat</summary>') + S.md(why) + '</details></div>' +
      (uniText ? (isUni() ? S.t('<div class="bs-uni"><b>🎓 Egyetemi szint – egyenletek és képletek</b>') + S.md(uniText) + '</div>'
        : S.t('<p class="bs-small">🎓 A modell egyenleteit és képleteit egyetemi szinten látod (fent: 🎒 → 🎓 szintváltó).</p>')) : '');
  }
  /* Animáció szüneteltethető indítás/szünet gombbal; leáll, ha a widget eltűnik az oldalról (oldalváltás).
   * Csökkentett mozgás beállításnál nem indul el magától. */
  function animator(el, step, btn, label) {
    var st = { on: false, raf: 0, last: null };
    function paint() { if (btn) { btn.innerHTML = st.on ? S.t('⏸ Szünet') : '▶ ' + (label || S.t('Indítás')); btn.setAttribute('aria-pressed', String(st.on)); } }
    function tick(t) {
      st.raf = 0;
      if (!document.body.contains(el)) { st.on = false; return; }
      if (!st.on) return;
      var dt = st.last == null ? 0 : Math.min(0.05, (t - st.last) / 1000); st.last = t;
      if (!document.hidden) step(dt);
      if (st.on) st.raf = requestAnimationFrame(tick);
    }
    var api = {
      play: function () { if (st.on) return; st.on = true; st.last = null; if (!st.raf) st.raf = requestAnimationFrame(tick); paint(); },
      pause: function () { st.on = false; if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; } paint(); },
      toggle: function () { if (st.on) api.pause(); else api.play(); },
      on: function () { return st.on; },
      auto: function () { if (!reduced()) api.play(); else paint(); }
    };
    if (btn) btn.addEventListener('click', api.toggle);
    paint();
    return api;
  }
  function motionNote() { return reduced() ? S.t('<p class="bs-small">♿ Csökkentett mozgás van beállítva: az animáció csak a ▶ gombra indul el.</p>') : ''; }
  function canvas(cv, W, H) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return c;
  }
  function cssVar(el, n, def) { try { var v = getComputedStyle(el).getPropertyValue(n).trim(); return v || def; } catch (e) { return def; } }
  function cvPos(cv, e, W, H) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  function niceStep(range, n) {
    var raw = range / n, m = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), f = raw / m;
    return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * m;
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  /* Egyszerű SVG-vonaldiagram. o: { w, h, x0, x1, y0, y1, series: [{ pts, c, w, dash, fill }], hl: [{ y, c, t }], vl: [{ x, c, t }],
   * dots: [{ x, y, c, r }], xl, yl, xt: [[érték, felirat]], yf: felirat-függvény, label }. Visszaad: { html, sx, sy } */
  function chart(o) {
    var W = o.w || 480, H = o.h || 220, L = o.L || 48, R = 12, T = 12, B = 36;
    var x0 = o.x0 || 0, x1 = o.x1, y0 = o.y0 || 0, y1 = o.y1;
    if (!(x1 > x0)) x1 = x0 + 1; if (!(y1 > y0)) y1 = y0 + 1;
    function sx(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function sy(y) { return H - B - (y - y0) / (y1 - y0) * (H - T - B); }
    var g = '', st, v, yf = o.yf || function (v, st) { return fmt(v, st < 1 ? (st < 0.1 ? 2 : 1) : 0); };
    st = niceStep(y1 - y0, o.yn || 4);
    for (v = Math.ceil(y0 / st - 1e-9) * st; v <= y1 + 1e-9; v += st) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + r1(sy(v)) + '" y2="' + r1(sy(v)) + '" class="bs-gl"/>' +
        '<text x="' + (L - 6) + '" y="' + r1(sy(v) + 4) + '" text-anchor="end" class="bs-tick">' + esc(yf(v, st)) + '</text>';
    }
    var xt = o.xt;
    if (!xt) { xt = []; st = niceStep(x1 - x0, o.xn || 6); for (v = Math.ceil(x0 / st - 1e-9) * st; v <= x1 + 1e-9; v += st) xt.push([v, fmt(v, st < 1 ? 1 : 0)]); }
    xt.forEach(function (t) {
      g += '<line x1="' + r1(sx(t[0])) + '" x2="' + r1(sx(t[0])) + '" y1="' + T + '" y2="' + (H - B) + '" class="bs-gl"/>' +
        '<text x="' + r1(sx(t[0])) + '" y="' + (H - B + 15) + '" text-anchor="middle" class="bs-tick">' + esc(t[1]) + '</text>';
    });
    g += '<line x1="' + L + '" x2="' + L + '" y1="' + T + '" y2="' + (H - B) + '" class="bs-axis"/><line x1="' + L + '" x2="' + (W - R) + '" y1="' + (H - B) + '" y2="' + (H - B) + '" class="bs-axis"/>';
    if (o.xl) g += '<text x="' + ((L + W - R) / 2) + '" y="' + (H - 4) + '" text-anchor="middle" class="bs-lab">' + esc(o.xl) + '</text>';
    if (o.yl) g += '<text transform="translate(12 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle" class="bs-lab">' + esc(o.yl) + '</text>';
    function clampY(y) { return Math.max(T - 2, Math.min(H - B + 2, y)); }
    (o.series || []).forEach(function (s) {
      if (!s.pts.length) return;
      var d = s.pts.map(function (p, i) { return (i ? 'L' : 'M') + r1(sx(p[0])) + ' ' + r1(clampY(sy(p[1]))); }).join(' ');
      if (s.fill) g += '<path d="' + d + ' L' + r1(sx(s.pts[s.pts.length - 1][0])) + ' ' + r1(sy(y0)) + ' L' + r1(sx(s.pts[0][0])) + ' ' + r1(sy(y0)) + ' Z" fill="' + s.c + '" opacity=".14"/>';
      g += '<path d="' + d + '" fill="none" stroke="' + s.c + '" stroke-width="' + (s.w || 2) + '" stroke-linejoin="round"' + (s.dash ? ' stroke-dasharray="' + s.dash + '"' : '') + '/>';
    });
    (o.hl || []).forEach(function (h) {
      if (h.y < y0 || h.y > y1) return;
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + r1(sy(h.y)) + '" y2="' + r1(sy(h.y)) + '" stroke="' + (h.c || 'currentColor') + '" stroke-dasharray="5 4" stroke-width="1.3"/>' +
        (h.t ? '<text x="' + (W - R - 4) + '" y="' + r1(sy(h.y) - 5) + '" text-anchor="end" class="bs-note-t" fill="' + (h.c || 'currentColor') + '">' + esc(h.t) + '</text>' : '');
    });
    (o.vl || []).forEach(function (h) {
      if (h.x < x0 || h.x > x1) return;
      g += '<line x1="' + r1(sx(h.x)) + '" x2="' + r1(sx(h.x)) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + (h.c || 'currentColor') + '" stroke-dasharray="5 4" stroke-width="1.3"/>' +
        (h.t ? '<text x="' + r1(sx(h.x) + 4) + '" y="' + (T + 12) + '" class="bs-note-t" fill="' + (h.c || 'currentColor') + '">' + esc(h.t) + '</text>' : '');
    });
    (o.dots || []).forEach(function (d) { g += '<circle cx="' + r1(sx(d.x)) + '" cy="' + r1(sy(d.y)) + '" r="' + (d.r || 4) + '" fill="' + d.c + '" stroke="var(--surface)" stroke-width="1.5"' + (d.id ? ' data-bs="' + d.id + '"' : '') + '/>'; });
    return { html: '<svg class="bs-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || '') + '">' + g + '</svg>', sx: sx, sy: sy };
  }
  function host(html) { return '<div class="bs-w">' + html + '</div>'; }
  var C = { rab: '#3b82f6', fox: '#ea580c', S: '#3b82f6', E: '#d97706', I: '#dc2626', R: '#16a34a', V: '#8b5cf6' };

  /* =====================================================================
   * 1. Róka–nyúl: Lotka–Volterra
   * ===================================================================== */
  S.addWidget('biosim-lv', function (el) {
    var P, sim, tt = 1, read;
    el.innerHTML = host(head(S.t('🦊🐇 Róka és nyúl – Lotka–Volterra-modell'), S.t('Egy réten nyulak és rókák élnek. A nyulak szaporodnak, a rókák nyulat esznek. Állítsd a csúszkákat, és nézd, hogyan **hullámzik** a két populáció! A grafikonon az idő múlását a lejátszás mutatja.')) +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('a', S.t('🐇 Nyulak szaporodási rátája (a)'), 0.2, 2, 0.05, 1, S.t('/év')) +
      rngC('b', S.t('🦊 Ragadozási ráta (b)'), 0.005, 0.05, 0.001, 0.02, '', 3) +
      rngC('c', S.t('🦊 Rókák halálozási rátája (c)'), 0.1, 1.5, 0.05, 0.8, S.t('/év')) +
      rngC('e', S.t('🍖 Hatékonyság: nyúlból róka (e)'), 0.05, 1, 0.05, 0.4, '') +
      rngC('x0', S.t('🐇 Kezdő nyúlszám'), 5, 400, 5, 40, 'db', 0) +
      rngC('y0', S.t('🦊 Kezdő rókaszám'), 1, 150, 1, 15, 'db', 0) +
      rngC('T', S.t('Időtartam'), 10, 100, 5, 40, S.t('év'), 0) +
      S.t('<label class="bs-chk"><input type="checkbox" data-bs="kon"> 🌱 A fű korlátozza a nyulakat (eltartóképesség)</label>') +
      '<div data-bs="kbox" hidden>' + rngC('K', S.t('Eltartóképesség (K)'), 100, 1500, 50, 400, S.t('nyúl'), 0) + '</div>' +
      S.t('<button type="button" class="btn" data-bs="reset">↺ Alapértékek</button>') +
      '</div><div class="bs-out">' +
      S.t('<div class="bs-row"><button type="button" class="btn primary" data-bs="play"></button><label class="bs-scrub"><span>Időpont</span><input type="range" min="0" max="1000" value="1000" data-bs="tt" aria-label="Időpont a szimulációban"></label><b class="bs-mono" data-bs="ttv"></b></div>') +
      '<div data-bs="ts"></div>' + legend([[C.rab, S.t('🐇 nyulak')], [C.fox, S.t('🦊 rókák')]]) +
      S.t('<div class="bs-two"><div><div class="bs-cap">🌀 Fázisdiagram: rókák a nyulak függvényében</div><div data-bs="ph"></div></div><div data-bs="res"></div></div>') +
      '<div class="bs-msg" data-bs="msg"></div></div></div>' + motionNote() +
      learn([
        S.t('A nyulak száma csúcsosodik először, a rókáké **kicsit később** – a ragadozók „le vannak maradva”. Miért?'),
        S.t('A fázisdiagramon a pálya egy **zárt hurok**: a rendszer újra és újra ugyanazt a kört járja be.'),
        S.t('Növeld a rókák hatékonyságát (e)! Mi történik az egyensúlyi nyúlszámmal? (A rókák „jobban kihasználják” a nyulakat, ezért kevesebb nyúl is eltartja őket.)'),
        S.t('Indíts közel az egyensúlyhoz (pl. 100 nyúl, 50 róka az alapértékeknél): szinte nincs hullámzás!'),
        S.t('Kapcsold be a fű korlátját: a hullámok **elhalnak**, és a populációk egy állandó értékhez tartanak.'),
        S.t('Állíts nagy kezdő nyúlszámot (pl. 400): a nyúlszám a mélyponton 1 alá eshet – ilyenkor a valóságban kihalnának, a modell ezt nem tudja. Hasonlítsd össze az egyedalapú változattal lent!')
      ], S.t('Két egyszerű szabály mozgatja a rendszert:\n\n- **Sok nyúl → sok táplálék → egyre több róka.** A rókák száma addig nő, amíg sok a nyúl.\n- **Sok róka → sok nyulat esznek meg → kevesebb nyúl.** Aztán a rókák éheznek, megfogyatkoznak, és a nyulak újra elszaporodnak.\n\n') +
        S.t('Ezért a két populáció **egymás után, késéssel hullámzik**: előbb a nyulak csúcsosodnak, utána a rókák. Ezt a mintázatot a valóságban is megfigyelték, például hosszú évtizedek prémvásárlási adataiban a kanadai hiúz és a hótalpas nyúl esetében – bár a valódi ciklusokat több tényező együtt alakítja.\n\n') +
        S.t('A modell **egyszerűsítés**: minden nyúl és róka „átlagos”, a populáció folytonos szám (lehet 0,3 nyúl is!), nincs évszak, betegség, más ragadozó.'),
      S.t('A klasszikus Lotka–Volterra-egyenletek (x: zsákmány, y: ragadozó):\n\n`dx/dt = a·x − b·x·y`\n\n`dy/dt = e·b·x·y − c·y`\n\n') +
        S.t('- **Egyensúlyi pont:** `x* = c/(e·b)`, `y* = a/b`. A Jacobi-mátrix itt tisztán képzetes sajátértékeket ad (`λ = ±i·√(a·c)`), ezért kis kilengésekre a periódus `T₀ ≈ 2π/√(a·c)`.\n') +
        S.t('- **Megmaradó mennyiség:** `V(x, y) = e·b·x − c·ln x + b·y − a·ln y` – a pálya mentén állandó, ezért a fázisképen zárt görbék vannak (konzervatív, nem strukturálisan stabil rendszer).\n') +
        S.t('- **Logisztikus korlát:** `dx/dt = a·x·(1 − x/K) − b·x·y` esetén V már nem marad meg; ha `x* < K`, az egyensúly `(x*, (a/b)·(1 − x*/K))` stabil fókusz vagy csomó, a rezgések csillapodnak.\n') +
        S.t('- A numerikus megoldás negyedrendű Runge–Kutta-módszerrel (`h = 0,01` év) készül; a táblázatban V relatív eltérése a numerikus hibát mutatja.')));
    var ctrl = q(el, 'ctrl'), ttIn = q(el, 'tt'), mk1, mk2, tsC, phC;
    function draw() {
      var n = sim.t.length, i = Math.round(tt * (n - 1)), T = sim.t[n - 1];
      var maxX = 0, maxY = 0, minX = Infinity, k;
      for (k = 0; k < n; k++) { maxX = Math.max(maxX, sim.x[k]); maxY = Math.max(maxY, sim.y[k]); minX = Math.min(minX, sim.x[k]); }
      var top = Math.max(maxX, maxY) * 1.08, eq = S.biosim.lv.equilibrium(P), stride = Math.max(1, Math.floor(n / 600));
      var px = [], py = [], pp = [];
      for (k = 0; k < n; k += stride) { px.push([sim.t[k], sim.x[k]]); py.push([sim.t[k], sim.y[k]]); pp.push([sim.x[k], sim.y[k]]); }
      tsC = chart({ w: 520, h: 230, x1: T, y1: top, xl: S.t('idő (év)'), yl: S.t('egyedszám'), label: S.t('A nyulak és rókák száma az idő függvényében'),
        series: [{ pts: px, c: C.rab, w: 2.2 }, { pts: py, c: C.fox, w: 2.2 }],
        dots: [{ x: sim.t[i], y: sim.x[i], c: C.rab, r: 5, id: 'm1' }, { x: sim.t[i], y: sim.y[i], c: C.fox, r: 5, id: 'm2' }] });
      q(el, 'ts').innerHTML = tsC.html;
      phC = chart({ w: 300, h: 240, x1: maxX * 1.08, y1: maxY * 1.12, xl: S.t('🐇 nyulak'), yl: S.t('🦊 rókák'), xn: 4, label: S.t('Fázisdiagram'),
        series: [{ pts: pp, c: 'var(--accent)', w: 2 }],
        vl: [{ x: eq.x, c: 'var(--muted)' }], hl: P.K > 0 ? [] : [{ y: eq.y, c: 'var(--muted)' }],
        dots: [{ x: sim.x[0], y: sim.y[0], c: 'var(--muted)', r: 4 }, { x: eq.x, y: eq.y, c: 'var(--fg-2)', r: 3.5 }, { x: sim.x[i], y: sim.y[i], c: C.fox, r: 5, id: 'm3' }] });
      q(el, 'ph').innerHTML = phC.html;
      var per = S.biosim.lv.period(sim), v0 = S.biosim.lv.invariant(P, sim.x[0], sim.y[0]), v1 = S.biosim.lv.invariant(P, sim.x[n - 1], sim.y[n - 1]);
      var items = [[S.t('Egyensúly: nyúl / róka'), fmt(eq.x, 0) + ' / ' + fmt(eq.y, 0)], [S.t('Hullám hossza (szimuláció)'), per ? fmt(per, 1) + S.t(' év') : '–'],
        [S.t('Legtöbb / legkevesebb nyúl'), fmt(maxX, 0) + ' / ' + fmt(minX, minX < 10 ? 2 : 0)], [S.t('Legtöbb róka'), fmt(maxY, 0)]];
      if (isUni()) items.push(['T₀ = 2π/√(a·c)', fmt(S.biosim.lv.period0(P), 2) + S.t(' év')], [S.t('V relatív eltérése'), P.K > 0 ? S.t('nem megmaradó') : fmt(Math.abs((v1 - v0) / v0) * 100, 6) + ' %']);
      q(el, 'res').innerHTML = res(items);
      q(el, 'msg').innerHTML = minX < 1 ? S.t('⚠️ A nyulak száma a mélyponton <b>') + fmt(minX, 3) + S.t('</b> – kevesebb mint egy nyúl! A valóságban itt kihalnának (és velük a rókák is), a folytonos modell viszont „visszahozza” őket.') :
        P.K > 0 ? S.t('🌱 A fű korlátja miatt a hullámok csillapodnak: a rendszer az egyensúlyi ponthoz tart.') : S.t('🌀 Zárt hurok: a populációk újra és újra ugyanazt a ciklust járják be.');
      marker();
    }
    function marker() {
      var n = sim.t.length, i = Math.round(tt * (n - 1));
      q(el, 'ttv').textContent = fmt(sim.t[i], 1) + S.t(' év · 🐇 ') + fmt(sim.x[i], 0) + ' · 🦊 ' + fmt(sim.y[i], 0);
      var a = q(el, 'm1'), b = q(el, 'm2'), c = q(el, 'm3');
      if (a) { a.setAttribute('cx', r1(tsC.sx(sim.t[i]))); a.setAttribute('cy', r1(tsC.sy(sim.x[i]))); }
      if (b) { b.setAttribute('cx', r1(tsC.sx(sim.t[i]))); b.setAttribute('cy', r1(tsC.sy(sim.y[i]))); }
      if (c) { c.setAttribute('cx', r1(phC.sx(sim.x[i]))); c.setAttribute('cy', r1(phC.sy(sim.y[i]))); }
    }
    function recompute() {
      P.K = q(el, 'kon').checked ? P.Kv : 0;
      sim = S.biosim.lv.simulate(P, P.x0, P.y0, P.T, 0.01);
      draw();
    }
    read = bind(ctrl, function (v) { P = { a: v.a, b: v.b, c: v.c, e: v.e, x0: v.x0, y0: v.y0, T: v.T, Kv: v.K }; recompute(); });
    q(el, 'kon').addEventListener('change', function () { q(el, 'kbox').hidden = !this.checked; recompute(); });
    q(el, 'reset').addEventListener('click', function () {
      [['a', 1], ['b', 0.02], ['c', 0.8], ['e', 0.4], ['x0', 40], ['y0', 15], ['T', 40], ['K', 400]].forEach(function (p) { ctrl.querySelector('input[data-k="' + p[0] + '"]').value = p[1]; });
      q(el, 'kon').checked = false; q(el, 'kbox').hidden = true;
      var v = read(); P = { a: v.a, b: v.b, c: v.c, e: v.e, x0: v.x0, y0: v.y0, T: v.T, Kv: v.K }; recompute();
    });
    ttIn.addEventListener('input', function () { an.pause(); tt = +ttIn.value / 1000; marker(); });
    var an = animator(el, function (dt) {
      tt += dt / 10; if (tt > 1) tt = 0;
      ttIn.value = Math.round(tt * 1000); marker();
    }, q(el, 'play'), S.t('Lejátszás'));
    if (!reduced()) { tt = 0; an.play(); }
  });

  /* =====================================================================
   * 1b. Egyedalapú rácsos változat
   * ===================================================================== */
  S.addWidget('biosim-abm', function (el) {
    var W = 480, H = 320, CH = 140, w, cx, cc, seed = 1, spf = 2, frame = 0, acc = 0;
    el.innerHTML = host(head(S.t('🌱 Egyedalapú szimuláció: fű, nyulak, rókák a rácson'), S.t('Itt minden nyúl és róka **külön egyed**. A nyulak füvet legelnek, a rókák nyulat esznek, és mindenki véletlenszerűen kóborol. Aki éhen marad, elpusztul; aki jól lakott, utódot hozhat. A lelegelt fű (barna) idővel visszanő.')) +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('rRep', S.t('🐇 Nyúl szaporodási esélye lépésenként'), 1, 15, 1, 5, '%', 0) +
      rngC('fRep', S.t('🦊 Róka szaporodási esélye lépésenként'), 1, 15, 1, 4, '%', 0) +
      rngC('fGain', S.t('🍖 Egy nyúl ennyi energiát ad a rókának'), 5, 40, 1, 16, '', 0) +
      rngC('regrow', S.t('🌱 A fű visszanövési ideje'), 3, 40, 1, 10, S.t('lépés'), 0) +
      rngC('spf', S.t('Sebesség'), 1, 10, 1, 2, S.t('lépés/kép'), 0) +
      S.t('<div class="bs-row"><button type="button" class="btn primary" data-bs="play"></button><button type="button" class="btn" data-bs="step">+1 lépés</button><button type="button" class="btn" data-bs="new">↺ Új mező</button></div>') +
      '<div data-bs="res"></div></div><div class="bs-out">' +
      S.t('<canvas class="bs-cv" data-bs="cv" role="img" aria-label="Rácsos mező fűvel, nyulakkal és rókákkal"></canvas>') +
      legend([['#4f9a3e', S.t('🌱 fű')], ['#8a6a3b', S.t('lelegelt fű')], [C.rab, S.t('🐇 nyúl')], [C.fox, S.t('🦊 róka')]]) +
      S.t('<canvas class="bs-cv bs-cvc" data-bs="ch" role="img" aria-label="Nyulak és rókák száma az idő függvényében"></canvas><div class="bs-msg" data-bs="msg"></div></div></div>') + motionNote() +
      learn([
        S.t('A számok itt is **hullámoznak**, de nem olyan szabályosan, mint a Lotka–Volterra-modellben: a véletlen miatt minden ciklus kicsit más.'),
        S.t('A mezőn **foltok** alakulnak ki: ahol sok a róka, ott „kiürül” a rét, máshol a nyulak lelegelik a füvet.'),
        S.t('Csökkentsd a rókák energianyereségét (pl. 6-ra): a rókák hamar **kihalhatnak** – ezt az egyenletes modell sosem csinálja!'),
        S.t('Indíts többször új mezőt ugyanazokkal a beállításokkal: néha a rókák kihalnak, néha nem. A **kis létszám** sebezhető.'),
        S.t('Ha a rókák kihaltak, a nyulak létszámát már csak a fű korlátozza – megfigyelheted az eltartóképességet.')
      ], S.t('**Összevetés a Lotka–Volterra-modellel:**\n\n- Az egyenletes (folytonos) modell **átlagokkal** számol: 0,01 nyúl is „létezik”, ezért ott soha senki nem hal ki teljesen.\n- Az egyedalapú modellben a nyúl vagy megvan, vagy nincs. Ha a rókák száma a mélyponton nagyon lecsökken, egy kis balszerencse is elég a **kihaláshoz**.\n- A térnek is szerepe van: a róka csak a közelében lévő nyulat érheti el, és a nyulak menekülhetnek a rókáktól mentes foltokba.\n- A fű miatt a nyulak száma nem nőhet a végtelenségig – ez a modell eleve tartalmazza az **eltartóképességet**.\n\nA tudósok mindkét fajta modellt használják: az egyenletek könnyen elemezhetők, az egyedalapú szimuláció pedig valósághűbb, de csak sok futtatás átlagából lehet következtetni.'),
      S.t('**Szabályok lépésenként** (tórusz alakú, 48 × 32-es rács):\n\n- fű: a lelegelt cella `τ` lépés után nő vissza;\n- nyúl: lép egyet a 8 szomszédos cella (vagy a saját) közül, energia −1; ha füvet talál, `+4` energia; `p_R` valószínűséggel kettéoszlik (az energiát megfelezik);\n- róka: lép, energia −1; ha a cellájában van nyúl, megeszi (`+g_F`); `p_F` valószínűséggel szaporodik;\n- 0 energiánál az egyed elpusztul.\n\nEz egy **sztochasztikus, térbeli** modell (a NetLogo „Wolf Sheep Predation” típusú modelljeihez hasonló). Átlagtér-közelítésben (jól kevert populáció, nagy létszám) a Lotka–Volterra-típusú egyenletekhez vezet, logisztikus jellegű zsákmánykorláttal; a véges létszám miatt viszont a kihalás elnyelő állapot – a demográfiai sztochaszticitás hatása.')));
    var cv = q(el, 'cv'), ch = q(el, 'ch'), ctrl = q(el, 'ctrl');
    cx = canvas(cv, W, H); cc = canvas(ch, W, CH);
    function opts(v) { return { rRep: v.rRep / 100, fRep: v.fRep / 100, fGain: v.fGain, regrow: v.regrow, rabbits: 300, foxes: 30 }; }
    var read = bind(ctrl, function (v, k) {
      spf = v.spf;
      if (!w) return;
      var o = opts(v); w.o.rRep = o.rRep; w.o.fRep = o.fRep; w.o.fGain = o.fGain; w.o.regrow = o.regrow;
    });
    function fresh() { var o = opts(read()); seed = (seed * 9301 + 49297) % 233280 + 1; w = S.biosim.abm.create(o, seed); drawAll(); }
    var green = [79, 154, 62], brown = [138, 106, 59];
    function drawField() {
      var o = w.o, cs = W / o.W, i, x, y;
      for (y = 0; y < o.H; y++) for (x = 0; x < o.W; x++) {
        var g = w.grass[y * o.W + x], f = g === 0 ? 0 : g / o.regrow;
        cx.fillStyle = 'rgb(' + Math.round(green[0] + (brown[0] - green[0]) * f) + ',' + Math.round(green[1] + (brown[1] - green[1]) * f) + ',' + Math.round(green[2] + (brown[2] - green[2]) * f) + ')';
        cx.fillRect(x * cs, y * cs, cs + 0.5, cs + 0.5);
      }
      cx.lineWidth = 1;
      cx.fillStyle = '#dbeafe'; cx.strokeStyle = '#1d4ed8';
      for (i = 0; i < w.R.length; i++) {
        var a = w.R[i], jx = ((i * 37) % 5 - 2) * 1.1, jy = ((i * 53) % 5 - 2) * 1.1;
        cx.beginPath(); cx.arc(a.x * cs + cs / 2 + jx, a.y * cs + cs / 2 + jy, 2.8, 0, 6.283); cx.fill(); cx.stroke();
      }
      cx.fillStyle = C.fox; cx.strokeStyle = '#431407';
      for (i = 0; i < w.F.length; i++) {
        var b = w.F[i], px = b.x * cs + cs / 2 + ((i * 29) % 3 - 1), py = b.y * cs + cs / 2 + ((i * 41) % 3 - 1);
        cx.beginPath(); cx.moveTo(px, py - 5); cx.lineTo(px + 4.5, py + 3.5); cx.lineTo(px - 4.5, py + 3.5); cx.closePath(); cx.fill(); cx.stroke();
      }
    }
    function drawChart() {
      var h = w.hist, n = Math.min(h.length, 600), st = h.length - n, mx = 50, i;
      for (i = st; i < h.length; i++) mx = Math.max(mx, h[i][1], h[i][2]);
      mx = Math.ceil(mx / 100) * 100;
      var fg = cssVar(el, '--muted', '#888'), line = cssVar(el, '--line', '#ddd'), L = 40, B = 18, T = 8;
      cc.clearRect(0, 0, W, CH);
      cc.font = '11px system-ui, sans-serif'; cc.fillStyle = fg; cc.strokeStyle = line; cc.lineWidth = 1;
      for (i = 0; i <= 4; i++) {
        var yy = T + (CH - T - B) * (1 - i / 4);
        cc.beginPath(); cc.moveTo(L, yy); cc.lineTo(W - 6, yy); cc.stroke();
        cc.textAlign = 'right'; cc.fillText(String(Math.round(mx * i / 4)), L - 5, yy + 4);
      }
      cc.textAlign = 'left'; cc.fillText(S.t('lépés: ') + h[st][0] + ' … ' + h[h.length - 1][0], L, CH - 4);
      [[1, C.rab], [2, C.fox]].forEach(function (s) {
        cc.strokeStyle = s[1]; cc.lineWidth = 2; cc.beginPath();
        for (var k = st; k < h.length; k++) {
          var xx = L + (k - st) / Math.max(1, 599) * (W - 6 - L), y2 = T + (CH - T - B) * (1 - h[k][s[0]] / mx);
          if (k === st) cc.moveTo(xx, y2); else cc.lineTo(xx, y2);
        }
        cc.stroke();
      });
    }
    function info() {
      q(el, 'res').innerHTML = res([[S.t('Lépés'), String(w.t)], [S.t('🐇 Nyulak'), String(w.R.length)], [S.t('🦊 Rókák'), String(w.F.length)], [S.t('🌱 Fű a mezőn'), fmt(S.biosim.abm.grassShare(w) * 100, 0) + ' %']]);
      q(el, 'msg').innerHTML = !w.R.length ? S.t('💀 Kihaltak a nyulak – és velük a rókák is. Indíts új mezőt!') :
        !w.F.length ? S.t('🦊 A rókák kihaltak. Most már csak a fű szab határt a nyulaknak. (A Lotka–Volterra-modellben ez nem fordulhat elő!)') : '';
    }
    function drawAll() { drawField(); drawChart(); info(); }
    function step() { S.biosim.abm.step(w); }
    var an = animator(el, function (dt) {
      acc += dt;
      if (acc < 1 / 30) return; acc = 0;
      for (var i = 0; i < spf; i++) step();
      drawField(); frame++;
      if (frame % 3 === 0) { drawChart(); info(); }
    }, q(el, 'play'));
    q(el, 'step').addEventListener('click', function () { step(); drawAll(); });
    q(el, 'new').addEventListener('click', fresh);
    fresh(); an.auto();
  });

  /* =====================================================================
   * 2. Öröklődés: Punnett-tábla + „dobd ki a gyerekeket”
   * ===================================================================== */
  function supG(g) { return String(g).replace(/XA/g, 'Xᴬ').replace(/Xa/g, 'Xᵃ').replace(/IA/g, 'Iᴬ').replace(/IB/g, 'Iᴮ'); }
  var PH_C = {
    'sárga': '#eab308', 'zöld': '#65a30d', 'piros': '#dc2626', 'rózsaszín': '#f472b6', 'fehér': '#f1f5f9', A: '#3b82f6', B: '#f59e0b', AB: '#8b5cf6', '0': '#64748b',
    'ép látású lány': '#f472b6', 'ép látású (hordozó) lány': '#c084fc', 'színvak lány': '#9d174d', 'ép látású fiú': '#60a5fa', 'színvak fiú': '#1e40af',
    'sárga, sima': '#facc15', 'sárga, ráncos': '#a16207', 'zöld, sima': '#84cc16', 'zöld, ráncos': '#3f6212'
  };
  var PH_I = { 'ép látású lány': '👧', 'ép látású (hordozó) lány': '👧', 'színvak lány': '👧', 'ép látású fiú': '👦', 'színvak fiú': '👦' };
  function dot(ph) { return '<i class="bs-dot" style="background:' + (PH_C[ph] || '#999') + '"></i>'; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function ratio(list) { var g = list.reduce(function (a, b) { return gcd(a, b); }, 0) || 1; return list.map(function (x) { return x / g; }).join(' : '); }
  function frac(n, d) { var g = gcd(n, d) || 1; return (n / g) + '/' + (d / g); }
  var GEN_DEF = { dom: ['Aa', 'Aa'], int: ['PF', 'PF'], abo: ['IAi', 'IBi'], x: ['XAXa', 'XAY'], di: ['AaBb', 'AaBb'] };
  var GEN_HELP = {
    dom: S.t('Borsó magszíne: **A** = sárga (domináns), **a** = zöld (recesszív). A zöld szín csak **aa** esetén jelenik meg.'),
    int: S.t('Csodatölcsér virágszíne: **P** = piros, **F** = fehér allél. Egyik sem domináns: **PF** rózsaszín – ez az **intermedier** öröklődés.'),
    abo: S.t('AB0 vércsoport: **Iᴬ** és **Iᴮ** egyformán érvényesül (kodomináns), **i** recesszív. Az **ii** a 0-s vércsoport.'),
    x: S.t('Színvakság (vörös–zöld): a gén az **X kromoszómán** van, **Xᵃ** recesszív. A fiúknak csak egy X-ük van, ezért nekik egyetlen Xᵃ is elég a színvaksághoz.'),
    di: S.t('Két gén egyszerre (Mendel borsói): **A** sárga / **a** zöld mag, **B** sima / **b** ráncos mag. A két gén függetlenül öröklődik.')
  };
  function genoLabel(mode, g) {
    var ph = S.biosim.gen.pheno(mode, g), het = '';
    if (mode === 'dom' || mode === 'int') het = g[0] === g[1] ? S.t('homozigóta') : S.t('heterozigóta');
    if (mode === 'x') ph = g.indexOf('Y') >= 0 ? (g.indexOf('XA') >= 0 ? S.t('ép látású') : S.t('színvak')) : g === 'XAXa' ? S.t('ép látású, hordozó') : g === 'XAXA' ? S.t('ép látású') : S.t('színvak');
    if (mode === 'abo') ph = ph + S.t(' vércsoport');
    return supG(g) + ' – ' + ph + (het ? ' (' + het + ')' : '');
  }
  S.addWidget('biosim-punnett', function (el, opt) {
    var mode = (opt && opt.mode) || S.store.get('biosim.gmode', 'dom'), mom, dad, kids, hist, track, cr;
    if (!GEN_DEF[mode]) mode = 'dom';
    el.innerHTML = host(head(S.t('🧬 Punnett-tábla és véletlen utódok'), S.t('Válaszd ki az öröklődés módját és a két szülő **genotípusát**! A tábla megmutatja, milyen utódok születhetnek és milyen eséllyel. Utána „dobd ki a gyerekeket”: a véletlen hogyan közelít az elméleti arányhoz?')) +
      '<div class="bs-row">' + seg('mode', [['dom', S.t('Domináns–recesszív')], ['int', S.t('Intermedier')], ['abo', S.t('Vércsoport')], ['x', S.t('Ivarhoz kötött')], ['di', S.t('Dihibrid')]], mode, S.t('Öröklődés módja')) + '</div>' +
      '<p class="bs-small" data-bs="mhelp"></p>' +
      S.t('<div class="bs-par"><label class="bs-f"><span>♀ Anya</span><select data-bs="mom"></select></label><label class="bs-f"><span>♂ Apa</span><select data-bs="dad"></select></label></div>') +
      '<div class="bs-pgrid"><div class="bs-tablewrap" data-bs="tab"></div><div data-bs="sum"></div></div>' +
      S.t('<h3 class="bs-h3">🎲 Dobd ki a gyerekeket!</h3>') +
      S.t('<div class="bs-row"><button type="button" class="btn primary" data-n="1">+1</button><button type="button" class="btn primary" data-n="10">+10</button><button type="button" class="btn primary" data-n="100">+100</button><button type="button" class="btn primary" data-n="1000">+1000</button><button type="button" class="btn" data-bs="clr">↺ Nullázás</button>') +
      S.t('<label class="bs-f bs-f-in"><span>Figyelt tulajdonság</span><select data-bs="trk"></select></label></div>') +
      '<div class="bs-kids" data-bs="kids" aria-live="polite"></div><div data-bs="bars"></div><div data-bs="conv"></div>' +
      learn([
        S.t('Aa × Aa keresztezésnél a tábla **3 : 1** arányt jósol. 4 gyereknél ritkán jön ki pontosan – 1000-nél már nagyon közel lesz!'),
        S.t('A gyakoriság-grafikonon a vonal eleinte **nagyot ugrál**, aztán egyre jobban rásimul a szaggatott (elméleti) vonalra. Ez a **nagy számok törvénye**.'),
        S.t('Ivarhoz kötött öröklődésnél: ép látású apa (XᴬY) és hordozó anya (XᴬXᵃ) esetén a **lányok** közül senki sem színvak, de a **fiúk fele** igen.'),
        S.t('Dihibrid AaBb × AaBb: a 16 cella **9 : 3 : 3 : 1** fenotípus-arányt ad.'),
        S.t('Az egyes gyerekek **egymástól függetlenek**: ha már született három zöld magvú utód, a negyedik is ugyanúgy ¼ eséllyel lesz zöld.')
      ], S.t('Minden szülő **két** allélt hordoz egy génből, de az ivarsejtjébe csak **egyet** ad tovább, 50–50%-os eséllyel (ez Mendel **hasadási szabálya**). A Punnett-tábla minden cellája egyformán valószínű, ezért a cellák aránya adja az utódok esélyét.\n\n') +
        S.t('- **Domináns** allél: már egy példány is elég, hogy látszódjon. **Recesszív**: csak két példányban jelenik meg.\n- **Intermedier**: a heterozigóta „köztes” (piros + fehér → rózsaszín).\n- **Ivarhoz kötött**: a fiú X-ét mindig az **anyjától** kapja, az Y-t az apjától.\n\n') +
        S.t('A tábla **valószínűséget** mond, nem biztos végeredményt. Egy családban 4 gyerek közül akár mind a 4 lehet zöld magvú „szerencsétlen” sorsolás esetén – csak sok utódnál áll be a várt arány.'),
      S.t('Monohibrid keresztezésnél a szülők ivarsejtjei: `P(A) = P(a) = 1/2` heterozigótánál. Az utódgenotípus-eloszlás a két ivarsejt-eloszlás szorzata (független egyesülés), pl. `Aa × Aa → 1/4 AA + 1/2 Aa + 1/4 aa`.\n\n') +
        S.t('**Független öröklődés** (két gén külön kromoszómán): `P(A_B_) = P(A_)·P(B_) = 3/4 · 3/4 = 9/16`.\n\n') +
        S.t('**Nagy számok törvénye:** n független utód esetén a relatív gyakoriság `p̂ = k/n` várható értéke `p`, szórása `√(p(1−p)/n)` – a hiba `1/√n` szerint csökken (100-szor több utód → 10-szer kisebb ingadozás). Az eltérés tesztelésére a `χ² = Σ (megfigyelt − várt)² / várt` statisztika használható.\n\n') +
        S.t('**X-hez kötött recesszív** jellegnél a fiúk fenotípusa közvetlenül az anyai X-et mutatja (hemizigóták), ezért a jelleg férfiakban jóval gyakoribb: ha az Xᵃ allél gyakorisága q, a férfiak q, a nők q² hányada érintett (Hardy–Weinberg-egyensúlyban).')));
    var selM = q(el, 'mom'), selD = q(el, 'dad'), selT = q(el, 'trk');
    function fill() {
      var M = S.biosim.gen.MODES[mode];
      q(el, 'mhelp').innerHTML = S.inline(GEN_HELP[mode]);
      selM.innerHTML = M.mom.map(function (g) { return '<option value="' + g + '"' + (g === GEN_DEF[mode][0] ? ' selected' : '') + '>' + esc(genoLabel(mode, g)) + '</option>'; }).join('');
      selD.innerHTML = M.dad.map(function (g) { return '<option value="' + g + '"' + (g === GEN_DEF[mode][1] ? ' selected' : '') + '>' + esc(genoLabel(mode, g)) + '</option>'; }).join('');
      selT.innerHTML = S.biosim.gen.phenoList(mode).map(function (p) { return '<option value="' + esc(p) + '">' + esc(S.t(p)) + '</option>'; }).join('');
      selT.value = { dom: 'zöld', int: 'rózsaszín', abo: '0', x: 'színvak fiú', di: 'zöld, ráncos' }[mode];
      update();
    }
    function update() {
      mom = selM.value; dad = selD.value;
      cr = S.biosim.gen.cross(mode, mom, dad);
      var th = '<tr><th class="bs-corner">♀ \\ ♂</th>' + cr.cols.map(function (g) { return '<th>' + esc(supG(g.join(''))) + '</th>'; }).join('') + '</tr>';
      var rows = cr.rows.map(function (rg, i) {
        return '<tr><th>' + esc(supG(rg.join(''))) + '</th>' + cr.cells[i].map(function (k) {
          var ph = S.biosim.gen.pheno(mode, k);
          return '<td title="' + esc(S.t(ph)) + '"><span class="bs-gt">' + (PH_I[ph] || '') + esc(supG(k)) + '</span>' + dot(ph) + (mode === 'di' ? '' : '<small>' + esc(ph === 'ép látású (hordozó) lány' ? S.t('hordozó lány') : S.t(ph)) + '</small>') + '</td>';
        }).join('') + '</tr>';
      }).join('');
      q(el, 'tab').innerHTML = '<table class="bs-punnett' + (mode === 'di' ? ' bs-di' : '') + S.t('"><caption>Punnett-tábla: ') + esc(supG(mom)) + ' × ' + esc(supG(dad)) + '</caption>' + th + rows + '</table>';
      var T = cr.total, s = S.t('<div class="bs-sum"><b>Genotípusok</b><ul>') + cr.order.slice().sort(function (a, b) { return cr.counts[b] - cr.counts[a]; }).map(function (k) {
        return '<li><span class="bs-gt">' + esc(supG(k)) + '</span> ' + frac(cr.counts[k], T) + ' = ' + fmt(cr.counts[k] / T * 100, 1) + '%</li>';
      }).join('') + S.t('</ul><p class="bs-small">Arány: ') + ratio(cr.order.map(function (k) { return cr.counts[k]; })) + '</p>' +
        S.t('<b>Fenotípusok (megjelenés)</b><ul>') + cr.porder.map(function (p) {
          return '<li>' + dot(p) + esc(S.t(p)) + ': <b>' + frac(cr.pheno[p], T) + '</b> = ' + fmt(cr.pheno[p] / T * 100, 1) + '%</li>';
        }).join('') + S.t('</ul><p class="bs-small">Arány: ') + ratio(cr.porder.map(function (p) { return cr.pheno[p]; })) + '</p>';
      if (mode === 'x') {
        var son = 0, sonCB = 0, dau = 0, dauCB = 0;
        cr.cells.forEach(function (r) { r.forEach(function (k) { if (k.indexOf('Y') >= 0) { son++; if (k.indexOf('XA') < 0) sonCB++; } else { dau++; if (k === 'XaXa') dauCB++; } }); });
        s += S.t('<p class="bs-small">Ha <b>fiú</b> születik: ') + frac(sonCB, son) + S.t(' eséllyel színvak (') + fmt(sonCB / son * 100, 0) + S.t('%).<br>Ha <b>lány</b> születik: ') + (dauCB ? frac(dauCB, dau) : '0') + S.t(' eséllyel színvak (') + fmt(dauCB / dau * 100, 0) + '%).</p>';
      }
      q(el, 'sum').innerHTML = s + '</div>';
      clear();
    }
    function clear() { kids = []; hist = []; track = {}; draw(); }
    var r = S.biosim.rng((Date.now() % 100000) + 7);
    function add(n) {
      if (hist.length >= 20000) return;
      n = Math.min(n, 20000 - hist.length);
      var tp = selT.value, cnt = track[tp] || 0;
      for (var i = 0; i < n; i++) {
        var ri = Math.floor(r() * cr.rows.length), ci = Math.floor(r() * cr.cols.length), k = cr.cells[ri][ci], ph = S.biosim.gen.pheno(mode, k);
        track[ph] = (track[ph] || 0) + 1; if (ph === tp) cnt++;
        hist.push(cnt / (hist.length + 1));
        kids.push([k, ph]); if (kids.length > 24) kids.shift();
      }
      draw();
    }
    function draw() {
      var n = hist.length, tp = selT.value;
      q(el, 'kids').innerHTML = n ? S.t('<span class="bs-small">Az utolsó ') + kids.length + S.t(' gyerek: </span>') + kids.map(function (k) { return '<span class="bs-kid" title="' + esc(S.t(k[1])) + '">' + dot(k[1]) + esc(supG(k[0])) + '</span>'; }).join('') :
        S.t('<span class="bs-small">Még nem született gyerek. Nyomd meg a +1, +10, +100 vagy +1000 gombot!</span>');
      var T = cr.total;
      q(el, 'bars').innerHTML = '<div class="bs-bars">' + cr.porder.map(function (p) {
        var exp = cr.pheno[p] / T, obs = n ? (track[p] || 0) / n : 0;
        return '<div class="bs-bar"><span class="bs-bl">' + dot(p) + esc(S.t(p)) + '</span><span class="bs-bt"><i style="width:' + (obs * 100).toFixed(1) + '%;background:' + (PH_C[p] || '#999') + '"></i><em style="left:' + (exp * 100).toFixed(1) + S.t('%" title="várt arány"></em></span>') +
          '<span class="bs-bv">' + (track[p] || 0) + S.t(' db · ') + fmt(obs * 100, 1) + S.t('% <small>(várt ') + fmt(exp * 100, 1) + '%)</small></span></div>';
      }).join('') + S.t('</div><p class="bs-small">Összesen <b>') + n.toLocaleString(S.locale || 'hu-HU') + S.t('</b> utód. A függőleges vonás a várt (elméleti) arányt jelzi.</p>');
      var expT = 0; cr.cells.forEach(function (row) { row.forEach(function (k) { if (S.biosim.gen.pheno(mode, k) === tp) expT++; }); }); expT /= T;
      if (n < 2) { q(el, 'conv').innerHTML = ''; return; }
      var pts = [], lmax = Math.log(n) / Math.LN10, last = -1;
      for (var j = 0; j <= 240; j++) {
        var idx = Math.min(n, Math.max(1, Math.round(Math.pow(10, lmax * j / 240)))) - 1;
        if (idx === last) continue; last = idx; pts.push([Math.log(idx + 1) / Math.LN10, hist[idx]]);
      }
      var xt = [[0, '1']]; [1, 2, 3, 4].forEach(function (e) { if (e <= lmax + 1e-9) xt.push([e, String(Math.pow(10, e)).replace(/(\d)(?=(\d{3})+$)/g, '$1 ')]); });
      var sd = Math.sqrt(expT * (1 - expT) / n);
      q(el, 'conv').innerHTML = '<div class="bs-cap">📉 „' + esc(S.t(tp)) + S.t('” relatív gyakorisága a gyerekek számának függvényében (logaritmikus skála)</div>') +
        chart({ w: 520, h: 210, x0: 0, x1: Math.max(1, lmax), y0: 0, y1: 1, xt: xt, xl: S.t('gyerekek száma'), yl: S.t('gyakoriság'), yf: function (v) { return fmt(v * 100, 0) + '%'; }, label: S.t('Relatív gyakoriság'),
          series: [{ pts: pts, c: PH_C[tp] && tp !== 'fehér' ? PH_C[tp] : 'var(--accent)', w: 2.2 }], hl: [{ y: expT, c: 'var(--fg-2)', t: S.t('várt: ') + fmt(expT * 100, 1) + '%' }] }).html +
        (isUni() ? S.t('<p class="bs-small">🎓 Most: p̂ = ') + fmt(hist[n - 1] * 100, 2) + S.t('%, a várt szórás √(p(1−p)/n) = ') + fmt(sd * 100, 2) + S.t(' százalékpont; az eltérés ') + fmt(sd > 0 ? (hist[n - 1] - expT) / sd : 0, 2) + S.t(' szórásnyi.</p>') : '');
    }
    onSeg(el, 'mode', function (v) { mode = v; S.store.set('biosim.gmode', v); fill(); });
    selM.addEventListener('change', update); selD.addEventListener('change', update);
    selT.addEventListener('change', function () { clear(); });
    Array.prototype.forEach.call(el.querySelectorAll('button[data-n]'), function (b) { b.addEventListener('click', function () { add(+b.dataset.n); }); });
    q(el, 'clr').addEventListener('click', clear);
    fill();
  });

  /* =====================================================================
   * 2b. Családfa-elemző feladatok
   * ===================================================================== */
  /* p: [azonosító, nem (m/f), érintett (1/0/'?'), oszlop, nemzedék]; c: [apa, anya, [gyerekek]]; ask: a kérdéses személy */
  var PED = [
    { t: S.t('Melyik öröklődésmenet?'), p: [['a', 'm', 0, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'm', 0, 0.6, 1], ['d', 'f', 1, 2, 1], ['e', 'm', 0, 3.4, 1]], c: [['a', 'b', ['c', 'd', 'e']]],
      q: S.t('Egy ritka betegség jelentkezik a családban (sötét jel = beteg). Melyik öröklődésmenet magyarázza a családfát?'),
      o: [S.t('Autoszomális domináns'), S.t('Autoszomális recesszív'), S.t('X-hez kötött recesszív')], a: 1,
      ex: S.t('Két **egészséges** szülőnek **beteg** gyereke született → a betegség **recesszív**, a szülők hordozók. X-hez kötött recesszív azért nem lehet, mert beteg a **lány**: neki az apjától is egy Xᵃ-t kellett volna kapnia, az apa tehát beteg lenne. Marad az **autoszomális recesszív** öröklődés.') },
    { t: S.t('Domináns vagy recesszív?'), p: [['a', 'm', 1, 1.5, 0], ['b', 'f', 1, 3, 0], ['w', 'f', 0, 0, 1], ['c', 'm', 1, 1.2, 1], ['d', 'f', 0, 2.6, 1], ['e', 'f', 1, 3.8, 1], ['g', 'f', 1, 0.1, 2], ['h', 'm', 0, 1.1, 2]],
      c: [['a', 'b', ['c', 'd', 'e']], ['c', 'w', ['g', 'h']]],
      q: S.t('Két beteg szülőnek egészséges lánya is született (II/3). Melyik öröklődésmenet lehetséges egyedül?'),
      o: [S.t('Autoszomális domináns'), S.t('Autoszomális recesszív'), S.t('X-hez kötött recesszív'), S.t('X-hez kötött domináns')], a: 0,
      ex: S.t('**Recesszív** nem lehet: két beteg (aa × aa) szülőnek csak beteg gyereke születhetne. **X-hez kötött domináns** sem: a beteg apa az X-ét minden lányának átadja, így minden lánya beteg lenne – de II/3 egészséges. Tehát **autoszomális domináns**: mindkét szülő heterozigóta (Aa × Aa), és ¼ eséllyel egészséges (aa) gyerekük is lehet.') },
    { t: S.t('Az anya genotípusa'), p: [['a', 'm', 0, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'm', 1, 0.6, 1], ['d', 'f', 0, 2, 1], ['e', 'm', 0, 3.4, 1]], c: [['a', 'b', ['c', 'd', 'e']]], ask: 'b',
      q: S.t('A színvakság X-hez kötött recesszív jelleg (Xᵃ). A jelölt, ép látású anyának (I/2) színvak fia született. Mi az anya genotípusa?'),
      o: ['XᴬXᴬ', 'XᴬXᵃ', 'XᵃXᵃ', S.t('Nem dönthető el')], a: 1,
      ex: S.t('A színvak fiú genotípusa **XᵃY**. A fiú az **Y-t az apjától**, az **X-et az anyjától** kapja – az Xᵃ tehát az anyától származik. Az anya ép látású, így van egy Xᴬ-ja is: **XᴬXᵃ**, vagyis hordozó.') },
    { t: S.t('Hordozó-e a testvér?'), p: [['a', 'm', 0, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'f', 1, 0.6, 1], ['d', 'm', 0, 2, 1], ['e', 'f', 0, 3.4, 1]], c: [['a', 'b', ['c', 'd', 'e']]], ask: 'd',
      q: S.t('A betegség autoszomális recesszív. Mekkora valószínűséggel hordozó (Aa) a jelölt egészséges fiú (II/2)?'),
      o: ['1/4', '1/2', '2/3', '3/4'], a: 2,
      ex: S.t('A szülők egészségesek, de beteg gyerekük van, ezért mindketten **Aa** hordozók. Gyerekeik: 1 AA : 2 Aa : 1 aa. II/2 **egészséges**, tehát nem aa – a maradék 3 egyformán valószínű lehetőségből 2 hordozó: **2/3**. (Gyakori hiba az 1/2: az csak akkor igaz, ha még nem tudjuk, hogy egészséges.)') },
    { t: S.t('Színvak apa fia'), p: [['a', 'm', 1, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'm', '?', 2, 1]], c: [['a', 'b', ['c']]], ask: 'c',
      q: S.t('Az apa színvak (XᵃY), az anya ép látású és **nem hordozó** (XᴬXᴬ). Mekkora valószínűséggel lesz színvak a fiuk?'),
      o: ['0', '1/4', '1/2', '1'], a: 0,
      ex: S.t('A fiú az apjától az **Y**, az anyjától egy **Xᴬ** kromoszómát kap: XᴬY, tehát ép látású – az esély **0**. Az apa színvakságát a fiai nem örökölhetik; a **lányai** viszont mind hordozók lesznek (XᴬXᵃ).') },
    { t: S.t('Az unoka esélye'), p: [['a', 'm', 1, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'f', 0, 2, 1], ['h', 'm', 0, 3.6, 1], ['d', 'm', '?', 2.8, 2]], c: [['a', 'b', ['c']], ['h', 'c', ['d']]], ask: 'd',
      q: S.t('A nagyapa (I/1) színvak, a nagymama nem hordozó. Ép látású lányuk (II/1) ép látású férfihoz ment feleségül. Ha fiuk születik, mekkora valószínűséggel lesz színvak?'),
      o: ['0', '1/4', '1/2', '1'], a: 2,
      ex: S.t('A lány (II/1) az apjától biztosan **Xᵃ**-t kapott, az anyjától Xᴬ-t: ő **XᴬXᵃ** hordozó. Fia az anyja két X-e közül az egyiket kapja, ½–½ eséllyel: Xᵃ esetén színvak. Tehát egy fiúgyermek **1/2** eséllyel színvak. (Ha azt kérdeznénk, hogy „a következő gyerek színvak fiú lesz-e”, az 1/4 lenne, mert akkor a gyerek neme is bizonytalan.)') },
    { t: S.t('Domináns betegség öröklése'), p: [['a', 'm', 1, 1, 0], ['b', 'f', 0, 3, 0], ['c', 'm', 1, 0.6, 1], ['d', 'f', 0, 2, 1], ['e', 'f', '?', 3.4, 1]], c: [['a', 'b', ['c', 'd', 'e']]], ask: 'e',
      q: S.t('A betegség autoszomális domináns. A beteg apa heterozigóta (Aa), az anya egészséges (aa). Mekkora valószínűséggel lesz beteg a következő gyermekük?'),
      o: ['1/4', '1/2', '3/4', '1'], a: 1,
      ex: S.t('Aa × aa: az apa ivarsejtjeinek fele A, fele a; az anyáé mind a. Az utódok fele **Aa** (beteg), fele **aa** (egészséges) → **1/2**. A korábbi gyerekek nem befolyásolják: minden gyerek esélye külön-külön ugyanannyi.') }
  ];
  function pedSvg(t) {
    var U = 62, RY = 92, OX = 46, OY = 34, sz = 13, pos = {}, gens = {}, maxX = 0, g = '';
    t.p.forEach(function (p) { pos[p[0]] = [OX + p[3] * U, OY + p[4] * RY]; (gens[p[4]] = gens[p[4]] || []).push(p); maxX = Math.max(maxX, p[3]); });
    var maxG = Math.max.apply(null, Object.keys(gens).map(Number)), W = OX + maxX * U + 40, H = OY + maxG * RY + 46, num = {};
    Object.keys(gens).forEach(function (k) { gens[k].slice().sort(function (a, b) { return a[3] - b[3]; }).forEach(function (p, i) { num[p[0]] = ['I', 'II', 'III', 'IV'][+k] + '/' + (i + 1); }); });
    t.c.forEach(function (c) {
      var A = pos[c[0]], B = pos[c[1]], my = A[1], mx = (A[0] + B[0]) / 2, sy = my + RY / 2;
      g += '<line x1="' + A[0] + '" y1="' + my + '" x2="' + B[0] + '" y2="' + my + '" class="bs-pl"/>';
      var ks = c[2].map(function (k) { return pos[k]; }), lo = Math.min.apply(null, ks.map(function (k) { return k[0]; }).concat([mx])), hi = Math.max.apply(null, ks.map(function (k) { return k[0]; }).concat([mx]));
      g += '<line x1="' + mx + '" y1="' + my + '" x2="' + mx + '" y2="' + sy + '" class="bs-pl"/><line x1="' + lo + '" y1="' + sy + '" x2="' + hi + '" y2="' + sy + '" class="bs-pl"/>';
      ks.forEach(function (k) { g += '<line x1="' + k[0] + '" y1="' + sy + '" x2="' + k[0] + '" y2="' + (k[1] - sz) + '" class="bs-pl"/>'; });
    });
    Object.keys(gens).forEach(function (k) { g += '<text x="8" y="' + (OY + k * RY + 5) + '" class="bs-gen">' + ['I', 'II', 'III', 'IV'][+k] + '</text>'; });
    t.p.forEach(function (p) {
      var x = pos[p[0]][0], y = pos[p[0]][1], cls = p[2] === 1 ? 'bs-aff' : 'bs-una', shape;
      if (p[0] === t.ask) g += p[1] === 'm' ? '<rect x="' + (x - sz - 5) + '" y="' + (y - sz - 5) + '" width="' + (2 * sz + 10) + '" height="' + (2 * sz + 10) + '" rx="5" class="bs-ask"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + (sz + 6) + '" class="bs-ask"/>';
      shape = p[1] === 'm' ? '<rect x="' + (x - sz) + '" y="' + (y - sz) + '" width="' + 2 * sz + '" height="' + 2 * sz + '" class="' + cls + '"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + sz + '" class="' + cls + '"/>';
      g += shape + (p[2] === '?' ? '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" class="bs-qm">?</text>' : '') +
        '<text x="' + x + '" y="' + (y + sz + 15) + '" text-anchor="middle" class="bs-tick">' + num[p[0]] + '</text>';
    });
    return '<svg class="bs-svg bs-ped" viewBox="0 0 ' + W + ' ' + H + S.t('" role="img" aria-label="Családfa">') + g + '</svg>';
  }
  S.addWidget('biosim-csaladfa', function (el) {
    var st = S.store.get('biosim.ped', {}) || {}, cur = 0, tries = {};
    if (!st.done) st.done = {};
    el.innerHTML = host(head(S.t('🌳 Családfa-elemzés – ') + PED.length + S.t(' feladat'), S.t('Olvasd le a családfáról, hogyan öröklődik a jelleg! **Jelmagyarázat:** ▢ férfi, ◯ nő, **sötét** jel = érintett (beteg/színvak), **?** = még meg nem született gyerek, a vízszintes vonal a szülőpár, alatta a gyerekeik. A **kiemelt** keretes személyről szól a kérdés. ') +
      S.t('Feltevések: a jelleg minden hordozó genotípusnál megjelenik (teljes penetrancia), és nincs új mutáció.')) +
      S.t('<div class="bs-row bs-pnav"><button type="button" class="btn" data-bs="prev">← Előző</button><div class="bs-pdots" data-bs="dots"></div><button type="button" class="btn" data-bs="next">Következő →</button></div>') +
      '<div class="bs-score" data-bs="score"></div><div data-bs="task"></div>');
    function score() {
      var n = 0, p = 0; Object.keys(st.done).forEach(function (k) { n++; p += st.done[k]; });
      q(el, 'score').innerHTML = S.t('✅ Megoldva: <b>') + n + ' / ' + PED.length + '</b> · 🏆 <b>' + p.toLocaleString(S.locale || 'hu-HU') + '</b> / ' + (PED.length * 1000).toLocaleString(S.locale || 'hu-HU') + S.t(' pont <span class="bs-small">(elsőre 1000, másodikra 500 pont)</span>');
      q(el, 'dots').innerHTML = PED.map(function (t, i) { return '<button type="button" class="bs-pd' + (i === cur ? ' on' : '') + (st.done[i] != null ? ' ok' : '') + '" data-i="' + i + '" aria-label="' + (i + 1) + '. feladat">' + (i + 1) + '</button>'; }).join('');
      Array.prototype.forEach.call(q(el, 'dots').querySelectorAll('button'), function (b) { b.addEventListener('click', function () { cur = +b.dataset.i; show(); }); });
    }
    function show() {
      var t = PED[cur], done = st.done[cur] != null;
      q(el, 'task').innerHTML = '<div class="bs-ptask"><h3 class="bs-h3">' + (cur + 1) + '. ' + esc(t.t) + '</h3><div class="bs-pedwrap">' + pedSvg(t) + '</div><p><b>' + S.inline(t.q) + '</b></p>' +
        '<div class="bs-opts">' + t.o.map(function (o, i) { return '<button type="button" class="btn bs-opt" data-i="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="bs-fb" data-bs="fb" aria-live="polite"></div></div>';
      var fb = q(el, 'fb');
      function reveal(ok) {
        Array.prototype.forEach.call(el.querySelectorAll('.bs-opt'), function (b) { b.disabled = true; if (+b.dataset.i === t.a) b.classList.add('bs-right'); });
        fb.innerHTML = '<div class="bs-fbbox ' + (ok ? 'ok' : 'bad') + '">' + (ok ? S.t('✅ Helyes! ') : S.t('💡 A helyes válasz: <b>') + esc(t.o[t.a]) + '</b>. ') + S.inline(t.ex) + '</div>';
      }
      if (done) reveal(true);
      Array.prototype.forEach.call(el.querySelectorAll('.bs-opt'), function (b) {
        b.addEventListener('click', function () {
          var i = +b.dataset.i;
          if (i === t.a) {
            if (st.done[cur] == null) { st.done[cur] = (tries[cur] || 0) === 0 ? 1000 : (tries[cur] === 1 ? 500 : 0); S.store.set('biosim.ped', st); }
            reveal(true); score();
          } else {
            tries[cur] = (tries[cur] || 0) + 1; b.disabled = true; b.classList.add('bs-wrong');
            if (tries[cur] >= 2) { if (st.done[cur] == null) { st.done[cur] = 0; S.store.set('biosim.ped', st); } reveal(false); score(); }
            else fb.innerHTML = S.t('<div class="bs-fbbox bad">❌ Nem ez. Nézd meg újra, kik betegek, és kitől kaphatták az allélt! Még egy próbálkozásod van.</div>');
          }
        });
      });
      score();
    }
    q(el, 'prev').addEventListener('click', function () { cur = (cur + PED.length - 1) % PED.length; show(); });
    q(el, 'next').addEventListener('click', function () { cur = (cur + 1) % PED.length; show(); });
    show();
  });

  /* =====================================================================
   * 3. Járványmodell: SIR / SEIR
   * ===================================================================== */
  var SIR_LIMITS = S.t('**A modell korlátai.** Ez egy tanulómodell, nem előrejelzés: a számok **egyetlen valódi járványt sem írnak le**. Feltételezi, hogy mindenki mindenkivel egyforma eséllyel találkozik, a paraméterek végig állandók, ') +
    S.t('a gyógyultak és az oltottak tartósan és teljesen védettek, nincs születés, halálozás, utazás, viselkedésváltozás vagy véletlen. A valódi járványok elemzéséhez sokkal részletesebb modelleket és adatokat használnak a szakemberek.');
  S.addWidget('biosim-sir', function (el) {
    var model = 'sir', P;
    el.innerHTML = host(head(S.t('🦠 Járványmodell – SIR és SEIR'), S.t('Egy 10 000 fős, elzárt közösségben 10 ember fertőzött. Mindenki lehet **fogékony** (S), **lappangó** (E, csak SEIR-ben), **fertőző** (I) vagy **gyógyult/védett** (R). Az **R0** azt mondja meg, hány embert fertőz meg átlagosan egy beteg, ha körülötte mindenki fogékony.')) +
      '<div class="bs-row">' + seg('m', [['sir', 'SIR'], ['seir', S.t('SEIR (lappangással)')]], model, S.t('Modell')) + '</div>' +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('R0', S.t('Alapszaporodási szám (R0)'), 0.5, 8, 0.1, 2.5, '', 1) +
      rngC('D', S.t('Átlagos fertőző időszak (D)'), 2, 21, 1, 7, 'nap', 0) +
      '<div data-bs="lbox" hidden>' + rngC('L', S.t('Átlagos lappangási idő (L)'), 1, 14, 1, 4, 'nap', 0) + '</div>' +
      rngC('v', S.t('Oltottsági arány (kezdettől védettek)'), 0, 95, 1, 0, '%', 0) +
      rngC('days', S.t('Megjelenített időtáv'), 60, 730, 10, 240, 'nap', 0) +
      '<div data-bs="herd" class="bs-herd"></div>' +
      '</div><div class="bs-out"><div data-bs="ch"></div>' + legend([[C.S, S.t('S – fogékony')], [C.E, S.t('E – lappangó')], [C.I, S.t('I – fertőző')], [C.R, S.t('R – gyógyult')]]) +
      '<div data-bs="res"></div></div></div>' +
      '<div class="bs-limit">⚖️ ' + S.inline(SIR_LIMITS) + '</div>' +
      learn([
        S.t('A fertőzöttek görbéje (piros) akkor **tetőzik**, amikor a fogékonyak (kék) száma a szaggatott `N/R0` vonal alá esik. Onnantól egy beteg átlagosan már egynél kevesebb új fertőzést okoz.'),
        S.t('Növeld az oltottsági arányt a **küszöb** fölé (R0 = 2,5-nél 60%): a járvány el sem indul, a piros görbe rögtön csökken.'),
        S.t('Az oltottság a küszöb alatt is segít: **kisebb és későbbi** csúcs, kevesebb fertőzött összesen.'),
        S.t('Kapcsolj SEIR-re: a lappangás **lassítja** a terjedést (később jön a csúcs), de R0-t nem változtatja.'),
        S.t('Nem mindenki fertőződik meg: a járvány akkor is lecseng, ha marad még fogékony ember – mert a fertőzők nem találnak elég új fogékonyt.')
      ], S.t('Egy fertőző ember a betegsége alatt átlagosan **R0** embert fertőzne meg, ha mindenki fogékony lenne. Ha R0 > 1, a betegek száma eleinte nő; ha R0 < 1, a járvány magától elhal.\n\n') +
        S.t('Ahogy egyre többen gyógyulnak meg (vagy eleve oltottak), egyre kevesebb a fogékony. Az ún. **effektív szaporodási szám** `R = R0 × (fogékonyak aránya)`. Amikor ez 1 alá csökken, a járvány tetőzik és lecseng.\n\n') +
        S.t('**Nyájimmunitás:** ha a védettek aránya eléri az `1 − 1/R0` küszöböt, akkor már kezdetben is `R < 1`, így a fertőzés nem tud elterjedni – a védettek a nem védetteket is óvják. R0 = 2 esetén ez 50%, R0 = 4 esetén 75%.\n\n') +
        S.t('Ez a modell az átlagokat mutatja; a valóságban a kapcsolatok, a viselkedés és a véletlen is sokat számít (próbáld ki a pöttyös szimulációt lent!).'),
      S.t('**SIR-egyenletek** (N = S + I + R állandó):\n\n`dS/dt = −β·S·I/N`\n\n`dI/dt = β·S·I/N − γ·I`\n\n`dR/dt = γ·I`\n\nahol `γ = 1/D` (D: átlagos fertőző időszak) és `β = R0·γ`, vagyis `R0 = β/γ`.\n\n') +
        S.t('**SEIR:** `dE/dt = β·S·I/N − σ·E`, `dI/dt = σ·E − γ·I`, `σ = 1/L` (L: átlagos lappangási idő, exponenciális eloszlást feltételezve). R0 ugyanaz: `β/γ`.\n\n') +
        S.t('- Tetőzés: `dI/dt = 0` ⇔ `S/N = 1/R0`.\n- Végső méret (vakcina nélkül, kis kezdeti fertőzöttségnél): `z = 1 − e^(−R0·z)`; oltott hányad mellett `z = s₀·(1 − e^(−R0·z))`, ahol s₀ a kezdeti fogékony hányad.\n') +
        S.t('- Kritikus oltottság (100% hatásos, tartós védettséget adó oltásnál, homogén keveredés mellett): `v_c = 1 − 1/R0`.\n- Korai növekedési ráta SIR-ben: `r = γ·(R0 − 1)`; a duplázódási idő `ln 2 / r`.\n- Numerikus megoldás: RK4, `h = 0,05` nap.')));
    var ctrl = q(el, 'ctrl');
    function draw() {
      var s = S.biosim.sir.simulate({ R0: P.R0, D: P.D, L: model === 'seir' ? P.L : 0, v: P.v / 100, N: 10000, I0: 10, days: P.days });
      var N = 10000, n = s.t.length, stride = Math.max(1, Math.floor(n / 400)), ser = { S: [], E: [], I: [], R: [] }, k;
      for (k = 0; k < n; k += stride) { ser.S.push([s.t[k], s.S[k]]); ser.E.push([s.t[k], s.E[k]]); ser.I.push([s.t[k], s.I[k]]); ser.R.push([s.t[k], s.R[k]]); }
      var series = [{ pts: ser.S, c: C.S, w: 2.2 }, { pts: ser.I, c: C.I, w: 2.6, fill: true }, { pts: ser.R, c: C.R, w: 2.2 }];
      if (model === 'seir') series.splice(1, 0, { pts: ser.E, c: C.E, w: 2 });
      var thr = S.biosim.sir.threshold(P.R0), vacc = P.v / 100, Reff = P.R0 * (1 - vacc), sFin = s.final[0];
      var hl = P.R0 > 1 ? [{ y: N / P.R0, c: C.S, t: 'S = N/R0' }] : [];
      q(el, 'ch').innerHTML = chart({ w: 520, h: 250, x1: P.days, y1: N, xl: S.t('idő (nap)'), yl: S.t('emberek száma'), L: 52, label: S.t('A járvány lefolyása a modellben'), series: series, hl: hl,
        vl: s.peakDay > 0 && s.peakDay < P.days ? [{ x: s.peakDay, c: C.I, t: S.t('csúcs') }] : [] }).html;
      var total = s.everInfected, ended = s.final[2] + s.final[1] < 1;
      var items = [[S.t('Kezdeti R (oltottság után)'), fmt(Reff, 2), Reff < 1 ? 'bs-good' : 'bs-bad'], [S.t('Nyájimmunitás küszöbe'), P.R0 > 1 ? fmt(thr * 100, 1) + ' %' : S.t('nincs (R0 ≤ 1)')],
        [S.t('Csúcs: egyszerre fertőző'), fmt(s.peak, 0) + S.t(' fő (') + fmt(s.peak / N * 100, 1) + '%)'], [S.t('A csúcs napja'), s.peakDay ? S.t('{n}. nap', { n: s.peakDay }) : S.t('rögtön az elején')],
        [S.t('Összesen megfertőződött'), fmt(total, 0) + S.t(' fő (') + fmt(total / N * 100, 1) + '%)'], [S.t('Soha meg nem fertőződött fogékony'), fmt(sFin, 0) + S.t(' fő')]];
      if (isUni()) {
        var z = S.biosim.sir.finalSize(P.R0, 1 - vacc - 10 / N);
        items.push(['β / γ' + (model === 'seir' ? ' / σ' : ''), fmt(P.R0 / P.D, 3) + ' / ' + fmt(1 / P.D, 3) + (model === 'seir' ? ' / ' + fmt(1 / P.L, 3) : '') + S.t(' 1/nap')],
          [S.t('Végső méret képletből (z·N)'), ended ? fmt(z * N, 0) + S.t(' fő') : S.t('még tart')], [S.t('Korai duplázódás (SIR)'), P.R0 > 1 ? fmt(Math.LN2 / ((P.R0 - 1) / P.D), 1) + S.t(' nap') : '–']);
      }
      q(el, 'res').innerHTML = res(items) + (ended ? '' : S.t('<p class="bs-small">⏳ A megjelenített idő végén a járvány még nem ért véget – növeld az időtávot!</p>'));
      q(el, 'herd').innerHTML = P.R0 <= 1 ? S.t('✅ R0 ≤ 1: a fertőzés oltás nélkül sem tud elterjedni.') :
        vacc >= thr ? S.t('🛡️ Az oltottság (') + P.v + S.t('%) eléri a küszöböt (') + fmt(thr * 100, 1) + S.t('%): <b>nyájimmunitás</b> – a járvány nem indul el.') :
          S.t('⚠️ Az oltottság (') + P.v + S.t('%) a küszöb (') + fmt(thr * 100, 1) + S.t('%) alatt van: a járvány elindulhat.');
    }
    bind(ctrl, function (v) { P = v; draw(); });
    onSeg(el, 'm', function (v) { model = v; q(el, 'lbox').hidden = v !== 'seir'; draw(); });
  });

  /* ---------- 3b. Pöttyös szimuláció ---------- */
  S.addWidget('biosim-pottyok', function (el) {
    var W = 480, H = 300, CH = 110, N = 160, RAD = 4.2, P = { d: 0, v: 0, D: 8 }, dots, t, hist, peak, cx, cc, acc = 0, done = false;
    el.innerHTML = host(head(S.t('⚪ Pöttyös járványszimuláció'), S.t('Minden pötty egy ember. Ha egy **fertőző** (piros) pötty túl közel kerül egy **fogékonyhoz** (kék), átadhatja a fertőzést. Egy idő múlva a fertőzött meggyógyul (zöld). Az **oltottak** (lila) nem fertőződnek meg. Próbáld ki a távolságtartást és az oltást!')) +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('d', S.t('🏠 Távolságtartás: egy helyben maradók'), 0, 90, 5, 0, '%', 0) +
      rngC('v', S.t('💉 Oltottak aránya'), 0, 90, 5, 0, '%', 0) +
      rngC('D', S.t('⏱ Fertőző időszak'), 3, 15, 1, 8, 'nap', 0) +
      S.t('<div class="bs-row"><button type="button" class="btn primary" data-bs="play"></button><button type="button" class="btn" data-bs="new">↺ Újraindítás</button></div>') +
      S.t('<p class="bs-small">A csúszkák az újraindításkor lépnek életbe. 1 másodperc = 1 nap.</p><div data-bs="res"></div></div>') +
      S.t('<div class="bs-out"><canvas class="bs-cv" data-bs="cv" role="img" aria-label="Mozgó pöttyök: fogékony, fertőző, gyógyult és oltott emberek"></canvas>') +
      legend([[C.S, S.t('fogékony')], [C.I, S.t('fertőző')], [C.R, S.t('gyógyult')], [C.V, 'oltott']]) +
      S.t('<canvas class="bs-cv bs-cvc" data-bs="ch" role="img" aria-label="Az egyes csoportok aránya az idő függvényében"></canvas><div class="bs-msg" data-bs="msg"></div></div></div>') + motionNote() +
      S.t('<div class="bs-limit">⚖️ Ez egy játékos szemléltetés: 160 pötty egy dobozban, kitalált szabályokkal. A számok nem jósolnak meg semmilyen valódi járványt.</div>') +
      learn([
        S.t('Távolságtartás nélkül a fertőzés **gyorsan végigsöpör** a pöttyökön, magas csúccsal.'),
        S.t('Ha a pöttyök 70–80%-a egy helyben marad, a piros csúcs **laposabb** lesz, és a fertőzés sokszor nem jut el mindenkihez.'),
        S.t('Elég sok oltottnál a fertőzött pöttyök „elakadnak”: körülöttük csak védett pöttyök vannak – így működik a **nyájimmunitás**.'),
        S.t('Indítsd újra többször ugyanazokkal a beállításokkal: a véletlen miatt az eredmény minden alkalommal **más**! Néha a fertőzés rögtön kialszik.')
      ], S.t('A fertőzés csak **találkozáskor** terjed. Minél kevesebb a találkozás (távolságtartás) vagy a fogékony ember (oltás, korábbi fertőzés), annál kisebb az esélye, hogy egy fertőző pötty még a gyógyulása előtt továbbadja a fertőzést.\n\n') +
        S.t('A grafikon „hullámának” laposítása azért fontos, mert ugyanannyi idő alatt kevesebb ember beteg egyszerre.\n\n') +
        S.t('Ez a szimuláció a fenti SIR-modell „egyedi” változata: ott átlagokkal számolunk, itt minden pöttynek saját sorsa van, ezért a véletlen is látszik.'),
      S.t('Az egyedalapú modellben a fertőzés átadása páronként `1 − e^(−λ·Δt)` valószínűséggel történik, ha két pötty távolsága `< 2,5·r`; a fertőző állapot rögzített D ideig tart. ') +
        S.t('A mozgó pöttyök közelítőleg a **tömeghatás** (mass action, `β·S·I/N`) feltevést valósítják meg; a mozdulatlan pöttyök csökkentik a kontaktusrátát (β), így az effektív R0 is csökken. ') +
        S.t('Kis N mellett a **sztochasztikus kihalás** valószínűsége jelentős: elágazási folyamat közelítésben egy fertőző egyed esetén kb. `1/R0` (geometriai utódeloszlásnál).')));
    var cv = q(el, 'cv'), ch = q(el, 'ch');
    cx = canvas(cv, W, H); cc = canvas(ch, W, CH);
    bind(q(el, 'ctrl'), function (v) { P = v; });
    function fresh() {
      dots = []; t = 0; hist = []; peak = 0; done = false;
      for (var i = 0; i < N; i++) {
        var a = Math.random() * 2 * Math.PI, fixed = Math.random() < P.d / 100;
        dots.push({ x: RAD + Math.random() * (W - 2 * RAD), y: RAD + Math.random() * (H - 2 * RAD), vx: fixed ? 0 : Math.cos(a) * 42, vy: fixed ? 0 : Math.sin(a) * 42, s: Math.random() < P.v / 100 ? 3 : 0, ti: 0, f: fixed });
      }
      var sus = dots.filter(function (d) { return d.s === 0; });
      for (i = 0; i < Math.min(3, sus.length); i++) { var z = sus[Math.floor(Math.random() * sus.length)]; z.s = 1; z.ti = 0; }
      sample(); draw();
    }
    function counts() { var c = [0, 0, 0, 0]; dots.forEach(function (d) { c[d.s]++; }); return c; }
    function sample() { var c = counts(); hist.push(c); peak = Math.max(peak, c[1]); }
    function step(dt) {
      var i, j, d, e, lim = (2.5 * RAD) * (2.5 * RAD), pInf = 1 - Math.exp(-2.2 * dt);
      for (i = 0; i < N; i++) {
        d = dots[i];
        if (!d.f) {
          d.x += d.vx * dt; d.y += d.vy * dt;
          if (d.x < RAD) { d.x = RAD; d.vx = Math.abs(d.vx); } if (d.x > W - RAD) { d.x = W - RAD; d.vx = -Math.abs(d.vx); }
          if (d.y < RAD) { d.y = RAD; d.vy = Math.abs(d.vy); } if (d.y > H - RAD) { d.y = H - RAD; d.vy = -Math.abs(d.vy); }
        }
        if (d.s === 1) { d.ti += dt; if (d.ti >= P.D) d.s = 2; }
      }
      for (i = 0; i < N; i++) {
        d = dots[i]; if (d.s !== 1) continue;
        for (j = 0; j < N; j++) {
          e = dots[j]; if (e.s !== 0) continue;
          var dx = d.x - e.x, dy = d.y - e.y;
          if (dx * dx + dy * dy < lim && Math.random() < pInf) { e.s = 1; e.ti = 0; }
        }
      }
      t += dt;
    }
    var COL = [C.S, C.I, C.R, C.V];
    function draw() {
      cx.fillStyle = cssVar(el, '--stage', '#f1f4fa'); cx.fillRect(0, 0, W, H);
      for (var i = 0; i < N; i++) {
        var d = dots[i]; cx.fillStyle = COL[d.s]; cx.beginPath(); cx.arc(d.x, d.y, RAD, 0, 6.283); cx.fill();
        if (d.f) { cx.strokeStyle = cssVar(el, '--fg-2', '#555'); cx.lineWidth = 1; cx.stroke(); }
      }
      cc.clearRect(0, 0, W, CH);
      var n = hist.length, wpx = W / Math.max(n, 240);
      for (var k = 0; k < n; k++) {
        var c = hist[k], y = CH, x = k * wpx;
        [[1, C.I], [0, C.S], [2, C.R], [3, C.V]].forEach(function (p) { var hh = c[p[0]] / N * CH; cc.fillStyle = p[1]; cc.fillRect(x, y - hh, wpx + 0.6, hh); y -= hh; });
      }
      var cn = counts();
      q(el, 'res').innerHTML = res([[S.t('Eltelt idő'), fmt(t, 0) + S.t(' nap')], [S.t('🔴 Most fertőző'), String(cn[1])], [S.t('📈 Csúcs'), peak + S.t(' pötty')], [S.t('Összesen megfertőződött'), (cn[1] + cn[2]) + ' / ' + N]]);
      q(el, 'msg').innerHTML = done ? S.t('🏁 Vége: összesen <b>') + (cn[1] + cn[2]) + S.t('</b> pötty fertőződött meg (') + fmt((cn[1] + cn[2]) / N * 100, 0) + '%), ' + cn[0] + S.t(' fogékony megúszta.') : '';
    }
    var an = animator(el, function (dt) {
      if (done) return;
      var h = dt / 2; step(h); step(h);
      acc += dt; if (acc >= 0.25) { acc = 0; sample(); }
      if (counts()[1] === 0) { done = true; sample(); an.pause(); }
      draw();
    }, q(el, 'play'));
    q(el, 'new').addEventListener('click', function () { fresh(); an.play(); });
    fresh(); an.auto();
  });

  /* =====================================================================
   * 4. Evolúció: bogarak és a madár
   * ===================================================================== */
  var STOPS = [[0, [236, 220, 174]], [0.5, [92, 154, 60]], [1, [59, 36, 22]]];
  function colAt(c) {
    c = Math.max(0, Math.min(1, c));
    for (var i = 1; i < STOPS.length; i++) if (c <= STOPS[i][0]) {
      var a = STOPS[i - 1], b = STOPS[i], f = (c - a[0]) / (b[0] - a[0]);
      return [a[1][0] + (b[1][0] - a[1][0]) * f, a[1][1] + (b[1][1] - a[1][1]) * f, a[1][2] + (b[1][2] - a[1][2]) * f];
    }
    return STOPS[STOPS.length - 1][1];
  }
  function rgb(c, k) { var v = colAt(c); k = k || 1; return 'rgb(' + Math.round(v[0] * k) + ',' + Math.round(v[1] * k) + ',' + Math.round(v[2] * k) + ')'; }
  function colName(c) { return c < 0.3 ? S.t('homokszínű') : c < 0.7 ? 'zöld' : 'barna'; }
  var BGS = { homok: [0.06, S.t('🏜️ Homok')], fu: [0.5, S.t('🌿 Fű')], kereg: [0.94, S.t('🌳 Sötét fakéreg')] };
  S.addWidget('biosim-bogarak', function (el) {
    var W = 480, H = 320, bgKey = 'fu', mode = 'auto', P, pop = [], pos = [], alive = [], gen = 0, hist = [], cx, bgCv, eaten = 0, acc = 0, flash = null, r = S.biosim.rng((Date.now() % 9973) + 3);
    el.innerHTML = host(head(S.t('🪲 Természetes szelekció – bogarak és a madár'), S.t('A bogarak színe öröklődik, de az utódoknál kicsit **változhat** (mutáció). A madár azokat a bogarakat veszi észre könnyebben, amelyek **elütnek a háttértől**. Minden nemzedékben a bogarak felét megeszi, a túlélők szaporodnak. Hogyan változik a színük?')) +
      '<div class="bs-row">' + seg('bg', [['homok', BGS.homok[1]], ['fu', BGS.fu[1]], ['kereg', BGS.kereg[1]]], bgKey, S.t('Környezet')) + seg('mode', [['auto', S.t('🐦 Automatikus madár')], ['kez', S.t('👆 Te vagy a madár')]], mode, S.t('Ki vadászik?')) + '</div>' +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('N', S.t('🪲 Bogarak száma'), 20, 80, 2, 40, 'db', 0) +
      rngC('mu', S.t('🧬 Mutáció mértéke'), 0, 0.15, 0.01, 0.04, '', 2) +
      rngC('k', S.t('👁️ A madár éleslátása (0 = vak, véletlenszerű)'), 0, 4, 0.5, 2, '', 1) +
      S.t('<div class="bs-row"><button type="button" class="btn primary" data-bs="play"></button><button type="button" class="btn" data-bs="fast">⏩ +10 nemzedék</button><button type="button" class="btn" data-bs="new">↺ Újrakezdés</button></div>') +
      '<div data-bs="res"></div></div><div class="bs-out">' +
      S.t('<canvas class="bs-cv bs-bug" data-bs="cv" role="img" aria-label="Bogarak a háttéren"></canvas><div class="bs-msg" data-bs="msg" aria-live="polite"></div>') +
      S.t('<div class="bs-cap">🎨 A színek eloszlása nemzedékenként (minden oszlop egy nemzedék)</div><div data-bs="hist"></div></div></div>') + motionNote() +
      learn([
        S.t('Fűzöld háttéren néhány nemzedék után a bogarak többsége **zöld** lesz – a feltűnő homokszínűeket és barnákat megették.'),
        S.t('Válts **sötét fakéregre** menet közben (környezetváltozás): a populáció lassan „átszíneződik”. Gyorsabban megy, ha nagyobb a mutáció.'),
        S.t('Mutáció nélkül (0) csak a már meglévő színek közül válogat a szelekció; ha egy szín elfogyott, nem jön vissza.'),
        S.t('Állítsd a madár éleslátását 0-ra: ilyenkor véletlenszerűen eszik, és a színek csak **véletlenül** sodródnak – ez már genetikai sodródás.'),
        S.t('Légy te a madár! Figyeld meg, melyik bogarat veszed észre először – pont úgy viselkedsz, mint egy igazi ragadozó.')
      ], S.t('Ez a **természetes szelekció** Darwin-féle receptje:\n\n1. **Változatosság**: a bogarak színe különböző.\n2. **Öröklődés**: az utódok a szüleikhez hasonló színűek.\n3. **Túlszaporodás és kiválogatódás**: nem mindenki marad életben – a feltűnőbbeket gyakrabban megeszik.\n\n') +
        S.t('Így minden nemzedékben kicsit több lesz a **rejtőszínű** bogár. Senki sem „akarja” megváltoztatni a színét: egyszerűen a jól rejtőzők több utódot hagynak hátra.\n\n') +
        S.t('Valódi példa a **nyírfaaraszoló** lepke: az ipari forradalom idején Angliában a kormos fatörzseken a sötét változat lett gyakori, a levegő tisztulásával pedig újra a világos.'),
      S.t('Modell: a szín `c ∈ [0, 1]` folytonos, haploid, ivartalanul öröklődő jelleg. A madár egymás után választ áldozatot, a választás valószínűsége `w_i ∝ (0,03 + |c_i − c_háttér|)^k`. ') +
        S.t('A túlélők (N/2) egyenként két utódot hagynak: `c_utód = c_szülő + ε`, `ε ~ N(0, σ²)` (a [0, 1] intervallumra vágva).\n\n') +
        S.t('Kvantitatív genetikai nyelven ez **irányító, majd stabilizáló szelekció** a háttérszín körül. Az átlag elmozdulását a szelekciós differenciál és az örökölhetőség szorzata adja (Breeder-egyenlet: `R = h²·S`; itt `h² = 1`, mert a szín teljesen öröklődik). A mutáció a varianciát pótolja; k = 0 esetén nincs szelekció, csak sodródás.')));
    var cv = q(el, 'cv'), ctrl = q(el, 'ctrl');
    cx = canvas(cv, W, H);
    function makeBg() {
      bgCv = document.createElement('canvas'); var b = canvas(bgCv, W, H), base = BGS[bgKey][0], rr = S.biosim.rng(bgKey.length * 101 + 7);
      b.fillStyle = rgb(base); b.fillRect(0, 0, W, H);
      for (var i = 0; i < 900; i++) {
        b.fillStyle = rgb(base + (rr() - 0.5) * 0.18, 0.85 + rr() * 0.3); b.globalAlpha = 0.55;
        b.beginPath(); b.ellipse(rr() * W, rr() * H, 2 + rr() * 9, 1 + rr() * 4, rr() * 3.14, 0, 6.283); b.fill();
      }
      b.globalAlpha = 1;
    }
    function place() {
      pos = []; alive = []; eaten = 0;
      for (var i = 0; i < pop.length; i++) {
        var best = null;
        for (var tr = 0; tr < 12; tr++) {
          var p = [14 + r() * (W - 28), 14 + r() * (H - 28), r() * 6.283], ok = true;
          for (var j = 0; j < pos.length; j++) { var dx = pos[j][0] - p[0], dy = pos[j][1] - p[1]; if (dx * dx + dy * dy < 22 * 22) { ok = false; break; } }
          best = p; if (ok) break;
        }
        pos.push(best); alive.push(true);
      }
    }
    function fresh() {
      gen = 0; hist = []; pop = [];
      for (var i = 0; i < P.N; i++) pop.push(r());
      record(); place(); draw();
    }
    function record() {
      var bins = [], B = 12, i; for (i = 0; i < B; i++) bins.push(0);
      pop.forEach(function (c) { bins[Math.min(B - 1, Math.floor(c * B))]++; });
      hist.push({ g: gen, bins: bins, m: S.biosim.evo.mean(pop), n: pop.length }); if (hist.length > 60) hist.shift();
    }
    function nextGen() {
      var surv = []; for (var i = 0; i < pop.length; i++) if (alive[i]) surv.push(pop[i]);
      for (i = surv.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = surv[i]; surv[i] = surv[j]; surv[j] = t; }
      pop = S.biosim.evo.reproduce(surv, P.N, P.mu, r); gen++; record(); place();
    }
    function aliveIdx() { var a = []; for (var i = 0; i < pop.length; i++) if (alive[i]) a.push(i); return a; }
    function eat(i) { alive[i] = false; eaten++; flash = { x: pos[i][0], y: pos[i][1], t: 0.35 }; if (eaten >= Math.floor(pop.length / 2)) { nextGen(); } }
    function bug(c, p) {
      cx.save(); cx.translate(p[0], p[1]); cx.rotate(p[2]);
      cx.strokeStyle = 'rgba(0,0,0,.45)'; cx.lineWidth = 1;
      for (var s = -1; s <= 1; s += 2) for (var l = -1; l <= 1; l++) { cx.beginPath(); cx.moveTo(0, l * 4); cx.lineTo(s * 10, l * 5 + l * 2); cx.stroke(); }
      cx.fillStyle = rgb(c, 0.8); cx.beginPath(); cx.arc(0, -10, 3.6, 0, 6.283); cx.fill();
      cx.fillStyle = rgb(c); cx.beginPath(); cx.ellipse(0, 1, 7, 9.5, 0, 0, 6.283); cx.fill();
      cx.strokeStyle = 'rgba(0,0,0,.28)'; cx.beginPath(); cx.moveTo(0, -7); cx.lineTo(0, 10); cx.stroke();
      cx.restore();
    }
    function draw() {
      if (!bgCv) makeBg();
      cx.drawImage(bgCv, 0, 0, W, H);
      for (var i = 0; i < pop.length; i++) if (alive[i]) bug(pop[i], pos[i]);
      if (flash) { cx.font = '26px system-ui, sans-serif'; cx.textAlign = 'center'; cx.fillText('🐦', flash.x, flash.y + 8); }
      info();
    }
    function info() {
      var m = S.biosim.evo.mean(pop), bg = BGS[bgKey][0], dev = 0; pop.forEach(function (c) { dev += Math.abs(c - bg); }); dev /= pop.length;
      q(el, 'res').innerHTML = res([[S.t('Nemzedék'), String(gen)], [S.t('Átlagos szín'), '<i class="bs-sw" style="background:' + rgb(m) + '"></i>' + colName(m)], [S.t('Eltérés a háttértől'), fmt(dev * 100, 0) + ' %'], [S.t('Ebben a nemzedékben megevett'), eaten + ' / ' + Math.floor(pop.length / 2)]]);
      q(el, 'msg').innerHTML = mode === 'kez' ? S.t('👆 Kattints (koppints) a bogarakra! Még <b>') + (Math.floor(pop.length / 2) - eaten) + S.t('</b> bogarat kell elkapnod, és jön a következő nemzedék.') : '';
      var cols = hist.length, bw = 480 / Math.max(cols, 30), g = '';
      hist.forEach(function (h, k) {
        var y = 150;
        h.bins.forEach(function (b, j) { var hh = b / h.n * 150; if (hh > 0) g += '<rect x="' + r1(k * bw) + '" y="' + r1(y - hh) + '" width="' + r1(bw + 0.4) + '" height="' + r1(hh + 0.2) + '" fill="' + rgb((j + 0.5) / 12) + '"/>'; y -= hh; });
      });
      q(el, 'hist').innerHTML = S.t('<svg class="bs-svg" viewBox="0 0 480 170" role="img" aria-label="Színeloszlás nemzedékenként">') + g +
        '<text x="2" y="166" class="bs-tick">' + (hist.length ? hist[0].g : 0) + S.t('. nemzedék</text><text x="478" y="166" text-anchor="end" class="bs-tick">') + gen + '.</text></svg>';
    }
    bind(ctrl, function (v, k) { P = v; if (k === 'N') fresh(); });
    onSeg(el, 'bg', function (v) { bgKey = v; bgCv = null; draw(); });
    onSeg(el, 'mode', function (v) { mode = v; if (v === 'kez') an.pause(); draw(); });
    cv.addEventListener('click', function (e) {
      if (mode !== 'kez') return;
      var p = cvPos(cv, e, W, H), best = -1, bd = 26 * 26;
      for (var i = 0; i < pop.length; i++) if (alive[i]) { var dx = pos[i][0] - p[0], dy = pos[i][1] - p[1], d2 = dx * dx + dy * dy; if (d2 < bd) { bd = d2; best = i; } }
      if (best >= 0) { eat(best); draw(); }
    });
    q(el, 'fast').addEventListener('click', function () {
      for (var g = 0; g < 10; g++) {
        var a = aliveIdx(), need = Math.floor(pop.length / 2) - eaten;
        var keep = S.biosim.evo.hunt(a.map(function (i) { return pop[i]; }), BGS[bgKey][0], P.k, need, r);
        var keepSet = {}; keep.forEach(function (j) { keepSet[a[j]] = 1; });
        a.forEach(function (i) { if (!keepSet[i]) alive[i] = false; });
        nextGen();
      }
      flash = null; draw();
    });
    q(el, 'new').addEventListener('click', function () { fresh(); });
    var an = animator(el, function (dt) {
      if (flash) { flash.t -= dt; if (flash.t <= 0) flash = null; }
      acc += dt;
      if (mode === 'auto' && acc > 0.12) {
        acc = 0;
        var a = aliveIdx();
        if (a.length > 1) eat(S.biosim.evo.pick(pop, a, BGS[bgKey][0], P.k, r));
      }
      draw();
    }, q(el, 'play'), S.t('Vadászat'));
    fresh(); an.auto();
  });

  /* ---------- 4b. Genetikai sodródás ---------- */
  var NS = [5, 10, 20, 50, 100, 200, 500, 1000];
  var LINE_C = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d', '#ea580c', '#4f46e5', '#0d9488', '#a16207'];
  S.addWidget('biosim-sodrodas', function (el) {
    var P;
    el.innerHTML = host(head(S.t('🎲 Genetikai sodródás'), S.t('Egy génnek két változata (allélja) van: **A** és **a**. Minden nemzedék **véletlenszerűen** „húzza ki” a szülők alléljait – mintha golyókat húznánk egy zsákból. Kis populációban a véletlen nagyot dob: az egyik allél akár **teljesen eltűnhet**. 12 független populációt látsz egyszerre.')) +
      '<div class="bs-grid"><div class="w-ctrl" data-bs="ctrl">' +
      rngC('ni', S.t('Populáció mérete (egyedszám, N)'), 0, NS.length - 1, 1, 1, 'egyed', 0) +
      rngC('p0', S.t('Az A allél kezdeti gyakorisága'), 0.05, 0.95, 0.05, 0.5, '', 2) +
      rngC('s', S.t('Az A allél szelekciós előnye (s)'), -0.1, 0.1, 0.01, 0, '', 2) +
      rngC('G', S.t('Nemzedékek száma'), 20, 400, 10, 100, '', 0) +
      S.t('<button type="button" class="btn primary" data-bs="run">🎲 Új futtatás</button><div data-bs="res"></div>') +
      '</div><div class="bs-out"><div data-bs="ch"></div></div></div>' +
      learn([
        S.t('**N = 10** egyednél néhány tucat nemzedék alatt szinte minden vonal eléri a 0-t vagy az 1-et: az allél **eltűnt** vagy **rögzült**.'),
        S.t('**N = 500** fölött a vonalak alig mozdulnak el a kiinduló értéktől – nagy populációban a sodródás gyenge.'),
        S.t('Szelekció nélkül (s = 0) nagyjából annyi vonal rögzül, amennyi a kezdeti gyakoriság (50% → kb. a 12-ből 6).'),
        S.t('Adj kis előnyt (s = 0,05): nagy populációban az A allél szinte biztosan elterjed, kis populációban viszont még a hasznos allél is **elveszhet**!')
      ], S.t('A **genetikai sodródás** a gyakoriságok **véletlen** ingadozása nemzedékről nemzedékre. Nem attól függ, hogy egy allél jó vagy rossz – egyszerűen a „szerencsén” múlik, kik hagynak utódot.\n\n') +
        S.t('Kis populációban egy-egy véletlen esemény arányaiban nagyobb hatású (mint amikor 10 pénzfeldobásból 7 fej jön, 1000-ből viszont szinte mindig 500 körül). Ezért különösen fontos a sodródás **kis, elszigetelt** populációknál: szigeteken, veszélyeztetett fajoknál, vagy amikor kevés egyed alapít új populációt (**alapító hatás**), illetve egy katasztrófa után (**palacknyak-hatás**).\n\n') +
        S.t('A sodródás csökkenti a genetikai sokféleséget, ezért a természetvédelemben fontos, hogy a populációk elég nagyok legyenek.'),
      S.t('**Wright–Fisher-modell** (diploid, 2N génkópia, nem átfedő nemzedékek): szelekció után `p′ = p·(1 + s)/(1 + s·p)`, majd `X ~ Binom(2N, p′)`, `p_új = X/(2N)`.\n\n') +
        S.t('- Semleges esetben `E[p_új] = p` (martingál), `Var(p_új) = p(1 − p)/(2N)`; a heterozigótaság várható értéke nemzedékenként `(1 − 1/(2N))` szorzóval csökken.\n') +
        S.t('- Rögzülési valószínűség: semlegesen `u(p₀) = p₀`; szelekcióval (Kimura-féle diffúziós közelítés) `u(p₀) = (1 − e^(−4Ns·p₀)) / (1 − e^(−4Ns))`.\n') +
        S.t('- Átlagos idő az elnyelődésig (semleges, Kimura–Ohta): `t̄ ≈ −4N·[p₀·ln p₀ + (1 − p₀)·ln(1 − p₀)]` nemzedék; p₀ = 0,5-nél ≈ `2,77·N`.\n') +
        S.t('- Ha `|4Ns| ≪ 1`, a sodródás dominál; ha `|4Ns| ≫ 1`, a szelekció. (Valódi populációkban N helyett az effektív populációméret, `N_e` szerepel.)')));
    var ctrl = q(el, 'ctrl');
    function run() {
      var N = NS[P.ni], r = S.biosim.rng(Math.floor(Math.random() * 1e9) + 1), series = [], fix = 0, lost = 0;
      for (var k = 0; k < 12; k++) {
        var p = P.p0, pts = [[0, p]];
        for (var g = 1; g <= P.G; g++) { if (p > 0 && p < 1) p = S.biosim.evo.wf(p, N, P.s, r); pts.push([g, p]); }
        if (p >= 1) fix++; else if (p <= 0) lost++;
        series.push({ pts: pts, c: LINE_C[k], w: 1.6 });
      }
      q(el, 'ch').innerHTML = chart({ w: 520, h: 260, x1: P.G, y0: 0, y1: 1, xl: S.t('nemzedék'), yl: S.t('az A allél gyakorisága'), yf: function (v) { return fmt(v * 100, 0) + '%'; }, label: S.t('Allélgyakoriság 12 populációban'), series: series, hl: [{ y: P.p0, c: 'var(--muted)' }] }).html;
      var items = [[S.t('Rögzült (A = 100%)'), fix + ' / 12', 'bs-good'], [S.t('Elveszett (A = 0%)'), lost + ' / 12', 'bs-bad'], [S.t('Még változó'), (12 - fix - lost) + ' / 12']];
      if (isUni()) items.push([S.t('Rögzülés esélye (Kimura)'), fmt(S.biosim.evo.fixProb(P.p0, N, P.s) * 100, 1) + ' %'], ['4Ns', fmt(4 * N * P.s, 1)], [S.t('t̄ (semleges, elméleti)'), fmt(S.biosim.evo.meanAbsorb(P.p0, N), 0) + S.t(' nemzedék')]);
      q(el, 'res').innerHTML = res(items);
    }
    bind(ctrl, function (v) { P = v; run(); }, { ni: function (i) { return String(NS[i]); } });
    q(el, 'run').addEventListener('click', run);
  });

  /* =====================================================================
   * Oldalak: #/biosim és #/biosim/<szim>
   * ===================================================================== */
  var SIMS = [
    ['rokanyul', '🦊', S.t('Róka és nyúl – populációdinamika'), S.t('Lotka–Volterra-modell idősorral és fázisdiagrammal, plusz egyedalapú rácsos szimuláció fűvel, nyulakkal, rókákkal.'), ['biosim-lv', 'biosim-abm'],
      [['biologia/evolucio-okologia', S.t('Evolúció és ökológia')], ['bio-alap/okologia', S.t('Életközösségek és természetvédelem')]]],
    ['oroklodes', '🧬', S.t('Öröklődés – Punnett-tábla és családfák'), S.t('Mono- és dihibrid keresztezés, intermedier, vércsoport, színvakság; véletlen utódok és ') + PED.length + S.t(' családfa-feladat.'), ['biosim-punnett', 'biosim-csaladfa'],
      [['biologia/genetika', S.t('Öröklődés és genetika')], ['biologia/sejtosztodas', S.t('Sejtosztódás: mitózis és meiózis')]]],
    ['jarvany', '🦠', S.t('Járványmodell – SIR, SEIR, nyájimmunitás'), S.t('R0, fertőző időszak, oltottság és a nyájimmunitás küszöbe; pöttyös szimuláció távolságtartással és oltással.'), ['biosim-sir', 'biosim-pottyok'],
      [['biologia/keringes-legzes', S.t('Keringés és légzés (a vér és a védekezés)')]]],
    ['evolucio', '🪲', S.t('Evolúció – szelekció és sodródás'), S.t('Színes bogarak különböző hátereken, ragadozó madár (te is lehetsz!), mutáció; genetikai sodródás kis és nagy populációban.'), ['biosim-bogarak', 'biosim-sodrodas'],
      [['biologia/evolucio-okologia', S.t('Evolúció és ökológia')], ['biologia/genetika', S.t('Öröklődés és genetika')]]]
  ];
  function lessonOk(ref) {
    var a = ref.split('/'), s = (S.subjects || []).filter(function (x) { return x.id === a[0]; })[0];
    return !!(s && s.lessons.some(function (l) { return l.id === a[1]; }));
  }
  function subjTitle(id) { var s = (S.subjects || []).filter(function (x) { return x.id === id; })[0]; return s ? s.title : id; }
  function related(list) {
    var l = list.filter(function (x) { return lessonOk(x[0]); });
    var extra = S.routes && S.routes.labor ? S.t('<a class="chip" href="#/labor">🧪 Virtuális labor (fizika, kémia)</a>') : '';
    if (!l.length && !extra) return '';
    return S.t('<div class="bs-rel"><b>📚 Kapcsolódó leckék:</b> ') + l.map(function (x) {
      return '<a class="chip" href="#/lecke/' + esc(x[0]) + '">' + esc(x[1]) + ' <small>(' + esc(subjTitle(x[0].split('/')[0])) + ')</small></a>';
    }).join(' ') + ' ' + extra + '</div>';
  }
  function seenSims() { return S.store.get('biosim.seen', {}) || {}; }
  function hub(main) {
    var sn = seenSims();
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Biológiai szimulációk</span></nav>') +
      S.t('<section class="bs-hero"><h1>🧫 Biológiai szimulációk</h1><p class="lead">Populációk hullámzása, öröklődés, járványok terjedése és az evolúció – mind kipróbálható modellekkel. ') +
      S.t('Minden szimulációnál megtalálod, <b>mit figyelj meg</b> és <b>miért</b> történik') + (isUni() ? S.t(', egyetemi szinten a differenciálegyenletekkel és képletekkel együtt.') : S.t('. Egyetemi szinten (🎓) a képletek is megjelennek.')) + '</p>' +
      '<div class="bs-stats"><span>🔬 ' + SIMS.length + S.t(' téma · ') + SIMS.reduce(function (a, s) { return a + s[4].length; }, 0) + S.t(' szimuláció</span><span>✓ ') + SIMS.filter(function (s) { return sn[s[0]]; }).length + S.t(' kipróbálva</span></div></section>') +
      '<div class="bs-cards">' + SIMS.map(function (s) {
        return '<a class="card bs-card" href="#/biosim/' + s[0] + '"><span class="bs-ico" aria-hidden="true">' + s[1] + '</span><b>' + esc(s[2]) + '</b><small>' + esc(s[3]) + '</small>' + (sn[s[0]] ? S.t('<span class="bs-seen" title="Már kipróbáltad">✓</span>') : '') + '</a>';
      }).join('') + '</div>' +
      S.t('<div class="bs-rel"><b>📚 A tananyag:</b> ') + ['biologia', 'bio-alap'].filter(function (id) { return (S.subjects || []).some(function (s) { return s.id === id; }); }).map(function (id) {
        return '<a class="chip" href="#/tantargy/' + id + '">' + esc(subjTitle(id)) + '</a>';
      }).join(' ') + (S.routes && S.routes.labor ? S.t(' <a class="chip" href="#/labor">🧪 Virtuális labor</a>') : '') + '</div>' +
      S.t('<p class="bs-small">💡 A szimulációk leckébe is beilleszthetők interaktív elemként (pl. <code>widget: { type: \'biosim-punnett\' }</code>).</p>');
    return true;
  }
  function simPage(main, id) {
    var idx = -1; SIMS.forEach(function (s, i) { if (s[0] === id) idx = i; });
    if (idx < 0) return false;
    var s = SIMS[idx], prev = SIMS[(idx + SIMS.length - 1) % SIMS.length], next = SIMS[(idx + 1) % SIMS.length], sn = seenSims();
    sn[s[0]] = 1; S.store.set('biosim.seen', sn);
    document.title = s[2] + S.t(' – Biológiai szimulációk');
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/biosim">Biológiai szimulációk</a><span>›</span><span>') + esc(s[2].split(' – ')[0]) + '</span></nav>' +
      '<h1>' + s[1] + ' ' + esc(s[2]) + '</h1><p class="lead">' + esc(s[3]) + '</p>' + related(s[5]) +
      s[4].map(function (w, i) { return '<div class="widget card bs-host" data-bsw="' + i + '"></div>'; }).join('') +
      '<nav class="bs-nav"><a class="btn" href="#/biosim/' + prev[0] + '">← ' + esc(prev[2].split(' – ')[0]) + S.t('</a><a class="btn" href="#/biosim">🧫 Összes szimuláció</a><a class="btn primary" href="#/biosim/') + next[0] + '">' + esc(next[2].split(' – ')[0]) + ' →</a></nav>';
    s[4].forEach(function (w, i) {
      var h = main.querySelector('[data-bsw="' + i + '"]');
      try { S.widgets[w](h, {}); } catch (err) { h.innerHTML = S.t('<p class="muted">Hiba a szimuláció betöltésekor.</p>'); if (window.console) console.error(err); }
    });
    return true;
  }
  S.addRoute('biosim', {
    title: S.t('Biológiai szimulációk'), nav: '',
    page: function (main, rest) {
      if (!rest || !rest.length || !rest[0]) return hub(main);
      return simPage(main, rest[0]);
    }
  });
})();
