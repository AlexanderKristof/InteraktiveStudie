/* MiTudi – ⚔️ Párbaj mód.
 * 1) Egy eszközön, két játékos egymással szemben: középen a kérdés, mindkét oldalon saját válaszgombok.
 *    Mindketten válaszolnak minden kérdésre (kérdésenként PSEC mp); helyes válasz 800 pont + legfeljebb 160 gyorsasági bónusz.
 * 2) Kihívás linkkel: ugyanaz a kérdéssor (seed) mindenkinek, ugyanígy pontozva; a végén az eredmény megosztható szövegként.
 * Félrekattintás-védelem (S.kattintas, a párbajszoba és a heti kihívás is ezt használja): koppintásra a válasz csak
 * kijelölődik, 2 mp-ig módosítható, ugyanarra koppintva azonnal elküldhető; új kérdés után az első 300 ms koppintása nem számít.
 * A pont a VÉGLEGES válasz utolsó kijelölésének idejével számol (a 2 mp-es várakozás nem büntet).
 * Kör végén „Ezeket rontottad el” lista + „🔁 Hibásak újra” gyakorlás (S.hibalista); a hibák a Mai ismétlésbe kerülnek (S.srsRecord).
 * Útvonal: #/parbaj  ·  #/parbaj?c=<kód> (kihívás) */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function rng(seed) { var x = seed >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* gid: tantárgy / kurzus azonosítója, vagy „L:alt” stb. – egy szint összes tantárgya vegyesen (js/szintek.js) */
  function pool(gid, stable) {
    var out = [], lv = /^L:/.test(gid || '') ? gid.slice(2) : null;
    S.testGroups().forEach(function (g) {
      if (lv ? !S.szintek.inLevel(g, lv) : gid && g.id !== gid) return;
      g.topics.forEach(function (t) { t.questions.forEach(function (q) { if (q.options && q.options.length === 4 && !(stable && /^g-/.test(String(q.id)))) out.push({ q: q, g: g, t: t }); }); });
    });
    /* stabil sorrend a seedhez: teljes kulcs (azonos azonosító / szöveg esetén a tantárgy és a téma dönt), sosem „véletlen” */
    out.forEach(function (x) { x.key = String(x.q.id || x.q.q) + '\u0001' + x.g.id + '/' + x.t.id + '\u0001' + x.q.q; });
    out.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
    return out;
  }
  function pick(gid, n, seed, stable) { var r = rng(seed); return shuf(pool(gid, stable), r).slice(0, n).map(function (it) { return { it: it, opts: shuf(it.q.options.map(function (t, k) { return { t: t, ok: k === it.q.answer }; }), r) }; }); }
  /* ---- 2. változatú kihívás-link (v: 2): mindenkinek ugyanaz a sor, a felület nyelvétől és az új kérdésektől függetlenül ----
   * a MAGYAR bankból (angolul a meglévő fordítással jelenik meg), tartalomalapú azonosítóval (magyar kérdés + helyes
   * válasz hash-e) és rendezvous hashinggel: a kérdés pontszáma hash(seed|téma|azonosító), a legnagyobb n nyer;
   * az opciók sorrendje hash(seed|azonosító|opció). Egy új kérdés csak akkor kerül be, ha a saját pontszáma bekerül. */
  function hsh(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) % 4294967296; } return h >>> 0; }
  function huQ(q) { return q && q._hu ? { q: q._hu.q, options: q._hu.options, answer: q.answer } : q; }
  function huGroups() { var L = S.lang; if (!L || L === 'hu') return S.testGroups(); S.lang = 'hu'; try { return S.testGroups(); } finally { S.lang = L; } }
  function pool2(gid) {
    var out = [], seen = {}, lv = /^L:/.test(gid || '') ? gid.slice(2) : null;
    huGroups().forEach(function (g) {
      if (lv ? !S.szintek.inLevel(g, lv) : gid && g.id !== gid) return;
      g.topics.forEach(function (t) { t.questions.forEach(function (q) {
        var h = huQ(q); if (!h.options || h.options.length !== 4 || /^g-/.test(String(q.id)) || typeof q.answer !== 'number' || h.options[q.answer] == null) return;
        var s0 = String(h.q).trim() + '\u0002' + String(h.options[q.answer]).trim(), id = hsh(s0).toString(36) + hsh(s0 + '\u0001').toString(36);
        if (seen[id]) return; seen[id] = 1; out.push({ id: id, q: q, g: g, t: t });
      }); });
    });
    return out;
  }
  function shownQ(it) {
    var q = it.q; if (!S.lang || S.lang === 'hu' || q._hu) return q;
    var tr = S.qTr ? S.qTr(it.g.id, it.t.id, q) : null;
    return tr && tr.options && tr.options.length === q.options.length ? tr : q;
  }
  function pick2(gid, n, seed) {
    var sd = String(seed >>> 0) + '|' + (gid || '');
    return pool2(gid).map(function (it) { return { it: it, h: hsh(sd + '|' + it.id) }; })
      .sort(function (a, b) { return b.h - a.h || (a.it.id < b.it.id ? -1 : 1); }).slice(0, n).map(function (x) {
        var it = x.it, dq = shownQ(it), ord = [0, 1, 2, 3].sort(function (a, b) { return hsh(sd + '|' + it.id + '|' + a) - hsh(sd + '|' + it.id + '|' + b) || a - b; });
        /* a megjelenítéshez a kérdés a felület nyelvén (a helyes index a magyarból jön, az opciók sorrendje azonos) */
        return { it: { q: dq, g: it.g, t: it.t }, opts: ord.map(function (k) { return { t: dq.options[k], ok: k === it.q.answer }; }) };
      });
  }
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, ''); }
  function dec(s) {
    var c; try { c = JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; }
    if (!c || typeof c !== 'object') return null;
    /* a link bárhonnan jöhet: csak ellenőrzött, korlátozott értékek mennek tovább */
    return { n: Math.max(1, Math.min(30, parseInt(c.n, 10) || 10)), s: c.s >>> 0, g: typeof c.g === 'string' ? c.g.slice(0, 200) : '', f: String(c.f == null ? '' : c.f).slice(0, 30), v: +c.v === 2 ? 2 : 1 };
  }
  /* Futó játék időzítői: minden késleltetés a later()-en át megy, így a stopAll() (Kilépés, újrarajzolás,
   * más oldalra navigálás) egyszerre leállítja őket, és a már elindult visszahívások sem futnak le (gen). */
  var timers = [], gen = 0;
  function later(fn, ms) { var g = gen, id = setTimeout(function () { timers = timers.filter(function (x) { return x !== id; }); if (g === gen) fn(); }, ms); timers.push(id); return id; }
  function stopAll() { gen++; timers.forEach(function (id) { clearTimeout(id); }); timers = []; }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', function () { if (!/^#\/parbaj(\?|$)/.test(location.hash || '')) stopAll(); }); /* a #/parbaj újrarajzolása maga állít le */
  /* ✕ Kilépés: játék leállítása, vissza a párbaj kezdőképernyőjére (ha már ott a cím, hash-váltás nélkül rajzolja újra) */
  /* ✕ Kilépés meccs közben: megerősítés (élő teszt: azonnal kiléptetett, a meccs elveszett) */
  function askQuit(main) {
    var msg = S.t('Biztosan kilépsz? A mostani meccs eredménye elvész, a beállításaid megmaradnak.');
    if (S.megerosit) S.megerosit(msg, S.t('✕ Kilépés'), function (ok) { if (ok) quit(main); });
    else if (window.confirm(msg)) quit(main);
  }
  function quit(main) {
    stopAll();
    if ((location.hash || '').replace(/\?.*$/, '') === '#/parbaj' && !/[?&]c=/.test(location.hash)) { setup(main); try { window.scrollTo(0, 0); } catch (e) { /* nem baj */ } }
    else location.hash = '#/parbaj';
  }
  /* ---------- közös: félrekattintás-védelem és pontozás (párbaj, párbajszoba, heti kihívás) ---------- */
  var KV = S.kattintas = {
    WIN: 2000, GUARD: 300,
    RULE: S.t('A válasz 2 másodpercig módosítható – ugyanarra koppintva azonnal elküldöd.'),
    /* helyes válasz 800 pont + legfeljebb 160 gyorsasági bónusz: az első 3 mp-ben teljes, a határidőig nullára fogy (tízesre kerekítve) */
    points: function (ok, ms, sec) {
      if (!ok) return 0;
      var lim = sec * 1000, f = Math.max(0, Math.min(1, (lim - ms) / Math.max(1, lim - 3000)));
      return 800 + Math.round(16 * f) * 10;
    },
    /* a kijelölt gomb jelölése: „kijelölve” címke + fogyó csík (a csík az eltelt időtől folytatódik, ha újrarajzoltuk) */
    mark: function (btns, k, at) {
      [].forEach.call(btns || [], function (b) {
        var on = k != null && +b.dataset.k === k;
        [].slice.call(b.querySelectorAll('.kv-tag, .kv-bar')).forEach(function (e) { e.parentNode.removeChild(e); });
        b.classList.toggle('kv-sel', on); b.setAttribute('aria-pressed', String(on));
        if (on) b.insertAdjacentHTML('beforeend', KV.tag(at));
      });
    },
    tag: function (at) {
      var d = Math.max(0, Math.min(KV.WIN, Date.now() - (at || Date.now())));
      return '<span class="kv-tag">' + S.t('kijelölve') + '</span><i class="kv-bar" aria-hidden="true" style="animation-delay:-' + d + 'ms"></i>';
    },
    /* egy játékos válaszablaka. o: { buttons: fn() → a játékos gombjai, commit: fn(k, at) – at: az utolsó kijelölés ideje,
     *   later: fn(f, ms) (alap: setTimeout) }. tap(k): 'guard' | 'sel' | 'commit' | 'done' */
    win: function (o) {
      var k = null, at = 0, id = null, shown = Date.now(), done = false;
      function later(f, ms) { return o.later ? o.later(f, ms) : setTimeout(f, ms); }
      function fire() { if (done || k == null) return; var kk = k, a = at; done = true; clearTimeout(id); id = null; o.commit(kk, a); }
      return {
        tap: function (kk) {
          if (done) return 'done';
          if (Date.now() - shown < KV.GUARD) return 'guard';
          if (k === kk) { fire(); return 'commit'; }
          k = kk; at = Date.now(); clearTimeout(id); id = later(fire, KV.WIN); KV.mark(o.buttons(), k, at);
          return 'sel';
        },
        flush: function () { if (k != null) fire(); return done; }, /* lejárt az idő: a kijelölt válasz számít */
        stop: function () { done = true; clearTimeout(id); id = null; },
        remark: function () { if (!done && k != null) KV.mark(o.buttons(), k, at); },
        pending: function () { return done ? null : k; }
      };
    }
  };
  function num(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); }

  /* ---------- közös: „Ezeket rontottad el” + „🔁 Hibásak újra” ----------
   * S.hibalista(el, items, o): items = [{ q, o: [opciók], a: helyes index, x: magyarázat, your: választott index (−1: nem válaszolt),
   *   note: saját sor HTML-ben (pl. két játékosnál) }]; o.title, o.srs (false: nem kerültek a Mai ismétlésbe). A gyakorló kör nem számít pontba, és nem kerül a ranglistára. */
  S.hibalista = function (el, items, o) {
    o = o || {};
    if (!el) return;
    if (!items || !items.length) { el.innerHTML = '<p class="kv-hib-ok">' + S.t('🎯 Egyet sem rontottál el – szép munka!') + '</p>'; return; }
    function list() {
      el.innerHTML = '<section class="kv-hib"><h2>' + esc(o.title || S.t('❌ Ezeket rontottad el')) + ' <small class="muted">(' + items.length + ')</small></h2><ol class="kv-hlist">' + items.map(function (it) {
        var your = it.note != null ? it.note : it.your >= 0 && it.o[it.your] != null ? '<span class="kv-your">' + S.t('✘ A te válaszod:') + ' ' + S.inline(String(it.o[it.your])) + '</span>' : '<span class="kv-your">' + S.t('⏰ Nem érkezett válasz.') + '</span>';
        return '<li><p class="kv-hq">' + S.inline(String(it.q)) + '</p><p class="kv-hl">' + your + '<span class="kv-right">' + S.t('✔ Helyes:') + ' <b>' + S.inline(String(it.o[it.a])) + '</b></span></p>' +
          (it.x ? '<p class="kv-hx">' + S.inline(String(it.x)) + '</p>' : '') + '</li>';
      }).join('') + '</ol><p class="kv-hbtns"><button type="button" class="btn primary kv-again">' + S.t('🔁 Hibásak újra') + '</button><small class="muted">' + S.t('Gyakorló kör csak ezekből a kérdésekből – nem számít pontba.') + (o.srs === false ? '' : ' ' + S.t('A hibás kérdések a') + ' <a href="#/ismetles">' + S.t('Mai ismétlésbe') + '</a> ' + S.t('is bekerültek.')) + '</small></p></section>';
      el.querySelector('.kv-again').addEventListener('click', function () { practice(0, 0); });
    }
    function practice(i, ok) {
      if (i >= items.length) {
        el.innerHTML = '<div class="kv-prac kv-pend"><h2>' + S.t('🔁 Gyakorlás vége') + '</h2><p><b>' + ok + ' / ' + items.length + '</b> ' + S.t('jó válasz. Ez gyakorlás volt – nem számít pontba.') + '</p>' +
          '<p class="kv-hbtns"><button type="button" class="btn kv-re">' + S.t('🔁 Még egyszer') + '</button><button type="button" class="btn primary kv-back">' + S.t('← Vissza a listához') + '</button></p></div>';
        el.querySelector('.kv-re').addEventListener('click', function () { practice(0, 0); });
        el.querySelector('.kv-back').addEventListener('click', list);
        return;
      }
      var it = items[i], shown = Date.now(), done = false;
      el.innerHTML = '<div class="kv-prac"><div class="kv-ptop"><span class="chip">' + S.t('🔁 Gyakorlás · nem számít pontba') + '</span><span class="muted">' + (i + 1) + ' / ' + items.length + '</span></div>' +
        '<p class="kv-pq">' + S.inline(String(it.q)) + '</p><div class="kv-popts">' + it.o.map(function (t, k) { return '<button type="button" class="kv-popt" data-k="' + k + '">' + S.inline(String(t)) + '</button>'; }).join('') + '</div>' +
        '<div class="kv-pfb" aria-live="polite"></div><p class="kv-hbtns"><button type="button" class="btn sm kv-back">' + S.t('✕ Gyakorlás vége') + '</button></p></div>';
      el.querySelector('.kv-back').addEventListener('click', list);
      [].forEach.call(el.querySelectorAll('.kv-popt'), function (b) {
        b.addEventListener('click', function () {
          if (done || Date.now() - shown < KV.GUARD) return;
          done = true;
          var k = +b.dataset.k, good = k === it.a;
          [].forEach.call(el.querySelectorAll('.kv-popt'), function (z) { z.disabled = true; if (+z.dataset.k === it.a) z.classList.add('ok'); });
          if (!good) b.classList.add('bad');
          el.querySelector('.kv-pfb').innerHTML = '<p class="kv-pres ' + (good ? 'ok' : 'bad') + '"><b>' + (good ? S.t('✔ Most jó!') : S.t('✘ Még nem.')) + '</b>' + (it.x ? ' ' + S.inline(String(it.x)) : '') + '</p>' +
            '<p><button type="button" class="btn primary kv-next">' + (i + 1 < items.length ? S.t('Következő →') : S.t('Eredmény')) + '</button></p>';
          var nx = el.querySelector('.kv-next'); nx.addEventListener('click', function () { practice(i + 1, ok + (good ? 1 : 0)); });
          try { nx.focus({ preventScroll: true }); } catch (e) { /* régi böngésző */ }
        });
      });
      if (el.scrollIntoView && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
    }
    list();
  };
  /* a párbaj kérdéséből (x = { it, opts }) hibalista-elem */
  function missItem(x, your, note) {
    var a = -1; x.opts.forEach(function (o, k) { if (o.ok) a = k; });
    return { q: x.it.q.q, o: x.opts.map(function (o) { return o.t; }), a: a, x: x.it.q.explain || '', your: your, note: note };
  }
  function srs(x) { if (S.srsRecord) S.srsRecord(x.it.q, false, { label: x.it.g.title + ' – ' + x.it.t.title, href: x.it.t.href }); }
  var PSEC = 30; /* gondolkodási idő kérdésenként (mindkét módban) */
  /* a mentett beállítás; ha a témát még sosem választotta ki maga a játékos, az alap: iskolai vegyes / a kezdőlapi szint */
  function settings() {
    var sv = S.store.get('parbaj.beall', null) || {}, def = S.szintek.defaultSpec ? S.szintek.defaultSpec() : 'L:isk';
    var own = sv.gu === true || (sv.gu == null && typeof sv.g === 'string'); /* régi mentés (gu nélkül): nem írjuk felül */
    return { g: own ? sv.g : def, gu: own, n: sv.n || 10, a: sv.a && sv.a !== 'Anna' ? sv.a : S.t('1. játékos'), b: sv.b && sv.b !== 'Bence' ? sv.b : S.t('2. játékos') }; /* semleges alapnevek (a régi „Anna” / „Bence” alapértéket is lecseréljük) */
  }
  function groupSelect(cur) {
    return '<select id="pb-g"><option value="">' + S.t('🎲 Vegyes – az egész tananyagból') + '</option>' + S.szintek.levelOptions(cur) + '<optgroup label="' + S.esc(S.t('Tantárgy vagy kurzus')) + '">' + S.testGroups().map(function (g) {
      return '<option value="' + g.id + '"' + (g.id === cur ? ' selected' : '') + '>' + esc(g.icon + ' ' + g.title) + '</option>'; }).join('') + '</optgroup></select>';
  }

  S.addRoute('parbaj', { title: S.t('Párbaj'), nav: 'teszt', page: function (main, rest, params) {
    stopAll();
    if (params && params.c) { var c = dec(params.c); if (c) return challenge(main, c); }
    setup(main);
    return true;
  } });

  /* ---------- kezdőképernyő ---------- */
  function setup(main) {
    stopAll();
    var st = settings();
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/teszt">' + S.t('Tesztközpont') + '</a><span>›</span><span>' + S.t('Párbaj') + '</span></nav>' +
      '<h1>' + S.t('⚔️ Párbaj') + '</h1><p class="lead">' + S.t('Ki tud többet? Válassz témát, és mérkőzzetek meg egymással!') + '</p>' +
      '<p><a class="btn" href="#/szoba">' + S.t('🌐 Online, távoli barátokkal: Párbajszoba →') + '</a></p>' +
      '<div class="pb-setup card pad"><label class="pw-f"><span>' + S.t('Téma') + '</span>' + groupSelect(st.g) + '</label>' +
      '<label class="pw-f"><span>' + S.t('Kérdések száma') + '</span><select id="pb-n">' + [5, 10, 15, 20].map(function (n) { return '<option' + (n === st.n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
      '<div class="pb-modes"><div class="card pad"><h2>' + S.t('👥 Egy eszközön, egymás ellen') + '</h2><p class="muted">' + S.t('Üljetek egymással szemben (vagy egymás mellé), a képernyő két fele az egyik és a másik játékosé. Mindketten válaszoltok minden kérdésre (kérdésenként {s} mp). Helyes válasz: 800 pont + legfeljebb 160 gyorsasági bónusz – a pontosság számít a legtöbbet.', { s: PSEC }) + ' ' + KV.RULE + '</p>' +
      '<div class="pw-grid"><label class="pw-f"><span>' + S.t('1. játékos') + '</span><input id="pb-a" value="' + esc(st.a) + '"></label><label class="pw-f"><span>' + S.t('2. játékos') + '</span><input id="pb-b" value="' + esc(st.b) + '"></label></div>' +
      '<label class="muted" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="pb-flip" checked> ' + S.t('szemben ülünk (a felső fél fejjel lefelé)') + '</label>' +
      '<p><button type="button" class="btn primary" id="pb-start">' + S.t('⚔️ Párbaj indítása') + '</button></p></div>' +
      '<div class="card pad"><h2>' + S.t('🔗 Kihívás linkkel') + '</h2><p class="muted">' + S.t('Mindenki ugyanazt a kérdéssort kapja, a saját eszközén. Helyes válasz: 800 pont + legfeljebb 160 gyorsasági bónusz. A végén megoszthatjátok az eredményt, és kiderül, ki nyert.') + ' ' + KV.RULE + '</p>' +
      '<label class="pw-f"><span>A neved</span><input id="pb-me" value="' + esc(st.a) + '"></label>' +
      '<p><button type="button" class="btn" id="pb-link">' + S.t('🔗 Kihívás-link készítése') + '</button></p><div id="pb-linkout"></div></div></div></div>';
    if (S.searchableSelect) S.searchableSelect(main.querySelector('#pb-g'), S.t('🔎 Keresd a tantárgyat vagy kurzust…'));
    function cfg() {
      var gv = main.querySelector('#pb-g').value;
      var c = { g: gv, gu: st.gu || gv !== st.g, n: +main.querySelector('#pb-n').value, a: main.querySelector('#pb-a').value || S.t('1. játékos'), b: main.querySelector('#pb-b').value || S.t('2. játékos') };
      S.store.set('parbaj.beall', c); st.gu = c.gu; st.g = gv; return c;
    }
    main.querySelector('#pb-start').addEventListener('click', function () {
      var c = cfg(); if (pool(c.g).length < 4) { alert('Ehhez a témához kevés a kérdés.'); return; }
      duel(main, c, main.querySelector('#pb-flip').checked);
    });
    main.querySelector('#pb-link').addEventListener('click', function () {
      var c = cfg(), code = enc({ v: 2, g: c.g, n: Math.max(1, Math.min(c.n, pool2(c.g).length)), s: Math.floor(Math.random() * 1e9), f: main.querySelector('#pb-me').value || '' });
      var url = location.href.split('#')[0] + '#/parbaj?c=' + code;
      main.querySelector('#pb-linkout').innerHTML = '<input readonly value="' + esc(url) + '" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--line)"><p class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn sm" id="pb-copy">' + S.t('📋 Másolás') + '</button>' +
        (navigator.share ? '<button type="button" class="btn sm" id="pb-share">' + S.t('📤 Megosztás') + '</button>' : '') + '<a class="btn sm primary" href="#/parbaj?c=' + code + '">' + S.t('▶ Én is kitöltöm') + '</a></p>';
      var cp = main.querySelector('#pb-copy'); cp.addEventListener('click', function () { var i = main.querySelector('#pb-linkout input'); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand('copy'); } cp.textContent = S.t('✓ Másolva'); });
      var sh = main.querySelector('#pb-share'); if (sh) sh.addEventListener('click', function () { navigator.share({ title: S.t('Párbaj-kihívás'), text: S.t('Kihívlak egy ') + c.n + S.t(' kérdéses párbajra a MiTudiban!'), url: url }).catch(function () {}); });
    });
  }

  /* ---------- egy eszközön ---------- */
  function duel(main, c, flip) {
    stopAll();
    var qs = pick(c.g, c.n, Math.floor(Math.random() * 1e9)), i = 0, sc = [0, 0], res = [null, null], locked = false, g0 = gen, qt0 = 0, miss = [], w = [];
    function nm(p) { return p ? c.b : c.a; }
    function btns(p) { return main.querySelectorAll('.pb-p' + p + ' .pb-opt'); }
    function side(p) {
      var x = qs[i], r = res[p];
      var st = locked ? (r && r.ok ? '<span class="pb-gain ok">✔ +' + num(r.p) + '</span>' : '<span class="pb-gain bad">' + (r && r.k >= 0 ? '✘ +0' : S.t('⏰ +0')) + '</span>')
        : r ? '<span class="pb-gain">' + S.t('🔒 Elküldve') + '</span>' : '';
      return '<div class="pb-side pb-p' + p + (flip && p === 0 ? ' pb-flip' : '') + (r && !locked ? ' pb-sent' : '') + '"><div class="pb-name"><span>' + esc(nm(p)) + '</span>' + st + '<b>' + num(sc[p]) + '</b></div>' +
        '<div class="pb-q">' + S.inline(x.it.q.q) + '</div><div class="pb-opts">' + x.opts.map(function (o, k) {
          var cls = locked ? (o.ok ? ' ok' : r && r.k === k ? ' bad' : ' dim') : '';
          return '<button type="button" class="pb-opt' + cls + '" data-p="' + p + '" data-k="' + k + '"' + (r || locked ? ' disabled' : '') + '>' + S.inline(String(o.t)) + '</button>'; }).join('') + '</div></div>';
    }
    function paint(msg) {
      main.innerHTML = '<div class="pb-arena">' + side(0) + '<div class="pb-mid"><span>' + (i + 1) + ' / ' + qs.length + '</span>' +
        (locked ? '' : '<div class="pb-timer" aria-hidden="true"><i></i></div><small class="pb-secs muted"></small>') + (msg || '') +
        '<button type="button" class="btn sm" id="pb-quit">' + S.t('✕ Kilépés') + '</button></div>' + side(1) + '</div>';
      main.querySelector('#pb-quit').addEventListener('click', function () { askQuit(main); });
      main.querySelector('.pb-arena').addEventListener('click', function (e) {
        var b = e.target && e.target.closest && e.target.closest('.pb-opt');
        if (!b || b.disabled || g0 !== gen || locked) return;
        var p = +b.dataset.p; if (res[p]) return;
        w[p].tap(+b.dataset.k);
      });
      if (!locked) { w[0].remark(); w[1].remark(); }
    }
    /* csak az egyik oldal frissül (a másik játékos koppintása közben nem cseréljük ki a gombjait) */
    function paintSide(p) {
      var el = main.querySelector('.pb-side.pb-p' + p); if (!el) return;
      var t = document.createElement('div'); t.innerHTML = side(p); el.parentNode.replaceChild(t.firstChild, el);
    }
    function commit(p, k, at) {
      if (g0 !== gen || locked || res[p] || !main.querySelector('.pb-arena')) return;
      var x = qs[i], ok = k >= 0 && x.opts[k].ok, ms = Math.max(0, Math.min(PSEC * 1000, at - qt0));
      res[p] = { k: k, ok: ok, p: KV.points(ok, ms, PSEC) };
      if (res[0] && res[1]) reveal(); else paintSide(p);
    }
    function timeUp() {
      if (locked) return;
      [0, 1].forEach(function (p) { w[p].flush(); });
      if (locked) return;
      [0, 1].forEach(function (p) { if (!res[p]) res[p] = { k: -1, ok: false, p: 0 }; });
      reveal();
    }
    function loop() {
      if (g0 !== gen || locked || !main.querySelector('.pb-arena')) return;
      var left = Math.max(0, PSEC * 1000 - (Date.now() - qt0)), bar = main.querySelector('.pb-timer i'), sx = main.querySelector('.pb-secs');
      if (bar) { bar.style.width = (left / PSEC / 10) + '%'; bar.parentNode.classList.toggle('low', left < 5000); }
      if (sx) sx.textContent = S.t('{s} mp', { s: Math.ceil(left / 1000) });
      if (left <= 0) timeUp(); else later(loop, 200);
    }
    function reveal() {
      locked = true; w.forEach(function (x) { x.stop(); });
      var x = qs[i], right = x.opts.filter(function (o) { return o.ok; })[0];
      sc[0] += res[0].p; sc[1] += res[1].p;
      if (!res[0].ok || !res[1].ok) {
        srs(x);
        miss.push(missItem(x, -1, [0, 1].map(function (p) {
          var r = res[p]; return '<span class="kv-your">' + esc(nm(p)) + ': ' + (r.ok ? '✔' : r.k >= 0 ? '✘ ' + S.inline(String(x.opts[r.k].t)) : S.t('⏰ nem válaszolt')) + '</span>';
        }).join('')));
      }
      var both = res[0].ok && res[1].ok, one = res[0].ok !== res[1].ok ? (res[0].ok ? 0 : 1) : null;
      paint('<div class="pb-res">' + (both ? S.t('🎉 Mindketten eltaláltátok!') : one != null ? '🏅 <b>' + esc(nm(one)) + '</b> ' + S.t('eltalálta!') : S.t('😅 Senki sem találta el.')) + '<br><small>' + S.t('Helyes:') + ' ' + S.inline(String(right.t)) + '</small></div>');
      later(next, 2800);
    }
    function start() {
      res = [null, null]; locked = false; qt0 = Date.now();
      w = [0, 1].map(function (p) { return KV.win({ buttons: function () { return btns(p); }, later: later, commit: function (k, at) { commit(p, k, at); } }); });
      paint(); loop();
    }
    function next() {
      if (g0 !== gen || !main.querySelector('.pb-arena')) return; /* közben kiléptek / elnavigáltak */
      i++;
      if (i >= qs.length) return end();
      start();
    }
    function end() {
      var win = sc[0] === sc[1] ? null : sc[0] > sc[1] ? 0 : 1;
      if (S.logActivity) S.logActivity('game', 'parbaj');
      main.innerHTML = '<div class="card pad pb-end"><div style="font-size:3rem">' + (win == null ? '🤝' : '🏆') + '</div><h1>' + (win == null ? S.t('Döntetlen!') : esc(nm(win)) + ' ' + S.t('nyert!')) + '</h1>' +
        '<p class="pb-score">' + esc(c.a) + ' <b>' + num(sc[0]) + '</b> : <b>' + num(sc[1]) + '</b> ' + esc(c.b) + '</p><p class="muted">' + S.t('pont · helyes válasz 800, gyorsasági bónusz legfeljebb 160') + '</p>' +
        '<p><button type="button" class="btn primary" id="pb-again">' + S.t('🔁 Visszavágó') + '</button> <button type="button" class="btn" id="pb-other">' + S.t('Másik téma') + '</button> <button type="button" class="btn" id="pb-quit">' + S.t('✕ Kilépés') + '</button></p>' +
        '<div class="pb-hib" id="pb-hib"></div></div>';
      main.querySelector('#pb-again').addEventListener('click', function () { duel(main, c, flip); });
      main.querySelector('#pb-other').addEventListener('click', function () { quit(main); });
      main.querySelector('#pb-quit').addEventListener('click', function () { quit(main); });
      S.hibalista(main.querySelector('#pb-hib'), miss, { title: S.t('❌ Ezeket rontottátok el') });
    }
    start();
  }

  /* ---------- kihívás linkkel ---------- */
  function challenge(main, c) {
    stopAll();
    var qs = c.v === 2 ? pick2(c.g, c.n, c.s) : pick(c.g, c.n, c.s, true), i = 0, ok = 0, pts = 0, t0 = 0, name = S.store.get('parbaj.beall', {}).a || '', g0 = gen, miss = [];
    var g = c.g && S.testGroups().filter(function (x) { return x.id === c.g; })[0];
    /* a kérdésbank itt kevesebb kérdést ad, mint a kihívó linkje kér: más / újabb változathoz készült (vagy hiányzik a téma) */
    /* v2: a link készítésekor az n a téma kérdésszámára van vágva, így a hiány itt valódi eltérést jelez; a régi (v1)
     * linkeknél a rövidebb sor a kis témáknál megszokott volt, ott csak az üres sor hiba */
    if (c.v === 2 ? qs.length < c.n : !qs.length) {
      main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/parbaj">' + S.t('Párbaj') + '</a><span>›</span><span>' + S.t('Kihívás') + '</span></nav>' +
        '<h1>' + S.t('🔗 Párbaj-kihívás') + '</h1><div class="card pad"><p><b>' + S.t('Ez a kihívás egy másik / újabb változathoz készült – frissítsd az oldalt.') + '</b></p>' +
        '<p class="muted">' + S.t('A link {n} kérdést kér, de itt csak {k} található hozzá, így nem kapnád ugyanazt a sort, mint a kihívód.', { n: c.n, k: qs.length }) + '</p>' +
        '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="ch-reload">' + S.t('🔄 Oldal frissítése') + '</button><a class="btn" href="#/parbaj">' + S.t('⚔️ Saját kihívás') + '</a></p></div>';
      main.querySelector('#ch-reload').addEventListener('click', function () { location.reload(); });
      return true;
    }
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/parbaj">' + S.t('Párbaj') + '</a><span>›</span><span>' + S.t('Kihívás') + '</span></nav>' +
      '<h1>' + S.t('🔗 Párbaj-kihívás') + '</h1><div class="card pad"><p>' + (c.f ? '<b>' + esc(c.f) + '</b> kihívott egy párbajra! ' : '') + '<b>' + c.n + S.t(' kérdés</b> · ') + esc(g ? g.icon + ' ' + g.title : /^L:/.test(c.g || '') ? S.szintek.label(c.g) : S.t('vegyes téma')) + '. ' +
      S.t('Mindenki ugyanazt a kérdéssort kapja, kérdésenként {s} mp. Helyes válasz: 800 pont + legfeljebb 160 gyorsasági bónusz.', { s: PSEC }) + ' ' + KV.RULE + '</p>' +
      '<label class="pw-f"><span>A neved</span><input id="ch-name" value="' + esc(name) + '"></label><p><button type="button" class="btn primary" id="ch-go">' + S.t('▶ Indulás') + '</button></p></div>';
    main.querySelector('#ch-go').addEventListener('click', function () { name = main.querySelector('#ch-name').value || S.t('Játékos'); t0 = Date.now(); show(); });
    function show() {
      if (g0 !== gen) return;
      if (i >= qs.length) return fin();
      var x = qs[i], qt0 = Date.now(), locked = false;
      main.innerHTML = '<div class="card pad pb-ch"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><small class="muted">' + (i + 1) + ' / ' + qs.length + '</small><small class="pb-chpts">' + num(pts) + ' ' + S.t('pont') + '</small><button type="button" class="btn sm" id="pb-quit">' + S.t('✕ Kilépés') + '</button></div>' +
        '<div class="pb-timer" aria-hidden="true"><i></i></div><small class="pb-secs muted"></small>' +
        '<p class="ih-q pb-chq">' + S.inline(x.it.q.q) + '</p><div class="pb-opts">' + x.opts.map(function (o, k) { return '<button type="button" class="pb-opt" data-k="' + k + '">' + S.inline(String(o.t)) + '</button>'; }).join('') + '</div>' +
        '<p class="pb-chfb" aria-live="polite"></p></div>';
      main.querySelector('#pb-quit').addEventListener('click', function () { askQuit(main); });
      var w = KV.win({ buttons: function () { return main.querySelectorAll('.pb-opt'); }, later: later, commit: done });
      main.querySelectorAll('.pb-opt').forEach(function (b) {
        b.addEventListener('click', function () { if (g0 !== gen || locked || b.disabled) return; w.tap(+b.dataset.k); });
      });
      function done(k, at) {
        if (g0 !== gen || locked) return;
        locked = true; w.stop();
        var good = k >= 0 && x.opts[k].ok, p = KV.points(good, Math.max(0, Math.min(PSEC * 1000, at - qt0)), PSEC);
        pts += p; if (good) ok++;
        if (!good) { miss.push(missItem(x, k)); srs(x); }
        KV.mark(main.querySelectorAll('.pb-opt'), null);
        main.querySelectorAll('.pb-opt').forEach(function (z) { z.disabled = true; if (x.opts[+z.dataset.k].ok) z.classList.add('ok'); });
        var b = main.querySelector('.pb-opt[data-k="' + k + '"]'); if (!good && b) b.classList.add('bad');
        main.querySelector('.pb-chpts').textContent = num(pts) + ' ' + S.t('pont');
        main.querySelector('.pb-chfb').innerHTML = good ? '✔ <b>+' + num(p) + ' ' + S.t('pont') + '</b>' : k < 0 ? S.t('⏰ Lejárt az idő.') : S.t('✘ Nem ez a helyes.');
        later(function () { i++; show(); }, good ? 900 : 1600);
      }
      (function loop() {
        if (g0 !== gen || locked) return;
        var left = Math.max(0, PSEC * 1000 - (Date.now() - qt0)), bar = main.querySelector('.pb-timer i'), sx = main.querySelector('.pb-secs');
        if (bar) { bar.style.width = (left / PSEC / 10) + '%'; bar.parentNode.classList.toggle('low', left < 5000); }
        if (sx) sx.textContent = S.t('{s} mp', { s: Math.ceil(left / 1000) });
        if (left <= 0) { if (!w.flush()) done(-1, Date.now()); } else later(loop, 200);
      })();
    }
    function fin() {
      var secs = Math.round((Date.now() - t0) / 1000), txt = S.t('⚔️ Párbaj (') + (g ? g.title : 'vegyes') + ', ' + c.n + S.t(' kérdés): ') + name + ' – ' + num(pts) + ' ' + S.t('pont') + ' (' + ok + '/' + c.n + ' ' + S.t('helyes') + '), ' + secs + ' mp';
      if (S.logActivity) S.logActivity('game', 'parbaj');
      main.innerHTML = '<div class="card pad pb-end"><div style="font-size:3rem">🏁</div><h1>' + num(pts) + ' ' + S.t('pont') + '</h1><p>' + S.t('{c} / {n} helyes válasz', { c: ok, n: c.n }) + ' · ' + S.t('Időd:') + ' <b>' + secs + ' mp</b></p>' +
        '<p>' + S.t('Küldd el az eredményed a kihívónak (vagy írd be a csoportba):') + '</p><textarea readonly style="width:100%;min-height:60px">' + esc(txt) + '</textarea>' +
        '<p class="row" style="gap:6px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn" id="ch-copy">' + S.t('📋 Másolás') + '</button>' + (navigator.share ? '<button type="button" class="btn" id="ch-share">' + S.t('📤 Megosztás') + '</button>' : '') +
        '<a class="btn primary" href="#/parbaj">' + S.t('⚔️ Saját kihívás') + '</a></p><div class="pb-hib" id="pb-hib"></div></div>';
      main.querySelector('#ch-copy').addEventListener('click', function () { var t = main.querySelector('textarea'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } });
      var sh = main.querySelector('#ch-share'); if (sh) sh.addEventListener('click', function () { navigator.share({ text: txt + '\n' + location.href }).catch(function () {}); });
      S.hibalista(main.querySelector('#pb-hib'), miss);
    }
    return true;
  }
})();
