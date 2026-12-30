/* MiTudi – offline gyorsítótár.
 * Webszerverről megnyitva az első látogatás után minden fájl a gépen marad, így a tananyag internet nélkül is betölt.
 * ⚡ Stratégia (a második látogatástól hálózati várakozás nélkül indul):
 *  - a lusta fájlok („fájl.js?v=hash”, js/lazy.js – a hash a tartalomból: tools/kezdolap.js → data/kezdolap.js) örökre
 *    érvényesek: a FILES gyorsítótárból jönnek, hálózati ellenőrzés nélkül; új tartalom = új hash = új cím. A FILES
 *    verziófüggetlen: kiadáskor nem törlődik, csak a megváltozott fájlok töltődnek le újra.
 *  - minden más (index.html, a mag = CORE, data/kezdolap.js …): azonnal a gyorsítótárból („stale-while-revalidate”),
 *    a háttérben pedig frissül – a friss változat a következő megnyitáskor látszik. Ami még nincs a gyorsítótárban,
 *    az a hálózatról jön.
 *  - kiadás (a CACHE név emelése): az új service worker a telepítéskor a teljes magot frissen (HTTP-gyorsítótár nélkül)
 *    letölti az új gyorsítótárba, így a mag fájljai és a data/kezdolap.js hash-listája egymással egyező változatból
 *    jönnek; a következő megnyitástól az új változat fut. */
/* A gyorsítótár neve szándékosan a régi („tudasmuhely-…”) a MiTudi-átnevezés után is: a név csak belső azonosító,
 * átnevezve a már telepített példányok fölöslegesen újratöltenének mindent. */
var CACHE = 'tudasmuhely-v131';
var CORE = ['./', './index.html', './css/style.css', './js/core.js', './js/i18n.js', './lang/en/mag.js', './js/lazy.js', './data/kezdolap.js', './data/utvonalak.js', './js/university.js', './js/teszt.js', './js/hibakereses.js', './js/kapcsolas.js', './js/haladas.js', './js/utvonalak.js', './js/felkeszito.js', './js/eszkozok.js', './js/tartalom.js', './js/kartyak.js', './js/tudtad.js', './js/sport.js', './js/nyelvek.js', './js/tanulas.js', './js/osszeallito.js', './js/szerepek.js', './js/kabala.js', './js/rajzkereso.js', './js/szintek.js', './js/duhongo.js', './js/vizsgafelk.js', './js/szakmasim.js', './js/irodalom.js', './js/jegyzetkartya.js', './js/szezonalis.js', './js/biosim.js', './js/terkepjatek.js', './data/projektek.js', './js/projektek.js', './js/kvizest.js', './js/karrier-widgets.js', './js/digi-widgets.js', './js/kritikus-widgets.js', './js/agytorna.js', './js/gepeles.js', './js/szamolas.js', './data/mesek.js', './js/mesek.js', './js/zene.js', './js/rajz.js', './js/penzterv.js', './js/kepesfuzet.js', './js/szulo.js', './js/osztaly.js', './js/szobak.js', './js/hetikihivas.js', './js/jogi.js', './js/naplo.js', './js/naplosugo.js','./js/audit-widgets.js', './js/molekula.js', './js/jatekter.js', './js/ur-widgets.js', './data/kepletek.js', './js/kepletek.js', './js/klima-widgets.js', './js/mi-widgets.js', './js/hangos.js', './js/pszicho-widgets.js', './js/szinkron.js', './js/stat.js', './js/hibajelzes.js', './js/idovonal.js', './js/szakma-gyakorlo.js', './js/kodolas.js', './js/erettsegi.js', './js/szabadulo.js', './js/gyengepont.js', './js/magyarazd.js', './js/fuzet.js', './js/megjelenes.js', './js/lepesek.js', './js/labor.js', './js/palya.js', './js/gazdsim.js', './js/aramkor-labor.js', './js/ismetles.js', './js/parbaj.js', './js/sajat.js', './js/mobilnav.js', './js/ujdonsagok.js', './js/widgets.js', './js/penz-widgets.js', './js/setup-szim.js', './js/autotervezo.js', './js/szolmilap.js', './js/explorer.js', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/favicon.svg', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png', './fonts/selawik-regular.woff2', './fonts/selawik-bold.woff2', './fonts/selawik-light.woff2'];

