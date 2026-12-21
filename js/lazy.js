/* MiTudi – ⚡ gyorsabb betöltés.
 * Az első képernyő (kezdőlap) csak a kis „mag” fájlokból és a data/kezdolap.js gyorsindító indexből áll; minden
 * más – a tantárgyak (data/tantargyak/), a „Mi miből áll?” modellek, a képes füzetek, a nagy oldal-modulok (js/…),
 * az egyetemi kurzusok, a kérdésbank, a Tudtad?, a nyelvek – a kezdőlap UTÁN, a háttérben töltődik be.
 * Az index.html-ben így szerepelnek:  <script data-lazy="csoport" data-src="data/…/fajl.js"></script>
 * A fájlok a dokumentumbeli sorrendjükben futnak le (async = false), így a függőségek ugyanúgy teljesülnek, mint régen.
 *
 * ⚡ Útvonal szerinti részbetöltés: egy mélylink (#/lecke/fizika/newton, #/felfedezo/kerekpar, #/fuzetek/allatok,
 * #/labor …) csak azt tölti be ELŐSZÖR, ami az oldalhoz kell (a terv a generált data/kezdolap.js „lazy” részében van,
 * lásd tools/kezdolap.js), az oldal megjelenik, a többi a háttérben jön tovább. A js/app.js a teljes betöltés végén
 * az oldalt egyszer újrarajzolja (ha a látogató addig nem kezdett bele), így a kereszthivatkozások (Tudtad?, egyetemi
 * fogalmak, kapcsolódó leckék) is megjelennek. A #/kereses azonnal a kezdőlapi indexből (tantárgy- és leckenevek) keres,
 * és a teljes betöltés után frissül. Terv nélküli oldal (#/teszt, #/tartalom …) a teljes betöltést várja.
 * Mivel így egyes fájlok a sorrendjük előtt futnak le, a betöltés végén a regiszterek (S.troubles, S.facts …) kulcsainak
 * sorrendjét visszaállítjuk a dokumentumbeli sorrendre – a végeredmény ugyanaz, mint a sima, sorrendi betöltésnél.
 *
 * 🌍 Angol nyelven a modulok szótárdarabja (lang/en/<fájl>, generálja: tools/en-split.js) közvetlenül a modul előtt
 * töltődik be; a kezdőlaphoz kellő „mag” szótárat (lang/en/mag.js) a js/i18n.js tölti be.
 * Az egyfájlos változatban (tools/build-single.js) a kód <script type="text/x-lazy"> elemben van beágyazva.
 * S.need(cb): ha minden betöltődött, azonnal hívja cb-t, különben a betöltés végén.
 * S.lazyRoute(seg, cb): igaz, ha az útvonal oldala már megjeleníthető; különben betölti a tervét (vagy mindent), és utána cb.
 * S.lazyProgress(): [betöltött, összes] – a „Tananyag betöltése…” jelző ezt mutatja százalékban. */
