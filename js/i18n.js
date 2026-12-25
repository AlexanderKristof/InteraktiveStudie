/* MiTudi – 🌍 többnyelvűség (1. lépés: nyelvi alap).
 *
 * Döntések (lásd a TERVEK.md „Többnyelvű MiTudi” szakaszát):
 *  - A KULCS MAGA A MAGYAR SZÖVEG:  S.t('Kezdőlap')  →  magyarul 'Kezdőlap', angolul 'Home'.
 *    Így a meglévő kód kis módosítással átáll (egy szöveget csak be kell csomagolni), a magyar
 *    alapértelmezés automatikus (ha nincs fordítás, a magyar jelenik meg), és a kód olvasható marad.
 *    Változók: S.t('{n} lecke', { n: 5 }). Többes szám: az angol érték lehet { one: '…', other: '…' } (az n alapján).
 *  - Nyelvi fájlok: lang/en.js → S.addLang('en', { 'magyar szöveg': 'English text', … }). A magyar a kódban van.
 *    A szótár csak a választott nyelven töltődik le (document.write a feldolgozás közben, így file://-ról is megy).
 *  - A nyelv a tárolóból jön (S.store 'lang'); első látogatáskor a böngésző nyelvéből (navigator.languages).
 *    A linkekben opcionális előtag: #/en/… vagy #/hu/… – ez beállítja a nyelvet, majd az előtag nélküli címre lép.
 *    (Nem írjuk át az összes belső linket: a több ezer href="#/…" így változatlan marad.)
 *  - Nyelvváltáskor az oldal újratöltődik (a tartalomfordítás a betöltéskor kerül a magyar adatszerkezetre).
 *  - Tartalom: data/en/<tipus>/<id>.js → STUDIE.addTr('en', 'subject' | 'model' | 'facts', id, {…}), lusta betöltéssel
 *    (data-lazy="en" csoport, csak angol nyelven töltődik le). A nem lefordított rész magyarul, „🇭🇺 not yet translated”
 *    jelzéssel, lang="hu" jelöléssel jelenik meg.
 *  - Biztonsági háló: angol nyelven egy DOM-figyelő a még nem átállított fájlok PONTOSAN egyező felületi
 *    szövegeit (szövegcsomópont, placeholder, title, aria-label) is lefordítja a szótárból. A lang="hu" részekhez nem nyúl. */