/* ⚡ A CORE a „mag”: amit az első képernyő használ, plusz a programfájlok – telepítéskor egyszerre, frissen töltődnek le
 * (így egy kiadás mag-fájljai egymással egyező változatból jönnek). Az angol „mag” szótár (lang/en/mag.js, ~70 KB tömörítve)
 * benne van, így aki eddig csak magyarul járt itt, annál is angolul nyílik offline a #/en/; a modulok szótárdarabjai (lang/en/js/…,
 * lang/en/data/…) csak annál kerülnek a gyorsítótárba, aki angolul használja (lásd lent: 'warm'). A tananyag többi része (data/…)
 * a js/lazy.js kéréseivel és 'warm' üzenetével kerül a FILES gyorsítótárba. */
var FILES = 'mitudi-files'; /* verziófüggetlen: a „?v=hash” című lusta fájlok */
self.addEventListener('install', function (e) {
  /* első telepítéskor a mag épp most töltődött be az oldalba (HTTP-gyorsítótár: nem kell újra letölteni); kiadáskor
   * (van már régebbi gyorsítótár) 'no-cache': minden fájlt a szerverrel ellenőriztetünk (ETag → 304), így a változatlan
   * fájlok nem töltődnek le újra (gyors frissítés), a megváltozottak viszont biztosan frissek – egy kiadás fájljai egyeznek */
  e.waitUntil(caches.keys().then(function (keys) {
    var mode = keys.some(function (k) { return /^tudasmuhely-v\d+$/.test(k) && k !== CACHE; }) ? 'no-cache' : 'default';
    return caches.open(CACHE).then(function (c) { return [c, mode]; });
  }).then(function (cm) {
    var c = cm[0];
    return Promise.all(CORE.map(function (u) {
      return fetch(new Request(u, { cache: cm[1] })).then(function (res) {
        if (!res.ok) throw new Error(u + ': ' + res.status);
        return c.put(u, res);
      });
    }));
  }).then(function () {
    /* átállás a régi (FILES gyorsítótár nélküli, „hálózat előbb”) service workerről: az még nem küld 'skip' üzenetet,
     * ezért egyszer, mint régen, azonnal életbe lépünk */
    return caches.has(FILES).then(function (has) { if (!has) return self.skipWaiting(); });
  }));
  /* ⚠ itt NINCS skipWaiting: ha az új service worker egy épp folyamatban lévő oldalbetöltés (navigáció) közben
   * aktiválódik, a Chrome-ban az a betöltés beragadhat (mérve: a kiadás utáni megnyitások egy része 30 s után sem
   * jelent meg). Az új változat így vagy akkor lép életbe, amikor a MiTudi minden lapja bezárul, vagy amikor a megnyitott
   * oldal a teljes betöltés után, tétlen pillanatban kéri ('skip' üzenet, js/lazy.js). */
});
/* a régi verziók gyorsítótárát nem itt töröljük: a 'warm' előbb átmenti belőlük a lusta fájlokat (ha a tartalom-hash
 * egyezik), így a régi service workerről átálló látogatónak sem kell mindent újra letöltenie; utána törli őket. */
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return isOld(k, 1); }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* régebbi verzió gyorsítótára-e (keep: ennyi előző verzió még maradhat). Csak a kisebb számúakat: egy épp települő
 * újabb verzió gyorsítótárához a még futó régi service worker nem nyúl. */
function isOld(k, keep) {
  var m = /^tudasmuhely-v(\d+)$/.exec(k), me = +/(\d+)$/.exec(CACHE)[1];
  return k !== CACHE && k !== FILES && (!m || +m[1] < me - (keep || 0));
}

