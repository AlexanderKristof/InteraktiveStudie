/* Agytorna – logikai és agytorna játékok.
 *   Oldal:  #/agytorna  (játékválasztó)  ·  #/agytorna/<jatek>?szint=kicsi|konnyu|kozepes|nehez&seed=123
 *           jatek: sudoku (meret=4|6|9), minta, memoria (mod=par|szamsor, tema=…), ter (mod=halo|forgat|vegyes), logika, napi
 * Minden feladvány saját, magból (seed) generált: a napi feladvány a dátumból készül, így mindenkinek ugyanaz.
 * Tárolás: 'agytorna' → { pont, db, rek: { kulcs: { pont, ms, db } }, napi: { 'ÉÉÉÉ-HH-NN': pont } },
 *          'agytorna.szint' → a választott nehézség, 'agytorna.hibajel' → sudoku hibajelölés
 * Node-ból tesztelhető: STUDIE.agytorna (tools/agytorna-teszt.js). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ================= segédfüggvények ================= */
  function rng(seed) {
    var a = (seed >>> 0) || 1;
    function f() {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return { f: f, int: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); }, pick: function (arr) { return arr[Math.floor(f() * arr.length)]; } };
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function shuffle(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dayNo(k) { var p = k.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  var HONAP = [S.t('január'), S.t('február'), S.t('március'), S.t('április'), S.t('május'), S.t('június'), S.t('július'), 'augusztus', 'szeptember', S.t('október'), 'november', 'december'];
  function niceDate(k) { var p = k.split('-'); return p[0] + '. ' + HONAP[+p[1] - 1] + ' ' + (+p[2]) + '.'; }
  function fmtT(ms) { var s = Math.max(0, Math.round(ms / 1000)), m = Math.floor(s / 60); return m + ':' + pad2(s % 60); }
  function fmtN(n) { var s = String(Math.round(n)); return s.length > 4 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s; }
  /* „nagy számok” elve: kerek tízesek, 100 és 10 000 között (0, ha semmit sem ért el) */
  function pts(x) { if (!(x > 0)) return 0; return Math.max(100, Math.min(10000, Math.round(x / 10) * 10)); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function art(h) { return (h === 1 || h === 5) ? 'az' : 'a'; }
  function newSeed() { return (Math.floor(Math.random() * 4294967295) >>> 0) || 7; }
  function alive(el) { return el && document.body.contains(el); }
  function uni() { return S.level === 'egyetem'; }
  function speak(t) {
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = S.speechLang || 'hu-HU'; u.rate = (S.store.get('settings', {}).rate) || 0.95;
      var v = speechSynthesis.getVoices().filter(function (x) { return (S.lang === 'en' ? /^en/i : /^hu/i).test(x.lang); })[0]; if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* nincs hang */ }
  }
  function ttsBtn(id) { return ('speechSynthesis' in window) ? '<button type="button" class="btn sm ag-tts" id="' + id + S.t('" title="Felolvasás">🔊 Felolvasás</button>') : ''; }

  var SZINT = [['kicsi', S.t('🧸 Kicsiknek')], ['konnyu', S.t('🙂 Könnyű')], ['kozepes', S.t('🤔 Közepes')], ['nehez', S.t('🔥 Nehéz')]];
  var SZNEV = { kicsi: 'kicsiknek', konnyu: S.t('könnyű'), kozepes: S.t('közepes'), nehez: S.t('nehéz') };
  function getSz(p) {
    var s = p && p.szint;
    if (SZNEV[s]) { S.store.set('agytorna.szint', s); return s; }
    s = S.store.get('agytorna.szint', '');
    return SZNEV[s] ? s : (uni() ? 'kozepes' : 'konnyu');
  }

  /* ================= tárolás, pontok, rekordok ================= */
  function db() { var d = S.store.get('agytorna', null) || {}; d.pont = d.pont || 0; d.db = d.db || 0; d.rek = d.rek || {}; d.napi = d.napi || {}; return d; }
  function streak(d) {
    var n = 0, k = dayNo(today());
    if (!hasDay(d, k)) k--;
    while (hasDay(d, k)) { n++; k--; }
    return n;
  }
  function hasDay(d, no) { var x = new Date(no * 864e5); return !!d.napi[x.getUTCFullYear() + '-' + pad2(x.getUTCMonth() + 1) + '-' + pad2(x.getUTCDate())]; }
  /* o: { game, sub, cim, pont, correct, total, ms, daily } */
  function finish(o) {
    var d = db(), key = o.game + (o.sub ? '-' + o.sub : ''), r = d.rek[key] || { pont: 0, db: 0 }, t = today();
    var bonus = (o.daily && !d.napi[t] && o.pont > 0) ? Math.round(o.pont * 0.5 / 10) * 10 : 0;
    var p = Math.min(10000, o.pont + bonus), prev = r.pont, rec = p > prev && p > 0;
    r.db++; if (rec) { r.pont = p; r.ms = o.ms; }
    d.rek[key] = r; d.pont += p; d.db++;
    if (o.daily && p > 0) d.napi[t] = Math.max(d.napi[t] || 0, p);
    S.store.set('agytorna', d);
    if (S.classEvent && p > 0) S.classEvent({ type: 'agytorna', gid: 'agytorna', tid: key, sn: S.t('🧩 Agytorna'), tn: o.cim, score: p, correct: o.correct, total: o.total, ms: o.ms,
      label: '🧩 ' + o.cim + ' – ' + p + S.t(' pont'), href: '#/agytorna/' + (o.daily ? 'napi' : o.game), mode: o.daily ? 'napi' : null });
    return { p: p, bonus: bonus, rec: rec && prev > 0, first: !prev, prev: prev, streak: o.daily ? streak(d) : 0 };
  }
  function resultCard(res, lines) {
    return '<div class="card pad ag-result" role="status"><div class="ag-big">' + (res.p > 0 ? '+' + fmtN(res.p) + S.t(' pont') : S.t('Most nem lett pont')) + '</div>' +
      (res.bonus ? S.t('<p>📅 Napi bónusz: +') + fmtN(res.bonus) + S.t(' pont') + (res.streak > 1 ? ' · 🔥 ' + res.streak + S.t(' napos sorozat') : '') + '</p>' : '') +
      (res.rec ? S.t('<p class="ag-rec">🏆 Új rekord! (előző: ') + fmtN(res.prev) + ')</p>' : (res.prev && res.p > 0 ? S.t('<p class="muted">Rekordod: ') + fmtN(Math.max(res.prev, res.p)) + S.t(' pont</p>') : '')) +
      (lines || '') + '</div>';
  }

  /* ================= keret: morzsamenü, cím, szintválasztó ================= */
  var GAMES = {
    sudoku: { ic: '🔢', cim: 'Sudoku', lead: S.t('Töltsd ki a rácsot úgy, hogy minden sorban, oszlopban és vastagon keretezett dobozban minden szám pontosan egyszer szerepeljen.'), kids: S.t('Minden sorban, oszlopban és dobozban minden szám egyszer legyen!') },
    minta: { ic: '🔮', cim: S.t('Mintázatfelismerés'), lead: S.t('Számsorozatok és alakzatsorozatok: fedezd fel a szabályt, és találd ki, mi jön ezután!'), kids: S.t('Mi jön ezután? Figyeld a sort!') },
    memoria: { ic: '🃏', cim: S.t('Memória'), lead: S.t('Párkereső kártyák témákkal (vegyjelek, fővárosok, szavak, szorzás) és számsor-memória.'), kids: S.t('Keresd meg a párokat! Jegyezd meg, hol vannak a képek.') },
    ter: { ic: '🧊', cim: S.t('Téri látás'), lead: S.t('Kockahálók összehajtása fejben és elforgatott alakzatok felismerése (a tükörkép nem ér!).'), kids: S.t('Hajtogasd össze fejben a kockát, és forgasd az alakzatokat!') },
    logika: { ic: '🏘️', cim: S.t('Ki hol lakik?'), lead: S.t('Egyszerűsített Einstein-rejtvény: a feltételekből derítsd ki, melyik házban ki lakik, és mi tartozik hozzá.'), kids: S.t('Olvasd el a nyomokat, és találd ki, ki melyik házban lakik!') }
  };
  function crumbs(last) { return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (last ? S.t('<a href="#/agytorna">Agytorna</a><span>›</span><span>') + esc(last) + '</span>' : S.t('<span>Agytorna</span>')) + '</nav>'; }
  function qs(p) { var k = Object.keys(p).filter(function (x) { return p[x] != null && p[x] !== ''; }); return k.length ? '?' + k.map(function (x) { return x + '=' + encodeURIComponent(p[x]); }).join('&') : ''; }
  function frame(main, g, o, ctl) {
    var G = GAMES[g];
    main.innerHTML = crumbs(o.daily ? S.t('Napi feladvány') : G.cim) + '<h1>' + G.ic + ' ' + G.cim + (o.daily ? S.t(' <small class="muted">– napi feladvány</small>') : '') + '</h1>' +
      (o.daily ? '<p class="ag-daily">📅 ' + niceDate(o.date) + S.t(' – ma mindenki ugyanezt a feladványt kapja (nehézség: ') + SZNEV[o.szint] + S.t('). Az első teljesítésért +50% bónusz jár.</p>')
        : '<p class="lead">' + (o.szint === 'kicsi' ? G.kids : G.lead) + '</p>' +
          S.t('<div class="row ag-szint" role="group" aria-label="Nehézség">') + SZINT.map(function (s) {
            var pp = {}; Object.keys(o.p || {}).forEach(function (k) { pp[k] = o.p[k]; }); pp.szint = s[0]; delete pp.seed;
            return '<a class="chip' + (s[0] === o.szint ? ' on' : '') + '" href="#/agytorna/' + g + qs(pp) + '">' + s[1] + '</a>';
          }).join('') + '</div>') +
      (ctl || '') + '<div class="ag-stage" id="ag-stage"></div>';
    return main.querySelector('#ag-stage');
  }
  function againBtns(id) { return '<p class="row ag-again"><button type="button" class="btn primary" id="' + id + S.t('">🔁 Új feladvány</button><a class="btn" href="#/agytorna">🧩 Másik játék</a></p>'); }
  function bindAgain(st, id, fn) { var b = st.querySelector('#' + id); if (b) b.addEventListener('click', fn); }

  /* =====================================================================
   *  1. SUDOKU – generátor egyértelmű megoldással
   * ===================================================================== */
  var BOX = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }; /* [doboz sorai, doboz oszlopai] */
  var GIVENS = { 4: { kicsi: 8, konnyu: 7, kozepes: 6, nehez: 5 }, 6: { kicsi: 22, konnyu: 18, kozepes: 15, nehez: 12 }, 9: { kicsi: 46, konnyu: 40, kozepes: 32, nehez: 25 } };
  function boxIdx(n, r, c) { var b = BOX[n]; return Math.floor(r / b[0]) * (n / b[1]) + Math.floor(c / b[1]); }
  function bitc(m) { var c = 0; while (m) { m &= m - 1; c++; } return c; }
  /* Megoldásszámláló: legfeljebb `limit`-ig számol. R: véletlen sorrend (teli rács készítéséhez), out.sol: az első megoldás. */
  function sudCount(g0, n, limit, R, out) {
    var g = g0.slice(), rows = zeros(n), cols = zeros(n), boxs = zeros(n), full = (1 << n) - 1, BI = [], i, cnt = 0;
    for (i = 0; i < n * n; i++) BI[i] = boxIdx(n, (i / n) | 0, i % n);
    for (i = 0; i < n * n; i++) if (g[i]) {
      var r0 = (i / n) | 0, c0 = i % n, m0 = 1 << (g[i] - 1);
      if ((rows[r0] | cols[c0] | boxs[BI[i]]) & m0) return 0;
      rows[r0] |= m0; cols[c0] |= m0; boxs[BI[i]] |= m0;
    }
    function rec() {
      var best = -1, bm = 0, bc = 99;
      for (var k = 0; k < n * n; k++) if (!g[k]) {
        var m = full & ~(rows[(k / n) | 0] | cols[k % n] | boxs[BI[k]]), pc = bitc(m);
        if (pc < bc) { bc = pc; best = k; bm = m; if (pc <= 1) break; }
      }
      if (best < 0) { cnt++; if (out && !out.sol) out.sol = g.slice(); return cnt >= limit; }
      if (!bm) return false;
      var ds = []; for (var d = 0; d < n; d++) if (bm & (1 << d)) ds.push(d);
      if (R) shuffle(ds, R);
      var r = (best / n) | 0, c = best % n, b = BI[best];
      for (var j = 0; j < ds.length; j++) {
        var mm = 1 << ds[j];
        g[best] = ds[j] + 1; rows[r] |= mm; cols[c] |= mm; boxs[b] |= mm;
        var stop = rec();
        rows[r] &= ~mm; cols[c] &= ~mm; boxs[b] &= ~mm; g[best] = 0;
        if (stop) return true;
      }
      return false;
    }
    rec();
    return cnt;
  }
  function sudMake(n, szint, seed) {
    var R = rng(seed), out = {};
    sudCount(zeros(n * n), n, 1, R, out);
    var sol = out.sol, p = sol.slice(), order = shuffle(range(n * n), R), target = GIVENS[n][szint] || GIVENS[n].kozepes, giv = n * n;
    for (var i = 0; i < order.length && giv > target; i++) {
      var idx = order[i], v = p[idx];
      p[idx] = 0;
      if (sudCount(p, n, 2) !== 1) p[idx] = v; else giv--;
    }
    return { n: n, puzzle: p, solution: sol, givens: giv, seed: seed };
  }
  var SUD_BASE = { 4: { kicsi: 200, konnyu: 300, kozepes: 400, nehez: 500 }, 6: { kicsi: 500, konnyu: 700, kozepes: 1000, nehez: 1400 }, 9: { kicsi: 1200, konnyu: 1800, kozepes: 2800, nehez: 4000 } };
  var SUD_PAR = { 4: 120, 6: 420, 9: 1200 };

  function gameSudoku(main, o) {
    var n = +(o.p.meret || (o.daily ? o.meret : 0)) || (o.szint === 'kicsi' ? 4 : o.szint === 'konnyu' ? 6 : 9);
    if (!BOX[n]) n = 9;
    var ctl = o.daily ? '' : S.t('<div class="row ag-ctl"><span class="muted">Méret:</span>') + [4, 6, 9].map(function (m) {
      var pp = { szint: o.szint, meret: m }; return '<a class="chip' + (m === n ? ' on' : '') + '" href="#/agytorna/sudoku' + qs(pp) + '">' + m + '×' + m + '</a>';
    }).join('') + '</div>';
    var st = frame(main, 'sudoku', o, ctl);
    var P = sudMake(n, o.szint, o.seed), b = BOX[n];
    var G = { val: P.puzzle.slice(), notes: zeros(n * n), sel: -1, notesMode: false, check: S.store.get('agytorna.hibajel', o.szint === 'kicsi'), hints: 0, mistakes: 0, t0: 0, done: false };
    var cellsHtml = '';
    for (var i = 0; i < n * n; i++) {
      var r = (i / n) | 0, c = i % n, cls = 'ag-cell' + (P.puzzle[i] ? ' given' : '') + ((c + 1) % b[1] === 0 && c < n - 1 ? ' br' : '') + ((r + 1) % b[0] === 0 && r < n - 1 ? ' bb' : '');
      cellsHtml += '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="' + (r + 1) + '. sor, ' + (c + 1) + S.t('. oszlop"></button>');
    }
    st.innerHTML = '<div class="ag-sudwrap"><div class="ag-sud ag-s' + n + '" style="grid-template-columns:repeat(' + n + ',1fr)" role="grid">' + cellsHtml + '</div>' +
      '<div class="ag-sudside"><div class="ag-stat"><span>⏱ <b id="ag-time">0:00</b></span><span>💡 <b id="ag-hints">0</b></span><span id="ag-mw"' + (G.check ? '' : ' hidden') + '>❌ <b id="ag-mis">0</b></span></div>' +
      '<div class="ag-pad ag-pad' + n + '">' + range(n).map(function (d) { return '<button type="button" class="btn ag-num" data-d="' + (d + 1) + '">' + (d + 1) + '</button>'; }).join('') + '</div>' +
      S.t('<div class="row ag-tools"><button type="button" class="btn" id="ag-notes" aria-pressed="false">✏️ Jegyzet</button><button type="button" class="btn" id="ag-del">⌫ Törlés</button><button type="button" class="btn" id="ag-hint">💡 Tipp</button></div>') +
      '<label class="ag-chk"><input type="checkbox" id="ag-check"' + (G.check ? ' checked' : '') + S.t('> Hibák azonnali jelölése</label>') +
      '<p class="muted ag-help">' + (o.szint === 'kicsi' ? S.t('Koppints egy üres mezőre, aztán egy számra.') : S.t('Billentyűzet: nyilak, számok, Törlés/Backspace, „J” = jegyzet mód. Jegyzet módban kis segédszámokat írhatsz a mezőbe.')) + '</p>' +
      '<p class="muted ag-help">' + P.givens + S.t(' megadott szám · egyetlen megoldás</p></div></div><div id="ag-res"></div>') +
      (uni() ? S.t('<details class="card pad ag-uni"><summary>🎓 Háttér</summary><p>A generátor előbb véletlen visszalépéses kereséssel kitölt egy teljes rácsot, majd véletlen sorrendben számokat töröl, és minden törlés után megszámolja a megoldásokat (legfeljebb kettőig): ha a megoldás már nem egyértelmű, a számot visszateszi. A sudoku kényszerkielégítési (CSP) feladat, és pontos lefedési (exact cover) problémaként is felírható. 9×9-es rácsnál bizonyítottan legalább 17 megadott szám kell az egyértelmű megoldáshoz (McGuire és társai, 2012, teljes számítógépes kereséssel).</p></details>') : '');
    var grid = st.querySelector('.ag-sud'), cells = grid.querySelectorAll('.ag-cell');
    var nc = n === 4 ? 2 : 3;
    function peers(i, j) { var r1 = (i / n) | 0, c1 = i % n, r2 = (j / n) | 0, c2 = j % n; return r1 === r2 || c1 === c2 || boxIdx(n, r1, c1) === boxIdx(n, r2, c2); }
    function draw() {
      var sv = G.sel >= 0 ? G.val[G.sel] : 0;
      for (var i = 0; i < n * n; i++) {
        var el = cells[i], v = G.val[i], cl = el.className.replace(/ (sel|peer|same|bad|hint)\b/g, '');
        if (i === G.sel) cl += ' sel'; else if (G.sel >= 0 && peers(i, G.sel)) cl += ' peer';
        if (v && sv && v === sv && i !== G.sel) cl += ' same';
        if (v && !P.puzzle[i] && G.check && v !== P.solution[i]) cl += ' bad';
        el.className = cl;
        if (v) el.textContent = v;
        else if (G.notes[i]) { var h = '<span class="ag-notes" style="grid-template-columns:repeat(' + nc + ',1fr)">'; for (var d = 1; d <= n; d++) h += '<span>' + (G.notes[i] & (1 << (d - 1)) ? d : '') + '</span>'; el.innerHTML = h + '</span>'; }
        else el.textContent = '';
      }
      st.querySelector('#ag-hints').textContent = G.hints; st.querySelector('#ag-mis').textContent = G.mistakes;
      var nb = st.querySelector('#ag-notes'); nb.classList.toggle('on', G.notesMode); nb.setAttribute('aria-pressed', G.notesMode ? 'true' : 'false');
      /* elfogyott számok halványítása */
      var cnt = zeros(n + 1); G.val.forEach(function (x) { cnt[x]++; });
      st.querySelectorAll('.ag-num').forEach(function (bt) { bt.classList.toggle('used', cnt[+bt.dataset.d] >= n); });
    }
    function start() { if (!G.t0) G.t0 = Date.now(); }
    function setVal(d) {
      var i = G.sel; if (G.done || i < 0 || P.puzzle[i]) return;
      start();
      if (G.notesMode && d) { if (!G.val[i]) G.notes[i] ^= 1 << (d - 1); draw(); return; }
      if (d && G.val[i] === d) d = 0;
      G.val[i] = d;
      if (d) {
        G.notes[i] = 0;
        if (d === P.solution[i]) for (var j = 0; j < n * n; j++) if (j !== i && peers(i, j)) G.notes[j] &= ~(1 << (d - 1));
        if (G.check && d !== P.solution[i]) G.mistakes++;
      }
      draw(); win();
    }
    function win() {
      for (var i = 0; i < n * n; i++) if (G.val[i] !== P.solution[i]) return;
      G.done = true; clearInterval(timer);
      var ms = Date.now() - (G.t0 || Date.now()), base = SUD_BASE[n][o.szint];
      var raw = base * (1 + 0.5 * Math.max(0, 1 - ms / 1000 / SUD_PAR[n])) - G.hints * base * 0.15 - G.mistakes * base * 0.05;
      var res = finish({ game: 'sudoku', sub: n + '-' + o.szint, cim: 'Sudoku ' + n + '×' + n + ' (' + SZNEV[o.szint] + ')', pont: pts(Math.max(raw, base * 0.1)), correct: 1, total: 1, ms: ms, daily: o.daily });
      grid.classList.add('won');
      st.querySelector('#ag-res').innerHTML = resultCard(res, S.t('<p>🎉 Kész! Idő: <b>') + fmtT(ms) + S.t('</b> · tippek: ') + G.hints + (G.check ? S.t(' · hibák: ') + G.mistakes : '') + '</p>' + againBtns('ag-again'));
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameSudoku(main, o); });
      if (o.szint === 'kicsi') speak(S.t('Ügyes vagy! Kész a rejtvény!'));
    }
    grid.addEventListener('click', function (e) { var c = e.target.closest('.ag-cell'); if (!c) return; G.sel = +c.dataset.i; draw(); });
    st.querySelector('.ag-pad').addEventListener('click', function (e) { var bt = e.target.closest('.ag-num'); if (bt) setVal(+bt.dataset.d); });
    st.querySelector('#ag-notes').addEventListener('click', function () { G.notesMode = !G.notesMode; draw(); });
    st.querySelector('#ag-del').addEventListener('click', function () { if (G.sel >= 0 && !P.puzzle[G.sel]) { G.val[G.sel] = 0; G.notes[G.sel] = 0; draw(); } });
    st.querySelector('#ag-hint').addEventListener('click', function () {
      if (G.done) return;
      var i = G.sel;
      if (i < 0 || P.puzzle[i] || G.val[i] === P.solution[i]) {
        var cand = range(n * n).filter(function (k) { return G.val[k] !== P.solution[k]; });
        if (!cand.length) return; i = cand[Math.floor(Math.random() * cand.length)];
      }
      start(); G.sel = i; G.val[i] = P.solution[i]; G.notes[i] = 0; G.hints++; draw(); win();
    });
    st.querySelector('#ag-check').addEventListener('change', function () { G.check = this.checked; S.store.set('agytorna.hibajel', G.check); st.querySelector('#ag-mw').hidden = !G.check; draw(); });
    function key(e) {
      if (!alive(grid)) { document.removeEventListener('keydown', key); return; }
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, r = (G.sel / n) | 0, c = G.sel % n;
      if (/^[1-9]$/.test(k) && +k <= n) { if (G.sel < 0) return; setVal(+k); e.preventDefault(); }
      else if (k === 'Backspace' || k === 'Delete' || k === '0') { if (G.sel >= 0 && !P.puzzle[G.sel]) { G.val[G.sel] = 0; G.notes[G.sel] = 0; draw(); } e.preventDefault(); }
      else if (k === 'j' || k === 'J' || k === 'n' || k === 'N') { G.notesMode = !G.notesMode; draw(); }
      else if (/^Arrow/.test(k)) {
        if (G.sel < 0) { G.sel = 0; } else {
          if (k === 'ArrowUp') r = (r + n - 1) % n; if (k === 'ArrowDown') r = (r + 1) % n;
          if (k === 'ArrowLeft') c = (c + n - 1) % n; if (k === 'ArrowRight') c = (c + 1) % n;
          G.sel = r * n + c;
        }
        cells[G.sel].focus(); draw(); e.preventDefault();
      }
    }
    document.addEventListener('keydown', key);
    var timer = setInterval(function () {
      if (!alive(grid)) { clearInterval(timer); return; }
      var t = st.querySelector('#ag-time'); if (t) t.textContent = fmtT(G.t0 ? Date.now() - G.t0 : 0);
    }, 500);
    draw();
    return true;
  }

  /* =====================================================================
   *  2. MINTÁZATFELISMERÉS – szám- és alakzatsorozatok
   * ===================================================================== */
  function isPrime(x) { if (x < 2) return false; for (var d = 2; d * d <= x; d++) if (x % d === 0) return false; return true; }
  function sgn(d) { return d < 0 ? '−' + Math.abs(d) : '+' + d; }
  function numSeq(szint, R) {
    var len = szint === 'kicsi' ? 5 : 6, types;
    if (szint === 'kicsi') types = ['ar1'];
    else if (szint === 'konnyu') types = ['ar', 'ar', 'geo2', 'alt'];
    else if (szint === 'kozepes') types = ['ar', 'geo', 'diff', 'sq', 'alt', 'muladd'];
    else types = ['diff2', 'sq1', 'fib', 'altop', 'tri', 'cube', 'prime', 'geo', 'muladd'];
    var t = R.pick(types), a, d, q, s = [], rule, f = '', i;
    if (t === 'ar1') { d = R.pick([1, 2, 2, 5, 10]); a = d === 10 ? 10 * R.int(0, 3) : d === 5 ? 5 * R.int(0, 4) : R.int(0, 10); for (i = 0; i <= len; i++) s.push(a + i * d); rule = S.t('Mindig ') + d + '-' + (d === 1 ? 'et' : d === 2 ? 't' : d === 5 ? S.t('öt') : 'et') + S.t(' adunk hozzá (+') + d + ').'; f = 'aₙ = ' + a + ' + ' + d + '·(n − 1)'; }
    else if (t === 'ar') { d = R.int(2, szint === 'konnyu' ? 9 : 19) * (R.f() < (szint === 'konnyu' ? 0.25 : 0.4) ? -1 : 1); a = d < 0 ? R.int(40, 120) : R.int(1, 30); for (i = 0; i <= len; i++) s.push(a + i * d); rule = S.t('Minden lépésben ') + sgn(d) + S.t(' (számtani sorozat).'); f = 'aₙ = ' + a + (d < 0 ? ' − ' : ' + ') + Math.abs(d) + '·(n − 1)'; }
    else if (t === 'geo2' || t === 'geo') { q = t === 'geo2' ? 2 : R.pick([2, 3, -2]); a = R.int(1, q === 3 ? 3 : 5); for (i = 0; i <= len; i++) s.push(a * Math.pow(q, i)); rule = S.t('Minden lépésben ×') + (q < 0 ? '(−' + (-q) + ')' : q) + S.t(' (mértani sorozat).'); f = 'aₙ = ' + a + '·' + (q < 0 ? '(−' + (-q) + ')' : q) + 'ⁿ⁻¹'; }
    else if (t === 'alt') { len = 7; var d1 = R.int(1, 6), d2 = R.int(1, 9) * (R.f() < 0.5 ? -1 : 1), b0; if (d1 === d2) d2 = d1 + 3; a = R.int(1, 20); b0 = R.int(20, 50); for (i = 0; i <= len; i++) s.push(i % 2 === 0 ? a + (i / 2) * d1 : b0 + ((i - 1) / 2) * d2); rule = S.t('Két sorozat váltakozik: az 1., 3., 5., … helyen ') + sgn(d1) + S.t(', a 2., 4., 6., … helyen ') + sgn(d2) + S.t(' a lépés.'); f = S.t('páratlan n: ') + a + ' + ' + d1 + S.t('·(n − 1)/2;  páros n: ') + b0 + (d2 < 0 ? ' − ' : ' + ') + Math.abs(d2) + '·(n − 2)/2'; }
    else if (t === 'diff' || t === 'diff2') { var k = t === 'diff' ? 1 : 2; d = R.int(1, 5); a = R.int(1, 20); s.push(a); for (i = 0; i < len; i++) s.push(s[i] + d + i * k); rule = S.t('A különbségek ') + (k === 1 ? S.t('egyesével') : S.t('kettesével')) + S.t(' nőnek: +') + d + ', +' + (d + k) + ', +' + (d + 2 * k) + ', …'; f = 'aₙ₊₁ − aₙ = ' + d + ' + ' + k + S.t('·(n − 1)  (másodfokú képlet)'); }
    else if (t === 'sq' || t === 'sq1') { var s0 = R.int(1, 6), c = t === 'sq1' ? R.pick([-1, 1, 2, 3]) : 0; for (i = 0; i <= len; i++) s.push((s0 + i) * (s0 + i) + c); rule = S.t('Négyzetszámok') + (c ? ', mindegyikhez ' + sgn(c) : '') + ': ' + s0 + '², ' + (s0 + 1) + '², ' + (s0 + 2) + '², …'; f = 'aₙ = (n + ' + (s0 - 1) + ')²' + (c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''); }
    else if (t === 'fib') { a = R.int(1, 5); var b1 = R.int(a, a + 5); s = [a, b1]; for (i = 2; i <= len; i++) s.push(s[i - 1] + s[i - 2]); rule = S.t('Minden tag az előző kettő összege (Fibonacci-típusú sorozat).'); f = 'aₙ = aₙ₋₁ + aₙ₋₂'; }
    else if (t === 'muladd') { var cc = R.pick([1, -1, 2, 3]); a = R.int(1, 4); s = [a]; for (i = 1; i <= len; i++) s.push(s[i - 1] * 2 + cc); rule = S.t('Minden lépésben ×2, majd ') + sgn(cc) + '.'; f = 'aₙ₊₁ = 2·aₙ ' + (cc < 0 ? '− ' : '+ ') + Math.abs(cc); }
    else if (t === 'altop') { var ad = R.int(1, 5); a = R.int(1, 6); s = [a]; for (i = 1; i <= len; i++) s.push(i % 2 ? s[i - 1] * 2 : s[i - 1] + ad); rule = S.t('Váltakozva ×2 és +') + ad + '.'; f = S.t('aₙ₊₁ = 2·aₙ (páratlan n), aₙ + ') + ad + S.t(' (páros n)'); }
    else if (t === 'tri') { var t0 = R.int(1, 5); for (i = 0; i <= len; i++) { var m = t0 + i; s.push(m * (m + 1) / 2); } rule = S.t('Háromszögszámok: a különbségek ') + (t0 + 1) + ', ' + (t0 + 2) + ', ' + (t0 + 3) + S.t(', … (egyesével nőnek).'); f = S.t('aₙ = m(m + 1)/2, ahol m = n + ') + (t0 - 1); }
    else if (t === 'cube') { var c0 = R.int(1, 3); for (i = 0; i <= len; i++) s.push(Math.pow(c0 + i, 3)); rule = S.t('Köbszámok: ') + c0 + '³, ' + (c0 + 1) + '³, ' + (c0 + 2) + '³, …'; f = 'aₙ = (n + ' + (c0 - 1) + ')³'; }
    else { var pr = R.int(2, 30); while (!isPrime(pr)) pr++; for (i = 0; i <= len; i++) { s.push(pr); pr++; while (!isPrime(pr)) pr++; } rule = S.t('Egymást követő prímszámok (csak 1-gyel és önmagukkal oszthatók).'); f = S.t('a prímszámok sorozata ') + s[0] + S.t('-tól'); }
    var ans = s[len];
    return { kind: 'szam', seq: s.slice(0, len), ans: ans, rule: rule, f: f, t: t };
  }
  function numOptions(q, R) {
    var a = q.ans, d = Math.abs(q.seq[q.seq.length - 1] - q.seq[q.seq.length - 2]) || 1, c = [a + 1, a - 1, a + d, a - d, a + 2, a + 10, a - 10, q.seq[q.seq.length - 1] + 2 * d];
    var opts = [a];
    shuffle(c, R).forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0 && x >= 0 && x !== q.seq[q.seq.length - 1]) opts.push(x); });
    while (opts.length < 4) { var y = a + opts.length * 3; if (opts.indexOf(y) < 0) opts.push(y); }
    return shuffle(opts, R);
  }

  var SH = ['kor', 'negyzet', 'haromszog', 'csillag', 'rombusz', 'hatszog'];
  var SHN = { kor: S.t('kör'), negyzet: S.t('négyzet'), haromszog: S.t('háromszög'), csillag: 'csillag', rombusz: 'rombusz', hatszog: S.t('hatszög'), nyil: S.t('nyíl') };
  var COL = [['#e5484d', 'piros'], ['#2f7de1', S.t('kék')], ['#2fa84f', S.t('zöld')], ['#f1a10a', S.t('sárga')], ['#8e4ec6', 'lila']];
  function shapeSvg(it, big) {
    var c = COL[it.co][0], tr = it.sh === 'nyil' ? ' transform="rotate(' + it.rot + ' 30 26)"' : '', g;
    switch (it.sh) {
      case 'kor': g = '<circle cx="30" cy="26" r="16"/>'; break;
      case 'negyzet': g = '<rect x="15" y="11" width="30" height="30" rx="3"/>'; break;
      case 'haromszog': g = '<polygon points="30,8 47,40 13,40"/>'; break;
      case 'csillag': g = '<polygon points="30,7 35.2,19.8 49,20.6 38.4,29.4 41.8,43 30,35.6 18.2,43 21.6,29.4 11,20.6 24.8,19.8"/>'; break;
      case 'rombusz': g = '<polygon points="30,7 47,26 30,45 13,26"/>'; break;
      case 'hatszog': g = '<polygon points="30,9 45,17.5 45,34.5 30,43 15,34.5 15,17.5"/>'; break;
      default: g = '<polygon points="30,7 45,24 35,24 35,45 25,45 25,24 15,24"/>';
    }
    var dots = '';
    for (var i = 0; i < it.n; i++) dots += '<circle cx="' + (30 - (it.n - 1) * 4.5 + i * 9) + '" cy="56" r="3.2" class="ag-dot"/>';
    return '<svg viewBox="0 0 60 64" class="ag-shape' + (big ? ' big' : '') + '" aria-hidden="true"><g fill="' + c + '"' + tr + '>' + g + '</g>' + dots + '</svg>';
  }
  function itKey(it) { return it.sh + '|' + it.co + '|' + (it.sh === 'nyil' ? ((it.rot % 360) + 360) % 360 : 0) + '|' + it.n; }
  function itName(it) { return COL[it.co][1] + ' ' + SHN[it.sh] + (it.sh === 'nyil' ? ' (' + it.rot % 360 + '°)' : '') + (it.n ? ', ' + it.n + S.t(' pötty') : ''); }
  function shapeSeq(szint, R) {
    var show = 6, P = { sh: null, co: null, rot: null, n: null }, desc = [];
    function cyc(list) { return function (i) { return list[i % list.length]; }; }
    function nm(list, f) { return list.map(f).join(', '); }
    var shs = shuffle(SH.slice(), R), cos = shuffle(range(COL.length), R), kind;
    if (szint === 'kicsi') {
      var pat = R.pick(['AB', 'ABC', 'AAB', 'ABB']), base = [];
      for (var k = 0; k < 3; k++) base.push({ sh: shs[k], co: cos[k] });
      var seqI = pat.split('').map(function (ch) { return ch.charCodeAt(0) - 65; });
      P.sh = function (i) { return base[seqI[i % seqI.length]].sh; }; P.co = function (i) { return base[seqI[i % seqI.length]].co; };
      show = pat.length === 2 ? 6 : 6;
      desc.push(S.t('A minta ismétlődik: ') + seqI.map(function (x) { return COL[base[x].co][1] + ' ' + SHN[base[x].sh]; }).join(', ') + S.t(' – és újra elölről.'));
    } else {
      var pool = szint === 'konnyu' ? ['sh', 'rot', 'n', 'shco'] : szint === 'kozepes' ? ['rotco', 'shn', 'rotn', 'shco3'] : ['rotcon', 'shcon', 'rot45co'];
      kind = R.pick(pool);
      var useRot = /rot/.test(kind), step = kind === 'rot45co' ? 45 : (szint === 'nehez' ? R.pick([45, 90]) : 90), r0 = R.pick([0, 90, 180, 270]);
      if (useRot) { P.sh = function () { return 'nyil'; }; P.rot = function (i) { return r0 + step * i; }; desc.push(S.t('A nyíl minden lépésben ') + step + S.t('°-kal fordul el az óramutató járásával megegyezően.')); }
      if (kind === 'sh' || kind === 'shco' || kind === 'shn' || kind === 'shco3' || kind === 'shcon') {
        var per = kind === 'sh' ? R.pick([2, 3]) : kind === 'shco3' ? 3 : 2, sl = shs.slice(0, per);
        P.sh = cyc(sl); desc.push(S.t('Az alakzatok ismétlődnek: ') + nm(sl, function (x) { return SHN[x]; }) + '.');
        if (kind === 'shco3' || kind === 'shco') show = 6;
      }
      if (/co/.test(kind)) {
        var cp = (kind === 'shco3') ? 2 : (kind === 'shco' ? 3 : R.pick([2, 3])), cl = cos.slice(0, cp);
        if (kind === 'shcon' || kind === 'rotcon' || kind === 'rot45co') cl = cos.slice(0, 3);
        P.co = cyc(cl); desc.push(S.t('A színek ismétlődnek: ') + nm(cl, function (x) { return COL[x][1]; }) + '.');
      }
      if (/n$/.test(kind) || kind === 'n') {
        if (kind === 'shcon' || kind === 'rotcon') { var nl = R.pick([[1, 2], [1, 2, 3], [3, 1]]); P.n = cyc(nl); desc.push(S.t('A pöttyök száma ismétlődik: ') + nl.join(', ') + '.'); }
        else { var n0 = R.int(0, 1); P.n = function (i) { return n0 + i; }; desc.push(S.t('A pöttyök száma minden lépésben eggyel nő.')); }
      }
      if (kind === 'n') { var fs = shs[0]; P.sh = function () { return fs; }; }
    }
    var fixSh = shs[0], fixCo = cos[0];
    function item(i) { return { sh: P.sh ? P.sh(i) : fixSh, co: P.co ? P.co(i) : fixCo, rot: P.rot ? P.rot(i) : 0, n: P.n ? P.n(i) : 0 }; }
    var seq = range(show).map(item), ans = item(show);
    /* zavaró válaszok: egy-egy tulajdonságban térnek el */
    var opts = [ans], keys = [itKey(ans)], tries = 0;
    while (opts.length < 4 && tries++ < 200) {
      var x = { sh: ans.sh, co: ans.co, rot: ans.rot, n: ans.n }, w = R.int(0, 3);
      if (w === 0 && ans.sh !== 'nyil') x.sh = R.pick(SH);
      else if (w === 0 || w === 2) { if (ans.sh === 'nyil') x.rot = ans.rot + R.pick([45, 90, 180, 270]); else x.co = R.int(0, COL.length - 1); }
      else if (w === 1) x.co = R.int(0, COL.length - 1);
      else x.n = Math.max(0, ans.n + R.pick([-1, 1, 2]));
      if (!P.n && x.n !== ans.n && szint !== 'nehez') continue;
      var kk = itKey(x); if (keys.indexOf(kk) < 0) { keys.push(kk); opts.push(x); }
    }
    return { kind: 'alak', seq: seq, ans: ans, opts: shuffle(opts, R), rule: desc.join(' ') };
  }

  function gameMinta(main, o) {
    var mod = o.p.mod || 'vegyes';
    var ctl = o.daily ? '' : S.t('<div class="row ag-ctl"><span class="muted">Feladatok:</span>') + [['vegyes', S.t('Vegyes')], ['szam', S.t('Számsorozatok')], ['alak', S.t('Alakzatok')]].map(function (m) {
      return '<a class="chip' + (m[0] === mod ? ' on' : '') + '" href="#/agytorna/minta' + qs({ szint: o.szint, mod: m[0] }) + '">' + m[1] + '</a>';
    }).join('') + '</div>';
    var st = frame(main, 'minta', o, ctl), R = rng(o.seed), N = o.szint === 'kicsi' ? 6 : 8;
    var Q = range(N).map(function (i) {
      var k = mod === 'vegyes' ? (o.szint === 'kicsi' ? (i % 3 === 2 ? 'szam' : 'alak') : (i % 2 ? 'alak' : 'szam')) : mod;
      var q = k === 'szam' ? numSeq(o.szint, R) : shapeSeq(o.szint, R);
      if (q.kind === 'szam' && (o.szint === 'kicsi' || o.szint === 'konnyu')) q.opts = numOptions(q, R);
      return q;
    });
    var BASE = { kicsi: 100, konnyu: 150, kozepes: 200, nehez: 300 }[o.szint];
    var G = { i: 0, ok: 0, score: 0, t0: Date.now(), qt: Date.now() };
    function show() {
      var q = Q[G.i];
      var head = '<div class="ag-prog"><span>' + (G.i + 1) + S.t('. feladat / ') + N + '</span><span>✅ ' + G.ok + '</span></div>';
      var body;
      if (q.kind === 'szam') {
        body = S.t('<p class="ag-q">Mi jön ezután? ') + ttsBtn('ag-say') + '</p><div class="ag-seq">' + q.seq.map(function (x) { return '<span class="ag-term">' + fmtSigned(x) + '</span>'; }).join('') + '<span class="ag-term ag-qm">?</span></div>' +
          (q.opts ? '<div class="ag-opts">' + q.opts.map(function (x) { return '<button type="button" class="btn ag-opt" data-v="' + x + '">' + fmtSigned(x) + '</button>'; }).join('') + '</div>'
            : S.t('<form class="row ag-ans" id="ag-form"><input type="text" inputmode="numeric" autocomplete="off" id="ag-in" aria-label="A következő szám" placeholder="A következő szám"><button class="btn primary">Ellenőrzés</button></form>'));
      } else {
        body = S.t('<p class="ag-q">Melyik jön a kérdőjel helyére? ') + ttsBtn('ag-say') + '</p><div class="ag-seq">' + q.seq.map(function (x) { return '<span class="ag-term ag-sh">' + shapeSvg(x) + '</span>'; }).join('') + '<span class="ag-term ag-qm ag-sh">?</span></div>' +
          '<div class="ag-opts">' + q.opts.map(function (x, j) { return '<button type="button" class="btn ag-opt ag-sopt" data-j="' + j + '" aria-label="' + esc(itName(x)) + '">' + shapeSvg(x, true) + '</button>'; }).join('') + '</div>';
      }
      st.innerHTML = '<div class="card pad ag-card">' + head + body + '<div id="ag-fb" class="ag-fb" aria-live="polite"></div></div>';
      G.qt = Date.now();
      var say = st.querySelector('#ag-say');
      if (say) say.addEventListener('click', function () { speak(q.kind === 'szam' ? S.t('Mi jön ezután? ') + q.seq.join(', ') + S.t(', és?') : S.t('Melyik alakzat jön a kérdőjel helyére? ') + q.seq.map(itName).join(', ') + '.'); });
      if (q.kind === 'szam' && !q.opts) {
        var inp = st.querySelector('#ag-in'); inp.focus();
        st.querySelector('#ag-form').addEventListener('submit', function (e) { e.preventDefault(); var v = parseFloat(String(inp.value).replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.')); if (isNaN(v)) return; answer(v === q.ans, fmtSigned(q.ans)); });
      } else {
        st.querySelectorAll('.ag-opt').forEach(function (b) {
          b.addEventListener('click', function () {
            var good = q.kind === 'szam' ? +b.dataset.v === q.ans : itKey(q.opts[+b.dataset.j]) === itKey(q.ans);
            st.querySelectorAll('.ag-opt').forEach(function (x) {
              x.disabled = true;
              var g2 = q.kind === 'szam' ? +x.dataset.v === q.ans : itKey(q.opts[+x.dataset.j]) === itKey(q.ans);
              if (g2) x.classList.add('ok'); else if (x === b) x.classList.add('bad');
            });
            answer(good, q.kind === 'szam' ? fmtSigned(q.ans) : itName(q.ans));
          });
        });
      }
    }
    function answer(good, ansTxt) {
      var q = Q[G.i], sec = (Date.now() - G.qt) / 1000;
      if (good) { G.ok++; G.score += BASE * (sec < 10 ? 1.5 : sec < 20 ? 1.2 : 1); }
      var f = st.querySelector('#ag-fb'), form = st.querySelector('#ag-form');
      if (form) form.querySelectorAll('input,button').forEach(function (x) { x.disabled = true; });
      f.className = 'ag-fb ' + (good ? 'ok' : 'bad');
      f.innerHTML = (good ? '✅ ' + (o.szint === 'kicsi' ? S.t('Ügyes vagy!') : S.t('Helyes!')) : S.t('❌ A helyes válasz: <b>') + esc(ansTxt) + '</b>') + '<p>' + esc(q.rule) + '</p>' +
        (uni() && q.f ? S.t('<p class="muted">Képlet: <code>') + esc(q.f) + '</code></p>' : '') +
        '<button type="button" class="btn primary" id="ag-next">' + (G.i + 1 < N ? S.t('Következő ➜') : S.t('Eredmény')) + '</button>';
      if (o.szint === 'kicsi') speak(good ? S.t('Ügyes vagy!') : S.t('Majdnem! Nézd meg a helyes választ.'));
      var nx = st.querySelector('#ag-next'); nx.focus();
      nx.addEventListener('click', function () { G.i++; if (G.i < N) show(); else end(); });
    }
    function end() {
      var ms = Date.now() - G.t0;
      var res = finish({ game: 'minta', sub: o.szint, cim: S.t('Mintázatfelismerés (') + SZNEV[o.szint] + ')', pont: pts(G.score), correct: G.ok, total: N, ms: ms, daily: o.daily });
      st.innerHTML = resultCard(res, '<p>' + G.ok + ' / ' + N + S.t(' helyes válasz · ') + fmtT(ms) + '</p>' + againBtns('ag-again'));
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameMinta(main, o); });
    }
    show();
    return true;
  }
  function fmtSigned(x) { return x < 0 ? '−' + Math.abs(x) : String(x); }

  /* =====================================================================
   *  3. MEMÓRIA – párkereső kártyák és számsor-memória
   * ===================================================================== */
  var ELEM = [[S.t('Hidrogén'), 'H'], [S.t('Hélium'), 'He'], [S.t('Lítium'), 'Li'], [S.t('Szén'), 'C'], [S.t('Nitrogén'), 'N'], [S.t('Oxigén'), 'O'], [S.t('Fluor'), 'F'], ['Neon', 'Ne'], [S.t('Nátrium'), 'Na'], [S.t('Magnézium'), 'Mg'],
    [S.t('Alumínium'), 'Al'], [S.t('Szilícium'), 'Si'], [S.t('Foszfor'), 'P'], [S.t('Kén'), 'S'], [S.t('Klór'), 'Cl'], [S.t('Kálium'), 'K'], [S.t('Kalcium'), 'Ca'], ['Vas', 'Fe'], [S.t('Réz'), 'Cu'], [S.t('Cink'), 'Zn'],
    [S.t('Ezüst'), 'Ag'], [S.t('Arany'), 'Au'], [S.t('Higany'), 'Hg'], [S.t('Ólom'), 'Pb'], [S.t('Ón'), 'Sn'], [S.t('Jód'), 'I'], [S.t('Urán'), 'U']];
  var CAP = [['Ausztria', S.t('Bécs')], [S.t('Németország'), 'Berlin'], [S.t('Franciaország'), S.t('Párizs')], [S.t('Olaszország'), S.t('Róma')], [S.t('Spanyolország'), 'Madrid'], [S.t('Lengyelország'), S.t('Varsó')],
    [S.t('Csehország'), S.t('Prága')], [S.t('Szlovákia'), 'Pozsony'], [S.t('Románia'), 'Bukarest'], [S.t('Horvátország'), S.t('Zágráb')], ['Szerbia', S.t('Belgrád')], [S.t('Szlovénia'), 'Ljubljana'],
    [S.t('Görögország'), S.t('Athén')], [S.t('Portugália'), 'Lisszabon'], [S.t('Svédország'), 'Stockholm'], [S.t('Norvégia'), 'Oslo'], [S.t('Finnország'), 'Helsinki'], [S.t('Dánia'), S.t('Koppenhága')],
    [S.t('Írország'), 'Dublin'], [S.t('Egyesült Királyság'), 'London'], ['Belgium', S.t('Brüsszel')], [S.t('Japán'), S.t('Tokió')], [S.t('Kína'), 'Peking'], ['Egyiptom', S.t('Kairó')], [S.t('Kanada'), 'Ottawa'],
    [S.t('Ausztrália'), 'Canberra'], [S.t('Argentína'), 'Buenos Aires'], [S.t('Törökország'), 'Ankara'], [S.t('Oroszország'), 'Moszkva'], [S.t('Bulgária'), S.t('Szófia')], [S.t('Izland'), S.t('Reykjavík')], [S.t('Lettország'), 'Riga']];
  var ANGOL = [['kutya', 'dog'], ['macska', 'cat'], ['ház', 'house'], ['alma', 'apple'], ['könyv', 'book'], ['víz', 'water'], ['nap', 'sun'], ['hold', 'moon'], ['fa', 'tree'], ['autó', 'car'],
    ['iskola', 'school'], ['barát', 'friend'], ['kenyér', 'bread'], ['virág', 'flower'], ['madár', 'bird'], ['ló', 'horse'], ['hal', 'fish'], ['tej', 'milk'], ['ablak', 'window'], ['ajtó', 'door']];
  var ALLAT = ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐵', '🦁', '🐯', '🐮', '🐷', '🐔', '🐧', '🦉'];
  var TEMAK = [
    ['allatok', S.t('🐾 Állatképek'), function (R, k) { return shuffle(ALLAT.slice(), R).slice(0, k).map(function (e) { return [e, e]; }); }],
    ['pottyok', S.t('🔢 Számok és pöttyök'), function (R, k) { return shuffle(range(10), R).slice(0, k).map(function (x) { var n = x + 1, d = ''; for (var i = 0; i < n; i++) d += '●'; return [String(n), d]; }); }],
    ['elemek', S.t('⚗️ Elemek és vegyjelek'), function (R, k) { return shuffle(ELEM.slice(), R).slice(0, k); }],
    ['fovarosok', S.t('🌍 Országok és fővárosok'), function (R, k) { return shuffle(CAP.slice(), R).slice(0, k); }],
    ['angol', S.t('🇬🇧 Magyar–angol szavak'), function (R, k) { return shuffle(ANGOL.slice(), R).slice(0, k); }],
    ['szorzas', S.t('✖️ Szorzótábla'), function (R, k) {
      var out = [], used = {}, tries = 0;
      while (out.length < k && tries++ < 500) { var a = R.int(2, 9), b = R.int(2, 9), p = a * b; if (used[p]) continue; used[p] = 1; out.push([a + ' × ' + b, String(p)]); }
      return out;
    }]
  ];
  function gameMemoria(main, o) {
    var mod = o.p.mod === 'szamsor' ? 'szamsor' : 'par';
    var tema = o.p.tema || o.tema || (o.szint === 'kicsi' ? 'allatok' : uni() ? 'elemek' : 'fovarosok');
    if (!TEMAK.some(function (t) { return t[0] === tema; })) tema = 'allatok';
    var ctl = o.daily ? '' : S.t('<div class="row ag-ctl"><span class="muted">Játék:</span>') + [['par', S.t('🃏 Párkereső')], ['szamsor', S.t('🔢 Számsor-memória')]].map(function (m) {
      return '<a class="chip' + (m[0] === mod ? ' on' : '') + '" href="#/agytorna/memoria' + qs({ szint: o.szint, mod: m[0], tema: m[0] === 'par' ? tema : null }) + '">' + m[1] + '</a>';
    }).join('') + '</div>' + (mod === 'par' ? S.t('<div class="row ag-ctl"><span class="muted">Téma:</span>') + TEMAK.map(function (t) {
      return '<a class="chip' + (t[0] === tema ? ' on' : '') + '" href="#/agytorna/memoria' + qs({ szint: o.szint, mod: 'par', tema: t[0] }) + '">' + t[1] + '</a>';
    }).join('') + '</div>' : '');
    var st = frame(main, 'memoria', o, ctl);
    return mod === 'szamsor' ? szamsor(main, st, o) : parok(main, st, o, tema);
  }
  function parok(main, st, o, tema) {
    var R = rng(o.seed), K = { kicsi: 6, konnyu: 8, kozepes: 10, nehez: 12 }[o.szint], T = TEMAK.filter(function (t) { return t[0] === tema; })[0];
    var pairs = T[2](R, K), cards = [];
    K = pairs.length;
    pairs.forEach(function (p, i) { cards.push({ id: i, txt: p[0], side: 0 }); cards.push({ id: i, txt: p[1], side: 1 }); });
    shuffle(cards, R);
    var G = { open: [], found: 0, moves: 0, lock: false, t0: 0 }, same = pairs[0][0] === pairs[0][1];
    st.innerHTML = '<div class="ag-prog"><span>🃏 ' + esc(T[1]) + S.t('</span><span>Lépések: <b id="ag-mv">0</b> · Párok: <b id="ag-pf">0</b>/') + K + '</span></div>' +
      '<p class="muted ag-help">' + (same ? S.t('Fordíts fel két kártyát: ha egyformák, ott maradnak.') : S.t('Fordíts fel két kártyát: ha összetartoznak (pl. ') + esc(pairs[0][0]) + ' – ' + esc(pairs[0][1]) + S.t('), ott maradnak.')) + '</p>' +
      '<div class="ag-mem ag-mem' + K + '">' + cards.map(function (c, i) {
        return '<button type="button" class="ag-card2' + (c.txt.length > 9 ? ' long' : '') + (same ? ' emoji' : '') + '" data-i="' + i + S.t('" aria-label="Kártya ') + (i + 1) + '"><span class="ag-back">?</span><span class="ag-face">' + esc(c.txt) + '</span></button>';
      }).join('') + '</div><div id="ag-res"></div>';
    var els = st.querySelectorAll('.ag-card2');
    st.querySelector('.ag-mem').addEventListener('click', function (e) {
      var b = e.target.closest('.ag-card2'); if (!b || G.lock) return;
      var i = +b.dataset.i; if (b.classList.contains('up') || b.classList.contains('done')) return;
      if (!G.t0) G.t0 = Date.now();
      b.classList.add('up'); b.setAttribute('aria-label', cards[i].txt); G.open.push(i);
      if (G.open.length < 2) return;
      G.moves++; st.querySelector('#ag-mv').textContent = G.moves;
      var a = cards[G.open[0]], c = cards[G.open[1]];
      if (a.id === c.id) {
        G.open.forEach(function (k) { els[k].classList.add('done'); }); G.open = []; G.found++;
        st.querySelector('#ag-pf').textContent = G.found;
        if (G.found === K) end();
      } else {
        G.lock = true;
        setTimeout(function () { G.open.forEach(function (k) { els[k].classList.remove('up'); els[k].setAttribute('aria-label', S.t('Kártya ') + (k + 1)); }); G.open = []; G.lock = false; }, 950);
      }
    });
    function end() {
      var ms = Date.now() - G.t0, raw = K * 100 * (0.4 + Math.min(1.2, 1.5 * K / G.moves));
      var res = finish({ game: 'memoria', sub: tema + '-' + o.szint, cim: S.t('Memória: ') + T[1].replace(/^\S+\s/, '') + ' (' + SZNEV[o.szint] + ')', pont: pts(raw), correct: K, total: G.moves, ms: ms, daily: o.daily });
      st.querySelector('#ag-res').innerHTML = resultCard(res, '<p>🎉 Mind a ' + K + S.t(' pár megvan! ') + G.moves + S.t(' lépés · ') + fmtT(ms) + '</p>' + againBtns('ag-again'));
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameMemoria(main, o); });
      if (o.szint === 'kicsi') speak(S.t('Hurrá! Megtaláltad az összes párt!'));
    }
    return true;
  }
  function szamsor(main, st, o) {
    var R = rng(o.seed), back = o.szint === 'nehez', lives0 = o.szint === 'kicsi' ? 3 : 2, len0 = o.szint === 'kicsi' ? 2 : 3, pace = o.szint === 'kicsi' ? 1300 : o.szint === 'konnyu' ? 1100 : 900;
    var G = { len: len0, lives: lives0, best: 0, score: 0, rounds: 0, ok: 0, t0: Date.now(), voice: false };
    st.innerHTML = S.t('<div class="card pad ag-card"><div class="ag-prog"><span>Hossz: <b id="ag-len">') + G.len + S.t('</b></span><span>Életek: <b id="ag-liv"></b></span></div>') +
      '<p class="ag-q">' + (back ? S.t('Jegyezd meg a számokat, és <b>visszafelé</b> írd be őket!') : S.t('Jegyezd meg a számokat, aztán írd be őket ugyanebben a sorrendben!')) + '</p>' +
      '<div class="ag-flash" id="ag-flash" aria-live="polite">👀</div><div id="ag-inwrap"></div>' +
      S.t('<p class="row"><button type="button" class="btn primary" id="ag-go">▶ Indítás</button>') + (('speechSynthesis' in window) ? S.t('<label class="ag-chk"><input type="checkbox" id="ag-voice"> 🔊 Hangosan is mondja</label>') : '') + '</p></div><div id="ag-res"></div>' +
      (uni() ? S.t('<details class="card pad ag-uni"><summary>🎓 Háttér</summary><p>Ez a „számterjedelem” (digit span) feladat a rövid távú, illetve munkamemória klasszikus mérőeszköze. Miller (1956) nevezetes cikke szerint a közvetlen emlékezet terjedelme nagyjából 7 ± 2 elem; újabb elemzések (Cowan, 2001) szerint a valódi kapacitás inkább kb. 4 egység, a nagyobb terjedelem csoportosításból (chunking) adódik. A visszafelé ismétlés a munkamemória manipulációs részét is terheli.</p></details>') : '');
    var flash = st.querySelector('#ag-flash'), go = st.querySelector('#ag-go'), wrap = st.querySelector('#ag-inwrap');
    var vb = st.querySelector('#ag-voice'); if (vb) vb.addEventListener('change', function () { G.voice = this.checked; });
    function hearts() { var h = ''; for (var i = 0; i < lives0; i++) h += i < G.lives ? '❤️' : '🤍'; st.querySelector('#ag-liv').textContent = h; }
    hearts();
    function round() {
      go.hidden = true; wrap.innerHTML = '';
      var digits = []; for (var i = 0; i < G.len; i++) { var d; do { d = R.int(0, 9); } while (i && d === digits[i - 1]); digits.push(d); }
      var k = 0;
      flash.textContent = '…';
      function step() {
        if (!alive(flash)) return;
        if (k >= digits.length) { flash.textContent = '✍️'; ask(digits); return; }
        flash.textContent = digits[k]; flash.classList.add('on');
        if (G.voice) speak(String(digits[k]));
        setTimeout(function () { flash.classList.remove('on'); flash.textContent = ''; k++; setTimeout(step, 220); }, pace);
      }
      setTimeout(step, 600);
    }
    function ask(digits) {
      wrap.innerHTML = S.t('<form class="row ag-ans" id="ag-form"><input type="text" inputmode="numeric" autocomplete="off" id="ag-in" maxlength="20" aria-label="A számok"><button class="btn primary">Kész</button></form>') +
        (o.szint === 'kicsi' ? '<div class="ag-pad ag-pad10">' + range(10).map(function (d) { return '<button type="button" class="btn ag-num" data-d="' + ((d + 1) % 10) + '">' + ((d + 1) % 10) + '</button>'; }).join('') + '<button type="button" class="btn ag-num" data-d="x">⌫</button></div>' : '');
      var inp = wrap.querySelector('#ag-in'); inp.focus();
      var pad = wrap.querySelector('.ag-pad');
      if (pad) pad.addEventListener('click', function (e) { var b = e.target.closest('.ag-num'); if (!b) return; inp.value = b.dataset.d === 'x' ? inp.value.slice(0, -1) : inp.value + b.dataset.d; });
      wrap.querySelector('#ag-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var want = (back ? digits.slice().reverse() : digits).join(''), got = inp.value.replace(/\D/g, '');
        G.rounds++;
        if (got === want) { G.ok++; G.best = Math.max(G.best, G.len); G.score += G.len * G.len * 10; flash.textContent = '✅'; G.len++; }
        else { G.lives--; flash.innerHTML = '❌ <small>' + want.split('').join(' ') + '</small>'; }
        st.querySelector('#ag-len').textContent = G.len; hearts(); wrap.innerHTML = '';
        if (G.lives <= 0 || G.len > 14) end(); else { go.hidden = false; go.textContent = S.t('▶ Következő'); go.focus(); }
      });
    }
    function end() {
      var ms = Date.now() - G.t0;
      var res = finish({ game: 'memoria', sub: 'szamsor-' + o.szint, cim: S.t('Számsor-memória (') + SZNEV[o.szint] + ')', pont: pts(G.score), correct: G.ok, total: G.rounds, ms: ms, daily: o.daily });
      st.querySelector('#ag-res').innerHTML = resultCard(res, S.t('<p>Leghosszabb hibátlan számsor: <b>') + G.best + S.t('</b> számjegy') + (back ? S.t(' (visszafelé)') : '') + '</p>' + againBtns('ag-again'));
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; o.p.mod = 'szamsor'; gameMemoria(main, o); });
    }
    go.addEventListener('click', round);
    return true;
  }

  /* =====================================================================
   *  4. TÉRI LÁTÁS – kockaháló és forgatott alakzat
   * ===================================================================== */
  /* A kocka 11 különböző hálója (rácscellák). */
  var NETS = [
    [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [0, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [2, 2]],
    [[0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [3, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]], [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [2, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]]
  ];
  var FACES = [['#e5484d', '●', S.t('piros kör')], ['#2f7de1', '■', S.t('kék négyzet')], ['#2fa84f', '▲', S.t('zöld háromszög')], ['#e0a100', '★', S.t('sárga csillag')], ['#8e4ec6', '✚', S.t('lila kereszt')], ['#0f9f95', '◆', S.t('türkiz rombusz')]];
  var OPP = { E: 'W', W: 'E', N: 'S', S: 'N', U: 'D', D: 'U' };
  /* a háló felülnézetből látszik, a lapok kifelé néznek: a kiinduló lap a kocka teteje (+z), x = kelet, y = észak */
  var NORM = { E: [1, 0, 0], W: [-1, 0, 0], N: [0, 1, 0], S: [0, -1, 0], D: [0, 0, 1], U: [0, 0, -1] };
  function roll(s, dir) {
    var t = { D: s.D, U: s.U, N: s.N, S: s.S, E: s.E, W: s.W };
    if (dir === 'E') { t.D = s.E; t.W = s.D; t.U = s.W; t.E = s.U; }
    else if (dir === 'W') { t.D = s.W; t.E = s.D; t.U = s.E; t.W = s.U; }
    else if (dir === 'S') { t.D = s.S; t.N = s.D; t.U = s.N; t.S = s.U; }
    else { t.D = s.N; t.S = s.D; t.U = s.S; t.N = s.U; }
    return t;
  }
  /* Összehajtás: a kockát végiggörgetjük a hálón; minden cella azt a kockalapot kapja, amelyik éppen alul van. */
  function fold(cells) {
    var map = {}, slot = [], seen = {};
    cells.forEach(function (c, i) { map[c[0] + ',' + c[1]] = i; });
    function go(i, s) {
      slot[i] = s.D; seen[i] = 1;
      var c = cells[i];
      [[1, 0, 'E'], [-1, 0, 'W'], [0, 1, 'S'], [0, -1, 'N']].forEach(function (d) {
        var j = map[(c[0] + d[0]) + ',' + (c[1] + d[1])];
        if (j == null || seen[j]) return;
        go(j, roll(s, d[2]));
      });
    }
    go(0, { D: 'D', U: 'U', N: 'N', S: 'S', E: 'E', W: 'W' });
    return slot;
  }
  function det3(a, b, c) { return a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  function transformNet(cells, R) {
    var k = R.int(0, 3), m = R.f() < 0.5, out = cells.map(function (c) { var x = c[0], y = c[1]; if (m) x = -x; for (var i = 0; i < k; i++) { var t = x; x = -y; y = t; } return [x, y]; });
    var mx = Math.min.apply(null, out.map(function (c) { return c[0]; })), my = Math.min.apply(null, out.map(function (c) { return c[1]; }));
    return out.map(function (c) { return [c[0] - mx, c[1] - my]; });
  }
  /* minden csúcs (top, bal, jobb) hármasa a nézőhöz képest helyes körüljárással */
  function corners(faceOf) {
    var out = [];
    ['E', 'W'].forEach(function (x) { ['N', 'S'].forEach(function (y) { ['U', 'D'].forEach(function (z) {
      var t = [x, y, z]; if (det3(NORM[t[0]], NORM[t[1]], NORM[t[2]]) < 0) t = [x, z, y];
      out.push([faceOf[t[0]], faceOf[t[1]], faceOf[t[2]]]);
    }); }); });
    return out;
  }
  function cyc3(t) { var a = t.join(','), b = [t[1], t[2], t[0]].join(','), c = [t[2], t[0], t[1]].join(','); return [a, b, c].sort()[0]; }
  function cubeQ(szint, R, type) {
    var cells = transformNet(szint === 'kicsi' ? R.pick([NETS[4], NETS[0], NETS[5]]) : R.pick(NETS), R), slots = fold(cells), faceOf = {}, cellFace = shuffle(range(6), R);
    slots.forEach(function (s, i) { faceOf[s] = cellFace[i]; });
    var slotOfFace = {}; Object.keys(faceOf).forEach(function (s) { slotOfFace[faceOf[s]] = s; });
    if (type === 'szemben') {
      var f = R.int(0, 5), opp = faceOf[OPP[slotOfFace[f]]], others = range(6).filter(function (x) { return x !== f && x !== opp; });
      var opts = shuffle([opp].concat(shuffle(others, R).slice(0, 3)), R);
      return { kind: 'szemben', cells: cells, cellFace: cellFace, f: f, opts: opts, ans: opp, text: S.t('Ha összehajtod a kockát, melyik lap kerül a ') + FACES[f][2] + ' lappal szembe?' };
    }
    var cs = corners(faceOf), valid = cs.map(cyc3), good = cs[R.int(0, 7)], rot = R.int(0, 2);
    good = [good[rot % 3], good[(rot + 1) % 3], good[(rot + 2) % 3]];
    var list = [good], keys = [cyc3(good)], tries = 0;
    while (list.length < 4 && tries++ < 100) {
      var c = cs[R.int(0, 7)], d;
      if (szint === 'nehez' || R.f() < 0.5) d = [c[0], c[2], c[1]];      /* tükörkép: fordított körüljárás */
      else { var w = R.int(0, 2), o2 = (w + R.int(1, 2)) % 3; d = c.slice(); d[w] = faceOf[OPP[slotOfFace[c[o2]]]]; } /* két szemközti lap egymás mellett */
      var kk = cyc3(d); if (valid.indexOf(kk) >= 0 || keys.indexOf(kk) >= 0) continue;
      keys.push(kk); list.push(d);
    }
    var order = shuffle(range(list.length), R);
    return { kind: 'kocka', cells: cells, cellFace: cellFace, opts: order.map(function (i) { return list[i]; }), ansIdx: order.indexOf(0), text: S.t('Melyik kockát lehet összehajtani ebből a hálóból?') };
  }
  function netSvg(cells, cellFace) {
    var w = 1 + Math.max.apply(null, cells.map(function (c) { return c[0]; })), h = 1 + Math.max.apply(null, cells.map(function (c) { return c[1]; })), s = 40;
    return '<svg viewBox="-2 -2 ' + (w * s + 4) + ' ' + (h * s + 4) + S.t('" class="ag-net" role="img" aria-label="Kockaháló">') + cells.map(function (c, i) {
      var F = FACES[cellFace[i]];
      return '<rect x="' + c[0] * s + '" y="' + c[1] * s + '" width="' + s + '" height="' + s + '" fill="' + F[0] + '" class="ag-netc"/><text x="' + (c[0] * s + s / 2) + '" y="' + (c[1] * s + s / 2 + 7) + '" text-anchor="middle" font-size="20" fill="#fff">' + F[1] + '</text>';
    }).join('') + '</svg>';
  }
  function cubeSvg(t) {
    var cx = 50, cy = 52, s = 34, k = 0.866 * s;
    function poly(pp, f, tx, ty) { var F = FACES[f]; return '<polygon points="' + pp.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '" fill="' + F[0] + '" class="ag-cubef"/><text x="' + tx.toFixed(1) + '" y="' + (ty + 6).toFixed(1) + '" text-anchor="middle" font-size="17" fill="#fff">' + F[1] + '</text>'; }
    var top = [[cx, cy - s], [cx + k, cy - s / 2], [cx, cy], [cx - k, cy - s / 2]], left = [[cx - k, cy - s / 2], [cx, cy], [cx, cy + s], [cx - k, cy + s / 2]], right = [[cx, cy], [cx + k, cy - s / 2], [cx + k, cy + s / 2], [cx, cy + s]];
    return '<svg viewBox="0 0 100 100" class="ag-cube" aria-hidden="true">' + poly(top, t[0], cx, cy - s / 2) + poly(left, t[1], cx - k / 2, cy + s / 4) + poly(right, t[2], cx + k / 2, cy + s / 4) + '</svg>';
  }
  /* poliominók */
  function pnorm(cs) {
    var mx = Math.min.apply(null, cs.map(function (c) { return c[0]; })), my = Math.min.apply(null, cs.map(function (c) { return c[1]; }));
    return cs.map(function (c) { return [c[0] - mx, c[1] - my]; }).sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
  }
  function pkey(cs) { return pnorm(cs).map(function (c) { return c[0] + ',' + c[1]; }).join(';'); }
  function prot(cs) { return cs.map(function (c) { return [-c[1], c[0]]; }); }
  function pmir(cs) { return cs.map(function (c) { return [-c[0], c[1]]; }); }
  function prots(cs) { var r = [pnorm(cs)]; for (var i = 0; i < 3; i++) r.push(pnorm(prot(r[i]))); return r; }
  function pfree(cs) { return prots(cs).concat(prots(pmir(cs))).map(pkey).sort()[0]; }
  function pchiral(cs) { var ks = prots(cs).map(pkey); return ks.indexOf(pkey(pmir(cs))) < 0; }
  function pgrow(k, R) {
    var cs = [[0, 0]], has = { '0,0': 1 };
    while (cs.length < k) { var c = R.pick(cs), d = R.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = c[0] + d[0], y = c[1] + d[1]; if (has[x + ',' + y]) continue; has[x + ',' + y] = 1; cs.push([x, y]); }
    return pnorm(cs);
  }
  function polySvg(cs, cls) {
    var w = 1 + Math.max.apply(null, cs.map(function (c) { return c[0]; })), h = 1 + Math.max.apply(null, cs.map(function (c) { return c[1]; })), s = Math.min(18, 84 / Math.max(w, h)), ox = (100 - w * s) / 2, oy = (100 - h * s) / 2;
    return '<svg viewBox="0 0 100 100" class="ag-poly ' + (cls || '') + '" aria-hidden="true">' + cs.map(function (c) { return '<rect x="' + (ox + c[0] * s).toFixed(1) + '" y="' + (oy + c[1] * s).toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" rx="2"/>'; }).join('') + '</svg>';
  }
  function rotQ(szint, R) {
    var k = { kicsi: 4, konnyu: 5, kozepes: 6, nehez: 7 }[szint], base, tries = 0;
    do { base = pgrow(k, R); tries++; } while (tries < 200 && (szint !== 'kicsi' ? !pchiral(base) : (pkey(base) === pkey(prot(base)))));
    var rs = prots(base), ok0 = pkey(base), rIdx = shuffle([1, 2, 3], R).filter(function (r) { return pkey(rs[r]) !== ok0; })[0] || 1;
    var good = rs[rIdx], list = [good], keys = [pkey(good)], fk = pfree(base), mr = prots(pmir(base));
    var nMir = szint === 'kicsi' ? 0 : szint === 'konnyu' ? 2 : 3;
    shuffle([0, 1, 2, 3], R).forEach(function (r) { if (list.length > nMir) return; var kk = pkey(mr[r]); if (keys.indexOf(kk) < 0) { keys.push(kk); list.push(mr[r]); } });
    tries = 0;
    while (list.length < 4 && tries++ < 300) { var o = pgrow(k, R); if (pfree(o) === fk) continue; var oo = prots(o)[R.int(0, 3)], kk2 = pkey(oo); if (keys.indexOf(kk2) >= 0) continue; keys.push(kk2); list.push(oo); }
    var order = shuffle(range(list.length), R);
    return { kind: 'forgat', base: base, opts: order.map(function (i) { return list[i]; }), ansIdx: order.indexOf(0),
      text: szint === 'kicsi' ? S.t('Melyik ugyanez az alakzat, csak elfordítva?') : S.t('Melyik ábra a bal oldali alakzat elforgatottja? (A tükörkép nem ér – a lapot nem fordíthatod meg.)') };
  }
  function gameTer(main, o) {
    var mod = o.p.mod || 'vegyes';
    var ctl = o.daily ? '' : S.t('<div class="row ag-ctl"><span class="muted">Feladatok:</span>') + [['vegyes', S.t('Vegyes')], ['halo', S.t('🧊 Kockaháló')], ['forgat', S.t('🔄 Forgatás')]].map(function (m) {
      return '<a class="chip' + (m[0] === mod ? ' on' : '') + '" href="#/agytorna/ter' + qs({ szint: o.szint, mod: m[0] }) + '">' + m[1] + '</a>';
    }).join('') + '</div>';
    var st = frame(main, 'ter', o, ctl), R = rng(o.seed), N = 6;
    var Q = range(N).map(function (i) {
      var k = mod === 'vegyes' ? (i % 2 ? 'forgat' : 'halo') : mod;
      if (k === 'forgat') return rotQ(o.szint, R);
      var type = (o.szint === 'kicsi' || o.szint === 'konnyu') ? 'szemben' : o.szint === 'kozepes' ? (i % 4 === 0 ? 'szemben' : 'kocka') : 'kocka';
      return cubeQ(o.szint, R, type);
    });
    var BASE = { kicsi: 100, konnyu: 200, kozepes: 300, nehez: 400 }[o.szint], G = { i: 0, ok: 0, score: 0, t0: Date.now(), qt: 0 };
    function show() {
      var q = Q[G.i], left, opts;
      if (q.kind === 'forgat') { left = polySvg(q.base, 'base'); opts = q.opts.map(function (x, j) { return '<button type="button" class="btn ag-opt ag-topt" data-j="' + j + '" aria-label="' + (j + 1) + S.t('. ábra">') + polySvg(x) + '</button>'; }); }
      else if (q.kind === 'szemben') { left = netSvg(q.cells, q.cellFace); opts = q.opts.map(function (f, j) { return '<button type="button" class="btn ag-opt ag-topt" data-j="' + j + '" aria-label="' + FACES[f][2] + '"><span class="ag-face1" style="background:' + FACES[f][0] + '">' + FACES[f][1] + '</span><small>' + FACES[f][2] + '</small></button>'; }); }
      else { left = netSvg(q.cells, q.cellFace); opts = q.opts.map(function (t, j) { return '<button type="button" class="btn ag-opt ag-topt" data-j="' + j + '" aria-label="' + (j + 1) + S.t('. kocka">') + cubeSvg(t) + '</button>'; }); }
      st.innerHTML = '<div class="card pad ag-card"><div class="ag-prog"><span>' + (G.i + 1) + S.t('. feladat / ') + N + '</span><span>✅ ' + G.ok + '</span></div>' +
        '<p class="ag-q">' + esc(q.text) + ' ' + ttsBtn('ag-say') + '</p>' + (q.kind === 'kocka' ? S.t('<p class="muted ag-help">A jelek elfordulása nem számít – csak az, hogy melyik lap melyik mellett van.</p>') : '') +
        '<div class="ag-terq"><div class="ag-terl">' + left + '</div><div class="ag-opts ag-opts4">' + opts.join('') + '</div></div><div id="ag-fb" class="ag-fb" aria-live="polite"></div></div>';
      G.qt = Date.now();
      var say = st.querySelector('#ag-say'); if (say) say.addEventListener('click', function () { speak(q.text); });
      st.querySelectorAll('.ag-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          var j = +b.dataset.j, ans = q.kind === 'szemben' ? q.opts.indexOf(q.ans) : q.ansIdx, good = j === ans;
          st.querySelectorAll('.ag-opt').forEach(function (x) { x.disabled = true; if (+x.dataset.j === ans) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
          var sec = (Date.now() - G.qt) / 1000;
          if (good) { G.ok++; G.score += BASE * (sec < 10 ? 1.5 : sec < 25 ? 1.2 : 1); }
          var why = q.kind === 'forgat' ? S.t('A helyes ábra a bal oldali alakzat elforgatva. A többi ') + (o.szint === 'kicsi' ? S.t('egy másik alakzat.') : S.t('tükörkép (vagy más alakzat): azt csak a lap megfordításával kapnád meg.'))
            : q.kind === 'szemben' ? S.t('Tipp: ha a hálóban két lap egy egyenes sorban van, és pontosan egy lap van közöttük, akkor összehajtva szemben lesznek. A ') + FACES[q.f][2] + S.t(' lappal szemben a ') + FACES[q.ans][2] + S.t(' lesz.')
            : S.t('A hibás kockákon vagy két szemközti lap kerülne egymás mellé, vagy a lapok körüljárása fordított (az a kocka tükörképe lenne).');
          var f = st.querySelector('#ag-fb'); f.className = 'ag-fb ' + (good ? 'ok' : 'bad');
          f.innerHTML = (good ? '✅ ' + (o.szint === 'kicsi' ? S.t('Ügyes vagy!') : S.t('Helyes!')) : S.t('❌ Nem ez a jó.')) + '<p>' + esc(why) + '</p><button type="button" class="btn primary" id="ag-next">' + (G.i + 1 < N ? S.t('Következő ➜') : S.t('Eredmény')) + '</button>';
          if (o.szint === 'kicsi') speak(good ? S.t('Ügyes vagy!') : S.t('Majdnem! Nézd meg a zöld választ.'));
          var nx = st.querySelector('#ag-next'); nx.focus();
          nx.addEventListener('click', function () { G.i++; if (G.i < N) show(); else end(); });
        });
      });
    }
    function end() {
      var ms = Date.now() - G.t0;
      var res = finish({ game: 'ter', sub: o.szint, cim: S.t('Téri látás (') + SZNEV[o.szint] + ')', pont: pts(G.score), correct: G.ok, total: N, ms: ms, daily: o.daily });
      st.innerHTML = resultCard(res, '<p>' + G.ok + ' / ' + N + S.t(' helyes válasz · ') + fmtT(ms) + '</p>' + againBtns('ag-again')) +
        (uni() ? S.t('<details class="card pad ag-uni"><summary>🎓 Háttér</summary><p>A kockának 11 különböző (forgatással és tükrözéssel egymásba nem vihető) hálója van. A program a hálót „gurítással” hajtja össze: a kockát a cellákon végiggörgetve minden cella azt a lapot kapja, amelyik éppen alul van. Egy csúcsban találkozó három lap körüljárási iránya (a normálvektorok determinánsának előjele) dönti el, hogy egy nézet a kockát vagy a tükörképét mutatja. A síkbeli alakzatoknál a tükrözés irányítást vált, ezért forgatással nem állítható elő – ezt használják a mentális forgatási tesztek (Shepard és Metzler, 1971).</p></details>') : '');
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameTer(main, o); });
    }
    show();
    return true;
  }

  /* =====================================================================
   *  5. LOGIKAI FELADVÁNY – ki melyik házban lakik?
   * ===================================================================== */
  var ATTR = {
    nev: { cim: S.t('Név'), ic: '👤', vals: ['Anna', 'Bence', 'Csilla', 'Dani', 'Emma'], em: ['👩', '👦', '👧', '🧑', '👱‍♀️'] },
    szin: { cim: S.t('A ház színe'), ic: '🎨', vals: ['piros', S.t('kék'), S.t('zöld'), S.t('sárga'), S.t('fehér')], em: ['🟥', '🟦', '🟩', '🟨', '⬜'], hex: ['#e5484d', '#2f7de1', '#2fa84f', '#f1c40f', '#f4f4f4'] },
    allat: { cim: S.t('Háziállat'), ic: '🐾', vals: ['kutya', 'macska', 'hal', S.t('papagáj'), S.t('nyúl')], em: ['🐶', '🐱', '🐟', '🦜', '🐰'], adj: [S.t('kutyás'), S.t('macskás'), 'halas', S.t('papagájos'), 'nyulas'], acc: [S.t('kutyát'), S.t('macskát'), 'halat', S.t('papagájt'), 'nyulat'] },
    sport: { cim: 'Sport', ic: '🏅', vals: ['foci', S.t('úszás'), 'tenisz', S.t('kosárlabda'), S.t('futás')], em: ['⚽', '🏊', '🎾', '🏀', '🏃'], subj: [S.t('a focizó'), S.t('az úszó'), S.t('a teniszező'), S.t('a kosarazó'), S.t('a futó')], pred: ['focizik', S.t('úszik'), 'teniszezik', 'kosarazik', 'fut'] }
  };
  var LOGSET = { kicsi: { N: 3, A: ['szin', 'allat'] }, konnyu: { N: 3, A: ['nev', 'szin', 'allat'] }, kozepes: { N: 4, A: ['nev', 'szin', 'allat'] }, nehez: { N: 5, A: ['nev', 'szin', 'allat', 'sport'] } };
  var LOGW = { kicsi: { pos: 3, same: 3, npos: 1 }, konnyu: { pos: 2, same: 3, npos: 1, next: 1, left: 1 }, kozepes: { pos: 1, same: 3, npos: 1, nsame: 1, next: 2, left: 2 }, nehez: { pos: 1, same: 3, npos: 1, nsame: 1, next: 2, left: 2, lany: 1 } };
  function perms(n) { if (n === 1) return [[0]]; var out = []; perms(n - 1).forEach(function (p) { for (var i = 0; i <= p.length; i++) { var q = p.slice(); q.splice(i, 0, n - 1); out.push(q); } }); return out; }
  function holds(c, W) {
    var h1 = W[c.a][c.v], h2 = c.b != null ? W[c.b][c.w] : -1;
    switch (c.t) {
      case 'pos': return h1 === c.h;
      case 'npos': return h1 !== c.h;
      case 'same': return h1 === h2;
      case 'nsame': return h1 !== h2;
      case 'left': return h1 === h2 - 1;
      case 'next': return Math.abs(h1 - h2) === 1;
      case 'lany': return h1 < h2;
    }
    return false;
  }
  /* Megoldásszámláló (legfeljebb limit-ig): attribútumonként permutációt választ, és a már eldönthető feltételeket azonnal ellenőrzi. */
  function logCount(N, A, clues, limit) {
    var P = perms(N), W = [], by = [], cnt = 0, a;
    for (a = 0; a < A; a++) by.push([]);
    clues.forEach(function (c) { by[Math.max(c.a, c.b != null ? c.b : 0)].push(c); });
    function rec(a) {
      if (a === A) { cnt++; return cnt >= limit; }
      for (var i = 0; i < P.length; i++) {
        var p = P[i], w = []; for (var h = 0; h < N; h++) w[p[h]] = h;
        W[a] = w;
        var ok = true; for (var j = 0; j < by[a].length; j++) if (!holds(by[a][j], W)) { ok = false; break; }
        if (ok && rec(a + 1)) return true;
      }
      return false;
    }
    rec(0);
    return cnt;
  }
  function logMake(szint, seed) {
    var R = rng(seed), set = LOGSET[szint], N = set.N, A = set.A.length, vals = [], sol = [], W = [], a, h;
    for (a = 0; a < A; a++) {
      vals.push(shuffle(range(5), R).slice(0, N));            /* melyik értékek szerepelnek */
      var p = shuffle(range(N), R); sol.push(p);                /* sol[a][ház] = helyi érték */
      var w = []; for (h = 0; h < N; h++) w[p[h]] = h; W.push(w);
    }
    var wts = LOGW[szint], bag = []; Object.keys(wts).forEach(function (t) { for (var i = 0; i < wts[t]; i++) bag.push(t); });
    function rand() {
      var t = R.pick(bag), a1 = R.int(0, A - 1), h1 = R.int(0, N - 1), v = sol[a1][h1], b, h2;
      if (t === 'pos') return { t: t, a: a1, v: v, h: h1 };
      if (t === 'npos') { h2 = (h1 + R.int(1, N - 1)) % N; return { t: t, a: a1, v: v, h: h2 }; }
      b = (a1 + R.int(1, A - 1)) % A;
      if (t === 'same') return { t: t, a: a1, v: v, b: b, w: sol[b][h1] };
      if (t === 'nsame') { h2 = (h1 + R.int(1, N - 1)) % N; return { t: t, a: a1, v: v, b: b, w: sol[b][h2] }; }
      b = R.int(0, A - 1);
      if (t === 'left') { if (h1 === N - 1) h1 = R.int(0, N - 2); return { t: t, a: a1, v: sol[a1][h1], b: b, w: sol[b][h1 + 1] }; }
      if (t === 'next') { h2 = h1 === 0 ? 1 : h1 === N - 1 ? N - 2 : h1 + (R.f() < 0.5 ? -1 : 1); return { t: t, a: a1, v: v, b: b, w: sol[b][h2] }; }
      /* lany: valahol balrább (legalább kettővel, hogy ne a „közvetlenül” esete legyen mindig) */
      if (h1 === N - 1) h1 = R.int(0, N - 2); h2 = R.int(h1 + 1, N - 1);
      return { t: t, a: a1, v: sol[a1][h1], b: b, w: sol[b][h2] };
    }
    function ck(c) { return [c.t, c.a, c.v, c.b, c.w, c.h].join('|'); }
    var clues = [], keys = {}, guard = 0;
    while (guard++ < 400) {
      var c = rand(); if (c.b === c.a && c.w === c.v) continue;
      if (keys[ck(c)]) continue;
      keys[ck(c)] = 1; clues.push(c);
      if (logCount(N, A, clues, 2) === 1) break;
    }
    /* felesleges feltételek elhagyása */
    var order = shuffle(clues.slice(), R);
    order.forEach(function (c) {
      var rest = clues.filter(function (x) { return x !== c; });
      if (logCount(N, A, rest, 2) === 1) clues = rest;
    });
    return { N: N, attrs: set.A, vals: vals, sol: sol, clues: shuffle(clues, R), seed: seed };
  }
  function attrPhrase(P, a, v) { /* alanyként */
    var id = P.attrs[a], AT = ATTR[id], k = P.vals[a][v];
    if (id === 'nev') return AT.vals[k];
    if (id === 'szin') return 'a ' + AT.vals[k] + S.t(' ház lakója');
    if (id === 'allat') return 'a ' + AT.adj[k] + S.t(' lakó');
    return AT.subj[k];
  }
  function attrPred(P, a, v, neg) {
    var id = P.attrs[a], AT = ATTR[id], k = P.vals[a][v];
    if (id === 'szin') return (neg ? S.t('nem ') : '') + 'a ' + AT.vals[k] + S.t(' házban lakik');
    if (id === 'allat') return neg ? S.t('nem tart ') + AT.acc[k] : AT.acc[k] + S.t(' tart');
    return (neg ? S.t('nem ') : '') + AT.pred[k];
  }
  function clueText(P, c) {
    var id = P.attrs[c.a], s;
    if (c.t === 'pos' || c.t === 'npos') {
      if (id === 'szin') return cap(art(c.h + 1)) + ' ' + (c.h + 1) + S.t('. ház ') + (c.t === 'npos' ? S.t('nem ') : '') + ATTR.szin.vals[P.vals[c.a][c.v]] + '.';
      return cap(attrPhrase(P, c.a, c.v)) + ' ' + (c.t === 'npos' ? S.t('nem ') : '') + art(c.h + 1) + ' ' + (c.h + 1) + S.t('. házban lakik.');
    }
    if (c.t === 'same' || c.t === 'nsame') {
      var a = c.a, v = c.v, b = c.b, w = c.w;
      /* alany: a név, ha van; állítmány: a másik tulajdonság (a ház színe inkább állítmány) */
      if (P.attrs[b] === 'nev' || (P.attrs[a] === 'szin' && P.attrs[b] !== 'nev')) { var t1 = a, t2 = v; a = b; v = w; b = t1; w = t2; }
      return cap(attrPhrase(P, a, v)) + ' ' + attrPred(P, b, w, c.t === 'nsame') + '.';
    }
    var X = cap(attrPhrase(P, c.a, c.v)), Y = attrPhrase(P, c.b, c.w);
    if (c.t === 'left') return X + S.t(' eggyel balrább lakik, mint ') + Y + '.';
    if (c.t === 'next') return X + S.t(' és ') + Y + S.t(' szomszédok.');
    s = X + S.t(' valahol balrább lakik, mint ') + Y + '.';
    return s;
  }
  var LOG_BASE = { kicsi: 300, konnyu: 600, kozepes: 1200, nehez: 2500 }, LOG_PAR = { kicsi: 120, konnyu: 240, kozepes: 480, nehez: 900 };
  function gameLogika(main, o) {
    var st = frame(main, 'logika', o, ''), P = logMake(o.szint, o.seed), N = P.N, A = P.attrs.length;
    var G = { pick: P.attrs.map(function () { return zeros(N).map(function () { return -1; }); }), checks: 0, wrong: 0, t0: Date.now(), done: false };
    var texts = P.clues.map(function (c) { return clueText(P, c); });
    var rules = S.t('Balról jobbra ') + N + S.t(' ház áll, 1-től ') + N + S.t('-ig számozva. Minden házban egy ember lakik, és minden tulajdonság pontosan egyszer fordul elő.') +
      (P.clues.some(function (c) { return c.t === 'left'; }) ? S.t(' „Eggyel balrább” = közvetlenül a bal oldali szomszéd házban.') : '') +
      (P.clues.some(function (c) { return c.t === 'lany'; }) ? S.t(' „Valahol balrább” = bármelyik házban, amely balrább van (nem feltétlenül a szomszédban).') : '');
    function houseSvg(h) {
      var si = P.attrs.indexOf('szin'), v = si >= 0 ? G.pick[si][h] : -1, col = v >= 0 ? ATTR.szin.hex[P.vals[si][v]] : 'var(--surface-2)';
      return '<svg viewBox="0 0 60 52" class="ag-house" aria-hidden="true"><polygon points="30,4 56,24 4,24" fill="#8a5a3c"/><rect x="10" y="24" width="40" height="26" fill="' + col + '" stroke="var(--line)"/><rect x="25" y="34" width="10" height="16" fill="#6b4b33"/><text x="30" y="20" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">' + (h + 1) + '</text></svg>';
    }
    function table() {
      /* asztalon: sorok = tulajdonságok, oszlopok = házak; telefonon transzponálva (sorok = házak) */
      function pos(r, c, mr, mc) { return ' style="--r:' + r + ';--c:' + c + ';--mr:' + mr + ';--mc:' + mc + '"'; }
      var h = '<div class="ag-logtab" style="--dcols:minmax(80px,auto) repeat(' + N + ',minmax(0,1fr));--mcols:46px repeat(' + A + ',minmax(0,1fr))">';
      for (var x = 0; x < N; x++) h += '<div class="ag-hh" id="ag-h' + x + '"' + pos(1, x + 2, x + 2, 1) + '>' + houseSvg(x) + '</div>';
      P.attrs.forEach(function (id, a) {
        h += '<div class="ag-ah"' + pos(a + 2, 1, 1, a + 2) + '>' + ATTR[id].ic + ' <span>' + ATTR[id].cim + '</span></div>';
        for (var x2 = 0; x2 < N; x2++) {
          h += '<select class="ag-sel" data-a="' + a + '" data-h="' + x2 + '"' + pos(a + 2, x2 + 2, x2 + 2, a + 2) + ' aria-label="' + (x2 + 1) + S.t('. ház – ') + ATTR[id].cim + '"><option value="-1">–</option>' +
            P.vals[a].map(function (k, v) { return '<option value="' + v + '">' + ATTR[id].em[k] + ' ' + ATTR[id].vals[k] + '</option>'; }).join('') + '</select>';
        }
      });
      return h + '</div>';
    }
    st.innerHTML = '<div class="card pad ag-card"><p class="muted">' + esc(rules) + '</p>' +
      S.t('<div class="ag-clhead"><b>Nyomok (') + texts.length + ')</b> ' + ttsBtn('ag-say') + '</div><ol class="ag-clues">' + texts.map(function (t) { return '<li><label><input type="checkbox" class="ag-clk"> ' + esc(t) + '</label></li>'; }).join('') + '</ol>' +
      S.t('<p class="muted ag-help">Pipáld ki a nyomot, ha már felhasználtad. Válaszd ki házanként a tulajdonságokat!</p>') + table() +
      S.t('<p class="row"><button type="button" class="btn primary" id="ag-chk">✔ Ellenőrzés</button><button type="button" class="btn" id="ag-give">🏳 Megoldás mutatása</button><span id="ag-cmsg" class="ag-cmsg" aria-live="polite"></span></p></div><div id="ag-res"></div>') +
      (uni() ? S.t('<details class="card pad ag-uni"><summary>🎓 Háttér</summary><p>Az „Einstein-rejtvény” (zebra-rejtvény) kényszerkielégítési feladat: minden tulajdonság a házak egy permutációja, a nyomok pedig kényszerek. A generátor véletlen megoldásból indul, addig vesz fel igaz állításokat, amíg a megoldás egyértelmű nem lesz (a megoldásokat visszalépéses kereséssel, kettőig számolja), majd elhagyja a felesleges nyomokat – így minden megmaradt nyomra szükség van.</p></details>') : '');
    st.querySelector('.ag-logtab').addEventListener('change', function (e) {
      var s = e.target.closest('.ag-sel'); if (!s) return;
      var a = +s.dataset.a, h = +s.dataset.h, v = +s.value;
      if (v >= 0) for (var x = 0; x < N; x++) if (x !== h && G.pick[a][x] === v) { G.pick[a][x] = -1; st.querySelector('.ag-sel[data-a="' + a + '"][data-h="' + x + '"]').value = '-1'; }
      G.pick[a][h] = v;
      st.querySelectorAll('.ag-sel').forEach(function (x) { x.classList.remove('bad', 'ok'); });
      if (P.attrs[a] === 'szin') st.querySelector('#ag-h' + h).innerHTML = houseSvg(h);
      if (P.attrs[a] === 'szin') for (var y = 0; y < N; y++) st.querySelector('#ag-h' + y).innerHTML = houseSvg(y);
    });
    var say = st.querySelector('#ag-say'); if (say) say.addEventListener('click', function () { speak(rules + ' ' + texts.join(' ')); });
    st.querySelector('#ag-chk').addEventListener('click', function () {
      if (G.done) return;
      var bad = 0, empty = 0;
      st.querySelectorAll('.ag-sel').forEach(function (s) {
        var a = +s.dataset.a, h = +s.dataset.h, v = G.pick[a][h];
        if (v < 0) empty++; else if (v !== P.sol[a][h]) { bad++; s.classList.add('bad'); }
      });
      var m = st.querySelector('#ag-cmsg');
      if (!bad && !empty) return win();
      G.checks++; if (bad) G.wrong++;
      m.textContent = bad ? '❌ ' + bad + S.t(' mező hibás (pirossal jelölve).') : S.t('✏️ Még ') + empty + S.t(' mező üres.');
      if (o.szint === 'kicsi') speak(bad ? S.t('Van még hiba. Nézd meg a piros mezőket!') : S.t('Még nem töltöttél ki mindent.'));
    });
    st.querySelector('#ag-give').addEventListener('click', function () {
      if (G.done) return;
      G.done = true;
      st.querySelectorAll('.ag-sel').forEach(function (s) { var a = +s.dataset.a, h = +s.dataset.h; G.pick[a][h] = P.sol[a][h]; s.value = P.sol[a][h]; s.disabled = true; s.classList.add('ok'); });
      for (var y = 0; y < N; y++) st.querySelector('#ag-h' + y).innerHTML = houseSvg(y);
      st.querySelector('#ag-res').innerHTML = S.t('<div class="card pad ag-result"><p>Itt a megoldás. Ezért most nem jár pont – próbálj ki egy újat!</p>') + againBtns('ag-again') + '</div>';
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameLogika(main, o); });
    });
    function win() {
      G.done = true;
      var ms = Date.now() - G.t0, base = LOG_BASE[o.szint], raw = base * (1 + 0.5 * Math.max(0, 1 - ms / 1000 / LOG_PAR[o.szint])) - G.wrong * base * 0.1;
      st.querySelectorAll('.ag-sel').forEach(function (s) { s.disabled = true; s.classList.add('ok'); });
      var res = finish({ game: 'logika', sub: o.szint, cim: S.t('Ki hol lakik? (') + SZNEV[o.szint] + ')', pont: pts(Math.max(raw, base * 0.2)), correct: 1, total: 1, ms: ms, daily: o.daily });
      st.querySelector('#ag-cmsg').textContent = '';
      st.querySelector('#ag-res').innerHTML = resultCard(res, S.t('<p>🎉 Megfejtetted! Idő: <b>') + fmtT(ms) + '</b>' + (G.wrong ? S.t(' · hibás ellenőrzés: ') + G.wrong : '') + '</p>' + againBtns('ag-again'));
      bindAgain(st, 'ag-again', function () { o.seed = newSeed(); o.daily = false; gameLogika(main, o); });
      if (o.szint === 'kicsi') speak(S.t('Ügyes vagy! Megfejtetted!'));
    }
    return true;
  }

  /* =====================================================================
   *  NAPI FELADVÁNY és játékválasztó
   * ===================================================================== */
  var DAILY = [
    { g: 'sudoku', meret: 9, szint: 'kozepes', cim: 'Sudoku 9×9' }, { g: 'logika', szint: 'kozepes', cim: S.t('Ki hol lakik? (4 ház)') }, { g: 'minta', szint: 'kozepes', cim: S.t('Mintázatfelismerés') },
    { g: 'ter', szint: 'kozepes', cim: S.t('Téri látás') }, { g: 'sudoku', meret: 6, szint: 'nehez', cim: S.t('Sudoku 6×6 (nehéz)') }, { g: 'memoria', szint: 'kozepes', tema: 'fovarosok', cim: S.t('Memória: fővárosok') },
    { g: 'logika', szint: 'nehez', cim: S.t('Ki hol lakik? (5 ház)') }
  ];
  function dailyFor(k) { var d = DAILY[((dayNo(k) % DAILY.length) + DAILY.length) % DAILY.length]; return d; }
  var RUN = { sudoku: gameSudoku, minta: gameMinta, memoria: gameMemoria, ter: gameTer, logika: gameLogika };
  function hub(main) {
    var d = db(), t = today(), dl = dailyFor(t), done = d.napi[t], sz = getSz({}), stk = streak(d);
    function best(prefix) { var b = 0, n = 0; Object.keys(d.rek).forEach(function (k) { if (k === prefix || k.indexOf(prefix + '-') === 0) { b = Math.max(b, d.rek[k].pont || 0); n += d.rek[k].db || 0; } }); return n ? S.t('🏆 Legjobb: ') + fmtN(b) + S.t(' pont · ') + n + S.t('× játszottad') : S.t('Még nem játszottad'); }
    main.innerHTML = crumbs('') + S.t('<h1>🧩 Agytorna</h1><p class="lead">Logikai és fejtörő játékok: sudoku, mintázatok, memória, téri látás és „ki hol lakik?” rejtvények. Minden feladvány újonnan készül, és mindegyiknek pontosan egy megoldása van.</p>') +
      S.t('<div class="card pad ag-hubtop"><div><b>Összes pontod: ') + fmtN(d.pont) + '</b><br><small class="muted">' + d.db + S.t(' megoldott feladvány') + (stk ? ' · 🔥 ' + stk + S.t(' napos napi sorozat') : '') + '</small></div>' +
      S.t('<div class="row ag-szint" role="group" aria-label="Nehézség">') + SZINT.map(function (s) { return '<button type="button" class="chip' + (s[0] === sz ? ' on' : '') + '" data-sz="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
      S.t('<a class="card pad ag-dailycard" href="#/agytorna/napi"><span class="ag-dic">🌟</span><span><b>Napi feladvány – ') + niceDate(t) + '</b><br><span>' + GAMES[dl.g].ic + ' ' + esc(dl.cim) + ' · ' + SZNEV[dl.szint] + '</span><br><small class="muted">' + (done ? S.t('✅ Ma már megoldottad (') + fmtN(done) + S.t(' pont). Holnap új jön!') : S.t('Ma mindenki ugyanezt kapja. Első teljesítésért +50% bónusz.')) + '</small></span></a>' +
      '<div class="learn-grid ag-hub">' + Object.keys(GAMES).map(function (g) {
        var G = GAMES[g];
        return '<a class="card pad ag-game" href="#/agytorna/' + g + '?szint=' + sz + '"><span class="ag-gic">' + G.ic + '</span><b>' + G.cim + '</b><small class="muted">' + (sz === 'kicsi' ? G.kids : G.lead) + '</small><small class="ag-best">' + best(g) + '</small></a>';
      }).join('') + '</div>' +
      S.t('<div class="card pad ag-how"><h2>Pontozás</h2><ul><li>Nehezebb szint = több pont: egy feladvány 100 és 10 000 pont között ér.</li><li>Gyors megoldásért bónusz jár; a tippek és a hibák levonnak belőle.</li><li>A napi feladvány első teljesítése +50%-ot ér, és napi sorozatot építhetsz vele.</li></ul></div>');
    main.querySelectorAll('[data-sz]').forEach(function (b) { b.addEventListener('click', function () { S.store.set('agytorna.szint', b.dataset.sz); hub(main); }); });
    return true;
  }

  S.addRoute('agytorna', { title: S.t('Agytorna'), nav: '', page: function (main, rest, params) {
    params = params || {};
    if (!rest || !rest.length) return hub(main);
    var g = rest[0];
    if (g === 'napi') {
      var t = today(), dl = dailyFor(t);
      return RUN[dl.g](main, { szint: dl.szint, seed: hashStr('agytorna|' + t + '|' + dl.g), daily: true, date: t, meret: dl.meret, tema: dl.tema, p: {} });
    }
    if (!RUN[g]) return false;
    var seed = params.seed ? (parseInt(params.seed, 10) >>> 0) : newSeed();
    return RUN[g](main, { szint: getSz(params), seed: seed, daily: false, p: params });
  } });

  /* a node-os tesztekhez */
  S.agytorna = { rng: rng, sudMake: sudMake, sudCount: sudCount, boxIdx: boxIdx, GIVENS: GIVENS, fold: fold, NETS: NETS, corners: corners, cubeQ: cubeQ, rotQ: rotQ, pchiral: pchiral, pkey: pkey, prots: prots, pmir: pmir,
    logMake: logMake, logCount: logCount, clueText: clueText, numSeq: numSeq, shapeSeq: shapeSeq, itKey: itKey, dailyFor: dailyFor, pts: pts, hashStr: hashStr };
})();
