/* MiTudi – ⚡ gyorsabb betöltés.
 * Az első képernyő (kezdőlap) csak a kis „mag” fájlokból és a data/kezdolap.js gyorsindító indexből áll; minden
 * más – a tantárgyak (data/tantargyak/), a „Mi miből áll?” modellek, a képes füzetek, a nagy oldal-modulok (js/…),
 * az egyetemi kurzusok, a kérdésbank, a Tudtad?, a nyelvek – a kezdőlap UTÁN, a háttérben töltődik be.
 * Az index.html-ben így szerepelnek:  <script data-lazy="csoport" data-src="data/…/fajl.js"></script>
 * A fájlok a dokumentumbeli sorrendjükben futnak le (async = false), így a függőségek ugyanúgy teljesülnek, mint régen.
 * A kezdőlapon kívüli oldalak (és a mélylinkek: #/lecke/…, #/felfedezo/…) a js/app.js-ben megvárják a betöltés végét.
 * Az egyfájlos változatban (tools/build-single.js) a kód <script type="text/x-lazy"> elemben van beágyazva.
 * S.need(cb): ha minden betöltődött, azonnal hívja cb-t, különben a betöltés végén.
 * S.lazyProgress(): [betöltött, összes] – a „Tananyag betöltése…” jelző ezt mutatja százalékban. */
(function () {
  'use strict';
  var S = window.STUDIE;
  var state = 0, waiting = []; /* 0: nem indult, 1: folyamatban, 2: kész */
  var total = 0, loaded = 0;
  S.lazyReady = false;
  /* nyelvi csoportok (pl. data-lazy="en"): csak a választott nyelvé töltődik le (js/i18n.js) */
  function items() {
    return [].slice.call(document.querySelectorAll('script[data-lazy]')).filter(function (el) {
      var g = el.getAttribute('data-lazy');
      return !(S.isLangGroup && S.isLangGroup(g)) || g === S.lang;
    });
  }
  S.lazyProgress = function () { return [loaded, total]; };
  /* a „Tananyag betöltése…” jelzőben (js/app.js) százalék */
  var painted = -1;
  function paint() {
    var pct = total ? Math.floor(loaded / total * 100) : 0;
    if (pct === painted) return;
    painted = pct;
    [].forEach.call(document.querySelectorAll('.lazy-wait'), function (w) {
      var el = w.querySelector('.lazy-pct');
      if (!el) { el = document.createElement('span'); el.className = 'lazy-pct muted'; el.setAttribute('data-no-tr', ''); w.appendChild(el); }
      el.textContent = pct + '%';
    });
  }
  function finish() {
    state = 2; S.lazyReady = true;
    /* a gyorsindító index (data/kezdolap.js) megmaradt helyőrzői (pl. közben törölt tantárgy) eltűnnek */
    if (S.dropStubs) S.dropStubs();
    /* a js/app.js induláskor ezeket a helyőrzőkre futtatta; most a valódi leckékre (mindkettő többször is hívható) */
    try { if (S.attachTroubles) S.attachTroubles(); if (S.attachKapcsolas) S.attachKapcsolas(); } catch (e) { setTimeout(function () { throw e; }); }
    var w = waiting; waiting = [];
    w.forEach(function (cb) { try { cb(); } catch (e) { setTimeout(function () { throw e; }); } });
    /* ha a fejléc keresője közben nyitva van, a teljes tananyaggal újrarajzoljuk a találatokat */
    var sp = document.getElementById('search-pop'), si = document.getElementById('search');
    if (sp && si && document.activeElement === si && si.value.trim()) si.dispatchEvent(new Event('input'));
    warmOffline();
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
  function start() {
    if (state) return; state = 1;
    guard('startDaily');
    var list = items();
    total = list.length;
    if (!list.length) { finish(); return; }
    var inline = list.filter(function (el) { return el.type === 'text/x-lazy'; });
    if (inline.length) {
      /* egyfájlos változat: kis adagokban futtatjuk, hogy a lap közben is reagáljon */
      var i = 0;
      (function step() {
        var t = Date.now();
        while (i < inline.length && Date.now() - t < 40) {
          var s = document.createElement('script'); s.textContent = inline[i++].textContent; document.head.appendChild(s);
          loaded++;
        }
        paint();
        if (i < inline.length) setTimeout(step, 0); else finish();
      })();
      return;
    }
    var left = list.length;
    function done() { loaded++; paint(); if (--left === 0) finish(); }
    list.forEach(function (el) {
      var s = document.createElement('script');
      s.async = false; /* a beszúrás sorrendjében futnak le */
      s.src = el.getAttribute('data-src');
      s.onload = done;
      s.onerror = function () { if (window.console) console.warn('Nem sikerült betölteni: ' + s.src); done(); };
      document.head.appendChild(s);
    });
  }
  S.need = function (cb) {
    if (state === 2) { cb(); return; }
    waiting.push(cb); start();
  };
  S.lazyStart = start;
  /* S.afterLazy(cb): mint az S.need, de nem indítja el a betöltést (a fájlok betöltésekor is hívható) */
  S.afterLazy = function (cb) { if (state === 2) cb(); else waiting.push(cb); };

  /* 📴 Offline: a service worker (sw.js) telepítéskor csak a kis „magot” tölti le; a teljes betöltés után itt
   * elküldjük neki az összes most használt fájl címét, és ő a háttérben (többnyire a böngésző gyorsítótárából)
   * elteszi őket – így a második látogatástól internet nélkül is minden megnyílik. */
  function warmOffline() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
    var urls = [];
    function add(u) { if (u && urls.indexOf(u) < 0) urls.push(u); }
    [].forEach.call(document.querySelectorAll('script[src]'), function (el) { add(el.getAttribute('src')); });
    items().forEach(function (el) { add(el.getAttribute('data-src')); });
    [].forEach.call(document.querySelectorAll('link[rel="stylesheet"]'), function (el) { add(el.getAttribute('href')); });
    if (S.lang && S.lang !== 'hu') add('lang/' + S.lang + '.js');
    urls = urls.filter(function (u) { return !/^(https?:)?\/\//.test(u) || u.indexOf(location.origin) === 0; });
    navigator.serviceWorker.ready.then(function (reg) {
      if (reg.active) reg.active.postMessage({ type: 'warm', urls: urls });
    }).catch(function () {});
  }
})();