/* a tartalom SHA-1 hashének első 8 hexa jegye (ugyanaz, mint a tools/kezdolap.js-ben) */
function hashOf(res) {
  return res.arrayBuffer().then(function (buf) { return crypto.subtle.digest('SHA-1', buf); }).then(function (d) {
    return [].map.call(new Uint8Array(d).slice(0, 4), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
  });
}
function vOf(url) { var m = /[?&]v=([0-9a-f]{8})(?:&|$)/.exec(url); return m ? m[1] : null; }
function plain(url) { var u = new URL(url); u.search = ''; return u.href; }
/* „?v=hash” fájl a hálózatról: csak akkor kerül a FILES-ba, ha a tartalma tényleg ehhez a hashhez tartozik (elavult
 * data/kezdolap.js esetén sem ragad be örökre egy rossz változat) – ilyenkor a CACHE-be kerül, sima címen. */
function fetchVersioned(url, req) {
  return fetch(req || url).then(function (res) {
    if (!res || !res.ok || res.type !== 'basic') return res;
    var copy = res.clone();
    hashOf(copy.clone()).then(function (h) {
      return h === vOf(url) ? caches.open(FILES).then(function (c) { return c.put(url, copy); })
        : caches.open(CACHE).then(function (c) { return c.put(plain(url), copy); });
    }).catch(function () {});
    return res;
  });
}
/* egy már tárolt (pl. régi verziójú gyorsítótárban lévő) fájl átmentése a FILES-ba, ha a tartalma egyezik a hash-sel */
function adopt(url) {
  var v = vOf(url);
  return caches.keys().then(function (keys) {
    var i = 0;
    function next() {
      if (i >= keys.length) return false;
      var k = keys[i++];
      if (k === FILES) return next();
      return caches.open(k).then(function (c) { return c.match(plain(url)); }).then(function (res) {
        if (!res) return next();
        var copy = res.clone();
        return hashOf(res).then(function (h) {
          if (h !== v) return next();
          return caches.open(FILES).then(function (c) { return c.put(url, copy); }).then(function () { return true; });
        });
      });
    }
    return next();
  });
}

/* 📴 Az oldal a teljes betöltés után (js/lazy.js) elküldi az összes használt fájl címét (a lusta fájlokét „?v=hash”-sel):
 * ami még nincs a gyorsítótárban, azt a háttérben, egyszerre legfeljebb 4 kéréssel elteszi (többnyire a böngésző
 * HTTP-gyorsítótárából vagy a régi verzió gyorsítótárából, hálózat nélkül). Így a második látogatástól minden tananyag
 * internet nélkül is megnyílik. Utána takarít: a FILES-ból törli a lusta fájlok régi hash-ű (már nem használt)
 * változatait, és törli a régi verziók gyorsítótárait. */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type === 'skip') { self.skipWaiting(); return; }
  /* a lap megkérdezi a verziót (js/app.js): ha a lapon már ez a verzió fut, nem kell „Frissítés” sáv */
  if (d.type === 'ver') { if (e.ports && e.ports[0]) e.ports[0].postMessage(CACHE); return; }
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  var urls = d.urls.slice(0, 5000).map(function (u) { try { return new URL(u, self.registration.scope).href; } catch (er) { return null; } })
    .filter(function (u) { return u && new URL(u).origin === location.origin; });
  e.waitUntil(Promise.all([caches.open(CACHE), caches.open(FILES)]).then(function (cs) {
    var cache = cs[0], files = cs[1], i = 0;
    function next() {
      if (i >= urls.length) return null;
      var u = urls[i++];
      if (vOf(u)) return files.match(u).then(function (hit) {
        if (hit) return null;
        return adopt(u).then(function (ok) { if (!ok) return fetchVersioned(u); });
      }).catch(function () {}).then(next);
      return cache.match(u, { ignoreSearch: true }).then(function (hit) {
        if (hit) return null;
        return fetch(u).then(function (res) { if (res && res.ok) return cache.put(u, res); });
      }).catch(function () {}).then(next);
    }
    return Promise.all([next(), next(), next(), next()]).then(function () { return tidy(files, urls); });
  }));
});
function tidy(files, urls) {
  var want = {}, paths = {};
  urls.forEach(function (u) { if (vOf(u)) { want[u] = 1; paths[plain(u)] = 1; } });
  return files.keys().then(function (reqs) {
    return Promise.all(reqs.map(function (r) {
      var p = plain(r.url), rel = p.slice(self.registration.scope.length);
      /* régi hash (ugyanaz a fájl, más tartalom) vagy már nem létező fájl – a más nyelv fájljai (lang/xx/…, data/xx/…) maradnak */
      if (want[r.url] || (!paths[p] && /^(lang|data)\/[a-z]{2}\//.test(rel))) return null;
      return files.delete(r);
    }));
  }).then(function () { return caches.keys(); }).then(function (keys) {
    return Promise.all(keys.filter(function (k) { return isOld(k, 0); }).map(function (k) { return caches.delete(k); }));
  });
}

/* stale-while-revalidate: a háttérfrissítés csak akkor ír, ha a fájl tényleg változott (ETag / Last-Modified / méret) */
var fresh = {}; /* url → az utolsó háttérfrissítés ideje: egy megnyitáson belül egy fájlt csak egyszer kérdezünk */
function same(a, b) {
  return ['etag', 'last-modified', 'content-length'].every(function (h) { return a.headers.get(h) === b.headers.get(h); }) &&
    !!(a.headers.get('etag') || a.headers.get('last-modified'));
}
function revalidate(cache, req, key, old) {
  var now = Date.now();
  if (old && fresh[key] && now - fresh[key] < 30000) return Promise.resolve(null);
  fresh[key] = now;
  /* az oldal (és a data/kezdolap.js hash-listája) mindig a szervertől kérdezve; a többi a HTTP-gyorsítótár szerint */
  var nav = req.mode === 'navigate' || /\/(index\.html)?$|\/data\/kezdolap\.js$/.test(key);
  return fetch(nav ? key : req, nav ? { cache: 'no-cache' } : undefined).then(function (res) {
    /* átirányított válasz (pl. /en → /en/) nem tárolható oldalként */
    if (res && res.ok && res.type === 'basic' && !res.redirected && !(old && same(old, res))) return cache.put(key, res.clone()).then(function () { return res; });
    return res;
  });
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  /* 🔊 hang/videó: a böngésző darabokban kéri (Range → 206-os részválasz), ezt a Cache API nem tudja tárolni – ha itt
   * kezelnénk, a lejátszás hibára futna (a szókártyák ilyenkor a gépi felolvasóra váltottak). A böngésző saját
   * HTTP-gyorsítótára intézi. */
  if (req.headers.get('range') || /\.(mp3|ogg|m4a|wav|mp4|webm)$/i.test(url.pathname)) return;
  /* 🔖 „?v=hash”: a FILES-ból, hálózati ellenőrzés nélkül */
  if (vOf(req.url)) {
    e.respondWith(caches.open(FILES).then(function (files) { return files.match(req.url); }).then(function (hit) {
      return hit || fetchVersioned(req.url).catch(function () {
        /* internet nélkül: bármelyik tárolt változat jobb a semminél */
        return caches.match(plain(req.url), { ignoreSearch: true });
      });
    }));
    return;
  }
  /* oldal: a keresőrész (?utm=…) nélkül */
  var key = req.mode === 'navigate' ? plain(req.url) : req.url;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(key).then(function (hit) {
      var net = revalidate(cache, req, key, hit);
      if (hit) {
        e.waitUntil(net.catch(function () {}));
        return hit;
      }
      return net.then(function (res) { return res || caches.match(req.url, { ignoreSearch: true }); }, function () {
        return caches.match(req.url, { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
      });
    });
  }));
});