(function () {
  'use strict';
  var S = window.STUDIE;
  var state = 0, waiting = []; /* 0: nem indult, 1: folyamatban, 2: kész */
  var total = 0, loaded = 0;
  var list = null, bySrc = {}, next = 0, inflight = 0, inline = false;
  /* egyszerre ennyi háttérkérés: így egy mélylink fájljai nem kerülnek a teljes sor végére; lassú (2G/3G) vagy
   * adattakarékos kapcsolaton kevesebb, hogy a látogató kattintására kért fájlok ne a sok háttérkérés mögött álljanak */
  var MAX = (function () {
    var c = typeof navigator !== 'undefined' && navigator.connection;
    return c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '')) ? 6 : 24;
  })();
  /* 🔖 tartalom-hash szerinti cím (data/kezdolap.js: STUDIE.lazyVer, tools/kezdolap.js): „fájl.js?v=1a2b3c4d” – a
   * service worker (sw.js) ezt hálózati ellenőrzés nélkül, a gyorsítótárból adja; új tartalom = új hash = új cím */
  function ver(src) {
    var h = S.lazyVer && S.lazyVer[src];
    return h ? src + '?v=' + h : src;
  }
  S.lazyHash = function (src) { return (S.lazyVer && S.lazyVer[src]) || ''; };
  var goal = null; /* a „Tananyag betöltése…” jelző célja: egy terv elemei (vagy null: minden) */
  S.lazyReady = false;
  /* nyelvi csoportok (pl. data-lazy="en"): csak a választott nyelvé töltődik le (js/i18n.js) */
  function items() {
    return [].slice.call(document.querySelectorAll('script[data-lazy]')).filter(function (el) {
      var g = el.getAttribute('data-lazy');
      return !(S.isLangGroup && S.isLangGroup(g)) || g === S.lang;
    });
  }
  function chunkSet() {
    var c = S.lang && S.lang !== 'hu' && S.langChunks && S.langChunks[S.lang], o = {};
    (c || []).forEach(function (src) { o[src] = 1; });
    return o;
  }
  function build() {
    if (list) return;
    var ch = chunkSet();
    list = items().map(function (el, i) {
      var src = el.getAttribute('data-src') || '', it = { el: el, src: src, ord: i, st: 0, cbs: [] };
      if (ch[src]) it.chunk = 'lang/' + S.lang + '/' + src;
      if (src) bySrc[src] = it;
      return it;
    });
    inline = list.some(function (it) { return it.el.type === 'text/x-lazy'; });
    total = list.length;
  }
  S.lazyProgress = function () { return [loaded, total]; };
  /* a „Tananyag betöltése…” jelzőben (js/app.js) százalék */
  var painted = -1;
  function paint() {
    var a = loaded, b = total;
    if (goal) { a = goal.filter(function (it) { return it.st === 2; }).length; b = goal.length; }
    var pct = b ? Math.floor(a / b * 100) : 0;
    if (pct === painted) return;
    painted = pct;
    [].forEach.call(document.querySelectorAll('.lazy-wait'), function (w) {
      var el = w.querySelector('.lazy-pct');
      if (!el) { el = document.createElement('span'); el.className = 'lazy-pct muted'; el.setAttribute('data-no-tr', ''); w.appendChild(el); }
      el.textContent = pct + '%';
    });
  }

  /* ---------- sorrend-őr: az előre hozott fájlok után a regiszterek kulcsainak dokumentumbeli sorrendje ---------- */
  var track = null; /* { név: { ref, keys: [], ords: [], bad } } – csak ha volt soron kívüli betöltés */
  function plain(v) { return v && typeof v === 'object' && (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype); }
  function keysOf(v) { return Array.isArray(v) ? v.slice() : Object.keys(v); }
  function startTrack() {
    if (track) return;
    track = {};
    Object.keys(S).forEach(function (k) { if (plain(S[k])) track[k] = { ref: S[k], keys: keysOf(S[k]), ords: keysOf(S[k]).map(function () { return -1; }) }; });
  }
  function noteRun(ord) {
    if (!track) return;
    Object.keys(S).forEach(function (k) {
      var v = S[k];
      if (!plain(v)) return;
      var t = track[k];
      if (!t) { t = track[k] = { ref: v, keys: [], ords: [] }; }
      if (t.bad) return;
      if (t.ref !== v) { t.bad = true; return; } /* lecserélt tároló (pl. rendezett lista): nem nyúlunk hozzá */
      var now = keysOf(v), n = t.keys.length;
      if (now.length < n) { t.bad = true; return; }
      for (var i = 0; i < n; i++) if (now[i] !== t.keys[i]) { t.bad = true; return; } /* nem csak hozzáfűzés történt */
      for (; n < now.length; n++) { t.keys.push(now[n]); t.ords.push(ord); }
    });
  }
  function restoreOrder() {
    if (!track) return;
    Object.keys(track).forEach(function (k) {
      var t = track[k], v = S[k], i, sorted = true;
      if (t.bad || v !== t.ref) return;
      for (i = 1; i < t.ords.length; i++) if (t.ords[i] < t.ords[i - 1]) { sorted = false; break; }
      if (sorted) return;
      var idx = t.keys.map(function (x, j) { return j; });
      idx.sort(function (a, b) { return t.ords[a] - t.ords[b] || a - b; }); /* stabil */
      try {
        if (Array.isArray(v)) {
          var arr = idx.map(function (j) { return t.keys[j]; });
          for (i = 0; i < arr.length; i++) v[i] = arr[i];
        } else {
          var desc = idx.map(function (j) { return [t.keys[j], Object.getOwnPropertyDescriptor(v, t.keys[j])]; });
          desc.forEach(function (d) { delete v[d[0]]; });
          desc.forEach(function (d) { if (d[1]) Object.defineProperty(v, d[0], d[1]); });
        }
      } catch (e) { /* befagyasztott tároló: marad, ahogy van */ }
    });
    track = null;
  }

  function finish() {
    state = 2; S.lazyReady = true; goal = null;
    restoreOrder();
    reapply();
    /* a gyorsindító index (data/kezdolap.js) megmaradt helyőrzői (pl. közben törölt tantárgy) eltűnnek */
    if (S.dropStubs) S.dropStubs();
    /* a js/app.js induláskor ezeket a helyőrzőkre futtatta; most a valódi leckékre (mindkettő többször is hívható) */
    attach();
    var w = waiting; waiting = [];
    w.forEach(function (cb) { try { cb(); } catch (e) { setTimeout(function () { throw e; }); } });
    /* ha a fejléc keresője közben nyitva van, a teljes tananyaggal újrarajzoljuk a találatokat */
    var sp = document.getElementById('search-pop'), si = document.getElementById('search');
    if (sp && si && document.activeElement === si && si.value.trim()) si.dispatchEvent(new Event('input'));
    warmOffline();
  }
  /* 🌍 a soron kívül (mélylinknél előre) lefutott címfordítás (data/en/cimek.js: 'titles' és 'patch') a közben betöltött
   * tartalomra is rákerül: a tárolt fordítást még egyszer alkalmazzuk (ezek a fordítások többször is futtathatók) */
  function reapply() {
    var P = S.lazyPlans, R = P && P.reapply;
    if (!R || !S.addTr || !S.tr) return;
    Object.keys(R).forEach(function (i) {
      var it = bySrc[P.files[i]];
      if (!it || !it.early) return;
      R[i].forEach(function (x) {
        var store = S.tr[S.lang + ':' + x[0]];
        if (store && store[x[1]] != null) try { S.addTr(S.lang, x[0], x[1], store[x[1]]); } catch (e) { setTimeout(function () { throw e; }); }
      });
    });
  }
  function attach() {
    try { if (S.attachTroubles) S.attachTroubles(); if (S.attachKapcsolas) S.attachKapcsolas(); } catch (e) { setTimeout(function () { throw e; }); }
  }
  /* A kezdőlapon elérhető gombok, amelyek a teljes tananyagot igénylik, a betöltés végéig várnak. */
  function guard(name) {
    var f = S[name];
    if (typeof f !== 'function' || f._lz) return;
    S[name] = function (main) {
      var self = this, args = arguments;
      if (S.lazyReady) return f.apply(self, args);
      if (main && main.nodeType === 1) main.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + (S.t ? S.t('Tananyag betöltése…') : 'Tananyag betöltése…') + '</div>';
      painted = -1; paint();
      var at = location.hash;
      S.need(function () { if (location.hash === at) f.apply(self, args); });
    };
    S[name]._lz = true;
  }

  /* ---------- egy fájl betöltése ---------- */
  function done(it) {
    if (it.st === 2) return;
    it.st = 2; loaded++;
    noteRun(it.ord);
    var cbs = it.cbs; it.cbs = [];
    cbs.forEach(function (cb) { cb(); });
    paint();
  }
  function insert(src, onload) {
    var s = document.createElement('script');
    s.async = false; /* a beszúrás sorrendjében futnak le */
    s.src = src;
    s.onload = onload;
    s.onerror = function () { if (window.console) console.warn('Nem sikerült betölteni: ' + src); onload(); };
    document.head.appendChild(s);
  }
  function runInline(code) { var s = document.createElement('script'); s.textContent = code; document.head.appendChild(s); }
  function run(it) {
    if (it.st) return;
    it.st = 1;
    if (inline) { runInline(it.el.textContent); done(it); return; }
    inflight++;
    /* 🌍 a modul szótárdarabja előtte fut le (a hibás / hiányzó darab sem akasztja meg a betöltést) */
    if (it.chunk) insert(ver(it.chunk), function () {});
    insert(ver(it.src), function () { inflight--; done(it); pump(); });
  }
  /* háttérbetöltés dokumentumsorrendben, legfeljebb MAX függő kéréssel */
  var pending = 0; /* függő tervek: amíg egy mélylink fájljai úton vannak, a háttérsor nem kap új kérést (sávszélesség) */
  function pump() {
    if (state !== 1) return;
    if (inline) return;
    if (pending && loaded < total) return;
    while (inflight < MAX && next < list.length) run(list[next++]);
    if (loaded === total) finish();
  }
  function start() {
    if (state) return; state = 1;
    guard('startDaily');
    build();
    if (!list.length) { finish(); return; }
    if (inline) {
      /* egyfájlos változat: kis adagokban futtatjuk, hogy a lap közben is reagáljon */
      (function step() {
        var t = Date.now();
        while (next < list.length && Date.now() - t < 40) run(list[next++]);
        paint();
        if (next < list.length) setTimeout(step, 0); else finish();
      })();
      return;
    }
    pump();
  }
  S.need = function (cb) {
    if (state === 2) { cb(); return; }
    waiting.push(cb); start();
  };
  S.lazyStart = start;
  /* S.afterLazy(cb): mint az S.need, de nem indítja el a betöltést (a fájlok betöltésekor is hívható) */
  S.afterLazy = function (cb) { if (state === 2) cb(); else waiting.push(cb); };

  /* ---------- útvonal szerinti terv ---------- */
  function planFor(seg) {
    var P = S.lazyPlans;
    if (!P || !P.files) return null;
    var a = seg[0], b = seg[1], ids = null;
    if ((a === 'lecke' || a === 'tantargy' || a === 'kartyak') && b) ids = P.subject[b];
    else if (a === 'felfedezo' && b) {
      ids = [];
      for (var i = 1; i < seg.length; i++) { var m = P.model[seg[i]]; if (!m) return null; ids = ids.concat(m); }
    } else if (a === 'nyelv' && b) ids = P.sub['nyelv/' + b];
    else if (a === 'egyetem' && b) ids = P.sub['egyetem/' + b];
    else if (b && P.sub[a + '/' + b]) ids = P.sub[a + '/' + b];
    else if (!b && P.route[a + '/']) ids = P.route[a + '/']; /* az oldal al-útvonal nélküli nézete (pl. #/szoba: a gazda hubja) */
    else if (a === 'nyelvek' || a === 'ujdonsagok' || a === 'nevjegy' || a === 'kereses' || (S.routes && S.routes[a])) ids = P.route[a];
    if (!ids) return null;
    build();
    var out = [];
    var miss = false;
    ids.forEach(function (i) {
      var f = P.files[i], it = bySrc[f];
      if (it) { if (out.indexOf(it) < 0) out.push(it); }
      else if (!/^data\/[a-z]{2}\//.test(f)) miss = true; /* a más nyelvű csomag hiánya rendben van, más nem: akkor a teljes betöltést várjuk */
    });
    return miss ? null : out;
  }
  /* a terv elemei dokumentumsorrendben, a még nem indultak most (soron kívül) */
  function needPlan(plan, cb) {
    var left = plan.filter(function (it) { return it.st !== 2; });
    if (!left.length) { cb(); return; }
    var n = left.length;
    pending++;
    left.forEach(function (it) { it.cbs.push(function () { if (--n === 0) { pending--; cb(); if (state === 1) pump(); } }); });
    plan.forEach(function (it) {
      if (it.st) return;
      if (it.ord > next) { startTrack(); it.early = true; } /* soron kívül fut le */
      run(it);
    });
    /* utána indul (vagy folytatódik) a háttérbetöltés – a terv fájljai után */
    if (!state) start(); else pump();
  }
  S.lazyRoute = function (seg, cb) {
    if (state === 2) return true;
    var plan = planFor(seg);
    if (!plan) { goal = null; painted = -1; S.need(cb); return false; }
    if (plan.every(function (it) { return it.st === 2; })) { start(); return true; }
    goal = plan; painted = -1;
    var sync = true, now = false;
    needPlan(plan, function () {
      goal = null;
      /* a hibakereső fák a már betöltött leckékre (a végén még egyszer, mindenre) */
      attach();
      if (sync) now = true; else cb();
    });
    sync = false;
    return now; /* az egyfájlos változatban a terv azonnal lefut: rögtön rajzolható */
  };

  /* 📴 Offline: a service worker (sw.js) telepítéskor csak a kis „magot” tölti le; a teljes betöltés után itt
   * elküldjük neki az összes most használt fájl címét, és ő a háttérben (többnyire a böngésző gyorsítótárából)
   * elteszi őket – így a második látogatástól internet nélkül is minden megnyílik. */
  function warmOffline() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    var urls = [];
    function add(u) { if (u && urls.indexOf(u) < 0) urls.push(u); }
    [].forEach.call(document.querySelectorAll('script[src]'), function (el) { add(el.getAttribute('src')); });
    items().forEach(function (el) { add(ver(el.getAttribute('data-src'))); });
    [].forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (el) { add(el.getAttribute('href')); });
    if (S.lang && S.lang !== 'hu') {
      add('lang/' + S.lang + '/mag.js');
      Object.keys(chunkSet()).forEach(function (src) { add(ver('lang/' + S.lang + '/' + src)); });
    }
    urls = urls.filter(function (u) { return !/^(https?:)?\/\//.test(u) || u.indexOf(location.origin) === 0; });
    navigator.serviceWorker.ready.then(function (reg) {
      if (reg.active) reg.active.postMessage({ type: 'warm', urls: urls });
      /* 🔄 új kiadás (sw.js) települt és vár: most, a teljes betöltés utáni tétlen pillanatban léphet életbe (a sw.js
       * telepítéskor szándékosan nem lép életbe magától – lásd ott); a következő megnyitáskor már az új változat fut */
      function skip(w) { if (w && w.state === 'installed') w.postMessage({ type: 'skip' }); }
      skip(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (w) w.addEventListener('statechange', function () { skip(w); });
      });
    }).catch(function () {});
  }
})();
