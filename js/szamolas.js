/* MiTudi – 🧮 Számolás játszva (Kicsiknek, 6–10 év).
 * Útvonalak: #/szamolas (választó)  ·  #/szamolas/szorzo | fejszamolas | ora | penz | tortek
 * Közös játékmotor: kör (10 kérdés vagy 60 másodperc), első próbára 100 pont + gyorsasági bónusz,
 * második próbára 50 pont, jutalom-animáció, csillagok, legjobb eredmények az S.store-ban
 * ('szamolas.best', 'szamolas.csillag', 'szamolas.sorok', 'szamolas.beall'), felolvasás (Web Speech API).
 * A kör végén: S.classEvent({ type: 'jatek', gid: 'kicsiknek', tid: 'szamolas-<játék>', … }) – ha az osztályterem elérhető.
 * Nyilvános segédek a többi „Kicsiknek” oldalnak: S.kicsi.speak(szöveg), S.kicsi.burst(elem), S.kicsi.ttsOk. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ================= közös segédek ================= */
  var ttsOk = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  function speak(text) {
    if (!ttsOk || !text) return;
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(text)); u.lang = S.speechLang || 'hu-HU';
      u.rate = ((S.store.get('settings', {}) || {}).rate) || 0.95;
      var v = speechSynthesis.getVoices().filter(function (x) { return (S.lang === 'en' ? /^en/i : /^hu/i).test(x.lang); })[0]; if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* nincs felolvasó */ }
  }
  function hush() { if (ttsOk) { try { speechSynthesis.cancel(); } catch (e) { /* */ } } }
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function burst(el, emoji) {
    if (!el || !el.getBoundingClientRect) return;
    var box = document.createElement('div'); box.className = 'kk-burst'; box.setAttribute('aria-hidden', 'true');
    var set = emoji || ['⭐', '🌟', '✨', '🎉', '⭐', '💫'];
    for (var i = 0; i < 12; i++) {
      var s = document.createElement('span'), ang = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 60 + Math.random() * 60;
      s.textContent = set[i % set.length];
      s.style.setProperty('--dx', Math.round(Math.cos(ang) * d) + 'px'); s.style.setProperty('--dy', Math.round(Math.sin(ang) * d) + 'px');
      s.style.animationDelay = Math.round(Math.random() * 120) + 'ms';
      box.appendChild(s);
    }
    var r = el.getBoundingClientRect();
    box.style.left = Math.round(r.left + r.width / 2) + 'px'; box.style.top = Math.round(r.top + r.height / 2) + 'px';
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1300);
  }
  function praise() { return pick([S.t('Szuper!'), S.t('Ügyes vagy!'), S.t('Így van!'), S.t('Hibátlan!'), S.t('Nagyszerű!'), S.t('Telitalálat!'), S.t('Bravó!'), 'Ez az!']); }
  S.kicsi = S.kicsi || {};
  S.kicsi.speak = speak; S.kicsi.hush = hush; S.kicsi.burst = burst; S.kicsi.ttsOk = ttsOk; S.kicsi.praise = praise;
  function autoRead() { return !!S.store.get('kicsi.felolvas', false); }

  function readBtn(id, text) { return ttsOk ? '<button type="button" class="kk-say" id="' + id + '" aria-label="Felolvasom">🔊</button>' : ''; }
  function crumbs(last, mid) {
    return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (mid ? S.t('<a href="#/szamolas">Számolás játszva</a><span>›</span>') : '') + '<span>' + esc(last) + '</span></nav>';
  }
  function bestAll() { return S.store.get('szamolas.best', {}) || {}; }
  function settings() { return S.store.get('szamolas.beall', {}) || {}; }
  function saveSet(k, v) { var s = settings(); s[k] = v; S.store.set('szamolas.beall', s); }

  var GAMES = [
    { id: 'szorzo', ico: '✖️', title: S.t('Szorzótábla'), sub: S.t('Válaszd ki a sorokat, gyűjts csillagot, és próbáld ki a gyorsasági kört!'), col: '#ff8a3d' },
    { id: 'fejszamolas', ico: '➕', title: S.t('Fejszámolás-verseny'), sub: S.t('Összeadás és kivonás 10-ig, 20-ig, 100-ig – minél gyorsabban!'), col: '#2fb36d' },
    { id: 'ora', ico: '🕒', title: S.t('Hány óra van?'), sub: S.t('Olvasd le az órát, és állítsd be a mutatókat húzással!'), col: '#3d7bff' },
    { id: 'penz', ico: '🪙', title: S.t('Pénz számolása'), sub: S.t('Forintérmék és bankjegyek: számold meg, fizess pontosan, mennyi a visszajáró?'), col: '#d4a017' },
    { id: 'tortek', ico: '🍕', title: S.t('Törtek pizzával'), sub: S.t('Hány szelet? Melyik a nagyobb? Adjunk össze pizzaszeleteket!'), col: '#e2453c' }
  ];
  function gameById(id) { return GAMES.filter(function (g) { return g.id === id; })[0]; }

  /* ================= játékmotor ================= */
  /* cfg: { game, key, label, n (kérdésszám) | time (mp), make(i) → q, render(q, stage, api), say(q) → szöveg, fast (ms-küszöbök a bónuszhoz), retry (false: nincs második próba) } */
  function play(root, cfg, again) {
    hush();
    var st = { i: 0, c: 0, tot: 0, score: 0, t0: Date.now(), qT: 0, tries: 0, q: null, over: false, streak: 0 };
    var timer = null;
    root.innerHTML = S.t('<div class="kk-hud card"><div class="kk-hud-l"><b class="kk-pts" id="kk-pts">0</b><small>pont</small></div>') +
      '<div class="kk-hud-m"><div class="kk-prog"><i id="kk-bar"></i></div><small id="kk-cnt"></small></div>' +
      '<div class="kk-hud-r"><span id="kk-stars" class="kk-starrow" aria-label="Csillagok"></span>' +
      S.t('<button type="button" class="btn sm" id="kk-quit">✖ Kilépek</button></div></div>') +
      '<div class="kk-stage card" id="kk-stage"></div><div class="kk-fb" id="kk-fb" aria-live="polite"></div>';
    var stage = root.querySelector('#kk-stage'), fb = root.querySelector('#kk-fb');
    function alive() { return document.body.contains(root) && !st.over; }
    function hud() {
      root.querySelector('#kk-pts').textContent = fmt(st.score);
      var p = cfg.time ? Math.max(0, 1 - (Date.now() - st.t0) / (cfg.time * 1000)) : st.i / cfg.n;
      root.querySelector('#kk-bar').style.width = Math.round(p * 100) + '%';
      root.querySelector('#kk-cnt').textContent = cfg.time ? '⏱ ' + Math.max(0, Math.ceil(cfg.time - (Date.now() - st.t0) / 1000)) + ' mp' : (Math.min(st.i + 1, cfg.n)) + S.t('. kérdés / ') + cfg.n;
      root.querySelector('#kk-stars').textContent = st.c > 12 ? '⭐ × ' + st.c : new Array(st.c + 1).join('⭐');
    }
    root.querySelector('#kk-quit').addEventListener('click', function () { st.over = true; clearInterval(timer); hush(); cfg.back(); });
    if (cfg.time) timer = setInterval(function () { if (!alive()) { clearInterval(timer); return; } hud(); if (Date.now() - st.t0 >= cfg.time * 1000) { clearInterval(timer); end(); } }, 250);
    function bonus(ms) { var f = cfg.fast || [3000, 6000, 10000]; return ms < f[0] ? 50 : ms < f[1] ? 30 : ms < f[2] ? 10 : 0; }
    var api = {
      /* ok: helyes-e; right: a helyes válasz szövege (rossz válasznál). Visszaad: 'retry' | 'next' */
      answer: function (ok, right, anchor) {
        if (!alive()) return 'next';
        if (ok) {
          var first = st.tries === 0, pts = first ? 100 + bonus(Date.now() - st.qT) : 50;
          st.score += pts; st.tot++; if (first) { st.c++; st.streak++; } else st.streak = 0;
          fb.className = 'kk-fb ok'; fb.innerHTML = '<b>' + praise() + '</b> +' + pts + S.t(' pont') + (st.streak >= 3 ? ' · 🔥 ' + st.streak + S.t(' egymás után!') : '');
          burst(anchor || stage);
          hud(); st.i++;
          setTimeout(function () { if (alive()) next(); }, 1100);
          return 'next';
        }
        st.streak = 0;
        if (st.tries === 0 && cfg.retry !== false) {
          st.tries++;
          fb.className = 'kk-fb try'; fb.innerHTML = S.t('<b>Majdnem!</b> Próbáld újra! 💪');
          stage.classList.remove('kk-shake'); void stage.offsetWidth; stage.classList.add('kk-shake');
          return 'retry';
        }
        st.tot++; st.i++; hud();
        fb.className = 'kk-fb no'; fb.innerHTML = S.t('A helyes válasz: <b>') + right + S.t('</b>. Semmi baj, a következő sikerülni fog! ') +
          S.t('<button type="button" class="btn primary kk-next" id="kk-next">Tovább ➜</button>');
        var nb = fb.querySelector('#kk-next'); nb.focus();
        nb.addEventListener('click', function () { if (alive()) next(); });
        if (cfg.time) setTimeout(function () { if (alive() && fb.querySelector('#kk-next')) next(); }, 1500);
        return 'next';
      },
      say: function () { if (st.q) speak(cfg.say(st.q)); }
    };
    function next() {
      if (!alive()) return;
      if ((cfg.n && st.i >= cfg.n) || (cfg.time && Date.now() - st.t0 >= cfg.time * 1000)) { end(); return; }
      st.q = cfg.make(st.i); st.tries = 0; st.qT = Date.now();
      fb.className = 'kk-fb'; fb.innerHTML = '';
      stage.classList.remove('kk-shake');
      stage.innerHTML = '';
      cfg.render(st.q, stage, api);
      var sb = stage.querySelector('.kk-say'); if (sb) sb.addEventListener('click', api.say);
      if (autoRead()) api.say();
      hud();
    }
    function end() {
      if (st.over) return;
      st.over = true; clearInterval(timer); hush();
      var ms = Date.now() - st.t0, stars;
      if (cfg.time) stars = st.c >= 20 ? 3 : st.c >= 12 ? 2 : st.c >= 5 ? 1 : 0;
      else { var r = st.c / cfg.n; stars = r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.4 ? 1 : 0; }
      if (st.tot === 0) stars = 0;
      var all = bestAll(), old = all[cfg.key], rec = !old || st.score > old.s;
      if (rec && st.tot > 0) { all[cfg.key] = { s: st.score, st: stars, c: st.c, n: st.tot, ms: ms, at: Date.now() }; S.store.set('szamolas.best', all); }
      else if (old && stars > (old.st || 0)) { old.st = stars; S.store.set('szamolas.best', all); }
      S.store.set('szamolas.csillag', (+S.store.get('szamolas.csillag', 0) || 0) + stars);
      if (cfg.onEnd) cfg.onEnd(st);
      if (S.classEvent && st.tot > 0) {
        S.classEvent({ type: 'jatek', gid: 'kicsiknek', tid: 'szamolas-' + cfg.game, subject: 'kicsiknek', topic: 'szamolas-' + cfg.game,
          sn: S.t('🧸 Kicsiknek'), tn: '🧮 ' + cfg.label, score: st.score, correct: st.c, total: st.tot, ms: ms, stars: stars, mode: cfg.key,
          label: S.t('🧮 Számolás játszva – ') + cfg.label, href: '#/szamolas/' + cfg.game });
      }
      var msg = stars === 3 ? S.t('Fantasztikus voltál!') : stars === 2 ? S.t('Nagyon ügyes!') : stars === 1 ? S.t('Szép munka! Gyakorolj még, és több csillagod lesz!') : S.t('Jó kezdés! Próbáld újra, minden körrel ügyesebb leszel!');
      stage.innerHTML = '<div class="kk-end">' + (stars === 3 && S.kabala ? '<div class="mt-kabala-c">' + S.kabala('unnepel', 88) + '</div>' : '') + '<div class="kk-bigstars">' + [1, 2, 3].map(function (k) { return '<span class="' + (k <= stars ? 'on' : '') + '" style="animation-delay:' + (k * 220) + 'ms">★</span>'; }).join('') + '</div>' +
        '<h2>' + msg + '</h2>' +
        '<p class="kk-endpts"><b>' + fmt(st.score) + S.t('</b> pont</p>') +
        '<p class="muted">' + st.c + S.t(' jó válasz elsőre') + (cfg.time ? ' ' + cfg.time + S.t(' másodperc alatt') : ' / ' + cfg.n) + ' · ' + Math.round(ms / 1000) + ' mp' + '</p>' +
        (rec && st.tot > 0 ? S.t('<p class="kk-rec">🏆 Új rekord!') + (old ? S.t(' (az eddigi: ') + fmt(old.s) + ')' : '') + '</p>' : (old ? S.t('<p class="muted">A rekordod: ') + fmt(old.s) + S.t(' pont</p>') : '')) +
        S.t('<p class="kk-endbtns"><button type="button" class="btn primary kk-big" id="kk-again">🔁 Még egyszer!</button> <button type="button" class="btn kk-big" id="kk-back">⬅ Vissza</button></p></div>');
      fb.className = 'kk-fb'; fb.innerHTML = '';
      root.querySelector('#kk-bar').style.width = '100%';
      if (stars) setTimeout(function () { burst(stage.querySelector('.kk-bigstars'), ['⭐', '🌟', '🎉', '🏆', '✨']); }, 500);
      if (autoRead()) speak(msg + ' ' + st.score + S.t(' pontot szereztél.'));
      stage.querySelector('#kk-again').addEventListener('click', function () { again(); });
      stage.querySelector('#kk-back').addEventListener('click', function () { cfg.back(); });
    }
    hud(); next();
  }

  /* választógombok (feleletválasztás) – nagy, színes gombok */
  function choices(stage, opts, right, api, fmtFn) {
    var box = document.createElement('div'); box.className = 'kk-opts' + (opts.length > 4 ? ' many' : '');
    box.innerHTML = opts.map(function (o, i) { return '<button type="button" class="kk-opt c' + (i % 4) + '" data-i="' + i + '">' + (fmtFn ? fmtFn(o) : esc(String(o))) + '</button>'; }).join('');
    stage.appendChild(box);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.kk-opt'); if (!b || b.disabled) return;
      var o = opts[+b.dataset.i], ok = String(o) === String(right);
      var r = api.answer(ok, fmtFn ? fmtFn(right) : esc(String(right)), b);
      if (ok) { b.classList.add('good'); lock(); }
      else if (r === 'retry') { b.disabled = true; b.classList.add('bad'); }
      else { b.classList.add('bad'); lock(true); }
    });
    function lock(show) {
      box.querySelectorAll('.kk-opt').forEach(function (x) { x.disabled = true; if (show && String(opts[+x.dataset.i]) === String(right)) x.classList.add('good'); });
    }
    return box;
  }
  function uniqOpts(right, cands, n) {
    var out = [right], seen = {}; seen[String(right)] = 1;
    shuffle(cands).forEach(function (c) { if (out.length < n && !seen[String(c)]) { seen[String(c)] = 1; out.push(c); } });
    return shuffle(out);
  }
  /* számbillentyűzet */
  function numpad(stage, right, api, maxLen) {
    var box = document.createElement('div'); box.className = 'kk-padwrap';
    box.innerHTML = '<div class="kk-input" id="kk-in" aria-live="polite">?</div><div class="kk-pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (d) { return '<button type="button" data-d="' + d + '">' + d + '</button>'; }).join('') +
      S.t('<button type="button" data-d="del" class="del" aria-label="Törlés">⌫</button><button type="button" data-d="0">0</button><button type="button" data-d="ok" class="ok">OK</button></div>');
    stage.appendChild(box);
    var val = '', inp = box.querySelector('#kk-in'), done = false;
    function show() { inp.textContent = val || '?'; inp.classList.toggle('empty', !val); }
    function press(d) {
      if (done) return;
      if (d === 'del') val = val.slice(0, -1);
      else if (d === 'ok') {
        if (!val) return;
        var ok = +val === right, r = api.answer(ok, String(right), inp);
        if (ok) { done = true; inp.classList.add('good'); }
        else if (r === 'retry') { val = ''; }
        else { done = true; inp.classList.add('bad'); inp.textContent = val + ' → ' + right; return; }
      } else if (val.length < (maxLen || 3)) val = (val === '0' ? '' : val) + d;
      show();
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (b) press(b.dataset.d); });
    function key(e) {
      if (!document.body.contains(box)) { document.removeEventListener('keydown', key); return; }
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') { e.preventDefault(); press('ok'); }
    }
    document.addEventListener('keydown', key);
    show();
  }
  function seg(id, items, cur) {
    return '<div class="kk-seg" id="' + id + '" role="group">' + items.map(function (it) {
      return '<button type="button" class="kk-chip' + (String(it[0]) === String(cur) ? ' on' : '') + '" data-v="' + esc(String(it[0])) + '">' + it[1] + '</button>'; }).join('') + '</div>';
  }
  function bindSeg(root, id, cb) {
    var el = root.querySelector('#' + id); if (!el) return;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return;
      el.querySelectorAll('[data-v]').forEach(function (x) { x.classList.toggle('on', x === b); });
      cb(b.dataset.v);
    });
  }
  function bestLine(key) { var b = bestAll()[key]; return b ? S.t('🏆 Rekord: <b>') + fmt(b.s) + S.t('</b> pont ') + new Array((b.st || 0) + 1).join('⭐') : S.t('Még nincs rekordod – legyél az első!'); }
  function shell(main, g, inner) {
    main.innerHTML = crumbs(g.title, true) + '<div class="kk-page" style="--kk:' + g.col + '"><h1 class="kk-h1"><span>' + g.ico + '</span> ' + esc(g.title) + '</h1><div id="kk-root">' + inner + '</div></div>';
    return main.querySelector('#kk-root');
  }

  /* ================= (a) szorzótábla ================= */
  function rowStars(r) {
    var x = (S.store.get('szamolas.sorok', {}) || {})[r]; if (!x || !x.n) return 0;
    var q = x.c / x.n; return x.c >= 30 && q >= 0.9 ? 3 : x.c >= 15 && q >= 0.8 ? 2 : x.c >= 5 && q >= 0.7 ? 1 : 0;
  }
  function pageSzorzo(main) {
    var g = gameById('szorzo'), set = settings(), rows = set.rows || [2, 5, 10], mode = set.szmode || 'gyak';
    function setup() {
      var root = shell(main, g, S.t('<div class="card kk-setup"><h2>1. Melyik sorokat gyakorlod?</h2>') +
        '<div class="kk-rows" id="kk-rows">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (r) {
          var s = rowStars(r);
          return '<button type="button" class="kk-row' + (rows.indexOf(r) >= 0 ? ' on' : '') + '" data-r="' + r + '"><b>' + r + '-es</b><small>' + (s ? new Array(s + 1).join('⭐') : '☆') + '</small></button>'; }).join('') + '</div>' +
        S.t('<p class="kk-mini"><button type="button" class="btn sm" id="kk-allr">Mind</button> <button type="button" class="btn sm" id="kk-easy">Könnyűk (2, 5, 10)</button></p>') +
        S.t('<h2>2. Milyen kör legyen?</h2>') + seg('kk-mode', [['gyak', S.t('🐢 Gyakorló kör (10 kérdés)')], ['gyors', S.t('⚡ Gyorsasági kör (60 mp)')]], mode) +
        S.t('<p class="kk-bestl" id="kk-bestl"></p><p><button type="button" class="btn primary kk-big kk-go" id="kk-go">▶ Indulhat!</button></p>') +
        S.t('<p class="muted">Minden sor csillagot gyűjt: 1 ⭐ 5 jó válasz után, 2 ⭐ 15 után, 3 ⭐ 30 jó válasz után (ha jól megy).</p></div>'));
      function key() { return 'szorzo-' + mode; }
      function upd() { root.querySelector('#kk-bestl').innerHTML = bestLine(key()); root.querySelector('#kk-go').disabled = !rows.length; }
      root.querySelector('#kk-rows').addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]'); if (!b) return;
        var r = +b.dataset.r, i = rows.indexOf(r);
        if (i >= 0) rows.splice(i, 1); else rows.push(r);
        b.classList.toggle('on', i < 0); saveSet('rows', rows); upd();
      });
      function setRows(l) { rows = l; saveSet('rows', rows); root.querySelectorAll('[data-r]').forEach(function (b) { b.classList.toggle('on', rows.indexOf(+b.dataset.r) >= 0); }); upd(); }
      root.querySelector('#kk-allr').addEventListener('click', function () { setRows([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); });
      root.querySelector('#kk-easy').addEventListener('click', function () { setRows([2, 5, 10]); });
      bindSeg(root, 'kk-mode', function (v) { mode = v; saveSet('szmode', v); upd(); });
      root.querySelector('#kk-go').addEventListener('click', function () { if (rows.length) start(); });
      upd();
    }
    function start() {
      var root = shell(main, g, ''), last = '';
      var rowAcc = {};
      play(root, {
        game: 'szorzo', key: 'szorzo-' + mode, label: S.t('Szorzótábla (') + (mode === 'gyors' ? S.t('gyorsasági kör') : S.t('gyakorló kör')) + ')',
        n: mode === 'gyors' ? 0 : 10, time: mode === 'gyors' ? 60 : 0, retry: mode !== 'gyors', fast: [3000, 5000, 8000],
        make: function () {
          var a, b, k = 0;
          do { a = pick(rows); b = rnd(1, 10); if (Math.random() < .5) { var t = a; a = b; b = t; } k++; } while (a + 'x' + b === last && k < 20);
          last = a + 'x' + b;
          return { a: a, b: b, r: a * b, row: rows.indexOf(a) >= 0 ? a : b };
        },
        say: function (q) { return q.a + S.t('-szor ') + q.b + S.t(', az mennyi?'); },
        render: function (q, stage, api) {
          stage.innerHTML = '<div class="kk-qline"><span class="kk-big-q">' + q.a + ' × ' + q.b + ' = ?</span>' + readBtn('kk-s') + '</div>' +
            (mode !== 'gyors' ? S.t('<p class="kk-hintp"><button type="button" class="btn sm" id="kk-hint">🔍 Mutasd pöttyökkel</button></p><div id="kk-dots"></div>') : '');
          var hb = stage.querySelector('#kk-hint');
          if (hb) hb.addEventListener('click', function () {
            hb.disabled = true;
            var h = '<div class="kk-dots" style="grid-template-columns:repeat(' + q.b + ',auto)">';
            for (var i = 0; i < q.a * q.b; i++) h += '<i class="' + (Math.floor(i / q.b) % 2 ? 'b' : '') + '"></i>';
            stage.querySelector('#kk-dots').innerHTML = h + '</div><p class="muted kk-c">' + q.a + ' sor, mindegyikben ' + q.b + S.t(' pötty.</p>');
          });
          var c = [q.a * (q.b + 1), q.a * (q.b - 1), (q.a + 1) * q.b, (q.a - 1) * q.b, q.r + 1, q.r - 1, q.r + 10, q.r - 10, q.a + q.b].filter(function (x) { return x > 0 && x !== q.r; });
          var orig = api.answer;
          choices(stage, uniqOpts(q.r, c, 4), q.r, { answer: function (ok, right, el) {
            var acc = rowAcc[q.row] = rowAcc[q.row] || { c: 0, n: 0 };
            if (ok || !api._t) { acc.n++; if (ok && !api._t) acc.c++; }
            var r = orig(ok, right, el); api._t = r === 'retry'; return r;
          } });
          api._t = false;
        },
        onEnd: function () {
          var all = S.store.get('szamolas.sorok', {}) || {};
          Object.keys(rowAcc).forEach(function (r) { var x = all[r] || { c: 0, n: 0 }; x.c += rowAcc[r].c; x.n += rowAcc[r].n; all[r] = x; });
          S.store.set('szamolas.sorok', all);
        },
        back: setup
      }, start);
    }
    setup();
  }

  /* ================= (b) fejszámolás ================= */
  var FL = [['10', '🌱 10-ig'], ['20', '🌿 20-ig'], ['100k', S.t('🌳 100-ig kerek tízesekkel')], ['100', '🏔️ 100-ig']];
  function pageFej(main) {
    var g = gameById('fejszamolas'), set = settings(), lv = set.fl || '10', op = set.fop || 'mix';
    function setup() {
      var root = shell(main, g, S.t('<div class="card kk-setup"><h2>1. Válassz szintet!</h2>') + seg('kk-lv', FL, lv) +
        S.t('<h2>2. Mit számolunk?</h2>') + seg('kk-op', [['+', S.t('➕ Összeadás')], ['-', S.t('➖ Kivonás')], ['mix', '🔀 Vegyesen']], op) +
        '<p class="kk-bestl" id="kk-bestl"></p><p><button type="button" class="btn primary kk-big kk-go" id="kk-go">▶ Rajt!</button></p>' +
        S.t('<p class="muted">10 feladat. Írd be a választ a nagy gombokkal (vagy a billentyűzettel), és nyomd meg az OK-t. Minél gyorsabb vagy, annál több bónuszpont jár!</p></div>'));
      function upd() { root.querySelector('#kk-bestl').innerHTML = bestLine('fej-' + lv + '-' + op); }
      bindSeg(root, 'kk-lv', function (v) { lv = v; saveSet('fl', v); upd(); });
      bindSeg(root, 'kk-op', function (v) { op = v; saveSet('fop', v); upd(); });
      root.querySelector('#kk-go').addEventListener('click', start);
      upd();
    }
    function makeQ() {
      var o = op === 'mix' ? pick(['+', '-']) : op, a, b, max = lv === '10' ? 10 : lv === '20' ? 20 : 100;
      if (lv === '100k') {
        if (o === '+') { a = rnd(1, 9) * 10; b = rnd(1, 10 - a / 10) * 10; if (a + b > 100) b = 100 - a; if (Math.random() < .3) { a = rnd(1, 8) * 10 + rnd(1, 9); b = rnd(1, Math.floor((100 - a) / 10)) * 10; } }
        else { a = rnd(2, 10) * 10; b = rnd(1, a / 10 - 1) * 10; if (Math.random() < .3) { a = rnd(2, 9) * 10 + rnd(1, 9); b = rnd(1, Math.floor(a / 10)) * 10; } }
      } else if (o === '+') { a = rnd(lv === '10' ? 0 : 1, max - 1); b = rnd(lv === '10' ? 0 : 1, max - a); if (lv === '100' && a + b < 20) { a += 20; } }
      else { a = rnd(lv === '10' ? 1 : 5, max); b = rnd(0, a); if (lv !== '10' && b === 0) b = 1; }
      var r = o === '+' ? a + b : a - b;
      return { a: a, b: b, o: o, r: r };
    }
    function start() {
      var root = shell(main, g, ''), big = lv === '100' || lv === '100k';
      play(root, {
        game: 'fejszamolas', key: 'fej-' + lv + '-' + op, label: S.t('Fejszámolás ') + (FL.filter(function (x) { return x[0] === lv; })[0][1].replace(/^\S+\s/, '')),
        n: 10, fast: big ? [6000, 12000, 20000] : [3000, 6000, 10000],
        make: makeQ,
        say: function (q) { return q.a + (q.o === '+' ? S.t(' meg ') : S.t(' mínusz ')) + q.b + S.t(', az mennyi?'); },
        render: function (q, stage, api) {
          stage.innerHTML = '<div class="kk-qline"><span class="kk-big-q">' + q.a + ' ' + (q.o === '+' ? '+' : '−') + ' ' + q.b + ' = ?</span>' + readBtn('kk-s') + '</div>';
          numpad(stage, q.r, api, 3);
        },
        back: setup
      }, start);
    }
    setup();
  }

  /* ================= (c) óra ================= */
  var HW = [S.t('tizenkettő'), 'egy', S.t('kettő'), S.t('három'), S.t('négy'), S.t('öt'), 'hat', S.t('hét'), 'nyolc', 'kilenc', S.t('tíz'), 'tizenegy', S.t('tizenkettő')];
  function nx(h) { return h % 12 + 1; }
  function hword(h) { return HW[h % 12 === 0 ? 12 : h % 12]; }
  function phrase(h, m) {
    if (m === 0) return hword(h) + S.t(' óra');
    if (m === 15) return 'negyed ' + hword(nx(h));
    if (m === 30) return S.t('fél ') + hword(nx(h));
    if (m === 45) return S.t('háromnegyed ') + hword(nx(h));
    return hword(h) + S.t(' óra ') + m + S.t(' perc');
  }
  function digital(h, m) { return h + ':' + (m < 10 ? '0' : '') + m; }
  function clockSvg(h, m, live) {
    var t = '<svg class="kk-clock' + (live ? ' live' : '') + S.t('" viewBox="0 0 200 200" role="img" aria-label="Analóg óra">') +
      '<circle cx="100" cy="100" r="94" class="kk-cl-rim"/><circle cx="100" cy="100" r="86" class="kk-cl-face"/>';
    for (var i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, r1 = i % 5 ? 80 : 74, x1 = 100 + Math.sin(a) * r1, y1 = 100 - Math.cos(a) * r1, x2 = 100 + Math.sin(a) * 84, y2 = 100 - Math.cos(a) * 84;
      t += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" class="kk-cl-tick' + (i % 5 ? '' : ' big') + '"/>';
    }
    for (var n = 1; n <= 12; n++) { var b = n * 30 * Math.PI / 180; t += '<text x="' + (100 + Math.sin(b) * 62).toFixed(1) + '" y="' + (100 - Math.cos(b) * 62 + 7).toFixed(1) + '" class="kk-cl-num">' + n + '</text>'; }
    t += '<g class="kk-hand-h" data-hand="h" transform="rotate(' + ((h % 12) * 30 + m * 0.5) + ' 100 100)"><line x1="100" y1="100" x2="100" y2="52" class="hit"/><line x1="100" y1="108" x2="100" y2="54" class="kk-hh"/></g>' +
      '<g class="kk-hand-m" data-hand="m" transform="rotate(' + (m * 6) + ' 100 100)"><line x1="100" y1="100" x2="100" y2="22" class="hit"/><line x1="100" y1="112" x2="100" y2="24" class="kk-mh"/></g>' +
      '<circle cx="100" cy="100" r="6" class="kk-cl-pin"/></svg>';
    return t;
  }
  var OL = [['60', S.t('🕐 Egész órák')], ['30', S.t('🕧 Fél órák is')], ['15', S.t('🕒 Negyedórák is')], ['5', S.t('⏱ 5 percenként')]];
  function randTime(step) { return { h: rnd(1, 12), m: rnd(0, 60 / step - 1) * step }; }
  function pageOra(main) {
    var g = gameById('ora'), set = settings(), step = +(set.ostep || 30), mode = set.omode || 'olvas';
    function setup() {
      var root = shell(main, g, S.t('<div class="card kk-setup"><div class="kk-setup-split"><div><h2>1. Milyen játék legyen?</h2>') +
        seg('kk-mode', [['olvas', S.t('👀 Hány óra van?')], ['allit', S.t('✋ Állítsd be a mutatókat!')]], mode) +
        S.t('<h2>2. Milyen nehéz legyen?</h2>') + seg('kk-lv', OL, step) +
        S.t('<p class="kk-bestl" id="kk-bestl"></p><p><button type="button" class="btn primary kk-big kk-go" id="kk-go">▶ Kezdjük!</button></p></div>') +
        '<div class="kk-cl-help">' + clockSvg(3, 30) + S.t('<ul><li><b class="kk-red">Kis mutató</b> = az óra</li><li><b class="kk-blue">Nagy mutató</b> = a perc</li>') +
        S.t('<li>Ha a nagy mutató a <b>12</b>-n áll: egész óra (pl. <i>három óra</i>).</li><li>A <b>3</b>-on: <i>negyed</i> (3:15 = negyed négy)</li>') +
        S.t('<li>A <b>6</b>-on: <i>fél</i> (3:30 = fél négy)</li><li>A <b>9</b>-en: <i>háromnegyed</i> (3:45 = háromnegyed négy)</li></ul>') +
        S.t('<p class="muted">A képen: 3:30, vagyis fél négy. A kis mutató félúton van a 3 és a 4 között.</p></div></div></div>'));
      function upd() { root.querySelector('#kk-bestl').innerHTML = bestLine('ora-' + mode + '-' + step); }
      bindSeg(root, 'kk-mode', function (v) { mode = v; saveSet('omode', v); upd(); });
      bindSeg(root, 'kk-lv', function (v) { step = +v; saveSet('ostep', step); upd(); });
      root.querySelector('#kk-go').addEventListener('click', start);
      upd();
    }
    function start() {
      var root = shell(main, g, ''), last = '';
      play(root, {
        game: 'ora', key: 'ora-' + mode + '-' + step, label: (mode === 'olvas' ? S.t('Óra leolvasása') : S.t('Mutatók beállítása')) + ' (' + OL.filter(function (x) { return +x[0] === step; })[0][1].replace(/^\S+\s/, '') + ')',
        n: 10, fast: mode === 'olvas' ? [4000, 8000, 12000] : [6000, 12000, 20000],
        make: function () { var t, k = 0; do { t = randTime(step); k++; } while (digital(t.h, t.m) === last && k < 20); last = digital(t.h, t.m); return t; },
        say: function (q) { return mode === 'olvas' ? S.t('Hány óra van?') : S.t('Állítsd be az órát: ') + phrase(q.h, q.m) + '!'; },
        render: function (q, stage, api) {
          if (mode === 'olvas') {
            stage.innerHTML = S.t('<div class="kk-qline"><span class="kk-big-q">Hány óra van?</span>') + readBtn('kk-s') + '</div><div class="kk-clockbox">' + clockSvg(q.h, q.m) + '</div>';
            var c = [digital(nx(q.h), q.m), digital(q.h === 1 ? 12 : q.h - 1, q.m)];
            if (q.m % 60 && (q.m / 5) % 12) { var sh = q.m / 5, sm = (q.h % 12) * 5; if (sh >= 1 && sh <= 12 && sm % step === 0) c.push(digital(sh, sm)); }
            if (step < 60) c.push(digital(q.h, (q.m + step) % 60), digital(q.h, (q.m + 60 - step) % 60));
            c.push(digital(q.h, (q.m + 30) % 60), digital(nx(q.h), (q.m + 30) % 60));
            var fmtT = function (s) { var p = s.split(':'); return '<b>' + phrase(+p[0], +p[1]) + '</b><small>' + s + '</small>'; };
            choices(stage, uniqOpts(digital(q.h, q.m), c, 4), digital(q.h, q.m), api, fmtT);
          } else {
            var cur = { h: 12, m: 0 }, done = false;
            stage.innerHTML = S.t('<div class="kk-qline"><span class="kk-big-q">Állítsd be: ') + phrase(q.h, q.m) + '!</span>' + readBtn('kk-s') + '</div>' +
              '<p class="muted kk-c">(' + digital(q.h, q.m) + S.t(') Húzd a mutatókat az ujjaddal vagy az egérrel – vagy használd a gombokat.</p>') +
              '<div class="kk-clockbox">' + clockSvg(cur.h, cur.m, true) + '</div>' +
              S.t('<div class="kk-handbtns"><span><b class="kk-red">Kis mutató</b> <button type="button" class="btn" data-a="h-">◀</button><button type="button" class="btn" data-a="h+">▶</button></span>') +
              S.t('<span><b class="kk-blue">Nagy mutató</b> <button type="button" class="btn" data-a="m-">◀</button><button type="button" class="btn" data-a="m+">▶</button></span></div>') +
              S.t('<p class="kk-c"><span class="kk-now" id="kk-now"></span></p><p class="kk-c"><button type="button" class="btn primary kk-big" id="kk-check">✔ Kész, ellenőrizd!</button></p>');
            var svg = stage.querySelector('svg'), hh = svg.querySelector('.kk-hand-h'), mh = svg.querySelector('.kk-hand-m'), drag = null;
            var ms = step === 5 ? 5 : 15;
            function draw() {
              hh.setAttribute('transform', 'rotate(' + ((cur.h % 12) * 30 + cur.m * 0.5) + ' 100 100)');
              mh.setAttribute('transform', 'rotate(' + (cur.m * 6) + ' 100 100)');
              stage.querySelector('#kk-now').textContent = S.t('Most ezt mutatja: ') + digital(cur.h, cur.m);
            }
            function ang(e) {
              var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 200 - 100, y = (e.clientY - r.top) / r.height * 200 - 100;
              var a = Math.atan2(x, -y) * 180 / Math.PI; return { a: a < 0 ? a + 360 : a, d: Math.sqrt(x * x + y * y) };
            }
            function apply(e) {
              var p = ang(e);
              if (drag === 'm') cur.m = (Math.round(p.a / 6 / ms) * ms) % 60;
              else { var hv = Math.round((p.a - cur.m * 0.5) / 30); hv = ((hv % 12) + 12) % 12; cur.h = hv === 0 ? 12 : hv; }
              draw();
            }
            svg.addEventListener('pointerdown', function (e) {
              if (done) return;
              var t = e.target.closest ? e.target.closest('[data-hand]') : null, p = ang(e);
              if (p.d > 96) return;
              drag = t ? t.getAttribute('data-hand') : (p.d < 50 ? 'h' : 'm');
              svg.classList.add('drag-' + drag);
              try { svg.setPointerCapture(e.pointerId); } catch (x) { /* */ }
              apply(e); e.preventDefault();
            });
            svg.addEventListener('pointermove', function (e) { if (drag) { apply(e); e.preventDefault(); } });
            function up() { drag = null; svg.classList.remove('drag-h', 'drag-m'); }
            svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
            stage.querySelector('.kk-handbtns').addEventListener('click', function (e) {
              var b = e.target.closest('[data-a]'); if (!b || done) return;
              var a = b.dataset.a;
              if (a === 'h+') cur.h = nx(cur.h); else if (a === 'h-') cur.h = cur.h === 1 ? 12 : cur.h - 1;
              else if (a === 'm+') cur.m = (cur.m + ms) % 60; else cur.m = (cur.m + 60 - ms) % 60;
              draw();
            });
            stage.querySelector('#kk-check').addEventListener('click', function () {
              if (done) return;
              var ok = cur.h === q.h && cur.m === q.m, r = api.answer(ok, digital(q.h, q.m) + ' – ' + phrase(q.h, q.m), svg);
              if (ok || r === 'next') {
                done = true; this.disabled = true;
                if (!ok) { cur = { h: q.h, m: q.m }; draw(); svg.classList.add('shown'); }
              } else {
                var hint = cur.m !== q.m ? S.t('Nézd meg a nagy mutatót (perc)!') : S.t('A nagy mutató jó! Most a kis mutatót (óra) nézd meg!');
                if (cur.m === q.m && q.m >= 30 && cur.h === nx(q.h)) hint = S.t('Vigyázz: „') + phrase(q.h, q.m) + S.t('” még ') + hword(q.h) + S.t(' óra után van, a kis mutató a ') + q.h + S.t(' és a ') + nx(q.h) + S.t(' között áll!');
                var fb = document.getElementById('kk-fb'); if (fb) fb.innerHTML += ' <small>' + esc(hint) + '</small>';
              }
            });
            draw();
          }
        },
        back: setup
      }, start);
    }
    setup();
  }

  /* ================= (d) pénz ================= */
  var COINS = [5, 10, 20, 50, 100, 200], NOTES = [500, 1000, 2000, 5000];
  function coinSvg(v, size) {
    var s = size || 56, r = { 5: 21, 10: 24, 20: 26, 50: 27, 100: 25, 200: 28 }[v] || 24, gold = v === 5 || v === 20;
    var fill = gold ? 'url(#kkg)' : 'url(#kks)', inner = '';
    if (v === 100) inner = '<circle cx="30" cy="30" r="' + (r - 7) + '" fill="url(#kkg)"/>';
    if (v === 200) { fill = 'url(#kkg)'; inner = '<circle cx="30" cy="30" r="' + (r - 7) + '" fill="url(#kks)"/>'; }
    return '<svg class="kk-coin" width="' + Math.round(s * r / 26) + '" height="' + Math.round(s * r / 26) + '" viewBox="' + (30 - r - 1) + ' ' + (30 - r - 1) + ' ' + (2 * r + 2) + ' ' + (2 * r + 2) + '" aria-label="' + v + S.t(' forintos érme">') +
      '<defs><radialGradient id="kkg" cx="35%" cy="30%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".6" stop-color="#e2b93b"/><stop offset="1" stop-color="#a87b12"/></radialGradient>' +
      '<radialGradient id="kks" cx="35%" cy="30%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#c4cad3"/><stop offset="1" stop-color="#858d99"/></radialGradient></defs>' +
      '<circle cx="30" cy="30" r="' + r + '" fill="' + fill + '" stroke="rgba(0,0,0,.35)" stroke-width="1.2"/>' + inner +
      '<circle cx="30" cy="30" r="' + (r - 3) + '" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1" stroke-dasharray="2 2"/>' +
      '<text x="30" y="' + (v >= 100 ? 33 : 34) + '" text-anchor="middle" font-size="' + (v >= 100 ? 15 : 17) + '" font-weight="800" fill="#3b2a00">' + v + '</text>' +
      '<text x="30" y="' + (v >= 100 ? 44 : 45) + '" text-anchor="middle" font-size="7" font-weight="700" fill="#3b2a00">FORINT</text></svg>';
  }
  function noteSvg(v) {
    var c = { 500: ['#b5385b', '#f6d3dc'], 1000: ['#2f62c9', '#d6e2fb'], 2000: ['#9a5a26', '#f2dfcb'], 5000: ['#7a4a9e', '#e9dcf3'] }[v] || ['#2f8a4c', '#d8f0de'];
    return '<svg class="kk-note" viewBox="0 0 120 60" aria-label="' + v + ' forintos bankjegy"><rect x="1" y="1" width="118" height="58" rx="5" fill="' + c[1] + '" stroke="' + c[0] + '" stroke-width="2"/>' +
      '<rect x="6" y="6" width="108" height="48" rx="3" fill="none" stroke="' + c[0] + '" stroke-width="1" stroke-dasharray="3 2"/>' +
      '<circle cx="92" cy="30" r="15" fill="' + c[0] + '" opacity=".25"/><circle cx="92" cy="30" r="9" fill="none" stroke="' + c[0] + '" stroke-width="1.5"/>' +
      '<text x="12" y="27" font-size="17" font-weight="800" fill="' + c[0] + '">' + v + '</text><text x="12" y="44" font-size="9" font-weight="700" fill="' + c[0] + '">FORINT</text></svg>';
  }
  function moneySvg(v) { return v >= 500 ? noteSvg(v) : coinSvg(v); }
  var PL = { 1: { max: 100, d: [5, 10, 20, 50, 100], pay: [100], items: [['🍬', 'cukorka'], ['🧽', S.t('radír')], ['🥨', 'perec'], ['🌟', 'matrica'], ['🥖', 'kifli']] },
    2: { max: 1000, d: [5, 10, 20, 50, 100, 200, 500, 1000], pay: [500, 1000], items: [['🍦', 'fagyi'], ['✏️', S.t('színes ceruza')], ['🧃', S.t('gyümölcslé')], ['🎈', 'lufi'], ['📒', S.t('füzet')], ['🍎', 'alma']] },
    3: { max: 5000, d: [10, 20, 50, 100, 200, 500, 1000, 2000, 5000], pay: [2000, 5000], items: [['⚽', 'labda'], ['📚', S.t('mesekönyv')], ['🧸', S.t('plüssmaci')], ['🎲', S.t('társasjáték')], ['🪁', S.t('sárkány')]] } };
  function decompose(sum, ds) { /* néhány érme/bankjegy, amelyek összege sum */
    var out = [], rest = sum, d = ds.slice().sort(function (a, b) { return b - a; });
    d.forEach(function (x) { while (rest >= x) { if (Math.random() < .25 && x > d[d.length - 1] && rest - x >= 0 && out.length) { break; } out.push(x); rest -= x; } });
    while (rest > 0) { var m = d.filter(function (x) { return x <= rest; })[0]; out.push(m); rest -= m; }
    if (out.length > 7) { out = []; rest = sum; d.forEach(function (x) { while (rest >= x) { out.push(x); rest -= x; } }); }
    return out;
  }
  function pagePenz(main) {
    var g = gameById('penz'), set = settings(), lv = +(set.pl || 1), mode = set.pmode || 'mix';
    function setup() {
      var root = shell(main, g, S.t('<div class="card kk-setup"><h2>1. Milyen játék legyen?</h2>') +
        seg('kk-mode', [['szamold', S.t('🔢 Mennyi pénz van itt?')], ['fizess', S.t('🛒 Fizess ki pontosan!')], ['vissza', S.t('🔄 Mennyi a visszajáró?')], ['mix', '🔀 Vegyesen']], mode) +
        S.t('<h2>2. Mekkora összegek?</h2>') + seg('kk-lv', [[1, '🪙 100 forintig'], [2, '💵 1000 forintig'], [3, '💰 5000 forintig']], lv) +
        S.t('<p class="kk-bestl" id="kk-bestl"></p><p><button type="button" class="btn primary kk-big kk-go" id="kk-go">▶ Irány a bolt!</button></p>') +
        '<div class="kk-money-row">' + COINS.map(function (v) { return coinSvg(v, 46); }).join('') + NOTES.slice(0, 3).map(noteSvg).join('') + '</div>' +
        S.t('<p class="muted">Magyarországon ma 5, 10, 20, 50, 100 és 200 forintos érme van, és 500, 1000, 2000, 5000, 10 000, 20 000 forintos bankjegy. ') +
        S.t('1 és 2 forintos érme 2008 óta nincs, ezért ha készpénzzel fizetünk, a végösszeget 0-ra vagy 5-re végződő összegre kerekítik. A játékban az árak ezért mindig 0-ra vagy 5-re végződnek.</p></div>'));
      function upd() { root.querySelector('#kk-bestl').innerHTML = bestLine('penz-' + mode + '-' + lv); }
      bindSeg(root, 'kk-mode', function (v) { mode = v; saveSet('pmode', v); upd(); });
      bindSeg(root, 'kk-lv', function (v) { lv = +v; saveSet('pl', lv); upd(); });
      root.querySelector('#kk-go').addEventListener('click', start);
      upd();
    }
    function price(L, lo) {
      var step = L.max <= 100 ? 5 : L.max <= 1000 ? 10 : 50, mn = Math.max(lo || step, step);
      return rnd(Math.ceil(mn / step), Math.floor((L.max - (L.max <= 100 ? 5 : 0)) / step)) * step;
    }
    function start() {
      var root = shell(main, g, ''), L = PL[lv];
      play(root, {
        game: 'penz', key: 'penz-' + mode + '-' + lv, label: S.t('Pénz számolása (') + ({ szamold: S.t('számold meg'), fizess: S.t('fizess pontosan'), vissza: S.t('visszajáró'), mix: 'vegyes' })[mode] + ', ' + L.max + ' Ft-ig)',
        n: 8, fast: [6000, 12000, 20000],
        make: function () {
          var m = mode === 'mix' ? pick(['szamold', 'fizess', 'vissza']) : mode, it = pick(L.items);
          if (m === 'szamold') { var sum = price(L, L.max <= 100 ? 15 : 60), parts = decompose(sum, L.d).sort(function (a, b) { return b - a; }); return { m: m, sum: sum, parts: parts }; }
          if (m === 'fizess') return { m: m, it: it, p: price(L, L.max <= 100 ? 15 : 100) };
          var pay = pick(L.pay), p; do { p = price(L, 5); } while (p >= pay);
          return { m: m, it: it, p: p, pay: pay, back: pay - p };
        },
        say: function (q) {
          if (q.m === 'szamold') return S.t('Mennyi pénz van itt összesen?');
          if (q.m === 'fizess') return 'A ' + q.it[1] + ' ' + q.p + S.t(' forint. Fizesd ki pontosan!');
          return 'A ' + q.it[1] + ' ' + q.p + ' forint. ' + q.pay + S.t(' forinttal fizetsz. Mennyi a visszajáró?');
        },
        render: function (q, stage, api) {
          var ft = function (v) { return fmt(v) + ' Ft'; };
          if (q.m === 'szamold') {
            stage.innerHTML = S.t('<div class="kk-qline"><span class="kk-big-q">Mennyi pénz van itt összesen?</span>') + readBtn('kk-s') + '</div><div class="kk-money-row big">' + q.parts.map(moneySvg).join('') + '</div>';
            var c = [q.sum + 5, q.sum - 5, q.sum + 10, q.sum - 10, q.sum + 50, q.sum - 50, q.sum + 100, q.sum - 100, q.sum + q.parts[q.parts.length - 1]].filter(function (x) { return x > 0 && x !== q.sum && x <= L.max * 1.2; });
            choices(stage, uniqOpts(q.sum, c, 4), q.sum, api, ft);
          } else if (q.m === 'vissza') {
            stage.innerHTML = '<div class="kk-qline"><span class="kk-big-q">' + q.it[0] + ' A ' + esc(q.it[1]) + S.t(' ára: ') + ft(q.p) + '</span>' + readBtn('kk-s') + '</div>' +
              S.t('<p class="kk-c kk-pay">Ezzel fizetsz: ') + moneySvg(q.pay) + S.t('</p><p class="kk-c"><b>Mennyi a visszajáró?</b></p>');
            var c2 = [q.back + 5, q.back - 5, q.back + 10, q.back - 10, q.back + 100, q.back - 100, q.pay - q.back, q.back + 50].filter(function (x) { return x > 0 && x !== q.back; });
            choices(stage, uniqOpts(q.back, c2, 4), q.back, api, ft);
          } else {
            var tray = [], done = false, showSum = lv < 3;
            stage.innerHTML = '<div class="kk-qline"><span class="kk-big-q">' + q.it[0] + ' A ' + esc(q.it[1]) + S.t(' ára: ') + ft(q.p) + '</span>' + readBtn('kk-s') + '</div>' +
              S.t('<p class="kk-c"><b>Fizesd ki pontosan!</b> Koppints a pénzekre, hogy a tálcára tedd. A tálcán koppintva visszaveheted.</p>') +
              S.t('<div class="kk-tray" id="kk-tray" aria-label="Tálca"><span class="muted">A tálca üres.</span></div>') +
              '<p class="kk-c">' + (showSum ? S.t('A tálcán: <b id="kk-sum">0 Ft</b>') : S.t('<small class="muted">Most fejben számolj – nem írjuk ki, mennyi van a tálcán!</small>')) + '</p>' +
              '<div class="kk-wallet" id="kk-wallet">' + L.d.map(function (v) { return '<button type="button" data-v="' + v + '" aria-label="' + v + ' forint">' + moneySvg(v) + '</button>'; }).join('') + '</div>' +
              S.t('<p class="kk-c"><button type="button" class="btn" id="kk-clear">🧹 Tálca ürítése</button> <button type="button" class="btn primary kk-big" id="kk-pay">💳 Fizetek!</button></p>');
            var trayEl = stage.querySelector('#kk-tray');
            function sum() { return tray.reduce(function (a, b) { return a + b; }, 0); }
            function paint() {
              trayEl.innerHTML = tray.length ? tray.map(function (v, i) { return '<button type="button" data-i="' + i + '" aria-label="' + v + S.t(' forint visszavétele">') + moneySvg(v) + '</button>'; }).join('') : S.t('<span class="muted">A tálca üres.</span>');
              var se = stage.querySelector('#kk-sum'); if (se) se.textContent = fmt(sum()) + ' Ft';
            }
            stage.querySelector('#kk-wallet').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b || done || tray.length >= 30) return; tray.push(+b.dataset.v); tray.sort(function (a, c) { return c - a; }); paint(); });
            trayEl.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b || done) return; tray.splice(+b.dataset.i, 1); paint(); });
            stage.querySelector('#kk-clear').addEventListener('click', function () { if (!done) { tray = []; paint(); } });
            stage.querySelector('#kk-pay').addEventListener('click', function () {
              if (done || !tray.length) return;
              var s = sum(), ok = s === q.p;
              var r = api.answer(ok, ft(q.p) + S.t(' (például: ') + bestWay(q.p, L.d) + ')', trayEl);
              if (ok || r === 'next') { done = true; this.disabled = true; }
              else { var fb = document.getElementById('kk-fb'); if (fb) fb.innerHTML += ' <small>' + (s > q.p ? 'Ez ' + fmt(s - q.p) + S.t(' forinttal több a kelleténél.') : S.t('Még ') + fmt(q.p - s) + S.t(' forint hiányzik.')) + '</small>'; }
            });
            paint();
          }
        },
        back: setup
      }, start);
    }
    setup();
  }
  function bestWay(p, ds) { /* a legkevesebb darabból álló kifizetés (mohó módszer – a forint címleteire ez a legjobb) */
    var out = [], rest = p; ds.slice().sort(function (a, b) { return b - a; }).forEach(function (d) { while (rest >= d) { out.push(d); rest -= d; } });
    return out.map(function (x) { return x; }).join(' + ');
  }

  /* ================= (e) törtek pizzával ================= */
  var FW = { 2: 'ketted', 3: 'harmad', 4: 'negyed', 5: S.t('ötöd'), 6: 'hatod', 8: 'nyolcad', 10: 'tized', 12: 'tizenketted' };
  var NW = ['nulla', 'egy', S.t('két'), S.t('három'), S.t('négy'), S.t('öt'), 'hat', S.t('hét'), 'nyolc', 'kilenc', S.t('tíz'), 'tizenegy', S.t('tizenkét')];
  function fracWord(k, n) { return NW[k] + ' ' + FW[n]; }
  function fracHtml(k, n) { return '<span class="kk-frac"><b>' + k + '</b><i>' + n + '</i></span>'; }
  function pizzaSvg(k, n, opt) {
    opt = opt || {};
    var cx = 100, cy = 100, R = 84, t = '<svg class="kk-pizza" viewBox="0 0 200 200" role="img" aria-label="Pizza ' + n + S.t(' szeletre vágva, ebből ') + k + S.t(' szelet színes">') +
      '<circle cx="100" cy="100" r="94" class="kk-plate"/>';
    for (var i = 0; i < n; i++) {
      var a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, on = i < k, extra = opt.extra && i >= k && i < k + opt.extra;
      var x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R, large = a1 - a0 > Math.PI ? 1 : 0;
      var d = n === 1 ? 'M100 16 A84 84 0 1 1 99.99 16 Z' : 'M100 100 L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A84 84 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z';
      t += '<path d="' + d + '" class="kk-slice' + (on ? ' on' : extra ? ' on2' : '') + '"/>';
      if (on || extra) {
        var am = (a0 + a1) / 2, rr = [0.45, 0.7];
        rr.forEach(function (f, j) { var aa = am + (j ? 0.18 : -0.12) * (8 / Math.max(n, 3)); t += '<circle cx="' + (cx + Math.cos(aa) * R * f).toFixed(1) + '" cy="' + (cy + Math.sin(aa) * R * f).toFixed(1) + '" r="' + (n > 6 ? 5 : 7) + '" class="kk-pep"/>'; });
      }
    }
    return t + '<circle cx="100" cy="100" r="84" class="kk-crust"/></svg>';
  }
  var TL = [['1', S.t('🍕 Könnyű')], ['2', S.t('🍕🍕 Közepes')], ['3', S.t('🍕🍕🍕 Nehéz')]];
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  /* tört-válaszlehetőségek: egyetlen helyes ÉRTÉK (pl. 2/4 nem lehet rossz válasz, ha 1/2 a helyes) */
  function fracOpts(right, cands, proper) {
    function val(s) { var p = String(s).split('/'); return +p[0] / +p[1]; }
    var rv = val(right), out = [right], vals = [rv];
    function ok(s) { var p = String(s).split('/'), v = val(s); return +p[0] > 0 && +p[1] > 0 && (!proper || +p[0] < +p[1]) && vals.every(function (x) { return Math.abs(x - v) > 1e-9; }); }
    shuffle(cands).forEach(function (c) { if (out.length < 4 && ok(c)) { out.push(c); vals.push(val(c)); } });
    for (var k = 0; out.length < 4 && k < 200; k++) { var d = rnd(2, 8), z = rnd(1, proper ? d - 1 : d) + '/' + d; if (ok(z)) { out.push(z); vals.push(val(z)); } }
    return shuffle(out);
  }
  function pageTortek(main) {
    var g = gameById('tortek'), set = settings(), lv = set.tl || '1', mode = set.tmode || 'mix';
    function setup() {
      var root = shell(main, g, S.t('<div class="card kk-setup"><div class="kk-setup-split"><div><h2>1. Milyen játék legyen?</h2>') +
        seg('kk-mode', [['mennyi', S.t('🔢 Mennyi a pizzából?')], ['nagyobb', S.t('⚖️ Melyik a nagyobb?')], ['osszead', S.t('➕ Adjuk össze!')], ['mix', '🔀 Vegyesen']], mode) +
        S.t('<h2>2. Milyen nehéz legyen?</h2>') + seg('kk-lv', TL, lv) +
        S.t('<p class="kk-bestl" id="kk-bestl"></p><p><button type="button" class="btn primary kk-big kk-go" id="kk-go">▶ Jöhet a pizza!</button></p></div>') +
        '<div class="kk-cl-help">' + pizzaSvg(3, 8) + S.t('<p>Ezt a pizzát <b>8</b> egyforma szeletre vágtuk, és <b>3</b> szelet a miénk: ez a pizza ') + fracHtml(3, 8) + S.t(' része, vagyis <i>három nyolcada</i>.</p>') +
        S.t('<p class="muted">A vonal alatti szám (nevező) mondja meg, hány egyforma részre vágtuk. A vonal feletti szám (számláló) azt, hogy hány részt veszünk.</p></div></div></div>'));
      function upd() { root.querySelector('#kk-bestl').innerHTML = bestLine('tort-' + mode + '-' + lv); }
      bindSeg(root, 'kk-mode', function (v) { mode = v; saveSet('tmode', v); upd(); });
      bindSeg(root, 'kk-lv', function (v) { lv = v; saveSet('tl', v); upd(); });
      root.querySelector('#kk-go').addEventListener('click', start);
      upd();
    }
    function dens() { return lv === '1' ? [2, 3, 4] : lv === '2' ? [2, 3, 4, 6, 8] : [3, 4, 5, 6, 8, 10, 12]; }
    function start() {
      var root = shell(main, g, '');
      play(root, {
        game: 'tortek', key: 'tort-' + mode + '-' + lv, label: S.t('Törtek pizzával (') + ({ mennyi: S.t('mennyi a pizzából'), nagyobb: S.t('melyik a nagyobb'), osszead: S.t('összeadás'), mix: 'vegyes' })[mode] + ')',
        n: 10, fast: [5000, 10000, 16000],
        make: function () {
          var m = mode === 'mix' ? pick(['mennyi', 'nagyobb', 'osszead']) : mode, D = dens(), n, k;
          if (m === 'mennyi') { n = pick(D); k = rnd(1, n - 1); return { m: m, n: n, k: k }; }
          if (m === 'osszead') { n = pick(D.filter(function (x) { return x >= 3; })); var a = rnd(1, n - 1), b = rnd(1, n - a); return { m: m, n: n, a: a, b: b }; }
          var A, B, kind = lv === '1' ? 'same' : lv === '2' ? pick(['same', 'unit', 'num']) : pick(['same', 'unit', 'num', 'eq', 'mix']);
          if (kind === 'same') { n = pick(D); var x = rnd(1, n - 1), y; do { y = rnd(1, n - 1); } while (y === x && n > 2); if (y === x) { n = 4; x = 1; y = 3; } A = [x, n]; B = [y, n]; }
          else if (kind === 'unit') { var p = shuffle(D).slice(0, 2); A = [1, p[0]]; B = [1, p[1]]; }
          else if (kind === 'num') { var q2 = shuffle(D.filter(function (d) { return d >= 3; })).slice(0, 2), nu = rnd(1, Math.min(q2[0], q2[1]) - 1); A = [nu, q2[0]]; B = [nu, q2[1]]; if (q2[0] === q2[1]) { A = [1, 3]; B = [1, 4]; } }
          else if (kind === 'eq') { var e = pick([[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 4, 2, 8], [3, 4, 6, 8], [1, 2, 5, 10], [1, 5, 2, 10], [1, 3, 4, 12], [1, 4, 3, 12], [2, 3, 8, 12]]); A = [e[0], e[1]]; B = [e[2], e[3]]; if (Math.random() < .5) { var t = A; A = B; B = t; } }
          else { var u, v; do { u = [rnd(1, 5), pick([3, 4, 6, 8])]; v = [rnd(1, 5), pick([3, 4, 6, 8])]; } while (u[0] >= u[1] || v[0] >= v[1] || u[0] * v[1] === v[0] * u[1]); A = u; B = v; }
          if (A[0] === B[0] && A[1] === B[1]) { A = [1, 2]; B = [1, 4]; }
          var cmp = A[0] * B[1] - B[0] * A[1];
          return { m: m, A: A, B: B, r: cmp > 0 ? 'bal' : cmp < 0 ? 'jobb' : 'egy' };
        },
        say: function (q) {
          if (q.m === 'mennyi') return S.t('Mekkora része a pizzának a szalámis rész?');
          if (q.m === 'osszead') return fracWord(q.a, q.n) + S.t(' meg ') + fracWord(q.b, q.n) + S.t(', az mennyi?');
          return S.t('Melyik a nagyobb: ') + fracWord(q.A[0], q.A[1]) + S.t(', vagy ') + fracWord(q.B[0], q.B[1]) + '?';
        },
        render: function (q, stage, api) {
          var fh = function (s) { var p = String(s).split('/'); return fracHtml(p[0], p[1]); };
          if (q.m === 'mennyi') {
            stage.innerHTML = S.t('<div class="kk-qline"><span class="kk-big-q">Mekkora része a pizzának a szalámis rész?</span>') + readBtn('kk-s') + '</div><div class="kk-clockbox">' + pizzaSvg(q.k, q.n) + '</div>';
            var right = q.k + '/' + q.n, c = [(q.n - q.k) + '/' + q.n, q.k + '/' + (q.n + 1), (q.k + 1) + '/' + q.n, (q.k - 1) + '/' + q.n, q.n + '/' + q.k, q.k + '/' + (q.n * 2), (q.k + 1) + '/' + (q.n + 2)];
            choices(stage, fracOpts(right, c, true), right, api, fh);
          } else if (q.m === 'osszead') {
            var s = q.a + q.b, rt = s + '/' + q.n;
            stage.innerHTML = '<div class="kk-qline"><span class="kk-big-q">' + fracHtml(q.a, q.n) + ' + ' + fracHtml(q.b, q.n) + ' = ?</span>' + readBtn('kk-s') + '</div>' +
              '<div class="kk-pizzas"><div>' + pizzaSvg(q.a, q.n) + '</div><b>+</b><div>' + pizzaSvg(q.b, q.n) + '</div></div>' +
              S.t('<p class="muted kk-c">Ugyanakkora szeletek: csak meg kell számolni, összesen hány szelet lesz!</p>');
            var c3 = [s + '/' + (q.n * 2), (s + 1) + '/' + q.n, (s - 1) + '/' + q.n, q.a + '/' + q.n, q.b + '/' + q.n, s + '/' + (q.n + 1)];
            choices(stage, fracOpts(rt, c3, false), rt, {
              answer: function (ok, r, el) {
                var res = api.answer(ok, r, el);
                if (ok || res === 'next') { var g2 = gcd(s, q.n), wrap = stage.querySelector('.kk-pizzas'); wrap.insertAdjacentHTML('beforeend', '<b>=</b><div>' + pizzaSvg(q.a, q.n, { extra: q.b }) + '</div>'); if (g2 > 1 && s !== q.n) wrap.insertAdjacentHTML('afterend', S.t('<p class="kk-c muted">Tudtad? ') + fracHtml(s, q.n) + S.t(' ugyanannyi, mint ') + fracHtml(s / g2, q.n / g2) + '.</p>'); if (s === q.n) wrap.insertAdjacentHTML('afterend', S.t('<p class="kk-c">🎉 Ez egy egész pizza!</p>')); }
                return res;
              }
            }, fh);
          } else {
            stage.innerHTML = S.t('<div class="kk-qline"><span class="kk-big-q">Melyik a nagyobb?</span>') + readBtn('kk-s') + '</div>' +
              '<div class="kk-pizzas"><div>' + pizzaSvg(q.A[0], q.A[1]) + '<p class="kk-c">' + fracHtml(q.A[0], q.A[1]) + '</p></div><b>?</b><div>' + pizzaSvg(q.B[0], q.B[1]) + '<p class="kk-c">' + fracHtml(q.B[0], q.B[1]) + '</p></div></div>';
            var lab = { bal: S.t('⬅ A bal oldali'), egy: S.t('🟰 Egyformák'), jobb: S.t('A jobb oldali ➡') };
            choices(stage, ['bal', 'egy', 'jobb'], q.r, api, function (x) { return lab[x]; });
          }
        },
        back: setup
      }, start);
    }
    setup();
  }

  /* ================= választó (hub) ================= */
  function pageHub(main) {
    var b = bestAll(), stars = +S.store.get('szamolas.csillag', 0) || 0, uni = S.level === 'egyetem';
    function gb(id) { var m = 0, st = 0; Object.keys(b).forEach(function (k) { if (k.indexOf(id === 'fejszamolas' ? 'fej-' : id === 'tortek' ? 'tort-' : id + '-') === 0) { if (b[k].s > m) m = b[k].s; st = Math.max(st, b[k].st || 0); } }); return m ? '🏆 ' + fmt(m) + S.t(' pont ') + new Array(st + 1).join('⭐') : S.t('Még nem játszottad'); }
    main.innerHTML = crumbs(S.t('Számolás játszva')) +
      '<div class="kk-page"><section class="kk-hero">' + (S.kabala ? '<span class="mt-kabala">' + S.kabala('koszon', 104) + '</span>' : '') + S.t('<h1>🧮 Számolás játszva</h1><p class="lead">Szorzótábla, fejszámolás, óra, pénz és pizzatörtek – játékosan, 6–10 éveseknek. Minden jó válasz pontot és csillagot ér!</p>') +
      '<div class="kk-jar"><span class="kk-jar-ico">🫙</span><span><b>' + fmt(stars) + S.t(' ⭐</b><small>csillag a befőttesüvegben</small></span></div>') +
      (ttsOk ? '<label class="kk-tts"><input type="checkbox" id="kk-auto"' + (autoRead() ? ' checked' : '') + S.t('> 🔊 Olvassa fel a kérdéseket magától</label>') : '') + '</section>' +
      '<div class="kk-games">' + GAMES.map(function (g) {
        return '<a class="kk-game" href="#/szamolas/' + g.id + '" style="--kk:' + g.col + '"><span class="ico">' + g.ico + '</span><b>' + esc(g.title) + '</b><small>' + esc(g.sub) + '</small><em>' + gb(g.id) + '</em></a>'; }).join('') + '</div>' +
      (S.routes && S.routes.mesek ? S.t('<p style="margin-top:18px"><a class="btn" href="#/mesek">📖 Felfedező mesék – interaktív történetek →</a></p>') : '') +
      '<details class="card pad kk-parent"' + (uni ? ' open' : '') + S.t('><summary><b>👪 Szülőknek, tanítóknak</b></summary>') +
      S.t('<ul><li><b>Pontozás:</b> elsőre jó válasz 100 pont + gyorsasági bónusz (10–50), másodikra jó válasz 50 pont. Rossz válasznál nincs levonás – a hibából tanulni lehet.</li>') +
      S.t('<li><b>Csillagok:</b> 10 kérdésből 9 jó = 3 ⭐, 7 jó = 2 ⭐, 4 jó = 1 ⭐. A gyorsasági körben 20 / 12 / 5 jó válasz.</li>') +
      S.t('<li><b>Szorzótábla:</b> érdemes a 2-es, 5-ös és 10-es sorral kezdeni, majd a 3-as, 4-es, 9-es jön; a 6-os, 7-es, 8-as a legnehezebb. A „pöttyös” segítség a szorzást ismételt összeadásként mutatja.</li>') +
      S.t('<li><b>Óra:</b> a magyar „negyed / fél / háromnegyed” a következő órára utal (3:30 = fél négy) – ez a leggyakoribb hiba, ezért a játék külön figyelmeztet rá.</li>') +
      S.t('<li><b>Pénz:</b> a valódi forintcímletekkel dolgozunk; a „fizess pontosan” feladatban több helyes megoldás is van – bármelyik pontos kifizetés jó.</li>') +
      S.t('<li><b>Törtek:</b> előbb azonos nevezőjű törteket hasonlítsunk és adjunk össze; a nehéz szinten jönnek az egyenlő értékű törtek (pl. ½ = 2/4).</li>') +
      S.t('<li>Minden eredmény csak ezen az eszközön marad. Ha a gyerek osztályterembe lépett be, a kör végeredménye oda is bekerül.</li></ul></details></div>');
    var ab = main.querySelector('#kk-auto'); if (ab) ab.addEventListener('change', function () { S.store.set('kicsi.felolvas', ab.checked); });
  }

  S.addRoute('szamolas', { title: S.t('Számolás játszva'), nav: '', page: function (main, rest) {
    hush();
    var id = rest && rest[0];
    if (!id) { pageHub(main); return; }
    var map = { szorzo: pageSzorzo, fejszamolas: pageFej, ora: pageOra, penz: pagePenz, tortek: pageTortek };
    if (!map[id]) return false;
    map[id](main);
  } });
  /* tesztekhez */
  S.kicsi.szamolas = { phrase: phrase, bestWay: bestWay, fracWord: fracWord, games: GAMES };
})();
