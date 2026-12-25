/* MiTudi – 🌐 Online párbajszobák.
 * Valódi többjátékos kvíz távoli barátokkal: a gazda szobát nyit, a többiek linkkel / kóddal / QR-kóddal lépnek be,
 * mindenki a saját eszközén válaszol, a ranglista élőben frissül (Supabase: Postgres + Realtime).
 *
 * Útvonalak: #/szoba (hub: létrehozás, belépés kóddal, Szobáim)  ·  #/szoba/KOD (lobbi → játék → eredmény)
 *
 * Működés röviden:
 *  - A supabase-js (js/vendor/supabase.js) csak itt, lustán töltődik be (script beszúrással). file:// és offline
 *    állapotban barátságos üzenet jelenik meg – az egyfájlos változat nem ágyazza be.
 *  - Névtelen bejelentkezés (anonymous sign-in) az első létrehozáskor / belépéskor; a munkamenet a böngészőben marad.
 *  - A kérdéseket a gazda választja ki a tesztközpont kérdésbankjából, és a szöveggel, a már összekevert opciókkal és
 *    a helyes válasz indexével együtt a rooms.questions mezőbe menti → mindenki ugyanazt látja ugyanabban a sorrendben.
 *  - Kétlépcsős válasz: kattintás = kijelölés, „✔ Véglegesítem” = beküldés (billentyű: 1–4 / A–D, Enter).
 *    Feleletválasztós és igaz–hamis körben félrekattintás-védelem (S.kattintas, js/parbaj.js): a kijelölés 2 mp múlva
 *    magától beküldődik (addig átválthat), ugyanarra koppintva azonnal véglegesít – de a beküldés ekkor is az ablak végén
 *    megy el, így a bónusz mindenkinél a kijelölés idejével számol; ha közben lejár az idő, a kijelölt válasz számít.
 *    Új kérdés után az első 300 ms koppintása nem számít. A szerverre csak a végleges válasz megy.
 *  - Időzítés: gondolkodási idő (rooms.seconds), és ha valaki már véglegesített, a többieknek legfeljebb
 *    rooms.after_first mp marad; ha mindenki beküldte, rövid eredményjelzés, majd jön a következő kérdés.
 *    Mindenki ugyanabból az adatból (started_at + players.answers) számolja – nincs külön „következő kérdés” üzenet.
 *    Az eredményjelzés ideje állítható (5–30 mp, alapból 10), vagy 👑 a gazda lépteti (supabase/szobak-8.sql; lásd timeline()).
 *  - Kérdéssor: 🏡 Családi kvíz (témák + nehézség) vagy 📚 Teljes tananyag; 5–100 kérdés (50 fölött szobak-8.sql kell);
 *    a helyes válasz betűje / az igaz–hamis meccsen belül kiegyensúlyozott (balance), és a gazda gépe a még nem látott
 *    kérdéseket választja (S.store 'szoba.latott', fresh) – visszavágón, bajnokságban sem ismétlődik, amíg van új.
 *  - ⚡ Gyors belépés: a #/szoba/KÓD a teljes tananyag nélkül is megjelenik (tools/kezdolap.js PARTIAL terv); a kérdésbank
 *    csak a gazdának kell (űrlap, kérdéssor), ő S.need-del várja meg.
 *  - Pontozás: helyes válasz 800 pont + legfeljebb 160 gyorsasági bónusz (a hátralévő idő arányában, tízesekre kerekítve).
 *    A bajnoki pont (helyezés alapú) ettől független. A meccs végén „Ezeket rontottad el” lista + gyakorlás (S.hibalista).
 *  - Az adatbázis-séma: supabase/szobak.sql … szobak-3.sql (kötelező), szobak-4.sql … szobak-6.sql (ajánlott, a kliens
 *    mindkét állapotban működik): beszúráskor csak room_code / nick / game megy; frissítéskor csak answers (+ game);
 *    nem tagként a belépő nézet a mitudi_room_peek RPC-ből jön, ha a közvetlen olvasás nem ad szobát.
 *  - Jelenlét: a játszmába lépés ideje (players.game_at, régebben a {q:-1} jelölő), kilépéskor {q:-2} jelölő; aki 2
 *    kérdést egymás után kihagy, arra a következőnél nem várunk (determinisztikus – mindenki ugyanígy számolja).
 *  - Élő frissítés Realtime-mal; ha az kiesik, 3 másodpercenkénti lekérdezés (polling).
 *
 *  - Válaszvédelem (supabase/szobak-6.sql): a megoldás nincs a rooms.questions-ben; kérdésenként a kör lezárása után
 *    jön a mitudi_room_keys RPC-ből. (A gazda gépe a kérdéssor összeállításakor látja – ő a kvízmester.)
 *  - Kilépés játék közben: a ✕ gomb, az appon belüli továbblépés és a lap bezárása is {q:-2} jelölőt küld.
 *  - ▶ Visszatérés: amíg a szoba a lobbiban vár vagy fut, S.store 'szoba.aktiv' = { c, h, t } (h: 0 játékos, 1 gazda,
 *    2 lobbimester); a többi oldalon lebegő „▶ Vissza” gomb (#szb-pill), a hubon „▶ Folytatás” kártya. Véget ért szobánál
 *    és a ✕ Szoba elhagyása után törlődik. A gazdánál / lobbimesternél a szobakód ragadós sávban (.szb-cbar) másolható.
 *
 *  - 🎓 Lobbimester mód (rooms.settings.lm = 1; supabase/szobak-7.sql kell hozzá): Kahoot-szerű osztálykvíz. A gazda
 *    (bárki lehet) NEM játékos – nincs players-sora; a gépe a kivetítő (lmLobby → lmCount → lmPlay → lmFinal nézet,
 *    ⛶ teljes képernyő). Legfeljebb 100 játékos. Csak feleletválasztós kérdések, forrás: a MiTudi kérdésbankja, egy
 *    ✏️ saját pakli (localStorage 'sajat.paklik') vagy a 🧩 Kérdés-összeállító kosara (S.kosarItems). Beállítható:
 *    kérdésszám, idő (5–240 mp; a kérdés „sec” mezőjében), pont (p) és bónusz (b): helyes = p + legfeljebb b,
 *    after_first, léptetés: kézi (man – a lobbimester „▶ Következő kérdés” gombja a settings.st tömbbe írja a következő
 *    kérdés kezdetét, „⏭ Idő vége most” a settings.ce-be a korai lezárást, a végén „🏁 Eredmények” = finished) vagy
 *    automatikus (rv mp eredményjelzés). A szerver mitudi_room_closed függvénye ugyanígy számol (kulcskiadás).
 *    A lobbimester gépe a megoldásokat az indításkor elteszi (S.store 'szoba.lmk'), a diákoké csak a kör lezárása után kapja. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var SB_URL = 'https://acrlrhijksveqsuirbxt.supabase.co';
  var SB_KEY = 'sb_publishable_HJ2RCgin6oJ3UaISCRIYNA_Loc9Tlss'; /* nyilvános (publishable) kulcs – a jogosultságot az RLS adja */
  var LIB = 'js/vendor/supabase.js', HOME = 'https://mitudi.hu/';
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; /* nincs 0/O és 1/I */
  var REVEAL = 5000, LEAD = 3000, MAXP = 50, POLL = 3000, EXPIRE = 24 * 3600 * 1000;
  var OFFLINE = S.t('Az online szobákhoz internet kell – nyisd meg a https://mitudi.hu oldalon.');
  var sb = null, libState = 0, libWait = [], uid = null, cleanup = null;
  var skew = +S.store.get('szoba.skew', 0) || 0;

  /* ---------- könyvtár, kapcsolat, idő ---------- */
  function online() { return typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && navigator.onLine !== false; }
  function loadLib(cb) {
    if (sb) { cb(null); return; }
    if (!online()) { cb('offline'); return; }
    libWait.push(cb);
    if (libState === 1) return;
    libState = 1;
    function done(err) { libState = err ? 0 : 2; var w = libWait; libWait = []; w.forEach(function (f) { f(err); }); }
    function make() {
      try {
        sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'mitudi-szoba-auth' } });
        done(null);
      } catch (e) { done('offline'); }
    }
    if (window.supabase && window.supabase.createClient) { make(); return; }
    var s = document.createElement('script');
    s.src = LIB; s.async = true;
    s.onload = function () { if (window.supabase && window.supabase.createClient) make(); else done('offline'); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); done('offline'); };
    document.head.appendChild(s);
  }
  function getUid() {
    return sb.auth.getSession().then(function (r) { var s = r && r.data && r.data.session; uid = s ? s.user.id : null; return uid; }, function () { return null; });
  }
  /* egyszerre csak EGY névtelen belépés fut (a szoba, a heti kihívás és az osztályterem egyszerre is kérheti) –
   * különben két névtelen munkamenet születhetne, és az egyik eredményei „gazdátlanná” válnának */
  var authP = null;
  function ensureAuth() {
    if (authP) return authP;
    authP = getUid().then(function (id) {
      if (id) return id;
      return sb.auth.signInAnonymously().then(function (x) {
        if (!x || x.error || !x.data || !x.data.user) throw (x && x.error) || { message: 'anonymous sign-in failed' };
        uid = x.data.user.id; return uid;
      });
    }).then(function (id) { authP = null; return id; }, function (e) { authP = null; throw e; });
    return authP;
  }
  /* Közös Supabase-kapcsolat (a 🏫 Osztályterem – js/osztaly.js – is ezt használja; egy névtelen munkamenet mindkettőhöz). */
  S.sb = {
    online: online,
    ready: loadLib,                                  /* S.sb.ready(function (err) { … }) – err: 'offline' vagy null */
    client: function () { return sb; },
    uid: function () { return uid; },
    getUid: function () { return sb ? getUid() : Promise.resolve(null); },
    ensureAuth: function () { return ensureAuth(); },
    /* a szerver órájához igazított idő (ms) – a heti kihívás hétkulcsához is */
    now: function () { return now(); },
    syncClock: function () { return sb ? syncClock() : Promise.resolve(); },
    /* ctx: más modul (pl. 'heti') – a jogosultsági hiba szövege ne a szobáról szóljon */
    errText: function (e, ctx) { return errText(e, ctx); }
  };
  function errText(e, ctx) {
    var m = String((e && (e.message || e.error_description || e.code)) || e || ''), c = String((e && e.code) || '');
    if (navigator.onLine === false || /failed to fetch|network|load failed|fetch/i.test(m)) return S.t('Nem érem el a szervert. Ellenőrizd az internetkapcsolatot, és próbáld újra.');
    if (/tul_sok_proba/i.test(m)) return S.t('Túl sok nem létező szobakód rövid idő alatt – próbáld újra egy óra múlva.');
    if (/szoba_tele/i.test(m)) return S.t('Ez a szoba betelt. Kérj új kódot a gazdától.');
    if (/anonymous|nincs_munkamenet/i.test(m)) return S.t('A névtelen belépés most nem elérhető a szerveren. Próbáld újra később.');
    if (/rate limit|too many|429/i.test(m)) return S.t('Túl sok próbálkozás rövid idő alatt – várj egy kicsit, és próbáld újra.');
    if (c === '42501' || /row-level security|permission|42501/i.test(m)) return ctx ? S.t('Ehhez nincs jogosultságod.') : S.t('Ehhez nincs jogosultságod ebben a szobában.');
    return S.t('Hiba történt: ') + m;
  }
  /* nincs olvasási jog (supabase/szobak-5.sql: a szobát csak a tagjai olvashatják) */
  function isDenied(e) { return !!e && (String(e.code) === '42501' || /permission denied|row-level security/i.test(e.message || '')); }
  /* a hívott RPC nincs a szerveren (a supabase/szobak-4.sql még nincs lefuttatva) */
  function noRpc(e) { return !!e && (e.code === 'PGRST202' || e.code === '42883' || /could not find the function|function .* does not exist/i.test(e.message || '')); }
  function now() { return Date.now() + skew; }
  /* 🏁 visszaszámlálók (.szb-cd data-at = szerveridő ms): a kirajzolás csak fázisváltáskor frissül, ezért külön léptetjük */
  if (typeof document !== 'undefined') setInterval(function () {
    var els = document.querySelectorAll('.szb-cd[data-at]');
    for (var i = 0; i < els.length; i++) { var v = String(Math.max(0, Math.ceil((+els[i].getAttribute('data-at') - now()) / 1000))); if (els[i].textContent !== v) els[i].textContent = v; }
  }, 500);
  /* egyetlen beszúrás idejéből becsült eltérés: csak ha még nincs pontos (többméréses) szinkron – különben azt rontaná el */
  function softSkew(iso, t0, t1) { if (!clockAt) setSkew(iso, t0, t1); }
  function setSkew(iso, t0, t1) {
    var s = Date.parse(iso); if (!isFinite(s)) return;
    skew = Math.round(s - (t0 + t1) / 2); S.store.set('szoba.skew', skew);
  }
  /* Ha a supabase/szobak-2.sql le van futtatva, a szerver pontos idejét kérdezzük le; különben a beszúrt sorok
   * created_at / joined_at mezőjéből (vagy a korábban eltárolt eltérésből) dolgozunk. */
  /* ⏱ több mérés, és a legrövidebb oda-vissza idejű számít: az első kérés (kapcsolatfelépítés, lassú mobilnet) aszimmetrikus
   * késése akár másodpercekkel is elcsúsztathatná az órát – ilyenkor az egyik játékos később látná a kérdést, mint a többiek.
   * A szobában percenként és a lap előtérbe kerülésekor újramérünk (js/szobak.js tick / onVis). */
  var clockAt = 0, clockP = null;
  function syncClock() {
    if (clockP) return clockP;
    var best = null, i = 0;
    function one() {
      var t0 = Date.now();
      return sb.rpc('mitudi_now').then(function (r) {
        var t1 = Date.now(), ts = r && !r.error && r.data ? Date.parse(r.data) : NaN;
        if (isFinite(ts) && (!best || t1 - t0 < best.rtt)) best = { rtt: t1 - t0, iso: r.data, t0: t0, t1: t1 };
      }, function () {}).then(function () { if (++i < 4 && !(best && best.rtt < 120)) return one(); });
    }
    clockP = one().then(function () { clockP = null; clockAt = Date.now(); if (best) setSkew(best.iso, best.t0, best.t1); }, function () { clockP = null; });
    return clockP;
  }
  function clockOld(ms) { return !clockP && Date.now() - clockAt > ms; }

  /* ---------- segédek ---------- */
  function rnd(n) {
    if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  }
  function genCode() { var c = ''; for (var i = 0; i < 5; i++) c += ALPHA.charAt(rnd(ALPHA.length)); return c; }
  var BAD_EXACT = ['szar', 'szaros', 'szarhazi', 'buzi', 'pina', 'segg', 'seggfej', 'anyad', 'kurva', 'picsa', 'geci', 'fasz', 'cock', 'dick', 'cunt', 'twat', 'prick', 'slut', 'whore', 'retard', 'fag', 'faggot'];
  var BAD_PREFIX = ['fasz', 'geci', 'kurv', 'picsa', 'basz', 'bazdm', 'kocsog', 'ribanc', 'fuck', 'shit', 'bitch', 'nigg', 'asshole', 'motherf', 'buzik', 'pinas'];
  function cleanNick(s) {
    s = String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
    return s.replace(/[^\s.,_\-!?]+/g, function (w) {
      var n = S.norm(w).replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/\$/g, 's').replace(/[^a-z]/g, '');
      var bad = n && (BAD_EXACT.indexOf(n) >= 0 || BAD_PREFIX.some(function (p) { return n.indexOf(p) === 0; }));
      return bad ? w.charAt(0) + new Array(w.length).join('*') : w;
    });
  }
  function baseUrl() {
    var h = location.hostname;
    if (/^https?:$/.test(location.protocol) && h && h !== 'localhost' && h !== '127.0.0.1' && !/^(192\.168|10)\./.test(h)) return location.origin + location.pathname;
    return HOME;
  }
  function inviteUrl(code) { return baseUrl() + '#/szoba/' + code; }
  /* vágólapra másolás; a gomb 1,8 mp-ig „✓ Másolva”, aztán visszakapja az eredeti feliratát (inp nélkül ideiglenes mezővel) */
  function copyText(text, inp, btn) {
    var lbl = btn ? btn.getAttribute('data-lbl') || btn.innerHTML : '';
    function ok() {
      if (!btn) return;
      btn.setAttribute('data-lbl', lbl); btn.textContent = S.t('✓ Másolva'); btn.classList.add('szb-copied');
      clearTimeout(btn._szbT); btn._szbT = setTimeout(function () { btn.innerHTML = lbl; btn.removeAttribute('data-lbl'); btn.classList.remove('szb-copied'); }, 1800);
    }
    function legacy() {
      var tmp = null;
      if (!inp) { tmp = inp = document.createElement('textarea'); tmp.value = text; tmp.setAttribute('readonly', ''); tmp.className = 'szb-cliptmp'; document.body.appendChild(tmp); }
      inp.select(); try { document.execCommand('copy'); } catch (e) { /* nincs vágólap */ }
      if (tmp && tmp.parentNode) tmp.parentNode.removeChild(tmp);
      ok();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, legacy); else legacy();
  }
  function remember(code, title, host) { /* host: 1 = gazda, 2 = lobbimester */
    var l = S.store.get('szoba.lista', []).filter(function (x) { return x && x.c !== code; });
    l.unshift({ c: code, t: String(title || '').slice(0, 80), h: host === 2 ? 2 : host ? 1 : 0, d: Date.now() });
    S.store.set('szoba.lista', l.slice(0, 20));
  }
  /* ▶ az a szoba, ahová vissza lehet térni: S.store 'szoba.aktiv' = { c: kód, h: 0 játékos / 1 gazda / 2 lobbimester,
   * t: mikor láttuk utoljára aktívnak }. A szoba oldala írja, amíg a szoba a lobbiban vár vagy fut, és tagja (gazdája)
   * vagyunk; törlődik, ha a szoba véget ért, vagy a „✕ Szoba elhagyása” gombbal kilépett. 24 óra után magától lejár. */
  var AKT = 'szoba.aktiv';
  function getActive() {
    var a = S.store.get(AKT, null);
    if (!a || typeof a !== 'object' || !/^[A-Z0-9]{4,8}$/.test(String(a.c || ''))) return null;
    if (!(Date.now() - (+a.t || 0) < EXPIRE)) { S.store.set(AKT, null); return null; }
    return a;
  }
  function setActive(c, h) {
    var a = getActive();
    if (!a || a.c !== c) { pillOff = ''; pillSt = ''; pillAt = 0; }
    S.store.set(AKT, { c: c, h: h === 2 ? 2 : h ? 1 : 0, t: Date.now() });
  }
  function clearActive(c) {
    var a = S.store.get(AKT, null);
    if (a && (!c || a.c === c)) S.store.set(AKT, null);
    pillPaint();
  }
  function roomTitle(c) { var x = S.store.get('szoba.lista', []).filter(function (y) { return y && y.c === c; })[0]; return (x && x.t) || ''; }
  function actName(h) { return h === 2 ? S.t('🎓 Lobbimester-szoba') : S.t('🌐 Párbajszoba'); }
  function topicKey(r) { var t = (r && r.topic) || ''; var i = t.indexOf('|'); return i >= 0 ? t.slice(0, i) : ''; }
  /* 🔥 a Dühöngő térkép-, szám-, sorrend-, párosítás- és rajzkörei nem a választott témából jönnek (élő teszt: a fejléc csak a
   * témát mutatta) – ilyenkor a fejléc ezt is kiírja */
  var GEN_Y = { map: 1, num: 1, ord: 1, pair: 1, part: 1 };
  function genTxt(has) { return has ? S.t(' + vegyes témájú körök (térkép, szám, sorrend, párosítás, rajz)') : ''; }
  function topicLabel(r) { var t = (r && r.topic) || ''; var i = t.indexOf('|'); return i >= 0 ? t.slice(i + 1) : (t || '🎲 Vegyes'); }
  function crumbs(last) {
    return '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span>' + (last ? '<a href="#/szoba">' + S.t('Online párbajszoba') + '</a><span>›</span><span>' + esc(last) + '</span>' : '<span>' + S.t('Online párbajszoba') + '</span>') + '</nav>';
  }
  function offlineCard() {
    return '<div class="card pad szb-warn"><p><b>📡 ' + esc(OFFLINE) + '</b></p><p class="muted">' + S.t('Internet nélkül is játszhatsz: a') + ' <a href="#/parbaj">' + S.t('⚔️ Párbaj') + '</a> ' + S.t('egy eszközön, két játékossal működik.') + '</p>' +
      '<p><a class="btn primary" href="' + HOME + '#/szoba">' + S.t('🌐 mitudi.hu megnyitása') + '</a></p></div>';
  }

  /* 🛡️ rövid, gyereknek is érthető biztonsági tájékoztató a becenév mező mellé (hub + belépés).
   * Az adatbázisban (supabase/szobak*.sql) nincs automatikus törlés, ezért időtartamot nem ígérünk. */
  var REPORT = 'mitudi.hibak@gmail.com';
  function reportHref(code) {
    return 'mailto:' + REPORT + '?subject=' + encodeURIComponent(S.t('Jelzés: párbajszoba') + (code ? ' ' + code : '')) +
      '&body=' + encodeURIComponent(S.t('Szia!\n\nValami rosszul esett egy párbajszobában.\nSzobakód: {c}\nMi történt? (pl. csúnya becenév):\n\n', { c: code || '–' }));
  }
  function safetyNote(code) {
    return '<div class="szb-safe" role="note"><p class="szb-safe-h"><b>' + S.t('🛡️ Biztonságban játszani') + '</b></p><ul>' +
      '<li>' + S.t('Ne a valódi nevedet írd be – válassz egy becenevet (pl. Villám)!') + '</li>' +
      '<li>' + S.t('A becenevedet és a pontjaidat mindenki látja, aki a szobában van.') + '</li>' +
      '<li>' + S.t('A szoba adatai csak a játékhoz kellenek – más adatot nem kérünk tőled.') + '</li>' +
      '<li>' + S.t('Ne írd meg, hol laksz vagy melyik iskolába jársz.') + '</li>' +
      '<li>' + S.t('Ha valaki kellemetlenül viselkedik, lépj ki a szobából.') + '</li>' +
      '<li>' + S.t('Ha valami rosszul esik, szólj egy felnőttnek, és jelezd nekünk is:') + ' <a href="' + esc(reportHref(code)) + '">' + S.t('✉️ Jelzés küldése') + '</a></li></ul>' +
      '<p class="szb-safe-more"><a href="#/adatvedelem">' + S.t('🔒 Adatvédelem – mit tárolunk?') + '</a></p></div>';
  }

  /* ---------- kérdések a tesztközpont bankjából ---------- */
  function validQ(q) { return q && typeof q.q === 'string' && Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 6 && typeof q.answer === 'number' && q.options[q.answer] != null; }
  /* a kulcs („spec”) formátuma és a szint szerinti válogatás: js/szintek.js (S.szintek) */
  function poolFor(key) { return S.szintek.pool(key || '').filter(function (it) { return validQ(it.q); }); }
  function mcQuestion(it) {
    var order = S.shuffle(it.q.options.map(function (o, i) { return i; }));
    return { q: it.q.q, o: order.map(function (i) { return String(it.q.options[i]); }), a: order.indexOf(it.q.answer),
      x: String(it.q.explain || '').slice(0, 600), s: (it.g.icon ? it.g.icon + ' ' : '') + it.t.title + (it.q.st && S.szintek.subTitle && it.g.id === 'csaladi' ? ' · ' + S.szintek.subTitle(it.t.id, it.q.st).replace(/^\S+\s/, '') : '') };
  }
  function makeQuestions(key, n) { return balance(ladder(pick(poolFor(key), n, key, bankTxt), key).map(mcQuestion)); }
  /* 👀 egy bankkérdés kivonata az ismétlődés-szűréshez: a kérdés ÉS a helyes válasz (ugyanazzal a szöveggel több különböző
   * kérdés is van, pl. „Melyik mondat helyes?”); a legacy: a régebbi, csak a kérdésszövegből készült „látott” bejegyzések */
  function bankTxt(it) { return it.q.q + '|' + String(it.q.options[it.q.answer]); }
  bankTxt.legacy = function (it) { return it.q.q; };
  function isBank(list) { var x = list && list[0]; return !!(x && x.q && typeof x.q === 'object' && Array.isArray(x.q.options)); }
  function lvOf(it) { var l = Math.round(+(it.q && it.q.lv) || 2); return l < 1 ? 1 : l > 3 ? 3 : l; }
  /* n kérdés a listából (fresh); 📈 „Vegyes” nehézségnél (N:L) szintenként nagyjából n/3 – így biztosan van könnyű és nehéz is
   * (ha egy szinten kevés a kérdés, a többi szintről pótoljuk) */
  function pick(list, n, key, txt) {
    if (!S.szintek.isLadder || !S.szintek.isLadder(key || '') || n < 3) return fresh(list, n, txt);
    var by = [[], [], []], b = Math.floor(n / 3), want = [b, b, b], out = [], got = {}, div = divNew();
    if (n % 3 >= 1) want[1]++;
    if (n % 3 === 2) want[0]++;
    list.forEach(function (it) { by[lvOf(it) - 1].push(it); });
    by.forEach(function (l, i) { fresh(l, want[i], txt, div).forEach(function (it) { var h = qHash(txt(it)); if (!got[h]) { got[h] = 1; out.push(it); } }); });
    if (out.length < n) fresh(list.filter(function (it) { return !got[qHash(txt(it))]; }), n - out.length, txt, div).forEach(function (it) { out.push(it); });
    return out;
  }
  /* 📈 „Vegyes” nehézség (N:L): a kiválasztott kérdések könnyűtől a nehézig sorban – mint a tévés kvízekben;
   * egy szinten belül a sorrend véletlen marad (a fresh() már összekeverte) */
  function ladder(list, key) {
    if (!S.szintek.isLadder || !S.szintek.isLadder(key || '')) return list;
    return list.map(function (it, i) { return { it: it, i: i, l: +(it.q && it.q.lv) || 2 }; })
      .sort(function (a, b) { return a.l - b.l || a.i - b.i; }).map(function (x) { return x.it; });
  }

  /* 👀 Ismétlődés ellen: ezen az eszközön látott kérdések (S.store 'szoba.latott' – a kérdésszöveg rövid kivonata,
   * a legrégebbitől a legújabbig, legfeljebb LAT_MAX). A gazda gépe a kérdéssort a még nem látott kérdésekből rakja
   * össze, és ha azok elfogytak, a legrégebben látottakból. A játékosok gépe a kör eredményjelzésekor (és a meccs végén)
   * jegyzi fel, a gazdáé az indításkor is – így egy bajnokság / visszavágó sem ismétel, amíg van új kérdés. */
  var LAT = 'szoba.latott', LAT_MAX = 5000, latMemo = null;
  function qHash(s) {
    s = String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    var h = 2166136261; /* FNV-1a, 32 bit */
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0; }
    return h.toString(36);
  }
  function latList() { if (!latMemo) { var a = S.store.get(LAT, []); latMemo = Array.isArray(a) ? a.filter(function (x) { return typeof x === 'string'; }) : []; } return latMemo; }
  function latIdx() { var o = {}; latList().forEach(function (h, i) { o[h] = i + 1; }); return o; }
  /* a megadott szövegek feljegyzése „most láttam”-ként (a lista végére) */
  function seen(texts) {
    var a = latList(), add = {};
    texts.forEach(function (t) { if (t) add[qHash(t)] = 1; });
    var keys = Object.keys(add); if (!keys.length) return;
    a = a.filter(function (h) { return !add[h]; }).concat(keys);
    if (a.length > LAT_MAX) a = a.slice(a.length - LAT_MAX);
    latMemo = a; S.store.set(LAT, a);
  }
  function qText(x) {
    if (!x || typeof x !== 'object') return '';
    var y = x.y || 'mc';
    if (y === 'mc') return x.q + (Array.isArray(x.o) && typeof x.a === 'number' && x.o[x.a] != null ? '|' + String(x.o[x.a]) : ''); /* = bankTxt */
    if (y === 'bet') return '';
    return y === 'tf' ? (x.dv ? x.q : x.st || x.q) : y === 'pair' ? x.q + ' ' + (x.l || []).join('|') : y === 'ord' ? x.q + ' ' + (x.o || []).slice().sort().join('|') : x.q;
  }
  /* n elem a listából: előbb a még nem látottak (véletlen sorrendben), aztán a legrégebben látottak */
  function fresh(list, n, txt, div) {
    var ix = latIdx(), sh = S.shuffle(list.slice()), lg = txt.legacy, rk = sh.map(function (it, i) { var h = qHash(txt(it)); return { it: it, h: h, r: Math.max(ix[h] || 0, lg ? ix[qHash(lg(it))] || 0 : 0), i: i }; });
    rk.sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    var seenTxt = {}, out = [], d = div || divNew();
    /* 1. kör: változatosság (🗂 egy résztémából legfeljebb DIV_CAT kérdés, ugyanaz a helyes válasz / téma ne legyen kétszer);
     * 2. kör: ha így nem jön ki n kérdés (pl. egyetlen szűk résztéma), a maradékot megkötés nélkül pótoljuk */
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < rk.length && out.length < n; i++) {
        var t = rk[i].h; if (seenTxt[t]) continue; /* ugyanaz a kérdés két témában se jöjjön kétszer */
        if (pass === 0 && !divOk(d, rk[i].it)) continue;
        seenTxt[t] = 1; divAdd(d, rk[i].it); out.push(rk[i].it);
      }
    }
    return out;
  }
  /* 🗂 Változatosság egy meccsen belül (élő tesztben egy 10-es meccsben 4 étel-ital és 3 zászlós kérdés jött, és kétszer
   * Ausztrália volt a helyes válasz): kategória = téma + résztéma (st); a helyes válasz „szótövei” (5 betűs eleje a legalább
   * 5 betűs szavaknak, pl. Ausztrália / Ausztráliában → „auszt”) egy meccsen egyszer fordulhatnak elő. */
  /* ❓ megerősítő ablak a lapon belül (a window.confirm egyes beágyazott böngészőkben / telefonos appokban csendben
   * „nem”-et ad – élő teszt: a „✕ Szoba elhagyása” gazdaként meccs közben semmit sem csinált). A <body>-ba kerül,
   * így a nézet újrarajzolása nem tünteti el. S.megerosit(szöveg, igen-felirat, cb(igen)) */
  S.megerosit = S.megerosit || function (msg, yes, cb) {
    if (typeof document === 'undefined' || !document.body) { cb(window.confirm(msg)); return; }
    var old = document.getElementById('mt-confirm'); if (old) old.parentNode.removeChild(old);
    var w = document.createElement('div'); w.id = 'mt-confirm'; w.className = 'mt-confirm'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.innerHTML = '<div class="mt-confirm-box card pad"><p></p><p class="mt-confirm-btns"><button type="button" class="btn" data-v="0">' + S.esc(S.t('Mégse')) + '</button> <button type="button" class="btn primary" data-v="1"></button></p></div>';
    w.querySelector('p').textContent = msg; w.querySelector('[data-v="1"]').textContent = yes || S.t('Igen');
    var done = false, prevFocus = document.activeElement;
    function end(v) { if (done) return; done = true; document.removeEventListener('keydown', key, true); if (w.parentNode) w.parentNode.removeChild(w); try { if (prevFocus && prevFocus.focus) prevFocus.focus(); } catch (e) { /* nem baj */ } cb(v); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); end(false); } }
    w.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-v]'); if (b) end(b.getAttribute('data-v') === '1'); else if (e.target === w) end(false); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(w); w.querySelector('[data-v="1"]').focus();
  };
  var DIV_CAT = 2;
  function divNew() { return { cat: {}, ans: {}, opt: {} }; }
  /* 🔁 ugyanaz a válaszlehetőség (pl. „Gerbeaud” kitöltőként) se jöjjön kétszer egy meccsen (élő teszt) */
  function divOpt(it) {
    var q = it && it.q; if (!q || !Array.isArray(q.options)) return [];
    return q.options.map(function (o) { return String(o).toLowerCase().replace(/^(a|az)\s+/, '').replace(/[^0-9a-záéíóöőúüű]+/g, ' ').trim(); }).filter(function (o) { return o.length >= 5 && !/^[0-9 ]+$/.test(o); });
  }
  function divCat(it) { var q = it && it.q; if (!q || typeof q !== 'object' || !q.st) return ''; return ((it.t && it.t.id) || '') + '/' + q.st; }
  function divAns(it) {
    var q = it && it.q; if (!q || !Array.isArray(q.options) || q.options[q.answer] == null) return [];
    return (String(q.options[q.answer]).toLowerCase().replace(/[^0-9a-záéíóöőúüű\s-]/g, ' ').match(/[a-záéíóöőúüű]{5,}/g) || [])
      .map(function (w) { return w.slice(0, 5); });
  }
  function divOk(d, it) {
    var c = divCat(it); if (c && (d.cat[c] || 0) >= DIV_CAT) return false;
    return !divAns(it).some(function (w) { return d.ans[w]; }) && !divOpt(it).some(function (o) { return d.opt[o]; });
  }
  function divAdd(d, it) { var c = divCat(it); if (c) d.cat[c] = (d.cat[c] || 0) + 1; divAns(it).forEach(function (w) { d.ans[w] = 1; }); divOpt(it).forEach(function (o) { d.opt[o] = 1; }); }
  /* ⚖️ kiegyensúlyozott válaszbetűk: a helyes válasz helye a meccsen belül egyenletesen oszlik el (rétegzetten),
   * és legfeljebb 2 egymás utáni kérdésnél ugyanaz a betű. A többi opció sorrendje véletlen. Csak az „a”-val bíró
   * feleletválasztós (y: mc vagy nincs y) kérdéseket rendezi át – a sorrendjük nem változik (a Dühöngő mc-köreit is: makeMix). */
  function pickSlot(m, cnt, prev) {
    var c = [];
    for (var k = 0; k < m; k++) if (!(prev.length >= 2 && prev[prev.length - 1] === k && prev[prev.length - 2] === k)) c.push(k);
    var lo = Math.min.apply(null, c.map(function (k) { return cnt[k] || 0; }));
    c = c.filter(function (k) { return (cnt[k] || 0) === lo; });
    return c[rnd(c.length)];
  }
  function balance(Q) {
    var cnt = {}, prev = [];
    Q.forEach(function (x) {
      if (!x || (x.y && x.y !== 'mc') || !Array.isArray(x.o) || typeof x.a !== 'number' || x.o[x.a] == null) return;
      var m = x.o.length, t = pickSlot(m, cnt, prev), idx = S.shuffle(x.o.map(function (o, i) { return i; }).filter(function (i) { return i !== x.a; }));
      idx.splice(t, 0, x.a);
      x.o = idx.map(function (i) { return x.o[i]; }); if (Array.isArray(x.g)) x.g = idx.map(function (i) { return x.g[i]; }); /* 🗺️ a térképes kör pöttyei a betűkkel együtt mozognak */
      x.a = t; cnt[t] = (cnt[t] || 0) + 1; prev.push(t);
    });
    return Q;
  }
  /* 🎓 lobbimester: a kérdések forrása – a MiTudi kérdésbankja (S.szintek), egy ✏️ saját pakli (js/sajat.js,
   * localStorage 'sajat.paklik') vagy a 🧩 Kérdés-összeállító kosara (js/osszeallito.js, S.kosarItems) */
  function deckList() { var d = S.store.get('sajat.paklik', []); return Array.isArray(d) ? d.filter(function (x) { return x && x.id && Array.isArray(x.items); }) : []; }
  function kosarN() { var c = S.store.get('osszeallito.kosar', []); return Array.isArray(c) ? c.length : 0; }
  function lmPool(c) {
    if (c.src === 'pakli') {
      var d = deckList().filter(function (x) { return x.id === c.pk; })[0];
      return d ? d.items.map(function (q) { return { q: q, g: { icon: '✏️' }, t: { title: d.title } }; }).filter(function (it) { return validQ(it.q); }) : [];
    }
    if (c.src === 'kosar') return (S.kosarItems ? S.kosarItems() : []).filter(function (it) { return validQ(it.q); });
    return poolFor(c.k);
  }
  function srcLabel(c) {
    if (c.src === 'pakli') return '✏️ ' + (c.pt || S.t('Saját pakli'));
    if (c.src === 'kosar') return S.t('🧩 Kérdés-összeállító kosara');
    return labelFor(c.k, c);
  }
  /* 🔥 Dühöngő: vegyes körök (js/duhongo.js) – a kérdés „y” mezője a játékfajta; „sec” a kör gondolkodási ideje */
  var DH = S.t('Dühöngő');
  function makeMix(key, n, types, sec) {
    return balance(S.duhongo.make({ pool: poolFor(key), tfs: S.szintek.tfPool ? S.szintek.tfPool(key || '') : [], n: n, types: types, mcq: mcQuestion, seconds: sec, k: key || '',
      fresh: function (list, k, txt) { return fresh(list, k, isBank(list) ? bankTxt : txt); }, txt: qText }));
  }
  function isMixQ(Q) { return Array.isArray(Q) && Q.some(function (x) { return x && x.y && !x.gm; }); }
  /* 🎉 Külön játékmódok (cfg.gm; a kérdés „gm” mezője is jelzi – így a pontozás a kérdéssorból is tudja):
   *   vote  – 🗳️ Ki a legvalószínűbb? (y: 'vote', o: a játékosok nevei, pid: a players.id-k – az indításkor töltve)
   *   scale – 🎚️ Ráhangolódó (y: 'scale', lo / hi: a skála két végének felirata)
   *   elet  – ❤️ Ki marad állva? (y: 'tf' a választott témából, 3 élet)
   *   licit – 💰 Licitkvíz (minden kérdés két kör: y: 'bet' – a tét, majd a feleletválasztós kérdés)
   * A vote / scale / bet körnek nincs megoldása: „a: 0” álmegoldás (a szerver ezt is a kulcsok közé teszi), a pontozás nem tőle függ.
   * A kérdések a data/csaladi-parti.js-ből (S.partiKerdesek = { vote: [{q, k}], scale: [{q, lo, hi, k}] }) jönnek.
   * ✍️ Szöveges módok (a játékos beír valamit – players.answers: { q, k: 0, v: 'szöveg' }; a szerver a supabase/szobak-11.sql
   * óta megtartja a v-t, ezért csak srvV >= 11 esetén indíthatók). A kérdések a data/csaladi-blof.js-ből
   * (S.blofKerdesek = { blof: [{ q: '… _____ …', a, alt, x, k, lv }], szaz: [{ q, l: [{ t, p, s }], k }] }):
   *   blof – 🤥 Blöffölő: minden kérdés két kör: y: 'bw' (kamu kiegészítés írása; titkos: real = a helyes, d.alt = elfogadott
   *          változatok, d.f = tartalék kamuk más kérdések válaszaiból, x = magyarázat), majd y: 'bv' (szavazás – a lehetőségek
   *          a bw-kör érvényes kamuiból + a valódiból, determinisztikusan keverve: blofOpts)
   *   szaz – 💯 Száz emberből: y: 'sz' (egy szó / rövid válasz; titkos: d.l = a rangsorolt lista szinonimákkal)
   * A szöveges módokban az „ha valaki már válaszolt” korai lezárás ki van kapcsolva (after_first = 0) – írni idő kell;
   * a kör csak akkor zárul korán, ha mindenki beküldött. */
  var GMS = ['vote', 'scale', 'elet', 'licit', 'blof', 'szaz'], LIC_N = 25, LIC0 = 1000, BETS = [100, 300, 500], LIVES = 3, SURV = 2000;
  var GMCAP = { licit: LIC_N, blof: 15, szaz: 25 }, TXG = { blof: 1, szaz: 1 }, TXT_MAX = 40, TXT_SRV = 11;
  var BLOF_HIT = 600, BLOF_REAL = 1000, BLOF_FOOL = 500, SZ_PTS = [1000, 800, 650, 500, 400, 300, 200, 150], SZ_FAM = 100, SZ_FAMMAX = 300;
  var GMI = {
    vote: { ico: '🗳️', t: S.t('Ki a legvalószínűbb?'), d: S.t('Nincs jó válasz: titokban rászavazol valakire a szobából – aki a többséggel egyezik, pontot kap.') },
    scale: { ico: '🎚️', t: S.t('Ráhangolódó'), d: S.t('1–10-es skálán tippelsz – aki a legközelebb van a társaság átlagához, viszi a legtöbb pontot.') },
    elet: { ico: '❤️', t: S.t('Ki marad állva?'), d: S.t('Gyors igaz/hamis sorozat 3 élettel – aki utoljára talpon marad, nagy bónuszt kap.') },
    licit: { ico: '💰', t: S.t('Licitkvíz'), d: S.t('Minden kérdés előtt licitálsz a pontjaidból: jó válasz = +tét, rossz = −tét.') },
    blof: { ico: '🤥', t: S.t('Blöffölő'), d: S.t('Egy hiányos, meglepő tény – írj bele hihető kamut, aztán találd meg az igazit a többiek kamui között.') },
    szaz: { ico: '💯', t: S.t('Száz emberből'), d: S.t('Írd be a legkézenfekvőbb választ – minél előrébb van a toplistán, annál több pont.') }
  };
  var MODE_D = { '': S.t('Feleletválasztós kérdések a választott témából – a gyors és pontos válasz ér a legtöbbet.'), d: S.t('Vegyes körök: térkép, számtipp, sorba rendezés, párosítás, igaz/hamis…') };
  var LVN = { 1: S.t('könnyű'), 2: S.t('közepes'), 3: S.t('nehéz') };
  /* témaválasztás nélküli módok (a kérdések a családi parti-, illetve blöff-fájlból jönnek) */
  function isParty(gm) { return gm === 'vote' || gm === 'scale' || gm === 'blof' || gm === 'szaz'; }
  function partiList(t) {
    var txt = TXG[t], P = txt ? S.blofKerdesek : S.partiKerdesek, a = P && Array.isArray(P[t]) ? P[t] : [];
    return a.filter(function (x) {
      if (!x || typeof x.q !== 'string' || !x.q.trim()) return false;
      if (t === 'blof') return /_{3,}/.test(x.q) && typeof x.a === 'string' && !!cleanTxt(x.a);
      if (t === 'szaz') return Array.isArray(x.l) && x.l.filter(function (e) { return e && typeof e.t === 'string' && cleanTxt(e.t); }).length >= 3;
      return true;
    });
  }
  /* a kör ideje: vote / scale legfeljebb 20 mp, a tét 15 mp, az igaz/hamis sorozat legfeljebb 15 mp – de sosem több a beállítottnál;
   * ✍️ írás: 🤥 45 mp, 💯 30 mp (vagy a beállított, ha az több; legfeljebb 60), 🤥 szavazás: 20 mp */
  function gmSec(c, y) {
    if (y === 'bw') return Math.min(60, Math.max(45, c.s));
    if (y === 'sz') return Math.min(60, Math.max(30, c.s));
    if (y === 'bv') return 20;
    return y === 'bet' || y === 'tf' ? Math.min(15, c.s) : y === 'vote' || y === 'scale' ? Math.min(20, c.s) : c.s;
  }
  function gmName(gm) { return GMI[gm] ? GMI[gm].ico + ' ' + GMI[gm].t : ''; }
  function strList(a, n, len) { return (Array.isArray(a) ? a : []).filter(function (s) { return typeof s === 'string' && cleanTxt(s); }).slice(0, n).map(function (s) { return cleanTxt(s).slice(0, len); }); }
  function buildGm(c) {
    if (c.gm === 'blof') {
      var all = partiList('blof'), pk = fresh(all, c.n, function (x) { return x.q; }), out2 = [], s2 = gmName('blof');
      pk.forEach(function (x) {
        /* tartalék kamuk (ha a játékosok nem írnak eleget): a meccsen NEM szereplő kérdések helyes válaszai, lehetőleg hasonló fajták (szám ↔ szöveg) */
        var num = /^[0-9]/.test(cleanTxt(x.a)), rest = all.filter(function (o) { return pk.indexOf(o) < 0; });
        if (rest.length < 3) rest = all.filter(function (o) { return o !== x; });
        rest = S.shuffle(rest.slice()); rest.sort(function (o1, o2) { return (/^[0-9]/.test(cleanTxt(o1.a)) === num ? 0 : 1) - (/^[0-9]/.test(cleanTxt(o2.a)) === num ? 0 : 1); });
        var real = cleanTxt(x.a).slice(0, 60), dec = rest.slice(0, 3).map(function (o) { return cleanTxt(o.a).slice(0, TXT_MAX); }).filter(function (d) { return d && hkey(d) !== hkey(real); });
        /* ✍️ a kérdéshez írt, a mondatba nyelvtanilag és tartalmilag illő kamuk (data/csaladi-blof.js f: […]) – a más kérdésekből vett
         * válaszok élő tesztben azonnal kiszúrhatók voltak („A garnélarák szíve a … található” → „jegesmedvék”); csak végső tartalék */
        var own = S.shuffle(strList(x.f, 8, TXT_MAX)).filter(function (d) { return hkey(d) !== hkey(real) && strList(x.alt, 12, 60).every(function (a) { return hkey(a) !== hkey(d); }); });
        if (own.length >= 2) dec = own.slice(0, 3);
        var bw = { y: 'bw', gm: 'blof', q: String(x.q).slice(0, 300), a: 0, real: real, d: { alt: strList(x.alt, 12, 60), f: dec }, sec: gmSec(c, 'bw'), s: s2 };
        if (typeof x.x === 'string' && x.x.trim()) bw.x = x.x.slice(0, 700);
        if (x.lv) bw.lv = +x.lv || 0;
        out2.push(bw);
        out2.push({ y: 'bv', gm: 'blof', q: bw.q, a: 0, sec: gmSec(c, 'bv'), s: s2 });
      });
      return out2;
    }
    if (c.gm === 'szaz') return fresh(partiList('szaz'), c.n, function (x) { return x.q; }).map(function (x) {
      var l = x.l.filter(function (e) { return e && typeof e.t === 'string' && cleanTxt(e.t); }).slice(0, SZ_PTS.length).map(function (e) { return { t: cleanTxt(e.t).slice(0, 60), s: strList(e.s, 12, 60) }; });
      return { y: 'sz', gm: 'szaz', q: String(x.q).slice(0, 300), a: 0, d: { l: l }, sec: gmSec(c, 'sz'), s: gmName('szaz') };
    });
    if (isParty(c.gm)) return fresh(partiList(c.gm), c.n, function (x) { return x.q; }).map(function (x) {
      var o = { y: c.gm, gm: c.gm, q: String(x.q).slice(0, 300), a: 0, sec: gmSec(c, c.gm), s: gmName(c.gm) };
      if (c.gm === 'vote') { o.o = []; o.pid = []; } else { o.lo = String(x.lo || '').slice(0, 60); o.hi = String(x.hi || '').slice(0, 60); }
      return o;
    });
    if (c.gm === 'elet') return makeMix(c.k, c.n, ['tf'], gmSec(c, 'tf')).map(function (x) { x.gm = 'elet'; x.sec = gmSec(c, 'tf'); return x; });
    var out = [];
    balance(ladder(pick(poolFor(c.k), c.n, c.k, bankTxt), c.k).map(function (it) { var x = mcQuestion(it); x.lv = lvOf(it); return x; })).forEach(function (x) {
      x.gm = 'licit'; x.sec = c.s;
      out.push({ y: 'bet', gm: 'licit', q: S.t('💰 Mennyit teszel fel a következő kérdésre?'), s: x.s, lv: x.lv, a: 0, sec: gmSec(c, 'bet') });
      out.push(x);
    });
    return out;
  }
  /* ---------- ✍️ szöveges válaszok (🤥 Blöffölő, 💯 Száz emberből) – minden kliens pontosan ugyanígy számol ----------
   * cleanTxt: a beküldés alakja (= a supabase/szobak-11.sql normalizálása): vezérlőkarakter → szóköz, szóközök összevonva, trim */
  function cleanTxt(v) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var PUN = /[.,!?;:'"„”“’‘`´()\[\]{}<>\-–—_\/\\|*+=&%$#@~^…«»·¡¿]/g;
  var FOLD = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ö': 'o', 'ő': 'o', 'ú': 'u', 'ü': 'u', 'ű': 'u', 'ä': 'a', 'à': 'a', 'â': 'a', 'è': 'e', 'ê': 'e', 'ë': 'e', 'ï': 'i', 'î': 'i', 'ô': 'o', 'õ': 'o', 'û': 'u', 'ù': 'u', 'ç': 'c', 'ñ': 'n' };
  function fold(s) { return s.replace(/[áéíóöőúüűäàâèêëïîôõûùçñ]/g, function (c) { return FOLD[c]; }); }
  /* összevonási kulcs: kisbetű, az ékezet marad, írásjelek és szóközök egységesítve, a névelő (a / az) az elején le */
  function bkey(v) { return cleanTxt(v).toLowerCase().replace(PUN, ' ').replace(/\s+/g, ' ').trim().replace(/^(a|az) (?=\S)/, ''); }
  /* összehasonlítási kulcs (találat): mint a bkey, de ékezetek nélkül */
  function hkey(v) { return fold(bkey(v)); }
  /* Levenshtein-távolság (ha biztosan nagyobb mx-nél: mx + 1) */
  function lev(a, b, mx) {
    if (Math.abs(a.length - b.length) > mx) return mx + 1;
    var p = [], i, j;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i], lo = i;
      for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if (c[j] < lo) lo = c[j]; }
      if (lo > mx) return mx + 1;
      p = c;
    }
    return p[b.length];
  }
  /* 🙊 rövid trágárságszűrő (szótövek, szóhatárral – nem túl szigorú: a „szár”, „baszk”, „faszén” átmegy) */
  var RUDE = /(^|[^a-záéíóöőúüű])((ki|el|meg|fel|le|be|rá|szét|össze)?bas+z(?!k)|bazd|kurv|fasz(om|t|ok|fej|kalap|a|ság)?(?![a-záéíóöőúüű])|pics(a|át|ába|áb|is)(?![a-záéíóöőúüű])|geci|szar(os|ok|t|ba|ból|ra|házi|fej|ul|ik|nak)?(?![a-záéíóöőúüű])|buzi(k|t|s)?(?![a-záéíóöőúüű])|ribanc|csicska|seggfej|rohad[eé]k|nyomor[eé]k)/;
  function rude(v) { return RUDE.test(cleanTxt(v).toLowerCase()); }
  /* determinisztikus keverés: FNV-1a hash (32 bit) → xorshift32 (csak bitműveletek – minden böngészőben azonos) */
  function hash32(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0; } return h || 1; }
  function rng(seed) { var x = seed >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function seedShuffle(a, seed) { var R = rng(hash32(seed)); for (var j = a.length - 1; j > 0; j--) { var r = Math.floor(R() * (j + 1)), t = a[j]; a[j] = a[r]; a[r] = t; } return a; }
  /* 🤥 a szavazókör lehetőségei a bw-kör érvényes beküldéseiből (order: a játékosok id-je rögzített sorrendben):
   *   – aki a valódit (vagy egy elfogadott változatát) írta be (egyezés, 6+ betűnél legfeljebb 1 eltérés): hit – nem kerül a listába;
   *   – a trágár és az üres kamu kimarad; az azonosak (bkey) összevonva, a szerzők listájával (au);
   *   – ha 2-nél kevesebb kamu jött, a tartalék kamukból (d.f) egészül ki; + a valódi; seedelt keverés (o, ri = a valódi indexe) */
  function blofOpts(x, valid, order, seed) {
    var d = x.d && typeof x.d === 'object' ? x.d : {}, real = cleanTxt(x.real).slice(0, 60);
    var tg = [real].concat(strList(d.alt, 12, 60)).map(hkey).filter(function (s) { return !!s; });
    function isHit(t) { var h = hkey(t); return !!h && tg.some(function (g) { return h === g || (g.length >= 6 && lev(h, g, 1) <= 1); }); }
    var by = {}, opts = [], hit = {}, txt = {};
    order.forEach(function (id) {
      var a = valid[id]; if (!a) return;
      var t = cleanTxt(a.v).slice(0, 60); txt[id] = t;
      if (!t) return;
      if (isHit(t)) { hit[id] = 1; return; }
      if (rude(t)) return;
      var k = bkey(t); if (!k) return;
      if (!by[k]) { by[k] = { k: k, t: t, au: [] }; opts.push(by[k]); }
      by[k].au.push(id);
    });
    strList(d.f, 6, 60).forEach(function (f) { var k = bkey(f); if (opts.length < 2 && k && !by[k] && !isHit(f)) { by[k] = { k: k, t: f, au: [], dec: 1 }; opts.push(by[k]); } });
    opts.sort(function (p, q) { return p.k < q.k ? -1 : p.k > q.k ? 1 : 0; });
    opts.push({ k: bkey(real), t: real, au: [], real: 1 });
    seedShuffle(opts, seed);
    var ri = -1; opts.forEach(function (o, i) { if (o.real) ri = i; });
    return { o: opts, ri: ri, hit: hit, txt: txt };
  }
  /* 🤥 pontozás – bw: aki kitalálta az igazit, +600 · bv: a valódira szavazó +1000; minden szavazó, aki egy kamura szavazott,
   * annak minden szerzőjének +500 (fool: hány embert csapott be). A saját kamura szavazás érvénytelen; a hit-es játékos nem szavaz. */
  function bwScores(valid, bo) {
    var out = {};
    Object.keys(valid).forEach(function (id) { var h = !!bo.hit[id]; out[id] = { g: { ok: h, c: h ? 1 : 0, v: -1, hit: h ? 1 : 0, t: bo.txt[id] || '' }, p: h ? BLOF_HIT : 0, best: false }; });
    return out;
  }
  function bvScores(valid, bo) {
    var out = {}, n = bo.o.length, voters = [];
    Object.keys(valid).forEach(function (id) {
      if (bo.hit[id]) return;
      var k = Math.round(+valid[id].k), o = isFinite(k) && k >= 0 && k < n ? bo.o[k] : null;
      if (o && o.au.indexOf(id) >= 0) o = null;
      out[id] = { g: { ok: !!(o && o.real), c: o && o.real ? 1 : 0, v: o ? k : -1 }, p: o && o.real ? BLOF_REAL : 0, best: false, fool: 0 };
      voters.push(id);
    });
    voters.forEach(function (id) {
      var k = out[id].g.v, o = k >= 0 ? bo.o[k] : null; if (!o || o.real) return;
      o.au.forEach(function (a) { var e = out[a] || (out[a] = { g: { ok: false, c: 0, v: -1 }, p: 0, best: false, fool: 0, nov: 1 }); e.p += BLOF_FOOL; e.fool++; });
    });
    Object.keys(bo.hit).forEach(function (id) { if (!out[id]) out[id] = { g: { ok: true, c: 1, v: -1, hit: 1 }, p: 0, best: false, fool: 0 }; });
    return out;
  }
  /* 💯 felismerés: ékezet nélkül, írásjelek és névelő nélkül; szavanként a szó és (egy levágott raggal / többesjellel) a töve */
  var SUF = ['jait', 'jeit', 'okat', 'eket', 'akat', 'oket', 'ait', 'eit', 'bol', 'rol', 'tol', 'nak', 'nek', 'val', 'vel', 'hoz', 'hez', 'ban', 'ben', 'ok', 'ek', 'ak', 'ba', 'be', 'ra', 're', 'at', 'et', 'ot', 'k', 't'];
  function wforms(w) {
    var f = [w];
    for (var i = 0; i < SUF.length; i++) { var s = SUF[i]; if (w.length - s.length >= 3 && w.slice(-s.length) === s) { f.push(w.slice(0, -s.length)); break; } }
    return f;
  }
  function sform(v) { var h = hkey(v), w = h ? h.split(' ') : [], f = w.map(wforms); return { r: w.join(''), w: f, st: f.map(function (x) { return x[x.length - 1]; }).join('') }; }
  function wEq(a, b) { return a.some(function (x) { return b.indexOf(x) >= 0; }); }
  function seqEq(A, B, off) { for (var i = 0; i < B.length; i++) if (!wEq(A[off + i], B[i])) return false; return true; }
  var SZ_TESTS = [
    function (A, T) { return A.w.length === T.w.length && seqEq(A.w, T.w, 0); },                                     /* pontos (tővel) */
    function (A, T) { var m = T.r.length >= 8 ? 2 : T.r.length >= 5 ? 1 : 0; return m > 0 && (lev(A.r, T.r, m) <= m || lev(A.st, T.st, m) <= m); }, /* elírás */
    function (A, T) { if (A.w.length <= T.w.length || T.r.length < 3) return false; for (var o = 0; o + T.w.length <= A.w.length; o++) if (seqEq(A.w, T.w, o)) return true; return false; } /* egész szóként benne van */
  ];
  function szList(x) {
    if (x.__szf) return x.__szf;
    var l = x.d && Array.isArray(x.d.l) ? x.d.l : [], f = l.map(function (e) { return [e.t].concat(Array.isArray(e.s) ? e.s : []).map(sform).filter(function (s) { return !!s.r; }); });
    try { Object.defineProperty(x, '__szf', { value: f, enumerable: false }); } catch (e) { /* befagyasztott */ }
    return f;
  }
  /* a lista hányadik helyén van a válasz (−1: nincs rajta) – előbb a pontos egyezés a teljes listán, aztán az elírás, aztán a „benne van” */
  function szRank(x, v) {
    var L = szList(x), A = sform(v); if (!A.r) return -1;
    for (var t = 0; t < SZ_TESTS.length; t++) for (var i = 0; i < L.length; i++) for (var j = 0; j < L[i].length; j++) if (SZ_TESTS[t](A, L[i][j])) return i;
    return -1;
  }
  /* 💯 pontozás: a helyezés pontja (1000 / 800 / 650 / 500 / 400 / 300 / 200 / 150) + 🤝 egyezés a többiekkel: minden másik játékos,
   * aki ugyanazt a listás választ (vagy normalizálva ugyanazt a nem listás választ) írta, +100 (legfeljebb +300) */
  function szScores(x, valid, order) {
    var out = {}, grp = {}, key = {};
    order.forEach(function (id) {
      var a = valid[id]; if (!a) return;
      var t = cleanTxt(a.v).slice(0, 60), bad = !t || rude(t), r = bad ? -1 : szRank(x, t), f = bad ? null : sform(t);
      var g = r >= 0 ? 'L' + r : f && f.st ? 'X' + f.st : '';
      key[id] = g; if (g) grp[g] = (grp[g] || 0) + 1;
      out[id] = { g: { ok: r >= 0, c: r >= 0 ? SZ_PTS[r] / 1000 : 0, v: r, r: r, t: t }, p: r >= 0 ? SZ_PTS[r] : 0, best: false, fam: 0 };
    });
    Object.keys(out).forEach(function (id) { var g = key[id], b = g ? Math.min(SZ_FAMMAX, SZ_FAM * (grp[g] - 1)) : 0; out[id].fam = b; out[id].p += b; });
    return out;
  }
  function typesIn(Q) { var o = []; (Q || []).forEach(function (x) { var y = (x && x.y) || 'mc'; if (o.indexOf(y) < 0) o.push(y); }); return o; }
  /* c: a beállítás – a vendég gépén a teljes tananyag betöltése előtt (gyors belépés) a gazda által elmentett felirat (kl) */
  function labelFor(key, c) {
    if (c && c.kl && S.need && !S.lazyReady) return c.kl;
    try {
      /* elavult / nem létező téma (pl. régi mentett beállítás): ne „az egész tananyag” feliratot mutassa */
      if (S.szintek.parse(key || '').any && (!S.need || S.lazyReady) && !S.szintek.pool(key || '').length) return S.t('⚠️ Ismeretlen téma');
      return S.szintek.label(key || '');
    } catch (e) { return (c && c.kl) || S.t('📚 Válogatott témák'); }
  }
  function topicSelect(cur) {
    return '<select id="szb-topic"><option value="">' + S.t('🎲 Vegyes – az egész tananyagból') + '</option>' + S.szintek.levelOptions(cur) + S.testGroups().map(function (g) {
      var gl = (g.icon ? g.icon + ' ' : '') + g.title;
      return '<optgroup label="' + esc(gl + (g.kind ? ' · ' + g.kind : '')) + '"><option value="g:' + esc(g.id) + '"' + ('g:' + g.id === cur ? ' selected' : '') + '>' + esc(gl) + S.t(' – minden téma</option>') +
        g.topics.map(function (t) { var v = 't:' + g.id + '/' + t.id; return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(g.title + ' – ' + t.title) + '</option>'; }).join('') + '</optgroup>';
    }).join('') + '</select>';
  }

  /* ---------- beállítások ----------
   * cfg = { d: 1 = 🔥 Dühöngő / 0 = klasszikus kvíz, k: a kérdések forrása (spec, js/szintek.js), n: kérdések / körök száma,
   *         s: gondolkodási idő (mp), x: „ha valaki már válaszolt, a többieknek legfeljebb ennyi mp marad” (0 = ki), ty: Dühöngő-fajták }
   * A supabase/szobak-3.sql után a rooms.settings mezőben él, így a gazda a lobbiban (indítás előtt) is módosíthatja,
   * a vendégek élőben látják; a kérdéssor az INDÍTÁSKOR készül a beállításokból. */
  var NS = [5, 10, 15, 20, 25, 30, 40, 50, 60, 80, 100], SS = [15, 30, 45, 60, 90, 120], XS = [5, 10, 20, 30, 0];
  /* ⏱ klasszikus / Dühöngő szoba (supabase/szobak-8.sql): rv = eredményjelzés mp-ben (alapból 10), man = 1: 👑 a gazda
   * lépteti a „▶ Tovább” gombbal (ő is játszik; ha 2 percig nem lép, magától jön a következő kérdés) */
  var RVC = [5, 8, 10, 15, 20, 30], NMAX = 100, NOLD = 50;
  /* „konkrét” kérdésforrás (tantárgy / téma / Családi-téma kijelölve): a Dühöngő alapból csak a témához kötött körfajtákat
   * (feleletválasztós, igaz/hamis) kéri – a többi (térkép, számtipp, sorba rendezés, párosítás, rajz) általános műveltség */
  function specific(k) { return !!(S.szintek && S.szintek.parse(k || '').any); }
  function defTypes(k) { var D = S.duhongo; return !D ? [] : specific(k) ? ['mc', 'tf'] : D.ORDER.slice(); }
  /* 🎓 lobbimester (lm: 1) – csak klasszikus feleletválasztós kvíz (nincs Dühöngő, nincs bajnokság):
   *   man: 1 = kézi léptetés (a lobbimester gombja indítja a következő kérdést) / 0 = automatikus,
   *   p: pont a helyes válaszért (100–2000), b: legnagyobb gyorsasági bónusz (0–1000), rv: eredményjelzés mp-ben (auto, 3–30),
   *   src: 'bank' | 'pakli' | 'kosar' (a kérdések forrása), pk / pt: a saját pakli azonosítója / címe.
   *   Játék közben a rooms.settings-ben még: st = [a kérdések kezdete ms-ban a started_at-tól] (kézi léptetés),
   *   ce = [„⏭ Idő vége most” ms-ban a started_at-tól] – ezeket a normCfg nem viszi tovább.
   *   A szabályokat a supabase/szobak-7.sql mitudi_room_closed függvénye ugyanígy olvassa – együtt módosítandók! */
  var LM_NS = NS, LM_SS = [10, 15, 20, 30, 45, 60, 90, 120, 180, 240], PS = [100, 200, 500, 800, 1000, 1500, 2000], BS = [0, 100, 160, 200, 300, 500, 1000], RVS = [3, 5, 8, 10, 15, 20, 30];
  function normCfg(c) {
    c = c || {}; var D = S.duhongo, ty = Array.isArray(c.ty) ? c.ty.filter(function (t) { return D && D.TYPES[t]; }) : [], lm = +c.lm === 1;
    var o = { d: c.d && c.d !== '0' && D && !lm ? 1 : 0, k: String(c.k || '').slice(0, 4000), n: Math.max(3, Math.min(NMAX, Math.round(+c.n) || 10)),
      s: Math.max(5, Math.min(lm ? 240 : 120, Math.round(+c.s) || 60)), x: c.x == null || !isFinite(+c.x) ? 20 : Math.max(0, Math.min(120, Math.round(+c.x))),
      ty: Array.isArray(c.ty) && (ty.length || !c.ty.length) ? ty : defTypes(c.k), /* a szándékosan üres választás üres marad (checkCfg jelzi) */
      cup: !lm && (+c.cup === 3 || +c.cup === 5) ? +c.cup : 0 }; /* cup: 0 = egyszeri meccs, 3 / 5 = bajnokság ennyi meccsből */
    /* 🎉 gm: külön játékmód ('' | 'vote' | 'scale' | 'elet' | 'licit' | 'blof' | 'szaz') – lobbimester-szobában nincs; mellette nincs Dühöngő */
    o.gm = !lm && GMS.indexOf(c.gm) >= 0 ? c.gm : '';
    if (o.gm) { o.d = 0; if (GMCAP[o.gm]) o.n = Math.min(o.n, GMCAP[o.gm]); } /* licit / blöff: n kérdés = 2n kör (players.answers, kérdéstömb) */
    if (TXG[o.gm]) o.x = 0; /* ✍️ szöveges módok: írni idő kell – nincs „ha valaki már válaszolt” korai lezárás */
    if (c.kl) o.kl = String(c.kl).slice(0, 160);
    if (!lm) { o.rv = c.rv == null || c.rv === '' || !isFinite(+c.rv) ? 10 : Math.max(3, Math.min(30, Math.round(+c.rv))); o.man = +c.man ? 1 : 0; }
    if (lm) {
      o.lm = 1; o.man = c.man == null ? 1 : +c.man ? 1 : 0;
      o.p = Math.max(100, Math.min(2000, Math.round(+c.p) || 800));
      o.b = c.b == null || c.b === '' || !isFinite(+c.b) ? 160 : Math.max(0, Math.min(1000, Math.round(+c.b)));
      o.rv = Math.max(3, Math.min(30, Math.round(+c.rv) || 8));
      o.src = c.src === 'pakli' || c.src === 'kosar' ? c.src : 'bank';
      o.pk = o.src === 'pakli' ? String(c.pk || '').slice(0, 40) : ''; o.pt = o.src === 'pakli' ? String(c.pt || '').slice(0, 80) : '';
    }
    return o;
  }
  function cfgSig(c) { c = normCfg(c); return JSON.stringify([c.d, c.k, c.n, c.s, c.x, c.d ? c.ty.slice().sort() : 0, c.cup, c.man, c.rv].concat(c.lm ? [c.p, c.b, c.src, c.pk, c.pt] : [], c.gm ? ['gm:' + c.gm] : [])); }
  function buildQs(c) {
    if (c.lm) { var lk = c.src === 'pakli' || c.src === 'kosar' ? '' : c.k; return balance(ladder(pick(lmPool(c), c.n, lk, bankTxt), lk).map(function (it) { var x = mcQuestion(it); x.sec = c.s; return x; })); } /* sec: 120 mp fölött is (a rooms.seconds legfeljebb 120) */
    if (c.gm) return buildGm(c);
    return c.d ? makeMix(c.k, c.n, c.ty, c.s) : makeQuestions(c.k, c.n);
  }
  /* a szerver változata (supabase/szobak-7/8.sql: mitudi_room_lm() = 7 / 8; 0 = egyik sem) – a szobak-8.sql nélkül
   * a régi szabályokkal nyitunk szobát: 5 mp eredményjelzés, nincs gazda-léptetés, legfeljebb 50 kérdés */
  /* 9 (supabase/szobak-9.sql): 👑 ha a gazda nincs jelen, a kézi léptetésű szoba rv mp után magától lép tovább; bármelyik
   * játékos lezárhatja a véget ért szobát (mitudi_room_finish). A kliens idővonala (timeline) csak srvV >= 9 esetén
   * használja ezt a szabályt – így a régi szerverrel is egyezik. -1: még nem tudjuk (a lekérdezés hibázott). */
  var srvV = -1;
  function srvVer() {
    if (srvV >= 9) return Promise.resolve(srvV);
    return sb.rpc('mitudi_room_lm').then(function (r) {
      if (r && r.error && !noRpc(r.error)) return srvV < 0 ? 0 : srvV; /* jogosultság / hálózat: később újra */
      srvV = r && !r.error && +r.data ? +r.data : 0; return srvV;
    }, function () { return srvV < 0 ? 0 : srvV; });
  }
  function forSrv(c, v) {
    if (v >= 8 || c.lm) { if (c.lm && v < 8) c.n = Math.min(c.n, NOLD); return c; }
    var o = Object.assign({}, c); delete o.rv; delete o.man; o.n = Math.min(o.n, NOLD); return o;
  }
  function topicOf(c) {
    var k = c.k.length <= 150 ? c.k : (c.k.split(',').filter(function (t) { return /^L:/.test(t); })[0] || '');
    if (c.lm) return ((c.src === 'bank' ? k : '') + '|🎓 ' + srcLabel(c)).slice(0, 200);
    if (isParty(c.gm)) return ('|' + gmName(c.gm)).slice(0, 200);
    return (k + '|' + (c.d ? '🔥 ' + DH + ' · ' : c.gm ? gmName(c.gm) + ' · ' : '') + labelFor(c.k)).slice(0, 200);
  }
  function checkCfg(c) {
    if (c.lm) {
      if (c.src === 'pakli' && !c.pk) return S.t('Válassz egy saját paklit – vagy írj egyet a ✏️ Saját kérdések oldalon.');
      if (lmPool(c).length) return '';
      return c.src === 'pakli' ? S.t('Ebben a pakliban nincs használható kérdés (legalább 2 válaszlehetőség kell).') : c.src === 'kosar' ? S.t('A Kérdés-összeállító kosara üres – előbb válogass bele kérdéseket.') : S.t('Ehhez a témához túl kevés a kérdés – válassz bővebb témát.');
    }
    if (isParty(c.gm)) return partiList(c.gm).length >= 3 ? '' : S.t('A parti-kérdések még nem töltődtek be – próbáld újra pár másodperc múlva.');
    if (c.gm === 'elet') { var ce = poolCap(c); return ce != null && ce < 3 ? S.t('Ehhez a témához túl kevés az igaz/hamis állítás – válassz bővebb témát.') : ''; }
    if (c.d && !c.ty.length) return S.t('Válassz legalább egy játékfajtát a Dühöngőhöz.');
    if (!c.d && poolFor(c.k).length < 3) return S.t('Ehhez a témához túl kevés a kérdés – válassz bővebb témát.');
    if (c.d) { var cp = poolCap(c); if (cp != null && cp < 1) return S.t('A kijelölt játékfajtákhoz ebben a témában nincs elég kérdés – válassz bővebb témát vagy több játékfajtát.'); }
    return '';
  }
  /* hány kérdés / kör jöhet ki a beállításból (null: nem tudjuk) – ha kevesebb, mint c.n, a meccs ennyi kérdéses lesz.
   * Dühöngőnél a js/duhongo.js S.duhongo.capacity(cfg)-ja mondja meg (ha van). */
  function poolCap(c) {
    if (c.lm) return lmPool(c).length;
    if (isParty(c.gm)) return partiList(c.gm).length;
    if (c.gm === 'elet') {
      var E = S.duhongo; if (!E || typeof E.capacity !== 'function') return null;
      try { var ve = +E.capacity({ pool: poolFor(c.k), tfs: S.szintek.tfPool ? S.szintek.tfPool(c.k || '') : [], n: c.n, types: ['tf'], ty: ['tf'], k: c.k || '', s: c.s, seconds: c.s, d: 1 }); return isFinite(ve) ? Math.max(0, Math.floor(ve)) : null; } catch (e) { return null; }
    }
    if (!c.d) return poolFor(c.k).length;
    var D = S.duhongo; if (!D || typeof D.capacity !== 'function') return null;
    try {
      var v = +D.capacity({ pool: poolFor(c.k), tfs: S.szintek.tfPool ? S.szintek.tfPool(c.k || '') : [], n: c.n, types: c.ty.slice(), ty: c.ty.slice(), k: c.k || '', s: c.s, seconds: c.s, d: 1 });
      return isFinite(v) ? Math.max(0, Math.floor(v)) : null;
    } catch (e) { return null; }
  }
  /* a meccs valódi hossza: a kért szám, de legfeljebb ahány kérdés van */
  function capN(c) { var cp = poolCap(c); return cp != null && cp > 0 && cp < c.n ? cp : c.n; }
  /* ⏱ játékmódoknál a fejléc a TÉNYLEGES körönkénti időt mutassa (gmSec), ne a beállított gondolkodási időt (élő teszt: 60 mp-et
   * írt, a körök 20/30/45 mp-esek voltak) */
  function gmTimeTxt(gm, s, x) {
    if (gm === 'vote' || gm === 'scale') return gmSec({ s: s }, gm) + S.t(' mp gondolkodás');
    if (gm === 'elet') return gmSec({ s: s }, 'tf') + S.t(' mp állításonként');
    if (gm === 'blof') return S.t('{a} mp írás, {b} mp szavazás', { a: gmSec({ s: s }, 'bw'), b: gmSec({ s: s }, 'bv') });
    if (gm === 'szaz') return gmSec({ s: s }, 'sz') + S.t(' mp gondolkodás');
    if (gm === 'licit') return S.t('{a} mp licit, {b} mp gondolkodás', { a: gmSec({ s: s }, 'bet'), b: s }) + (x && x < s ? ' · ' + S.t('{n} mp, ha valaki már válaszolt', { n: x }) : '');
    return '';
  }
  function cfgTime(c, longer) { return (c.gm && gmTimeTxt(c.gm, c.s, c.x)) || setTxt(c.s, c.x, longer); }
  function setTxt(s, x, longer) { return s + S.t(' mp gondolkodás') + (longer ? S.t(' (egyes körfajták több időt kapnak)') : '') + (x && x < s ? ' · ' + S.t('{n} mp, ha valaki már válaszolt', { n: x }) : ''); } /* x ≥ s: nincs hatása */
  function longer(c) { var D = S.duhongo; return !!(c.d && D && c.ty.some(function (t) { return D.TYPES[t].min > c.s; })) || (c.gm === 'blof' && c.s < 45) || (c.gm === 'szaz' && c.s < 30); }
  function cupName(n) { return n ? S.t('🏆 Bajnokság {n} meccsből', { n: n }) : S.t('🎯 Egyszeri meccs'); }
  function modeName(c) { return c.lm ? S.t('🎓 Lobbimester – kivetítős osztálykvíz') : c.gm ? gmName(c.gm) : c.d ? S.t('🔥 Dühöngő (vegyes játékfajták)') : S.t('📝 Klasszikus kvíz (feleletválasztós)'); }
  /* a beállítások űrlapja (hub és lobbi) – osztály-alapú mezők, több példány is lehet egy oldalon */
  /* o.lock: folyamatban lévő bajnokság (a formátum nem váltható) · o.noCup: régi séma, nincs bajnokság */
  function opts(list, cur, fmt) { return list.concat(list.indexOf(cur) < 0 ? [cur] : []).sort(function (a, b) { return a - b; }).map(function (n) { return '<option value="' + n + '"' + (n === cur ? ' selected' : '') + '>' + esc(fmt(n)) + '</option>'; }).join(''); }
  function ptsTxt(c) { return c.b ? S.t('{p} pont + legfeljebb {b} gyorsasági bónusz', { p: fmtPts(c.p), b: fmtPts(c.b) }) : S.t('{p} pont (gyorsasági bónusz nélkül)', { p: fmtPts(c.p) }); }
  function paceTxt(c) { return c.man ? S.t('kézi – a lobbimester indítja a következő kérdést') : S.t('automatikus – {n} mp eredményjelzés után jön a következő', { n: c.rv }); }
  /* 🎓 a lobbimester beállításai (hub + a lobbimester lobbija) */
  function lmForm(c) {
    var dk = deckList(), kn = kosarN();
    return '<div class="szs szs-lm"><label class="szb-f"><span>' + S.t('Kérdések forrása') + '</span><select class="szs-src">' +
        '<option value="bank"' + (c.src === 'bank' ? ' selected' : '') + '>' + S.t('📚 MiTudi kérdésbank (tantárgyak, szintek)') + '</option>' +
        '<option value="pakli"' + (c.src === 'pakli' ? ' selected' : '') + '>' + S.t('✏️ Saját pakli (Saját kérdések)') + '</option>' +
        '<option value="kosar"' + (c.src === 'kosar' ? ' selected' : '') + '>' + S.t('🧩 Kérdés-összeállító kosara') + '</option></select></label>' +
      '<div class="szs-sb"' + (c.src === 'bank' ? '' : ' hidden') + '>' + srcBlock(c.k) + '</div>' +
      '<label class="szb-f szs-pkw"' + (c.src === 'pakli' ? '' : ' hidden') + '><span>' + S.t('Saját pakli') + '</span>' + (dk.length ? '<select class="szs-pk"><option value="">' + S.t('– válassz –') + '</option>' + dk.map(function (d) {
          return '<option value="' + esc(d.id) + '"' + (d.id === c.pk ? ' selected' : '') + '>' + esc(d.title) + ' (' + S.t('{n} kérdés', { n: d.items.length }) + ')</option>'; }).join('') + '</select>'
        : '<input type="hidden" class="szs-pk" value=""><small class="muted">' + S.t('Még nincs saját paklid ezen az eszközön.') + '</small>') +
        '<small class="muted"><a href="#/sajat">' + S.t('✏️ Saját kérdések – pakli írása, szerkesztése') + '</a></small></label>' +
      '<p class="muted szs-kw"' + (c.src === 'kosar' ? '' : ' hidden') + '>' + S.t('A kosárban {n} kérdés van (ezen az eszközön).', { n: kn }) + ' <a href="#/osszeallito">' + S.t('🧩 Kérdés-összeállító megnyitása') + '</a></p>' +
      '<div class="szb-two"><label class="szb-f"><span>' + S.t('Kérdések száma') + '</span><select class="szs-n">' + opts(LM_NS, c.n, function (n) { return n; }) + '</select><small class="muted szs-pool" aria-live="polite"></small></label>' +
      '<label class="szb-f"><span>' + S.t('Gondolkodási idő') + '</span><select class="szs-s">' + opts(LM_SS, c.s, function (n) { return n + S.t(' mp / kérdés'); }) + '</select></label></div>' +
      '<div class="szb-two"><label class="szb-f"><span>' + S.t('Pont a helyes válaszért') + '</span><select class="szs-p">' + opts(PS, c.p, function (n) { return fmtPts(n) + S.t(' pont'); }) + '</select></label>' +
      '<label class="szb-f"><span>' + S.t('Gyorsasági bónusz (legfeljebb)') + '</span><select class="szs-b">' + opts(BS, c.b, function (n) { return n ? '+' + fmtPts(n) + S.t(' pont') : S.t('nincs bónusz'); }) + '</select></label></div>' +
      '<label class="szb-f"><span>' + S.t('Ha valaki már válaszolt, a többieknek marad') + '</span><select class="szs-x">' + XS.concat(XS.indexOf(c.x) < 0 ? [c.x] : []).map(function (n) { return '<option value="' + n + '"' + (n === c.x ? ' selected' : '') + '>' + (n ? S.t('legfeljebb {n} mp', { n: n }) : S.t('ki – mindenki a teljes időt kapja')) + '</option>'; }).join('') + '</select></label>' +
      '<div class="szb-two"><label class="szb-f"><span>' + S.t('Léptetés') + '</span><select class="szs-man"><option value="1"' + (c.man ? ' selected' : '') + '>' + S.t('🖐 Kézi – én indítom a következőt') + '</option><option value="0"' + (c.man ? '' : ' selected') + '>' + S.t('⏩ Automatikus') + '</option></select></label>' +
      '<label class="szb-f szs-rvw"' + (c.man ? ' hidden' : '') + '><span>' + S.t('Eredményjelzés kérdésenként') + '</span><select class="szs-rv">' + opts(RVS, c.rv, function (n) { return n + ' mp'; }) + '</select></label></div>' +
      '<small class="muted">' + S.t('Kézi léptetésnél a kérdés lejárta után az eredmény a kivetítőn marad, amíg meg nem nyomod a „▶ Következő kérdés” gombot (vagy a → / PageDown billentyűt – a prezentációs távirányító is jó).') + '</small></div>';
  }
  /* 📚 Kérdések forrása: 🏡 Családi kvíz (témák + nehézség) vagy 📚 Teljes tananyag (szint / tantárgy / téma választó).
   * A választás a kulcsban (spec, js/szintek.js) él: Családi = 'L:csal' (minden téma) vagy 't:csaladi/<téma>,…', + 'N:1|2|3|L' (L = vegyes, könnyűtől a nehézig). */
  var srcSeq = 0;
  /* a Családi kvíz témáinak rövid leírása (mi van benne) – a téma kiválasztásánál látszik */
  var FAM_DESC = {
    tortenelem: 'ókor, középkor, magyar királyok, csaták, híres események és feltalálók kora',
    foldrajz: 'országok és fővárosok, folyók, hegyek, nevezetességek, magyar városok és vármegyék',
    termeszet: 'állatok rekordjai és furcsaságai, növények, fák, időjárás, a természet érdekességei',
    tudomany: 'fizika, kémia, csillagászat, felfedezések, feltalálók, számítógép és internet',
    'emberi-test': 'szervek, csontok, érzékszervek, vér, alvás, egészséges életmód',
    kultura: 'híres festmények, regények, mesék, zeneszerzők, filmek és sorozatok',
    sport: 'foci, olimpia, vízilabda, Forma–1, tenisz, szabályok és magyar bajnokok',
    gasztro: 'ételek eredete, magyar konyha, fűszerek, sajtok, édességek, konyhai fogások',
    hetkoznapi: 'pénz és vásárlás, rövidítések, közlekedés, háztartás – miért működik úgy, ahogy',
    magyar: 'hungarikumok, magyar találmányok és feltalálók, épületek, hagyományok, ünnepek',
    kvizest: 'vegyes kvízkérdések mindenből: mesék, filmek, híres mondások, állatok, történelem',
    szolasok: 'közmondások és szólások jelentése, szavak eredete, rövidítések, nyelvi fejtörők',
    suli: 'matek, nyelvtan, irodalom, fizika, kémia, biológia, földrajz, informatika – az érdekes oldalukról',
    generaciok: 'mai szleng és netes kifejezések kontra retró szavak, tárgyak, iskola és nasi régen',
    popkultura: 'világsztárok, magyar zene és filmek, mozi, sorozatok, rajzfilmek, videojátékok',
    'regen-ma': 'számítógép, telefon, tévé, közlekedés, pénz, iskola és háztartás – régen és ma',
    emoji: 'emojikba rejtett mesék, filmek, közmondások, dalok, ételek és helyek – fejtsd meg!',
    tevhitek: 'amit sokan rosszul tudnak: állatos és egészségügyi tévhitek, Mandela-effektus, városi legendák, rejtélyek',
    'allat-ember': 'ki a gyorsabb, erősebb, okosabb? Állati szuperképességek az emberi teljesítmény mellett',
    rekordok: 'legmagasabb, legmélyebb, leghidegebb – extrém helyek, csúcsteljesítmények, fura törvények',
    pszichologia: 'alvás és álmok, emlékezet, érzékcsalódások, gondolkodási csapdák, testbeszéd, híres kísérletek',
    praktikak: 'mosás, konyha, barkács, autó, pénzügyek, digitális alapok és netbiztonság – túlélési tudás',
    penz: 'pénzügyi alapfogalmak, a pénz története, valuták, fura munkák, cégek és feltalálók',
    markak: 'logók titkai, márkanevek eredete, autómárkák, magyar márkák, szlogenek, első termékek',
    streetfood: 'utcai ételek a nagyvilágból, magyar vásári finomságok, italok és ételnevek eredete',
    jovo: 'űrutazás, mesterséges intelligencia, robotok, sci-fi filmek és könyvek, valóra vált jóslatok'
  };
  function famThemes() { return S.lang === 'hu' || !S.lang ? (S.csaladi || []).filter(function (t) { return t && t.questions && t.questions.length; }) : []; }
  function famOk() { return famThemes().length > 0; }
  function isFam(k) {
    var p = S.szintek.parse(k || ''), keys = Object.keys(p.g).map(function (g) { return 'g/' + g; }).concat(Object.keys(p.t), Object.keys(p.s || {}));
    if (!p.any) return p.lv === 'csal';
    return keys.every(function (x) { return x === 'g/csaladi' || x.indexOf('csaladi/') === 0; });
  }
  /* résztémák: { téma: [résztéma-id, …] } a spec s:csaladi/TEMA/RESZ elemeiből */
  function famSubSel(k) { var p = S.szintek.parse(k || ''), o = {}; Object.keys(p.s || {}).forEach(function (x) { if (x.indexOf('csaladi/') === 0) o[x.slice(8)] = Object.keys(p.s[x]); }); return o; }
  function subCount(t, id) { return t.questions.filter(function (q) { return q.st === id; }).length; }
  function famSel(k) { var p = S.szintek.parse(k || ''); return Object.keys(p.t).filter(function (x) { return x.indexOf('csaladi/') === 0; }).map(function (x) { return x.slice(8); }); }
  function famDefault() { return 'L:csal,N:2'; }
  function srcBlock(k) {
    if (!famOk()) return S.szintek.picker(k);
    var fam = isFam(k), sel = famSel(k), subSel = famSubSel(k), nd = S.szintek.parse(k || '').n || '2', nm = 'szs-srcm' + (++srcSeq);
    return '<div class="szs-src2"><div class="szs-srcm" role="radiogroup" aria-label="' + S.esc(S.t('Kérdések forrása')) + '">' +
        '<label class="szs-sopt"><input type="radio" name="' + nm + '" value="fam"' + (fam ? ' checked' : '') + '><span><b>' + S.t('🏡 Családi kvíz') + '</b><small class="muted">' + S.t('Érdekességek mindenkinek – előre összeválogatva, témánként') + '</small></span></label>' +
        '<label class="szs-sopt"><input type="radio" name="' + nm + '" value="all"' + (fam ? '' : ' checked') + '><span><b>' + S.t('📚 Teljes tananyag') + '</b><small class="muted">' + S.t('Tantárgyak, szintek, témák – a tesztközpont kérdései') + '</small></span></label></div>' +
      '<div class="szs-fam" data-n="' + nd + '"' + (fam ? '' : ' hidden') + '><div class="szs-fth">' + famThemes().map(function (t) {
          var ds = FAM_DESC[t.id] || t.desc || '', subs = (t.subs || []).filter(function (u) { return subCount(t, u.id) > 0; }), ss = subSel[t.id] || [], full = sel.indexOf(t.id) >= 0;
          return '<div class="szs-thw" data-th="' + esc(t.id) + '"><label class="szs-thc"><input type="checkbox" class="szs-thi" value="' + esc(t.id) + '"' + (full ? ' checked' : '') + '><span><b>' + esc((t.icon ? t.icon + ' ' : '') + t.title) + '</b>' + (ds ? '<small>' + esc(S.t(ds)) + ' · ' + S.t('{n} kérdés', { n: t.questions.length }) + '</small>' : '') + '</span></label>' +
            (subs.length ? '<details class="szs-subd"' + (ss.length ? ' open' : '') + '><summary>' + S.t('Résztémák ({n})', { n: subs.length }) + '</summary><div class="szs-subs">' + subs.map(function (u) {
              return '<label class="szs-subc"><input type="checkbox" class="szs-subi" data-th="' + esc(t.id) + '" value="' + esc(u.id) + '"' + (full || ss.indexOf(u.id) >= 0 ? ' checked' : '') + '> ' + esc((u.icon ? u.icon + ' ' : '') + S.t(u.title)) + ' <small class="muted">' + subCount(t, u.id) + '</small></label>';
            }).join('') + '</div></details>' : '') + '</div>';
        }).join('') + '</div><small class="muted">' + S.t('Ha egyet sem jelölsz, minden témából vegyesen jön. A „Résztémák” alatt egy témán belül is szűkíthetsz (pl. Sportból csak a focit).') + '</small>' +
        '<div class="szs-fd" role="radiogroup" aria-label="' + S.esc(S.t('Nehézség')) + '"><span class="muted">' + S.t('Nehézség:') + '</span> ' + S.szintek.audChips(nd, 'szs-dchip') + '</div><p class="muted szs-fsum" aria-live="polite"></p></div>' +
      '<div class="szs-all"' + (fam ? ' hidden' : '') + '>' + S.szintek.picker(fam ? '' : k) + '</div></div>';
  }
  function readSrc(root) {
    var m = root.querySelector('.szs-srcm input:checked');
    if (!m || m.value !== 'fam') return S.szintek.read(root.querySelector('.szt-pick'));
    var fb = root.querySelector('.szs-fam'), all = famThemes().length, full = 0, th = [];
    [].forEach.call(root.querySelectorAll('.szs-thw'), function (w) {
      var id = w.getAttribute('data-th'), ti = w.querySelector('.szs-thi');
      if (ti && ti.checked) { th.push('t:csaladi/' + id); full++; return; }
      [].forEach.call(w.querySelectorAll('.szs-subi:checked'), function (i) { th.push('s:csaladi/' + id + '/' + i.value); });
    });
    return (th.length && full < all ? th.join(',') : 'L:csal') + ',N:' + ((fb && fb.getAttribute('data-n')) || 2);
  }
  function bindSrc(root, ch) {
    var w = root.querySelector('.szs-src2'); if (!w) return;
    function sync() {
      var fam = (root.querySelector('.szs-srcm input:checked') || {}).value === 'fam';
      root.querySelector('.szs-fam').hidden = !fam; root.querySelector('.szs-all').hidden = fam;
      var fs = root.querySelector('.szs-fsum'); if (fs) { var k = readSrc(root); fs.textContent = fam ? S.t('{n} kérdés', { n: S.szintek.pool(k).length }) : ''; }
    }
    /* téma ↔ résztémák: a téma pipája az összes résztémát ki-/bekapcsolja; részleges választásnál a téma „félig” jelölt */
    function subState(w) {
      var ti = w.querySelector('.szs-thi'), us = [].slice.call(w.querySelectorAll('.szs-subi')); if (!ti || !us.length) return;
      var on = us.filter(function (u) { return u.checked; }).length;
      ti.checked = on === us.length; ti.indeterminate = on > 0 && on < us.length;
    }
    root.querySelectorAll('.szs-thw').forEach(function (w) {
      subState(w);
      var ti = w.querySelector('.szs-thi');
      if (ti) ti.addEventListener('change', function () { w.querySelectorAll('.szs-subi').forEach(function (u) { u.checked = ti.checked; }); ti.indeterminate = false; });
      w.querySelectorAll('.szs-subi').forEach(function (u) { u.addEventListener('change', function () { subState(w); }); });
    });
    root.querySelectorAll('.szs-srcm input, .szs-fth input').forEach(function (i) { i.addEventListener('change', function () { sync(); ch(); }); });
    /* nehézség: rádiócsoport – csak a kijelölt gomb Tab-megálló, a nyilak léptetnek */
    var chips = [].slice.call(root.querySelectorAll('.szs-dchip'));
    function roving() { var any = chips.some(function (c) { return c.classList.contains('on'); }); chips.forEach(function (c, i) { c.tabIndex = c.classList.contains('on') || (!any && !i) ? 0 : -1; }); }
    chips.forEach(function (b, i) {
      b.addEventListener('click', function () {
        root.querySelector('.szs-fam').setAttribute('data-n', b.getAttribute('data-n'));
        chips.forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-checked', String(on)); });
        roving(); sync(); ch();
      });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? chips.length - 1 - i : 0;
        if (!d) return;
        e.preventDefault(); var nb = chips[(i + d + chips.length) % chips.length]; nb.click(); nb.focus();
      });
    });
    roving(); sync();
  }
  function paceSel(c) {
    return '<label class="szb-f"><span>' + S.t('Eredményjelzés a kérdések között') + '</span><select class="szs-pace" data-rv="' + c.rv + '">' + RVC.concat(RVC.indexOf(c.rv) < 0 ? [c.rv] : []).sort(function (a, b) { return a - b; }).map(function (n) {
        return '<option value="' + n + '"' + (!c.man && n === c.rv ? ' selected' : '') + '>' + S.t('{n} mp, aztán jön a következő', { n: n }) + '</option>'; }).join('') +
      '<option value="m"' + (c.man ? ' selected' : '') + '>' + S.t('👑 A gazda lépteti (Tovább gomb)') + '</option></select>' +
      '<small class="muted">' + S.t('Ennyi ideig látszik a helyes válasz és a magyarázat. „A gazda lépteti” módban te indítod a következőt (te is játszol); ha 2 percig nem lépsz, magától jön.') + '</small></label>';
  }
  function paceTxt2(c) { return oldRules(c) ? S.t('{n} mp eredményjelzés', { n: 5 }) : c.man ? S.t('👑 a gazda lépteti') : S.t('{n} mp eredményjelzés', { n: c.rv }); }
  function setForm(c, o) {
    if (c.lm) return lmForm(c);
    var D = S.duhongo; o = o || {};
    return '<div class="szs">' + (o.noCup ? '' : '<label class="szb-f"><span>' + S.t('Formátum') + '</span><select class="szs-cup"' + (o.lock ? ' disabled' : '') + '>' + [0, 3, 5].map(function (n) {
        return '<option value="' + n + '"' + (n === (o.lock || c.cup) ? ' selected' : '') + '>' + esc(cupName(n)) + '</option>'; }).join('') + '</select>' +
        (o.lock ? '<small class="muted">' + S.t('A bajnokság közben a formátum nem változtatható.') + '</small>' : '<small class="muted">' + S.t('Bajnokságban a meccsek között mindenki visszakerül ide, a lobbiba; a végén díjátadó.') + '</small>') + '</label>') +
      (D ? '<label class="szb-f"><span>' + S.t('Játékmód') + '</span><select class="szs-mode"><option value="">' + S.t('📝 Klasszikus kvíz (feleletválasztós)') + '</option><option value="d"' + (c.d ? ' selected' : '') + '>' + S.t('🔥 Dühöngő (vegyes játékfajták)') + '</option>' +
          GMS.map(function (g) { return '<option value="' + g + '"' + (c.gm === g ? ' selected' : '') + '>' + esc(gmName(g)) + '</option>'; }).join('') + '</select></label>' + modeList(c) +
        '<fieldset class="szbd-types"' + (c.d ? '' : ' hidden') + '><legend>' + S.t('Játékfajták a Dühöngőben') + '</legend><div class="szbd-tcs">' + D.ORDER.map(function (t) {
          return '<label class="szbd-tc' + (D.GENERAL && D.GENERAL[t] ? ' szbd-gen' : '') + '"><input type="checkbox" value="' + t + '"' + (c.ty.indexOf(t) >= 0 ? ' checked' : '') + '> ' + D.TYPES[t].ico + ' ' + esc(D.TYPES[t].t) + (D.GENERAL && D.GENERAL[t] ? ' <small class="muted">' + S.t('(általános műveltség)') + '</small>' : '') + '</label>';
        }).join('') + '</div><small class="muted">' + S.t('A 📝 feleletválasztós és a ⚖️ igaz/hamis körök a választott témából jönnek. A többi fajta (térkép, számtipp, sorba rendezés, párosítás, rajz) általános műveltségi kör – a témától független, ezért konkrét témánál alapból ki van kapcsolva.') + ' ' + S.t('A körök véletlen sorrendben keverik a kijelölt fajtákat – minden meccs más. A térképes, a rajzos, a sorba rendezős és a párosítós körök legalább 30 mp-et kapnak.') + '</small></fieldset>' : '') +
      '<div class="szb-f szs-srcw"' + (isParty(c.gm) ? ' hidden' : '') + '><span>' + S.t('Kérdések forrása') + ' <small class="muted szbd-only"' + (c.d ? '' : ' hidden') + '>' + S.t('(a feleletválasztós és az igaz/hamis körökhöz)') + '</small></span>' + srcBlock(c.k) + '</div>' +
      '<p class="muted szs-party"' + (isParty(c.gm) ? '' : ' hidden') + '>' + S.t('🎉 A kérdések a parti-kérdések közül jönnek – témát és nehézséget nem kell választani. Legalább 3 játékossal az igazi.') + '</p>' +
      '<div class="szb-two"><label class="szb-f"><span>' + S.t('Kérdések / körök száma') + '</span><select class="szs-n">' + NS.concat(NS.indexOf(c.n) < 0 ? [c.n] : []).sort(function (a, b) { return a - b; }).map(function (n) { return '<option value="' + n + '"' + (n === c.n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select><small class="muted szs-pool" aria-live="polite"></small></label>' +
      '<label class="szb-f"><span>' + S.t('Gondolkodási idő') + '</span><select class="szs-s">' + SS.concat(SS.indexOf(c.s) < 0 ? [c.s] : []).map(function (n) { return '<option value="' + n + '"' + (n === c.s ? ' selected' : '') + '>' + n + S.t(' mp / kérdés</option>'); }).join('') + '</select></label></div>' +
      '<label class="szb-f"><span>' + S.t('Ha valaki már válaszolt, a többieknek marad') + '</span><select class="szs-x">' + XS.concat(XS.indexOf(c.x) < 0 ? [c.x] : []).map(function (n) { return '<option value="' + n + '"' + (n === c.x ? ' selected' : '') + '>' + (n ? S.t('legfeljebb {n} mp', { n: n }) : S.t('ki – mindenki a teljes időt kapja')) + '</option>'; }).join('') + '</select></label>' + paceSel(c) + '</div>';
  }
  /* a játékmódok rövid leírása a választó alatt (a kiválasztott kiemelve) */
  function modeList(c) {
    var cur = c.gm || (c.d ? 'd' : '');
    return '<ul class="szs-mlist" aria-label="' + S.esc(S.t('A játékmódok röviden')) + '">' + [['', S.t('📝 Klasszikus kvíz'), MODE_D['']], ['d', S.t('🔥 Dühöngő'), MODE_D.d]].concat(GMS.map(function (g) { return [g, gmName(g), GMI[g].d]; })).map(function (m) {
      return '<li class="szs-mli' + (m[0] === cur ? ' on' : '') + '" data-m="' + m[0] + '"><b>' + esc(m[1]) + '</b> – ' + esc(m[2]) + '</li>';
    }).join('') + '</ul>';
  }
  function readForm(root) {
    if (root.querySelector('.szs-lm')) {
      var g = function (q) { var e = root.querySelector(q); return e ? e.value : null; }, pk = g('.szs-pk') || '', dk = deckList().filter(function (d) { return d.id === pk; })[0];
      var k1 = readSrc(root);
      return normCfg({ lm: 1, kl: g('.szs-src') === 'pakli' || g('.szs-src') === 'kosar' ? '' : labelFor(k1), src: g('.szs-src'), pk: pk, pt: dk ? dk.title : '', k: k1, n: g('.szs-n'), s: g('.szs-s'), x: g('.szs-x'),
        p: g('.szs-p'), b: g('.szs-b'), man: g('.szs-man'), rv: g('.szs-rv') });
    }
    var m = root.querySelector('.szs-mode');
    var cu = root.querySelector('.szs-cup');
    var pc = root.querySelector('.szs-pace'), pv = pc ? pc.value : '10', k0 = readSrc(root);
    return normCfg({ kl: labelFor(k0), cup: cu ? cu.value : 0, d: !!(m && m.value === 'd'), gm: m && GMS.indexOf(m.value) >= 0 ? m.value : '', k: k0, n: root.querySelector('.szs-n').value, s: root.querySelector('.szs-s').value, x: root.querySelector('.szs-x').value,
      ty: [].slice.call(root.querySelectorAll('.szbd-types input:checked')).map(function (i) { return i.value; }),
      rv: pv === 'm' ? +(pc.getAttribute('data-rv') || 10) : pv, man: pv === 'm' ? 1 : 0 });
  }
  function bindForm(root, onChange) {
    var tyTouched = false, wasSpec = null;
    root.querySelectorAll('.szbd-types input').forEach(function (e) { e.addEventListener('change', function () { tyTouched = true; }); });
    function ch() {
      var c = readForm(root), D = S.duhongo, sp = specific(c.k);
      /* 🔥 konkrét téma → alapból csak a témához kötött körök (📝, ⚖️); bővebb forrás → minden fajta – amíg kézzel nem állítottad */
      if (D && !c.lm && wasSpec !== null && sp !== wasSpec && !tyTouched) {
        var want = defTypes(c.k);
        root.querySelectorAll('.szbd-types input').forEach(function (i) { i.checked = want.indexOf(i.value) >= 0; });
        c = readForm(root);
      }
      wasSpec = sp; root.querySelector('.szbd-types') && (root.querySelector('.szbd-types').hidden = !c.d); root.querySelectorAll('.szbd-only').forEach(function (e) { e.hidden = !c.d; });
      /* 🎉 parti-módban (🗳️ / 🎚️) nincs témaválasztás; a licitkvíz legfeljebb LIC_N kérdés; a választott mód leírása kiemelve */
      if (!c.lm) {
        var sw = root.querySelector('.szs-srcw'), sp2 = root.querySelector('.szs-party'); if (sw) sw.hidden = isParty(c.gm); if (sp2) sp2.hidden = !isParty(c.gm);
        root.querySelectorAll('.szs-mli').forEach(function (li) { var on = li.getAttribute('data-m') === (c.gm || (c.d ? 'd' : '')); li.classList.toggle('on', on); });
        var nsel = root.querySelector('.szs-n'); if (nsel && GMCAP[c.gm] && +nsel.value > GMCAP[c.gm]) { nsel.value = String([].filter.call(nsel.options, function (o) { return +o.value <= GMCAP[c.gm]; }).map(function (o) { return +o.value; }).sort(function (a, b) { return b - a; })[0] || GMCAP[c.gm]); c = readForm(root); }
      }
      if (c.lm) [['.szs-sb', c.src !== 'bank'], ['.szs-pkw', c.src !== 'pakli'], ['.szs-kw', c.src !== 'kosar'], ['.szs-rvw', !!c.man]].forEach(function (a) { var e = root.querySelector(a[0]); if (e) e.hidden = a[1]; });
      formAdj(root, c);
      if (onChange) onChange(c);
    }
    root.querySelectorAll('.szs-cup, .szs-mode, .szs-n, .szs-s, .szs-x, .szbd-types input, .szs-src, .szs-pk, .szs-p, .szs-b, .szs-man, .szs-rv, .szs-pace').forEach(function (e) { e.addEventListener('change', ch); });
    S.szintek.bind(root.querySelector('.szt-pick'), ch);
    bindSrc(root, ch);
    var c0 = readForm(root); wasSpec = specific(c0.k);
    formAdj(root, c0); oldSrv(root);
  }
  /* az űrlap apró igazításai: a gondolkodási időnél nem kisebb „ha valaki már válaszolt” érték hatástalan (letiltva);
   * a kérdésszám mellett: hány kérdés van a választott forrásban – ha kevesebb, a meccs ennyi kérdéses lesz */
  function formAdj(root, c) {
    root.querySelectorAll('.szs-x option').forEach(function (o) { var v = +o.value; o.disabled = v > 0 && v >= c.s; });
    var el = root.querySelector('.szs-pool'), ns = root.querySelector('.szs-n'); if (!el) return;
    var cp = poolCap(c), few = cp != null && cp >= (c.lm ? 1 : 3) && cp < c.n;
    if (ns) [].forEach.call(ns.options, function (o) { var v = +o.value, t = cp != null && cp >= 1 && v > cp ? S.t('{n} (csak {m} van)', { n: v, m: cp }) : String(v); if (o.textContent !== t) o.textContent = t; o.disabled = !!GMCAP[c.gm] && v > GMCAP[c.gm]; });
    /* ✍️ a szöveges módokban nincs „ha valaki már válaszolt” korai lezárás; régi szerveren (szobak-11.sql nélkül) nem indíthatók */
    var xs = root.querySelector('.szs-x'); if (xs) { xs.disabled = !!TXG[c.gm]; var xl = xs.closest('label'), xn = xl && xl.querySelector('.szs-xno'); if (xl && !xn) { xn = document.createElement('small'); xn.className = 'muted szs-xno'; xn.textContent = S.t('Ebben a módban ki van kapcsolva – írni idő kell; a kör akkor zárul korán, ha mindenki beküldte.'); xl.appendChild(xn); } if (xn) xn.hidden = !TXG[c.gm]; }
    txtGate(root);
    /* ⏱ játékmódban a kör ideje nem (pontosan) a beállított gondolkodási idő: kiírjuk a ténylegeset */
    var ss = root.querySelector('.szs-s'), sl = ss && ss.closest('label');
    if (sl) { var sn = sl.querySelector('.szs-sno'), gt = c.gm && !c.lm ? gmTimeTxt(c.gm, c.s, c.x) : '';
      if (!sn && gt) { sn = document.createElement('small'); sn.className = 'muted szs-sno'; sl.appendChild(sn); }
      if (sn) { sn.textContent = gt ? S.t('Ebben a módban a tényleges idő: {t}.', { t: gt }) : ''; sn.hidden = !gt; } }
    el.textContent = few ? (c.d ? S.t('⚠️ Ehhez a témához és játékfajtákhoz legfeljebb {m} kör jut – a meccs {m} körös lesz.', { m: cp }) : S.t('⚠️ Ebben a válogatásban csak {m} kérdés van – a meccs {m} kérdéses lesz.', { m: cp }))
      : cp != null && !c.d && cp >= 3 ? S.t('{m} kérdés közül válogatunk.', { m: fmtPts(cp) }) : '';
    el.classList.toggle('szs-warn', few);
  }
  /* régi szerver (szobak-8.sql nélkül): legfeljebb 50 kérdés, 5 mp eredményjelzés, nincs gazda-léptetés – az űrlap is ezt mutatja */
  function oldSrv(root) {
    if (!root || !(srvV >= 0 && srvV < 8)) return;
    var f = root.querySelector('.szs'); if (!f || f.querySelector('.szs-old')) return;
    root.querySelectorAll('.szs-n option').forEach(function (o) { if (+o.value > NOLD) o.disabled = true; });
    var pc = root.querySelector('.szs-pace'), lb = pc && pc.closest('label'); if (lb) lb.hidden = true;
    var p = document.createElement('p'); p.className = 'muted szs-old';
    p.textContent = S.t('ℹ️ Az online szobák szervere még a régebbi szabályokkal fut: legfeljebb 50 kérdés, 5 mp eredményjelzés, a gazda-léptetés nem érhető el (supabase/szobak-8.sql).');
    f.insertBefore(p, f.firstChild);
  }
  /* ✍️ a szöveges módok (🤥 / 💯) csak a supabase/szobak-11.sql után indíthatók (a szerver addig eldobja a beírt szöveget):
   * régi szervernél a módválasztóban letiltva, magyarázattal (amíg nem tudjuk a szerver változatát, választható – az indítás úgyis ellenőrzi) */
  function txtOk() { return srvV >= TXT_SRV; }
  var TXT_OLD = S.t('Ehhez a szerveren le kell futtatni a supabase/szobak-11.sql-t.');
  function txtGate(root) {
    var m = root && root.querySelector('.szs-mode'); if (!m) return;
    var off = srvV >= 0 && !txtOk();
    [].forEach.call(m.options, function (o) { if (!TXG[o.value]) return; o.disabled = off; var t = gmName(o.value) + (off ? ' ' + S.t('(szerverfrissítés kell)') : ''); if (o.textContent !== t) o.textContent = t; });
    root.querySelectorAll('.szs-mli').forEach(function (li) { if (TXG[li.getAttribute('data-m')]) li.classList.toggle('szs-off', off); });
    var nt = root.querySelector('.szs-txtno'), ml = root.querySelector('.szs-mlist');
    if (off && !nt && ml) { nt = document.createElement('p'); nt.className = 'muted szs-txtno'; nt.setAttribute('role', 'note'); nt.textContent = '🤥 ' + GMI.blof.t + ', 💯 ' + GMI.szaz.t + ': ' + TXT_OLD; ml.parentNode.insertBefore(nt, ml.nextSibling); }
    if (nt) nt.hidden = !off;
  }
  function oldRules(c) { return !c.lm && srvV >= 0 && srvV < 8; }
  function shownN(c) { return oldRules(c) ? Math.min(c.n, NOLD) : c.n; }
  /* csak olvasható összefoglaló (a vendégek a lobbiban ezt látják, élőben frissül) */
  function roHtml(c, noCup) {
    var D = S.duhongo;
    if (c.lm) return '<ul class="szs-ro"><li><span>' + S.t('Játékmód') + '</span><b>' + esc(modeName(c)) + '</b></li><li><span>' + S.t('Kérdések forrása') + '</span><b>' + esc(srcLabel(c)) + '</b></li>' +
      '<li><span>' + S.t('Kérdések száma') + '</span><b>' + c.n + '</b></li><li><span>' + S.t('Gondolkodási idő') + '</span><b>' + esc(setTxt(c.s, c.x)) + '</b></li>' +
      '<li><span>' + S.t('Pontozás') + '</span><b>' + esc(ptsTxt(c)) + '</b></li><li><span>' + S.t('Léptetés') + '</span><b>' + esc(paceTxt(c)) + '</b></li></ul>';
    return '<ul class="szs-ro">' + (noCup ? '' : '<li><span>' + S.t('Formátum') + '</span><b>' + esc(cupName(c.cup)) + '</b></li>') + '<li><span>' + S.t('Játékmód') + '</span><b>' + esc(modeName(c)) + '</b></li>' +
      (c.d && D ? '<li><span>' + S.t('Játékfajták') + '</span><b>' + c.ty.map(function (t) { return D.TYPES[t].ico + ' ' + esc(D.TYPES[t].t); }).join(', ') + '</b></li>' : '') +
      (c.gm ? '<li><span>' + S.t('Röviden') + '</span><b>' + esc(GMI[c.gm].d) + '</b></li>' : '') +
      '<li><span>' + S.t('Kérdések forrása') + '</span><b>' + esc(isParty(c.gm) ? S.t('🎉 Parti-kérdések') : labelFor(c.k, c)) + '</b></li>' +
      '<li><span>' + S.t('Kérdések / körök száma') + '</span><b>' + shownN(c) + '</b></li>' +
      '<li><span>' + S.t('Gondolkodási idő') + '</span><b>' + esc(cfgTime(c, longer(c))) + '</b></li>' +
      '<li><span>' + S.t('Léptetés') + '</span><b>' + esc(paceTxt2(c)) + '</b></li></ul>';
  }

  /* ---------- szoba létrehozása, belépés ---------- */
  var SQLMSG = S.t('Az online szobák adatbázisa frissítésre vár (supabase/szobak-2.sql) – kérjük, próbáld újra később.');
  var SQLMSG7 = S.t('A lobbimester mód még nem elérhető: az online szobák adatbázisa frissítésre vár (supabase/szobak-7.sql). Addig a „🎮 Játszom is” szerepben nyithatsz szobát.');
  function needsSql(e) { return e && (e.code === 'PGRST204' || e.code === '42703' || /after_first|answers|schema cache/i.test(e.message || '')); }
  /* a supabase/szobak-3.sql (rooms.settings, rooms.game, players.game) még nincs lefuttatva */
  function noV3(e) { return e && (e.code === 'PGRST204' || e.code === '42703' || /schema cache|column/i.test(e.message || '')) && /settings|game/i.test(e.message || ''); }
  function createRoom(cfg) {
    if (cfg.d == null) { var dm = document.getElementById('szb-mode'); cfg.d = !!(dm && dm.value === 'd'); cfg.ty = cfg.ty || (dm ? modeTypes(dm.closest('div,form,section') || document) : null); } /* az Osztályterem párbajgombja: S.szoba.modeField() */
    if (cfg.d && !S.duhongo) cfg.d = false;
    var c = normCfg(cfg), qs = null, withSet = true;
    var bad0 = checkCfg(c); if (bad0) return Promise.reject({ message: bad0 });
    var topic = topicOf(c), title = (cfg.nick + (c.lm ? S.t(' kvízjátéka') : S.t(' szobája'))).slice(0, 80);
    function attempt(n) {
      var code = genCode(), t0 = Date.now(), row = { code: code, title: title, topic: topic, questions: qs, seconds: c.s, after_first: c.x };
      if (withSet) row.settings = c;
      return sb.from('rooms').insert(row).select('code,created_at').single().then(function (r) {
        if (r.error) {
          if (r.error.code === '23505' && n < 6) return attempt(n + 1);
          if (withSet && noV3(r.error)) { if (c.lm) throw { message: SQLMSG7 }; withSet = false; return attempt(n); } /* régi séma: beállítások nélkül */
          throw needsSql(r.error) ? { message: SQLMSG } : r.error;
        }
        softSkew(r.data.created_at, t0, Date.now());
        remember(code, topicLabel({ topic: topic }), c.lm ? 2 : true);
        if (!withSet) S.store.set('szoba.ccfg.' + code, c); /* régi séma: így tudja a gazda gépe, mi változott a lobbiban */
        if (c.lm) return code; /* 🎓 a lobbimester nem játékos: nincs saját sora (a gazdát a host_id azonosítja) */
        return joinRoom(code, cfg.nick, withSet ? 0 : null).then(function () { return code; });
      });
    }
    /* a lobbimester-szobához a supabase/szobak-7.sql kell (kézi léptetés a szerver idővonalában, 100 fős korlát);
     * az állítható eredményjelzéshez, a gazda-léptetéshez és az 50-nél több kérdéshez a szobak-8.sql */
    function prep(v) {
      if (c.lm && v < 7) throw { message: SQLMSG7 };
      c = forSrv(c, v); c.n = capN(c); qs = buildQs(c);
      if (qs.length < (c.lm ? 1 : 3)) throw { message: checkCfg(c) || S.t('Ehhez a témához túl kevés a kérdés – válassz bővebb témát.') };
      if (qs.length < c.n) c.n = qs.length; /* a beállításban is a valódi hossz látsszon */
    }
    return ensureAuth().then(srvVer).then(prep).then(function () { return attempt(0); });
  }
  /* game: a szoba játszma-számlálója (szobak-3.sql); null = régi séma, nincs ilyen oszlop */
  function joinRoom(code, nick, game) {
    return ensureAuth().then(function (me) {
      var t0 = Date.now(), row = { room_code: code, nick: nick };
      if (game != null) row.game = game;
      return sb.from('players').insert(row).select().single().then(function (r) {
        if (!r.error) { softSkew(r.data.joined_at, t0, Date.now()); return r.data; }
        if (r.error.code !== '23505') throw r.error;
        return sb.from('players').select('*').eq('room_code', code).eq('user_id', me).maybeSingle().then(function (x) { if (x.error) throw x.error; return x.data; });
      });
    });
  }

  /* ---------- játékmód választó (hub + Osztályterem) ---------- */
  function modeField(cur, ty) {
    if (!S.duhongo) return '';
    var D = S.duhongo, on = Array.isArray(ty) && ty.length ? ty : D.ORDER;
    return '<div class="szbd-mode"><label class="szb-f"><span>' + S.t('Játékmód') + '</span><select id="szb-mode"><option value="">' + S.t('📝 Klasszikus kvíz (feleletválasztós)') + '</option><option value="d"' + (cur === 'd' ? ' selected' : '') + '>' + S.t('🔥 Dühöngő (vegyes játékfajták)') + '</option></select></label>' +
      '<fieldset class="szbd-types"' + (cur === 'd' ? '' : ' hidden') + '><legend>' + S.t('Játékfajták a Dühöngőben') + '</legend><div class="szbd-tcs">' + D.ORDER.map(function (t) {
        return '<label class="szbd-tc"><input type="checkbox" value="' + t + '"' + (on.indexOf(t) >= 0 ? ' checked' : '') + '> ' + D.TYPES[t].ico + ' ' + esc(D.TYPES[t].t) + '</label>';
      }).join('') + '</div><small class="muted">' + S.t('A körök véletlen sorrendben keverik a kijelölt fajtákat – minden meccs más. A térképes, a rajzos, a sorba rendezős és a párosítós körök legalább 30 mp-et kapnak.') + '</small></fieldset></div>';
  }
  function modeTypes(root) { return [].slice.call(root.querySelectorAll('.szbd-types input:checked')).map(function (i) { return i.value; }); }
  function bindMode(root) {
    var sel = root.querySelector('#szb-mode'); if (!sel) return;
    var d = sel.value === 'd', fs = sel.closest('.szbd-mode').querySelector('.szbd-types');
    if (fs) fs.hidden = !d;
    root.querySelectorAll('.szbd-only').forEach(function (e) { e.hidden = !d; });
  }
  /* egyetlen, delegált figyelő – így az Osztályterem űrlapján is működik a kapcsoló */
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('change', function (e) { if (e.target && e.target.id === 'szb-mode') bindMode(e.target.closest('.card') || document); });

  /* ---------- hub ---------- */
  function hub(main) {
    /* új felhasználónál a kérdésforrás alapja iskolai vegyes (vagy a kezdőlapi szintválasztó szintje), nem az egész tananyag */
    var st = normCfg(S.store.get('szoba.beall3', null) || S.store.get('szoba.beall2', null) || { k: (famOk() || S.lang === 'hu' || !S.lang) ? famDefault() : S.szintek.defaultSpec ? S.szintek.defaultSpec() : 'L:isk' }), nick = S.store.get('szoba.nick', '');
    var list = S.store.get('szoba.lista', []), role = S.store.get('szoba.szerep', '') === 'lm' ? 'lm' : 'play';
    /* 🎓 a lobbimester saját beállításai (alapból a játékos-beállítások témája, száma, ideje) */
    var stLm = normCfg(Object.assign({}, st, { man: null, rv: null }, S.store.get('szoba.lmbeall', null) || {}, { lm: 1 })); /* a játékos-léptetés (man, rv) nem öröklődik */
    var act = getActive();
    main.innerHTML = crumbs() + '<h1>' + S.t('🌐 Online párbajszoba') + '</h1><p class="lead">' + S.t('Hívd meg a barátaidat linkkel vagy kóddal, és versenyezzetek élőben – mindenki a saját telefonján vagy gépén.') + '</p>' +
      /* ▶ folyamatban lévő szoba: egy koppintással vissza (ugyanazok a kérdések, ugyanaz a pontszám) */
      (act ? '<div class="card pad szb-cont" id="szb-cont"><div class="szb-cont-t"><p class="szb-cont-h">' + S.t('▶ Folyamatban lévő szoba') + ' <i class="szb-st" data-c="' + esc(act.c) + '"></i></p>' +
        '<p class="muted">' + esc(actName(act.h)) + (roomTitle(act.c) ? ' · ' + esc(roomTitle(act.c)) : '') + ' · ' + (act.h === 2 ? S.t('te vezeted (lobbimester)') : act.h ? S.t('te vagy a gazda') : S.t('játékosként vagy benne')) + '</p>' +
        '<p class="muted szb-cont-s">' + S.t('Ha véletlenül kiléptél, innen folytathatod – a kérdések és a pontjaid megmaradtak.') + '</p></div>' +
        '<a class="btn primary szb-cont-go" href="#/szoba/' + esc(act.c) + '">' + S.t('▶ Folytatás:') + ' <b class="szb-mono">' + esc(act.c) + '</b></a></div>' : '') +
      (online() ? '<div class="szb-hub">' +
        '<div class="card pad szb-new"><h2>' + S.t('➕ Szoba létrehozása') + '</h2>' +
          '<fieldset class="szb-role"><legend>' + S.t('A szereped') + '</legend>' +
            '<label class="szb-rl"><input type="radio" name="szb-role" value="play"' + (role === 'play' ? ' checked' : '') + '><span><b>' + S.t('🎮 Játszom is') + '</b><small class="muted">' + S.t('Te is válaszolsz, a barátaiddal együtt (legfeljebb 50 játékos).') + '</small></span></label>' +
            '<label class="szb-rl"><input type="radio" name="szb-role" value="lm"' + (role === 'lm' ? ' checked' : '') + '><span><b>' + S.t('🎓 Lobbimester – én vezetem, kivetítőre') + '</b><small class="muted">' + S.t('Nem játszol: a kérdés és a válaszok a kivetítőn látszanak, te indítod és lépteted a kérdéseket, a diákok a saját telefonjukon válaszolnak (legfeljebb 100 játékos).') + '</small></span></label></fieldset>' +
          '<label class="szb-f"><span id="szb-nick-l">' + (role === 'lm' ? S.t('A neved (a szoba címében látszik)') : S.t('Beceneved')) + '</span><input id="szb-nick" maxlength="20" autocomplete="nickname" placeholder="' + S.esc(S.t('pl. Villám')) + '" value="' + esc(nick) + '"></label>' + safetyNote('') +
          '<p class="muted szs-line" id="szs-line"></p>' +
          '<details class="szs-det" id="szs-det"' + (role === 'lm' ? ' open' : '') + '><summary>' + S.t('⚙️ Beállítások – a szobában, indítás előtt is módosíthatod') + '</summary><div id="szs-wrap">' + setForm(role === 'lm' ? stLm : st) + '</div></details>' +
          '<p><button type="button" class="btn primary" id="szb-create">' + S.t('🌐 Szoba létrehozása') + '</button></p><p class="szb-msg" id="szb-cmsg" role="alert"></p></div>' +
        '<div class="card pad szb-join"><h2>' + S.t('🔑 Belépés kóddal') + '</h2><p class="muted">' + S.t('Kaptál egy 5 jegyű kódot? Írd be ide.') + '</p>' +
          '<label class="szb-f"><span>' + S.t('Szobakód') + '</span><input id="szb-code" class="szb-codein" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7MPX"></label>' +
          '<p><button type="button" class="btn primary" id="szb-go">' + S.t('▶ Belépés') + '</button></p><p class="szb-msg" id="szb-jmsg" role="alert"></p></div>' +
        '</div>' : offlineCard()) +
      '<p class="muted szb-privacy">' + S.t('🔒 Csak a becenevedet és a pontszámodat tároljuk; a szobakóddal bárki megnézheti a szobát.') + ' <a href="#/adatvedelem">' + S.t('Adatvédelem') + '</a></p>' +
      '<div class="card pad szb-mine"><h2>' + S.t('🗂 Szobáim') + '</h2>' + (list.length ? '<ul class="szb-list">' + list.map(function (x) {
        return '<li><a href="#/szoba/' + esc(x.c) + '"><b class="szb-mono">' + esc(x.c) + '</b> <span>' + esc(x.t || '') + '</span></a> <small class="muted">' + (x.h === 2 ? S.t('🎓 lobbimester · ') : x.h ? '👑 gazda · ' : '') + new Date(x.d).toLocaleDateString(S.locale || 'hu-HU') + '</small> <i class="szb-st" data-c="' + esc(x.c) + '"></i></li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs szobád. Hozz létre egyet, vagy lépj be egy kóddal!') + '</p>') + '</div>' +
      kitCard() +
      '<p class="muted">' + S.t('Egy eszközön, internet nélkül:') + ' <a href="#/parbaj">' + S.t('⚔️ Párbaj') + '</a>.</p>';
    if (!online()) return;
    var det = main.querySelector('#szs-det'), cur = role === 'lm' ? stLm : st;
    function line() {
      var nn = shownN({ lm: cur.lm, n: capN(cur) });
      main.querySelector('#szs-line').innerHTML = cur.lm ? esc(modeName(cur)) + ' · ' + esc(srcLabel(cur)) + ' · ' + nn + S.t(' kérdés · ') + esc(setTxt(cur.s, cur.x)) + ' · ' + esc(ptsTxt(cur)) + ' · ' + esc(cur.man ? S.t('kézi léptetés') : S.t('automatikus léptetés'))
        : (cur.cup ? esc(cupName(cur.cup)) + ' · ' : '') + esc(modeName(cur)) + ' · ' + (isParty(cur.gm) ? '' : esc(labelFor(cur.k)) + ' · ') + nn + (cur.d || isParty(cur.gm) ? S.t(' kör · ') : S.t(' kérdés · ')) + esc(cfgTime(cur, longer(cur))) + ' · ' + esc(paceTxt2(cur));
    }
    function keep(c) { cur = c; if (c.lm) { stLm = c; S.store.set('szoba.lmbeall', c); } else { st = c; S.store.set('szoba.beall3', c); } }
    /* a mentett beállítás elavult lehet (pl. megszűnt téma): az összefoglaló az űrlapon látható állapotot mutassa */
    /* ⚡ a hub a teljes kérdésbank előtt is megjelenik (a Családi kvíz témáival, js/lazy.js: „szoba/” terv): amíg a bank
     * töltődik, a mentett beállítást nem írjuk felül az űrlap (esetleg hiányos) állapotával; a betöltés végén az űrlap
     * a teljes forráslistával újrarajzolódik (a közben választott beállítással) */
    var part = function () { return S.need && !S.lazyReady; };
    function bindSet() { bindForm(det, function (c) { keep(c); main.querySelector('#szb-cmsg').textContent = ''; line(); }); if (!part()) keep(readForm(det)); }
    bindSet(); line();
    if (part()) S.need(function () {
      var wrap = main.querySelector('#szs-wrap');
      function redo() { if (wrap.isConnected) { wrap.innerHTML = setForm(cur); bindSet(); line(); } }
      /* épp az űrlapon dolgozik: ha elhagyta (és nem marad benne), akkor */
      if (wrap && document.activeElement && wrap.contains(document.activeElement)) wrap.addEventListener('focusout', function f() { setTimeout(function () { if (!wrap.contains(document.activeElement)) { wrap.removeEventListener('focusout', f); redo(); } }, 0); });
      else if (wrap) redo();
    });
    /* régi szerver (szobak-8.sql nélkül) – csak meglévő munkamenettel kérdezzük (új látogatót nem léptetünk be névtelenül) */
    loadLib(function (err) { if (err) return; getUid().then(function (id) { if (id) srvVer().then(function () { if (main.isConnected) { oldSrv(det); txtGate(det); line(); } }); }); });
    main.querySelectorAll('input[name="szb-role"]').forEach(function (r) {
      r.addEventListener('change', function () {
        role = r.value === 'lm' ? 'lm' : 'play'; S.store.set('szoba.szerep', role);
        cur = role === 'lm' ? stLm : st;
        main.querySelector('#szs-wrap').innerHTML = setForm(cur); bindSet(); line();
        if (role === 'lm') det.open = true;
        main.querySelector('#szb-nick-l').textContent = role === 'lm' ? S.t('A neved (a szoba címében látszik)') : S.t('Beceneved');
        main.querySelector('#szb-cmsg').textContent = '';
      });
    });
    var code = main.querySelector('#szb-code');
    code.addEventListener('input', function () { var p = code.selectionStart; code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); try { code.setSelectionRange(p, p); } catch (e) { /* nem baj */ } });
    function goCode() {
      var c = code.value.trim().toUpperCase(), m = main.querySelector('#szb-jmsg');
      if (!/^[A-Z0-9]{4,8}$/.test(c)) { m.textContent = S.t('A szobakód 4–8 betű vagy szám (pl. K7MPX).'); code.focus(); return; }
      location.hash = '#/szoba/' + c;
    }
    main.querySelector('#szb-go').addEventListener('click', goCode);
    code.addEventListener('keydown', function (e) { if (e.key === 'Enter') goCode(); });
    main.querySelector('#szb-create').addEventListener('click', function () {
      var btn = this, m = main.querySelector('#szb-cmsg'), ni = main.querySelector('#szb-nick'), nk = cleanNick(ni.value);
      if (!nk) { m.textContent = S.t('Adj meg egy becenevet (legfeljebb 20 karakter).'); ni.focus(); return; }
      ni.value = nk; S.store.set('szoba.nick', nk);
      var cfg = readForm(det), bad = checkCfg(cfg);
      if (bad) { m.textContent = bad; det.open = true; return; }
      S.store.set(cfg.lm ? 'szoba.lmbeall' : 'szoba.beall3', cfg); cfg.nick = nk;
      btn.disabled = true; m.textContent = S.t('⏳ Szoba létrehozása…');
      loadLib(function (err) {
        if (err) { btn.disabled = false; m.textContent = OFFLINE; return; }
        S.need(function () {
          createRoom(cfg).then(function (c) { location.hash = '#/szoba/' + c; }, function (e) { btn.disabled = false; m.textContent = errText(e); });
        });
      });
    });
    /* a Szobáim lista állapotai egyetlen lekérdezéssel */
    /* (a supabase/szobak-5.sql után csak a tagként olvasható szobák jönnek vissza – a többit a kukucskáló RPC-vel kérdezzük,
     *  de csak meglévő munkamenettel; ha így sem tudjuk, az állapot üres marad, nem „nem található”) */
    if (list.length || act) loadLib(function (err) {
      if (err) return;
      var codes = list.map(function (x) { return x.c; }), by = {}, unknown = {};
      if (act && codes.indexOf(act.c) < 0) codes.push(act.c);
      function paintSt() {
        /* a folytatható szoba közben véget ért / megszűnt → a kártya eltűnik, a lebegő gomb sem jelenik meg többé */
        if (act && !unknown[act.c] && (by[act.c] === 'finished' || !by[act.c])) {
          clearActive(act.c); var cc = main.querySelector('#szb-cont'); if (cc && cc.parentNode) cc.parentNode.removeChild(cc);
        }
        main.querySelectorAll('.szb-st').forEach(function (el) {
          var s = by[el.dataset.c]; if (!s && unknown[el.dataset.c]) return;
          el.textContent = s === 'lobby' ? S.t('⏳ várakozik') : s === 'running' ? S.t('▶ folyik') : s === 'finished' ? S.t('🏁 vége') : S.t('✕ nem található');
          el.className = 'szb-st szb-st-' + (s || 'none');
        });
      }
      Promise.all([getUid(), sb.from('rooms').select('code,status').in('code', codes)]).then(function (a) {
        var r = a[1];
        if (r.error && !isDenied(r.error)) return;
        (r.data || []).forEach(function (x) { by[x.code] = x.status; });
        var rest = codes.filter(function (c) { return !by[c]; });
        if (!rest.length) { paintSt(); return; }
        if (!a[0]) { rest.forEach(function (c) { unknown[c] = 1; }); if (r.error) return; paintSt(); return; }
        return Promise.all(rest.map(function (c) {
          return sb.rpc('mitudi_room_peek', { p_code: c }).then(function (p) {
            if (p && p.error) { if (!noRpc(p.error)) unknown[c] = 1; return; }
            var d = p && (Array.isArray(p.data) ? p.data[0] : p.data);
            if (d && typeof d === 'object' && d.status) by[c] = d.status;
          }, function () { unknown[c] = 1; });
        })).then(paintSt);
      }).catch(function () { /* a lista állapot nélkül is használható */ });
    });
  }

  /* ---------- egy szoba ---------- */
  function roomPage(main, code) {
    main.innerHTML = crumbs(code) + '<div id="szb-room"><div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Szoba betöltése…') + '</div></div>';
    var box = main.querySelector('#szb-room');
    loadLib(function (err) {
      if (err) { box.innerHTML = offlineCard(); return; }
      Room(main, box, code);
    });
  }

  /* Időzítés (mindenki ugyanabból az adatból, determinisztikusan számolja):
   *   start(0) = started_at
   *   határidő(q) = min(start(q) + T, első_beküldés(q) + X)        T = rooms.seconds, X = rooms.after_first (0 = ki)
   *   vége(q) = utolsó érvényes beküldés, ha mindenki beküldött; különben határidő(q) + GRACE
   *   start(q+1) = vége(q) + REVEAL (eredményjelzés)
   * 🎓 Lobbimester-szobában (rooms.settings.lm = 1, ugyanígy a supabase/szobak-7.sql mitudi_room_closed-jában):
   *   kézi léptetés (man): start(q+1) = max(started_at + settings.st[q+1], vége(q)); amíg st[q+1] nincs, eredményjelzés;
   *   automatikus: REVEAL helyett settings.rv mp;  „⏭ Idő vége most”: határidő(q) ≤ started_at + settings.ce[q].
   * ⏱ Az „rv”-vel bíró klasszikus / Dühöngő szobában (supabase/szobak-8.sql) ugyanezek a szabályok (paceOf): rv mp
   *   eredményjelzés (alapból 10), 👑 kézi léptetésnél a gazda „▶ Tovább” gombja (st[q+1], legfeljebb MANMAX késéssel),
   *   és a kérdés közben kilépőre ({q:-2}) nem várunk: vége(q) = a legkésőbbi beküldés / kilépés, ha mindenki más kész.
   * 👑 supabase/szobak-9.sql (mitudi_room_lm() >= 9, a kliens csak akkor alkalmazza): kézi léptetésnél, ha a gazda nincs jelen
   *   (nincs sora, vége(q)-kor kilépett, vagy 2 kérdést kihagyott és a q. kérdést sem ő indította), a 2 perc helyett rv mp;
   *   ha az eredményjelzés közben lép ki (g, 10 mp-en belül nem tér vissza), legfeljebb max(vége(q) + rv, g + 10 mp). 
   * A beküldések a players.answers tömbben vannak ({q, k, t}); a „t”-t a szerver órája adja (szobak-2.sql trigger). */
  var GRACE = 1000, MANMAX = 120000, LEAVEG = 10000;
  /* ⏱ a léptetés szabályai a rooms.settings-ből – a supabase/szobak-8.sql és szobak-9.sql (mitudi_room_tl) mitudi_room_closed PONTOS párja (együtt módosítandó!):
   *   lobbimester (lm = 1): man (hiányzik → kézi), rv (3–30 mp, hiányzik / 0 → 8), st, ce;
   *   „rv”-vel bíró klasszikus / Dühöngő szoba (az új kliens ilyet nyit): man (hiányzik → automatikus), rv (0 → 10), st, ce,
   *     kézi léptetésnél a gazda legfeljebb MANMAX ms-ig tarthatja vissza a következő kérdést; az utolsó után rv;
   *   minden más (régi) szoba: null → 5 mp eredményjelzés, automatikus léptetés.
   * A „gen” szobákban a kérdés közben kilépőre ({q:-2}) sem várunk. */
  function jsNum(v) { /* = public.mitudi_js_num (szobak-7.sql) */
    if (typeof v === 'number') return isFinite(v) ? v : null;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'string') { var t = v.replace(/^ +| +$/g, ''); return t === '' ? 0 : /^[+-]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]+)?$/.test(t) ? +t : null; }
    return null;
  }
  function paceOf(st) {
    if (!st || typeof st !== 'object' || Array.isArray(st)) return null;
    var lm = jsNum(st.lm) === 1, m, r;
    if (!lm && (st.rv == null || jsNum(st.rv) == null)) return null;
    if (lm) { m = st.man == null ? 1 : jsNum(st.man); r = jsNum(st.rv); r = r == null ? null : Math.floor(r + 0.5); r = r == null || r === 0 ? 8 : Math.max(3, Math.min(30, r)); }
    else { m = jsNum(st.man); r = Math.floor(jsNum(st.rv) + 0.5); r = r === 0 ? 10 : Math.max(3, Math.min(30, r)); }
    return { lm: lm, man: m != null && m !== 0, rv: r * 1000, st: Array.isArray(st.st) ? st.st : [], ce: Array.isArray(st.ce) ? st.ce : [] };
  }
  /* Egy kör pontjai (mindenki ugyanígy számolja):
   *   feleletválasztós, igaz/hamis: helyes = 800 + legfeljebb 160 gyorsasági bónusz. A beküldés szerveridejéből levonjuk a
   *     2 mp-es módosítási ablakot (a szerver csak q, k, t mezőt tárol, a kijelölés idejét nem); a kliens az azonnal
   *     véglegesített választ is csak az ablak végén küldi (submit), így a levont idő mindenkinél a kijelölés ideje;
   *     legkorábbi érvényes idő a kérdés kezdete.
   *   sorba rendezés, párosítás: hibátlan = 800 + legfeljebb 160 bónusz; részben jó: legfeljebb 600 (sorrend: a helyére került
   *     elemek aránya – ugyanazt mutatja a visszajelzés is –, párosítás: a jó párok aránya)
   *   térkép, számtipp: közelség × 900 (tízesre kerekítve) + 100 a kör legközelebbi tippjének, ha legalább 2 tipp érkezett
   *     (holtversenyben a korábbi beküldés); „helyes” válasznak (helyes-számláló, kitűzők) csak a pontos tipp számít
   *   keresd meg a rajzon (js/rajzkereso.js): a megnevezett alkatrész rajza = 800 + legfeljebb 160 bónusz, rossz rajz 0 pont */
  /* lp: lobbimester-pontozás { p, b } (helyes = p + legfeljebb b bónusz) – null: a szokásos 800 + 160 */
  /* 🎉 a külön játékmódok körei (x.gm):
   *   🗳️ vote: k = a szavazott játékos indexe (x.o) – aki a legtöbb szavazatot kapó (holtversenyben bármelyik) játékosra szavazott: 1000
   *   🎚️ scale: k = 1–10; átlag = az érvényes tippek átlaga; p = max(0, 1000 − round(|k − átlag| × 25) × 10); a legközelebbi(ek) „ok”
   *   💰 bet: k = 0–3 (100 / 300 / 500 / mindent) – a kör maga 0 pont (a tétet a timeline() jegyzi fel)
   *   💰 licitkvíz feleletválasztós köre: g mint az mc-nél, p-t a timeline() adja (±tét)
   *   ❤️ Ki marad állva?: helyes igaz/hamis = 500 + legfeljebb 100 gyorsasági bónusz (az életeket a timeline() számolja) */
  function partyScores(x, valid) {
    var y = x.y, out = {}, ids = Object.keys(valid), ks = {}, n = Array.isArray(x.o) ? x.o.length : 0;
    ids.forEach(function (id) { var k = Math.round(+valid[id].k); if (isFinite(k) && (y === 'vote' ? k >= 0 && k < n : y === 'scale' ? k >= 1 && k <= 10 : k >= 0 && k <= 3)) ks[id] = k; });
    var good = Object.keys(ks);
    if (y === 'bet') { ids.forEach(function (id) { out[id] = { g: { ok: false, c: 0, v: id in ks ? ks[id] : -1 }, p: 0, best: false }; }); return out; }
    if (y === 'vote') {
      var cnt = {}, mx = 0;
      good.forEach(function (id) { var k = ks[id]; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > mx) mx = cnt[k]; });
      ids.forEach(function (id) { var hit = id in ks && cnt[ks[id]] === mx; out[id] = { g: { ok: hit, c: hit ? 1 : 0, v: id in ks ? ks[id] : -1 }, p: hit ? 1000 : 0, best: false }; });
      return out;
    }
    var sum = 0, md = Infinity;
    good.forEach(function (id) { sum += ks[id]; });
    var avg = good.length ? sum / good.length : 0;
    good.forEach(function (id) { md = Math.min(md, Math.abs(ks[id] - avg)); });
    ids.forEach(function (id) {
      if (!(id in ks)) { out[id] = { g: { ok: false, c: 0, v: -1, avg: avg }, p: 0, best: false }; return; }
      var d = Math.abs(ks[id] - avg), p = Math.max(0, 1000 - Math.round(d * 25) * 10), cl = d - md < 1e-9;
      out[id] = { g: { ok: cl, c: p / 1000, v: ks[id], d: d, avg: avg }, p: p, best: cl && good.length > 1 };
    });
    return out;
  }
  function roundScores(x, valid, s, T, lp) {
    var y = (x && x.y) || 'mc', out = {}, D = S.duhongo, best = null;
    if (y === 'vote' || y === 'scale' || y === 'bet') return partyScores(x, valid);
    if (x && x.gm === 'elet') lp = { p: 500, b: 100 };
    Object.keys(valid).forEach(function (id) {
      var a = valid[id], g = D ? D.grade(x, a.k) : { ok: +a.k === x.a, c: +a.k === x.a ? 1 : 0 }, p;
      if (y === 'map' || y === 'num') {
        p = Math.round(90 * g.c) * 10;
        var e = y === 'map' ? g.km : Math.abs(g.diff);
        if (isFinite(e) && (!best || e < best.e || (e === best.e && +a.t < best.t))) best = { id: id, e: e, t: +a.t }; /* a legközelebbi tipp akkor is +100, ha messze volt */
      } else if (g.ok) p = pts(true, y === 'mc' || y === 'tf' ? Math.max(s, +a.t - WIN) : +a.t, s, T, lp);
      else if (y === 'part') p = Math.round(20 * g.c) * 10;
      else if (y === 'ord') p = Math.round((g.pos || 0) / Math.max(1, x.o.length) * 60) * 10;
      else if (y === 'pair') p = Math.round(g.c * 60) * 10;
      else p = 0;
      out[id] = { g: g, p: p, best: false };
      if (y === 'map' || y === 'num') out[id].e = e;
    });
    if (best && Object.keys(valid).length > 1) { out[best.id].p += 100; out[best.id].best = true; } /* egyetlen tippnél nincs „legközelebbi” */
    return out;
  }
  /* 🎯 térkép / számtipp: a visszajelzés a valódi közelséget mondja („Részben jó” helyett) –
   * pontos tipp · nagyon közel (≥ 700 pont értékű közelség) · a kör legközelebbi tippje · hányadik legközelebb volt */
  function nearInfo(x, s, all) {
    var y = (x && x.y) || 'mc', g = s && s.g; if (!g) return null;
    var exact = y === 'num' ? g.diff === 0 : g.km <= (x.km || 1000) * 0.004;
    var many = all && Object.keys(all).length > 1;
    var tie = many && !s.best && Object.keys(all).some(function (k) { var o = all[k]; return o && o !== s && o.best && o.e === s.e; });
    var tieTx = tie ? ' ' + S.t('(ugyanolyan közel, de a +100-at a korábbi tipp kapta)') : '';
    if (exact) return { c: 'ok', t: S.t('🎯 Pontos tipp!') + tieTx };
    if (g.near) return { c: 'part', t: S.t('🎯 Nagyon közel!') + tieTx };
    if (s.best && many) return { c: 'part', t: S.t('⭐ Te voltál a legközelebb!') };
    if (tie) return { c: 'part', t: S.t('📏 Ugyanolyan közel, mint a legjobb – a +100-at a korábbi tipp kapta') };
    var rk = 1; if (all) Object.keys(all).forEach(function (k) { var o = all[k]; if (o && o !== s && isFinite(o.e) && o.e < s.e) rk++; });
    return { c: s.p > 0 ? 'part' : 'bad', t: many ? S.t('📏 {n}. legközelebb', { n: rk }) : g.c >= 0.4 ? S.t('📏 Közel jártál') : S.t('📏 Messze volt') };
  }
  var WIN = 2000; /* = S.kattintas.WIN (js/parbaj.js) – itt rögzítve, mert minden kliensnek ugyanígy kell számolnia */
  function pts(ok, t, s, T, lp) { /* 800 + max. 160 gyorsasági bónusz; lobbimester-szobában p + max. b */
    if (!ok) return 0;
    var f = Math.max(0, Math.min(1, (s + T - t) / T));
    return lp ? lp.p + Math.min(lp.b, Math.round(lp.b / 10 * f) * 10) : 800 + Math.round(16 * f) * 10;
  }
  /* egy tizedesre, mindig kiírt tizedessel (6,0 – a 🎚️ átlaghoz) */
  function f1(v) { v = Math.round((+v || 0) * 10) / 10; return (v === 0 ? 0 : v).toLocaleString(S.locale || 'hu-HU', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function fmtPts(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); } /* 7 250 – ezres tagolás már 4 jegytől */

  /* ---------- 🏆 Bajnokság (3 vagy 5 meccs ugyanabban a szobában) ----------
   * Az állás a rooms.settings.cs mezőben él (új SQL nélkül; a gazda írja, mindenki olvassa):
   *   cs = { n: 3|5, on: a bajnoksághoz tartozó, épp játszott játszma (rooms.game),
   *          m: [{ g: játszma, w: [győztes(ek) beceneve] }],
   *          t: { <players.id (teljes; a régi bajnokságokban az első 8 jele)>: { n: becenév, r: [[helyezés, meccspont] | null, …] } } }
   * Bajnoki pont a meccs helyezése szerint (holtverseny = azonos helyezés): CUPP; utána 100 a részvételért.
   * Sorrend: bajnoki pont → meccsgyőzelmek → a meccspontok összege. */
  var CUPP = [1000, 800, 650, 500, 400, 300, 250, 200, 150];
  function cupPts(rank) { return rank ? CUPP[rank - 1] || 100 : 0; }
  function isCs(cs) { return !!cs && typeof cs === 'object' && (cs.n === 3 || cs.n === 5) && Array.isArray(cs.m) && cs.t && typeof cs.t === 'object'; }
  /* rows: [{ id, nick, score }] (a meccs végeredménye) → új cs a meccs hozzáadásával */
  function cupAdd(cs, g, rows) {
    var c = JSON.parse(JSON.stringify(cs)), i = c.m.length, best = -1;
    rows.forEach(function (r) { if (r.score > best) best = r.score; });
    c.m.push({ g: g, w: rows.filter(function (r) { return r.score === best; }).map(function (r) { return r.nick; }).slice(0, 3) });
    rows.forEach(function (r) {
      /* kulcs: a teljes players.id (a régi, 8 jeles kulcsot átnevezzük – az ütközhetett) */
      var k = String(r.id), old = k.slice(0, 8);
      if (!c.t[k] && old !== k && c.t[old]) { c.t[k] = c.t[old]; delete c.t[old]; }
      var rank = 1 + rows.filter(function (o) { return o.score > r.score; }).length, e = c.t[k] || (c.t[k] = { n: r.nick, r: [] });
      e.n = r.nick; while (e.r.length < i) e.r.push(null);
      e.r[i] = [rank, Math.round(+r.score || 0)];
    });
    return c;
  }
  function cupTable(cs) {
    var list = Object.keys(cs.t).map(function (k) {
      var e = cs.t[k], tot = 0, wins = 0, sum = 0, played = 0;
      (e.r || []).forEach(function (x) { if (!x) return; played++; tot += cupPts(x[0]); if (x[0] === 1) wins++; sum += +x[1] || 0; });
      return { id: k, nick: e.n, r: e.r || [], tot: tot, wins: wins, sum: sum, played: played };
    });
    list.sort(function (a, b) { return b.tot - a.tot || b.wins - a.wins || b.sum - a.sum; });
    list.forEach(function (x, i) { var p = list[i - 1]; x.rank = p && p.tot === x.tot && p.wins === x.wins && p.sum === x.sum ? p.rank : i + 1; });
    return list;
  }
  function byteLen(s) { return unescape(encodeURIComponent(s)).length; }
  /* a rooms.settings legfeljebb 8 KB (szobak-3.sql) – ha nagyon sok játékos van, a bajnoki tábla végéről hagyunk el */
  function fitSet(set) {
    if (!set.cs) return set;
    /* a játék közbeni léptetés nyomait (st, ce) nem számoljuk: a visszavágó törli őket, és a bajnoki tábla ne veszítsen miattuk sorokat */
    function size() { return byteLen(JSON.stringify(Object.assign({}, set, { st: undefined, ce: undefined }))); }
    for (var guard = 0; size() > 7600 && guard < 200; guard++) {
      var tb = cupTable(set.cs);
      if (tb.length > 3) { delete set.cs.t[tb[tb.length - 1].id]; continue; }
      /* végső mentsvár: a meccsgyőztesek listája rövidebben (a táblázat ettől még teljes) */
      set.cs.m.forEach(function (m) { m.w = (m.w || []).slice(0, 1).map(function (n) { return String(n).slice(0, 12); }); });
      break; /* ha így is túl nagy, a mentés hibát ad – azt a hívó jelzi (cupFail), nem próbálkozik a végtelenségig */
    }
    return set;
  }

  /* ---------- 🏅 Kitűzők (helyben, S.store) ---------- */
  var KIT = [
    { id: 'elso', ico: '🎮', t: S.t('Első szobameccs'), d: S.t('Játssz végig egy meccset egy online szobában.'), s: 'g', n: 1 },
    { id: 'gyoz1', ico: '🥇', t: S.t('Első győzelem'), d: S.t('Nyerj meg egy szobameccset (legalább 2 játékos).'), s: 'w', n: 1 },
    { id: 'gyoz5', ico: '🎖️', t: S.t('5 győzelem'), d: S.t('Nyerj meg 5 szobameccset.'), s: 'w', n: 5 },
    { id: 'gyoz25', ico: '👑', t: S.t('25 győzelem'), d: S.t('Nyerj meg 25 szobameccset.'), s: 'w', n: 25 },
    { id: 'hibatlan', ico: '💯', t: S.t('Hibátlan meccs'), d: S.t('Minden kérdésre helyes válasz egy legalább 5 kérdéses meccsen.'), s: 'p', n: 1 },
    { id: 'ezres', ico: '🚀', t: S.t('Pontgyár'), d: S.t('Szerezz egy meccsen legalább 5 000 pontot.'), s: 'k', n: 1 },
    { id: 'bajnok', ico: '🏆', t: S.t('Bajnok'), d: S.t('Nyerj meg egy bajnokságot (legalább 2 játékos).'), s: 'c', n: 1 },
    { id: 'dobogo', ico: '🥉', t: S.t('Bajnoki dobogó'), d: S.t('Végezz az első háromban egy legalább 3 fős bajnokságon.'), s: 'd', n: 1 },
    { id: 'csapat', ico: '👥', t: S.t('Nagy társaság'), d: S.t('Játssz egy meccset legalább 5 játékossal.'), s: 'b', n: 1 },
    { id: 'gazda', ico: '🏠', t: S.t('Házigazda'), d: S.t('Vezess le gazdaként 5 meccset.'), s: 'h', n: 5 },
    { id: 'torzs', ico: '🔟', t: S.t('Törzsvendég'), d: S.t('Játssz végig 10 szobameccset.'), s: 'g', n: 10 }
  ];
  function kitData() { var k = S.store.get('szoba.kituzo', null); return k && typeof k === 'object' ? k : { got: {}, seen: [] }; }
  /* ev: { key (egyedi: szoba + játszma), g, w, p, k, b, h, c, d – a növelendő számlálók } → az újonnan megszerzett kitűzők */
  function kitAward(ev) {
    var k = kitData(); k.got = k.got || {}; k.seen = Array.isArray(k.seen) ? k.seen : [];
    if (k.seen.indexOf(ev.key) >= 0) return [];
    k.seen.push(ev.key); if (k.seen.length > 60) k.seen = k.seen.slice(-60);
    'gwpkbhcd'.split('').forEach(function (s) { if (ev[s]) k[s] = (+k[s] || 0) + 1; });
    var fresh = KIT.filter(function (b) { return !k.got[b.id] && (+k[b.s] || 0) >= b.n; });
    fresh.forEach(function (b) { k.got[b.id] = Date.now(); });
    S.store.set('szoba.kituzo', k);
    return fresh;
  }
  function kitNewHtml(list) {
    if (!list || !list.length) return '';
    return '<div class="szk-new" role="status"><b>' + S.t('🏅 Új kitűző!') + '</b>' + list.map(function (b) { return '<span class="szk-chip"><span class="szk-ico">' + b.ico + '</span>' + esc(b.t) + '</span>'; }).join('') + '<a href="#/szoba">' + S.t('Kitűzőim →') + '</a></div>';
  }
  function kitCard() {
    var k = kitData(), got = k.got || {}, n = KIT.filter(function (b) { return got[b.id]; }).length;
    return '<div class="card pad szk-card"><h2>' + S.t('🏅 Kitűzőim') + ' <small class="muted">' + n + ' / ' + KIT.length + '</small></h2>' +
      '<p class="muted">' + S.t('Online szobameccsekért és bajnokságokért járnak. Ezen az eszközön tároljuk őket.') + '</p><ul class="szk-grid">' + KIT.map(function (b) {
        var on = !!got[b.id], have = Math.min(b.n, +k[b.s] || 0);
        return '<li class="szk-b' + (on ? ' on' : '') + '" title="' + S.esc(b.d) + '"><span class="szk-ico" aria-hidden="true">' + (on ? b.ico : '🔒') + '</span><b>' + esc(b.t) + '</b><small>' + esc(b.d) + '</small>' +
          (on ? '<small class="szk-date">✓ ' + new Date(got[b.id]).toLocaleDateString(S.locale || 'hu-HU') + '</small>' : b.n > 1 ? '<span class="szk-prog"><i style="width:' + Math.round(have / b.n * 100) + '%"></i></span><small>' + have + ' / ' + b.n + '</small>' : '') + '</li>';
      }).join('') + '</ul></div>';
  }

  var EMOS = ['👑', '🙂', '😎', '🤓', '🥳', '🤠', '🧐', '😺', '🦊', '🐶', '🐰', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐧', '🦉', '🦄', '🐙', '🐢', '🐬', '🦖', '🐝', '🦋', '🌻', '🍀', '🌈', '⭐', '🔥', '⚡', '🚀', '🎸', '🎨', '⚽', '🏀', '🎮', '🍕', '🍩', '🍉', '🧠', '🤖', '👻', '🎩', '💎'];
  function Room(main, box, code) {
    var room = null, players = [], mine = null, ch = null, rtOk = false, timer = null, lastPoll = 0, lastKey = '', lastBoard = '';
    /* 🔒 válaszvédelem (supabase/szobak-6.sql): a rooms.questions-ből a szerver kiveszi a megoldást (a, p, real, x, i, d);
     * egy kérdés megoldását a mitudi_room_keys RPC csak a kör lezárása után adja ki (a szerver ugyanígy számolja az
     * idővonalat). A régi (megoldást még tartalmazó) szobák változatlanul működnek. */
    var KEYS = {}, keysG = -1, keysVer = 0, qsRef = null, qsVer = -1, qsMemo = [], keysBusy = false, keysAt = 0, keysOff = false;
    var myAns = [], dirty = 0, pushing = false, retryAt = 0, finishing = false, logged = false, dead = false;
    var sel = null, selQ = -1, TL = null, selAt = 0, shownAt = 0, srsG = '';
    var lastGame = -1, resetting = false, nextSeen = null, followed = false, autoTried = false, localCfg = null, saveTmr = null, lastSet = '';
    var cupSaving = false, cupFail = false, kitG = -1, kitNew = [];
    /* peek: nem tagként a mitudi_room_peek RPC adataiból látjuk a szobát (supabase/szobak-4/5.sql); pcount: létszám */
    var peek = false, pcount = 0, isV3 = false, polling = false, rtSeq = 0, pushFail = 0, selLock = false, rejoinAt = 0;
    /* dver: a játékoslista változásszámlálója (a timeline() gyorsítótárához); rtRoomSeq: Realtime-események a szobáról;
     * finAt: az utolsó mitudi_room_finish-próbálkozás; srvAt: az utolsó szerververzió-lekérdezés */
    var dver = 0, rtRoomSeq = 0, roomPolling = false, roomPollAt = 0, finAt = 0, srvAt = 0, paintedV = '', paintedQ = null;
    /* 🔁 játszmák (supabase/szobak-3.sql): rooms.game nő a visszavágókor; a játékos a saját sorát nullázza, ha a
     * players.game kisebb. Amíg ez nem történt meg, a sor „inaktív”: nem számít bele a ranglistába és az időzítésbe.
     * „Ragadós”: ha egyszer láttuk az új oszlopokat, egy hiányos (TOAST-olt) Realtime-esemény sem kapcsol vissza a régi sémára. */
    function v3() { if (!isV3 && room && 'game' in room && 'settings' in room) isV3 = true; return isV3; }
    function gm() { return (room && +room.game) || 0; }
    function pgm(p) { return (p && +p.game) || 0; }
    function active(p) { return !v3() || pgm(p) === gm(); }
    function act() { return players.filter(active); }
    function me() { return mine && active(mine) ? mine : null; } /* a saját sor, ha ebben a játszmában játszik */
    function count() { return peek && !players.length ? pcount : players.length; }
    /* 🎓 lobbimester-szoba: a gazda nem játékos, a kivetítő nézeteket kapja (lmLobby / lmCount / lmPlay / lmFinal) */
    var lmRef = null, lmMemo = null;
    function isLm() { var st = room && room.settings; return !!st && typeof st === 'object' && +st.lm === 1; }
    function lmc() { var st = room && room.settings; if (st !== lmRef) { lmRef = st; lmMemo = isLm() ? normCfg(st) : null; } return lmMemo; }
    function lmHost() { return isLm() && isHost(); }
    function maxP() { return isLm() ? 100 : MAXP; }
    function numAt(a, i) { var v = Array.isArray(a) ? a[i] : null; return typeof v === 'number' && isFinite(v) ? Math.floor(v) : null; }
    function aKey() { return 'szoba.a.' + code + (gm() ? '.' + gm() : ''); }
    function fail(msg, retry) {
      box.innerHTML = '<div class="card pad szb-warn"><p><b>' + esc(msg) + '</b></p><p class="row" style="gap:8px;flex-wrap:wrap">' + (retry ? '<button type="button" class="btn primary" id="szb-retry">' + S.t('🔄 Újra') + '</button>' : '') + '<a class="btn" href="#/szoba">' + S.t('🌐 Szobák') + '</a></p></div>';
      var b = box.querySelector('#szb-retry'); if (b) b.addEventListener('click', function () { box.innerHTML = '<div class="lazy-wait"><span class="spin"></span> ' + S.t('Újrapróbálás…') + '</div>'; start(); });
    }
    function fetchRoom() { return sb.from('rooms').select('*').eq('code', code).maybeSingle(); }
    function fetchPlayers() { return sb.from('players').select('*').eq('room_code', code).order('joined_at', { ascending: true }); }
    /* a szoba betöltése: közvetlenül (tagként, vagy a régi sémában bárki), különben a mitudi_room_peek RPC-vel
     * (supabase/szobak-4.sql; a szobak-5.sql után a nem tagok csak így látják a szobát). → { room, players, count } | null */
    function peekLoad(e0) {
      function call() { return sb.rpc('mitudi_room_peek', { p_code: code }); }
      return call().then(function (p) {
        /* a kukucskálóhoz munkamenet kell – csak akkor lépünk be névtelenül, ha az RPC létezik */
        if (p && p.error && isDenied(p.error) && !uid) return ensureAuth().then(call);
        return p;
      }).then(function (p) {
        if (!p || p.error) { if (!p || noRpc(p.error)) { if (e0) throw e0; return null; } throw p.error; }
        var d = Array.isArray(p.data) ? p.data[0] : p.data;
        if (!d || typeof d !== 'object' || !d.code) return null;
        /* szobak-9.sql: closed = a lezárt kérdések száma (futó szobánál), nicks = a becenevek (a foglalt becenév ellenőrzéséhez),
         * a végeredmény soraiban h = a gazda sora (az idővonal 👑 szabályához) */
        var hasH = Array.isArray(d.results) && d.results.some(function (x) { return x && x.h === true; });
        var r = { _peek: 1, code: d.code, title: d.title, topic: d.topic, status: d.status, seconds: d.seconds, after_first: d.after_first, settings: d.settings,
          game: +d.game || 0, created_at: d.created_at, started_at: d.started_at, next_code: d.next_code, questions: Array.isArray(d.questions) ? d.questions : [], host_id: hasH ? '~host' : d.is_host ? uid : null,
          _closed: d.closed == null ? null : +d.closed, _nq: +d.n_questions || 0, _nicks: Array.isArray(d.nicks) ? d.nicks : null };
        /* lezárt szoba: a végeredményhez kellő beküldések (user_id nélkül) */
        var pl = Array.isArray(d.results) ? d.results.map(function (x) { return Object.assign({}, x, { id: 'n' + x.n, room_code: code, user_id: x.h === true ? '~host' : null }); }) : [];
        return { room: r, players: pl, count: +d.players || 0 };
      });
    }
    function load() {
      /* munkamenet nélkül a közvetlen olvasás úgyis 401-et adna (konzolhiba) – előbb belépünk, aztán olvasunk */
      return (uid ? Promise.resolve(uid) : getUid().then(function (id) { return id || ensureAuth(); })).then(function () {
        return Promise.all([fetchRoom(), fetchPlayers()]);
      }).then(function (r) {
        if (!r[0].error && r[0].data) return { room: r[0].data, players: r[1].error ? null : r[1].data || [], count: 0 };
        if (r[0].error && !isDenied(r[0].error)) throw r[0].error;
        return peekLoad(r[0].error);
      });
    }
    function apply(x) {
      room = x.room; peek = !!room._peek; pcount = x.count || 0;
      if (x.players) setPlayers(x.players);
    }
    function setPlayers(list) {
      players = list || []; dver++;
      mine = uid ? players.filter(function (p) { return p.user_id === uid; })[0] || null : null;
      /* a szerver által már időbélyegzett saját beküldések az irányadók; a még el nem küldötteket megtartjuk */
      if (mine && room && active(mine) && Array.isArray(mine.answers)) {
        var srv = mine.answers.slice(), extra = myAns.filter(function (a) { return a && +a.q >= 0 && !srv.some(function (b) { return b && +b.q === +a.q; }); });
        myAns = srv.concat(extra); S.store.set(aKey(), myAns);
      }
    }
    function merge(row) {
      if (!row || row.room_code !== code) return;
      var i = -1; players.forEach(function (p, k) { if (p.id === row.id) i = k; });
      if (i >= 0) players[i] = row; else players.push(row);
      setPlayers(players);
    }
    function stopLive() {
      clearInterval(timer); timer = null;
      if (ch) { try { sb.removeChannel(ch); } catch (e) { /* már zárva */ } ch = null; }
    }
    function start() {
      Promise.all([getUid(), load().then(function (x) { srvAt = Date.now(); return srvVer().then(function () { return x; }); })]).then(function (r) {
        if (dead) return;
        var x = r[1];
        if (!x) { fail(S.t('Nincs ilyen szoba: ') + code + S.t('. Ellenőrizd a kódot (a 0 és az O, az 1 és az I nem fordul elő benne).'), false); return; }
        apply({ room: x.room, players: null, count: x.count });
        nextSeen = room.next_code || null; lastGame = gm(); myAns = S.store.get(aKey(), []); setPlayers(x.players || []);
        if (mine) remember(code, topicLabel(room), room.host_id === uid);
        else if (lmHost()) remember(code, topicLabel(room), 2);
        syncClock();
        subscribe(); tick();
        timer = setInterval(tick, 250);
      }).catch(function (e) {
        if (dead) return;
        stopLive(); /* ha a feliratkozás / időzítő már elindult, az „Újra” ne duplázza meg */
        fail(errText(e), true);
      });
    }
    /* Realtime-esemény a szobáról: a változatlan, nagy jsonb mezők (questions, settings – TOAST) hiányozhatnak belőle,
     * ezért összefésüljük a meglévővel, nem cseréljük le */
    function mergeRoom(n) {
      var o = Object.assign({}, room);
      Object.keys(n).forEach(function (k) { if (n[k] !== undefined) o[k] = n[k]; });
      if (!Array.isArray(o.questions)) o.questions = room.questions;
      delete o._peek; return o;
    }
    function subscribe() {
      ch = sb.channel('szoba-' + code + '-' + rnd(1e6))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'players', filter: 'room_code=eq.' + code }, function (p) { rtSeq++; if (p.new && p.new.id && !peek) merge(p.new); tick(); })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: 'code=eq.' + code }, function (p) { rtSeq++; rtRoomSeq++; if (p.new && p.new.code === code && !peek) room = mergeRoom(p.new); tick(); })
        .subscribe(function (status) {
          var was = rtOk; rtOk = status === 'SUBSCRIBED';
          if (rtOk && !was) poll(); /* ami a feliratkozás előtt történt, azt is lássuk */
          paintLive();
        });
    }
    /* egyszerre egy lekérdezés; ha közben Realtime-esemény jött (az frissebb lehet), összefésüljük: játékosonként a később
     * frissült sor (updated_at) marad, a szobát pedig nem írjuk felül, ha közben jött róla Realtime-esemény */
    function poll() {
      if (polling) return;
      polling = true; lastPoll = Date.now();
      var seq = rtSeq, rseq = rtRoomSeq, jn = joinN;
      load().then(function (x) {
        polling = false;
        if (dead || !x) return;
        if (x.room && x.room._peek && jn !== joinN) { lastPoll = 0; return; } /* elavult: közben beléptünk – azonnal újra */
        if (seq !== rtSeq && !peek && !x.room._peek) {
          if (rseq !== rtRoomSeq) x.room = room;
          if (x.players) x.players = mergeRows(x.players);
        }
        apply(x); tick();
      }, function () { polling = false; /* a következő körben újra */ });
    }
    function mergeRows(list) {
      var by = {}, seen2 = {};
      players.forEach(function (p) { by[p.id] = p; });
      var out = list.map(function (p) { seen2[p.id] = 1; var o = by[p.id]; return o && Date.parse(o.updated_at) > Date.parse(p.updated_at) ? o : p; });
      players.forEach(function (p) { if (!seen2[p.id] && p.room_code === code) out.push(p); }); /* közben (Realtime-mal) érkezett játékos */
      return out;
    }
    /* 👑 kézi léptetésnél a következő kérdés kezdetét (settings.st) gyorsan meg kell tudni: amíg a gombra várunk, a szoba
     * sorát (csak azt – kicsi) másodpercenként lekérdezzük, hogy Realtime nélkül se vesszen el idő a következő kérdésből */
    function pollRoom() {
      if (roomPolling || peek) return;
      roomPolling = true; roomPollAt = Date.now();
      var rs = rtRoomSeq;
      fetchRoom().then(function (r) {
        roomPolling = false;
        if (dead || !r || r.error || !r.data || rs !== rtRoomSeq) return;
        var d = r.data;
        if (d.status === room.status && d.game === room.game && d.started_at === room.started_at && JSON.stringify(d.settings) === JSON.stringify(room.settings)) return;
        room = mergeRoom(d); tick();
      }, function () { roomPolling = false; });
    }
    function destroy() {
      dead = true; clearTimeout(saveTmr); stopLive();
      if (mapCtl) { try { mapCtl.destroy(); } catch (e) { /* már nincs */ } mapCtl = null; }
      document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('webkitfullscreenchange', onFs);
      try { if (fsEl() === box) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { /* már nincs */ }
      window.removeEventListener('online', onNet); window.removeEventListener('offline', onNet);
      window.removeEventListener('hashchange', onHash); window.removeEventListener('pagehide', onHide); document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', pinTop);
    }
    function onNet() { if (dead) return; paintLive(); if (navigator.onLine) { lastPoll = 0; poll(); } }
    function onHash() { if (location.hash.replace(/\?.*$/, '').toUpperCase() !== ('#/SZOBA/' + code)) { if (leaving()) marker(-2); destroy(); } }
    /* a lobbiban vagy játék közben jelen vagyok (ilyenkor a távozás kilépés-jelölőt küld, hogy a többieknek ne kelljen rám
     * várniuk – a lobbiból kilépőre az első kérdések sem várnak; visszatéréskor a tick {q:-1}-et küld) */
    function leaving() {
      if (dead || !room || !me() || !present(mine, now())) return false;
      return room.status === 'lobby' || (room.status === 'running' && !(TL && TL.ph === 'done'));
    }
    /* a lap bezárása / újratöltése: keepalive kéréssel megy el a jelölő (újratöltés után a {q:-1} visszaléptet) */
    function onHide(soft) {
      if (!leaving()) return;
      var m = me(); if (!m || !Array.isArray(m.answers) || m.answers.length > (soft === true ? 200 : 240)) return; /* players.answers ≤ 250 (szobak-8.sql; régebben 60 – ott a szerver elutasítja, nem baj) */
      var body = m.answers.slice();
      unsentList().forEach(function (a) { body.push(sendEl(a)); });
      body.push({ q: -2, k: 0 });
      try {
        var ss = JSON.parse(localStorage.getItem('mitudi-szoba-auth') || 'null'), tok = ss && (ss.access_token || (ss.currentSession && ss.currentSession.access_token));
        if (!tok || !window.fetch) return;
        window.fetch(SB_URL + '/rest/v1/players?id=eq.' + encodeURIComponent(m.id), { method: 'PATCH', keepalive: true,
          headers: { apikey: SB_KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ answers: body }) }).catch(function () {});
      } catch (e) { /* nem baj: a 2 kihagyott kérdés után amúgy sem várnak rá */ }
    }
    /* háttérbe tett telefonon az időzítő lelassulhat / megállhat: a kész feleletválasztós / igaz–hamis kijelölés azonnal
     * elmegy (a többi körfajtánál – térkép, szám, sorrend, párosítás – a kijelölés csak ideiglenes, azt nem küldjük el) */
    function onVis() {
      if (document.hidden) {
        if (sel != null && TL && TL.ph === 'q' && me() && isWin(qs()[TL.q])) submit(true);
        /* 📱 háttérbe tett lap játék közben (appváltás, lezárt képernyő – telefonon a „pagehide” gyakran el sem sül, a
         * böngésző később csendben bezárja a lapot): kilépés-jelölő megy; ha 10 mp-en belül visszajön, a tick {q:-1}-e
         * visszavonja (LEAVEG), különben a többieknek nem kell 2 kérdésen át rá várniuk */
        if (room && room.status === 'running' && !(TL && TL.ph === 'done')) onHide(true);
        return;
      }
      /* a háttérben kirajzolt eredményjelzést most látja először – ha még a képernyőn van, nem kell felugró üzenet */
      if (TL && TL.ph === 'r' && TL.q != null && fbQ[TL.q] === 1 && box.querySelector('.szb-rb')) fbQ[TL.q] = 2;
      if (room) { poll(); if (clockOld(5000)) syncClock(); }
    }
    window.addEventListener('online', onNet); window.addEventListener('offline', onNet);
    window.addEventListener('hashchange', onHash); window.addEventListener('pagehide', onHide); document.addEventListener('visibilitychange', onVis); document.addEventListener('keydown', onKey);
    window.addEventListener('resize', pinTop); pinTop();
    cleanup = destroy;
    /* ✕ Szoba elhagyása (minden nézetben a fejlécben): időzítő, Realtime-csatorna, figyelők le, vissza a szobák listájához.
     * A játékos sora a szobában marad (a ranglistán látszik); a meghívó linkkel később visszaléphet. */
    box.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('#lm-fs')) { toggleFs(); return; }
      var cp = e.target && e.target.closest && e.target.closest('[data-szcp]');
      if (cp) { cpAt[cp.getAttribute('data-szid') || ''] = Date.now(); copyText(cp.getAttribute('data-szcp') === 'link' ? inviteUrl(code) : code, null, cp); return; }
      var b = e.target && e.target.closest && e.target.closest('#szb-leave'); if (!b) return;
      askLeave();
    });
    /* a gomb a fejlécben van, amely játék közben másodpercenként újrarajzolódhat: ha a lenyomás és a felengedés közt
     * kicserélődik, a „click” el sem sül – ezért a lenyomásra is reagálunk (egyszer) */
    box.addEventListener('pointerdown', function (e) { if (e.button === 0 && e.target && e.target.closest && e.target.closest('#szb-leave')) { e.preventDefault(); askLeave(); } });
    var leaveAsk = 0;
    function askLeave() {
      if (Date.now() - leaveAsk < 700 || document.getElementById('mt-confirm')) return; leaveAsk = Date.now();
      var playing = room && room.status === 'running' && me() && !(TL && TL.ph === 'done');
      var lmRun = room && room.status === 'running' && lmHost() && !(TL && TL.ph === 'done');
      var hostLobby = room && room.status === 'lobby' && isHost();
      var msg = lmRun ? S.t('Biztosan elhagyod a kivetítőt? A játék nem áll le – kézi léptetésnél a következő kérdésre vár. A Szobáim listából vagy a szobakóddal visszatérhetsz.')
        : playing ? (isHost() ? S.t('Biztosan elhagyod a szobát? Gazdaként is kiléphetsz: a játék a többieknek tovább megy, a pontjaid a ranglistán maradnak. Amíg a játék tart, a szobakóddal visszaléphetsz.') : S.t('Biztosan elhagyod a szobát? A pontjaid a ranglistán maradnak. Amíg a játék tart, a szobakóddal visszaléphetsz.'))
        : hostLobby ? S.t('Ha kilépsz, a játék nem indul el, amíg vissza nem jössz (Szobáim). Biztosan kilépsz?') : '';
      if (!msg) { doLeave(); return; }
      S.megerosit(msg, S.t('✕ Kilépés'), function (ok) { if (ok) doLeave(); });
    }
    function doLeave() {
      if (leaving()) marker(-2); /* kilépés-jelölő (a lobbiból is): a többieknek nem kell rád várniuk */
      destroy(); if (cleanup === destroy) cleanup = null;
      clearActive(code); /* szándékos kilépés: a „▶ Vissza” gomb nem jelenik meg (a Szobáim listában megmarad) */
      location.hash = '#/szoba';
    }

    /* --- állapot --- */
    function qs() {
      var Q = Array.isArray(room.questions) ? room.questions : [];
      if (keysG !== gm()) { KEYS = {}; keysG = gm(); keysVer++; }
      localKeys();
      if (Q === qsRef && qsVer === keysVer) return qsMemo;
      qsRef = Q; qsVer = keysVer;
      qsMemo = Q.map(function (x, i) { return KEYS[i] && x && typeof x === 'object' ? Object.assign({}, x, KEYS[i]) : x; });
      return qsMemo;
    }
    /* 🎓 a lobbimester gépe a kérdéssor összeállításakor eltette a megoldásokat (S.store 'szoba.lmk') – a kivetítő így
     * a kör lezárásakor azonnal mutatja a helyes választ (a többi gépen és újratöltés után a mitudi_room_keys adja) */
    var lkSig = '';
    function localKeys() {
      if (!room.started_at || !lmHost()) return;
      var sig = gm() + '|' + room.started_at; if (sig === lkSig) return; lkSig = sig;
      var lk = S.store.get('szoba.lmk', null);
      if (!lk || lk.c !== code || lk.g !== gm() || lk.t !== room.started_at || !Array.isArray(lk.k)) return;
      var ch = false; lk.k.forEach(function (o, i) { if (o && typeof o === 'object' && !KEYS[i]) { KEYS[i] = o; ch = true; } });
      if (ch) keysVer++;
    }
    /* megvan-e a kérdés megoldása (régi szobában a kérdésben van; újban a mitudi_room_keys adja a kör végén) */
    /* (a 🗳️ / 🎚️ / 💰 tét-körnek nincs megoldása – a pontozásuk nem vár a kulcsra) */
    function hasKey(x) { return !x || typeof x !== 'object' || NOKEY[qy(x)] === 1 || (qy(x) === 'map' ? x.p != null : x.a != null); }
    var NOKEY = { vote: 1, scale: 1, bet: 1, bv: 1 }; /* (🤥 bv: a lehetőségei az előző bw-kör kulcsán múlnak – ld. timeline0 / blofReady) */
    var NOCNT = { bet: 1, bw: 1 };                     /* nem „kérdés” (a helyes-számlálóba és a kérdésszámba nem számít) */
    var TXY = { bw: 1, sz: 1 };                        /* ✍️ szövegmezős kör */
    /* 🎉 a játszma külön játékmódja (a kérdéssorból; '' = klasszikus / Dühöngő) és a valódi kérdések száma (a licit tét-körei nélkül) */
    function gmOf() { var Q = room && room.questions, x = Array.isArray(Q) ? Q[0] : null; return x && typeof x === 'object' && GMS.indexOf(x.gm) >= 0 ? x.gm : ''; }
    function nReal() { return qs().filter(function (x) { return !NOCNT[qy(x)]; }).length; }
    /* 🤥 két körös kérdés (licit: tét + kérdés, blöff: írás + szavazás) */
    function pairGm(x) { return !!x && (x.gm === 'licit' || x.gm === 'blof'); }
    function needKeys() {
      if (keysOff || keysBusy || !sb || Date.now() - keysAt < 700) return;
      keysBusy = true; keysAt = Date.now();
      var g0 = gm();
      sb.rpc('mitudi_room_keys', { p_code: code }).then(function (r) {
        keysBusy = false; if (dead) return;
        if (r.error) { if (r.error.code === 'PGRST202' || r.error.code === '42883') keysOff = true; return; }
        if (gm() !== g0) return;
        if (keysG !== g0) { KEYS = {}; keysG = g0; }
        var k = r.data && Array.isArray(r.data.k) ? r.data.k : [], ch = false;
        k.forEach(function (o, i) { if (o && typeof o === 'object' && !KEYS[i]) { KEYS[i] = o; ch = true; } });
        if (ch) { keysVer++; lastKey = ''; tick(); }
      }, function () { keysBusy = false; });
    }
    function t0() { return room.started_at ? Date.parse(room.started_at) : 0; }
    function isHost() { return !!uid && room.host_id === uid; }
    /* a szobak-2.sql előtti szoba: nincs after_first, vagy lezárult úgy, hogy a pontok még nem a beküldésekből jöttek.
     * A szobak-3.sql utáni (v3) szobában SOHA: ott a pontok mindig a beküldésekből jönnek (a players.score nem számít). */
    function legacy() { if (v3()) return false; return !('after_first' in room) || (room.status === 'finished' && act().some(function (p) { return p.score > 0 && !(Array.isArray(p.answers) && p.answers.length); })); }
    var NOANS = [];
    function ansOf(p) { return p === mine ? myAns : (active(p) && Array.isArray(p.answers) ? p.answers : NOANS); }
    /* ⚡ játékosonkénti gyorsítótár (100 játékos × 100 kérdésnél a timeline() különben lassú): a sor (p), a beküldései
     * (ansOf) és az aktív-állapota szerint – ezekből: a jelenlét-események (ev), kérdésenként az első beküldés (fs),
     * és a kilépések, amelyek után 10 mp-en belül nem jött visszatérés (lv) */
    var pm = {};
    function pd(p) {
      var c = pm[p.id], an = ansOf(p);
      if (c && c.p === p && c.an === an) return c;
      c = pm[p.id] = { p: p, an: an, ev: evs(p), fs: {}, lv: [] };
      for (var i = 0; i < an.length; i++) { var x = an[i]; if (x && typeof x.q === 'number' && !c.fs.hasOwnProperty(x.q)) c.fs[x.q] = x; }
      var a = Array.isArray(p.answers) ? p.answers : [], ok = function (x) { return x && typeof x === 'object' && /^[0-9]+$/.test(String(x.t)); };
      a.forEach(function (x) {
        if (!ok(x) || String(x.q) !== '-2') return;
        var g = +x.t, e = g + LEAVEG;
        if (!a.some(function (y) { return ok(y) && String(y.q) === '-1' && +y.t > g && +y.t <= e; })) c.lv.push(g);
      });
      return c;
    }
    function subOf(p, q) { if (!p) return null; var a = pd(p).fs[q]; return a || null; }
    /* Jelenlét (mindenki ugyanabból az adatból számolja): belépés = a sor játszmájának kezdete (players.game_at,
     * supabase/szobak-4.sql), régebben a visszavágó-nullázás {q:-1} jelölője, különben joined_at; további {q:-1} =
     * visszatért, {q:-2} = kilépett. Így a késve visszatérő játékos NEM lesz visszamenőleg jogosult a korábbi kérdésekre. */
    function evs(p) {
      var a = Array.isArray(p.answers) ? p.answers : [], out = [], base = null;
      if (p.game_at) base = Date.parse(p.game_at);
      else if (!(pgm(p) > 0 && a[0] && +a[0].q === -1)) base = Date.parse(p.joined_at);
      if (base != null && isFinite(base)) out.push([base, 1]);
      a.forEach(function (x) { if (x && (+x.q === -1 || +x.q === -2) && isFinite(+x.t)) out.push([+x.t, +x.q === -1 ? 1 : 0]); });
      return out.sort(function (x, y) { return x[0] - y[0]; });
    }
    /* 🚪 kilépés: az első olyan {q:-2} jelölő g a kérdés közben (g ≥ s), amely után LEAVEG ms-on belül nem jött visszatérés ({q:-1});
     * a játékos g + LEAVEG-kor számít késznek (ha ez még a határidőn belül van, és már elmúlt) – a szerver mitudi_room_closed-jával egyezően.
     * Így egy rövid kitérő (kezdőlap, majd ▶ Vissza) nem zárja le a kérdést. */
    /* due(t): elérte-e már az idő t-t (a timeline() így jegyzi fel a következő időpontot, amikor az eredménye változhat) */
    function leftAt(p, s, hi, due) {
      var best = null;
      pd(p).lv.forEach(function (g) { var e = g + LEAVEG; if (g < s || e > hi || !due(e)) return; if (best == null || e < best) best = e; });
      return best;
    }
    function present(p, s) { var ev = pd(p).ev, st = 0; for (var i = 0; i < ev.length && ev[i][0] <= s; i++) st = ev[i][1]; return !!st; }
    function srvHas(q) { return !!mine && Array.isArray(mine.answers) && mine.answers.some(function (a) { return a && +a.q === q; }); }
    function unsentList() { return me() ? myAns.filter(function (a) { return a && +a.q >= 0 && !srvHas(+a.q); }) : []; }
    /* A teljes idővonal a mostani pillanatig + pontok a lezárt kérdésekből.
     * Kire várunk egy kérdésnél (here): aki a kérdés kezdetén jelen volt, és nem hagyott ki egymás után 2 kérdést
     * (az eltűnt játékos miatt így nem tart minden kérdés a határidőig); aki mégis beküld, az is számít. */
    var SKEW_TOL = 1000; /* ennyivel a kérdés kezdete előtti beküldést még elfogadunk (órakülönbség) */
    /* ⚡ gyorsítótár: ugyanarra az adatra (szoba, játékosok, saját beküldések, megoldások, szerververzió, óra) az eredmény
     * addig érvényes, amíg az idő el nem éri a következő időpontot, amelynél bármi változhat (nb) */
    var tlC = null;
    function timeline() {
      var Q = qs(), tn = now();
      if (tlC && tlC.room === room && tlC.dv === dver && tlC.ma === myAns && tlC.mine === mine && tlC.kv === keysVer && tlC.sv === srvV && tlC.uid === uid && tlC.sk === skew && tn >= tlC.tn && tn < tlC.nb) return tlC.res;
      var nb = Infinity;
      function due(t) { if (tn >= t) return true; if (t < nb) nb = t; return false; }
      var res = timeline0(Q, tn, due);
      tlC = { room: room, dv: dver, ma: myAns, mine: mine, kv: keysVer, sv: srvV, uid: uid, sk: skew, tn: tn, nb: nb, res: res };
      return res;
    }
    function timeline0(Q, tn, due) {
      var n = Q.length, s = t0(), T, X = (room.after_first || 0) * 1000;
      var AP = act(), tot = {}, miss = {}, nk = false, qst = [], myR = [], mid = me() ? mine.id : null, hg = false;
      /* 🎓 lobbimester: kézi léptetés (st), korai lezárás (ce), saját eredményjelzés-idő (rv), saját pontozás (p + b) */
      var LC = lmc(), P = paceOf(room.settings), man = !!(P && P.man), RV = P ? P.rv : REVEAL, T0 = s, STA = P && P.st, CEA = P && P.ce, lp = LC ? { p: LC.p, b: LC.b } : null;
      /* 👑 a gazda sora (szobak-9.sql: ha nincs jelen, a kézi léptetés rv mp után magától lép) */
      var HP = room.host_id ? AP.filter(function (p) { return p.user_id === room.host_id; })[0] || null : null;
      /* 🎉 külön játékmódok: ❤️ életek (lives), 💰 tétek (stake, licitkvízben mindenki LIC0 ponttal indul); 🏅 különdíjak gyűjtői (aw) */
      var GMm = gmOf(), lives = GMm === 'elet' ? {} : null, stake = {}, aw = {};
      AP.forEach(function (p) {
        tot[p.id] = { score: GMm === 'licit' ? LIC0 : 0, correct: 0, answered: 0 }; miss[p.id] = 0; if (lives) lives[p.id] = LIVES;
        aw[p.id] = { ft: 0, fn: 0, run: 0, st: 0, near: 0, sd: 0, sn: 0, ag: 0, risk: 0, fool: 0, top1: 0 };
      });
      /* ✍️ szöveges módok: a játékosok rögzített sorrendje (belépés, id) és a 🤥 szavazókörök lehetőségei (bo[q], a bw-kör lezárása után) */
      var ORD = AP.slice().sort(function (a, b) { return Date.parse(a.joined_at) - Date.parse(b.joined_at) || (String(a.id) < String(b.id) ? -1 : String(a.id) > String(b.id) ? 1 : 0); }).map(function (p) { return p.id; }), bo = {};
      for (var q = 0; q < n; q++) {
        T = ((Q[q] && Q[q].sec) || room.seconds) * 1000;
        var here = AP.filter(function (p) { return miss[p.id] < 2 && present(p, s); });
        var cand = {}, first = Infinity;
        AP.forEach(function (p) { var a = subOf(p, q); if (a && +a.t >= s - SKEW_TOL && +a.t <= s + T + GRACE) { cand[p.id] = a; if (+a.t < first) first = +a.t; } });
        var dl = s + T; if (X && first < Infinity) dl = Math.min(dl, Math.max(first, s) + X);
        var ce = P ? numAt(CEA, q) : null; if (ce != null) dl = Math.min(dl, Math.max(s, T0 + ce)); /* „⏭ Idő vége most” */
        var lim = dl + GRACE, who = here.length ? here : AP.filter(function (p) { return cand[p.id]; });
        /* 🚪 aki a kérdés közben kilépett és 10 mp-en belül nem jött vissza, arra nem várunk */
        var gone = {}; if (P) who.forEach(function (p) { var g = leftAt(p, s, lim, due); if (g != null) gone[p.id] = g; });
        var all = who.length > 0, mx = s;
        who.forEach(function (p) { var a = cand[p.id]; if (a && +a.t <= lim) mx = Math.max(mx, +a.t); else if (gone[p.id] != null) mx = Math.max(mx, gone[p.id]); else all = false; });
        if (all) lim = mx; /* a lezárás után érkezett beküldés már nem számít */
        var valid = {}, last = s;
        Object.keys(cand).forEach(function (id) { if (+cand[id].t <= lim) { valid[id] = cand[id]; last = Math.max(last, +cand[id].t); } });
        var elig = AP.filter(function (p) { return here.indexOf(p) >= 0 || valid[p.id]; });
        var end = all ? Math.max(last, mx) : due(dl + GRACE) ? dl + GRACE : null;
        var info = { q: q, s: s, dl: dl, T: T, valid: valid, elig: elig, end: end, tot: tot, n: n, sc: null, miss: miss, nk: nk, qst: qst, ns: null, my: myR, hg: hg, lives: lives, stake: stake, aw: aw, lost: null, bo: bo[q] || null };
        if (end == null) { info.ph = 'q'; return info; }
        AP.forEach(function (p) { if (valid[p.id]) miss[p.id] = 0; else if (present(p, s)) miss[p.id]++; });
        var xq = Q[q], yq = qy(xq), keyed = hasKey(xq) && (yq !== 'bv' || !!bo[q]), dead0 = {}, sv = valid;
        if (!keyed) nk = info.nk = true; /* a megoldás még nem jött meg a szervertől: a kör pontjai később számolódnak (🤥 bv: az előző kör kulcsa) */
        if (keyed && yq === 'bw') info.bo = bo[q + 1] = blofOpts(xq, valid, ORD, code + '|' + gm() + '|' + (q + 1));
        /* ❤️ akinek a kör elején már nem volt élete, annak a válasza nem számít */
        if (lives) { sv = {}; AP.forEach(function (p) { if (lives[p.id] <= 0) dead0[p.id] = 1; }); Object.keys(valid).forEach(function (id) { if (!dead0[id]) sv[id] = valid[id]; }); }
        var sc = info.sc = !keyed ? {} : yq === 'bw' ? bwScores(valid, bo[q + 1]) : yq === 'bv' ? bvScores(valid, bo[q]) : yq === 'sz' ? szScores(xq, valid, ORD) : roundScores(xq, sv, s, T, lp), okN = 0;
        if (keyed && (GMm === 'licit' || lives)) gmRound(xq, yq, q, n, s, AP, valid, sc, tot, lives, stake, dead0, aw, info);
        Object.keys(sc).forEach(function (id) {
          var e = sc[id];
          if (e.g.ok) okN++;
          if (!tot[id]) return;
          if (!e.nov && !NOCNT[yq]) { tot[id].answered++; if (e.g.ok) tot[id].correct++; } /* (nov: nem válaszolt – csak a ±pont / bónusz miatt van sora) */
          tot[id].score += e.p;
        });
        if (keyed) awRound(yq, s, AP, valid, sc, dead0, aw);
        qst[q] = { ok: okN, a: Object.keys(valid).length, n: elig.length }; /* a kérdés statisztikája (a lobbimester végeredményéhez) */
        /* a saját eredményem (az „előző kérdés” sorhoz és a kimaradt eredményjelzéshez); e: a kérdés kezdetén jelen voltam
         * (menet közben belépőnek a korábbi kérdések nem „elrontott” kérdések) */
        if (mid) myR[q] = { v: !!valid[mid], s: sc[mid] || null, all: sc, e: elig.some(function (p) { return p.id === mid; }) };
        if (man && (P.lm || q < n - 1)) { /* kézi léptetés: a következő kérdés a lobbimester / gazda gombjára (st[q+1]) indul */
          if (q >= n - 1) { /* 🎓 lobbimester, utolsó kérdés: a kivetítő „🏁 Eredmények” gombjára vár; a diákok rv után a végeredményt látják */
            if (lmHost()) { info.ph = 'r'; return info; }
            info.ns = end + RV;
            if (!due(end + RV)) { info.ph = 'r'; return info; }
            s = end + RV; continue;
          }
          var st = numAt(STA, q + 1), ns;
          if (P.lm) ns = st == null ? null : Math.max(T0 + st, end);
          else {
            /* 👑 a gazda legfeljebb 2 percig tarthatja vissza; ha nincs jelen (kilépett, vagy 2 kérdést kihagyott, és ezt a
             * kérdést sem ő indította), rv mp után magától jön a következő (szobak-9.sql) */
            hg = info.hg = srvV >= 9 && (!HP || !present(HP, end) || (miss[HP.id] >= 2 && numAt(STA, q) == null));
            var cap = end + (hg ? RV : MANMAX);
            /* …és ha az eredményjelzés közben lép ki (és 10 mp-en belül nem jön vissza), onnantól legfeljebb rv mp */
            if (srvV >= 9 && !hg && HP) pd(HP).lv.forEach(function (g) { if (g >= end && g < end + MANMAX && due(g + LEAVEG)) cap = Math.min(cap, Math.max(end + RV, g + LEAVEG)); });
            info.cap = cap;
            ns = st != null ? Math.min(Math.max(T0 + st, end), cap) : due(cap) ? cap : null;
          }
          info.ns = ns;
          if (ns == null || !due(ns)) { info.ph = 'r'; return info; }
          s = ns; continue;
        }
        /* ⏭ időzített eredményjelzés: a gazda / lobbimester átléptetheti (st[q+1]) – legkorábban a kérdés végén, legkésőbb rv után
         * (supabase/szobak-10.sql; a kliens csak srvV >= 10 esetén alkalmazza) */
        var skp = srvV >= 10 && q < n - 1 ? numAt(STA, q + 1) : null, nx = skp != null ? Math.min(Math.max(T0 + skp, end), end + RV) : end + RV;
        info.ns = nx;
        if (!due(nx)) { info.ph = 'r'; return info; }
        s = nx;
      }
      return { ph: 'done', tot: tot, n: n, endAt: s, miss: miss, nk: nk, qst: qst, my: myR, hg: hg, lives: lives, stake: stake, aw: aw };
    }
    /* a kör elején jelen volt (vagy beküldött) – neki a hiányzó válasz is számít (−tét, −élet) */
    function inRound(p, valid, s) { return !!valid[p.id] || present(p, s); }
    /* 💰 / ❤️ a kör hatása (a pontok előtt): tét feljegyzése, ±tét, életvesztés, a végén a túlélők bónusza */
    function gmRound(x, y, q, n, s, AP, valid, sc, tot, lives, stake, dead0, aw, info) {
      if (y === 'bet') {
        /* a tét a kör LEZÁRÁSAKOR érvényes pontszámból („💥 Mindent” = az addigi pont, legalább 500); aki nem licitált: 100 */
        AP.forEach(function (p) {
          var a = sc[p.id], k = a ? a.g.v : -1, cur = tot[p.id].score;
          stake[p.id] = k === 3 ? Math.max(500, cur) : BETS[k] || BETS[0];
          if (a) a.bet = stake[p.id];
          if (inRound(p, valid, s)) aw[p.id].risk += stake[p.id];
        });
        return;
      }
      if (x.gm === 'licit') {
        /* jó válasz: +tét (gyorsasági bónusz nélkül); rossz vagy hiányzó: −tét, de 0 alá nem mehet */
        AP.forEach(function (p) {
          var st = stake[p.id] || BETS[0], a = sc[p.id], cur = tot[p.id].score;
          if (a && a.g.ok) a.p = st;
          else if (a || inRound(p, valid, s)) { if (!a) a = sc[p.id] = { g: { ok: false, c: 0 }, p: 0, best: false, nov: 1 }; a.p = -Math.min(st, cur); }
          if (a) a.stake = st;
        });
        return;
      }
      if (!lives) return;
      var lost = info.lost = {};
      AP.forEach(function (p) {
        if (dead0[p.id] || !inRound(p, valid, s)) return;
        var a = sc[p.id]; if (!(a && a.g.ok)) { lives[p.id]--; lost[p.id] = 1; }
      });
      /* 🏅 az utolsó kör után: aki még életben van, +SURV (az utolsó kör pontjaihoz adva) */
      if (q === n - 1) AP.forEach(function (p) {
        if (!(lives[p.id] > 0)) return;
        var a = sc[p.id] || (sc[p.id] = { g: { ok: false, c: 0 }, p: 0, best: false, nov: 1 });
        a.p += SURV; a.surv = 1;
      });
    }
    /* 🏅 különdíjak gyűjtése körönként (mindenki ugyanígy számolja): helyes válaszok ideje, hibátlan sorozat, legközelebbi tippek,
     * ráhangolódás (átlagtól való eltérés), egyezés a családdal, kockáztatott pont (a tétnél) */
    function awRound(y, s, AP, valid, sc, dead0, aw) {
      var right = y !== 'vote' && y !== 'scale' && y !== 'bet' && y !== 'bw' && y !== 'bv' && y !== 'sz';
      AP.forEach(function (p) {
        if (dead0[p.id]) return;
        var A = aw[p.id], a = sc[p.id], v = valid[p.id];
        if (y === 'bv' && a && a.fool) A.fool += a.fool;            /* 🤥 hány embert csapott be (akkor is, ha ő maga nem szavazott) */
        if (y === 'sz' && a && v && a.g.r === 0) A.top1++;          /* 💯 a lista első helyén álló válasz */
        if (right && (v || present(p, s))) { if (a && a.g.ok && !a.nov) { A.run++; if (A.run > A.st) A.st = A.run; } else A.run = 0; }
        if (!a || a.nov || !v) return;
        if (a.g.ok && (y === 'mc' || y === 'tf' || y === 'part')) { A.ft += Math.max(0, +v.t - s - (y === 'part' ? 0 : WIN)); A.fn++; }
        if (a.best && (y === 'num' || y === 'map')) A.near++;
        if (y === 'scale') { A.sd += a.g.d; A.sn++; }
        if (y === 'vote' && a.g.ok) A.ag++;
      });
    }
    function scoreOf(p) { var t = TL && TL.tot && TL.tot[p.id]; return legacy() || !t ? { score: +p.score || 0, correct: +p.correct || 0 } : t; }
    /* helyezés holtversennyel: 1 + a több pontot szerzők száma */
    function rankIn(list, p) { var s = scoreOf(p).score; return 1 + list.filter(function (o) { return scoreOf(o).score > s; }).length; }
    function view() {
      TL = null;
      if (legacy()) return { v: room.status === 'finished' ? 'results' : 'legacy' };
      if (room._peek && mine) return { v: 'load' }; /* épp beléptünk: a teljes szoba betöltése folyik */
      if (lmHost() && !room._peek) { /* 🎓 a lobbimester gépe = a kivetítő */
        if (room.status === 'lobby') return { v: 'lmLobby' };
        TL = timeline();
        if (room.status === 'finished' || TL.ph === 'done') return TL.nk && !keysOff ? { v: 'load' } : { v: 'lmFinal' };
        if (now() < t0()) return { v: 'lmCount' };
        return { v: 'lmPlay', qi: TL.q, ph: TL.ph };
      }
      /* nem tagként (kukucskáló) a futó szoba kérdéssorát nem látjuk – csak a belépő nézet */
      TL = room.status === 'lobby' || (room._peek && room.status === 'running') ? null : timeline();
      if (room.status === 'finished' || (TL && TL.ph === 'done')) { if (!TL) TL = timeline(); if (TL.nk && !keysOff) return { v: 'load' }; return { v: 'results' }; }
      if (!mine) {
        /* a futó meccs minden kérdése lezárult (szobak-9.sql: a kukucskáló a lezárt kérdések számát is adja) – már nincs mibe beszállni */
        if (room._peek && room.status === 'running' && room._closed != null && room._nq > 0 && room._closed >= room._nq) return { v: 'over' };
        if (count() >= maxP()) return { v: 'full' };
        if (room.status === 'lobby' && !gm() && now() - Date.parse(room.created_at) > EXPIRE) return { v: 'expired' };
        return { v: 'join' };
      }
      if (room.status === 'lobby') return { v: 'lobby' };
      if (!active(mine)) return { v: 'load' }; /* a saját sor nullázása (resetMine) folyik */
      if (now() < t0()) return { v: 'count' };
      return { v: 'play', qi: TL.q, ph: TL.ph };
    }
    /* Beküldés: a szervernek a már tárolt lista + az új (még el nem küldött) válaszok mennek; a szobak-3.sql után csak
     * az answers mező (a pontot mindenki a beküldésekből számolja; a szobak-5.sql után az összesítő nem is írható).
     * Hiba esetén újrapróbálás (1 mp, majd 3 mp), és a felületen „⚠️ Nem sikerült elküldeni – újrapróbálom…”. */
    function push() {
      var m = me(); if (!m || pushing || Date.now() < retryAt) return;
      var news = unsentList(); if (!news.length && !(dirty && !v3())) return;
      var body = (Array.isArray(m.answers) ? m.answers : []).slice();
      news.forEach(function (a) { body.push(sendEl(a)); });
      var row = { answers: body };
      if (!v3()) { var t = (TL && TL.tot && TL.tot[m.id]) || { score: 0, answered: 0, correct: 0 }; row.score = t.score; row.answered = t.answered; row.correct = t.correct; row.finished = !!(TL && TL.ph === 'done') || room.status === 'finished' || !!subOf(m, qs().length - 1); }
      var ver = dirty; pushing = true;
      function bad() { pushing = false; pushFail++; retryAt = Date.now() + (pushFail <= 3 ? 1000 : POLL); tick(); }
      sb.from('players').update(row).eq('id', m.id).select().maybeSingle().then(function (r) {
        if (dead) { pushing = false; return; }
        if (!r || r.error || !r.data) { bad(); return; }
        pushing = false; if (dirty === ver) dirty = 0;
        merge(r.data);
        if (unsentList().length) { bad(); return; } /* a szerver nem vette fel (pl. közben más is írt) – újra */
        pushFail = 0; tick();
      }, bad);
    }
    /* egy beküldés a szervernek: { q, k } – ✍️ szöveges körnél a beírt szöveg is (v; a szobak-11.sql óta megmarad) */
    function sendEl(a) { var o = { q: a.q, k: a.k }; if (typeof a.v === 'string' && a.v) o.v = a.v; return o; }
    /* jelenlét-jelölő a saját sorba: -1 = visszatértem, -2 = kiléptem (a többieknek nem kell rám várniuk) */
    function marker(q) {
      var m = me(); if (!m || !Array.isArray(m.answers) || m.answers.length > 240) return; /* players.answers ≤ 250 (szobak-8.sql; régebben 60 – ott a szerver elutasítja, nem baj) */
      var body = m.answers.slice();
      unsentList().forEach(function (a) { body.push(sendEl(a)); });
      body.push({ q: q, k: 0 });
      sb.from('players').update({ answers: body }).eq('id', m.id).select().maybeSingle().then(function (r) { if (!dead && r && !r.error && r.data) { merge(r.data); tick(); } }, function () {});
    }
    /* 👑 a gazda nincs itt: kilépett (a lobbiból is), megszakadt a kapcsolata, vagy a meccs vége után sem zárta le a szobát.
     * (Ha csak nem válaszol, de lépteti a kérdéseket – kvízmester –, az nem számít távollétnek.) */
    function hostRow() { return room.host_id ? players.filter(function (p) { return p.user_id === room.host_id; })[0] || null : null; }
    function hostAway() {
      if (isHost() || peek || !v3() || isLm()) return false; /* a lobbimester nem játékos – a jelenlétét nem látjuk */
      var h = hostRow();
      if (room.status === 'lobby') return !h || (active(h) && !present(h, now()));
      if (room.status !== 'running' || !TL) return false;
      if (TL.ph === 'done') return now() - TL.endAt > 20000;
      return !h || !active(h) || !present(h, now()) || !!TL.hg;
    }
    function hostNoteHtml() {
      return hostAway() ? '<p class="szb-hostaway" role="status">' + S.t('👑 A gazda nem válaszol (kilépett, vagy megszakadt a kapcsolata). A meccs így is végigmegy, de visszavágót vagy a bajnokság következő meccsét csak ő indíthat – ha nem tér vissza, nyissatok új szobát.') + '</p>' : '';
    }
    /* a saját beküldés állapota a felülethez: s = a szerveren, p = küldés alatt, f = hiba (újrapróbálás), l = véglegesítve, az ablak végén megy */
    function sendSt(q) { if (q == null) return ''; if (subOf(mine, q)) return srvHas(q) ? 's' : pushFail ? 'f' : 'p'; return selLock ? 'l' : ''; }

    /* ▶ visszatérés: amíg a szoba a lobbiban vár vagy fut, és tagja / gazdája vagyunk, ez a „folytatható” szoba
     * (a többi oldalon a lebegő „▶ Vissza” gomb, a hubon a „Folytatás” kártya mutatja); a végén törlődik */
    var actK = '';
    function syncActive(v) {
      var done = room.status === 'finished' || (TL && TL.ph === 'done') || v.v === 'results' || v.v === 'lmFinal' || v.v === 'expired';
      var on = !done && !room._peek && (!!mine || isHost()) && (room.status === 'lobby' || room.status === 'running');
      var k = on ? 'on' : done ? 'done' : '';
      if (k === actK) return;
      actK = k;
      if (on) setActive(code, lmHost() ? 2 : isHost() ? 1 : 0); else if (done) clearActive(code);
    }
    /* --- a fő ciklus --- */
    function tick() {
      if (dead || !room) return;
      if (!document.body.contains(box)) { destroy(); return; }
      /* biztonsági frissítés, ha egy Realtime-esemény elveszne: játék közben 5 mp-enként, ha már beküldtem és a többiekre
       * várok, 2,5 mp-enként (különben egy elveszett beküldés miatt a kör csak a határidőkor zárulna, és az eredményjelzés
       * „átugrana”); a lobbiban 15 mp-enként. Realtime nélkül 3 mp-enként. */
      var gap = !rtOk ? POLL : room.status !== 'running' ? 15000 : TL && TL.ph === 'q' && me() && subOf(mine, TL.q) ? 2500 : 5000;
      if (Date.now() - lastPoll >= gap) poll();
      if (room.status !== 'finished' && clockOld(60000)) syncClock();
      /* 👑 / 🎓 kézi léptetés: a „Tovább” gombra várunk – a szoba sora gyakrabban (a gomb után 1,5 mp múlva indul a kérdés) */
      if (room.status === 'running' && TL && TL.ph === 'r' && TL.ns == null && !isHost() && Date.now() - roomPollAt >= (isLm() ? 2000 : 1000)) pollRoom();
      /* a szerver verziója (szobak-9.sql) – ha az induláskor nem sikerült lekérdezni */
      if (srvV < 0 && Date.now() - srvAt > 10000) { srvAt = Date.now(); srvVer().then(function () { if (!dead) tick(); }); }
      if (gm() !== lastGame) { lastGame = gm(); myAns = S.store.get(aKey(), []); sel = null; selQ = -1; selLock = false; logged = false; finishing = false; dirty = 0; pushFail = 0; localCfg = null; lastSet = ''; cupSaving = false; cupFail = false; rejoinAt = 0; fbQ = {}; latG = ''; }
      /* visszavágó után a saját sor nullázása – lezárt szobában nem (ott csak nézők vagyunk, és a végeredmény ne változzon) */
      if (v3() && mine && !peek && pgm(mine) < gm() && room.status !== 'finished' && !resetting) resetMine();
      if (room.next_code && room.next_code !== nextSeen && !followed && (mine || isHost())) { follow(); return; }
      var v = view();
      syncActive(v);
      if (TL && TL.nk) needKeys();
      /* félrekattintás-védelem: a kijelölés 2 mp után magától beküldődik; ha a határidő közeleg, minden kész kijelölés beküldődik */
      if (v.v === 'play' && TL && TL.ph === 'q' && sel != null && selQ === TL.q && mine && !subOf(mine, TL.q)) {
        var xq = qs()[TL.q];
        if (xq && selReady(xq) && ((isWin(xq) && selAt && Date.now() - selAt >= WIN) || TL.dl - now() < 900)) { submit(true); return; }
      }
      /* ❤️ kiestem (nincs életem): a válaszom nem számít – ha minden még élő, jelen lévő játékos beküldött, egy „passz” beküldéssel
       * lezárom a kört, hogy ne a határidőig tartson (a szerver idővonala is így zárja: mindenki, akire vár, beküldött) */
      if (v.v === 'play' && TL && TL.ph === 'q' && TL.lives && me() && TL.lives[mine.id] <= 0 && !subOf(mine, TL.q) &&
          !TL.elig.some(function (p) { return p !== mine && !(TL.lives[p.id] <= 0) && !TL.valid[p.id]; })) {
        myAns = myAns.concat([{ q: TL.q, k: 9, t: now() }]); S.store.set(aKey(), myAns); retryAt = 0;
      }
      /* 🤥 kitaláltam az igazit: a szavazókörben nem szavazok – azonnal „passz” (k: 9), hogy a kör ne várjon rám */
      if (v.v === 'play' && TL && TL.ph === 'q' && TL.bo && me() && TL.bo.hit[mine.id] && qy(qs()[TL.q]) === 'bv' && !subOf(mine, TL.q)) {
        myAns = myAns.concat([{ q: TL.q, k: 9, t: now() }]); S.store.set(aKey(), myAns); retryAt = 0;
      }
      /* korábban kiléptem ({q:-2}), és most visszajöttem a futó meccsbe */
      /* (a lobbiból is: aki a lobbiból kilépett, arra az első kérdések nem várnak – amint visszajön, újra számítunk rá) */
      if ((v.v === 'play' || v.v === 'count' || v.v === 'lobby') && me() && !document.hidden && Date.now() - rejoinAt > 5000 && pd(mine).ev.length && !present(mine, now())) { rejoinAt = Date.now(); marker(-1); }
      if (v.v === 'join' && !autoTried) autoJoin();
      /* a saját sor összesítője – csak a régi (szobak-3.sql előtti) sémában, a régi kliensek kedvéért */
      if (!v3() && mine && TL && TL.tot && TL.tot[mine.id] && !legacy()) {
        var t = TL.tot[mine.id], fin = v.v === 'results';
        if ((t.score !== mine.score || t.correct !== mine.correct || t.answered !== mine.answered || (fin && !mine.finished)) && !dirty && !pushing) dirty = 1;
      }
      push();
      if (isHost() && room.status === 'running' && !finishing && TL && TL.ph === 'done') {
        finishing = true;
        sb.from('rooms').update({ status: 'finished' }).eq('code', code).eq('status', 'running').then(function (r) { if (r.error) finishing = false; }, function () { finishing = false; });
      }
      /* 🏁 a gazda nincs itt, hogy lezárja a véget ért szobát (szobak-9.sql: mitudi_room_finish) – bármelyik játékos megteheti:
       * a gazda 20 mp-ig nem zárta le (a lobbimester-szobában 2 percig – addig a kivetítő mutatja az utolsó eredményt) */
      if (srvV >= 9 && !isHost() && me() && room.status === 'running' && TL && TL.ph === 'done' && Date.now() - finAt > 10000 && (isLm() ? now() - TL.endAt > 120000 : hostAway())) {
        finAt = Date.now();
        sb.rpc('mitudi_room_finish', { p_code: code }).then(function (r) { if (!dead && r && !r.error && r.data) { lastPoll = 0; poll(); } }, function () {});
      }
      /* 🏆 bajnokság: a gazda beírja a meccs eredményét a rooms.settings.cs-be (a többiek addig helyben számolják ugyanazt);
       * előtte friss játékoslistát kér, hogy egy késve érkezett beküldés se maradjon ki */
      if (isHost() && v.v === 'results' && !cupSaving && !cupFail && cupPending()) {
        cupSaving = true;
        var g0 = gm(), retry = function () { setTimeout(function () { cupSaving = false; }, POLL); };
        fetchPlayers().then(function (fp) {
          if (dead || gm() !== g0) { cupSaving = false; return; }
          if (fp && !fp.error && fp.data) { setPlayers(fp.data); view(); }
          if (!cupPending()) { cupSaving = false; return; }
          return sb.from('rooms').update({ settings: cupSet(cupNow()) }).eq('code', code).eq('game', g0).select().maybeSingle().then(function (r) {
            if (r && r.error && (r.error.code === '23514' || /check constraint|rooms_settings_chk/i.test(r.error.message || ''))) { cupFail = true; cupSaving = false; lastKey = ''; tick(); return; }
            if (!r || r.error || !r.data) { retry(); return; }
            if (!dead) { room = r.data; tick(); }
          });
        }).catch(retry);
      }
      skipped(v);
      var key = v.v + ':' + (v.qi == null ? '' : v.qi) + ':' + (v.ph || '') + ':' + (TL && TL.ph === 'r' && TL.ns != null ? 'n' : '') + ':' + sendSt(v.qi) + ':' + room.status + ':' + (room.next_code || '') + ':' + gm() + ':' + cupKey() + ':' + (hostAway() ? 'h' : '') + (cupFail ? 'x' : '') + ':' + keysVer;
      if (key !== lastKey) { lastKey = key; lastBoard = ''; paint(v); }
      paintBoard(v); paintTimer(v);
      if (v.v === 'lobby') paintSet();
      if (v.v === 'lmPlay') paintLmLive(v);
    }
    /* --- 🏆 bajnokság --- */
    /* 🔔 Sose maradjon el a visszajelzés: ha a nézet átugrott egy kör eredményjelzésén (háttérbe tett lap, akadozó net,
     * késve érkezett adat), egy felugró üzenet mondja meg, eltaláltad-e; a következő kérdés tetején is ott az „előző kérdés” sor.
     * fbQ[q]: 1 = a kérdést játék közben láttuk, 2 = az eredményjelzését is, 3 = a felugró üzenet már ment */
    var fbQ = {}, latG = '';
    function resTxt(q) {
      var x = qs()[q], r = TL && TL.my && TL.my[q]; if (!x || !r || !hasKey(x)) return null;
      if (!r.v && r.e === false && !subOf(mine, q)) return null; /* menet közben léptem be: ezt a kérdést nem is láttam */
      var y = qy(x), sc = r.s, p = sc ? sc.p : 0;
      /* 🎉 külön játékmódok */
      if (y === 'bet') return null;
      /* ✍️ 🤥 / 💯 */
      if (y === 'bw') return sc && sc.g.hit ? { ok: 1, t: S.t('🎯 Kitaláltad az igazit! +{p}', { p: fmtPts(p) }) } : null;
      if (y === 'bv') {
        if (!blofReal(q)) return null;
        if (!sc) return { ok: 0, t: S.t('⏰ Nem szavaztál.') + ' ' + S.t('Az igazi: {v}', { v: blofReal(q) }) };
        if (sc.g.hit) return null;
        return { ok: sc.g.ok ? 1 : p ? 2 : 0, t: (sc.g.ok ? S.t('✅ Megtaláltad az igazit!') : S.t('🙈 Az igazi: {v}', { v: blofReal(q) })) + (sc.fool ? ' ' + S.t('🤥 {n}× dőltek be a kamudnak.', { n: sc.fool }) : '') + ' +' + fmtPts(p) };
      }
      if (y === 'sz') {
        if (!r.v || !sc) return { ok: 0, t: S.t('⏰ Nem válaszoltál.') };
        return { ok: sc.g.ok ? 1 : p ? 2 : 0, t: (sc.g.ok ? S.t('💯 {n}. hely a listán!', { n: sc.g.r + 1 }) : S.t('❓ Nem volt a listán.')) + ' +' + fmtPts(p) };
      }
      if (y === 'vote' || y === 'scale') {
        if (!r.v || !sc) return { ok: 0, t: S.t('⏰ Nem válaszoltál.') };
        return { ok: sc.g.ok ? 1 : p ? 2 : 0, t: (y === 'vote' ? (sc.g.ok ? S.t('🤝 Egyetértettél a többséggel!') : S.t('🗳️ A többség másképp szavazott.')) : S.t('🎚️ A társaság átlaga: {a}', { a: f1(sc.g.avg) })) + ' +' + fmtPts(p) };
      }
      if (x.gm === 'licit' && sc && !sc.g.ok && sc.p < 0) return { ok: 0, t: (r.v ? '' : S.t('⏰ Nem válaszoltál. ')) + S.t('❌ A helyes: {l}) {o}', { l: L(x, x.a), o: plainTxt(x.o[x.a]) }) + ' ' + sgn(p) };
      if ((y === 'num' || y === 'map') && r.v && sc) { var ni = nearInfo(x, sc, r.all); return { ok: ni.c === 'ok' ? 1 : ni.c === 'part' ? 2 : 0, t: ni.t + (p ? ' +' + fmtPts(p) : '') + (y === 'num' ? ' · ' + S.t('A helyes: {v}', { v: numTxt(x, x.a) }) : '') }; }
      if (sc && sc.g.ok) return { ok: 1, t: S.t('✅ Eltaláltad! +{p}', { p: fmtPts(p) }) };
      var pre = r.v ? '' : (subOf(mine, q) ? S.t('⏰ Későn érkezett. ') : S.t('⏰ Nem válaszoltál. '));
      if (y === 'mc') return { ok: 0, t: pre + (x.g ? S.t('❌ A helyes: {l} pötty', { l: L(x, x.a) }) : S.t('❌ A helyes: {l}) {o}', { l: L(x, x.a), o: plainTxt(x.o[x.a]) })) };
      if (y === 'tf') return { ok: 0, t: pre + (x.a ? S.t('❌ Az állítás HAMIS volt.') : S.t('❌ Az állítás IGAZ volt.')) + (x.a && x.real ? ' ' + S.t('A helyes válasz: {v}', { v: plainTxt(x.real) }) : '') };
      if (y === 'num') return { ok: 0, t: pre + '❌ ' + S.t('A helyes: {v}', { v: numTxt(x, x.a) }) };
      if (y === 'map') return { ok: 0, t: pre + '❌' };
      return { ok: p ? 2 : 0, t: pre + (p ? S.t('🟡 Részben jó: +{p}', { p: fmtPts(p) }) : S.t('❌ Most nem sikerült.')) };
    }
    function plainTxt(s) { var d = document.createElement('div'); d.innerHTML = S.inline(String(s == null ? '' : s)); return d.textContent; }
    /* több kimaradt eredményjelzés egyetlen üzenetben, kérdésenként egy sorban */
    function toast(list) {
      if (!list.length) return;
      var old = document.querySelector('.szb-toast'); if (old && old.parentNode) old.parentNode.removeChild(old);
      var el = document.createElement('div'), oks = list.map(function (x) { return x.r.ok; });
      el.className = 'szb-toast ' + (oks.every(function (o) { return o === 1; }) ? 'ok' : oks.every(function (o) { return o === 0; }) ? 'bad' : 'mid'); el.setAttribute('role', 'status');
      list.forEach(function (x) { var d = document.createElement('div'); d.textContent = S.t('{n}. kérdés: ', { n: x.q + 1 }) + x.r.t; el.appendChild(d); });
      document.body.appendChild(el);
      setTimeout(function () { el.classList.add('out'); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400); }, 6000 + 2000 * (list.length - 1));
    }
    function skipped(v) {
      if (!me() || !TL || !TL.my || (v.v !== 'play' && v.v !== 'results')) return;
      var upto = v.v === 'play' ? v.qi : TL.n, list = [];
      for (var q = Math.max(0, upto - 5); q < upto; q++) if (fbQ[q] === 1) { var r = resTxt(q); if (r) { fbQ[q] = 3; list.push({ q: q, r: r }); } }
      toast(list);
      if (v.v === 'play') { if (v.ph === 'q' && !fbQ[v.qi]) fbQ[v.qi] = 1; }
      /* 👀 a meccs végén minden kérdés „látott” ezen az eszközön */
      if (v.v === 'results' && latG !== gm() + '|' + room.started_at) { latG = gm() + '|' + room.started_at; seen(qs().map(qText)); }
    }
    function prevLine(q) {
      if (q <= 0 || !me()) return '';
      var r = resTxt(q - 1); if (!r) return '';
      return '<p class="szb-prev ' + (r.ok === 1 ? 'ok' : r.ok === 2 ? 'mid' : 'bad') + '"><span class="muted">' + S.t('Előző kérdés:') + '</span> ' + esc(r.t) + '</p>';
    }
    function cupCs() { var st = room.settings; return v3() && st && isCs(st.cs) ? st.cs : null; }
    function cupLive() { var cs = cupCs(); return cs && cs.m.length > 0 && cs.m.length < cs.n ? cs : null; } /* félbe: a lobbiban folytatódik */
    function cupMatch() { var cs = cupCs(); return cs && cs.on === gm() ? cs : null; }                        /* ez a játszma a bajnoksághoz tartozik */
    function cupDone(cs) { return cs.m.some(function (x) { return x.g === gm(); }); }
    function cupPending() { var cs = cupMatch(); return cs && !legacy() && TL && (TL.ph === 'done' || room.status === 'finished') && !cupDone(cs) ? cs : null; }
    function cupNow() { var cs = cupPending(); return cs ? cupAdd(cs, gm(), sorted().map(function (p) { return { id: p.id, nick: p.nick, score: scoreOf(p).score }; })) : cupMatch(); }
    function cupSet(cs) { return fitSet(Object.assign({}, room.settings || {}, { cs: cs })); } /* (a fitSet az st / ce nélkül mér – a visszavágó úgyis törli őket) */
    function cupKey() { var cs = cupCs(); return room.status === 'lobby' ? (cs ? cs.n + '/' + cs.m.length : '') : (cupMatch() ? 'c' : ''); }
    function cupIdx() { var cs = cupMatch(); return cs ? cs.m.filter(function (x) { return x.g < gm(); }).length + 1 : 0; }
    var MED = ['🥇', '🥈', '🥉'];
    /* a bajnoki tábla kulcsa a teljes players.id (régi bajnokságban az első 8 jele) */
    function myCup(id) { return !!mine && (id === String(mine.id) || id === String(mine.id).slice(0, 8)); }
    function cupGrid(cs, tb) {
      var cols = []; for (var i = 0; i < cs.n; i++) cols.push(i);
      return '<div class="szc-scroll"><table class="szc-tab"><thead><tr><th>#</th><th class="szc-nm">' + S.t('Játékos') + '</th>' + cols.map(function (i) {
          var m = cs.m[i]; return '<th' + (m ? ' title="' + S.esc(S.t('Győztes: ') + m.w.join(', ')) + '"' : '') + '>' + S.t('{n}. meccs', { n: i + 1 }) + '</th>';
        }).join('') + '<th title="' + S.esc(S.t('Meccsgyőzelmek')) + '">🏆</th><th>' + S.t('Összesen') + '</th></tr></thead><tbody>' + tb.map(function (x) {
          return '<tr class="' + (myCup(x.id) ? 'me' : '') + '"><td class="szc-rk">' + (x.rank <= 3 ? MED[x.rank - 1] : x.rank + '.') + '</td><td class="szc-nm">' + esc(x.nick) + '</td>' + cols.map(function (i) {
            var r = x.r[i];
            if (i >= cs.m.length) return '<td class="szc-na">·</td>';
            if (!r) return '<td class="szc-na" title="' + S.esc(S.t('nem játszott')) + '">–</td>';
            return '<td class="szc-c' + (r[0] <= 3 ? ' szc-r' + r[0] : '') + '" title="' + S.esc(S.t('{n}. hely', { n: r[0] }) + ' · ' + fmtPts(r[1]) + ' ' + S.t('meccspont')) + '"><b>' + fmtPts(cupPts(r[0])) + '</b><small>' + (r[0] <= 3 ? MED[r[0] - 1] : r[0] + '.') + ' ' + fmtPts(r[1]) + '</small></td>';
          }).join('') + '<td class="szc-w">' + x.wins + '</td><td class="szc-tot">' + fmtPts(x.tot) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    function cupBox(cs, extra) {
      return '<section class="szc-box"><h2>' + S.t('🏆 Bajnokság állása') + ' <small class="muted">' + S.t('{k} / {n} meccs után', { k: cs.m.length, n: cs.n }) + '</small></h2>' + cupGrid(cs, cupTable(cs)) +
        '<p class="muted szc-note">' + S.t('Bajnoki pont a helyezésért meccsenként: 1. hely 1000, 2. hely 800, 3. hely 650, 4. hely 500, 5. hely 400 … – minden résztvevő legalább 100. Holtversenyben a több meccsgyőzelem, majd a több meccspont dönt.') + '</p>' + (extra || '') + '</section>';
    }
    function ceremony(cs) {
      var tb = cupTable(cs), my = tb.filter(function (x) { return myCup(x.id); })[0], champs = tb.filter(function (x) { return x.rank === 1; });
      var pod = tb.slice(0, 3).map(function (x, i) {
        return '<div class="szc-step szc-p' + (i + 1) + (my === x ? ' me' : '') + '"><div class="szc-who"><span class="szc-medal">' + MED[Math.min(2, x.rank - 1)] + '</span><b>' + esc(x.nick) + '</b><span class="szc-pts">' + fmtPts(x.tot) + '</span><small>' + S.t('bajnoki pont') + '</small><small class="muted">' + S.t('🏆 {n} meccsgyőzelem', { n: x.wins }) + '</small></div><div class="szc-block">' + x.rank + '.</div></div>';
      }).join('');
      return '<div class="card pad szc-cer"><div class="szc-hero"><div class="szc-trophy" aria-hidden="true">🏆</div><h2>' + S.t('Díjátadó') + '</h2>' +
        '<p class="muted">' + esc(cupName(cs.n)) + ' · ' + S.t('{n} játékos', { n: tb.length }) + '</p>' +
        (champs.length ? '<p class="szc-champ">' + S.t('👑 A bajnok:') + ' <b>' + champs.map(function (x) { return esc(x.nick); }).join(', ') + '</b></p>' : '') + '</div>' +
        '<div class="szc-podium">' + pod + '</div>' +
        (my ? '<p class="szc-mine">' + (my.rank === 1 ? S.t('🏆 Te nyerted a bajnokságot!') : S.t('A helyezésed a bajnokságban: {n}.', { n: my.rank })) + ' <b>' + fmtPts(my.tot) + ' ' + S.t('bajnoki pont') + '</b> · ' + S.t('{n} meccsgyőzelem', { n: my.wins }) + '</p>' : '') +
        '<h3>' + S.t('📊 Összesítő táblázat') + '</h3>' + cupGrid(cs, tb) +
        '<p class="muted szc-note">' + S.t('Bajnoki pont a helyezésért meccsenként: 1. hely 1000, 2. hely 800, 3. hely 650, 4. hely 500, 5. hely 400 … – minden résztvevő legalább 100. Holtversenyben a több meccsgyőzelem, majd a több meccspont dönt.') + '</p></div>';
    }
    /* 🔁 visszavágó után: a saját sor nullázása (a többiek a saját sorukat ugyanígy). A {q:-1} jelölő idejét a szerver
     * adja: ettől kezdve veszünk részt a játszmában (a szobak-4.sql után a players.game_at is ezt mondja). Csak a game és
     * az answers mező megy (a szobak-5.sql után az összesítők nem írhatók; a szobak-4.sql triggere úgyis nullázza őket). */
    function resetMine() {
      resetting = true;
      sb.from('players').update({ game: gm(), answers: [{ q: -1, k: 0 }] }).eq('id', mine.id).select().maybeSingle().then(function (r) {
        if (r.error || !r.data) { setTimeout(function () { resetting = false; }, POLL); return; }
        resetting = false; merge(r.data); lastKey = ''; tick();
      }, function () { setTimeout(function () { resetting = false; }, POLL); });
    }
    /* régi séma: a visszavágó / módosított beállítás új szobakódot kap (rooms.next_code) – a játékosok automatikusan átkerülnek */
    function follow() {
      followed = true;
      if (mine) S.store.set('szoba.follow', { to: room.next_code, nick: mine.nick, t: Date.now() });
      location.hash = '#/szoba/' + room.next_code;
    }
    function autoJoin() {
      autoTried = true;
      var f = S.store.get('szoba.follow', null);
      if (!f || f.to !== code || Date.now() - f.t > 30 * 60000) return;
      S.store.set('szoba.follow', null);
      var nk = cleanNick(f.nick || S.store.get('szoba.nick', '')); if (!nk) return;
      for (var i = 2; nickTaken(nk) && i < 100; i++) nk = cleanNick(f.nick || S.store.get('szoba.nick', '')).slice(0, 17) + ' ' + i; /* foglalt: „Anna 2” */
      joinRoom(code, nk, v3() ? gm() : null).then(function (row) {
        if (dead) return;
        remember(code, topicLabel(room), false); merge(row); lastKey = ''; afterJoin();
      }, function () { /* marad a kézi belépés */ });
    }
    /* foglalt-e a becenév a szobában (kis- és nagybetű, szóközök nélkül) – a játékoslistából, nem tagként a kukucskáló
     * becenévlistájából (szobak-9.sql); ha egyiket sem látjuk, nem tudjuk ellenőrizni */
    function nickTaken(n) {
      var k = String(n).trim().toLowerCase();
      return players.filter(function (p) { return p.user_id !== uid; }).map(function (p) { return p.nick; }).concat(room._nicks || [])
        .some(function (x) { return String(x || '').trim().toLowerCase() === k; });
    }
    /* belépés után tagként a teljes szoba (kérdéssor, játékosok) olvasható – kukucskáló módból azonnal újratöltjük */
    var joinN = 0; /* belépések száma: a belépés ELŐTT indult (még kukucskáló) lekérdezés válasza már nem írhatja felül az állapotot */
    function afterJoin() { joinN++; if (room && room._peek) { polling = false; lastPoll = 0; poll(); } tick(); }
    function paintLive() {
      var el = box.querySelector('.szb-live'); if (!el) return;
      var off = navigator.onLine === false;
      el.textContent = off ? S.t('🔴 Nincs internetkapcsolat – a válaszod elmegy, amint visszajön') : rtOk ? S.t('🟢 Élő kapcsolat') : S.t('🟠 Lekérdezéses mód (3 mp-enként)');
      el.className = 'szb-live' + (rtOk && !off ? '' : ' off');
    }
    /* a szoba beállításai: a szobak-3.sql után a rooms.settings; régi szobánál a kérdéssorból visszafejtve */
    function cfgOf() {
      if (room.settings && typeof room.settings === 'object' && room.settings.k != null) return normCfg(room.settings);
      var Q = qs(), mix = isMixQ(Q);
      return normCfg({ d: mix, k: topicKey(room), n: Q.length, s: room.seconds, x: room.after_first, ty: mix ? typesIn(Q) : null });
    }
    function headLine() {
      if (isLm()) { var lc = room.status === 'lobby' ? lobbyCfg() : lmc(); return modeName(lc) + ' · ' + srcLabel(lc) + ' · ' + (room.status === 'lobby' ? lc.n : qs().length) + S.t(' kérdés · ') + setTxt(lc.s, lc.x) + ' · ' + (lc.man ? S.t('kézi léptetés') : S.t('automatikus léptetés')); }
      if (room.status === 'lobby') { var c = lobbyCfg(), nn = shownN({ lm: 0, n: isHost() && (!S.need || S.lazyReady) ? capN(c) : c.n }); return (c.cup && v3() ? cupName(c.cup) + ' · ' : '') + (c.d ? '🔥 ' + DH + ' · ' : c.gm ? gmName(c.gm) + ' · ' : '') + (isParty(c.gm) ? '' : labelFor(c.k, c) + genTxt(c.d && (!c.ty || !c.ty.length || c.ty.some(function (t) { return GEN_Y[t]; }))) + ' · ') + nn + (c.d || isParty(c.gm) ? S.t(' kör · ') : S.t(' kérdés · ')) + cfgTime(c, longer(c)) + ' · ' + paceTxt2(c); }
      return topicLabel(room) + genTxt(isMixQ(qs()) && qs().some(function (x) { return x && (GEN_Y[x.y] || x.mapq); })) + ' · ' + nReal() + (isMixQ(qs()) || isParty(gmOf()) ? S.t(' kör · ') : S.t(' kérdés · ')) + ((gmOf() && gmTimeTxt(gmOf(), room.seconds, room.after_first)) || setTxt(room.seconds, room.after_first, (isMixQ(qs()) || !!gmOf()) && qs().some(function (x) { return x.sec > room.seconds; })));
    }
    function head(sub) {
      return codeBar() + '<div class="szb-head"><div><h1>' + esc(room.title || S.t('Párbajszoba')) + '</h1><p class="muted"><span id="szb-hline">' + esc(headLine()) + '</span>' + (sub ? ' · ' + sub : '') + (cupIdx() ? ' · ' + S.t('🏆 {k}. meccs / {n}', { k: cupIdx(), n: cupMatch().n }) : room.status === 'lobby' && cupLive() ? ' · ' + S.t('🏆 {k}. meccs / {n}', { k: cupLive().m.length + 1, n: cupLive().n }) : gm() ? ' · ' + S.t('{n}. játszma', { n: gm() + 1 }) : '') + '</p></div>' +
        '<div class="szb-headr">' + (isHost() ? '' : cpBtn('chip', 'code', 'szb-mono szb-chip szb-chipb', S.t('Szobakód: {c} – másolás', { c: code }), esc(code) + ' <span aria-hidden="true">📋</span>', S.t('Kód másolása'))) +
        '<span class="szb-live"></span>' + (lmHost() ? '<button type="button" class="btn sm lm-fsbtn" id="lm-fs">' + fsLabel() + '</button>' : '') + (mine || lmHost() ? '<button type="button" class="btn sm szb-leave" id="szb-leave">' + S.t('✕ Szoba elhagyása') + '</button>' : '') + '</div></div>';
    }
    /* 🔑 a gazdánál / lobbimesternél a szobakód minden nézetben ragadós sávban, jobbra fent: nagy kód + másolás (kód / link) –
     * ha nincs kivetítő, az egész osztály online játszik, a tanár csak bemásolja a kódot vagy a linket a csoportba */
    /* másológomb; ha a nézet a „✓ Másolva” visszajelzés alatt újrarajzolódik (pl. jön a következő kérdés), az új gomb is
     * „✓ Másolva”-t mutat a hátralévő ideig. id: a gomb azonosítója, k: 'code' / 'link' */
    var cpAt = {};
    function cpBtn(id, k, cls, aria, html, title) {
      var left = 1800 - (Date.now() - (cpAt[id] || 0)), on = left > 0;
      if (on) setTimeout(function () {
        var e = box.querySelector('[data-szid="' + id + '"].szb-copied'), l = e && e.getAttribute('data-lbl');
        if (l) { e.innerHTML = l; e.removeAttribute('data-lbl'); e.classList.remove('szb-copied'); }
      }, left + 20);
      return '<button type="button" class="' + cls + (on ? ' szb-copied' : '') + '" data-szcp="' + k + '" data-szid="' + id + '" aria-label="' + S.esc(aria) + '"' + (title ? ' title="' + S.esc(title) + '"' : '') +
        (on ? ' data-lbl="' + S.esc(html) + '">' + esc(S.t('✓ Másolva')) : '>' + html) + '</button>';
    }
    function codeBar() {
      if (!isHost()) return '';
      function b(k, long, short) { return cpBtn(k, k, 'btn sm szb-cbtn', long, '<span class="szb-cbL">' + esc(long) + '</span><span class="szb-cbS" aria-hidden="true">' + esc(short) + '</span>'); }
      return '<div class="szb-cbar" role="region" aria-label="' + S.esc(S.t('Szobakód')) + '"><span class="szb-cbar-l">' + S.t('🔑 Szobakód') + '</span><b class="szb-mono szb-cbar-c">' + esc(code) + '</b>' +
        '<span class="szb-cbar-b">' + b('code', S.t('📋 Kód másolása'), S.t('📋 Kód')) + b('link', S.t('🔗 Link másolása'), S.t('🔗 Link')) + '</span></div>';
    }
    /* a ragadós sáv a (változó magasságú, szintén ragadós) felső menüsor alá kerül; teljes képernyőn a lap tetejére */
    function pinTop() {
      var t = document.querySelector('.topbar'), h = 0;
      if (fsEl() !== box && t) { var cs = getComputedStyle(t); if (cs.position === 'sticky' || cs.position === 'fixed') h = Math.ceil(t.getBoundingClientRect().height); }
      box.style.setProperty('--szb-cbtop', h + 'px');
    }
    /* 🙂 saját ikon a játékoslistában (supabase/szobak-10.sql: players.emo). Alapból a gazdánál 👑, a többieknél 🙂;
     * csak a listában szereplő emojit mutatjuk, minden mást az alapértelmezésre cserélünk. */
    function emoDef(p) { return p && (p.user_id ? p.user_id === room.host_id : p.h) && !isLm() ? '👑' : '🙂'; }
    function emoOf(p) { return p && p.emo && EMOS.indexOf(p.emo) >= 0 && (p.emo !== '👑' || emoDef(p) === '👑') ? p.emo : emoDef(p); }
    function emoNick(p) { return emoOf(p) + ' ' + esc(p.nick) + (p.user_id === room.host_id && !isLm() && emoOf(p) !== '👑' ? ' <small class="muted">' + S.t('(gazda)') + '</small>' : ''); }
    function emoOk() { return srvV >= 10 && !!mine; }
    function emoPick() {
      var el = box.querySelector('#szb-emop'); if (!el || !mine) return;
      var cur = emoOf(mine), d = emoDef(mine), list = [d].concat(EMOS.filter(function (e) { return e !== d && e !== '👑'; }));
      el.innerHTML = '<p class="muted">' + S.t('Válassz ikont – a többiek is ezt látják a neved mellett:') + '</p><div class="szb-emog" role="group" aria-label="' + S.esc(S.t('Ikon választása')) + '">' +
        list.map(function (e) { return '<button type="button" class="szb-emoo' + (e === cur ? ' on' : '') + '" data-e="' + e + '" aria-pressed="' + (e === cur) + '">' + e + '</button>'; }).join('') + '</div><p class="szb-msg" id="szb-emom" role="alert"></p>';
    }
    function setEmo(e, quiet) {
      if (!emoOk()) return;
      var v = e === emoDef(mine) ? null : e, old = mine.emo;
      mine.emo = v; paintLive();
      sb.from('players').update({ emo: v }).eq('id', mine.id).select().maybeSingle().then(function (r) {
        if (r.error) throw r.error;
        if (r.data) merge(r.data);
        if (!isHost()) S.store.set('szoba.emo', v || '');
        if (!dead) tick();
      }).catch(function (err) {
        mine.emo = old; paintLive();
        var m = box.querySelector('#szb-emom'); if (m && !quiet) m.textContent = errText(err);
      });
    }
    var emoAuto = false;
    function sorted() {
      return act().sort(function (a, b) { var x = scoreOf(a), y = scoreOf(b); return y.score - x.score || y.correct - x.correct || Date.parse(a.joined_at) - Date.parse(b.joined_at); });
    }
    /* 🎉 segédek a külön játékmódokhoz */
    function heartsHtml(n) { if (n <= 0) return '💀'; var h = ''; for (var i = 0; i < LIVES; i++) h += i < n ? '❤️' : '🖤'; return h; }
    function sgn(p) { return p < 0 ? '−' + fmtPts(-p) : '+' + fmtPts(p); }
    function stakeVal(k, cur) { return k === 3 ? Math.max(500, cur) : BETS[k] || BETS[0]; }
    function myTot() { return TL && TL.tot && mine && TL.tot[mine.id] ? TL.tot[mine.id].score : gmOf() === 'licit' ? LIC0 : 0; }
    /* 🗳️ a szavazható játékos (index → ikon + név; a ikon a players-sorból, ha még itt van) */
    function voteWho(x, k) {
      var id = Array.isArray(x.pid) ? x.pid[k] : null, p = id ? players.filter(function (pp) { return pp.id === id; })[0] : null;
      return (p ? emoOf(p) : '🙂') + ' ' + esc((x.o && x.o[k]) || '?');
    }
    function voteCount(x) {
      var c = (x.o || []).map(function () { return 0; }), mx = 0;
      Object.keys(TL.valid || {}).forEach(function (id) { var e = TL.sc && TL.sc[id], k = e ? e.g.v : -1; if (k >= 0 && k < c.length) { c[k]++; if (c[k] > mx) mx = c[k]; } });
      return { c: c, mx: mx };
    }
    /* ❤️ a kör elején már kiesett (a kör után: nincs élete, és nem most vesztette el az utolsót) */
    function deadBefore(p) { return !!(TL && TL.lives && TL.lives[p.id] <= 0 && !(TL.ph === 'r' && TL.lost && TL.lost[p.id])); }
    function paintBoard(v) {
      var el = box.querySelector('#szb-board'); if (!el) return;
      var n = room.status === 'lobby' ? 0 : nReal(), html, srt = room.status === 'lobby' ? null : sorted();
      if (peek && !players.length) html = '<li class="muted">' + S.t('👥 {n} játékos a szobában', { n: pcount }) + '</li>';
      else if (room.status === 'lobby') html = players.map(function (p) {
        /* ⏳ aki még nem tért vissza (visszavágó után), vagy kilépett a lobbiból – rá az első kérdések nem várnak */
        var on = active(p), here = on && (!v3() || present(p, now())), tt = !on ? S.t('Még nem tért vissza a lobbiba') : !here ? S.t('Kilépett a lobbiból') : '';
        return '<li class="szb-pl' + (p === mine ? ' me' : '') + (here ? '' : ' off') + '"' + (tt ? ' title="' + S.esc(tt) + '"' : '') + '>' + (p === mine && emoOk() ? '<button type="button" class="szb-emob" title="' + S.esc(S.t('Ikon választása')) + '" aria-label="' + S.esc(S.t('Ikon választása')) + '">' + emoOf(p) + '</button> ' + esc(p.nick) : here || p.user_id === room.host_id ? emoNick(p) : '⏳ ' + esc(p.nick)) + (tt && on ? ' <small class="muted">(' + esc(S.t('kilépett')) + ')</small>' : '') + '</li>';
      }).join('');
      else html = (isLm() ? srt.filter(function (p, i) { return i < 10 || p === mine; }) : srt).map(function (p) {
        var st = '';
        if (v && v.v === 'play' && TL && TL.ph) {
          var done = !!TL.valid[p.id], el2 = TL.elig.indexOf(p) >= 0;
          st = TL.ph === 'q' ? (done ? '<span class="szb-ps ok" title="' + S.esc(S.t('Beküldte a válaszát')) + '">' + S.t('✅ választott') + '</span>' : el2 || p === mine ? '<span class="szb-ps" title="' + S.esc(S.t('Még gondolkodik')) + '">' + S.t('⏳ gondolkodik') + '</span>' : '') : '';
        }
        var sc = scoreOf(p);
        var lv = TL && TL.lives ? TL.lives[p.id] : null; /* ❤️ Ki marad állva?: mindenki életei */
        return '<li class="' + (p === mine ? 'me' : '') + (lv != null && lv <= 0 ? ' szp-out' : '') + '"><span class="szb-rk">' + rankIn(srt, p) + '.</span><span class="szb-nm">' + emoOf(p) + ' ' + esc(p.nick) + st + '</span><span class="szb-pt">' + fmtPts(sc.score) + '</span>' +
          (lv != null ? '<small class="szp-hearts" title="' + S.esc(S.t('{n} élet', { n: Math.max(0, lv) })) + '">' + heartsHtml(lv) + '</small>' : '<small class="muted">' + sc.correct + '/' + n + '</small>') + '</li>';
      }).join('');
      if (!count()) html = '<li class="muted">' + S.t('Még senki sincs itt.') + '</li>';
      if (html !== lastBoard) { lastBoard = html; el.innerHTML = html; }
      var cnt = box.querySelector('#szb-cnt'); if (cnt) cnt.textContent = count();
      var sb2 = box.querySelector('#szb-start'); if (sb2 && !sb2.dataset.busy) sb2.disabled = players.length < 1;
      var few = box.querySelector('#szb-few'); if (few) few.hidden = players.length >= 3;
      var lw = box.querySelector('#lm-waitpl'); if (lw) lw.hidden = players.length > 0;
    }
    function paintTimer(v) {
      if (v.v === 'count' || v.v === 'lmCount') { var c = box.querySelector('#szb-cd'); if (c) c.textContent = Math.max(1, Math.ceil((t0() - now()) / 1000)); return; }
      if ((v.v !== 'play' && v.v !== 'lmPlay') || !TL) return;
      var l = box.querySelector('#szb-left'), f = box.querySelector('#szb-barfill'), hint = box.querySelector('#szb-hurry');
      if (TL.ph === 'q') {
        var left = Math.max(0, TL.dl - now()), short = TL.dl < TL.s + TL.T;
        /* ⚡ „valaki már válaszolt” – a számláló sorában (nem új sorban: telefonon ne ugorjon lejjebb a kérdés) */
        var hurry = short && !(mine && subOf(mine, TL.q));
        if (l) { var lt = (hurry && !hint ? S.t('⚡ Siess!') + ' ' : '') + '⏱ ' + Math.ceil(left / 1000) + ' mp'; if (l.textContent !== lt) l.textContent = lt; l.classList.toggle('hurry', short || left < 5000); }
        if (f) { f.style.width = Math.max(0, Math.min(100, left / TL.T * 100)) + '%'; f.classList.toggle('hurry', short); }
        if (hint) hint.hidden = !short || !!subOf(mine, TL.q);
        var idle = box.querySelector('#szb-idle');
        if (idle) {
          idle.hidden = !mine || TL.elig.indexOf(mine) >= 0 || !!subOf(mine, TL.q);
          /* két kihagyás miatt nem várunk rá – vagy csak most lépett be (vissza) a kérdés közben */
          var it = TL.miss && mine && TL.miss[mine.id] >= 2 ? S.t('💤 Két kérdést kihagytál, ezért nem várunk rád – de most is válaszolhatsz.') : S.t('👋 Menet közben léptél be – most is válaszolhatsz.');
          if (!idle.hidden && idle.textContent !== it) idle.textContent = it;
        }
      } else {
        var last = TL.q >= TL.n - 1, nx = TL.ns == null ? null : Math.max(0, TL.ns - now());
        if (l) {
          var capS = TL.cap != null ? Math.max(0, Math.ceil((TL.cap - now()) / 1000)) : null;
          l.textContent = nx == null ? (lmHost() ? '' : last ? S.t('🏁 Mindjárt jön az eredmény') : isLm() ? S.t('⏳ Várakozás a lobbimesterre') : capS != null ? S.t('👑 A gazda léptet · legkésőbb {n} mp', { n: capS }) : S.t('👑 A gazda léptet')) : last ? S.t('🏁 Mindjárt vége') : '⏭ ' + Math.ceil(nx / 1000) + ' mp';
          l.classList.remove('hurry');
        }
        if (f) f.style.width = '0%';
        /* 🎓 a lobbimester 3 perce nem indította a következőt – lehet, hogy bezárult a kivetítő */
        var lg = box.querySelector('#szb-lmlong'); if (lg) lg.hidden = !(TL.ns == null && TL.end != null && now() - TL.end > 180000);
      }
    }

    /* --- nézetek --- */
    /* 📱 a játék kezdetén és minden új kérdésnél a kérdés (és az időzítő) legyen látható: ha a lobbiban / az eredménynél
     * lejjebb görgetett, a kérdés feje a képernyő fölé kerülne (telefonon csak a lábléc látszana) */
    var PLAYV = { count: 1, play: 1, lmCount: 1, lmPlay: 1 };
    function paint(v) {
      var pv = paintedV, pq = paintedQ;
      paintedV = v.v; paintedQ = v.qi == null ? null : v.qi;
      paint0(v);
      if (PLAYV[v.v] && (!PLAYV[pv] || (v.qi != null && v.qi !== pq && v.ph === 'q'))) toTop();
    }
    function toTop() {
      var el = box.querySelector('.szb-main, .lm-stage, .szb-count') || box, cb = box.querySelector('.szb-cbar');
      if (!el.getBoundingClientRect) return;
      if (fsEl() === box) { if (el.scrollIntoView) el.scrollIntoView({ block: 'start' }); return; }
      var off = (parseFloat(box.style.getPropertyValue('--szb-cbtop')) || 0) + (cb ? cb.getBoundingClientRect().height : 0) + 8, top = el.getBoundingClientRect().top;
      if (top < off) window.scrollTo(0, Math.max(0, (window.pageYOffset || 0) + top - off));
    }
    function paint0(v) {
      if (v.v === 'legacy') { box.innerHTML = head('') + '<div class="card pad szb-warn"><p><b>' + S.t('Ez a szoba a játék egy korábbi változatával készült, ezért nem folytatható.') + '</b> ' + S.t('Hozz létre egy újat!') + '</p><p><a class="btn primary" href="#/szoba">' + S.t('🌐 Új szoba') + '</a></p></div>'; return paintLive(); }
      if (v.v === 'load') { box.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Szoba betöltése…') + '</div>'; return; }
      if (v.v === 'join' || v.v === 'full' || v.v === 'expired' || v.v === 'over') return paintJoin(v.v);
      if ((v.v === 'lobby' && isHost()) || v.v === 'lmLobby') {
        /* a gazda beállító űrlapjához a kérdésbank kell (gyors belépéskor még töltődik) */
        if (S.need && !S.lazyReady) { box.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Kérdésbank betöltése…') + '</div>'; S.need(function () { if (!dead) { lastKey = ''; tick(); } }); return; }
      }
      if (v.v === 'lobby') return paintLobby();
      if (v.v === 'lmLobby') return paintLmLobby();
      if (v.v === 'lmCount') return paintLmCount();
      if (v.v === 'lmPlay') return paintLmPlay(v);
      if (v.v === 'lmFinal') return paintLmFinal();
      if (v.v === 'count') {
        box.innerHTML = head('indul') + '<div class="szb-play"><div class="card pad szb-count"><p>' + S.t('Kezdünk!') + '</p><div id="szb-cd" class="szb-big">3</div><p class="muted">' + S.t('Koppints a válaszra: 2 mp múlva magától elküldődik, addig átválthatsz. Ugyanarra koppintva vagy a „✔ Véglegesítem” gombbal rögtön véglegesíted. Billentyűvel: 1–4 vagy A–D, majd Enter.') + '</p></div>' + side() + '</div>';
        return paintLive();
      }
      if (v.v === 'play') return paintPlay(v);
      return paintResults();
    }
    function side() { return '<aside class="card pad szb-side"><h2>' + S.t('🏆 Élő ranglista') + '</h2><ol id="szb-board" class="szb-board"></ol></aside>'; }
    function paintJoin(kind) {
      var nk = S.store.get('szoba.nick', '');
      var msg = kind === 'full' ? '<p class="szb-msg">' + S.t('🚫 Ez a szoba betelt (legfeljebb {n} játékos). Kérj új kódot a gazdától, vagy nézd a ranglistát.', { n: maxP() }) + '</p>'
        : kind === 'expired' ? '<p class="szb-msg">' + S.t('⌛ Ez a szoba lejárt: több mint egy napja nyitották, és nem indult el. Hozz létre egy újat!') + '</p>'
        : kind === 'over' ? '<p class="szb-msg">' + S.t('🏁 Ez a játék már véget ért – minden kérdése lezárult, beszállni már nem lehet. Hozz létre új szobát, vagy kérd meg a gazdát egy visszavágóra!') + '</p>' : '';
      box.innerHTML = head(room.status === 'running' ? S.t('▶ a játék már tart') : S.t('⏳ várakozás')) + '<div class="szb-play"><div class="card pad szb-joincard">' +
        (room.next_code ? '<p class="szb-next">' + S.t('🔁 A játék új szobában folytatódik:') + ' <a class="btn primary" href="#/szoba/' + esc(room.next_code) + '">' + esc(room.next_code) + ' →</a></p>' : '') +
        (msg || '<h2>' + S.t('👋 Belépés a szobába') + '</h2>' + (room.status === 'running' ? '<p>' + S.t('A játék már elkezdődött – a hátralévő kérdésekre még válaszolhatsz.') + '</p>' : '<p>' + S.t('A gazda még nem indította el a játékot.') + '</p>') +
          '<label class="szb-f"><span>' + S.t('Beceneved') + '</span><input id="szb-jnick" maxlength="20" autocomplete="nickname" placeholder="' + S.esc(S.t('pl. Villám')) + '" value="' + esc(nk) + '"></label>' +
          '<p><button type="button" class="btn primary" id="szb-join">' + S.t('▶ Belépek') + '</button></p><p class="szb-msg" id="szb-jm" role="alert"></p>' +
          safetyNote(code)) +
        '<p><a href="#/szoba">' + S.t('← Vissza a szobákhoz') + '</a></p></div>' + side() + '</div>';
      paintLive();
      var b = box.querySelector('#szb-join'); if (!b) return;
      var inp = box.querySelector('#szb-jnick');
      function go() {
        var n2 = cleanNick(inp.value), m = box.querySelector('#szb-jm');
        if (!n2) { m.textContent = S.t('Adj meg egy becenevet (legfeljebb 20 karakter).'); inp.focus(); return; }
        if (nickTaken(n2)) { m.textContent = S.t('Ez a becenév már foglalt a szobában – válassz másikat (pl. tegyél mögé egy számot).'); inp.focus(); return; }
        inp.value = n2; S.store.set('szoba.nick', n2); b.disabled = true; m.textContent = S.t('⏳ Belépés…');
        joinRoom(code, n2, v3() ? gm() : null).then(function (row) {
          if (dead) return;
          remember(code, topicLabel(room), false); merge(row); lastKey = ''; afterJoin();
        }, function (e) { b.disabled = false; m.textContent = errText(e); });
      }
      b.addEventListener('click', go);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    }
    function shareBlock() {
      var url = inviteUrl(code), svg = S.qrSvg ? S.qrSvg(url) : null;
      return '<div class="szb-share"><div><p class="muted">' + S.t('Szobakód') + '</p><div class="szb-code szb-mono">' + esc(code) + '</div>' +
        '<input readonly id="szb-url" class="szb-url" value="' + esc(url) + '" aria-label="' + S.esc(S.t('Meghívó link')) + '">' +
        '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="szb-copy">' + S.t('🔗 Meghívó link másolása') + '</button>' + (navigator.share ? '<button type="button" class="btn" id="szb-wshare">' + S.t('📤 Megosztás') + '</button>' : '') + '</p></div>' +
        (svg ? '<div class="szb-qr" title="' + S.esc(S.t('Olvasd be a telefonod kamerájával')) + '">' + svg + '<small class="muted">' + S.t('📷 Olvasd be a kamerával') + '</small></div>' : '') + '</div>';
    }
    function bindShare() {
      var url = inviteUrl(code), cp = box.querySelector('#szb-copy'), sh = box.querySelector('#szb-wshare');
      if (cp) cp.addEventListener('click', function () { copyText(url, box.querySelector('#szb-url'), cp); });
      if (sh) sh.addEventListener('click', function () { navigator.share({ title: S.t('Párbajszoba – ') + code, text: S.t('Gyere, versenyezzünk! Szobakód: ') + code, url: url }).catch(function () {}); });
    }
    function mixRules(ty, n) {
      var D = S.duhongo, R = {
        mc: S.t('helyes válasz <b>800</b> + legfeljebb <b>160</b> gyorsasági bónusz'), tf: S.t('ugyanígy: <b>800 + 160</b>'),
        map: S.t('könnyű és közepes: 4 betűjelű pötty, egy a helyes – <b>800 + 160</b> gyorsasági bónusz; nehéz: pötty nélkül a helyére kell bökni – a közelség legfeljebb <b>900</b> pont, a legközelebbi tipp <b>+100</b>'),
        num: S.t('aki közelebb tippel (relatív eltérés, évszámnál években), több pontot kap: legfeljebb <b>900</b>') + S.t(', a legjobb') + ' <b>+100</b>',
        ord: S.t('hibátlan sorrend <b>800 + 160</b>') + S.t(', részben jó: a helyére került elemek arányában, legfeljebb') + ' <b>600</b>', pair: S.t('minden pár jó: <b>800 + 160</b>') + S.t(', részben jó legfeljebb') + ' <b>600</b>',
        part: S.t('melyik rajz a megnevezett alkatrész? Helyes: <b>800 + 160</b>, rossz: 0') };
      return '<div class="szb-rules szbd-rules"><p><b>' + S.t('🔥 Dühöngő') + '</b> – ' + n + S.t(' kör, vegyes játékfajtákkal. Minden körben: kijelölés, majd „✔ Véglegesítem”.') + ' ' + S.t('Feleletválasztós és igaz–hamis körben a kijelölés 2 mp múlva magától elküldődik.') + '</p><ul>' +
        ty.map(function (t) { return '<li>' + (D && D.TYPES[t] ? D.TYPES[t].ico + ' <b>' + esc(D.TYPES[t].t) + '</b>' : esc(t)) + ': ' + (R[t] || '') + '</li>'; }).join('') + '</ul><p class="muted">';
    }
    function rulesHtml(c) {
      var af = c.x && c.x < c.s ? S.t('Amint valaki véglegesít, a többieknek legfeljebb <b>{n} mp</b> marad.', { n: c.x }) : '';
      if (c.d) return mixRules(c.ty, c.n) + af + '</p></div>';
      if (c.gm) return '<div class="szb-rules szp-rules"><p><b>' + esc(gmName(c.gm)) + '</b> – ' + ({
          vote: S.t('Minden körben egy kérdés a társaságról: titokban szavazz a szoba egyik játékosára (magadra is lehet). Aki a legtöbb szavazatot kapó játékosra szavazott (holtversenyben bármelyikre), <b>1000</b> pontot kap.'),
          scale: S.t('Minden körben egy 1–10-es skála – nincs jó vagy rossz válasz. Aki a legközelebb tippel a társaság átlagához, több pontot kap: pontosan az átlag <b>1000</b>, 1 eltérés 750, 2 eltérés 500, 4 vagy több 0.'),
          elet: S.t('Gyors igaz/hamis kérdések a választott témából – mindenkinek <b>3 élete</b> van. Rossz vagy hiányzó válasz = −1 élet; akinek elfogy, kiesik (tovább nézheti). Helyes válasz <b>500</b> + legfeljebb <b>100</b> gyorsasági bónusz; aki a végén talpon marad, <b>+2000</b>.'),
          licit: S.t('Mindenki <b>1000</b> ponttal indul. Minden kérdés előtt látod a témát, és licitálsz: 100, 300, 500 vagy 💥 Mindent (az addigi pontod, legalább 500). Jó válasz = +tét, rossz vagy hiányzó = −tét (0 alá nem mehetsz). Aki nem licitál, 100-at tesz fel.'),
          blof: S.t('Minden kérdés két kör. <b>1.</b> Egy meglepő tény hiányos mondata: írj bele egy hihető kamut ({bw} mp). <b>2.</b> Megjelenik az összes kamu és a valódi – szavazz arra, amelyiket igazinak hiszed (20 mp; a sajátodra nem lehet). Az igazira szavazás <b>+1000</b>, minden játékos, aki a te kamudnak dőlt be, neked <b>+500</b>. Ha véletlenül az igazit írtad be, azonnal <b>+600</b>, és nem szavazol.', { bw: gmSec(c, 'bw') }),
          szaz: S.t('Egy hétköznapi kérdés, amire sokféle jó válasz van – írd be a legkézenfekvőbbet ({sz} mp). A válaszokat egy rangsorolt toplistához mérjük (a mi becslésünk): 1. hely <b>1000</b>, 2. 800, 3. 650, 4. 500, 5. 400, 6. 300, 7. 200, 8. 150 pont; a listán kívüli 0. Az elírást és a ragozást is felismerjük. 🏡 Minden másik játékos, aki ugyanazt írta: <b>+100</b> (legfeljebb +300).', { sz: gmSec(c, 'sz') })
        })[c.gm] + ' ' + (TXG[c.gm] ? '' : af) + '</p></div>';
      if (c.lm) return '<p class="muted szb-rules">' + S.t('📏 Szabályok: a kérdés és a válaszok a kivetítőn és a saját eszközödön is látszanak; koppints a válaszra – 2 mp múlva magától elküldődik.') + ' ' + S.t('Helyes válasz:') + ' <b>' + esc(ptsTxt(c)) + '</b>' + (c.b ? S.t(' – minél gyorsabb vagy, annál több a bónusz.') : '.') + ' ' + af + ' ' + (c.man ? S.t('A következő kérdést a lobbimester indítja.') : '') + '</p>';
      return '<p class="muted szb-rules">' + S.t('📏 Szabályok: koppints a válaszra – 2 mp múlva magától elküldődik.') + ' ' + (S.kattintas ? S.kattintas.RULE + ' ' : '') + S.t('Helyes válasz:') + S.t(' <b>800 pont</b> + legfeljebb <b>160</b> gyorsasági bónusz – a pontosság számít a legtöbbet. ') + af + '</p>';
    }
    /* a gazda beállításai: a szobak-3.sql után a rooms.settings, előtte (régi séma) a böngészőben */
    function lobbyCfg() {
      var live = cupLive(), c;
      if (!isHost()) c = cfgOf();
      else if (localCfg) c = localCfg;
      else { var st = !v3() && (S.store.get('szoba.lcfg.' + code, null) || S.store.get('szoba.ccfg.' + code, null)); c = st ? normCfg(st) : cfgOf(); }
      if (live) c.cup = live.n;
      return c;
    }
    /* 🗳️ / 🎚️ a szavazós és a skálás mód a többiekhez igazodik: egyedül vagy ketten nincs kivel egyezni (élő teszt) */
    function fewNote(c) {
      if (c.gm !== 'vote' && c.gm !== 'scale') return '';
      return '<p class="szb-hostaway" id="szb-few" role="status"' + (players.length >= 3 ? ' hidden' : '') + '>' + S.t('ℹ️ Ez a mód legalább 3 játékossal az igazi: itt a többiekhez kell igazodni, egyedül vagy ketten nincs kivel egyezni.') + '</p>';
    }
    function startLabel(c) { var live = cupLive(); return live ? S.t('▶ {n}. meccs indítása', { n: live.m.length + 1 }) : c.cup && v3() ? S.t('🏆 Bajnokság indítása') : S.t('▶ Indítás'); }
    function paintLobby() {
      var host = isHost(), c = lobbyCfg(), live = cupLive();
      box.innerHTML = head(S.t('⏳ várakozás')) + '<div class="card pad szb-lobby">' + shareBlock() +
        '<h2>' + S.t('👥 Játékosok (') + '<span id="szb-cnt">' + players.length + '</span>)</h2><ul id="szb-board" class="szb-pls"></ul>' +
        (emoOk() ? '<p class="muted szb-emohint">' + S.t('Tipp: a saját ikonodra bökve másikat választhatsz.') + '</p><div id="szb-emop" class="szb-emop" hidden></div>' : '') +
        (live ? cupBox(live, host ? '<p><button type="button" class="btn szc-x" id="szb-cupx">' + S.t('✕ Bajnokság megszakítása') + '</button></p>' : '') : '') +
        '<section class="szs-box"><h2>' + S.t('⚙️ Beállítások') + '</h2>' + (host ? setForm(c, { lock: live ? live.n : 0, noCup: !v3() }) + '<p class="muted szs-note" id="szs-note">' +
          (v3() ? S.t('A változásokat a többiek azonnal látják. A kérdéssor az indításkor készül.') : S.t('ℹ️ Ha módosítasz, az indításkor új szobakód készül – a többiek automatikusan átkerülnek, nem kell újra belépniük.')) + '</p>'
          : '<p class="muted">' + (isLm() ? S.t('A lobbimester állítja be – a változásokat élőben látod.') : S.t('A gazda állítja be – a változásokat élőben látod.')) + '</p><div id="szs-ro">' + roHtml(c, !v3()) + '</div>') + '</section>' +
        '<div id="szb-rules">' + rulesHtml(c) + '</div>' +
        (host ? '<p><button type="button" class="btn primary szb-startbtn" id="szb-start">' + esc(startLabel(c)) + '</button></p><p class="muted">' + S.t('Indíthatsz egyedül is – aki később érkezik, a hátralévő kérdésekre még beszállhat.') + '</p>' + fewNote(c) + '<p class="szb-msg" id="szb-sm" role="alert"></p>'
          : hostAway() ? '<p class="szb-hostaway" role="status">' + S.t('👑 A gazda kilépett a lobbiból – ha nem tér vissza, nyissatok új szobát.') + '</p>'
          : '<p class="szb-wait">' + (isLm() ? S.t('⏳ Várakozás a lobbimesterre – figyeld a kivetítőt!') : S.t('⏳ Várakozás a gazdára…')) + '</p>') + '</div>';
      lastSet = host ? '' : cfgSig(c);
      paintLive(); bindShare();
      var lob = box.querySelector('.szb-lobby');
      if (lob) lob.addEventListener('click', function (ev) {
        var t = ev.target, ep = box.querySelector('#szb-emop');
        if (!ep || !t || !t.closest) return;
        if (t.closest('.szb-emob')) { ep.hidden = !ep.hidden; if (!ep.hidden) { emoPick(); var f = ep.querySelector('.szb-emoo.on'); if (f) f.focus(); } return; }
        var o = t.closest('.szb-emoo'); if (o) { setEmo(o.getAttribute('data-e')); ep.hidden = true; }
      });
      /* aki már választott ikont egy korábbi szobában, annak azt tesszük be (a gazdánál marad a 👑) */
      if (emoOk() && !host && !mine.emo && !emoAuto) { emoAuto = true; var se = S.store.get('szoba.emo', ''); if (se && EMOS.indexOf(se) >= 0) setEmo(se, true); }
      if (host) bindForm(box.querySelector('.szs-box'), onSet);
      var b = box.querySelector('#szb-start');
      if (b) b.addEventListener('click', function () { startGame(b); });
      var cx = box.querySelector('#szb-cupx');
      if (cx) cx.addEventListener('click', function () {
        if (!window.confirm(S.t('Biztosan megszakítod a bajnokságot? Az eddigi állás elvész.'))) return;
        cx.disabled = true;
        sb.from('rooms').update({ settings: Object.assign({}, room.settings || {}, { cs: null, cup: 0 }) }).eq('code', code).eq('status', 'lobby').select().maybeSingle().then(function (r) {
          if (r.error) throw r.error;
          if (r.data) room = r.data;
          localCfg = null; lastKey = ''; tick();
        }).catch(function (e) { cx.disabled = false; var m = box.querySelector('#szb-sm'); if (m) m.textContent = errText(e); });
      });
    }
    function onSet(c) {
      var live = cupLive(); if (live) c.cup = live.n;
      localCfg = c; S.store.set('szoba.beall3', c);
      var sbt = box.querySelector('#szb-start'); if (sbt) sbt.textContent = startLabel(c);
      if (!v3()) S.store.set('szoba.lcfg.' + code, c);
      var r = box.querySelector('#szb-rules'); if (r) r.innerHTML = rulesHtml(c);
      var h = box.querySelector('#szb-hline'); if (h) h.textContent = headLine();
      var m = box.querySelector('#szb-sm'), bad = checkCfg(c); if (m) m.textContent = bad;
      if (!v3() || bad) return;
      var note = box.querySelector('#szs-note'); if (note) note.textContent = S.t('⏳ Mentés…');
      clearTimeout(saveTmr);
      saveTmr = setTimeout(function () {
        function say(t) { var n2 = box.querySelector('#szs-note'); if (n2) n2.textContent = t; }
        var cs0 = room.settings && room.settings.cs;
        /* a vendégek a valódi kérdésszámot lássák (ha a forrásban kevesebb kérdés van, a meccs annyi kérdéses lesz) */
        sb.from('rooms').update({ settings: fitSet(Object.assign({}, c, { n: capN(c) }, cs0 ? { cs: cs0 } : {})) }).eq('code', code).eq('status', 'lobby').then(function (x) {
          say(x.error ? errText(x.error) : S.t('✓ Mentve – a többiek is látják. A kérdéssor az indításkor készül.'));
        }, function (e) { say(errText(e)); });
      }, 400);
    }
    /* vendégek: a gazda beállításai élőben */
    function paintSet() {
      if (isHost()) return;
      var c = cfgOf(), sig = cfgSig(c); if (sig === lastSet) return; lastSet = sig;
      var ro = box.querySelector('#szs-ro'); if (ro) { ro.innerHTML = roHtml(c, !v3()); ro.classList.remove('szs-flash'); void ro.offsetWidth; ro.classList.add('szs-flash'); }
      var r = box.querySelector('#szb-rules'); if (r) r.innerHTML = rulesHtml(c);
      var h = box.querySelector('#szb-hline'); if (h) h.textContent = headLine();
    }
    function startGame(b) {
      var m = box.querySelector('#szb-sm'), c = lobbyCfg();
      /* a 🧩 kosár / a kérdésbank a háttérben töltődő modulokból jön – előbb azok */
      if (v3() && S.need && !S.lazyReady) { b.disabled = true; m.textContent = S.t('⏳ Kérdések betöltése…'); S.need(function () { if (dead) return; b.disabled = false; m.textContent = ''; startGame(b); }); return; }
      var bad = checkCfg(c);
      if (bad) { m.textContent = bad; return; }
      b.disabled = true; b.dataset.busy = '1'; m.textContent = '';
      function failS(e) { b.disabled = false; delete b.dataset.busy; m.textContent = errText(e); }
      if (!v3()) {
        var base = S.store.get('szoba.ccfg.' + code, null);
        if (cfgSig(c) !== cfgSig(base ? normCfg(base) : cfgOf())) { /* régi séma: új szoba a módosított beállításokkal */
          m.textContent = S.t('⏳ Új szoba a módosított beállításokkal – a többiek automatikusan átkerülnek…');
          var nk = cleanNick((mine && mine.nick) || S.store.get('szoba.nick', '') || S.t('Játékos'));
          createRoom(Object.assign({ nick: nk }, c)).then(function (nc) {
            followed = true;
            function go() { location.hash = '#/szoba/' + nc; }
            sb.from('rooms').update({ next_code: nc }).eq('code', code).then(go, go);
          }, failS);
          return;
        }
      }
      var Q = null;
      clearTimeout(saveTmr);
      Promise.all([syncClock(), srvVer()]).then(function (a) {
        if (v3()) {
          if (TXG[c.gm] && !(a[1] >= TXT_SRV)) throw { message: gmName(c.gm) + ': ' + TXT_OLD }; /* ✍️ régi szerver: a beírt szöveg elveszne */
          c = forSrv(c, a[1]); c.n = capN(c); Q = buildQs(c);
          if (Q.length < (c.lm ? 1 : 3)) throw { message: checkCfg(c) || S.t('Ehhez a témához túl kevés a kérdés – válassz bővebb témát.') };
          if (Q.length < c.n) c.n = Q.length; /* a meccs valódi hossza (a Dühöngő is adhat kevesebb kört) */
          /* 🗳️ a szavazható játékosok: a szoba aktív játékosai belépési sorrendben (név + players.id) */
          if (c.gm === 'vote') {
            var vp = act().slice().sort(function (p1, p2) { return Date.parse(p1.joined_at) - Date.parse(p2.joined_at) || String(p1.id).localeCompare(String(p2.id)); });
            Q.forEach(function (x) { x.o = vp.map(function (p) { return String(p.nick || '').slice(0, 20); }); x.pid = vp.map(function (p) { return p.id; }); });
          }
        }
        var upd = { status: 'running', started_at: new Date(now() + LEAD).toISOString() };
        if (Q) {
          /* 🏆 bajnokság: félbehagyott folytatása, vagy új (cs.on = ez a játszma); egyszeri meccsnél nincs cs */
          var live = cupLive(), cs = live ? JSON.parse(JSON.stringify(live)) : c.cup ? { n: c.cup, m: [], t: {} } : null;
          if (cs) { cs.on = gm(); c.cup = cs.n; }
          /* 🎓 kézi léptetésnél az 1. kérdés a visszaszámlálás végén indul (st[0] = 0), a többit a lobbimester indítja */
          upd.questions = Q; upd.topic = topicOf(c); upd.seconds = Math.min(120, c.s); upd.after_first = c.x; upd.settings = fitSet(Object.assign({}, c, cs ? { cs: cs } : {}, c.lm && c.man ? { st: [0] } : {}));
        }
        return sb.from('rooms').update(upd).eq('code', code).eq('status', 'lobby').select().maybeSingle();
      }).then(function (r) {
        if (r.error) throw r.error;
        if (r.data) {
          room = r.data;
          if (Q) seen(Q.map(qText)); /* a gazda gépe: ezeket a kérdéseket már „látta” – a következő meccs / bajnoki forduló ne ismételje */
          if (c.lm && Q) { S.store.set('szoba.lmk', { c: code, g: gm(), t: room.started_at, k: Q.map(function (x) { return { a: x.a, x: x.x }; }) }); lkSig = ''; }
        }
        localCfg = null; tick();
      }).catch(failS);
    }
    /* --- játék: kijelölés → ✔ Véglegesítem. sel: mc/tf opcióindex · map [hossz, szél] · num szám · ord sorrend-tömb · pair tömb (bal → jobb index, −1 = üres) --- */
    var mapCtl = null, pairAct = 0;
    function qy(x) { return (x && x.y) || 'mc'; }
    function isWin(x) { var y = qy(x); return y === 'mc' || y === 'tf'; } /* 2 mp-es módosítási ablak */
    function L(x, k) { return qy(x) === 'tf' ? 'IH'.charAt(k) : 'ABCDEF'.charAt(k); }
    function encodeSel(x) { return S.duhongo && qy(x) !== 'mc' && qy(x) !== 'tf' ? S.duhongo.encode(x, sel) : sel; }
    function selReady(x) {
      var y = qy(x); if (sel == null) return false;
      if (y === 'ord') return sel.length === x.o.length;
      if (y === 'pair') return sel.length === x.l.length && sel.every(function (j) { return j >= 0; });
      if (y === 'num') return isFinite(sel);
      if (y === 'part') return S.rajzkereso.ready(x, sel);
      if (TXY[y]) return txtProblem(sel) === '';
      if (y === 'bv') return blofReady() && sel >= 0;
      return true;
    }
    function setFinal() { var f = box.querySelector('#szb-final'), x = TL && qs()[TL.q]; if (f && x) f.disabled = !selReady(x); }
    /* ✍️ a beírt szöveg baja ('' = küldhető): üres, túl hosszú, trágár */
    function txtProblem(v) {
      var t = cleanTxt(v);
      if (!t) return S.t('Írj be valamit.');
      if (t.length > TXT_MAX) return S.t('Legfeljebb {n} karakter.', { n: TXT_MAX });
      if (rude(t)) return S.t('Ezt inkább ne 🙂');
      return '';
    }
    /* 🤥 a szavazókör lehetőségei megvannak (az előző kör kulcsa megjött) */
    function blofReady() { return !!(TL && TL.bo && TL.bo.o && TL.bo.o.length); }
    /* Igazságos gyorsasági bónusz: a szerver csak a beküldés idejét ismeri, és mindenkinél 2 mp-et (a módosítási ablakot)
     * von le belőle. Ezért a feleletválasztós / igaz–hamis válasz akkor is csak az ablak végén megy el, ha valaki
     * azonnal véglegesít (ugyanarra koppint / ✔ / Enter): a választ rögtön rögzítjük (selLock), de a beküldés ideje
     * mindenkinél „kijelölés + 2 mp” – így senki sem nyer 2 mp-et az azonnali küldéssel. force: most rögtön (határidő, háttérbe tett lap). */
    function submit(force) {
      var v = view();
      if (v.v !== 'play' || TL.ph !== 'q' || sel == null || selQ !== TL.q || subOf(mine, TL.q) || !me()) return;
      var x = qs()[TL.q]; if (!selReady(x)) return;
      if (force !== true && isWin(x) && selAt && Date.now() - selAt < WIN && TL.dl - now() >= 900) {
        if (!selLock) { selLock = true; tick(); }
        return;
      }
      selAt = 0; selLock = false;
      myAns = myAns.concat([TXY[qy(x)] ? { q: TL.q, k: 0, v: cleanTxt(cleanTxt(sel).slice(0, TXT_MAX)), t: now() } : { q: TL.q, k: encodeSel(x), t: now() }]); S.store.set(aKey(), myAns);
      retryAt = 0; tick();
    }
    function choose(k) {
      if (!TL || TL.ph !== 'q' || subOf(mine, TL.q) || selLock) return;
      var x = qs()[TL.q], win = isWin(x);
      if (win && Date.now() - shownAt < WIN_GUARD()) return;               /* dupla koppintás az előző kérdésről */
      if (win && sel === k && selQ === TL.q && selAt) { submit(); return; } /* ugyanarra újra: véglegesíti */
      sel = k; selQ = TL.q; selAt = win ? Date.now() : 0;
      box.querySelectorAll('.szb-opt').forEach(function (b) { var on = +b.dataset.k === k; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); });
      var big = box.querySelector('#szp-big'); if (big) big.textContent = k;
      if (win && S.kattintas) S.kattintas.mark(box.querySelectorAll('.szb-opt'), k, selAt);
      if (x.g && mapCtl) dotMarks(x, k, false);
      setFinal();
    }
    function WIN_GUARD() { return S.kattintas ? S.kattintas.GUARD : 300; }
    function onKey(e) {
      /* régebbi böngészők / távirányítók: „Right”, illetve csak keyCode (39 = →, 34 = PageDown) */
      if (e.key === 'Right' || (!e.key && (e.keyCode === 39 || e.keyCode === 34))) { var e0 = e; e = { key: 'ArrowRight', target: e0.target, altKey: e0.altKey, ctrlKey: e0.ctrlKey, metaKey: e0.metaKey, preventDefault: function () { e0.preventDefault(); } }; }
      /* 🎓 lobbimester: → / PageDown (prezentációs távirányító) = „▶ Következő kérdés” / „🏁 Eredmények” */
      if (lmHost() && (e.key === 'ArrowRight' || e.key === 'PageDown') && !e.altKey && !e.ctrlKey && !e.metaKey) {
        var tg0 = e.target && e.target.tagName; if (tg0 === 'INPUT' || tg0 === 'TEXTAREA' || tg0 === 'SELECT') return;
        var nb = box.querySelector('#lm-next:not([disabled]), #lm-fin:not([disabled]), #lm-skip:not([disabled])'); if (nb) { e.preventDefault(); nb.click(); }
        return;
      }
      if ((e.key === 'ArrowRight' || e.key === 'PageDown') && !e.altKey && !e.ctrlKey && !e.metaKey) {
        var nb2 = box.querySelector('#szb-next:not([disabled]), #szb-skip:not([disabled])'), tg1 = e.target && e.target.tagName;
        if (nb2 && tg1 !== 'INPUT' && tg1 !== 'TEXTAREA' && tg1 !== 'SELECT') { e.preventDefault(); nb2.click(); return; }
      }
      if (!TL || TL.ph !== 'q' || !box.querySelector('.szb-opts') || e.altKey || e.ctrlKey || e.metaKey) return;
      var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      var x = qs()[TL.q]; if (!x || !x.o || (qy(x) !== 'mc' && qy(x) !== 'tf')) return;
      var n = x.o.length, k = -1, key = String(e.key || '').toUpperCase();
      if (/^[1-6]$/.test(key)) k = +key - 1; else if (qy(x) === 'tf' && (key === 'I' || key === 'H')) k = key === 'I' ? 0 : 1; else if (qy(x) === 'mc' && /^[A-F]$/.test(key)) k = key.charCodeAt(0) - 65;
      if (k >= 0 && k < n) { e.preventDefault(); choose(k); }
      else if (e.key === 'Enter' && sel != null) { e.preventDefault(); submit(); }
    }
    function colorOf(p) { return 'szbd-c' + (players.indexOf(p) % 8); }
    function nf(v) { return S.duhongo ? S.duhongo.fmtN(v) : String(v); }
    function kmTxt(km) { return !isFinite(km) ? '—' : km < 10 ? S.fmt(km, 1) + ' km' : nf(km) + ' km'; }
    function numTxt(x, v) { return x.ev ? (v < 0 ? 'Kr. e. ' + nf(-v) : String(Math.round(v))) : nf(v) + (x.u ? ' ' + x.u : ''); }
    function diffTxt(x, d) { if (!d) return 'pontos!'; return x.ev ? (Math.abs(d) + S.t(' év ') + (d > 0 ? S.t('később') : S.t('korábban'))) : (d > 0 ? '+' : '−') + S.fmt(Math.abs(d) / Math.max(1, Math.abs(x.a)) * 100, Math.abs(d) / Math.abs(x.a) < 0.1 ? 1 : 0) + '%'; }
    function parseNum(s) {
      s = String(s || '').replace(/[\s ]/g, '').replace(/^[−–]/, '-');
      if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); /* 93.030 = 93 030 (ezres tagolás ponttal) */
      s = s.replace(',', '.');
      if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
      return Math.round(parseFloat(s));
    }
    /* a kör „törzse” játékfajtánként */
    function bodyHtml(x, chosen, locked, rev) {
      var y = qy(x);
      if (y === 'mc' || y === 'tf') {
        /* az igaz/hamis állítás (szbd-st) a kérdés alatt, az eredménysáv fölött van – lásd paintPlay */
        return (x.g ? '<div class="szbd-map szbd-dots" id="szbd-map"></div>' : '') + '<div class="szb-opts' + (y === 'tf' ? ' szbd-tf' : '') + (x.g ? ' szbd-dopts' : '') + '" role="group" aria-label="' + S.esc(S.t('Válaszlehetőségek')) + '">' + x.o.map(function (o, k) {
            var cls = rev ? (k === x.a ? ' ok' : chosen === k ? ' bad' : ' dim') : chosen === k ? ' sel' : '', pend = !locked && chosen === k && selAt && S.kattintas;
            return '<button type="button" class="szb-opt' + cls + (pend ? ' kv-sel' : '') + '" data-k="' + k + '" aria-pressed="' + (chosen === k) + '"' + (locked ? ' disabled' : '') + '><span class="szb-l' + (y === 'mc' && isLm() ? ' lm-c' + k : '') + '">' + (y === 'mc' && isLm() ? '<i aria-hidden="true">' + SHAPE[k] + '</i>' : '') + L(x, k) + '</span><span>' + (y === 'tf' ? (k ? '❌ ' : '✅ ') : '') + S.inline(o) + '</span>' + (pend ? S.kattintas.tag(selAt) : '') + '</button>';
          }).join('') + '</div>';
      }
      /* 🗳️ a szoba játékosai – nagy, ujjal jól nyomható gombok (ikon + név) */
      if (y === 'vote') {
        if (!x.o || !x.o.length) return '<p class="muted">' + S.t('Ebben a körben nincs kire szavazni.') + '</p>';
        if (rev) return ''; /* az eredményt a szavazatlista mutatja (partyFb) */
        var vc = rev ? voteCount(x) : null;
        return '<div class="szb-opts szp-vote" role="group" aria-label="' + S.esc(S.t('Kire szavazol?')) + '">' + x.o.map(function (o, k) {
          var cls = rev ? (vc.mx > 0 && vc.c[k] === vc.mx ? ' ok' : chosen === k ? ' sel dim' : ' dim') : chosen === k ? ' sel' : '';
          return '<button type="button" class="szb-opt' + cls + '" data-k="' + k + '" aria-pressed="' + (chosen === k) + '"' + (locked ? ' disabled' : '') + '><span class="szp-emo" aria-hidden="true">' + voteWho(x, k).split(' ')[0] + '</span><span class="szp-vn">' + esc(o) + '</span>' + (rev ? '<b class="szp-vcnt">' + vc.c[k] + '</b>' : '') + '</button>';
        }).join('') + '</div>';
      }
      /* 🎚️ 1–10 gombsor, a választott szám nagyban, a két végén a felirat */
      if (y === 'scale') {
        if (rev) return ''; /* az eredmény a skálán (partyFb) */
        var nums = []; for (var sk = 1; sk <= 10; sk++) nums.push(sk);
        return '<div class="szp-scale"><div class="szp-big" id="szp-big" aria-live="polite">' + (chosen >= 1 ? chosen : '–') + '</div>' +
          '<div class="szb-opts szp-btns" role="group" aria-label="' + S.esc(S.t('Válassz 1 és 10 között')) + '">' + nums.map(function (k) {
            return '<button type="button" class="szb-opt' + (chosen === k ? ' sel' : '') + '" data-k="' + k + '" aria-pressed="' + (chosen === k) + '"' + (locked ? ' disabled' : '') + '>' + k + '</button>';
          }).join('') + '</div><div class="szp-ends"><span>1 · ' + esc(x.lo || '') + '</span><span>' + esc(x.hi || '') + ' · 10</span></div></div>';
      }
      /* 💰 tét: csak a következő kérdés témája és nehézsége látszik */
      if (y === 'bet') {
        var cur = myTot();
        return '<p class="szp-topic">' + S.t('Következő kérdés témája:') + ' <b>' + esc(x.s || '') + '</b>' + (LVN[x.lv] ? ', ' + esc(LVN[x.lv]) : '') + '</p>' +
          '<p class="muted szp-have">' + S.t('Pontjaid most: {p}', { p: '<b>' + fmtPts(cur) + '</b>' }) + '</p>' +
          '<div class="szb-opts szp-bets" role="group" aria-label="' + S.esc(S.t('Tét')) + '">' + [0, 1, 2, 3].map(function (k) {
            return '<button type="button" class="szb-opt' + (chosen === k ? ' sel' : '') + (k === 3 ? ' szp-all' : '') + '" data-k="' + k + '" aria-pressed="' + (chosen === k) + '"' + (locked ? ' disabled' : '') + '>' +
              (k < 3 ? '<b>' + fmtPts(BETS[k]) + '</b>' : '<b>' + S.t('💥 Mindent') + '</b><small>' + fmtPts(stakeVal(3, cur)) + '</small>') + '</button>';
          }).join('') + '</div>';
      }
      /* ✍️ szövegmező (🤥 kamu kiegészítés / 💯 válasz) – a beírt szöveg a sel-ben (újrarajzoláskor sem vész el) */
      if (TXY[y]) {
        if (rev) return '';
        var tv = typeof chosen === 'string' ? chosen : '';
        return '<div class="szp-txt"><input id="szp-in" type="text" maxlength="' + TXT_MAX + '" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="' + S.esc(y === 'bw' ? S.t('A kamu válaszod') : S.t('A válaszod')) + '" aria-describedby="szp-warn" placeholder="' + S.esc(y === 'bw' ? S.t('Írj egy hihető kamut…') : S.t('Írd be a válaszod…')) + '" value="' + esc(tv) + '"' + (locked ? ' disabled' : '') + '>' +
          '<small class="szp-cnt muted" id="szp-cnt" aria-hidden="true">' + tv.length + '/' + TXT_MAX + '</small></div><p class="szp-warn" id="szp-warn" role="alert"></p>';
      }
      /* 🤥 szavazás: a kamuk + a valódi (minden gépen ugyanabban a sorrendben); a saját kamudra nem szavazhatsz */
      if (y === 'bv') {
        if (rev) return '';
        if (!blofReady()) return '<p class="szb-fb wait">' + S.t('⏳ A lehetőségek betöltése…') + '</p>';
        if (mine && TL.bo.hit[mine.id]) return '<p class="szb-fb ok szp-hitnote">' + S.t('🎯 Kitaláltad az igazit – ebben a körben nem szavazol, várd meg a többieket.') + '</p>';
        return '<div class="szb-opts szp-bopts" role="group" aria-label="' + S.esc(S.t('Melyik az igazi?')) + '">' + TL.bo.o.map(function (o, k) {
          var own = !!mine && o.au.indexOf(mine.id) >= 0;
          return '<button type="button" class="szb-opt' + (own ? ' szp-own' : chosen === k ? ' sel' : '') + '" data-k="' + k + '" aria-pressed="' + (chosen === k) + '"' + (locked || own ? ' disabled' : '') + '><span class="szb-l">' + optL(k) + '</span><span class="szp-ot">' + esc(o.t) + '</span>' +
            (own ? '<small class="szp-ownt">' + S.t('a tiéd') + '</small>' : '') + '</button>';
        }).join('') + '</div>';
      }
      if (y === 'num') {
        return '<div class="szbd-num"><button type="button" class="btn szbd-sign" id="szbd-sign" title="' + S.esc(S.t('Előjel váltása')) + '"' + (locked ? ' disabled' : '') + '>±</button>' +
          '<input id="szbd-in" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="A tipped" value="' + (chosen != null && isFinite(chosen) ? esc(String(chosen)) : '') + '"' + (locked ? ' disabled' : '') + '>' +
          (x.u ? '<span class="szbd-unit">' + esc(x.u) + '</span>' : x.ev ? '<span class="szbd-unit">' + S.t('-ban/-ben') + '</span>' : '') + '</div><p class="muted szbd-prev" id="szbd-prev">' + (chosen != null && isFinite(chosen) ? 'A tipped: <b>' + esc(numTxt(x, chosen)) + '</b>' : S.t('Írj be egy egész számot.')) + '</p>';
      }
      if (y === 'map') return '<div class="szbd-map" id="szbd-map"></div>';
      if (y === 'part') return S.rajzkereso.body(x, chosen, locked, rev);
      if (y === 'ord') {
        var seq = Array.isArray(chosen) ? chosen : [];
        return '<div class="szbd-ord" role="group" aria-label="' + S.esc(S.t('Sorba rendezendő elemek')) + '">' + x.o.map(function (o, i) {
          var p = seq.indexOf(i), cls = p >= 0 ? ' on' : '';
          if (rev && p >= 0) cls += x.a[p] === i ? ' ok' : ' bad';
          return '<button type="button" class="szbd-oi' + cls + '" data-i="' + i + '"' + (locked ? ' disabled' : '') + '><span class="szbd-ob">' + (p >= 0 ? (p + 1) + '.' : '') + '</span><span class="szb-l">' + 'ABCDE'.charAt(i) + '</span><span>' + S.inline(o) + '</span></button>';
        }).join('') + '</div>' + (locked ? '' : '<p class="szbd-tools"><button type="button" class="btn" id="szbd-reset"' + (seq.length ? '' : ' disabled') + '>' + S.t('↺ Újrakezdem') + '</button><small class="muted">' + S.t('Koppints az elemekre a helyes sorrendben (1., 2., …). Egy újabb koppintás visszavonja.') + '</small></p>');
      }
      if (y === 'pair') {
        var arr = Array.isArray(chosen) ? chosen : [];
        return '<div class="szbd-pair"><div class="szbd-pcol" role="group" aria-label="Bal oldal">' + x.l.map(function (o, i) {
          var j = arr[i], cls = (!locked && i === pairAct ? ' act' : '') + (j >= 0 ? ' on' : '') + (rev && j >= 0 ? (j === x.a[i] ? ' ok' : ' bad') : '');
          return '<button type="button" class="szbd-pi' + cls + '" data-i="' + i + '"' + (locked ? ' disabled' : '') + '><span class="szb-l">' + (i + 1) + '</span><span>' + S.inline(o) + (j >= 0 ? '<small class="szbd-to">→ ' + S.inline(x.r[j]) + '</small>' : '') + '</span></button>';
        }).join('') + '</div><div class="szbd-pcol" role="group" aria-label="Jobb oldal">' + x.r.map(function (o, j) {
          var i = arr.indexOf(j);
          return '<button type="button" class="szbd-pj' + (i >= 0 ? ' on' : '') + '" data-j="' + j + '"' + (locked ? ' disabled' : '') + '><span class="szbd-ob">' + (i >= 0 ? (i + 1) : '') + '</span><span>' + S.inline(o) + '</span></button>';
        }).join('') + '</div></div>' + (locked ? '' : '<p class="szbd-tools"><small class="muted">' + S.t('Válassz a bal oszlopból (ki van emelve), majd koppints a párjára a jobb oszlopban. Újabb koppintással átírhatod.') + '</small></p>');
      }
      return '';
    }
    function optL(k) { return k < 26 ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(k) : String(k + 1); }
    function rebody(x) {
      var el = box.querySelector('#szbd-body'); if (!el) return;
      el.innerHTML = bodyHtml(x, sel, false, false); bindBody(x); setFinal();
    }
    function bindBody(x) {
      var y = qy(x);
      if (y === 'mc' || y === 'tf' || NOKEY[y]) { box.querySelectorAll('.szb-opt').forEach(function (b) { b.addEventListener('click', function () { choose(+b.dataset.k); }); }); return; }
      if (TXY[y]) {
        var ti = box.querySelector('#szp-in'), cn = box.querySelector('#szp-cnt'), wn = box.querySelector('#szp-warn'); if (!ti) return;
        var tupd = function (strict) {
          sel = ti.value; selQ = TL.q; if (cn) cn.textContent = ti.value.length + '/' + TXT_MAX;
          var pr = txtProblem(ti.value); if (wn) wn.textContent = pr && (strict || cleanTxt(ti.value)) ? pr : '';
          setFinal();
        };
        ti.addEventListener('input', function () { tupd(false); });
        ti.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tupd(true); submit(); } });
        if (cleanTxt(ti.value)) tupd(false);
        return;
      }
      if (y === 'num') {
        var inp = box.querySelector('#szbd-in'), pv = box.querySelector('#szbd-prev');
        var upd = function () { var g = parseNum(inp.value); sel = isFinite(g) ? g : null; selQ = TL.q; pv.innerHTML = sel != null ? 'A tipped: <b>' + esc(numTxt(x, sel)) + '</b>' : inp.value ? S.t('⚠️ Csak egész számot írj (számjegyekkel).') : S.t('Írj be egy egész számot.'); setFinal(); };
        inp.addEventListener('input', upd);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); upd(); submit(); } });
        box.querySelector('#szbd-sign').addEventListener('click', function () { var t = inp.value.trim(); inp.value = /^[-−–]/.test(t) ? t.replace(/^[-−–]/, '') : '-' + t; upd(); inp.focus(); });
        return;
      }
      if (y === 'ord') {
        box.querySelectorAll('.szbd-oi').forEach(function (b) { b.addEventListener('click', function () {
          if (!TL || TL.ph !== 'q' || subOf(mine, TL.q)) return;
          var i = +b.dataset.i, s2 = Array.isArray(sel) ? sel.slice() : [], p = s2.indexOf(i);
          if (p >= 0) s2.splice(p, 1); else s2.push(i);
          sel = s2; selQ = TL.q; rebody(x);
        }); });
        var r = box.querySelector('#szbd-reset'); if (r) r.addEventListener('click', function () { sel = []; selQ = TL.q; rebody(x); });
        return;
      }
      if (y === 'pair') {
        box.querySelectorAll('.szbd-pi').forEach(function (b) { b.addEventListener('click', function () { pairAct = +b.dataset.i; rebody(x); }); });
        box.querySelectorAll('.szbd-pj').forEach(function (b) { b.addEventListener('click', function () {
          if (!TL || TL.ph !== 'q' || subOf(mine, TL.q)) return;
          var j = +b.dataset.j, n = x.l.length, a = Array.isArray(sel) ? sel.slice() : [];
          while (a.length < n) a.push(-1);
          var other = a.indexOf(j); if (other >= 0 && other !== pairAct) a[other] = a[pairAct]; /* csere */
          a[pairAct] = j; sel = a; selQ = TL.q;
          for (var s3 = 1; s3 <= n; s3++) { var c = (pairAct + s3) % n; if (a[c] < 0) { pairAct = c; break; } }
          rebody(x);
        }); });
      }
    }
    function mountMap(x, chosen, rev) {
      var host = box.querySelector('#szbd-map'); if (!host || !S.mapGuess) return;
      mapCtl = S.mapGuess.render(host, x.m, { hide: ['p', 'tiny'], onPick: rev || subOf(mine, TL.q) ? null : function (ll) {
        if (!TL || TL.ph !== 'q' || subOf(mine, TL.q)) return;
        sel = ll; selQ = TL.q; mapCtl.clearMarks(); mapCtl.mark(ll, 'tj-pin szbd-me'); setFinal();
      } });
      if (!mapCtl) return;
      host._ctl = mapCtl; /* (tesztekhez: a vezérlő elérhető a tárolón) */
      if (!rev) { if (chosen) mapCtl.mark(chosen, 'tj-pin szbd-me'); return; }
      var pts2 = [x.p], sc = TL.sc || {};
      TL.elig.forEach(function (p) { var a = TL.valid[p.id], g = a && sc[p.id] && sc[p.id].g; if (g && g.ll) { mapCtl.line(g.ll, x.p, 'szbd-gl'); pts2.push(g.ll); } });
      TL.elig.forEach(function (p) { var a = TL.valid[p.id], g = a && sc[p.id] && sc[p.id].g; if (g && g.ll) mapCtl.mark(g.ll, colorOf(p), p.nick); });
      mapCtl.mark(x.p, 'tj-target');
      if (pts2.length > 1) mapCtl.focusPoints(pts2);
    }
    /* 🗺️ térképes kör: 4 betűjelű pötty (x.g) – bökés a térképen = a legközelebbi pötty; eredménynél a helyes zöld,
     * a többi játékos választása a pötty mellett (becenév) */
    function mountDots(x, chosen, rev) {
      var host = box.querySelector('#szbd-map'); if (!host || !S.mapGuess) return;
      var canPick = !rev && !subOf(mine, TL.q);
      mapCtl = S.mapGuess.render(host, x.gm, { hide: ['p', 'tiny'], onPick: canPick ? function (ll) {
        if (!TL || TL.ph !== 'q' || subOf(mine, TL.q)) return;
        var bk = 0, bd = Infinity; x.g.forEach(function (p, k) { var d = S.mapGuess.distanceKm(ll, p); if (d < bd) { bd = d; bk = k; } });
        choose(bk);
      } : null });
      if (!mapCtl) return;
      host._ctl = mapCtl;
      dotMarks(x, chosen, rev);
      mapCtl.focusPoints(x.g);
    }
    function dotMarks(x, chosen, rev) {
      var who = {}; if (rev) TL.elig.forEach(function (p) { var a = TL.valid[p.id]; if (a) (who[+a.k] = who[+a.k] || []).push(p.nick); });
      mapCtl.clearMarks();
      x.g.forEach(function (p, k) {
        var cls = 'szbd-dp' + (chosen === k ? ' szbd-me' : '') + (rev ? (k === x.a ? ' tj-target' : ' szbd-dx') : '');
        mapCtl.mark(p, cls, L(x, k) + (rev && who[k] ? ' · ' + who[k].join(', ') : ''));
      });
    }
    /* 🎯 Keresd meg a rajzon!: a kártyák kirajzolása és kezelése a js/rajzkereso.js-ben (S.rajzkereso) */
    function mountPart(x, chosen, rev) {
      var sc = TL.sc || {}, others = rev ? TL.elig.map(function (p) { var g = TL.valid[p.id] && sc[p.id] && sc[p.id].g; return g && g.h >= 0 ? { k: g.h, nick: p.nick, cls: colorOf(p) } : null; }).filter(Boolean) : null;
      S.rajzkereso.mount(box.querySelector('#szbd-body'), x, chosen, rev, { pick: rev || subOf(mine, TL.q) ? null : choose, others: others });
    }
    function ansTxt(x, r) {
      var y = qy(x), g = r.s && r.s.g, a = r.a;
      if (!a) return '—';
      if (y === 'mc') return '<b>' + L(x, +a.k) + '</b> ' + (g.ok ? '✅' : '❌');
      if (y === 'tf') return '<b>' + (+a.k ? 'Hamis' : 'Igaz') + '</b> ' + (g.ok ? '✅' : '❌');
      if (y === 'num') return '<b>' + esc(numTxt(x, g.g)) + '</b> <small class="muted">' + esc(diffTxt(x, g.diff)) + '</small>';
      if (y === 'map') return '<i class="szbd-dot ' + colorOf(r.p) + '"></i><b>' + esc(kmTxt(g.km)) + '</b>';
      if (y === 'ord') return '<b>' + (g.seq || []).map(function (i) { return 'ABCDE'.charAt(i); }).join('·') + '</b> ' + (g.ok ? '✅' : '<small class="muted">' + g.pos + '/' + x.o.length + ' helyen</small>');
      if (y === 'pair') return '<b>' + g.m + '/' + x.l.length + S.t('</b> pár ') + (g.ok ? '✅' : '');
      if (y === 'part') return '<i class="szbd-dot ' + colorOf(r.p) + '"></i>' + S.rajzkereso.ans(x, g);
      return '';
    }
    /* a kör eredménye jól láthatóan, a kérdés alatt: a saját pontod nagyban + mindenki egy sorban (✅ / 🟡 / ❌, pont) */
    function roundBanner(x) {
      var sc = TL.sc || {}, myV = mine && TL.valid[mine.id], my0 = mine && sc[mine.id], my = my0 && (myV || my0.nov || my0.g.hit) ? my0 : null;
      function st(s) { return s && s.g && s.g.ok ? 'ok' : s && s.p > 0 ? 'part' : 'bad'; }
      var cls = my ? st(my) : 'bad', ico = { ok: '✅', part: '🟡', bad: '❌' }, yy = (x && x.y) || 'mc', ni = my && (yy === 'map' || yy === 'num') ? nearInfo(x, my, sc) : null;
      if (ni) cls = ni.c;
      var txt = ni ? ni.t.replace(/^\S+ /, '') : cls === 'ok' ? S.t('Eltaláltad!') : cls === 'part' ? S.t('Részben jó!') : !mine ? S.t('Nem érkezett válaszod.') : !myV ? (subOf(mine, TL.q) ? S.t('Későn érkezett a válaszod.') : S.t('Nem érkezett válaszod.')) : S.t('Nem talált.');
      var bi = ni ? (ni.c === 'ok' ? '🎯' : ni.c === 'part' ? '📏' : '❌') : ico[cls], pt = '+' + fmtPts(my ? my.p : 0) + ' ' + S.t('pont'), extra = '';
      /* 🎉 a külön játékmódok saját szövegei */
      if (yy === 'vote' && myV) { bi = my && my.g.ok ? '🤝' : '🗳️'; txt = my && my.g.ok ? S.t('Egyetértettél a többséggel!') : S.t('A többség másképp szavazott.'); }
      if (yy === 'scale' && my) { bi = my.g.ok ? '🎯' : '🎚️'; txt = my.g.ok ? S.t('Te voltál a legközelebb!') : S.t('Eltérés az átlagtól: {d}', { d: f1(my.g.d) }); }
      if (yy === 'bet') { cls = 'wait'; bi = '💰'; txt = S.t('A téted a következő kérdésre:'); pt = fmtPts(mine && TL.stake ? TL.stake[mine.id] || BETS[0] : BETS[0]) + ' ' + S.t('pont'); }
      /* ✍️ 🤥 / 💯 */
      if (yy === 'bw') {
        if (my && my.g.hit) { cls = 'ok'; bi = '🎯'; txt = S.t('Kitaláltad az igazit!'); }
        else if (myV) { cls = 'wait'; bi = '✍️'; txt = S.t('A kamud beküldve – jön a szavazás!'); pt = ''; }
        else { bi = '⏰'; txt = S.t('Most nem írtál kamut – a szavazásban még szerezhetsz pontot.'); pt = ''; }
      }
      if (yy === 'bv' && my) {
        var fo = my.fool || 0;
        if (my.g.hit) { cls = 'ok'; bi = '🎯'; txt = S.t('Kitaláltad az igazit (az előző körben).'); }
        else if (my.g.ok) { bi = '✅'; txt = S.t('Megtaláltad az igazit!'); }
        else if (my.nov) { cls = fo ? 'part' : 'bad'; bi = '🤥'; txt = S.t('Nem szavaztál.'); }
        else { cls = fo ? 'part' : 'bad'; bi = '🙈'; txt = my.g.v >= 0 ? S.t('Bedőltél egy kamunak.') : S.t('Érvénytelen szavazat.'); }
        if (fo) extra = '<span class="szp-surv">' + S.t('🤥 {n}× dőltek be a kamudnak: +{p}', { n: fo, p: fmtPts(fo * BLOF_FOOL) }) + '</span>';
      }
      if (yy === 'sz' && my) {
        bi = my.g.r >= 0 ? '💯' : '❓'; txt = my.g.r >= 0 ? S.t('{n}. hely a listán!', { n: my.g.r + 1 }) : S.t('Nem volt a listán.');
        if (my.fam) extra = '<span class="szp-surv">' + S.t('🤝 Egyezés a többiekkel: +{p}', { p: fmtPts(my.fam) }) + '</span>';
        if (!my.g.ok && my.fam) cls = 'part';
      }
      if (x && x.gm === 'licit' && yy === 'mc' && my) pt = sgn(my.p) + ' ' + S.t('pont') + ' <small>(' + S.t('tét: {p}', { p: fmtPts(my.stake || BETS[0]) }) + ')</small>';
      if (TL.lives && mine) {
        var lv = TL.lives[mine.id];
        if (deadBefore(mine)) { cls = 'bad'; bi = '💀'; txt = S.t('Kiestél – nézd, ki marad állva!'); pt = ''; }
        else if (TL.lost && TL.lost[mine.id]) extra = '<span class="szp-lost">' + (lv <= 0 ? S.t('💀 Elfogyott az életed – kiestél!') : S.t('💔 −1 élet · maradt: {h}', { h: heartsHtml(lv) })) + '</span>';
        if (my && my.surv) extra += '<span class="szp-surv">' + S.t('🏅 Talpon maradtál! +{p}', { p: fmtPts(SURV) }) + '</span>';
        if (my && my.nov && my.surv) { cls = 'ok'; bi = '🏅'; txt = S.t('Talpon maradtál!'); }
      }
      var big = '<div class="szb-rb-me ' + cls + '"><span class="szb-rb-ico">' + bi + '</span><span class="szb-rb-txt">' + txt +
        '</span>' + (pt ? '<b class="szb-rb-pt">' + pt + (isLm() && me() ? ' · ' + S.t('{n}. hely', { n: rankIn(sorted(), mine) }) : '') + '</b>' : '') + (my && my.best && !ni && yy !== 'scale' ? '<span class="szb-rb-best">' + S.t('⭐ a kör legjobbja') + '</span>' : '') + extra + '</div>';
      if (isLm()) return '<div class="szb-rb" role="status">' + big + '</div>'; /* sok játékos: a többiek eredménye a kivetítőn */
      if (yy === 'bet' || yy === 'bw') return '<div class="szb-rb" role="status">' + big + '</div>'; /* a tétek listája lent · 🤥 a kamuk a szavazásig titkosak */
      var others = TL.elig.filter(function (p) { return p !== mine; }).map(function (p) {
        if (deadBefore(p)) return '<span class="szb-rb-p bad">💀 ' + esc(p.nick) + '</span>';
        var e = sc[p.id], s2 = e && (TL.valid[p.id] || e.nov || e.g.hit) ? e : null, n2 = s2 && TL.valid[p.id] && (yy === 'map' || yy === 'num') ? nearInfo(x, s2, sc) : null, c = n2 ? n2.c : s2 ? st(s2) : 'bad';
        return '<span class="szb-rb-p ' + c + '">' + (n2 ? (c === 'ok' ? '🎯' : c === 'part' ? '📏' : '❌') : ico[c]) + ' ' + esc(p.nick) + ' <b>' + sgn(s2 ? s2.p : 0) + '</b></span>';
      });
      return '<div class="szb-rb" role="status">' + big + (others.length ? '<div class="szb-rb-others">' + others.join('') + '</div>' : '') + '</div>';
    }
    /* 🎉 a 🗳️ / 🎚️ / 💰 tét-kör eredményjelzése (nincs „helyes válasz”) */
    function stackMax(list) { var c = {}, m = 1; list.forEach(function (r) { c[r.e.g.v] = (c[r.e.g.v] || 0) + 1; if (c[r.e.g.v] > m) m = c[r.e.g.v]; }); return m; }
    function partyFb(x) {
      var y = qy(x), sc = TL.sc || {};
      if (y === 'vote') {
        var vc = voteCount(x), rows = (x.o || []).map(function (o, k) { return { k: k, n: vc.c[k] }; }).sort(function (a, b) { return b.n - a.n || a.k - b.k; });
        var tops = rows.filter(function (r) { return vc.mx > 0 && r.n === vc.mx; }), agree = TL.elig.filter(function (p) { return sc[p.id] && sc[p.id].g.ok && TL.valid[p.id]; });
        return (tops.length ? '<p class="szp-crown">' + S.t('👑 A többség szerint:') + ' <b>' + tops.map(function (r) { return voteWho(x, r.k); }).join(', ') + '</b></p>' : '<p class="muted">' + S.t('Ebben a körben senki sem szavazott.') + '</p>') +
          '<ul class="szp-bars">' + rows.map(function (r) {
            return '<li class="' + (vc.mx > 0 && r.n === vc.mx ? 'top' : '') + '"><span class="szp-bn">' + voteWho(x, r.k) + '</span><span class="szp-bar"><i style="width:' + (vc.mx ? Math.round(r.n / vc.mx * 100) : 0) + '%"></i></span><b>' + r.n + '</b></li>';
          }).join('') + '</ul>' +
          (agree.length ? '<p class="szp-agree">' + S.t('🤝 Egyetértett a többséggel (+1000):') + ' <b>' + agree.map(function (p) { return emoOf(p) + ' ' + esc(p.nick); }).join(', ') + '</b></p>' : '') +
          '<p class="muted">' + S.t('A szavazás titkos – csak az eredmény látszik.') + '</p>';
      }
      var rows2 = TL.elig.map(function (p) { var a = TL.valid[p.id], e = a && sc[p.id]; return { p: p, a: a, e: e }; });
      if (y === 'scale') {
        var any = rows2.filter(function (r) { return r.e && r.e.g.v >= 1; }), avg = any.length ? any[0].e.g.avg : null;
        rows2.sort(function (a, b) { return (b.e ? b.e.p : -1) - (a.e ? a.e.p : -1) || (a.e && b.e ? a.e.g.v - b.e.g.v : 0); });
        var pos = function (v) { return Math.round((v - 1) / 9 * 1000) / 10; };
        return (avg != null ? '<p class="szp-avg">' + S.t('🎚️ A társaság átlaga:') + ' <b>' + f1(avg) + '</b></p>' +
            '<div class="szp-track" aria-hidden="true" style="height:' + (40 + 24 * (stackMax(any) - 1)) + 'px"><i class="szp-avgm" style="left:' + pos(avg) + '%"></i>' + any.map(function (r, i) {
              var up = any.slice(0, i).filter(function (o) { return o.e.g.v === r.e.g.v; }).length; /* azonos tippek egymás fölött */
              return '<span class="szp-pin' + (r.p === mine ? ' me' : '') + '" style="left:' + pos(r.e.g.v) + '%;bottom:' + (4 + 24 * up) + 'px" title="' + S.esc(r.p.nick + ': ' + r.e.g.v) + '">' + emoOf(r.p) + '</span>'; }).join('') + '</div>' +
            '<div class="szp-ends"><span>1 · ' + esc(x.lo || '') + '</span><span>' + esc(x.hi || '') + ' · 10</span></div>'
          : '<p class="muted">' + S.t('Ebben a körben senki sem tippelt.') + '</p>') +
          '<ul class="szb-who">' + rows2.map(function (r) {
            return '<li class="' + (r.p === mine ? 'me' : '') + '"><span class="szb-nm">' + (r.e && r.e.g.ok ? '🎯 ' : '') + emoOf(r.p) + ' ' + esc(r.p.nick) + '</span><span>' + (r.e && r.e.g.v >= 1 ? '<b>' + r.e.g.v + '</b> <small class="muted">' + S.t('eltérés: {d}', { d: f1(r.e.g.d) }) + '</small>' : '—') + '</span><small class="muted">' + (r.a ? '' : S.t('nem tippelt')) + '</small><span class="szb-pt">' + (r.e && r.e.p ? '+' + fmtPts(r.e.p) : '0') + '</span></li>';
          }).join('') + '</ul>';
      }
      /* 💰 tét */
      var cur = TL.stake || {};
      return '<ul class="szb-who szp-betlist">' + TL.elig.map(function (p) {
        var a = TL.valid[p.id], k = a && sc[p.id] ? sc[p.id].g.v : -1;
        return '<li class="' + (p === mine ? 'me' : '') + '"><span class="szb-nm">' + emoOf(p) + ' ' + esc(p.nick) + '</span><span>' + (k === 3 ? S.t('💥 Mindent') : k >= 0 ? S.t('licitált') : S.t('nem licitált')) + '</span><small class="muted">' + S.t('tét') + '</small><span class="szb-pt">' + fmtPts(cur[p.id] || BETS[0]) + '</span></li>';
      }).join('') + '</ul>';
    }
    function revealHtml(x, v, mySub) {
      var y = qy(x), sc = TL.sc || {}, myV = mine && TL.valid[mine.id], my = myV && sc[mine.id], fb = '';
      if (x.gm === 'blof' || y === 'sz') return txtFb(x, v) + revTail(v);
      if (NOKEY[y]) return partyFb(x) + revTail(v);
      if (mine && deadBefore(mine)) my = null;
      var plus = my ? ' <b>+' + fmtPts(my.p) + ' pont</b>' + (my.best ? S.t(' ⭐ a kör legjobbja') : '') : '';
      var late = !myV ? (mySub ? S.t('⏰ Későn érkezett a válaszod.') : S.t('⏰ Nem véglegesítettél időben.')) : '';
      if (y === 'mc') fb = my && my.g.ok ? '<p class="szb-fb ok">✅ Helyes!' + plus + '</p>' : '<p class="szb-fb bad">' + (late || S.t('❌ Nem talált.')) + S.t(' A helyes válasz: <b>') + (x.g ? L(x, x.a) + S.t(' pötty') : S.inline(x.o[x.a])) + '</b></p>';
      else if (y === 'tf') fb = '<p class="szb-fb ' + (my && my.g.ok ? 'ok">✅ Helyes!' + plus : 'bad">' + (late || S.t('❌ Nem talált.'))) + S.t(' Az állítás <b>') + (x.a ? 'HAMIS' : 'IGAZ') + '</b>.' + (x.a && x.real ? S.t(' A helyes válasz: <b>') + S.inline(x.real) + '</b>' : '') + '</p>';
      else if (y === 'num') fb = '<p class="szb-fb ' + (my && my.g.ok ? 'ok' : my ? 'wait' : 'bad') + '">' + S.t('🎯 A helyes válasz:') + ' <b>' + esc(numTxt(x, x.a)) + '</b>' + (my ? ' · a tipped: ' + esc(numTxt(x, my.g.g)) + ' (' + esc(diffTxt(x, my.g.diff)) + ')' + plus : ' · ' + late) + '</p>';
      else if (y === 'map') fb = '<p class="szb-fb ' + (my && my.g.ok ? 'ok' : my ? 'wait' : 'bad') + '">' + (my ? '📏 ' + esc(kmTxt(my.g.km)) + S.t(' a helyes ponttól.') + plus : late) + '</p><p class="muted szbd-legend"><i class="szbd-dot szbd-ok"></i>' + S.t('zöld pont: a helyes hely · a színes pontok a játékosok tippjei') + '</p>';
      else if (y === 'ord') fb = '<p class="szb-fb ' + (my && my.g.ok ? S.t('ok">✅ Hibátlan sorrend!') + plus : my ? 'wait">↕️ ' + my.g.pos + '/' + x.o.length + S.t(' elem került a helyére.') + plus : 'bad">' + late) + '</p>' +
        '<ol class="szbd-sol">' + x.a.map(function (i) { return '<li><span class="szb-l">' + 'ABCDE'.charAt(i) + '</span> ' + S.inline(x.o[i]) + (x.d && x.d[i] ? ' <small class="muted">(' + esc(x.d[i]) + ')</small>' : '') + '</li>'; }).join('') + '</ol>';
      else if (y === 'pair') fb = '<p class="szb-fb ' + (my && my.g.ok ? S.t('ok">✅ Minden pár jó!') + plus : my ? 'wait">🔗 ' + my.g.m + '/' + x.l.length + S.t(' jó pár.') + plus : 'bad">' + late) + '</p>' +
        '<ul class="szbd-sol szbd-solp">' + x.l.map(function (o, i) { var mine2 = my && my.g.arr ? my.g.arr[i] : -1; return '<li>' + (my ? (mine2 === x.a[i] ? '✅ ' : '❌ ') : '') + S.inline(o) + ' → <b>' + S.inline(x.r[x.a[i]]) + '</b></li>'; }).join('') + '</ul>';
      else if (y === 'part') fb = S.rajzkereso.fb(x, my, plus, late);
      /* 💡 magyarázat rögtön az eredmény alatt (pl. mit jelent valójában a „Gift”) */
      var why = x.x || x.i; if (why) fb += '<div class="szb-why">' + (x.x ? S.md(x.x) : '<p>' + esc(x.i) + '</p>') + '</div>';
      /* ki mit tippelt, mennyi idő alatt */
      var rows = TL.elig.map(function (p) {
        if (deadBefore(p)) return { p: p, a: null, s: null, dt: Infinity, dead: 1 }; /* ❤️ már kiesett: a válasza nem számít */
        var a = TL.valid[p.id], e = sc[p.id]; return { p: p, a: a, s: a ? e : e && e.nov ? e : null, dt: a ? Math.max(0, +a.t - TL.s) : Infinity };
      });
      rows.sort(y === 'map' || y === 'num' ? function (a, b) { return ((b.s ? b.s.p : -1) - (a.s ? a.s.p : -1)) || a.dt - b.dt; } : function (a, b) { return a.dt - b.dt; });
      var fastest = (y === 'mc' || y === 'tf' || y === 'part') ? rows.filter(function (r) { return r.s && r.s.g.ok; })[0] : null;
      if (!isLm()) fb += '<ul class="szb-who">' + rows.map(function (r) {
        var p = r.s ? r.s.p : 0;
        return '<li class="' + (r.p === mine ? 'me' : '') + '"><span class="szb-nm">' + (r === fastest ? '⚡ ' : r.s && r.s.best ? '⭐ ' : '') + esc(r.p.nick) + '</span><span>' + ansTxt(x, r) + '</span><small class="muted">' +
          (r.dead ? S.t('💀 kiesett') : r.a ? S.fmt(r.dt / 1000, 1) + ' mp' : S.t('nem válaszolt')) + '</small><span class="szb-pt">' + (p ? sgn(p) : '0') + (r.s && r.s.stake ? ' <small class="muted">(' + S.t('tét: {p}', { p: fmtPts(r.s.stake) }) + ')</small>' : '') + '</span></li>';
      }).join('') + '</ul>';
      if (fastest) fb += '<p class="muted">' + S.t('⚡ Leggyorsabb helyes válasz:') + ' <b>' + esc(fastest.p.nick) + '</b> (' + S.fmt(fastest.dt / 1000, 1) + ' mp)</p>';
      return fb + revTail(v);
    }
    /* ✍️ a 🤥 / 💯 körök eredményjelzése – a játékosok szövege MINDIG esc()-elve */
    function whoList(ids) { return ids.map(function (id) { var p = players.filter(function (pp) { return pp.id === id; })[0]; return p ? '<span class="szp-au">' + emoOf(p) + ' ' + esc(p.nick) + '</span>' : ''; }).filter(Boolean).join(' '); }
    function ptsList(sc, note) {
      return '<ul class="szb-who">' + TL.elig.map(function (p) { var e = sc[p.id]; return { p: p, e: e, a: TL.valid[p.id] }; }).sort(function (a, b) { return (b.e ? b.e.p : -1) - (a.e ? a.e.p : -1); }).map(function (r) {
        return '<li class="' + (r.p === mine ? 'me' : '') + '"><span class="szb-nm">' + emoOf(r.p) + ' ' + esc(r.p.nick) + '</span><span>' + note(r) + '</span><small class="muted">' + (r.a || (r.e && r.e.g.hit) ? '' : S.t('nem válaszolt')) + '</small><span class="szb-pt">' + (r.e && r.e.p ? '+' + fmtPts(r.e.p) : '0') + '</span></li>';
      }).join('') + '</ul>';
    }
    function txtFb(x, v) {
      var y = qy(x), sc = TL.sc || {}, fb = '';
      if (y === 'bw') {
        var hits = Object.keys(sc).filter(function (id) { return sc[id].g.hit; }), wrote = TL.elig.filter(function (p) { return TL.valid[p.id] && !(sc[p.id] && sc[p.id].g.hit); });
        fb += '<p class="szb-fb wait">' + S.t('✍️ Beküldött kamuk: {n}', { n: wrote.length }) + ' – ' + S.t('mindjárt kiderül, ki kit vezet félre!') + '</p>';
        if (hits.length) fb += '<p class="szp-agree">' + S.t('🎯 Kitalálta az igazit (+600, a szavazásban nem vesz részt):') + ' ' + whoList(hits) + '</p>';
        return fb;
      }
      if (y === 'bv') {
        var bo = TL.bo, w = qs()[v.qi - 1] || {}, cnt = bo.o.map(function () { return []; });
        Object.keys(sc).forEach(function (id) { var e = sc[id]; if (e && !e.nov && !e.g.hit && e.g.v >= 0 && cnt[e.g.v]) cnt[e.g.v].push(id); });
        var ord = bo.o.map(function (o, k) { return k; }).sort(function (a, b) { return (bo.o[b].real ? 1 : 0) - (bo.o[a].real ? 1 : 0) || cnt[b].length - cnt[a].length || a - b; });
        fb += '<p class="szp-real">' + S.t('✅ Az igazi:') + ' <b>' + esc(bo.o[bo.ri] ? bo.o[bo.ri].t : blofReal(v.qi)) + '</b></p>';
        if (w.x) fb += '<div class="szb-why">' + S.md(w.x) + '</div>';
        fb += '<ul class="szp-blist">' + ord.map(function (k) {
          var o = bo.o[k], n2 = cnt[k].length;
          return '<li class="' + (o.real ? 'real' : '') + (mine && o.au.indexOf(mine.id) >= 0 ? ' me' : '') + '"><span class="szb-l">' + optL(k) + '</span><span class="szp-bt"><b>' + esc(o.t) + '</b><small>' +
            (o.real ? S.t('✅ az igazi') : o.dec ? S.t('🤖 gépi kamu') : S.t('✍️ kamu:') + ' ' + whoList(o.au)) + '</small></span><span class="szp-bn">' +
            (o.real ? S.t('🎯 {n} megtalálta', { n: n2 }) : S.t('🙈 {n} bedőlt', { n: n2 })) + (n2 ? '<small>' + whoList(cnt[k]) + '</small>' : '') + '</span></li>';
        }).join('') + '</ul>';
        var hit2 = Object.keys(bo.hit); if (hit2.length) fb += '<p class="muted">' + S.t('🎯 Az írásnál kitalálta az igazit:') + ' ' + whoList(hit2) + '</p>';
        return fb + ptsList(sc, function (r) {
          var e = r.e; if (!e) return '—';
          return e.g.hit ? S.t('🎯 kitalálta') : (e.nov ? '' : e.g.ok ? S.t('✅ megtalálta') : e.g.v >= 0 ? S.t('🙈 bedőlt') : '—') + (e.fool ? ' · ' + S.t('🤥 {n} becsapva', { n: e.fool }) : '');
        });
      }
      /* 💯 a teljes rangsor (a mi becslésünk), mellette kik írták; a nem listás válaszok külön */
      var l = x.d && Array.isArray(x.d.l) ? x.d.l : [], by = l.map(function () { return []; }), miss = [];
      TL.elig.forEach(function (p) { var e = sc[p.id]; if (!e || !TL.valid[p.id]) return; if (e.g.r >= 0 && by[e.g.r]) by[e.g.r].push(p); else if (e.g.t) miss.push(p); });
      fb += '<table class="szp-tab"><thead><tr><th scope="col">#</th><th scope="col">' + S.t('Válasz') + '</th><th scope="col">' + S.t('Pont') + '</th><th scope="col">' + S.t('Kik írták') + '</th></tr></thead><tbody>' + l.map(function (e, i) {
        return '<tr class="' + (by[i].length ? 'hit' : '') + (mine && by[i].indexOf(mine) >= 0 ? ' me' : '') + '"><td>' + (i + 1) + '.</td><td><b>' + esc(e.t) + '</b></td><td>' + fmtPts(SZ_PTS[i]) + '</td><td>' + by[i].map(function (p) { return '<span class="szp-au" title="' + S.esc('„' + sc[p.id].g.t + '”') + '">' + emoOf(p) + ' ' + esc(p.nick) + '</span>'; }).join(' ') + '</td></tr>';
      }).join('') + '</tbody></table>' +
        '<p class="szp-note">' + S.t('A rangsor a mi becslésünk, nem valódi felmérés.') + '</p>';
      if (miss.length) fb += '<p class="szp-miss">' + S.t('❓ Nem volt a listán:') + ' ' + miss.map(function (p) { return '<span class="szp-au">' + emoOf(p) + ' ' + esc(p.nick) + ': „' + esc(sc[p.id].g.t) + '”</span>'; }).join(' ') + '</p>';
      return fb + ptsList(sc, function (r) {
        var e = r.e; if (!e || !r.a) return '—';
        return '„' + esc(e.g.t) + '”' + (e.g.r >= 0 ? ' <small class="muted">' + S.t('{n}. hely', { n: e.g.r + 1 }) + '</small>' : '') + (e.fam ? ' <small class="muted">' + S.t('🏡 +{p}', { p: fmtPts(e.fam) }) + '</small>' : '');
      });
    }
    /* az eredményjelzés vége: utolsó kérdés / ⏭ Tovább most / ▶ Tovább (gazda) / várakozás */
    function revTail(v) {
      var fb = '';
      /* 🏁 az utolsó kérdés után nincs „Tovább”: a végeredmény magától jön – visszaszámlálással, hogy egyértelmű legyen */
      if (v.qi === TL.n - 1) fb += '<p class="szb-lastp">' + (isLm() && TL.ns == null ? S.t('🏁 Ez volt az utolsó kérdés – a lobbimester mindjárt megmutatja a végeredményt.')
        : TL.ns != null ? S.t('🏁 Ez volt az utolsó kérdés – a végeredmény {n} mp múlva magától megjelenik.', { n: '<b class="szb-cd" data-at="' + TL.ns + '">' + Math.max(0, Math.ceil((TL.ns - now()) / 1000)) + '</b>' })
        : S.t('🏁 Ez volt az utolsó kérdés – mindjárt jön a végeredmény.')) + '</p>';
      else if (canSkip()) fb += '<p class="szb-nextp"><button type="button" class="btn" id="szb-skip">' + S.t('⏭ Tovább most') + '</button><small class="muted">' + S.t('Nem kell kivárni az eredményjelzést – mindenkinek indul a következő kérdés.') + '</small></p><p class="szb-msg" id="szb-nm" role="alert"></p>';
      else if (isLm() && TL.ns == null) fb += '<p class="szb-wait">' + S.t('⏳ Várakozás a következő kérdésre… (a lobbimester indítja)') + '</p>';
      else if (!isLm() && TL.ns == null) fb += isHost()
        ? '<p class="szb-nextp"><button type="button" class="btn primary" id="szb-next">' + S.t('▶ Tovább a következő kérdésre') + '</button><small class="muted">' + S.t('Te léptetsz (billentyű: →). Ha 2 percig nem lépsz, magától jön a következő.') + '</small></p><p class="szb-msg" id="szb-nm" role="alert"></p>'
        : '<p class="szb-wait">' + S.t('👑 A gazda indítja a következő kérdést – addig nyugodtan olvasd el a magyarázatot.') + ' ' + S.t('Ha nem lép, a visszaszámlálás végén magától indul.') + '</p>';
      if (isLm() && !lmHost() && TL.ns == null && v.qi < TL.n - 1) fb += '<p class="szb-hostaway" id="szb-lmlong" role="status" hidden>' + S.t('⏳ A lobbimester már 3 perce nem indította a következő kérdést. Ha bezárult a kivetítő, szólj a tanárnak.') + '</p>';
      return fb;
    }
    var SHAPE = ['▲', '◆', '●', '■', '★', '⬟']; /* 🎓 a kivetítő csempéinek jele (piros, kék, sárga, zöld, lila, narancs) */
    var HINT = {
      mc: S.t('Koppints egy válaszra (vagy 1–4 / A–D): 2 mp múlva magától elküldődik, addig átválthatsz. Ugyanarra koppintva (vagy Enterrel) azonnal elküldöd.'),
      tf: S.t('Döntsd el: igaz vagy hamis az állítás (billentyű: I / H). 2 mp múlva magától elküldődik – ugyanarra koppintva azonnal.'),
      num: S.t('Írd be a tipped (egész szám), majd véglegesítsd (Enter). Aki közelebb van, több pontot kap.'),
      map: S.t('Bökj a térképre (nagyíthatsz is), egy pin jelenik meg – áthelyezheted –, majd véglegesítsd. A távolság számít.'),
      mapdot: S.t('Bökj a szerinted helyes pöttyre a térképen (nagyíthatsz is), vagy válaszd a betűjét alul, majd véglegesítsd.'),
      ord: S.t('Koppints az elemekre a helyes sorrendben, majd véglegesítsd.'),
      pair: S.t('Párosíts minden elemet, majd véglegesítsd.'),
      part: S.t('Bökj arra a rajzra, amelyik szerinted a megnevezett alkatrész (↻ forgatja, 🔍 nagyítja), majd véglegesítsd.'),
      vote: S.t('Szavazz titokban arra, akire szerinted a legjobban illik (magadra is lehet), majd add le a szavazatod.'),
      scale: S.t('Válassz egy számot 1 és 10 között – a társaság átlagához kell ráhangolódnod –, majd véglegesítsd.'),
      bet: S.t('Mennyit teszel fel? Jó válasznál ennyit nyersz, rossznál ennyit veszítesz. Ha nem választasz, 100 a tét.'),
      bw: S.t('Írj egy hihető, de kamu kiegészítést (legfeljebb 40 karakter) – a többiek ezek közül keresik majd az igazit. Ha az igazit írod be, az is jó: +600.'),
      bv: S.t('Melyik az igazi? Koppints rá, majd add le a szavazatod. A saját kamudra nem szavazhatsz.'),
      sz: S.t('Írd be a legkézenfekvőbb választ (legfeljebb 40 karakter) – minél többen mondanák, annál több pont.')
    };
    function paintPlay(v) {
      var Q = qs(), x = Q[v.qi], n = Q.length, mySub = subOf(mine, v.qi), nokey = v.ph === 'r' && (!hasKey(x) || (qy(x) === 'bv' && !blofReady())), rev = v.ph === 'r' && !nokey, y = qy(x), D = S.duhongo;
      /* ✍️ a szövegmező újrarajzolás után is megtartja a fókuszt; új körben magától fókuszt kap */
      var ae = document.activeElement, refocus = !!(ae && ae.id === 'szp-in' && box.contains(ae)), fresh = selQ !== v.qi;
      if (selQ !== v.qi) { sel = null; selQ = v.qi; pairAct = 0; selAt = 0; selLock = false; shownAt = Date.now(); }
      if (mapCtl) { try { mapCtl.destroy(); } catch (e) { /* már nincs */ } mapCtl = null; }
      if (y !== 'mc' && !D) { box.innerHTML = head('') + '<div class="card pad szb-warn"><p><b>' + S.t('Ehhez a körhöz frissítsd az oldalt.') + '</b></p></div>'; return paintLive(); }
      if (((y === 'map' || x.g) && !S.terkepGeo) || (y === 'part' && S.need && !S.lazyReady)) { /* gyors belépéskor a térkép / a rajzok adatai még töltődhetnek */
        box.innerHTML = head(S.t('▶ játék')) + '<div class="szb-play"><div class="card pad szb-main"><div class="lazy-wait" role="status"><span class="spin"></span> ' + (y === 'map' || x.g ? S.t('Térkép betöltése…') : S.t('Rajzok betöltése…')) + '</div></div>' + side() + '</div>';
        S.need(function () { if (!dead) { lastKey = ''; tick(); } });
        return paintLive();
      }
      /* ❤️ Ki marad állva?: aki a kör elején már kiesett, nem választhat (a kliense „passzt” küld, ld. tick) */
      var out = !!mine && v.ph === 'q' && deadBefore(mine), myL = TL && TL.lives && mine ? TL.lives[mine.id] : null;
      var hitV = y === 'bv' && !!mine && blofReady() && !!TL.bo.hit[mine.id]; /* 🤥 kitalálta az igazit – nem szavaz */
      var chosen = mySub ? (TXY[y] ? String(mySub.v || '') : D && y !== 'mc' && y !== 'tf' ? D.decode(x, mySub.k) : +mySub.k) : sel, locked = rev || nokey || !!mySub || (selLock && sel != null) || out || hitV;
      if (out) chosen = null;
      var what = mySub && (y === 'mc' || y === 'tf') ? ': <b>' + (y === 'tf' ? (+mySub.k ? S.t('Hamis') : S.t('Igaz')) : L(x, +mySub.k)) + '</b>' : mySub && y === 'num' ? ': <b>' + esc(numTxt(x, chosen)) + '</b>'
        : mySub && y === 'vote' ? ': <b>' + voteWho(x, +mySub.k) + '</b>' : mySub && y === 'scale' ? ': <b>' + (+mySub.k) + '</b>' : mySub && y === 'bet' ? ': <b>' + fmtPts(stakeVal(+mySub.k, myTot())) + '</b>'
        : mySub && TXY[y] ? ': <b>„' + esc(mySub.v || '') + '”</b>' : mySub && y === 'bv' && blofReady() && TL.bo.o[+mySub.k] ? ': <b>' + optL(+mySub.k) + ') ' + esc(TL.bo.o[+mySub.k].t) + '</b>' : '';
      var st = sendSt(v.qi), fb = nokey ? '<p class="szb-fb wait">' + S.t('⏳ Az eredmény betöltése…') + '</p>' : rev ? revealHtml(x, v, mySub)
        : out ? '<p class="szb-fb szp-dead">' + S.t('💀 Kiestél – nézd, ki marad állva!') + '</p>'
        : hitV ? ''
        : st === 's' ? '<p class="szb-fb wait">' + S.t('📨 Véglegesítve') + what + '. ' + S.t('Várjuk a többieket…') + '</p>'
        : st === 'f' ? '<p class="szb-fb bad">' + S.t('⚠️ Nem sikerült elküldeni – újrapróbálom…') + '</p>'
        : st === 'p' ? '<p class="szb-fb wait">' + S.t('📤 Küldés…') + '</p>'
        : st === 'l' ? '<p class="szb-fb wait">' + S.t('🔒 Véglegesítve: <b>{v}</b> – a 2 mp-es ablak végén elküldjük.', { v: y === 'tf' ? (sel ? S.t('Hamis') : S.t('Igaz')) : L(x, sel) }) + '</p>' : '';
      if (rev) { if (fbQ[v.qi] !== 3 && !document.hidden) fbQ[v.qi] = 2; seen([qText(x)]); } /* háttérben kirajzolva: nem látta → felugró üzenet */
      var ty = x.g ? 'map' : y, tag = GMI[x.gm] ? '<span class="szbd-tag szp-tag">' + esc(gmName(x.gm)) + '</span>' : D && D.TYPES[ty] && isMixQ(Q) ? '<span class="szbd-tag">' + D.TYPES[ty].ico + ' ' + esc(D.TYPES[ty].t) + '</span>' : '';
      /* 💰 licitkvízben a tét és a kérdés egy „kérdés”: 1 / 5 (a data-q a kör indexe) */
      var lic = x.gm === 'licit', qno = pairGm(x) ? Math.floor(v.qi / 2) + 1 + ' / ' + Math.ceil(n / 2) : (v.qi + 1) + ' / ' + n;
      var livesBar = myL != null ? '<div class="szp-lives' + (myL <= 0 ? ' out' : '') + '" role="status" aria-label="' + S.esc(S.t('Életeid: {n}', { n: Math.max(0, myL) })) + '">' + heartsHtml(myL) + (myL <= 0 ? ' <small>' + S.t('kiestél') + '</small>' : '') + '</div>' : '';
      var stakeLine = lic && y === 'mc' && v.ph === 'q' && mine && TL.stake ? '<p class="szp-stake">' + S.t('💰 A téted: {p} pont', { p: '<b>' + fmtPts(TL.stake[mine.id] || BETS[0]) + '</b>' }) + '</p>' : '';
      box.innerHTML = head(S.t('▶ játék')) + '<div class="szb-play"><div class="card pad szb-main szbd-k-' + y + '">' +
        '<div class="szb-qhead"><b data-q="' + v.qi + '">' + qno + '</b>' + tag + '<small class="muted">' + esc(y === 'mc' || y === 'tf' ? x.s || '' : '') + '</small><span id="szb-left" class="szb-left"></span></div>' +
        '<div class="szb-bar" title="' + S.esc(S.t('Ha valaki már válaszolt, a többieknek kevesebb idő marad.')) + '"><i id="szb-barfill"></i></div>' + livesBar + stakeLine +
        '<p class="szb-idle muted" id="szb-idle" hidden>' + S.t('💤 Két kérdést kihagytál, ezért nem várunk rád – de most is válaszolhatsz.') + '</p>' + hostNoteHtml() + (v.ph === 'q' ? prevLine(v.qi) : '') + '<p class="szb-q' + (qy(x) === 'tf' && !x.dv ? ' szb-qtf' : '') + (x.gm === 'blof' ? ' szp-bq' : '') + '">' + qHtml(x, v.qi, rev) + '</p>' + stepHtml(x) + (qy(x) === 'tf' ? '<p class="szbd-st">' + S.inline(x.st) + '</p>' : '') + (rev ? roundBanner(x) : '') +
        '<div id="szbd-body">' + bodyHtml(x, chosen, locked, rev) + '</div>' +
        (locked ? '' : '<p class="szb-final"><button type="button" class="btn primary" id="szb-final" disabled>' + (y === 'bet' ? S.t('✔ Ezt teszem fel') : y === 'vote' || y === 'bv' ? S.t('✔ Leadom a szavazatom') : TXY[y] ? S.t('✔ Elküldöm') : S.t('✔ Véglegesítem')) + '</button><small class="muted">' + esc(HINT[x.g ? 'mapdot' : y] || HINT.mc) + '</small></p>') +
        '<div aria-live="polite">' + fb + '</div></div>' + side() + '</div>';
      paintLive();
      if (y === 'map') mountMap(x, chosen, rev);
      if (x.g) mountDots(x, chosen, rev);
      if (y === 'part') mountPart(x, chosen, rev);
      /* eredménynél a kártya teteje (kérdés + eredménysáv) legyen látható – ne kelljen görgetni */
      if (rev) { var mc = box.querySelector('.szb-main'); if (mc && mc.getBoundingClientRect().top < 0 && mc.scrollIntoView) mc.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      var nb = box.querySelector('#szb-next'); if (nb) nb.addEventListener('click', function () { hostNext(nb); });
      var sk = box.querySelector('#szb-skip'); if (sk) sk.addEventListener('click', function () { hostSkip(sk); });
      if (locked) return;
      bindBody(x); setFinal();
      box.querySelector('#szb-final').addEventListener('click', submit);
      var tin = box.querySelector('#szp-in');
      if (tin && (refocus || (fresh && v.ph === 'q'))) { try { tin.focus({ preventScroll: !refocus }); var tl = tin.value.length; tin.setSelectionRange(tl, tl); } catch (e) { /* régi böngésző */ } }
    }
    /* a kérdés szövege – 🤥 a kipontozott rész (_____) kiemelve; a szavazókör eredményjelzésén a valódival kitöltve */
    function qHtml(x, q, rev) {
      if (x.gm !== 'blof') return S.inline(x.q);
      var real = rev && qy(x) === 'bv' ? blofReal(q) : '';
      return String(x.q).split(/_{3,}/).map(function (p) { return S.inline(p); }).join(real ? '<span class="szp-blank szp-fill">' + esc(real) + '</span>' : '<span class="szp-blank" aria-label="' + S.esc(S.t('hiányzó rész')) + '">?</span>');
    }
    /* 🤥 a valódi kiegészítés (a bw-kör titkos mezője – a kör lezárása után jön meg) */
    function blofReal(q) { var w = qs()[qy(qs()[q]) === 'bv' ? q - 1 : q]; return w && typeof w.real === 'string' ? w.real : ''; }
    /* 🤥 melyik lépésnél tartunk (1. írás · 2. szavazás) */
    function stepHtml(x) {
      var y = qy(x); if (x.gm !== 'blof') return '';
      return '<p class="szp-steps" aria-hidden="true"><span class="' + (y === 'bw' ? 'on' : 'done') + '">' + S.t('1. ✍️ Kamu írása') + '</span><span class="' + (y === 'bv' ? 'on' : '') + '">' + S.t('2. 🕵️ Melyik az igazi?') + '</span></p>';
    }
    /* ❌ a saját elrontott feleletválasztós / igaz–hamis kérdéseim (meccsenként egyszer a Mai ismétlésbe is) */
    function myMisses() {
      var out = [], g = code + '.' + gm() + '.' + (room.started_at || ''), rec = srsG !== g && S.store.get('szoba.srs', '') !== g;
      qs().forEach(function (x, q) {
        var y = qy(x); if (y !== 'mc' && y !== 'tf') return;
        var a = subOf(mine, q), k = a ? +a.k : -1; if (k === x.a) return;
        if (a && k === 9) return; /* ❤️ kiesett játékos automatikus passza – nem az ő rossz válasza */
        var r = TL && TL.my && TL.my[q]; if (!a && (!r || !r.e)) return; /* menet közben léptem be: ezt a kérdést nem láttam */
        var it = y === 'tf' ? { q: x.dv ? x.q + ' ' + x.st : x.st, o: [S.t('Igaz'), S.t('Hamis')], a: x.a, x: [x.a && x.real ? S.t('Helyesen:') + ' ' + x.real : '', x.x || x.i || ''].filter(Boolean).join(' – '), your: k }
          : { q: x.q, o: x.o, a: x.a, x: x.x || '', your: k };
        out.push(it);
        if (rec && S.srsRecord) S.srsRecord({ q: it.q, options: it.o, answer: it.a, explain: it.x }, false, { label: S.t('⚔️ Párbajszoba: ') + topicLabel(room), href: '#/szoba' });
      });
      if (rec) { srsG = g; S.store.set('szoba.srs', g); }
      return out;
    }
    /* 🏅 Finálé-különdíjak (minden játékmód végén, legalább 2 játékosnál) – a timeline() gyűjtőiből (TL.aw), mindenkinél ugyanaz.
     * Csak az a díj jelenik meg, amelynek van értelmes nyertese (nem mindenki holtversenyben, és teljesül a minimum). */
    function awardsHtml(list) {
      if (!TL || !TL.aw || legacy() || isLm() || list.length < 2) return '';
      var A = TL.aw, out = [];
      function add(ico, t, cand, val, better, why) {
        cand = cand.filter(function (p) { return A[p.id]; });
        if (!cand.length) return;
        var best = null; cand.forEach(function (p) { var v = val(p); if (best == null || better(v, best)) best = v; });
        var win = cand.filter(function (p) { var v = val(p); return Math.abs(v - best) < 1e-9; });
        if (win.length >= list.length) return; /* mindenki „nyert” – nincs értelme */
        out.push('<div class="szp-aw"><span class="szp-aw-ico" aria-hidden="true">' + ico + '</span><b class="szp-aw-t">' + esc(t) + '</b><span class="szp-aw-who">' + win.map(function (p) { return emoOf(p) + ' ' + esc(p.nick); }).join(', ') + '</span><small class="muted">' + esc(why(best)) + '</small></div>');
      }
      var lo = function (a, b) { return a < b; }, hi = function (a, b) { return a > b; };
      add('⚡', S.t('Villámgyors'), list.filter(function (p) { return A[p.id] && A[p.id].fn >= 3; }), function (p) { return A[p.id].ft / A[p.id].fn; }, lo,
        function (v) { return S.t('a helyes válaszai átlagosan {t} mp alatt', { t: S.fmt(v / 1000, 1) }); });
      add('🔥', S.t('Hibátlan sorozat'), list.filter(function (p) { return A[p.id] && A[p.id].st >= 3; }), function (p) { return A[p.id].st; }, hi,
        function (v) { return S.t('{n} helyes válasz egymás után', { n: v }); });
      add('🎯', S.t('Mesterlövész'), list.filter(function (p) { return A[p.id] && A[p.id].near >= 2; }), function (p) { return A[p.id].near; }, hi,
        function (v) { return S.t('{n}× az övé volt a legközelebbi tipp', { n: v }); });
      add('🤝', S.t('Ráhangolódó bajnok'), list.filter(function (p) { return A[p.id] && A[p.id].sn >= 2; }), function (p) { return A[p.id].sd / A[p.id].sn; }, lo,
        function (v) { return S.t('átlagosan {d} eltérés a társaság átlagától', { d: f1(v) }); });
      add('🤝', S.t('Ráhangolódó bajnok'), list.filter(function (p) { return A[p.id] && A[p.id].ag >= 1; }), function (p) { return A[p.id].ag; }, hi,
        function (v) { return S.t('{n}× egyezett a többség szavazatával', { n: v }); });
      add('💥', S.t('Legbátrabb'), list.filter(function (p) { return A[p.id] && A[p.id].risk > 0; }), function (p) { return A[p.id].risk; }, hi,
        function (v) { return S.t('összesen {p} pontot tett fel', { p: fmtPts(v) }); });
      add('🤥', S.t('Legnagyobb blöffölő'), list.filter(function (p) { return A[p.id] && A[p.id].fool >= 2; }), function (p) { return A[p.id].fool; }, hi,
        function (v) { return S.t('{n}× dőltek be a kamu válaszainak', { n: v }); });
      add('💯', S.t('Telitalálat-gyűjtő'), list.filter(function (p) { return A[p.id] && A[p.id].top1 >= 2; }), function (p) { return A[p.id].top1; }, hi,
        function (v) { return S.t('{n}× írta a lista első helyén álló választ', { n: v }); });
      if (TL.lives) add('🦸', S.t('Talpon maradt'), list.filter(function (p) { return TL.lives[p.id] > 0; }), function (p) { return 1; }, hi,
        function () { return S.t('az utolsó kérdésig kitartott'); });
      return out.length ? '<section class="szp-awards" aria-label="' + S.esc(S.t('Különdíjak')) + '"><h3>' + S.t('🏅 Különdíjak') + '</h3><div class="szp-aw-grid">' + out.join('') + '</div></section>' : '';
    }
    function paintResults() {
      /* mm: a saját sor, ha EBBEN a játszmában játszottunk (egy régi játszmából visszanéző nem kap eredményt / kitűzőt) */
      var list = sorted(), n = nReal(), medal = ['🥇', '🥈', '🥉'], mm = me(), ms = mm ? scoreOf(mm) : null;
      if (!logged && mm) { logged = true; if (S.logActivity) S.logActivity('game', 'szoba'); }
      /* ❤️ Ki marad állva?: a túlélők kiemelve */
      var surv = TL && TL.lives && !legacy() ? function (p) { return TL.lives[p.id] > 0; } : function () { return false; };
      var survTag = '<small class="szp-survt">' + S.t('🏅 Talpon maradt') + '</small>';
      var pod = list.slice(0, 3).map(function (p, i) { var sc = scoreOf(p), rk = rankIn(list, p); return '<div class="szb-pod szb-pod' + (i + 1) + (p === mine ? ' me' : '') + (surv(p) ? ' szp-surv' : '') + '"><div class="szb-medal">' + (medal[rk - 1] || rk + '.') + '</div><b>' + emoOf(p) + ' ' + esc(p.nick) + '</b><span>' + fmtPts(sc.score) + ' ' + S.t('pont') + '</span><small>' + sc.correct + '/' + n + ' ' + S.t('helyes') + '</small>' + (surv(p) ? survTag : '') + '</div>'; }).join('');
      var myRank = mm ? rankIn(list, mm) : 0;
      var ok2 = 'szoba.oszt.' + code + (gm() ? '.' + gm() : '');
      if (mm && S.classEvent && !S.store.get(ok2, 0)) { S.store.set(ok2, 1); S.classEvent({ type: 'szoba', room: code, key: topicKey(room), label: S.t('⚔️ Párbajszoba: ') + topicLabel(room), href: '#/szoba/' + code, correct: ms.correct, total: n, rank: myRank, players: list.length, raw: ms.score }); }
      /* 🏆 bajnokság: a mostani meccs is benne van (a gazda beírja; addig mindenki helyben számolja) */
      var cs = cupNow(), fin = !!cs && cs.m.length >= cs.n;
      /* 🏅 kitűzők – meccsenként (és bajnokságonként) egyszer */
      if (mm && kitG !== gm() && !legacy()) {
        kitG = gm();
        var top = list.length ? scoreOf(list[0]).score : 0, ck = code + '.' + (room.created_at || '') + '.';
        kitNew = kitAward({ key: ck + gm(), g: 1, w: list.length >= 2 && ms.score > 0 && ms.score === top, p: n >= 5 && ms.correct === n, k: ms.score >= 5000, b: list.length >= 5, h: isHost() });
        if (fin) {
          var ct = cupTable(cs), me2 = ct.filter(function (x) { return myCup(x.id); })[0];
          kitNew = kitNew.concat(kitAward({ key: 'cup.' + ck + (cs.m[0] ? cs.m[0].g : gm()), c: !!me2 && me2.rank === 1 && ct.length >= 2, d: !!me2 && me2.rank <= 3 && ct.length >= 3 }));
        }
      }
      var match = (myRank ? '<p class="szb-mine-res">' + (myRank === 1 ? (list.filter(function (p) { return rankIn(list, p) === 1; }).length > 1 ? S.t('🤝 Holtversenyben az első! ') : S.t('🏆 Nyertél! ')) : S.t('A helyezésed: <b>') + myRank + '.</b> ') + '<b>' + fmtPts(ms.score) + ' ' + S.t('pont') + '</b> · ' + ms.correct + '/' + n + ' ' + S.t('helyes') + '</p>' : '') +
        (list.length ? '<div class="szb-podium">' + pod + '</div>' : '<p class="muted">' + S.t('Ebben a szobában senki sem játszott.') + '</p>') +
        '<ol class="szb-board szb-full">' + list.map(function (p) {
          var sc = scoreOf(p);
          return '<li class="' + (p === mine ? 'me' : '') + (surv(p) ? ' szp-surv' : '') + '"><span class="szb-rk">' + rankIn(list, p) + '.</span><span class="szb-nm">' + emoOf(p) + ' ' + esc(p.nick) + (surv(p) ? ' 🏅' : TL && TL.lives ? ' 💀' : '') + '</span><span class="szb-pt">' + fmtPts(sc.score) + '</span><small class="muted">' + sc.correct + '/' + n + '</small></li>';
        }).join('') + '</ol>' + awardsHtml(list);
      var againTxt = fin ? S.t('🏆 Új bajnokság') : cs ? S.t('▶ Következő meccs ({k}/{n})', { k: cs.m.length + 1, n: cs.n }) : S.t('🔁 Visszavágó');
      var hostNote = fin ? S.t('Az új bajnokság ugyanebben a szobában indul: mindenki visszakerül a lobbiba, ahol a beállításokat módosíthatod.')
        : cs ? S.t('A következő meccs ugyanebben a szobában indul: mindenki automatikusan visszakerül a lobbiba, a bajnoki állás megmarad. A beállításokat (téma, idő) a meccsek között is módosíthatod.')
        : S.t('A visszavágó ugyanebben a szobában indul: mindenki automatikusan visszakerül a lobbiba, a pontok nullázódnak, a beállításokat indítás előtt módosíthatod.');
      var guestNote = isLm() ? S.t('⏳ Ha a lobbimester új játékot indít, automatikusan visszakerülsz a lobbiba.') : fin ? S.t('⏳ Ha a gazda új bajnokságot indít, automatikusan visszakerülsz a lobbiba.') : cs ? S.t('⏳ Ha a gazda indítja a következő meccset, automatikusan visszakerülsz a lobbiba.') : S.t('⏳ Ha a gazda visszavágót indít, automatikusan visszakerülsz a lobbiba.');
      var btns = (room.next_code ? '<p class="szb-next">' + S.t('🔁 Visszavágó indult:') + ' <a class="btn primary" href="#/szoba/' + esc(room.next_code) + S.t('">Belépés a(z) ') + esc(room.next_code) + ' szobába →</a></p>' : '') +
        (isHost() ? '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="szb-again">' + esc(againTxt) + '</button><button type="button" class="btn" id="szb-copy">' + S.t('🔗 Meghívó link másolása') + '</button><a class="btn" href="#/szoba">' + S.t('🌐 Új szoba') + '</a></p>' +
          '<p class="muted">' + hostNote + '</p>'
          : (mine ? '<p class="szb-wait">' + guestNote + '</p>' : '') + '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="szb-copy">' + S.t('🔗 Meghívó link másolása') + '</button><a class="btn" href="#/szoba">' + S.t('🌐 Új szoba') + '</a></p>') +
        '<p class="szb-msg" id="szb-am" role="alert"></p><input readonly id="szb-url" class="szb-url" value="' + esc(inviteUrl(code)) + '" aria-label="' + S.esc(S.t('A szoba linkje')) + '"><p class="muted">' + S.t('A szoba linkje később is megnyitható, és ezt a végeredményt mutatja.') + '</p>';
      /* „Ezeket rontottad el” csak ott, ahol volt feleletválasztós / igaz–hamis kérdés (a 💯 / 🤥 / 🗳️ körökre nincs „hibás” válasz –
       * élő tesztben a Száz emberből „4/5 helyes” mellé „Egyet sem rontottál el” került) */
      var hib = mm && !legacy() && qs().some(function (x) { var y = qy(x); return y === 'mc' || y === 'tf'; }) ? '<div class="szb-hib" id="szb-hib"></div>' : '';
      btns = hostNoteHtml() + (cupFail ? '<p class="szb-msg">' + S.t('⚠️ A bajnoki állást nem sikerült elmenteni (túl sok adat). Az eredmény itt látszik, de a bajnokság nem folytatható – indítsatok újat.') + '</p>' : '') + btns;
      if (fin) box.innerHTML = head(S.t('🏆 díjátadó')) + ceremony(cs) + '<div class="card pad szb-res">' + kitNewHtml(kitNew) + btns +
        '<details class="szc-last"><summary>' + S.t('🏁 Az utolsó meccs eredménye') + '</summary>' + match + '</details>' + hib + '</div>';
      else box.innerHTML = head(S.t('🏁 vége')) + '<div class="card pad szb-res"><h2>' + (cs ? S.t('🏁 A(z) {k}. meccs eredménye', { k: cs.m.length }) : S.t('🏁 Végeredmény')) + '</h2>' + match + kitNewHtml(kitNew) + hib + (cs ? cupBox(cs) : '') + btns + '</div>';
      paintLive(); bindShare();
      if (hib) S.hibalista(box.querySelector('#szb-hib'), myMisses());
      var again = box.querySelector('#szb-again');
      if (again) again.addEventListener('click', function () { rematch(this, box.querySelector('#szb-am')); });
    }
    /* 🔁 visszavágó / új játék (a lobbimester végeredményéből is) */
    function rematch(b, m) {
        b.disabled = true;
        function bad(e) { b.disabled = false; m.textContent = errText(e); }
        if (v3()) { /* ugyanaz a szoba: vissza a lobbiba, új játszma */
          m.textContent = S.t('⏳ Vissza a lobbiba…');
          var upd = { status: 'lobby', started_at: null, game: gm() + 1, next_code: null };
          if (isLm()) upd.settings = Object.assign({}, room.settings || {});
          else if (cupFail) upd.settings = Object.assign({}, room.settings || {}, { cs: null, cup: 0 }); /* a túl nagy bajnoki állás nem menthető: új kezdés */
          else if (cupPending()) upd.settings = cupSet(cupNow()); /* a bajnoki állás biztosan beírva */
          else if (room.settings && (room.settings.st || room.settings.ce)) upd.settings = Object.assign({}, room.settings);
          if (upd.settings) { delete upd.settings.st; delete upd.settings.ce; } /* a léptetés nyomai az új játékban már nem kellenek */
          /* csak ebből a játszmából léptetünk tovább (dupla kattintás / két lap ne ugorjon kettőt) */
          sb.from('rooms').update(upd).eq('code', code).eq('game', gm()).neq('status', 'lobby').select().maybeSingle().then(function (r) {
            if (r.error) throw r.error;
            if (r.data) room = r.data;
            m.textContent = ''; tick();
          }).catch(bad);
          return;
        }
        /* régi séma (szobak-3.sql nélkül): új szoba ugyanazzal a beállítással; a többiek automatikusan átkerülnek */
        var nk = cleanNick((mine && mine.nick) || S.store.get('szoba.nick', '') || S.t('Játékos'));
        m.textContent = S.t('⏳ Új szoba ugyanazzal a beállítással…');
        S.need(function () {
          var base = S.store.get('szoba.lcfg.' + code, null) || S.store.get('szoba.ccfg.' + code, null);
          createRoom(Object.assign({ nick: nk }, base ? normCfg(base) : cfgOf())).then(function (c) {
            followed = true;
            function go() { location.hash = '#/szoba/' + c; }
            if ('next_code' in room) sb.from('rooms').update({ next_code: c }).eq('code', code).then(go, go); else go();
          }, bad);
        });
    }
    /* ================= 🎓 LOBBIMESTER – a kivetítő nézetei (a gazda gépén; ő nem játékos) ================= */
    function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
    function fsLabel() { return fsEl() ? S.t('🗗 Kilépés a teljes képernyőből') : S.t('⛶ Teljes képernyő'); }
    function toggleFs() {
      try {
        if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
        var el = box; (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
      } catch (e) { /* nem támogatott */ }
    }
    function onFs() { var b = box.querySelector('#lm-fs'); if (b) b.textContent = fsLabel(); pinTop(); }
    document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
    function lmUrlTxt() { var u = baseUrl().replace(/^https?:\/\//, '').replace(/\/(index\.html)?$/, ''); return u || 'mitudi.hu'; }
    function paintLmLobby() {
      var c = lobbyCfg();
      box.innerHTML = head(S.t('⏳ várakozás a játékosokra')) + '<div class="lm-lobby">' +
        '<section class="card pad lm-joinbox"><h2>' + S.t('📱 Lépjetek be a saját telefonotokon!') + '</h2>' +
          '<p class="lm-how">' + S.t('Nyisd meg: {u} → 🌐 Online párbajszoba → „Belépés kóddal”, vagy olvasd be a QR-kódot.', { u: '<b>' + esc(lmUrlTxt()) + '</b>' }) + '</p>' + shareBlock() + '</section>' +
        '<section class="card pad lm-plbox"><h2>' + S.t('👥 Játékosok:') + ' <span class="lm-cnt" id="szb-cnt">' + players.length + '</span> <small class="muted">/ ' + maxP() + '</small></h2>' +
          '<p class="szb-wait" id="lm-waitpl"' + (players.length ? ' hidden' : '') + '>' + S.t('⏳ Várjuk az első játékost…') + '</p><ul id="szb-board" class="szb-pls lm-pls"></ul>' +
          '<p class="lm-startrow"><button type="button" class="btn primary szb-startbtn lm-big" id="szb-start">' + S.t('▶ Indítás') + '</button></p><p class="szb-msg" id="szb-sm" role="alert"></p>' +
          '<p class="muted">' + S.t('Aki később érkezik, a hátralévő kérdésekbe még beszállhat. Te nem játszol: a kivetítőn a kérdés, a válaszok és az eredmények látszanak.') + '</p></section>' +
        '<section class="card pad szs-box lm-setbox"><h2>' + S.t('⚙️ Beállítások') + '</h2>' + setForm(c) +
          '<p class="muted szs-note" id="szs-note">' + S.t('A változásokat a játékosok azonnal látják. A kérdéssor az indításkor készül.') + '</p><div id="szb-rules">' + rulesHtml(c) + '</div></section></div>';
      lastSet = '';
      paintLive(); bindShare();
      bindForm(box.querySelector('.szs-box'), onSet);
      var b = box.querySelector('#szb-start'); b.addEventListener('click', function () { startGame(b); });
    }
    function paintLmCount() {
      box.innerHTML = head(S.t('indul')) + '<div class="card pad lm-stage lm-countbox"><p class="lm-kezd">' + S.t('Kezdünk!') + '</p><div id="szb-cd" class="szb-big lm-cd">3</div>' +
        '<p class="lm-how">' + S.t('Figyeljétek a kivetítőt, és válaszoljatok a saját eszközötökön!') + ' <span class="szb-mono">' + esc(code) + '</span></p></div>';
      paintLive();
    }
    /* élő számlálók (a teljes újrarajzolás nélkül): „12 / 25 válaszolt” */
    function paintLmLive(v) {
      var an = box.querySelector('#lm-ans'); if (!an || !TL) return;
      an.textContent = S.t('{a} / {n} válaszolt', { a: Object.keys(TL.valid).length, n: TL.elig.length });
    }
    function lmTop(n, sc) {
      var list = sorted().slice(0, n);
      if (!list.length) return '<p class="muted">' + S.t('Még senki sincs itt.') + '</p>';
      return '<ol class="lm-top5">' + list.map(function (p, i) {
        var d = sc && sc[p.id] ? sc[p.id].p : 0;
        return '<li><span class="lm-rk">' + (function (rk) { return rk <= 3 ? ['🥇', '🥈', '🥉'][rk - 1] : rk + '.'; })(rankIn(sorted(), p)) + '</span><span class="szb-nm">' + emoOf(p) + ' ' + esc(p.nick) + '</span>' + (d ? '<small class="lm-plus">+' + fmtPts(d) + '</small>' : '<small></small>') + '<b class="szb-pt">' + fmtPts(scoreOf(p).score) + '</b></li>';
      }).join('') + '</ol>';
    }
    function paintLmPlay(v) {
      var Q = qs(), x = Q[v.qi], n = Q.length, rev = v.ph === 'r', nokey = rev && !hasKey(x), show = rev && !nokey, L2 = lmc() || {}, last = v.qi >= n - 1;
      var cnt = x.o.map(function () { return 0; }), tot = 0;
      if (show) Object.keys(TL.valid).forEach(function (id) { var k = +TL.valid[id].k; if (cnt[k] != null) { cnt[k]++; tot++; } });
      var mx = Math.max.apply(null, cnt.concat([1]));
      var tiles = '<div class="lm-tiles lm-n' + x.o.length + '">' + x.o.map(function (o, k) {
        return '<div class="lm-tile lm-c' + k + (show ? (k === x.a ? ' ok' : ' dim') : '') + '"><span class="lm-sh" aria-hidden="true">' + SHAPE[k] + '</span><span class="lm-lt">' + 'ABCDEF'.charAt(k) + '</span><span class="lm-ot">' + S.inline(o) + '</span>' +
          (show ? '<span class="lm-tc"><i style="width:' + Math.round(cnt[k] / mx * 100) + '%"></i><b>' + cnt[k] + '</b></span>' + (k === x.a ? '<span class="lm-okm" aria-label="' + S.esc(S.t('helyes válasz')) + '">✔</span>' : '') : '') + '</div>';
      }).join('') + '</div>';
      var top = '<div class="lm-top"><span class="lm-qn">' + S.t('{k}. kérdés / {n}', { k: v.qi + 1, n: n }) + '</span><small class="muted lm-src">' + esc(x.s || '') + '</small>' +
        (rev ? '<span class="lm-ansx">' + S.t('{a} / {n} válaszolt', { a: Object.keys(TL.valid).length, n: TL.elig.length }) + '</span>' : '<span class="lm-ansx" id="lm-ans"></span>') + '<span id="szb-left" class="szb-left lm-left"></span></div>' +
        (rev ? '' : '<div class="szb-bar lm-bar"><i id="szb-barfill"></i></div><p class="szb-hurry" id="szb-hurry" hidden>' + S.t('⚡ Valaki már válaszolt – a többieknek kevesebb idő marad!') + '</p>');
      var ctl = '', body = '';
      if (!rev) ctl = '<p class="lm-ctl"><button type="button" class="btn" id="lm-close">' + S.t('⏭ Idő vége most') + '</button></p>';
      else {
        var fast = null;
        if (show) Object.keys(TL.sc || {}).forEach(function (id) { var a = TL.valid[id]; if (TL.sc[id].g.ok && a && (!fast || +a.t < +fast.a.t)) fast = { id: id, a: a }; });
        var fp = fast && players.filter(function (p) { return p.id === fast.id; })[0];
        var okN = show ? cnt[x.a] : 0;
        body = nokey ? '<p class="szb-fb wait">' + S.t('⏳ Az eredmény betöltése…') + '</p>' :
          '<div class="lm-rev"><div class="lm-revl"><p class="lm-sum">' + S.t('✅ {a} helyes válasz ({p}%)', { a: okN, p: TL.elig.length ? Math.round(okN / TL.elig.length * 100) : 0 }) +
            (fp ? ' · ' + S.t('⚡ Leggyorsabb: {n} ({t} mp)', { n: esc(fp.nick), t: S.fmt(Math.max(0, +fast.a.t - TL.s) / 1000, 1) }) : '') + '</p>' +
            (x.x ? '<div class="szb-why lm-why">' + S.md(x.x) + '</div>' : '') + '</div>' +
          '<div class="lm-revr"><h3>' + S.t('🏆 Az élen') + '</h3>' + lmTop(5, TL.sc) + '</div></div>';
        if (L2.man) {
          var sched = TL.ns != null;
          ctl = '<p class="lm-ctl">' + (last ? '<button type="button" class="btn primary lm-big" id="lm-fin">' + S.t('🏁 Eredmények') + '</button>'
            : '<button type="button" class="btn primary lm-big" id="lm-next"' + (sched ? ' disabled' : '') + '>' + (sched ? S.t('⏳ Indul…') : S.t('▶ Következő kérdés')) + '</button>') +
            '<small class="muted">' + S.t('Billentyű: → vagy PageDown') + '</small></p>';
        } else ctl = canSkip() ? '<p class="lm-ctl"><button type="button" class="btn primary lm-big" id="lm-skip">' + S.t('⏭ Tovább most') + '</button><small class="muted">' + S.t('Magától is indul – billentyű: → vagy PageDown') + '</small></p>'
          : '<p class="lm-ctl lm-auto muted">' + (last ? S.t('🏁 Mindjárt jön a végeredmény…') : S.t('⏩ Automatikus léptetés – a következő kérdés magától indul.')) + '</p>';
      }
      box.innerHTML = head(rev ? S.t('📊 eredmény') : S.t('▶ játék')) + '<div class="card pad lm-stage' + (rev ? ' lm-isrev' : '') + '">' + top + '<h2 class="lm-q">' + S.inline(x.q) + '</h2>' + tiles + body + ctl + '<p class="szb-msg" id="lm-msg" role="alert"></p></div>';
      paintLive(); paintLmLive(v);
      var bc = box.querySelector('#lm-close'); if (bc) bc.addEventListener('click', function () { lmCloseNow(bc); });
      var bn = box.querySelector('#lm-next'); if (bn) bn.addEventListener('click', function () { lmNext(bn); });
      var bs = box.querySelector('#lm-skip'); if (bs) bs.addEventListener('click', function () { hostSkip(bs); });
      var bf = box.querySelector('#lm-fin'); if (bf) bf.addEventListener('click', function () { lmFinish(bf); });
    }
    /* a lobbimester írásai: a rooms.settings st / ce tömbje (ms a started_at-tól, a szerverhez igazított óra szerint),
     * a végén status = 'finished' */
    var NEXT_LEAD = 1500; /* ennyivel később indul a következő kérdés, hogy a Realtime-üzenet mindenkihez odaérjen */
    /* a léptetés írása (settings.st / settings.ce, ms a started_at-tól): csak a q. elemet állítjuk be, a tömböt soha nem vágjuk
     * le (a hézag null – egy kihagyott kérdés így nem kap 0-s kezdést, ami visszamenőleg átírná a korábbi kérdések idejét);
     * a szerveren is csak akkor írunk, ha ez az elem még üres, és a másik tömbnek nincs nálunk újabb eleme (két lap / régi
     * lap ne írja felül a már elindult kérdést) */
    function stepWrite(kind, q, val, btn, m) {
      var set = room.settings || {}, arr = Array.isArray(set[kind]) ? set[kind].slice() : kind === 'st' ? [0] : [];
      if (arr.length > q) { lastKey = ''; lastPoll = 0; poll(); return; } /* már beírta valaki (másik lap) – frissítünk */
      while (arr.length < q) arr.push(null);
      arr[q] = val;
      var other = kind === 'st' ? 'ce' : 'st', ol = Array.isArray(set[other]) ? set[other].length : 0, patch = {};
      patch[kind] = arr; btn.disabled = true;
      function run(cond) {
        var b = sb.from('rooms').update({ settings: Object.assign({}, set, patch) }).eq('code', code).eq('game', gm()).eq('status', 'running');
        if (cond) b = b.is('settings->' + kind + '->>' + q, null).is('settings->' + other + '->>' + ol, null);
        return b.select().maybeSingle();
      }
      run(true).then(function (r) {
        /* ha a szerver nem érti a JSON-útvonalas szűrőt, feltétel nélkül írunk (a helyi ellenőrzés így is véd) */
        if (r && r.error && /^PGRST1|^42883$|^22P02$|^42804$/.test(String(r.error.code || ''))) return run(false);
        return r;
      }).then(function (r) {
        if (r.error) throw r.error;
        if (dead) return;
        if (r.data) room = r.data; else { lastPoll = 0; poll(); } /* közben más írt – a friss állapot jön */
        lastKey = ''; tick();
      }).catch(function (e) { btn.disabled = false; if (m) m.textContent = errText(e); });
    }
    function lmCloseNow(btn) {
      if (!TL || TL.ph !== 'q') return;
      /* NEXT_LEAD-del később: a már kijelölt (az ablak végén elküldendő) válasz még beérjen */
      stepWrite('ce', TL.q, Math.max(0, Math.round(now() - t0() + NEXT_LEAD)), btn, box.querySelector('#lm-msg'));
    }
    function lmNext(btn) {
      if (!TL || TL.ph !== 'r' || TL.ns != null || TL.q >= TL.n - 1) return;
      stepWrite('st', TL.q + 1, Math.max(0, Math.round(now() - t0() + NEXT_LEAD)), btn, box.querySelector('#lm-msg'));
    }
    /* 👑 klasszikus szoba, kézi léptetés: a gazda (játékosként) indítja a következő kérdést – settings.st[q+1] */
    function hostNext(btn) {
      if (!TL || TL.ph !== 'r' || TL.ns != null || TL.q >= TL.n - 1 || !isHost()) return;
      stepWrite('st', TL.q + 1, Math.max(0, Math.round(now() - t0() + NEXT_LEAD)), btn, box.querySelector('#szb-nm'));
    }
    /* ⏭ időzített eredményjelzésnél a gazda / lobbimester azonnal továbbléptethet (szobak-10.sql) */
    function canSkip() {
      var P = room && paceOf(room.settings);
      return !!(TL && TL.ph === 'r' && TL.ns != null && P && !P.man && srvV >= 10 && isHost() && TL.q < TL.n - 1 && numAt(P.st, TL.q + 1) == null && TL.ns - now() > NEXT_LEAD + 500);
    }
    function hostSkip(btn) {
      if (!canSkip()) return;
      stepWrite('st', TL.q + 1, Math.max(0, Math.round(now() - t0() + NEXT_LEAD)), btn, box.querySelector('#szb-nm') || box.querySelector('#lm-msg'));
    }
    function lmFinish(btn) {
      btn.disabled = true;
      sb.from('rooms').update({ status: 'finished' }).eq('code', code).eq('status', 'running').select().maybeSingle().then(function (r) {
        if (r.error) throw r.error;
        if (dead) return;
        if (r.data) room = r.data;
        lastKey = ''; tick();
      }).catch(function (e) { btn.disabled = false; var m = box.querySelector('#lm-msg'); if (m) m.textContent = errText(e); });
    }
    function paintLmFinal() {
      var list = sorted(), Q = qs(), n = Q.length, qst = (TL && TL.qst) || [], medal = ['🥇', '🥈', '🥉'];
      var pod = list.slice(0, 3).map(function (p, i) { var sc = scoreOf(p), rk = rankIn(list, p); return '<div class="szb-pod szb-pod' + (i + 1) + '"><div class="szb-medal">' + (medal[rk - 1] || rk + '.') + '</div><b>' + emoOf(p) + ' ' + esc(p.nick) + '</b><span>' + fmtPts(sc.score) + ' ' + S.t('pont') + '</span><small>' + sc.correct + '/' + n + ' ' + S.t('helyes') + '</small></div>'; }).join('');
      var qs2 = Q.map(function (x, i) {
        var st = qst[i], pc = st && st.n ? Math.round(st.ok / st.n * 100) : null;
        return '<li><span class="lm-qi">' + (i + 1) + '.</span><span class="lm-qt">' + S.inline(x.q) + (hasKey(x) && x.o ? '<small class="muted">✔ ' + S.inline(x.o[x.a]) + '</small>' : '') + '</span>' +
          (pc == null ? '<span class="muted">–</span><b></b>' : '<span class="lm-pbar"><i class="' + (pc >= 70 ? 'hi' : pc >= 40 ? 'mid' : 'lo') + '" style="width:' + pc + '%"></i></span><b>' + pc + '%</b>') + '</li>';
      }).join('');
      box.innerHTML = head(S.t('🏁 vége')) + '<div class="card pad lm-stage lm-final"><h2 class="lm-q">' + S.t('🏁 Végeredmény') + '</h2>' +
        (list.length ? '<div class="szb-podium lm-podium">' + pod + '</div>' : '<p class="muted">' + S.t('Ebben a játékban senki sem játszott.') + '</p>') +
        '<div class="lm-fincols"><section><h3>' + S.t('📋 Teljes rangsor ({n} játékos)', { n: list.length }) + '</h3><ol class="szb-board szb-full lm-rank">' + list.map(function (p) {
          var sc = scoreOf(p);
          return '<li><span class="szb-rk">' + rankIn(list, p) + '.</span><span class="szb-nm">' + emoOf(p) + ' ' + esc(p.nick) + '</span><span class="szb-pt">' + fmtPts(sc.score) + '</span><small class="muted">' + sc.correct + '/' + n + '</small></li>';
        }).join('') + '</ol></section>' +
        '<section><h3>' + S.t('📊 Kérdésenként – a helyes válaszok aránya') + '</h3><ol class="lm-qstat">' + qs2 + '</ol><p class="muted">' + S.t('A legalacsonyabb arányú kérdéseket érdemes közösen átbeszélni.') + '</p></section></div>' +
        '<p class="row lm-finbtns" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary lm-big" id="szb-again">' + S.t('🔁 Új játék') + '</button><a class="btn" href="#/szoba">' + S.t('🌐 Új szoba') + '</a></p>' +
        '<p class="muted">' + S.t('Az új játék ugyanebben a szobában indul: a játékosok automatikusan visszakerülnek a lobbiba, a pontok nullázódnak, a beállításokat (forrás, idő, pontozás) indítás előtt módosíthatod.') + '</p><p class="szb-msg" id="szb-am" role="alert"></p></div>';
      paintLive();
      var again = box.querySelector('#szb-again'); if (again) again.addEventListener('click', function () { rematch(again, box.querySelector('#szb-am')); });
    }

    start();
  }

  /* ---------- ▶ lebegő „vissza a szobába” gomb az app többi oldalán ----------
   * Ha a felhasználónak van folyamatban lévő szobája (S.store 'szoba.aktiv'; lobbi vagy játék), és épp nem a szobák
   * oldalán van, a képernyő alján (telefonon az alsó menüsor fölött) egy kis gomb visz vissza: #/szoba/KOD.
   * A szoba állapotát legfeljebb 30 mp-enként (lobbiban 8 mp-enként), csak online kérdezi (tagként közvetlenül, különben a mitudi_room_peek
   * RPC-vel); ha a szoba véget ért vagy megszűnt, a gomb eltűnik. A ✕ csak erre a munkamenetre rejti el. */
  var PILL_CHK = 30000, PILL_LOBBY = 8000, pillAt = 0, pillBusy = false, pillOff = '', pillSt = '', pillTmr = null;
  function onRoomRoute() { return /^#\/szoba(?:[/?]|$)/i.test(location.hash || ''); }
  /* → 'lobby' | 'running' | 'finished' | 'none' (nincs ilyen szoba) | '' (most nem tudjuk) */
  function roomStatus(c) {
    return getUid().then(function (id) {
      if (!id) return '';
      return sb.from('rooms').select('status').eq('code', c).maybeSingle().then(function (r) {
        if (r && !r.error && r.data) return String(r.data.status || '');
        if (r && r.error && !isDenied(r.error)) return '';
        return sb.rpc('mitudi_room_peek', { p_code: c }).then(function (p) {
          if (!p || p.error) return '';
          var d = Array.isArray(p.data) ? p.data[0] : p.data;
          if (d && typeof d === 'object' && d.status) return String(d.status);
          return p.data == null || (Array.isArray(p.data) && !p.data.length) ? 'none' : '';
        });
      });
    }).catch(function () { return ''; });
  }
  function pillCheck() {
    var a = getActive();
    if (!a || pillBusy || !online() || onRoomRoute() || Date.now() - pillAt < (pillSt === 'lobby' || !pillSt ? PILL_LOBBY : PILL_CHK) - 1000) return; /* lobbiban gyakrabban: a játék bármikor indulhat */
    pillAt = Date.now(); pillBusy = true;
    var c = a.c;
    loadLib(function (err) {
      if (err) { pillBusy = false; return; }
      roomStatus(c).then(function (st) {
        pillBusy = false;
        if (st === 'finished' || st === 'none') { clearActive(c); return; }
        if (st && st !== pillSt) { pillSt = st; pillPaint(); }
      });
    });
  }
  function pillPaint() {
    if (typeof document === 'undefined' || !document.body) return;
    var a = getActive(), el = document.getElementById('szb-pill');
    if (!a || onRoomRoute() || pillOff === a.c) {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      clearInterval(pillTmr); pillTmr = null; return;
    }
    var st = pillSt === 'running' ? S.t('folyik') : pillSt === 'lobby' ? S.t('⏳ lobbi') : '';
    var sig = a.c + '|' + a.h + '|' + st;
    if (!el) {
      el = document.createElement('div'); el.id = 'szb-pill'; el.className = 'szb-pill szb-pill-new'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', S.t('Visszatérés a szobába'));
      document.body.appendChild(el);
      setTimeout(function () { el.classList.remove('szb-pill-new'); }, 2600);
    }
    if (el.getAttribute('data-sig') !== sig) {
      el.setAttribute('data-sig', sig);
      var ttl = roomTitle(a.c);
      el.innerHTML = '<a class="szb-pill-go" href="#/szoba/' + esc(a.c) + '" title="' + S.esc(S.t('Vissza a szobába – ugyanazok a kérdések, ugyanaz a pontszám') + (ttl ? ' · ' + ttl : '')) + '">' +
        '<span class="szb-pill-t">' + esc(actName(a.h)) + ': <b class="szb-mono">' + esc(a.c) + '</b>' + (st ? ' <small class="szb-pill-st">' + (pillSt === 'running' ? '<i class="szb-pill-dot" aria-hidden="true"></i>' : '') + esc(st) + '</small>' : '') + '</span>' +
        '<span class="szb-pill-btn">' + S.t('▶ Vissza') + '</span></a>' +
        '<button type="button" class="szb-pill-x" aria-label="' + S.esc(S.t('Elrejtés')) + '" title="' + S.esc(S.t('Elrejtés (a Párbajszoba oldalán továbbra is folytathatod)')) + '">✕</button>';
      el.querySelector('.szb-pill-x').addEventListener('click', function () { pillOff = a.c; pillPaint(); });
    }
    if (!pillTmr) pillTmr = setInterval(pillCheck, 4000);
    pillCheck();
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('hashchange', pillPaint);
    window.addEventListener('online', pillPaint);
    window.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf(AKT) >= 0) pillPaint(); }); /* másik lapon lépett be / ki */
    pillPaint();
  }

  /* Az Osztályterem „Osztálytermi párbaj” gombja ezzel nyit szobát (ugyanaz a motor). */
  S.szoba = {
    topicSelect: topicSelect, roundScores: roundScores, nearInfo: nearInfo, /* ellenőrzéshez */ cleanNick: cleanNick, labelFor: labelFor,
    modeField: function () { return modeField('', null); }, /* Osztályterem: játékmód + fajták (a create() a #szb-mode mezőből olvassa) */
    create: function (cfg) {
      return new Promise(function (ok, no) { loadLib(function (err) { if (err) no({ message: OFFLINE }); else S.need(function () { createRoom(cfg).then(ok, no); }); }); });
    }
  };
  S.addRoute('szoba', { title: S.t('Online párbajszoba'), nav: 'teszt', page: function (main, rest) {
    if (cleanup) { try { cleanup(); } catch (e) { /* már lezárva */ } cleanup = null; }
    var code = String((rest && rest[0]) || '').toUpperCase();
    if (!code) {
      /* a hub azonnal megjelenik (a Családi kvíz témáival); a teljes kérdésbank a háttérben töltődik, és a szoba létrehozása megvárja */
      hub(main); return true;
    }
    if (!/^[A-Z0-9]{4,8}$/.test(code)) {
      main.innerHTML = crumbs(S.t('Hibás kód')) + S.t('<div class="card pad szb-warn"><p><b>Ez nem szobakód: „') + esc(code) + '”.</b> ' + S.t('A kód 4–8 betűből vagy számból áll.') + '</p><p><a class="btn primary" href="#/szoba">' + S.t('🌐 Szobák') + '</a></p></div>';
      return true;
    }
    if (!online()) { main.innerHTML = crumbs(code) + offlineCard(); return true; }
    roomPage(main, code);
    return true;
  } });
})();