(function () {
  'use strict';
  var S = window.STUDIE;
  var doc = typeof document !== 'undefined' ? document : null;
  var nav = typeof navigator !== 'undefined' ? navigator : null;

  /* [kód, saját név, zászló, locale, beszédszintézis nyelve] */
  S.LANGS = [['hu', 'Magyar', '🇭🇺', 'hu-HU', 'hu-HU'], ['en', 'English', '🇬🇧', 'en-GB', 'en-GB']];
  S.dicts = {};
  S.tMissing = {};
  function langRow(c) { return S.LANGS.filter(function (l) { return l[0] === c; })[0]; }
  S.isLangGroup = function (g) { return !!langRow(g) && g !== 'hu'; };

  /* ---------- a nyelv megállapítása ---------- */
  function detect() {
    if (!nav) return 'hu';
    var ua = nav.userAgent || '';
    /* keresőrobotok és automatizált böngészők: magyar alapértelmezés (a magyar keresőtalálatok és a tesztek miatt) */
    if (nav.webdriver || /bot|crawl|spider|slurp|lighthouse|inspectiontool/i.test(ua)) return 'hu';
    var list = (nav.languages && nav.languages.length ? nav.languages : [nav.language || 'hu']).map(function (x) { return String(x).toLowerCase(); });
    if (list.some(function (x) { return x.indexOf('hu') === 0; })) return 'hu';
    try { if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Budapest') return 'hu'; } catch (e) { /* régi böngésző */ }
    return 'en';
  }
  var hashLang = null;
  if (doc && typeof location !== 'undefined') {
    var hm = /^#\/(hu|en)(?=\/|$|\?)/.exec(location.hash || '');
    if (hm) {
      hashLang = hm[1];
      S.store.set('lang', hashLang);
      var rest = location.hash.slice(hm[0].length) || '/';
      if (rest.charAt(0) === '?') rest = '/' + rest;
      try { history.replaceState(null, '', location.pathname + location.search + '#' + rest); } catch (e) { location.hash = '#' + rest; }
    }
  }
  var saved = S.store.get('lang', null);
  S.langAuto = !saved;
  /* az angol egyfájlos változat (tools/build-single.js) alapértelmezett nyelve: window.MITUDI_DEFAULT_LANG */
  var preset = typeof window !== 'undefined' && window.MITUDI_DEFAULT_LANG;
  S.lang = langRow(saved) ? saved : langRow(preset) ? preset : detect();
  if (!saved && langRow(preset)) S.langAuto = false;
  var row = langRow(S.lang) || S.LANGS[0];
  S.locale = row[3];
  S.speechLang = row[4];

  /* a szótár betöltése (csak a választott nyelvé) – a feldolgozás közben, szinkron módon */
  /* az egyfájlos változatban a szótár beágyazva jön közvetlenül ez után a fájl után (window.MITUDI_INLINE_LANGS) */
  var inlineLangs = (typeof window !== 'undefined' && window.MITUDI_INLINE_LANGS) || [];
  if (S.lang !== 'hu' && doc && doc.readyState === 'loading' && !S.dicts[S.lang] && inlineLangs.indexOf(S.lang) < 0) {
    var cur = doc.currentScript && doc.currentScript.getAttribute('src');
    var base = cur ? cur.replace(/js\/i18n\.js.*$/, '') : '';
    /* ⚡ csak a „mag” szótár (felület, kezdőlap, menü); a modulok darabjai a modullal együtt jönnek (js/lazy.js, tools/en-split.js) */
    doc.write('<script src="' + base + 'lang/' + S.lang + '/mag.js"><\/script>');
  }

  /* ---------- fordítás ---------- */
  var tpls = null; /* {változós} kulcsok a DOM-hálóhoz */
  S.addLang = function (code, map) {
    var d = S.dicts[code] = S.dicts[code] || {}, fresh = [];
    Object.keys(map).forEach(function (k) { if (!HAS.call(d, k)) fresh.push(k); d[k] = map[k]; });
    /* a szótár darabokban érkezik (js/lazy.js): a már felépített mintalistához csak az új kulcsok kerülnek */
    if (tpls && code === S.lang) addTpls(fresh, d); else if (code === S.lang) tpls = null;
  };
  function fill(s, vars) {
    return !vars ? s : String(s).replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m; });
  }
  /* Szegmensenkénti fordítás: ha egy HTML-darabot tartalmazó kulcsnak nincs teljes fordítása, a címkék közötti
   * szövegrészeket (és a placeholder / title / aria-label / alt értékeket) külön-külön keressük a szótárban.
   * Így a szótárba elég a tiszta szöveget felvenni, a jelölés a kódban marad. */
  var HAS = Object.prototype.hasOwnProperty;
  function segLook(t, d) {
    var c = t.trim();
    if (!c || !HAS.call(d, c) || typeof d[c] !== 'string') return null;
    return t.slice(0, t.indexOf(c)) + d[c] + t.slice(t.indexOf(c) + c.length);
  }
  function trSegs(s, d) {
    var hit = false;
    var r = s.replace(/(<[^>]*>?)|([^<]+)/g, function (m, tag, txt) {
      var x;
      if (tag) return tag.replace(/(placeholder|title|aria-label|alt)="([^"]*)"/g, function (m2, a, v) { var y = segLook(v, d); if (y == null) return m2; hit = true; return a + '="' + y + '"'; });
      x = segLook(txt, d); if (x == null) return txt; hit = true; return x;
    });
    return hit ? r : null;
  }
  S.t = function (hu, vars) {
    var s = hu;
    if (S.lang !== 'hu') {
      var d = S.dicts[S.lang], sg;
      if (d && HAS.call(d, hu)) s = d[hu];
      else if (d && typeof hu === 'string' && /[<"]/.test(hu) && (sg = trSegs(hu, d)) != null) s = sg;
      else if (d && typeof hu === 'string' && (sg = segLook(hu, d)) != null) s = sg;
      else S.tMissing[hu] = (S.tMissing[hu] || 0) + 1;
    }
    if (s && typeof s === 'object') s = vars && +vars.n === 1 ? s.one : s.other;
    else if (typeof s === 'function') s = s(vars || {});
    return fill(s, vars);
  };
  /* van-e fordítás (pl. hogy egy mezőt magyarul hagyjunk-e, lang="hu" jelöléssel) */
  S.hasT = function (hu) { var d = S.dicts[S.lang]; return S.lang === 'hu' || !!(d && Object.prototype.hasOwnProperty.call(d, hu)); };

  /* ---------- szám- és dátumformázás ---------- */
  /* S.fmtNum(n, d)          – helyi formátum (ezres tagolás, legfeljebb d tizedes);
   * S.fmtNum(n, d, 'fix')   – pontosan d tizedes, tagolás nélkül (a régi n.toFixed(d).replace('.', ',') helyett);
   * S.fmtNum(n, null, 'raw') – String(n), csak a tizedesjel helyi (a régi String(n).replace('.', ',') helyett).
   * Magyarul tizedesvessző, angolul tizedespont. S.decSep: a helyi tizedesjel; S.parseNum: '1,5' és '1.5' is jó. */
  S.decSep = S.lang === 'hu' ? ',' : '.';
  S.parseNum = function (s) { return parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.')); };
  S.fmtNum = function (n, d, mode) {
    if (mode === 'fix' || mode === 'raw') {
      var str = mode === 'fix' ? Number(n).toFixed(d) : String(n);
      return S.lang === 'hu' ? str.replace('.', ',') : str;
    }
    if (n == null || isNaN(n)) return '–';
    if (!isFinite(n)) return '∞';
    var opt = { maximumFractionDigits: d == null ? 2 : d };
    try { return Number(n).toLocaleString(S.locale, opt); } catch (e) { return String(n); }
  };
  S.fmtDate = function (dt, opts) {
    var x = dt instanceof Date ? dt : new Date(dt);
    if (isNaN(x)) return '';
    try { return x.toLocaleDateString(S.locale, opts || { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return x.toISOString().slice(0, 10); }
  };
  S.fmtTime = function (dt) { var x = dt instanceof Date ? dt : new Date(dt); try { return x.toLocaleTimeString(S.locale, { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };

  /* A szintek nevei (S.STAGES) magyarul maradnak az adatszerkezetben (összehasonlításokban is használjuk őket);
   * a megjelenítésnél S.t(S.stageTitle(…)) fordítja. */

  /* ---------- tartalomfordítás (data/en/…) ---------- */
  S.tr = {};
  S.trStats = { subjects: 0, lessons: 0, quiz: 0, models: 0, parts: 0, facts: 0 };
  function mergeList(dst, src, fields) {
    if (!dst || !src) return;
    src.forEach(function (x, i) { if (x && dst[i]) fields.forEach(function (f) { if (x[f] != null) dst[i][f] = x[f]; }); });
  }
  function quizMerge(dst, src) {
    if (!dst || !src) return 0;
    var n = 0;
    src.forEach(function (x, i) {
      var q = dst[i]; if (!x || !q) return;
      /* a magyar eredeti megmarad (_hu): a nyelvtől független kérdés-azonosítóhoz (pl. heti kihívás: mindenkinek ugyanaz a sor) */
      if (!q._hu) q._hu = { q: q.q, options: (q.options || []).slice(), explain: q.explain };
      if (x.q) q.q = x.q;
      if (x.options && x.options.length === q.options.length) q.options = x.options.slice();
      if (x.explain) q.explain = x.explain;
      n++;
    });
    return n;
  }
  var APPLY = {
    subject: function (id, d) {
      var s = S.subjects.filter(function (x) { return x.id === id; })[0];
      if (!s) return;
      ['title', 'description', 'intro'].forEach(function (f) { if (d[f]) s[f] = d[f]; });
      s._tr = true; S.trStats.subjects++;
      Object.keys(d.lessons || {}).forEach(function (lid) {
        var l = s.lessons.filter(function (x) { return x.id === lid; })[0], t = d.lessons[lid];
        if (!l || !t) return;
        ['title', 'summary'].forEach(function (f) { if (t[f]) l[f] = t[f]; });
        if (t.tags && !l._tr) l.tags = (l.tags || []).concat(t.tags);
        mergeList(l.sections, t.sections, ['title', 'text', 'tip', 'warn']);
        S.trStats.quiz += quizMerge(l.quiz, t.quiz);
        l._tr = true; S.trStats.lessons++;
      });
    },
    model: function (id, d) {
      var m = S.models[id];
      if (!m) return;
      ['title', 'summary', 'intro', 'scale', 'category', 'keywords'].forEach(function (f) { if (d[f]) m[f] = (f === 'keywords' ? (m.keywords || '') + ' ' : '') + d[f]; });
      Object.keys(d.parts || {}).forEach(function (pid) {
        var p = m.parts.filter(function (x) { return x.id === pid; })[0], t = d.parts[pid];
        if (!p || !t) return;
        ['name', 'what', 'madeOf', 'how', 'fact', 'uni'].forEach(function (f) { if (t[f]) p[f] = t[f]; });
        if (t.uni) p._truni = true;
        p._tr = true; S.trStats.parts++;
      });
      mergeList(m.steps, d.steps, ['title', 'text', 'when']);
      mergeList(m.history, d.history, ['year', 'text']);
      if (d.uni && m.uni && d.uni.text) { m.uni.text = d.uni.text; m.uni._tr = true; }
      /* rajzfeliratok: svgText = { 'magyar felirat': 'English label' } – a <text>/<tspan> szövegcsomópontokra (többször futtatható) */
      if (d.svgText) {
        var tx = function (str) {
          return typeof str !== 'string' ? str : str.replace(/>([^<>]+)</g, function (all, t) { var k = t.trim(), v = d.svgText[k]; return v ? '>' + t.replace(k, v) + '<' : all; });
        };
        m.backdrop = tx(m.backdrop); m.overlay = tx(m.overlay);
        (m.parts || []).forEach(function (p) { p.svg = tx(p.svg); });
      }
      quizMerge(m.quiz, d.quiz);
      m._tr = true; S.trStats.models++;
    },
    facts: function (id, d) {
      var by = {};
      (S.facts || []).forEach(function (f) { by[f.id] = f; });
      Object.keys(d).forEach(function (fid) {
        var f = by[fid], t = d[fid];
        if (!f || !t) return;
        if (t.q) f.q = t.q;
        if (t.why) f.why = t.why;
        if (t.athletes) f.athletes = t.athletes;
        if (!f._tr) S.trStats.facts++;
        f._tr = true;
      });
    },
    /* Csak címek és rövid leírások (data/en/cimek.js): a tartalom magyar marad (nincs _tr, a lang="hu" jelölés és a
     * „még nincs lefordítva” jelzés megmarad), de a listákban, morzsamenüben, keresőben angol cím látszik (_trt).
     * { subjects: { id: [cím, leírás, { leckeId: [cím, összefoglaló] }] }, models: { id: [cím, összefoglaló, { alkatrészId: név }] },
     *   courses: { id: [cím, leírás, szint] }, paths: { id: [cím, leírás, [lépés-megjegyzések], szint] }, fuzetek: { id: [cím, fülszöveg] } } */
    titles: function (id, d) {
      function set(o, f, v) { if (o && v && !o._tr) { o[f] = v; o._trt = true; } }
      function byId(list) { var m = {}; (list || []).forEach(function (x) { m[x.id] = x; }); return m; }
      var subj = byId(S.subjects), crs = byId(S.courses), pth = byId(S.paths), fz = byId(S.fuzetek);
      Object.keys(d.subjects || {}).forEach(function (sid) {
        var s = subj[sid], t = d.subjects[sid];
        if (!s || !t) return;
        set(s, 'title', t[0]); set(s, 'description', t[1]);
        (s.lessons || []).forEach(function (l) { var x = (t[2] || {})[l.id]; if (x) { set(l, 'title', x[0]); set(l, 'summary', x[1]); } });
      });
      Object.keys(d.models || {}).forEach(function (mid) {
        var m = (S.models || {})[mid], t = d.models[mid];
        if (!m || !t) return;
        set(m, 'title', t[0]); set(m, 'summary', t[1]);
        (m.parts || []).forEach(function (p) { if (t[2] && t[2][p.id]) set(p, 'name', t[2][p.id]); });
      });
      Object.keys(d.courses || {}).forEach(function (cid) { var c = crs[cid], t = d.courses[cid]; if (c && t) { set(c, 'title', t[0]); set(c, 'description', t[1]); set(c, 'level', t[2]); } });
      Object.keys(d.paths || {}).forEach(function (pid) {
        var p = pth[pid], t = d.paths[pid];
        if (!p || !t) return;
        set(p, 'title', t[0]); set(p, 'description', t[1]); set(p, 'level', t[3]);
        (p.steps || []).forEach(function (st, i) { if (t[2] && t[2][i] && st.note) st.note = t[2][i]; });
      });
      Object.keys(d.fuzetek || {}).forEach(function (fid) { var f = fz[fid], t = d.fuzetek[fid]; if (f && t) { set(f, 'title', t[0]); set(f, 'blurb', t[1]); } });
    },
    /* adatfolt (képletgyűjtemény, idővonal, pályák …): a fordítófájl függvénye, csak a választott nyelven fut le */
    patch: function (id, fn) { if (typeof fn === 'function') fn(S); }
  };
  /* STUDIE.addTr('en', 'subject', 'fizika', { title, description, intro, lessons: { leckeId: { title, summary, sections: [{ title, text, tip, warn }], quiz: [{ q, options, explain }] } } }) */
  S.addTr = function (lang, kind, id, data) {
    var k = lang + ':' + kind;
    (S.tr[k] = S.tr[k] || {})[id] = data;
    if (lang === S.lang && APPLY[kind]) APPLY[kind](id, data);
  };
  /* a lefordítatlan / magyar-specifikus tartalom jelzése */
  S.trBadge = function (obj) {
    if (S.lang === 'hu' || !obj) return '';
    if (obj.region === 'HU') return ' <span class="i18n-badge i18n-hu" title="' + S.esc(S.t('Magyarországra vonatkozó tartalom')) + '">🇭🇺 ' + S.esc(S.t('Magyarországra vonatkozik')) + '</span>';
    return obj._tr ? '' : ' <span class="i18n-badge" title="' + S.esc(S.t('Ez a rész még csak magyarul érhető el.')) + '">🇭🇺 ' + S.esc(S.t('még nincs lefordítva')) + '</span>';
  };
  /* lang="hu" jelölés a lefordítatlan tartalomhoz (felolvasás, keresők, és a DOM-háló kihagyja) */
  S.huAttr = function (obj) { return S.lang !== 'hu' && obj && !obj._tr ? ' lang="hu"' : ''; };
  /* cím / rövid leírás: a data/en/cimek.js-ből lefordított (_trt) cím már nem magyar */
  S.huTitleAttr = function (obj) { return obj && obj._trt ? '' : S.huAttr(obj); };
  S.isTr = function (obj) { return S.lang === 'hu' || !!(obj && obj._tr); };

  /* ---------- a kérdésbank fordítása (data/en/kerdesek/<fájl>.js, data-lazy="en") ----------
   * STUDIE.addQTr('en', 'matematika', { title: 'Maths (basics)', topics: { tortek: { title: 'Fractions', q: {
   *   '<S.qHash(magyar kérdés)>': { q: 'What is 2/3 + 1/4?', o: ['3/7', '11/12', '3/12', '2/12'], e: 'magyarázat' } } } } })
   * A kérdéseknek nincs saját azonosítójuk, ezért a kulcs a magyar kérdésszöveg + a válaszlehetőségek (sorrendben) hash-e.
   * Ha a magyar kérdés vagy egy opciója megváltozik, a fordítás „árva” lesz: angolul a kérdés nem jelenik meg, és a
   * tools/kerdes-forditas.js jelzi. A helyes válasz indexe a magyar kérdésből jön, így az angol opciók sorrendje a magyaré.
   * A title / topics.*.title csak a nem lefordított tantárgyakhoz / leckékhez kell (a Tesztközpont témaválasztójához).
   * Angolul a Tesztközpont (és minden, ami S.testGroups()-ból válogat: párbaj, szobák, Dühöngő, vizsgafelkészítő)
   * CSAK a lefordított kérdéseket kínálja (js/teszt.js buildGroups). */
  S.qtr = {};
  S.qHash = function (q) {
    var s = String(q.q) + '\u0001' + (q.options || []).join('\u0001'), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0; }
    return 'q' + h.toString(36);
  };
  S.addQTr = function (lang, group, data) {
    var L = S.qtr[lang] = S.qtr[lang] || {}, g = L[group] = L[group] || { topics: {} };
    if (data.title) g.title = data.title;
    Object.keys(data.topics || {}).forEach(function (tid) {
      var src = data.topics[tid], t = g.topics[tid] = g.topics[tid] || { q: {} };
      if (src.title) t.title = src.title;
      Object.keys(src.q || {}).forEach(function (h) { t.q[h] = src.q[h]; });
    });
  };
  S.qTrTitle = function (group, topic) {
    var g = (S.qtr[S.lang] || {})[group];
    return !g ? null : topic == null ? g.title || null : (g.topics[topic] && g.topics[topic].title) || null;
  };
  /* a kérdés lefordított másolata (az answer és a többi mező a magyarból), vagy null, ha nincs (illeszkedő) fordítás */
  S.qTr = function (group, topic, q) {
    if (!q || S.lang === 'hu') return q;
    var g = (S.qtr[S.lang] || {})[group], t = g && g.topics[topic];
    if (!t) return null;
    var x = t.q[q._qh || (q._qh = S.qHash(q))];
    if (!x || !x.q || !x.o || x.o.length !== q.options.length) return null;
    var out = {};
    Object.keys(q).forEach(function (k) { if (k !== '_qh') out[k] = q[k]; });
    out.q = x.q; out.options = x.o.slice(); out.explain = x.e || ''; out._tr = true;
    return out;
  };
  /* Egy lecke kérdései (leckekvíz + kérdésbank) a megjelenítés nyelvén: [{ q, k }], k = 'q<i>' (kvíz) / 'b<i>' (bank),
   * az eredeti sorszámmal. Magyarul minden kérdés, változatlan sorrendben; más nyelven csak a lefordítottak
   * (a lefordított lecke kvíze + S.qTr), a magyar-specifikus (region: 'HU') tantárgy / lecke kimarad – mint a js/teszt.js buildGroups. */
  S.lessonQs = function (s, l) {
    var bank = ((S.bank || {})[s.id] || {})[l.id] || [], out = [], hu = S.lang === 'hu';
    if (!hu && (s.region === 'HU' || l.region === 'HU')) return out;
    if (hu || l._tr) (l.quiz || []).forEach(function (q, i) { out.push({ q: q, k: 'q' + i }); });
    bank.forEach(function (q, i) { var t = hu ? q : S.qTr(s.id, l.id, q); if (t) out.push({ q: t, k: 'b' + i }); });
    return out;
  };
  /* a tantárgy / lecke címe a kérdésbank-fordításból, ha maga a tantárgy / lecke nincs lefordítva */
  S.qTitleOf = function (s, l) {
    var o = l || s;
    if (S.lang === 'hu' || o._tr) return o.title;
    return (l ? S.qTrTitle(s.id, l.id) : S.qTrTitle(s.id)) || o.title;
  };

  if (!doc) return;

  /* ---------- DOM-háló: pontosan egyező felületi szövegek fordítása ---------- */
  var LETTER = /[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/;
  function buildTpls() {
    tpls = [];
    var d = S.dicts[S.lang] || {};
    addTpls(Object.keys(d), d);
  }
  function addTpls(keys, d) {
    keys.forEach(function (k) {
      if (k.indexOf('{') < 0 || typeof d[k] === 'undefined') return;
      var parts = k.split(/\{(\w+)\}/), names = [], re = '^';
      var lits = [];
      parts.forEach(function (p, i) {
        if (i % 2) { names.push(p); re += '(.+?)'; }
        else { re += p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (p.trim()) lits.push(p); }
      });
      if (!lits.length) return;
      lits.sort(function (a, b) { return b.length - a.length; });
      tpls.push({ k: k, re: new RegExp(re + '$'), names: names, lit: lits[0] });
    });
  }
  function trString(s) {
    var t = s.trim();
    if (t.length < 2 || !LETTER.test(t)) return null;
    var d = S.dicts[S.lang];
    if (!d) return null;
    var r = null;
    if (Object.prototype.hasOwnProperty.call(d, t)) { r = d[t]; if (typeof r !== 'string') r = typeof r === 'object' && r ? r.other : null; }
    else {
      if (!tpls) buildTpls();
      for (var i = 0; i < tpls.length; i++) {
        var tp = tpls[i];
        if (t.indexOf(tp.lit) < 0) continue;
        var m = tp.re.exec(t);
        if (m) { var v = {}; tp.names.forEach(function (n, j) { v[n] = m[j + 1]; }); r = S.t(tp.k, v); break; }
      }
    }
    if (r == null || r === t) return null;
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + r + trail;
  }
  S.trString = trString;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function skipEl(el) { return SKIP[el.tagName] || el.isContentEditable || el.getAttribute('lang') === 'hu' || el.hasAttribute('data-no-tr'); }
  function trEl(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var r = trString(v); if (r != null) el.setAttribute(ATTRS[i], r); }
    }
    if (el.tagName === 'INPUT' && (el.type === 'button' || el.type === 'submit') && el.value) { var rv = trString(el.value); if (rv != null) el.value = rv; }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { var r0 = trString(root.data); if (r0 != null) root.data = r0; return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skipEl(root)) return; trEl(root); }
    var tw = doc.createTreeWalker(root, 5 /* ELEMENT | TEXT */, {
      acceptNode: function (n) { return n.nodeType === 1 ? (skipEl(n) ? 2 /* REJECT */ : 1) : 1; }
    });
    var n, texts = [];
    while ((n = tw.nextNode())) { if (n.nodeType === 1) trEl(n); else texts.push(n); }
    texts.forEach(function (x) { var r = trString(x.data); if (r != null) x.data = r; });
  }
  function insideHu(n) {
    var e = n.nodeType === 1 ? n : n.parentElement;
    return !e || !!(e.closest && e.closest('[lang="hu"],[data-no-tr],script,style,textarea,code,pre'));
  }
  S.tDom = function (root) { if (S.lang !== 'hu' && S.dicts[S.lang]) walk(root || doc.body); };

  /* ---------- nyelvválasztó ---------- */
  S.setLang = function (code) {
    if (!langRow(code)) return;
    S.store.set('lang', code);
    if (code === S.lang) return;
    location.reload();
  };
  function available(code) { return code === 'hu' || !!S.dicts[code]; }
  S.langPickerHtml = function (cls) {
    return '<div class="i18n-seg ' + (cls || '') + '" role="group" aria-label="Language / Nyelv">' + S.LANGS.map(function (l) {
      var ok = available(l[0]) || /^https?:$/.test(location.protocol); /* weben a szótár újratöltéskor letöltődik */
      return ok ? '<button type="button" data-setlang="' + l[0] + '" class="' + (l[0] === S.lang ? 'on' : '') + '" lang="' + l[0] + '">' + l[2] + ' ' + l[1] + '</button>'
        : '<a class="i18n-online" href="https://mitudi.hu/#/' + l[0] + '/" lang="' + l[0] + '" title="' + (l[0] === 'en' ? 'The English version is available online' : '') + '">' + l[2] + ' ' + l[1] + ' ↗</a>';
    }).join('') + '</div>';
  };
  function closeMenu(back) { var m = doc.getElementById('i18n-menu'); if (m) m.remove(); var b = doc.getElementById('i18n-btn'); if (b) { b.setAttribute('aria-expanded', 'false'); if (m && back) b.focus(); } }
  function headerButton() {
    if (doc.getElementById('i18n-btn')) return;
    var anchor = doc.getElementById('level') || doc.getElementById('theme');
    if (!anchor) return;
    var b = doc.createElement('button');
    b.type = 'button'; b.id = 'i18n-btn'; b.className = 'level-btn i18n-btn'; b.setAttribute('aria-haspopup', 'true'); b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Language / Nyelv: ' + S.lang.toUpperCase()); b.title = 'Language / Nyelv'; /* a látható „HU/EN” is legyen a névben */
    b.setAttribute('data-no-tr', '');
    b.innerHTML = '🌐 <b>' + S.lang.toUpperCase() + '</b>';
    anchor.parentNode.insertBefore(b, anchor);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (doc.getElementById('i18n-menu')) return closeMenu();
      var m = doc.createElement('div');
      m.id = 'i18n-menu'; m.className = 'i18n-menu card'; m.setAttribute('data-no-tr', '');
      m.innerHTML = '<b>🌐 Language / Nyelv</b>' + S.langPickerHtml('i18n-col') +
        '<small class="muted">' + (S.lang === 'hu' ? 'Az angol változat készül: a felület angolul, a tananyag egy része már lefordítva.' : 'The interface is in English; part of the learning content is translated, the rest is shown in Hungarian.') + '</small>';
      var r = b.getBoundingClientRect();
      m.style.top = (r.bottom + window.scrollY + 6) + 'px';
      m.style.left = Math.max(8, Math.min(window.innerWidth - 268, r.left + window.scrollX - 80)) + 'px';
      doc.body.appendChild(m);
      b.setAttribute('aria-expanded', 'true');
      var f0 = m.querySelector('button, a'); if (f0) f0.focus(); /* billentyűzettel azonnal választható; Esc visszavisz */
    });
  }
  doc.addEventListener('click', function (e) {
    var x = e.target.closest && e.target.closest('[data-setlang]');
    if (x) { e.preventDefault(); S.setLang(x.getAttribute('data-setlang')); return; }
    if (!(e.target.closest && e.target.closest('#i18n-menu'))) closeMenu();
  });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });

  function autoNotice() {
    if (!S.langAuto || S.lang === 'hu' || S.store.get('langNoticeSeen', false)) return;
    S.store.set('langNoticeSeen', true);
    var n = doc.createElement('div');
    n.className = 'i18n-notice card'; n.setAttribute('role', 'status'); n.setAttribute('data-no-tr', '');
    n.innerHTML = '<span>🌐 Shown in English based on your browser. <span lang="hu">Magyarul szeretnéd?</span></span>' +
      '<button type="button" class="btn sm" data-setlang="hu" lang="hu">🇭🇺 Magyar</button><button type="button" class="btn sm primary" id="i18n-ok">OK</button>';
    doc.body.appendChild(n);
    n.querySelector('#i18n-ok').addEventListener('click', function () { S.store.set('lang', S.lang); n.remove(); });
    setTimeout(function () { if (n.parentNode) n.remove(); }, 15000);
  }

  function init() {
    /* ha a szótár nem töltődött be (pl. az egyfájlos, csak magyar változatban), magyarul maradunk */
    if (S.lang !== 'hu' && !S.dicts[S.lang]) {
      S.lang = 'hu'; S.locale = 'hu-HU'; S.speechLang = 'hu-HU'; S.decSep = ',';
    }
    doc.documentElement.setAttribute('lang', S.lang);
    doc.documentElement.setAttribute('data-lang', S.lang);
    headerButton();
    if (S.lang === 'hu') return;
    /* a tények is lustán töltődnek: ha egy csomag a fordítás után érkezne, a végén még egyszer ráillesztjük */
    if (S.need) S.need(function () { var fx = S.tr[S.lang + ':facts'] || {}; Object.keys(fx).forEach(function (id) { APPLY.facts(id, fx[id]); }); });
    walk(doc.body);
    [].forEach.call(doc.querySelectorAll('head link[title]'), function (l) { var r = trString(l.title); if (r) l.title = r; });
    var t0 = doc.title, tr0 = trString(t0); if (tr0) doc.title = tr0;
    var meta = doc.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', S.t('MiTudi: ingyenes, interaktív tananyag – leckék, kvízek, szimulációk és kísérletek. Regisztráció nélkül, offline is működik.'));
    var pending = [], queued = false;
    function flush() {
      queued = false;
      var list = pending; pending = [];
      list.forEach(function (n) { if (n.isConnected && !insideHu(n)) walk(n); });
    }
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        if (r.type === 'childList') { for (var i = 0; i < r.addedNodes.length; i++) pending.push(r.addedNodes[i]); }
        else if (r.type === 'characterData') pending.push(r.target);
        else if (r.type === 'attributes' && r.target.nodeType === 1) pending.push(r.target);
      });
      if (!queued && pending.length) { queued = true; (window.queueMicrotask || setTimeout)(flush); }
    }).observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    autoNotice();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
