/* MiTudi – offline gyorsítótár.
 * Webszerverről megnyitva az első látogatás után minden fájl a gépen marad,
 * így a tananyag internet nélkül is betölt. Stratégia: a gyorsítótárból
 * azonnal kiszolgál, a háttérben pedig frissít (előbb a hálózat, internet nélkül a gyorsítótár). */
/* A gyorsítótár neve szándékosan a régi („tudasmuhely-…”) a MiTudi-átnevezés után is: a név csak belső azonosító,
 * átnevezve a már telepített példányok fölöslegesen újratöltenének mindent. */
var CACHE = 'tudasmuhely-v79';
var CORE = ['./', './index.html', './css/style.css', './js/core.js', './js/i18n.js', './lang/en/mag.js', './js/lazy.js', './data/kezdolap.js', './js/university.js', './js/teszt.js', './js/hibakereses.js', './js/kapcsolas.js', './js/haladas.js', './js/utvonalak.js', './js/felkeszito.js', './js/eszkozok.js', './js/tartalom.js', './js/kartyak.js', './js/tudtad.js', './js/sport.js', './js/nyelvek.js', './js/tanulas.js', './js/osszeallito.js', './js/szerepek.js', './js/kabala.js', './js/rajzkereso.js', './js/szintek.js', './js/duhongo.js', './js/vizsgafelk.js', './js/szakmasim.js', './js/irodalom.js', './js/jegyzetkartya.js', './js/szezonalis.js', './js/biosim.js', './js/terkepjatek.js', './data/projektek.js', './js/projektek.js', './js/kvizest.js', './js/karrier-widgets.js', './js/digi-widgets.js', './js/kritikus-widgets.js', './js/agytorna.js', './js/gepeles.js', './js/szamolas.js', './data/mesek.js', './js/mesek.js', './js/zene.js', './js/rajz.js', './js/penzterv.js', './js/kepesfuzet.js', './js/szulo.js', './js/osztaly.js', './js/szobak.js', './js/hetikihivas.js', './js/jogi.js', './js/naplo.js', './js/naplosugo.js','./js/audit-widgets.js', './js/molekula.js', './js/jatekter.js', './js/ur-widgets.js', './data/kepletek.js', './js/kepletek.js', './js/klima-widgets.js', './js/mi-widgets.js', './js/hangos.js', './js/pszicho-widgets.js', './js/szinkron.js', './js/stat.js', './js/hibajelzes.js', './js/idovonal.js', './js/szakma-gyakorlo.js', './js/kodolas.js', './js/erettsegi.js', './js/szabadulo.js', './js/gyengepont.js', './js/magyarazd.js', './js/fuzet.js', './js/megjelenes.js', './js/lepesek.js', './js/labor.js', './js/palya.js', './js/gazdsim.js', './js/aramkor-labor.js', './js/ismetles.js', './js/parbaj.js', './js/sajat.js', './js/mobilnav.js', './js/ujdonsagok.js', './js/widgets.js', './js/penz-widgets.js', './js/setup-szim.js', './js/explorer.js', './js/app.js', './manifest.webmanifest', './icons/icon.svg', './icons/favicon.svg', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-192.png', './icons/maskable-512.png'];

/* ⚡ A CORE a „mag”: amit az első képernyő használ, plusz a programfájlok – telepítéskor (az oldal teljes betöltése után)
 * ezek már a böngésző gyorsítótárában vannak, így nem töltődnek le újra. Az angol „mag” szótár (lang/en/mag.js, ~70 KB tömörítve)
 * benne van, így aki eddig csak magyarul járt itt, annál is angolul nyílik offline a #/en/; a modulok szótárdarabjai (lang/en/js/…,
 * lang/en/data/…) csak annál kerülnek a gyorsítótárba, aki angolul használja (lásd lent: 'warm'). A tananyag többi része (data/…)
 * a js/lazy.js 'warm' üzenetével kerül a gyorsítótárba. */
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* 📴 Az oldal a teljes betöltés után (js/lazy.js) elküldi az összes használt fájl címét: ami még nincs a gyorsítótárban,
 * azt a háttérben, egyszerre legfeljebb 4 kéréssel elteszi (többnyire a böngésző HTTP-gyorsítótárából, hálózat nélkül).
 * Így a második látogatástól minden tananyag internet nélkül is megnyílik. */
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  var urls = d.urls.slice(0, 3000).map(function (u) { try { return new URL(u, self.registration.scope).href; } catch (er) { return null; } })
    .filter(function (u) { return u && new URL(u).origin === location.origin; });
  e.waitUntil(caches.open(CACHE).then(function (cache) {
    var i = 0;
    function next() {
      if (i >= urls.length) return null;
      var u = urls[i++];
      return cache.match(u, { ignoreSearch: true }).then(function (hit) {
        if (hit) return null;
        return fetch(u).then(function (res) { if (res && res.ok) return cache.put(u, res); });
      }).catch(function () {}).then(next);
    }
    return Promise.all([next(), next(), next(), next()]);
  }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  /* Hálózat előbb (ha van internet, mindig a friss változat jön), különben a gyorsítótár.
   * Lassú hálózatnál 4 másodperc után a gyorsítótárból szolgálunk ki. */
  e.respondWith(caches.open(CACHE).then(function (cache) {
    var net = fetch(e.request, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) cache.put(e.request, res.clone());
      return res;
    });
    var timer = new Promise(function (resolve) { setTimeout(resolve, 4000); }).then(function () { return cache.match(e.request, { ignoreSearch: true }); });
    return Promise.race([net.catch(function () { return null; }), timer]).then(function (r) {
      return r || net.catch(function () { return null; }).then(function (r2) { return r2 || cache.match(e.request, { ignoreSearch: true }); });
    });
  }));
});
