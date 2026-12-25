/* MiTudi – 🏆 Heti kihívás.
 * Minden héten (ISO hét, Europe/Budapest szerint, hétfő 0:00-tól vasárnap 23:59-ig) mindenki UGYANAZT a 10 kérdést
 * kapja szintenként (🎒 általános iskola · 🏫 középiskola · 🎓 egyetem). A kérdéseket a tesztközpont kérdésbankjából
 * (S.testGroups, szintbesorolás: js/szintek.js) választjuk ki: MINDIG a magyar bankból (angol felületen a meglévő
 * fordítással jelenik meg), tartalomalapú azonosítóval és rendezvous hashinggel (hash(hét|szint|azonosító)) – így egy új
 * kérdés nem keveri fel a sort, és mindenki ugyanazt kapja. A félbehagyott kör a kérdés-azonosítókat és az opciósorrendet
 * a heti.futam-ban tárolja.
 *   - Csak egyértelmű, 4 opciós kérdések: nincs „Egyik sem / Mindegyik / Mindkettő”, ábrára hivatkozó vagy
 *     „legvalószínűbb” típusú kérdés, és az opciók egymástól különböznek.
 *   - Az egyetemi szint automatikus fogalomkérdéseinek (g-…) zavaró opcióit a tesztközpont véletlenszerűen keveri,
 *     ezért itt a kurzusok szakszavaiból MAGOLT véletlennel építjük újra („Melyik fogalomra illik ez a meghatározás?”).
 * Pontozás: helyes válasz 800 pont + legfeljebb 200 (2026. 12. 28-tól 160) gyorsasági bónusz (tízesre kerekítve) → legfeljebb 10 000 / hét.
 *   (A supabase/heti.sql ellenőrzése – helyesenként 600…1000 pont, tízzel osztható – ezt is elfogadja.)
 * Félrekattintás-védelem (S.kattintas, js/parbaj.js): a válasz 2 mp-ig módosítható, ugyanarra koppintva azonnal elküldhető;
 *   a pont az utolsó kijelölés idejével számol. A kör végén „Ezeket rontottad el” lista + gyakorlás (S.hibalista).
 * Szintenként hetente EGY éles kör számít (a félbehagyott kör folytatható, a közben elhagyott kérdés 0 pont);
 * utána ugyanazzal a sorral gyakorolni lehet, de az nem számít.
 * Ranglista: Supabase (ugyanaz a projekt és névtelen munkamenet, mint a párbajszobáké – S.sb, js/szobak.js),
 * séma: supabase/heti.sql (+ heti-2.sql: heti_lista nézet user_id nélkül – ha létezik, abból olvasunk; heti-3.sql).
 * Amíg nincs lefuttatva, vagy offline / file:// módban a funkció helyben működik (saját eredmények, előző hetek,
 * kitűzők), és az eredmény beküldésre vár (az aktuális vagy az előző hétre – a hétváltás türelmi idejét a szerver dönti el).
 * Útvonal: #/heti */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var TABLE = 'heti_eredmenyek', NQ = 10, BASE = 800, BONUS = 200, MAXS = NQ * (BASE + BONUS), DAY = 864e5;
  /* ⚡ 2026. 12. 28-tól (53. hét) a gyorsasági bónusz legfeljebb az alappont 20%-a (160), mint a párbajban és a szobákban;
   * a korábbi heteké marad 200 – így a futó hét ranglistája nem változik meg menet közben */
  var BONUS_NEW = 160, BONUS_FROM = Date.UTC(2026, 11, 28);
  function bonusOf(key) { var m = mondayOfKey(key); return m != null && m >= BONUS_FROM ? BONUS_NEW : BONUS; }
  function curBonus() { return bonusOf(nowWeek().key); }
  var LV = [
    { id: 'alt', ico: '🎒', t: S.t('Általános iskola'), sec: 30 },
    { id: 'koz', ico: '🏫', t: S.t('Középiskola'), sec: 30 },
    { id: 'uni', ico: '🎓', t: S.t('Egyetem'), sec: 40 }
  ];
  function lvById(id) { return LV.filter(function (l) { return l.id === id; })[0] || LV[0]; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function num(n) { return S.fmt ? S.fmt(n, 0) : String(n); }

  /* ---------- hét (Europe/Budapest) ---------- */
  function budParts(ms) {
    var d = new Date(ms);
    try {
      var o = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Budapest', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
        .formatToParts(d).forEach(function (p) { o[p.type] = +p.value; });
      if (o.year && o.month && o.day) return { y: o.year, m: o.month, d: o.day, h: (o.hour || 0) % 24, mi: o.minute || 0 };
    } catch (e) { /* régi böngésző: helyi idő */ }
    return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes() };
  }
  /* dayMs: a budapesti naptári nap UTC éjfélként ábrázolva */
  function weekOfDay(dayMs) {
    var dow = (new Date(dayMs).getUTCDay() + 6) % 7, thu = dayMs + (3 - dow) * DAY, y = new Date(thu).getUTCFullYear();
    var w = Math.floor((thu - Date.UTC(y, 0, 1)) / DAY / 7) + 1;
    return { y: y, w: w, key: y + '-W' + pad(w), mon: dayMs - dow * DAY, dow: dow };
  }
  function mondayOfKey(key) {
    var m = /^(\d{4})-W(\d{2})$/.exec(key || ''); if (!m) return null;
    var j4 = Date.UTC(+m[1], 0, 4), dow = (new Date(j4).getUTCDay() + 6) % 7;
    return j4 - dow * DAY + (+m[2] - 1) * 7 * DAY;
  }
  /* a szerver órájához igazított idő (js/szobak.js: mitudi_now RPC alapján), különben a készüléké */
  function srvNow() { try { var t = S.sb && S.sb.now ? +S.sb.now() : NaN; return isFinite(t) ? t : Date.now(); } catch (e) { return Date.now(); } }
  function nowWeek() {
    var p = budParts(srvNow()), wk = weekOfDay(Date.UTC(p.y, p.m - 1, p.d));
    wk.left = 7 * 24 * 60 - ((wk.dow * 24 + p.h) * 60 + p.mi); /* hátralévő percek */
    return wk;
  }
  function shiftKey(key, weeks) { var m = mondayOfKey(key); return m == null ? '' : weekOfDay(m + weeks * 7 * DAY).key; }
  function weekLabel(key) {
    var m = /^(\d{4})-W(\d{2})$/.exec(key || ''); if (!m) return key;
    var mon = new Date(mondayOfKey(key)), sun = new Date(mondayOfKey(key) + 6 * DAY);
    function md(d) { return (d.getUTCMonth() + 1) + '. ' + d.getUTCDate() + '.'; }
    return S.t('{y}. {w}. hét', { y: m[1], w: +m[2] }) + ' (' + md(mon) + '–' + md(sun) + ')';
  }
  function leftText(min) {
    var d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), mi = min % 60;
    if (d > 0) return S.t('még {d} nap {h} óra', { d: d, h: h });
    if (h > 0) return S.t('még {h} óra {m} perc', { h: h, m: mi });
    return S.t('még {m} perc', { m: Math.max(1, mi) });
  }

  /* ---------- magolt véletlen ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) % 4294967296; } return h >>> 0; }
  function rng(seed) { var x = seed >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- kérdések ---------- */
  var BAD_OPT = /^(egyik sem|egyik se|mindegyik|mindkett|mindhárom|mind a (két|három|négy)|a fentiek|az összes fenti|nem tudom)/i;
  var BAD_Q = /legvalószínűbb|ábrá|ábra |képen|fenti kép|lenti kép|képről|hallod|hangfelvétel/i;
  function clear(q) {
    if (!q || !q.options || q.options.length !== 4 || typeof q.answer !== 'number' || q.answer < 0 || q.answer > 3) return false;
    if (!q.q || q.q.length > 260 || BAD_Q.test(q.q)) return false;
    var seen = {};
    for (var i = 0; i < 4; i++) {
      var o = String(q.options[i] == null ? '' : q.options[i]).trim(), n = S.norm(o).replace(/[\s.,;:!?„”"'()]+/g, ' ').trim();
      if (!n || BAD_OPT.test(S.norm(o)) || BAD_OPT.test(o) || seen[n]) return false;
      seen[n] = 1;
    }
    return true;
  }
  /* ---- K3: mindenkinek UGYANAZ a sor (nyelvtől, új kérdésektől, frissítéstől függetlenül) ----
   * - mindig a MAGYAR kérdésbankból választunk (angol felületen is; megjelenítéskor fordítunk, ha van fordítás);
   * - a kérdés azonosítója tartalomalapú: a magyar kérdésszöveg + a helyes válasz hash-e (nem a helye a fájlban);
   * - rendezvous hashing: minden kérdés pontszáma hash(hét|szint|azonosító), a legnagyobbak nyernek – egy új kérdés
   *   csak akkor kerül a sorba, ha a saját pontszáma bekerül, a többi választást nem keveri fel;
   * - az opciók sorrendje is hash(hét|szint|azonosító|opció);
   * - a futó (félbehagyott) kör a kérdés-azonosítókat és az opciósorrendet a heti.futam-ba menti, így frissítés vagy
   *   tartalomfrissítés után is ugyanott folytatódik. */
  function hu(q) { return q && q._hu ? { q: q._hu.q, options: q._hu.options, answer: q.answer, explain: q._hu.explain } : q; }
  function hid(s) { return hash(s).toString(36) + hash(s + '\u0001' + s.length).toString(36); }
  /* a magyar bank: angol felületen a buildGroups (js/teszt.js) csak a lefordított kérdéseket adná – ideiglenesen magyarra váltunk */
  function huGroups() {
    var L = S.lang; if (!L || L === 'hu') return S.testGroups();
    S.lang = 'hu';
    try { return S.testGroups(); } finally { S.lang = L; }
  }
  var poolCache = {};
  function pool(lv) {
    if (poolCache[lv]) return poolCache[lv];
    var out = [], seen = {};
    huGroups().forEach(function (g) {
      if (!S.szintek.inLevel(g, lv)) return;
      var c = lv === 'uni' && S.courseById ? S.courseById(g.id) : null, tops = {};
      g.topics.forEach(function (t) {
        tops[t.id] = t;
        t.questions.forEach(function (q) {
          var h = hu(q); if (/^g-/.test(String(q.id)) || !clear(h)) return;
          var id = 'h' + hid(String(h.q).trim() + '\u0002' + String(h.options[h.answer]).trim());
          if (seen[id]) return; seen[id] = 1;
          out.push({ id: id, q: q, g: g, t: t });
        });
      });
      if (!c || !c.terms) return;
      var terms = c.terms.filter(function (x) { return x && x.id && x.term && x.short && x.topic; });
      terms.forEach(function (x) {
        var t = tops[x.topic]; if (!t || x.short.length > 240) return;
        var nt = S.norm(x.term), cand = terms.filter(function (y) { return y !== x && S.norm(y.term) !== nt && S.norm(y.short) !== S.norm(x.short); });
        if (cand.length < 3) return;
        var id = 'gd-' + c.id + '-' + x.id; if (seen[id]) return; seen[id] = 1;
        out.push({ id: id, g: g, t: t, term: x, cand: cand,
          q: { id: id, q: S.t('Melyik fogalomra illik ez a meghatározás? „{x}”', { x: x.short }), answer: 0,
            explain: '**' + x.term + '**' + (x.en ? ' (🇬🇧 ' + x.en + ')' : '') + '. [[#/egyetem/' + c.id + '/fogalom/' + x.id + '|' + S.t('A szakszó részletes leírása →') + ']]' } });
      });
    });
    out.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    if (S.lazyReady) poolCache[lv] = out;
    return out;
  }
  /* a megjelenített (a felület nyelvén lévő) kérdés: a helyben fordított leckekvíz maga a fordítás, a kérdésbank
   * fordítása S.qTr-rel; ha nincs fordítás, a magyar – az opciók sorrendje mindig a magyaré (a helyes index onnan jön) */
  var titleCache = null;
  function titles() {
    if (titleCache) return titleCache;
    var m = {}; if (S.lang && S.lang !== 'hu') S.testGroups().forEach(function (g) { m[g.id] = g.title; g.topics.forEach(function (t) { m[g.id + '/' + t.id] = t.title; }); });
    if (S.lazyReady) titleCache = m;
    return m;
  }
  function shown(it) {
    var q = it.q;
    if (it.term || !S.lang || S.lang === 'hu' || q._hu) return q;
    var tr = S.qTr ? S.qTr(it.g.id, it.t.id, q) : null;
    return tr && tr.options && tr.options.length === q.options.length ? tr : q;
  }
  function fromLabel(it) { var tt = titles(); return (it.g.icon ? it.g.icon + ' ' : '') + (tt[it.g.id] || it.g.title) + ' – ' + (tt[it.g.id + '/' + it.t.id] || it.t.title); }
  /* egy kérdés kész formája: o = az opciók sorrendje (leckekvíznél az eredeti indexek, fogalomkérdésnél a szakszavak id-jei) */
  function build(it, o) {
    var dq = shown(it), opts;
    if (it.term) {
      var byId = {}; byId[it.term.id] = it.term; it.cand.forEach(function (y) { byId[y.id] = y; });
      if (!o.every(function (k) { return byId[k]; })) return null;
      opts = o.map(function (k) { return { t: byId[k].term, ok: k === it.term.id, k: k }; });
    } else {
      if (o.length !== dq.options.length || o.some(function (k) { return dq.options[k] == null; })) return null;
      opts = o.map(function (k) { return { t: dq.options[k], ok: k === it.q.answer, k: k }; });
    }
    return { it: it, id: it.id, o: o, dq: dq, opts: opts };
  }
  function order(key, lv, it) {
    var sc = function (k) { return hash(key + '|' + lv + '|' + it.id + '|' + k); };
    if (!it.term) return it.q.options.map(function (t, k) { return k; }).sort(function (a, b) { return sc(a) - sc(b) || a - b; });
    var all = it.cand.slice().sort(function (a, b) { return sc('d' + a.id) - sc('d' + b.id) || (a.id < b.id ? -1 : 1); });
    var same = all.filter(function (y) { return y.topic === it.term.topic; }), other = all.filter(function (y) { return y.topic !== it.term.topic; });
    var ds = [], names = {}; names[S.norm(it.term.term)] = 1;
    same.concat(other).forEach(function (y) { var n = S.norm(y.term); if (ds.length < 3 && !names[n]) { names[n] = 1; ds.push(y.id); } });
    return [it.term.id].concat(ds).sort(function (a, b) { return sc(a) - sc(b) || (a < b ? -1 : 1); });
  }
  /* a hét 10 kérdése: legfeljebb 2 ugyanabból a tantárgyból, legfeljebb 1 ugyanabból a témából */
  function ranked(key, lv) {
    return pool(lv).map(function (it) { return { it: it, h: hash(key + '|' + lv + '|' + it.id) }; })
      .sort(function (a, b) { return b.h - a.h || (a.it.id < b.it.id ? -1 : 1); }).map(function (x) { return x.it; });
  }
  function weekSet(key, lv) {
    var all = ranked(key, lv), pick = [], perG = {}, perT = {};
    for (var i = 0; i < all.length && pick.length < NQ; i++) {
      var it = all[i], tk = it.g.id + '/' + it.t.id;
      if ((perG[it.g.id] || 0) >= 2 || perT[tk]) continue;
      perG[it.g.id] = (perG[it.g.id] || 0) + 1; perT[tk] = 1; pick.push(it);
    }
    for (i = 0; i < all.length && pick.length < NQ; i++) if (pick.indexOf(all[i]) < 0) pick.push(all[i]); /* kevés tantárgy esetén */
    return pick.map(function (it) { return build(it, order(key, lv, it)); }).filter(Boolean);
  }
  /* a mentett futam kérdései (ids: [{ i: azonosító, o: opciósorrend }]); ha egy kérdés közben eltűnt a bankból,
   * a hét sorának következő, még nem szereplő kérdése lép a helyére */
  function savedSet(key, lv, ids) {
    var by = {}; pool(lv).forEach(function (it) { by[it.id] = it; });
    var out = ids.map(function (x) { var it = x && by[x.i]; return it ? build(it, Array.isArray(x.o) ? x.o : order(key, lv, it)) : null; });
    var fresh = weekSet(key, lv).concat(ranked(key, lv).map(function (it) { return build(it, order(key, lv, it)); }).filter(Boolean)), used = {};
    out.forEach(function (x) { if (x) used[x.id] = 1; });
    return out.map(function (x) {
      if (x) return x;
      for (var j = 0; j < fresh.length; j++) if (!used[fresh[j].id]) { used[fresh[j].id] = 1; return fresh[j]; }
      return null;
    }).filter(Boolean);
  }
  function idsOf(set) { return set.map(function (x) { return { i: x.id, o: x.o }; }); }

  /* ---- régi (heti-v1) sor: csak a frissítés ELŐTT elkezdett, félbehagyott körök folytatásához (a futam nem tárolt
   * azonosítókat). A felület nyelvén lévő bankból, helyfüggő azonosítóval – pontosan úgy, ahogy a kör elindult. */
  function poolV1(lv) {
    var out = [];
    S.testGroups().forEach(function (g) {
      if (!S.szintek.inLevel(g, lv)) return;
      var c = lv === 'uni' && S.courseById ? S.courseById(g.id) : null, tops = {};
      g.topics.forEach(function (t) {
        tops[t.id] = t;
        t.questions.forEach(function (q) { if (!/^g-/.test(String(q.id)) && clear(q)) out.push({ id: String(q.id || q.q), q: q, g: g, t: t }); });
      });
      if (!c || !c.terms) return;
      var terms = c.terms.filter(function (x) { return x && x.id && x.term && x.short && x.topic; });
      terms.forEach(function (x) {
        var t = tops[x.topic]; if (!t || x.short.length > 240) return;
        var nt = S.norm(x.term), cand = terms.filter(function (y) { return y !== x && S.norm(y.term) !== nt && S.norm(y.short) !== S.norm(x.short); });
        if (cand.length < 3) return;
        out.push({ id: 'gd-' + c.id + '-' + x.id, g: g, t: t, term: x, cand: cand,
          q: { id: 'gd-' + c.id + '-' + x.id, q: S.t('Melyik fogalomra illik ez a meghatározás? „{x}”', { x: x.short }), answer: 0,
            explain: '**' + x.term + '**' + (x.en ? ' (🇬🇧 ' + x.en + ')' : '') + '. [[#/egyetem/' + c.id + '/fogalom/' + x.id + '|' + S.t('A szakszó részletes leírása →') + ']]' } });
      });
    });
    out.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
    return out;
  }
  function weekSetV1(key, lv) {
    var r = rng(hash(key + '|' + lv + '|heti-v1')), all = shuf(poolV1(lv), r), pick = [], perG = {}, perT = {};
    for (var i = 0; i < all.length && pick.length < NQ; i++) {
      var it = all[i], tk = it.g.id + '/' + it.t.id;
      if ((perG[it.g.id] || 0) >= 2 || perT[tk]) continue;
      perG[it.g.id] = (perG[it.g.id] || 0) + 1; perT[tk] = 1; pick.push(it);
    }
    for (i = 0; i < all.length && pick.length < NQ; i++) if (pick.indexOf(all[i]) < 0) pick.push(all[i]);
    return pick.map(function (it) {
      var opts;
      if (it.term) {
        var same = shuf(it.cand.filter(function (y) { return y.topic === it.term.topic; }), r), other = shuf(it.cand.filter(function (y) { return y.topic !== it.term.topic; }), r);
        var ds = [], names = {}; names[S.norm(it.term.term)] = 1;
        same.concat(other).forEach(function (y) { var n = S.norm(y.term); if (ds.length < 3 && !names[n]) { names[n] = 1; ds.push(y.term); } });
        opts = [{ t: it.term.term, ok: true }].concat(ds.map(function (t) { return { t: t, ok: false }; }));
      } else opts = it.q.options.map(function (t, k) { return { t: t, ok: k === it.q.answer }; });
      return { it: it, id: it.id, dq: it.q, opts: shuf(opts, r) };
    });
  }
  var wkBonus = null; /* a futó kör hetének bónusza (hétváltáson átnyúló körnél is a kör hetéé) */
  function points(ok, ms, sec) {
    if (!ok) return 0;
    var lim = sec * 1000, f = Math.max(0, Math.min(1, (lim - ms) / (lim - 3000)));
    return BASE + Math.round((wkBonus != null ? wkBonus : curBonus()) * f / 10) * 10;
  }

  /* ---------- helyi adatok ---------- */
  function results() { var r = S.store.get('heti.eredm', {}); return r && typeof r === 'object' ? r : {}; }
  /* a szerver ellenőrzése (supabase/heti.sql) ezeket úgyis elutasítaná – egy hibás / összefésült futam se akadjon el */
  function saveResult(key, lv, o) {
    o.c = Math.max(0, Math.min(NQ, Math.round(+o.c) || 0)); o.s = Math.max(0, Math.min(MAXS, o.c * (BASE + bonusOf(key)), Math.round((+o.s || 0) / 10) * 10));
    o.ms = Math.max(0, Math.min(3600000, Math.round(+o.ms) || 0));
    var r = results(); r[key + '|' + lv] = o; S.store.set('heti.eredm', r);
  }
  function resultOf(key, lv) { return results()[key + '|' + lv] || null; }
  /* a félbehagyott éles kör SZINTENKÉNT (heti.futamok: { szint: futam }) – egy másik szinten indított kör ne törölje.
   * (A régi, egyetlen heti.futam-ot olvassuk még, ha az adott szinté.) */
  function runs() { var o = S.store.get('heti.futamok', null); return o && typeof o === 'object' ? o : {}; }
  function run(lv) {
    var r = runs()[lv]; if (r) return r;
    var old = S.store.get('heti.futam', null); return old && old.lv === lv ? old : null;
  }
  function setRun(lv, o) {
    var all = runs(); if (o) all[lv] = o; else delete all[lv]; S.store.set('heti.futamok', all);
    var old = S.store.get('heti.futam', null); if (old && old.lv === lv) S.store.set('heti.futam', null);
  }

  var BAD_EXACT = ['szar', 'szaros', 'buzi', 'pina', 'segg', 'seggfej', 'anyad', 'kurva', 'picsa', 'geci', 'fasz', 'cock', 'dick', 'cunt', 'twat', 'slut', 'whore', 'retard', 'fag', 'faggot', 'nazi', 'hitler'];
  var BAD_PART = ['fasz', 'geci', 'kurv', 'picsa', 'basz', 'bazdm', 'kocsog', 'ribanc', 'fuck', 'shit', 'bitch', 'nigg', 'cigany', 'asshole', 'motherf', 'buzik', 'pinas', 'szarh', 'hulye', 'idiota', 'nyomorek'];
  function nickProblem(s) {
    s = String(s || '').trim();
    if (s.length < 2) return S.t('Legalább 2 karakter legyen.');
    if (s.length > 20) return S.t('Legfeljebb 20 karakter lehet.');
    if (/[<>\u0000-\u001f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/.test(s)) return S.t('Ne használj különleges jeleket.');
    if (/@|https?:|www\.|\.(hu|com)\b|\d{6,}/i.test(s)) return S.t('Ne írj be e-mail-címet, linket vagy telefonszámot.');
    var all = S.norm(s).replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/\$/g, 's');
    var words = all.split(/[^a-z]+/), joined = all.replace(/[^a-z]/g, '');
    if (words.some(function (w) { return BAD_EXACT.indexOf(w) >= 0; }) || BAD_PART.some(function (p) { return joined.indexOf(p) >= 0; })) return S.t('Ez a becenév nem fér bele – válassz egy barátságosabbat!');
    return '';
  }
  var ADJ = ['Vidám', 'Okos', 'Gyors', 'Bátor', 'Csillogó', 'Fürge', 'Kíváncsi', 'Ügyes', 'Szorgos', 'Merész'];
  var ANI = ['Bagoly', 'Róka', 'Mókus', 'Delfin', 'Sas', 'Gepárd', 'Teknős', 'Hód', 'Pingvin', 'Sün'];
  function randomNick() { var r = Math.random; return ADJ[Math.floor(r() * ADJ.length)] + ANI[Math.floor(r() * ANI.length)] + Math.floor(10 + r() * 90); }
  /* láthatatlan / irányváltó jelek nélkül (a supabase/heti-2.sql ugyanezt ellenőrzi) */
  function cleanNick(v) { return String(v || '').replace(/[\u0000-\u001f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim(); }
  function nick() { return cleanNick(S.store.get('heti.nick', '') || ''); }

  /* ---------- Supabase (S.sb a js/szobak.js-ből) ---------- */
  var srv = { state: '', msg: '' }; /* '', 'offline', 'nosql', 'error', 'ok' */
  function canNet() { return !!(S.sb && S.sb.online()); }
  function isNoTable(e) { var m = String((e && (e.message || e.code || e.hint)) || ''), c = e && e.code; return c === '42P01' || c === 'PGRST205' || c === 'PGRST202' || /schema cache|does not exist|relation .* does not exist/i.test(m); }
  function withSb(cb) {
    if (!canNet()) { srv.state = 'offline'; cb(null); return; }
    S.sb.ready(function (err) { if (err) { srv.state = 'offline'; cb(null); } else cb(S.sb.client()); });
  }
  /* várakozó (még be nem küldött) eredmények beküldése – az aktuális ÉS az előző hétre is (a hétfő éjféli váltás körüli
   * türelmi időt a szerver dönti el, supabase/heti.sql); ha a szerver elutasítja (42501) és az eredmény már nem a
   * szerver szerinti aktuális hété, akkor „lejárt” (sent = 2); a szerver ellenőrzésén elbukó eredmény: sent = 3 */
  function flush(done) {
    var wk = nowWeek().key, pw = shiftKey(wk, -1), r = results(), todo = Object.keys(r).filter(function (k) { var x = r[k]; return x && (x.w === wk || x.w === pw) && x.done && !x.sent && !x.prac; });
    if (!todo.length) { done && done(); return; }
    if (!nick()) { done && done(); return; }
    withSb(function (sb) {
      if (!sb) { done && done(); return; }
      /* előbb megnézzük, létezik-e már a tábla – így nem hozunk létre fölöslegesen névtelen munkamenetet */
      sb.from(TABLE).select('id').limit(1).then(function (t) {
        if (t && t.error) { if (isNoTable(t.error)) { srv.state = 'nosql'; return 'skip'; } throw t.error; }
        return S.sb.ensureAuth().then(function () { return S.sb.syncClock ? S.sb.syncClock() : null; });
      }).then(function (st) {
        if (st === 'skip') return;
        var cur = nowWeek().key; /* a szerver órája szerint */
        return Promise.all(todo.map(function (k) {
          var x = r[k];
          return sb.from(TABLE).insert({ week: x.w, level: x.lv, nick: nick(), score: x.s, correct: x.c, time_ms: x.ms }).then(function (res) {
            var e = res && res.error, m = String((e && e.message) || '');
            if (!e || e.code === '23505' || /duplicate/i.test(m)) { x.sent = 1; srv.state = 'ok'; }
            else if (isNoTable(e)) srv.state = 'nosql';
            else if (e.code === '42501' || /row-level security/i.test(m)) {
              if (x.w !== cur) x.sent = 2; /* lejárt hét: nem küldhető be */
              else { srv.state = 'error'; srv.msg = S.sb.errText(e, 'heti'); }
            } else if (e.code === '23514' || /check constraint/i.test(m)) {
              if (/nick/i.test(m)) { srv.state = 'error'; srv.msg = S.t('A beceneved nem megengedett jelet tartalmaz – írd át, és mentsd el újra.'); }
              else x.sent = 3; /* a szerver ellenőrzése nem fogadta el – nem próbálkozunk újra */
            } else { srv.state = 'error'; srv.msg = S.sb.errText(e, 'heti'); }
          });
        }));
      }).then(function () { var all = results(); todo.forEach(function (k) { if (r[k].sent) { all[k] = r[k]; } }); S.store.set('heti.eredm', all); done && done(); },
        function (e) { srv.state = isNoTable(e) ? 'nosql' : 'error'; srv.msg = S.sb.errText(e, 'heti'); done && done(); });
    });
  }
  /* F2: a ranglista a heti_lista nézetből jön (supabase/heti-2.sql: user_id nélkül, „me” = a saját sor); ha a nézet még
   * nincs a szerveren, a régi módon a táblából (user_id alapján jelölünk). A heti-3.sql után a tábla user_id-ja nem olvasható. */
  var VIEW = 'heti_lista', useView = null;
  function topRows(sb, key, lv, n) {
    function q(t, cols) { return sb.from(t).select(cols).eq('week', key).eq('level', lv).order('score', { ascending: false }).order('time_ms', { ascending: true }).order('id', { ascending: true }).limit(n); }
    function old() { return q(TABLE, 'id,user_id,nick,score,correct,time_ms').then(function (r) { return { r: r, view: false }; }); }
    if (useView === false) return old();
    return q(VIEW, 'id,nick,score,correct,time_ms,me').then(function (r) {
      if (r && r.error && isNoTable(r.error)) { useView = false; return old(); }
      if (r && !r.error) useView = true;
      return { r: r, view: true };
    });
  }
  /* holtverseny: azonos pont és idő = azonos helyezés */
  function rankRows(rows) {
    rows.forEach(function (x, i) { var p = rows[i - 1]; x.rank = p && p.score === x.score && p.time_ms === x.time_ms ? p.rank : i + 1; });
    return rows;
  }
  function fetchBoard(key, lv, cb) {
    withSb(function (sb) {
      if (!sb) { cb(null); return; }
      Promise.all([topRows(sb, key, lv, 20), S.sb.getUid()]).then(function (a) {
        var res = a[0].r, view = a[0].view, uid = a[1];
        if (res.error) { srv.state = isNoTable(res.error) ? 'nosql' : 'error'; srv.msg = S.sb.errText(res.error, 'heti'); cb(null); return; }
        srv.state = 'ok';
        var rows = rankRows((res.data || []).map(function (x) { return { nick: x.nick, score: +x.score || 0, correct: +x.correct || 0, time_ms: +x.time_ms || 0, me: view ? x.me === true : !!uid && x.user_id === uid }; }));
        var mine = resultOf(key, lv), meIn = rows.some(function (x) { return x.me; });
        if (meIn || !mine || mine.sent !== 1 || !uid) { cb({ rows: rows }); return; }
        /* a saját helyezés a top 20 alatt: aki több pontot ért el, vagy ugyanannyit rövidebb idő alatt */
        sb.from(view ? VIEW : TABLE).select('id', { count: 'exact', head: true }).eq('week', key).eq('level', lv)
          .or('score.gt.' + (+mine.s || 0) + ',and(score.eq.' + (+mine.s || 0) + ',time_ms.lt.' + (+mine.ms || 0) + ')').then(function (c) {
            cb({ rows: rows, myRank: c && !c.error && c.count != null ? c.count + 1 : null });
          }, function () { cb({ rows: rows }); });
      }, function (e) { srv.state = 'error'; srv.msg = S.sb.errText(e, 'heti'); cb(null); });
    });
  }
  function fetchWinners(key, cb) {
    withSb(function (sb) {
      if (!sb) { cb(null); return; }
      Promise.all(LV.map(function (l) { return topRows(sb, key, l.id, 3); })).then(function (a) {
        var bad = a.filter(function (x) { return x.r.error; })[0];
        if (bad) { srv.state = isNoTable(bad.r.error) ? 'nosql' : 'error'; srv.msg = S.sb.errText(bad.r.error, 'heti'); cb(null); return; }
        cb(a.map(function (x) { return rankRows((x.r.data || []).map(function (y) { return { nick: y.nick, score: +y.score || 0, time_ms: +y.time_ms || 0 }; })); }));
      }, function () { cb(null); });
    });
  }

  /* ---------- kitűzők ---------- */
  function stats() {
    var r = results(), weeks = {}, lvByWeek = {}, perfect = false, best = 0, n = 0;
    Object.keys(r).forEach(function (k) {
      var x = r[k]; if (!x || !x.done || x.prac) return;
      n++; weeks[x.w] = 1; (lvByWeek[x.w] = lvByWeek[x.w] || {})[x.lv] = 1;
      if (x.c === NQ) perfect = true; if (x.s > best) best = x.s;
    });
    var ks = Object.keys(weeks).map(mondayOfKey).filter(function (m) { return m != null; }).sort(function (a, b) { return a - b; });
    var maxRun = 0, cur = 0;
    ks.forEach(function (m, i) { cur = i && m - ks[i - 1] === 7 * DAY ? cur + 1 : 1; if (cur > maxRun) maxRun = cur; });
    var wk = nowWeek().key, s = weeks[wk] ? wk : shiftKey(wk, -1), streak = 0;
    while (weeks[s]) { streak++; s = shiftKey(s, -1); }
    return { n: n, perfect: perfect, best: best, maxRun: maxRun, streak: streak, all3: Object.keys(lvByWeek).some(function (w) { return Object.keys(lvByWeek[w]).length >= 3; }), top: !!S.store.get('heti.top20', 0) };
  }
  function badges(st) {
    return [
      { ico: '🌱', t: S.t('Első kihívás'), d: S.t('Teljesítsd az első heti kihívást.'), on: st.n >= 1 },
      { ico: '🎯', t: S.t('Hibátlan 10/10'), d: S.t('Mind a 10 kérdésre helyesen válaszolsz egy éles körben.'), on: st.perfect },
      { ico: '⚡', t: S.t('Villám'), d: S.t('Legalább 9 000 pont egy éles körben.'), on: st.best >= 9000 },
      { ico: '🔥', t: S.t('3 hét egymás után'), d: S.t('Három egymást követő héten játszol.'), on: st.maxRun >= 3 },
      { ico: '🌟', t: S.t('10 hét egymás után'), d: S.t('Tíz egymást követő héten játszol.'), on: st.maxRun >= 10 },
      { ico: '🎓', t: S.t('Mindhárom szint'), d: S.t('Egy héten mindhárom szint kihívását teljesíted.'), on: st.all3 },
      { ico: '📅', t: S.t('Kitartó'), d: S.t('Összesen 10 éles kör.'), on: st.n >= 10 },
      { ico: '🏅', t: S.t('Top 20'), d: S.t('Bekerülsz egy heti ranglista első 20 helyezettje közé.'), on: st.top }
    ];
  }

  /* más modulok / ellenőrzés számára: S.hetiKihivas.set('2026-W51', 'alt') → a hét 10 kérdése */
  S.hetiKihivas = { week: nowWeek, set: weekSet, pool: pool, key: function (ms) { var p = budParts(ms); return weekOfDay(Date.UTC(p.y, p.m - 1, p.d)).key; } };

  function badgeHtml(st) {
    return badges(st).map(function (b) {
        return '<div class="hk-badge' + (b.on ? ' on' : '') + '" title="' + esc(b.d) + '"><span class="hk-badge-ico" aria-hidden="true">' + b.ico + '</span><b>' + esc(b.t) + '</b><small>' + esc(b.d) + '</small>' + (b.on ? '<span class="hk-sr">' + S.t('(megszerezve)') + '</span>' : '<span class="hk-sr">' + S.t('(még nincs meg)') + '</span>') + '</div>';
    }).join('');
  }

  /* ---------- oldal ---------- */
  function crumbs(last) {
    return '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span>' + (last ? '<a href="#/heti">' + S.t('Heti kihívás') + '</a><span>›</span><span>' + esc(last) + '</span>' : '<span>' + S.t('Heti kihívás') + '</span>') + '</nav>';
  }
  function alive(main, at) { return main.isConnected && location.hash === at; }

  S.addRoute('heti', { title: S.t('Heti kihívás'), nav: '', page: function (main) {
    var at = location.hash;
    if (!S.lazyReady && S.need) {
      main.innerHTML = crumbs() + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Kérdések betöltése…') + '</div>';
      S.need(function () { if (alive(main, at)) hub(main, at); });
      return true;
    }
    hub(main, at);
    return true;
  } });

  function hub(main, at) {
    var wk = nowWeek(), prev = shiftKey(wk.key, -1), st = stats();
    var tab = S.store.get('heti.tab', S.level === 'egyetem' ? 'uni' : 'alt');
    var sugg = nick() || S.store.get('heti.nickjav', '');
    if (!sugg) { sugg = randomNick(); S.store.set('heti.nickjav', sugg); }
    /* lejárt hét futamai: a mind a 10 kérdésre megválaszolt (de az „Eredmény” gombig el nem jutott) kör eredményként megmarad */
    LV.forEach(function (l) {
      var f = run(l.id); if (!f || f.w === wk.key) return;
      var a = Array.isArray(f.ans) ? f.ans.slice(0, NQ) : [];
      if (a.length >= NQ && !resultOf(f.w, l.id)) saveResult(f.w, l.id, { w: f.w, lv: l.id, s: a.reduce(function (x, y) { return x + (+y.p || 0); }, 0), c: a.filter(function (y) { return y.ok; }).length, ms: a.reduce(function (x, y) { return x + (+y.ms || 0); }, 0), d: Date.now(), done: 1, sent: 0 });
      setRun(l.id, null);
    });
    main.innerHTML = crumbs() + '<h1>' + S.t('🏆 Heti kihívás') + '</h1>' +
      '<p class="lead">' + S.t('Minden héten 10 új kérdés szintenként – és mindenki ugyanazt kapja. Szintenként egyszer játszhatsz élesben; utána gyakorolhatsz, de az már nem számít a ranglistán.') + '</p>' +
      '<div class="hk-week card pad"><div><b>📅 ' + esc(weekLabel(wk.key)) + '</b><br><small class="muted">⏳ ' + esc(leftText(wk.left)) + S.t(' – vasárnap éjfélkor jön az új sor.') + '</small></div>' +
      (st.streak ? '<div class="hk-streak" title="' + esc(S.t('Egymást követő hetek')) + '">🔥 ' + S.t('{n} hét sorozat', { n: st.streak }) + '</div>' : '') + '</div>' +
      '<div class="hk-levels">' + LV.map(function (l) {
        var r = resultOf(wk.key, l.id), fr = run(l.id), going = fr && fr.w === wk.key && !(r && r.done);
        return '<div class="hk-lv card pad' + (r && r.done ? ' done' : '') + '"><div class="hk-lv-ico" aria-hidden="true">' + l.ico + '</div><h2>' + esc(l.t) + '</h2>' +
          (r && r.done ? '<p class="hk-lv-score"><b>' + num(r.s) + '</b> ' + S.t('pont') + '<br><small class="muted">' + S.t('{c}/10 helyes · {s} mp', { c: r.c, s: Math.round(r.ms / 1000) }) + '</small></p>' +
            '<p class="hk-lv-st muted">' + (r.sent === 2 ? S.t('⌛ Nem került fel (lejárt a hét)') : r.sent === 3 ? S.t('⚠️ A szerver nem fogadta el az eredményt') : r.sent ? S.t('✔ Beküldve a ranglistára') : S.t('⏳ Beküldésre vár')) + '</p>' +
            '<div class="hk-lv-btns"><button type="button" class="btn" data-prac="' + l.id + '">' + S.t('🔁 Gyakorlás') + '</button><button type="button" class="btn" data-tab="' + l.id + '">' + S.t('📊 Ranglista') + '</button></div>'
          : '<p class="muted">' + S.t('10 kérdés · {s} mp kérdésenként', { s: l.sec }) + '</p>' +
            '<div class="hk-lv-btns"><button type="button" class="btn primary" data-go="' + l.id + '">' + (going ? S.t('▶ Folytatás ({i}. kérdéstől)', { i: Math.min(NQ, Math.max(fr.seen || 0, fr.ans.length) + 1) }) : S.t('▶ Éles kör indítása')) + '</button></div>') + '</div>';
      }).join('') + '</div>' +
      '<details class="hk-rules card pad"><summary>' + S.t('ℹ️ Hogyan működik a pontozás?') + '</summary><ul>' +
      '<li>' + S.t('Helyes válasz: <b>800 pont</b>, plusz legfeljebb <b>{b} gyorsasági bónusz</b> – a pontosság számít a legtöbbet; minél hamarabb válaszolsz, annál több bónusz jár (az első 3 mp-ben a teljes).', { b: curBonus() }) + '</li>' +
      '<li>' + S.kattintas.RULE + ' ' + S.t('A pontot az utolsó kijelölésed idejével számoljuk, így a várakozás nem büntet.') + '</li>' +
      '<li>' + S.t('Rossz válasz vagy lejárt idő: 0 pont. Egy hét egy szintjén legfeljebb <b>{m} pont</b> szerezhető.', { m: num(NQ * (BASE + curBonus())) }) + '</li>' +
      '<li>' + S.t('Az éles kör félbe is hagyható, és később folytatható – de a közben elhagyott kérdés 0 pontot ér.') + '</li>' +
      '<li>' + S.t('Holtversenynél a gyorsabb (rövidebb összidő) áll előrébb.') + '</li></ul></details>' +
      '<section class="hk-sec"><h2>' + S.t('📊 Ranglista – ezen a héten') + '</h2>' +
      '<div class="hk-tabs" role="tablist">' + LV.map(function (l) { return '<button type="button" role="tab" class="chip hk-tab' + (l.id === tab ? ' on' : '') + '" aria-selected="' + (l.id === tab) + '" data-tab="' + l.id + '">' + l.ico + ' ' + esc(l.t) + '</button>'; }).join('') + '</div>' +
      '<div class="hk-nick card pad"><label for="hk-nick"><b>' + S.t('A beceneved a ranglistán') + '</b></label><div class="hk-nick-row"><input id="hk-nick" maxlength="20" autocomplete="off" value="' + esc(sugg) + '" placeholder="' + esc(S.t('pl. VidámBagoly27')) + '">' +
      '<button type="button" class="btn" id="hk-rnd" title="' + esc(S.t('Véletlen becenév')) + '">🎲</button><button type="button" class="btn primary" id="hk-save">' + S.t('Mentés') + '</button></div>' +
      '<small class="muted" id="hk-nick-msg">' + (nick() ? '' : S.t('Ezt a becenevet sorsoltuk neked – átírhatod. ')) + S.t('Ne a valódi neved írd be – találj ki egy becenevet! Mindenki ezt látja a ranglistán.') + '</small></div>' +
      '<div id="hk-board" class="hk-board" aria-live="polite"></div></section>' +
      '<section class="hk-sec"><h2>' + S.t('🥇 Az előző hét győztesei') + '</h2><p class="muted">' + esc(weekLabel(prev)) + '</p><div id="hk-win"></div></section>' +
      '<section class="hk-sec"><h2>' + S.t('🎖️ Kitűzőid') + '</h2><div class="hk-badges">' + badgeHtml(st) + '</div></section>' +
      '<section class="hk-sec"><h2>' + S.t('🗓️ Korábbi heteid') + '</h2>' + history(wk.key) + '</section>';

    main.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { play(main, b.getAttribute('data-go'), false); }); });
    main.querySelectorAll('[data-prac]').forEach(function (b) { b.addEventListener('click', function () { play(main, b.getAttribute('data-prac'), true); }); });
    main.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        tab = b.getAttribute('data-tab'); S.store.set('heti.tab', tab);
        main.querySelectorAll('.hk-tab').forEach(function (x) { var on = x.getAttribute('data-tab') === tab; x.classList.toggle('on', on); x.setAttribute('aria-selected', String(on)); });
        board();
        if (!b.classList.contains('hk-tab')) { var sec = main.querySelector('.hk-tabs'); if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
    });
    var inp = main.querySelector('#hk-nick'), msg = main.querySelector('#hk-nick-msg');
    main.querySelector('#hk-rnd').addEventListener('click', function () { inp.value = randomNick(); inp.focus(); });
    main.querySelector('#hk-save').addEventListener('click', function () {
      var v = cleanNick(inp.value), p = nickProblem(v);
      msg.classList.toggle('hk-err', !!p);
      if (p) { msg.textContent = p; return; }
      S.store.set('heti.nick', v); inp.value = v; msg.textContent = S.t('✔ Elmentve. A már beküldött eredményeidnél a régi név marad.');
      flush(function () { if (alive(main, at)) board(); });
    });

    function statusCard() {
      if (srv.state === 'nosql') return '<div class="card pad hk-note">🛠️ <b>' + S.t('A közös ranglista még nem érhető el') + '</b><br><span class="muted">' + S.t('Hamarosan indul. Addig az eredményeid itt, a készülékeden gyűlnek, és amint a ranglista elindul, az aktuális heti eredményed automatikusan felkerül.') + '</span></div>';
      if (srv.state === 'error') return '<div class="card pad hk-note">⚠️ ' + esc(srv.msg || S.t('A ranglista most nem tölthető be.')) + '</div>';
      return '<div class="card pad hk-note">📡 <b>' + S.t('A ranglistához internet kell') + '</b><br><span class="muted">' + S.t('Nyisd meg a https://mitudi.hu oldalon. Az eredményeid itt, a készülékeden addig is megmaradnak.') + '</span></div>';
    }
    function localRow(r) { return r && r.done ? '<p class="muted hk-mine">' + S.t('A te eredményed ezen a szinten: <b>{s} pont</b> ({c}/10).', { s: num(r.s), c: r.c }) + '</p>' : ''; }
    function board() {
      var box = main.querySelector('#hk-board'), lvl = tab, mine = resultOf(wk.key, lvl);
      box.innerHTML = '<p class="muted"><span class="spin"></span> ' + S.t('Ranglista betöltése…') + '</p>';
      fetchBoard(wk.key, lvl, function (d) {
        if (!alive(main, at) || tab !== lvl) return;
        if (!d) { box.innerHTML = statusCard() + localRow(mine); return; }
        var meRow = d.rows.filter(function (x) { return x.me; })[0];
        /* 🏅 Top 20: csak ha legalább 20 játékos van (különben az „első 20” semmit sem jelent) */
        if (meRow && d.rows.length >= 20 && !S.store.get('heti.top20', 0)) { S.store.set('heti.top20', 1); var bx = main.querySelector('.hk-badges'); if (bx) bx.innerHTML = badgeHtml(stats()); }
        box.innerHTML = (d.rows.length ? '<ol class="hk-list">' + d.rows.map(function (x) {
          var me = x.me, rk = x.rank;
          return '<li class="hk-row' + (me ? ' me' : '') + (rk <= 3 ? ' top' + rk : '') + '"><span class="hk-rank">' + (rk <= 3 ? ['🥇', '🥈', '🥉'][rk - 1] : rk + '.') + '</span><span class="hk-name">' + esc(x.nick) + (me ? ' <small>' + S.t('(te)') + '</small>' : '') + '</span>' +
            '<span class="hk-pts"><b>' + num(x.score) + '</b><small>' + x.correct + '/10 · ' + Math.round(x.time_ms / 1000) + ' mp</small></span></li>';
        }).join('') + '</ol>' : '<p class="muted">' + S.t('Ezen a héten még senki sem játszott ezen a szinten – légy te az első!') + '</p>') +
          (!meRow && d.myRank ? '<p class="hk-myrank">' + S.t('A te helyezésed: <b>{n}.</b> ({s} pont)', { n: d.myRank, s: num(mine.s) }) + '</p>' : '') +
          (!meRow && mine && mine.done && !mine.sent ? '<p class="muted">' + (nick() ? S.t('⏳ Az eredményed beküldésre vár.') : S.t('💡 Adj meg egy becenevet, és az eredményed felkerül a ranglistára.')) + '</p>' : '');
      });
    }
    function winners() {
      var box = main.querySelector('#hk-win');
      fetchWinners(prev, function (a) {
        if (!alive(main, at)) return;
        if (!a) {
          var loc = LV.map(function (l) { var r = resultOf(prev, l.id); return r && r.done ? '<li>' + l.ico + ' ' + esc(l.t) + ': <b>' + num(r.s) + '</b> ' + S.t('pont') + '</li>' : ''; }).join('');
          box.innerHTML = '<p class="muted">' + (srv.state === 'nosql' ? S.t('A győzteseket a közös ranglista indulása után mutatjuk.') : S.t('A győztesek listájához internet kell.')) + '</p>' + (loc ? '<p>' + S.t('A te előző heti eredményeid:') + '</p><ul>' + loc + '</ul>' : '');
          return;
        }
        box.innerHTML = '<div class="hk-win">' + LV.map(function (l, i) {
          var rows = a[i];
          return '<div class="card pad"><h3>' + l.ico + ' ' + esc(l.t) + '</h3>' + (rows.length ? '<ol class="hk-podium">' + rows.map(function (x, j) {
            return '<li>' + (['🥇', '🥈', '🥉'][x.rank - 1] || x.rank + '.') + ' <b>' + esc(x.nick) + '</b> <span class="muted">' + num(x.score) + '</span></li>'; }).join('') + '</ol>' : '<p class="muted">' + S.t('Nem volt játékos.') + '</p>') + '</div>';
        }).join('') + '</div>';
      });
    }
    flush(function () { if (alive(main, at)) { board(); winners(); } });
  }
  function history(cur) {
    var r = results(), rows = {};
    Object.keys(r).forEach(function (k) { var x = r[k]; if (x && x.done && !x.prac && x.w !== cur) (rows[x.w] = rows[x.w] || {})[x.lv] = x; });
    var ws = Object.keys(rows).sort().reverse().slice(0, 12);
    if (!ws.length) return '<p class="muted">' + S.t('Itt látod majd a korábbi hetek eredményeit.') + '</p>';
    return '<div class="hk-hist-wrap"><table class="hk-hist"><thead><tr><th>' + S.t('Hét') + '</th>' + LV.map(function (l) { return '<th title="' + esc(l.t) + '">' + l.ico + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ws.map(function (w) { return '<tr><td>' + esc(weekLabel(w)) + '</td>' + LV.map(function (l) { var x = rows[w][l.id]; return '<td>' + (x ? num(x.s) + '<small> · ' + x.c + '/10</small>' : '–') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }

  /* ---------- játék ---------- */
  var playN = 0;
  function play(main, lvId, prac) {
    var l = lvById(lvId), wk = nowWeek(), key = wk.key, at = location.hash, qs, ids = null;
    wkBonus = bonusOf(key);
    var my = ++playN; /* ha közben új kör indul (pl. ki- és visszanavigálás), a régi kör figyelői, időzítői leállnak */
    var fr = !prac && run(lvId), ans = [], tm = null, t0 = 0, locked = false, note = '', w = null, KV = S.kattintas;
    if (!prac && resultOf(key, l.id) && resultOf(key, l.id).done) prac = true;
    var resume = !prac && fr && fr.w === key && fr.lv === l.id;
    /* folytatásnál a futamba mentett kérdések és opciósorrend; a frissítés előtt indult (azonosító nélküli) körnél a régi sor */
    if (resume && Array.isArray(fr.ids) && fr.ids.length) { qs = savedSet(key, l.id, fr.ids); ids = idsOf(qs); }
    else if (resume) qs = weekSetV1(key, l.id);
    else { qs = weekSet(key, l.id); ids = idsOf(qs); }
    if (qs.length < NQ) { alert(S.t('Ehhez a szinthez most kevés a kérdés.')); return; }
    if (resume) {
      ans = (fr.ans || []).slice(0, NQ); /* egy összefésült / sérült futam se adjon 10-nél több választ */
      if (fr.seen > ans.length && ans.length < NQ) { ans.push({ ok: 0, p: 0, ms: l.sec * 1000 }); note = S.t('Az előző alkalommal félbehagyott kérdés 0 pontot ért.'); }
    } else if (!prac) {
      if (!confirm(S.t('Indul az éles kör: 10 kérdés, kérdésenként {s} mp. Ezen a héten ezen a szinten csak ez számít. Kezdhetjük?', { s: l.sec }))) return;
      ans = [];
    }
    function saveRun(seen) { var o = { w: key, lv: l.id, ans: ans, seen: seen }; if (ids) o.ids = ids; setRun(l.id, o); }
    function live() { return my === playN && alive(main, at); }
    if (!prac) saveRun(ans.length);
    var i = ans.length;
    function total() { return ans.reduce(function (a, x) { return a + x.p; }, 0); }
    function stopT() { if (tm) { clearInterval(tm); tm = null; } }
    function show() {
      if (!live()) { stopT(); return; }
      if (i >= NQ) return end();
      var x = qs[i]; locked = false;
      if (!prac) saveRun(i + 1);
      main.innerHTML = '<div class="hk-play card pad"><div class="hk-top"><span class="chip">' + l.ico + ' ' + esc(l.t) + (prac ? ' · ' + S.t('gyakorlás') : '') + '</span><span class="muted">' + (i + 1) + ' / ' + NQ + '</span><span class="hk-sum">' + num(total()) + ' ' + S.t('pont') + '</span></div>' +
        (note ? '<p class="muted hk-note2">' + esc(note) + '</p>' : '') +
        '<div class="hk-timer" aria-hidden="true"><i></i></div><p class="hk-secs muted" aria-live="off"></p>' +
        '<p class="hk-q"' + (x.dq === x.it.q && !x.dq._hu && !x.it.term && S.huAttr ? S.huAttr(x.dq) : '') + '>' + S.inline(String(x.dq.q)) + '</p><small class="muted hk-from">' + esc(fromLabel(x.it)) + '</small>' +
        '<div class="hk-opts">' + x.opts.map(function (o, k) { return '<button type="button" class="hk-opt" data-k="' + k + '"><span class="hk-key">' + 'ABCD'.charAt(k) + '</span><span>' + S.inline(String(o.t)) + '</span></button>'; }).join('') + '</div>' +
        '<div class="hk-fb" aria-live="polite"></div><p class="hk-quit"><button type="button" class="btn sm" id="hk-quit">' + (prac ? S.t('✕ Kilépés') : S.t('⏸ Szünet (később folytatható)')) + '</button></p></div>';
      note = '';
      w = KV.win({ buttons: function () { return main.querySelectorAll('.hk-opt'); }, commit: function (k, a) { if (live()) answer(k, a); } });
      main.querySelectorAll('.hk-opt').forEach(function (b) { b.addEventListener('click', function () { if (!locked) w.tap(+b.dataset.k); }); });
      main.querySelector('#hk-quit').addEventListener('click', function () {
        stopT();
        if (!prac && !locked) { if (!confirm(S.t('Ha most kilépsz, ez a kérdés 0 pontot ér. Biztosan?'))) { tick(); return; } }
        if (w) w.stop();
        location.hash = '#/heti'; if (location.hash === at) hub(main, at);
      });
      var bar = main.querySelector('.hk-timer i'), secs = main.querySelector('.hk-secs');
      t0 = Date.now();
      function tick() {
        stopT();
        tm = setInterval(function () {
          if (!live()) { stopT(); return; }
          var left = Math.max(0, l.sec * 1000 - (Date.now() - t0));
          bar.style.width = (left / (l.sec * 10)) + '%';
          bar.parentNode.classList.toggle('low', left < 5000);
          secs.textContent = S.t('{s} mp', { s: Math.ceil(left / 1000) }) + (left > 0 ? ' · ' + S.t('most: {p} pont', { p: num(points(true, Date.now() - t0, l.sec)) }) : '');
          if (left <= 0) { if (!w.flush()) answer(-1); }
        }, 200);
      }
      tick();
    }
    function onKey(e) {
      if (!live()) { document.removeEventListener('keydown', onKey); if (w && my !== playN) w.stop(); return; }
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase());
      if (k >= 0 && !locked && main.querySelector('.hk-opt')) { e.preventDefault(); w.tap(k); }
      else if (e.key === 'Enter' && !locked && w && w.pending() != null) { e.preventDefault(); w.flush(); }
      else if ((e.key === 'Enter' || e.key === ' ') && locked) { var n = main.querySelector('#hk-next'); if (n) { e.preventDefault(); n.click(); } }
    }
    document.addEventListener('keydown', onKey);
    function answer(k, a) {
      if (locked) return; locked = true; stopT(); if (w) w.stop();
      var x = qs[i], ms = Math.max(0, Math.min(l.sec * 1000, (a || Date.now()) - t0)), ok = k >= 0 && x.opts[k].ok, p = points(ok, ms, l.sec);
      KV.mark(main.querySelectorAll('.hk-opt'), null);
      ans.push({ ok: ok ? 1 : 0, p: p, ms: ms, k: k });
      if (!prac) saveRun(ans.length);
      /* a 10. válasznál azonnal eredmény: ha az „Eredmény 🏁” gombot már nem nyomja meg, akkor se vesszen el */
      if (!prac && ans.length >= NQ) saveResult(key, l.id, { w: key, lv: l.id, s: total(), c: ans.filter(function (y) { return y.ok; }).length, ms: ans.reduce(function (q, y) { return q + y.ms; }, 0), d: Date.now(), done: 1, sent: 0 });
      if (!prac && S.srsRecord) S.srsRecord(x.dq.options && !x.it.term ? x.dq : { id: x.it.q.id, q: x.dq.q, options: x.opts.map(function (o) { return o.t; }), answer: x.opts.map(function (o) { return o.ok; }).indexOf(true), explain: x.dq.explain }, ok, { label: fromLabel(x.it).replace(/^\S+\s/, ''), href: x.it.t.href });
      main.querySelectorAll('.hk-opt').forEach(function (b) { var kk = +b.dataset.k; b.disabled = true; if (x.opts[kk].ok) b.classList.add('ok'); else if (kk === k) b.classList.add('bad'); });
      var fb = main.querySelector('.hk-fb');
      fb.innerHTML = '<div class="hk-fb-in ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✔ <b>+' + num(p) + ' ' + S.t('pont') + '</b>' : k < 0 ? '⏰ <b>' + S.t('Lejárt az idő.') + '</b>' : '✘ <b>' + S.t('Nem ez a helyes.') + '</b>') +
        (x.dq.explain ? '<div class="hk-exp">' + S.inline(String(x.dq.explain)) + '</div>' : '') + '</div>' +
        '<p><button type="button" class="btn primary" id="hk-next">' + (i + 1 < NQ ? S.t('Következő →') : S.t('Eredmény 🏁')) + '</button></p>';
      main.querySelector('.hk-sum').textContent = num(total()) + ' ' + S.t('pont');
      var nb = main.querySelector('#hk-next'); nb.addEventListener('click', function () { i++; show(); });
      try { nb.focus({ preventScroll: true }); } catch (e) { /* régi böngésző */ }
      var fbb = main.querySelector('.hk-fb'); if (fbb && fbb.scrollIntoView && window.innerWidth < 700) fbb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function end() {
      stopT(); document.removeEventListener('keydown', onKey);
      var s = total(), c = ans.filter(function (x) { return x.ok; }).length, ms = ans.reduce(function (a, x) { return a + x.ms; }, 0);
      if (!prac && !nick()) S.store.set('heti.nick', S.store.get('heti.nickjav', '') || randomNick());
      if (!prac) { saveResult(key, l.id, { w: key, lv: l.id, s: s, c: c, ms: ms, d: Date.now(), done: 1, sent: 0 }); setRun(l.id, null); }
      if (S.logActivity) S.logActivity('game', 'heti');
      var txt = S.t('🏆 Heti kihívás ({w}, {l}): {s} pont, {c}/10 helyes. Te mennyit érsz el?', { w: weekLabel(key), l: l.t, s: num(s), c: c });
      main.innerHTML = crumbs(S.t('Eredmény')) + '<div class="card pad hk-end"><div class="hk-end-ico" aria-hidden="true">' + (c === NQ ? '🎯' : s >= 7000 ? '🏆' : s >= 4000 ? '👏' : '💪') + '</div>' +
        '<h1>' + num(s) + ' ' + S.t('pont') + '</h1><p>' + S.t('{c}/10 helyes válasz · {t} mp', { c: c, t: Math.round(ms / 1000) }) + '</p>' +
        '<div class="hk-dots" aria-label="' + esc(S.t('Válaszaid')) + '">' + ans.map(function (x, j) { return '<span class="' + (x.ok ? 'ok' : 'bad') + '" title="' + (j + 1) + '. ' + (x.ok ? '+' + x.p : '0') + '">' + (x.ok ? '✔' : '✘') + '</span>'; }).join('') + '</div>' +
        (prac ? '<p class="muted">' + S.t('Ez gyakorlás volt – nem számít bele a ranglistába.') + '</p>' : '<p class="muted" id="hk-sendst">' + S.t('Beküldés…') + '</p>') +
        '<div class="hk-hib" id="hk-hib"></div>' +
        '<textarea readonly class="hk-share">' + esc(txt) + '</textarea>' +
        '<p class="hk-end-btns"><button type="button" class="btn" id="hk-copy">' + S.t('📋 Másolás') + '</button>' + (navigator.share ? '<button type="button" class="btn" id="hk-shr">' + S.t('📤 Megosztás') + '</button>' : '') +
        '<a class="btn primary" href="#/heti">' + S.t('📊 Vissza a ranglistához') + '</a></p></div>';
      main.querySelector('#hk-copy').addEventListener('click', function () { var t = main.querySelector('.hk-share'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } this.textContent = S.t('✓ Másolva'); });
      var sh = main.querySelector('#hk-shr'); if (sh) sh.addEventListener('click', function () { navigator.share({ text: txt }).catch(function () {}); });
      /* ❌ Ezeket rontottad el (a Mai ismétlésbe az éles körben már a válaszkor bekerültek) */
      S.hibalista(main.querySelector('#hk-hib'), ans.map(function (r, j) {
        var x = qs[j]; if (r.ok || !x) return null;
        return { q: x.dq.q, o: x.opts.map(function (o) { return o.t; }), a: x.opts.map(function (o) { return o.ok; }).indexOf(true), x: x.dq.explain || '', your: r.k == null ? -1 : r.k };
      }).filter(Boolean), { srs: !prac });
      if (!prac) flush(function () {
        var el = main.querySelector('#hk-sendst'); if (!el) return;
        var r = resultOf(key, l.id);
        el.textContent = r && r.sent === 1 ? S.t('✔ Beküldve a ranglistára.') : r && r.sent === 3 ? S.t('⚠️ A szerver nem fogadta el az eredményt – itt, a készülékeden megmarad.') : !nick() ? S.t('💡 Adj meg egy becenevet a ranglista fölött, és az eredményed felkerül.') : srv.state === 'nosql' ? S.t('A közös ranglista még nem érhető el – az eredményed itt, a készülékeden megmarad, és később automatikusan felkerül.') : S.t('Az eredményed itt, a készülékeden elmentve; internetkapcsolattal (mitudi.hu) felkerül a ranglistára.');
      });
    }
    show();
  }
})();
