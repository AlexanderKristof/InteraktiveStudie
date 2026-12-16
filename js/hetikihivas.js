/* MiTudi – 🏆 Heti kihívás.
 * Minden héten (ISO hét, Europe/Budapest szerint, hétfő 0:00-tól vasárnap 23:59-ig) mindenki UGYANAZT a 10 kérdést
 * kapja szintenként (🎒 általános iskola · 🏫 középiskola · 🎓 egyetem). A kérdéseket a tesztközpont kérdésbankjából
 * (S.testGroups, szintbesorolás: js/szintek.js) a hét kulcsából („2026-W51|alt”) képzett maggal választjuk ki.
 *   - Csak egyértelmű, 4 opciós kérdések: nincs „Egyik sem / Mindegyik / Mindkettő”, ábrára hivatkozó vagy
 *     „legvalószínűbb” típusú kérdés, és az opciók egymástól különböznek.
 *   - Az egyetemi szint automatikus fogalomkérdéseinek (g-…) zavaró opcióit a tesztközpont véletlenszerűen keveri,
 *     ezért itt a kurzusok szakszavaiból MAGOLT véletlennel építjük újra („Melyik fogalomra illik ez a meghatározás?”).
 * Pontozás: helyes válasz 600 pont + legfeljebb 400 gyorsasági bónusz (tízesre kerekítve) → legfeljebb 10 000 / hét.
 * Szintenként hetente EGY éles kör számít (a félbehagyott kör folytatható, a közben elhagyott kérdés 0 pont);
 * utána ugyanazzal a sorral gyakorolni lehet, de az nem számít.
 * Ranglista: Supabase (ugyanaz a projekt és névtelen munkamenet, mint a párbajszobáké – S.sb, js/szobak.js),
 * séma: supabase/heti.sql. Amíg nincs lefuttatva, vagy offline / file:// módban a funkció helyben működik
 * (saját eredmények, előző hetek, kitűzők), és az eredmény beküldésre vár (csak az aktuális hétre küldhető be).
 * Útvonal: #/heti */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var TABLE = 'heti_eredmenyek', NQ = 10, BASE = 600, BONUS = 400, MAXS = NQ * (BASE + BONUS), DAY = 864e5;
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
  function nowWeek() {
    var p = budParts(Date.now()), wk = weekOfDay(Date.UTC(p.y, p.m - 1, p.d));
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
  var poolCache = {};
  function pool(lv) {
    if (poolCache[lv]) return poolCache[lv];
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
    if (S.lazyReady) poolCache[lv] = out;
    return out;
  }
  /* a hét 10 kérdése: legfeljebb 2 ugyanabból a tantárgyból, legfeljebb 1 ugyanabból a témából */
  function weekSet(key, lv) {
    var r = rng(hash(key + '|' + lv + '|heti-v1')), all = shuf(pool(lv), r), pick = [], perG = {}, perT = {};
    for (var i = 0; i < all.length && pick.length < NQ; i++) {
      var it = all[i], tk = it.g.id + '/' + it.t.id;
      if ((perG[it.g.id] || 0) >= 2 || perT[tk]) continue;
      perG[it.g.id] = (perG[it.g.id] || 0) + 1; perT[tk] = 1; pick.push(it);
    }
    for (i = 0; i < all.length && pick.length < NQ; i++) if (pick.indexOf(all[i]) < 0) pick.push(all[i]); /* kevés tantárgy esetén */
    return pick.map(function (it) {
      var opts;
      if (it.term) {
        var same = shuf(it.cand.filter(function (y) { return y.topic === it.term.topic; }), r), other = shuf(it.cand.filter(function (y) { return y.topic !== it.term.topic; }), r);
        var ds = [], names = {}; names[S.norm(it.term.term)] = 1;
        same.concat(other).forEach(function (y) { var n = S.norm(y.term); if (ds.length < 3 && !names[n]) { names[n] = 1; ds.push(y.term); } });
        opts = [{ t: it.term.term, ok: true }].concat(ds.map(function (t) { return { t: t, ok: false }; }));
      } else opts = it.q.options.map(function (t, k) { return { t: t, ok: k === it.q.answer }; });
      return { it: it, opts: shuf(opts, r) };
    });
  }
  function points(ok, ms, sec) {
    if (!ok) return 0;
    var lim = sec * 1000, f = Math.max(0, Math.min(1, (lim - ms) / (lim - 3000)));
    return BASE + Math.round(BONUS * f / 10) * 10;
  }

  /* ---------- helyi adatok ---------- */
  function results() { var r = S.store.get('heti.eredm', {}); return r && typeof r === 'object' ? r : {}; }
  function saveResult(key, lv, o) { var r = results(); r[key + '|' + lv] = o; S.store.set('heti.eredm', r); }
  function resultOf(key, lv) { return results()[key + '|' + lv] || null; }
  function run() { return S.store.get('heti.futam', null); }
  function setRun(o) { S.store.set('heti.futam', o); }

  var BAD_EXACT = ['szar', 'szaros', 'buzi', 'pina', 'segg', 'seggfej', 'anyad', 'kurva', 'picsa', 'geci', 'fasz', 'cock', 'dick', 'cunt', 'twat', 'slut', 'whore', 'retard', 'fag', 'faggot', 'nazi', 'hitler'];
  var BAD_PART = ['fasz', 'geci', 'kurv', 'picsa', 'basz', 'bazdm', 'kocsog', 'ribanc', 'fuck', 'shit', 'bitch', 'nigg', 'cigany', 'asshole', 'motherf', 'buzik', 'pinas', 'szarh', 'hulye', 'idiota', 'nyomorek'];
  function nickProblem(s) {
    s = String(s || '').trim();
    if (s.length < 2) return S.t('Legalább 2 karakter legyen.');
    if (s.length > 20) return S.t('Legfeljebb 20 karakter lehet.');
    if (/[<>\u0000-\u001f]/.test(s)) return S.t('Ne használj különleges jeleket.');
    if (/@|https?:|www\.|\.(hu|com)\b|\d{6,}/i.test(s)) return S.t('Ne írj be e-mail-címet, linket vagy telefonszámot.');
    var all = S.norm(s).replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/\$/g, 's');
    var words = all.split(/[^a-z]+/), joined = all.replace(/[^a-z]/g, '');
    if (words.some(function (w) { return BAD_EXACT.indexOf(w) >= 0; }) || BAD_PART.some(function (p) { return joined.indexOf(p) >= 0; })) return S.t('Ez a becenév nem fér bele – válassz egy barátságosabbat!');
    return '';
  }
  var ADJ = ['Vidám', 'Okos', 'Gyors', 'Bátor', 'Csillogó', 'Fürge', 'Kíváncsi', 'Ügyes', 'Szorgos', 'Merész'];
  var ANI = ['Bagoly', 'Róka', 'Mókus', 'Delfin', 'Sas', 'Gepárd', 'Teknős', 'Hód', 'Pingvin', 'Sün'];
  function randomNick() { var r = Math.random; return ADJ[Math.floor(r() * ADJ.length)] + ANI[Math.floor(r() * ANI.length)] + Math.floor(10 + r() * 90); }
  function nick() { return S.store.get('heti.nick', '') || ''; }

  /* ---------- Supabase (S.sb a js/szobak.js-ből) ---------- */
  var srv = { state: '', msg: '' }; /* '', 'offline', 'nosql', 'error', 'ok' */
  function canNet() { return !!(S.sb && S.sb.online()); }
  function isNoTable(e) { var m = String((e && (e.message || e.code || e.hint)) || ''), c = e && e.code; return c === '42P01' || c === 'PGRST205' || c === 'PGRST202' || /schema cache|does not exist|relation .* does not exist/i.test(m); }
  function withSb(cb) {
    if (!canNet()) { srv.state = 'offline'; cb(null); return; }
    S.sb.ready(function (err) { if (err) { srv.state = 'offline'; cb(null); } else cb(S.sb.client()); });
  }
  /* várakozó (még be nem küldött) eredmények beküldése – csak az aktuális hétre */
  function flush(done) {
    var wk = nowWeek().key, r = results(), todo = Object.keys(r).filter(function (k) { var x = r[k]; return x && x.w === wk && x.done && !x.sent && !x.prac; });
    if (!todo.length) { done && done(); return; }
    if (!nick()) { done && done(); return; }
    withSb(function (sb) {
      if (!sb) { done && done(); return; }
      /* előbb megnézzük, létezik-e már a tábla – így nem hozunk létre fölöslegesen névtelen munkamenetet */
      sb.from(TABLE).select('id', { count: 'exact', head: true }).limit(1).then(function (t) {
        if (t && t.error) { if (isNoTable(t.error)) { srv.state = 'nosql'; return 'skip'; } throw t.error; }
        return S.sb.ensureAuth();
      }).then(function (st) {
        if (st === 'skip') return;
        return Promise.all(todo.map(function (k) {
          var x = r[k];
          return sb.from(TABLE).insert({ week: x.w, level: x.lv, nick: nick(), score: x.s, correct: x.c, time_ms: x.ms }).then(function (res) {
            var e = res && res.error;
            if (!e || e.code === '23505' || /duplicate/i.test(e.message || '')) { x.sent = 1; srv.state = 'ok'; }
            else if (isNoTable(e)) srv.state = 'nosql';
            else if (e.code === '42501' || /row-level security/i.test(e.message || '')) x.sent = 2; /* lejárt hét: nem küldhető be */
            else { srv.state = 'error'; srv.msg = S.sb.errText(e); }
          });
        }));
      }).then(function () { var all = results(); todo.forEach(function (k) { if (r[k].sent) { all[k] = r[k]; } }); S.store.set('heti.eredm', all); done && done(); },
        function (e) { srv.state = isNoTable(e) ? 'nosql' : 'error'; srv.msg = S.sb.errText(e); done && done(); });
    });
  }
  function fetchBoard(key, lv, cb) {
    withSb(function (sb) {
      if (!sb) { cb(null); return; }
      Promise.all([
        sb.from(TABLE).select('user_id,nick,score,correct,time_ms').eq('week', key).eq('level', lv).order('score', { ascending: false }).order('time_ms', { ascending: true }).limit(20),
        S.sb.getUid()
      ]).then(function (a) {
        var res = a[0], uid = a[1];
        if (res.error) { srv.state = isNoTable(res.error) ? 'nosql' : 'error'; srv.msg = S.sb.errText(res.error); cb(null); return; }
        srv.state = 'ok';
        var rows = res.data || [], mine = resultOf(key, lv), meIn = uid && rows.some(function (x) { return x.user_id === uid; });
        if (meIn || !mine || !mine.sent || !uid) { cb({ rows: rows, uid: uid }); return; }
        sb.from(TABLE).select('user_id', { count: 'exact', head: true }).eq('week', key).eq('level', lv).gt('score', mine.s).then(function (c) {
          cb({ rows: rows, uid: uid, myRank: c && !c.error && c.count != null ? c.count + 1 : null });
        }, function () { cb({ rows: rows, uid: uid }); });
      }, function (e) { srv.state = 'error'; srv.msg = S.sb.errText(e); cb(null); });
    });
  }
  function fetchWinners(key, cb) {
    withSb(function (sb) {
      if (!sb) { cb(null); return; }
      Promise.all(LV.map(function (l) {
        return sb.from(TABLE).select('nick,score,correct,time_ms').eq('week', key).eq('level', l.id).order('score', { ascending: false }).order('time_ms', { ascending: true }).limit(3);
      })).then(function (a) {
        var bad = a.filter(function (r) { return r.error; })[0];
        if (bad) { srv.state = isNoTable(bad.error) ? 'nosql' : 'error'; srv.msg = S.sb.errText(bad.error); cb(null); return; }
        cb(a.map(function (r) { return r.data || []; }));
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
  S.hetiKihivas = { week: nowWeek, set: weekSet, key: function (ms) { var p = budParts(ms); return weekOfDay(Date.UTC(p.y, p.m - 1, p.d)).key; } };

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
    var wk = nowWeek(), prev = shiftKey(wk.key, -1), st = stats(), fr = run();
    var tab = S.store.get('heti.tab', S.level === 'egyetem' ? 'uni' : 'alt');
    var sugg = nick() || S.store.get('heti.nickjav', '');
    if (!sugg) { sugg = randomNick(); S.store.set('heti.nickjav', sugg); }
    if (fr && fr.w !== wk.key) { setRun(null); fr = null; }
    main.innerHTML = crumbs() + '<h1>' + S.t('🏆 Heti kihívás') + '</h1>' +
      '<p class="lead">' + S.t('Minden héten 10 új kérdés szintenként – és mindenki ugyanazt kapja. Szintenként egyszer játszhatsz élesben; utána gyakorolhatsz, de az már nem számít a ranglistán.') + '</p>' +
      '<div class="hk-week card pad"><div><b>📅 ' + esc(weekLabel(wk.key)) + '</b><br><small class="muted">⏳ ' + esc(leftText(wk.left)) + S.t(' – vasárnap éjfélkor jön az új sor.') + '</small></div>' +
      (st.streak ? '<div class="hk-streak" title="' + esc(S.t('Egymást követő hetek')) + '">🔥 ' + S.t('{n} hét sorozat', { n: st.streak }) + '</div>' : '') + '</div>' +
      '<div class="hk-levels">' + LV.map(function (l) {
        var r = resultOf(wk.key, l.id), going = fr && fr.lv === l.id && !(r && r.done);
        return '<div class="hk-lv card pad' + (r && r.done ? ' done' : '') + '"><div class="hk-lv-ico" aria-hidden="true">' + l.ico + '</div><h2>' + esc(l.t) + '</h2>' +
          (r && r.done ? '<p class="hk-lv-score"><b>' + num(r.s) + '</b> ' + S.t('pont') + '<br><small class="muted">' + S.t('{c}/10 helyes · {s} mp', { c: r.c, s: Math.round(r.ms / 1000) }) + '</small></p>' +
            '<p class="hk-lv-st muted">' + (r.sent === 2 ? S.t('⌛ Nem került fel (lejárt a hét)') : r.sent ? S.t('✔ Beküldve a ranglistára') : S.t('⏳ Beküldésre vár')) + '</p>' +
            '<div class="hk-lv-btns"><button type="button" class="btn" data-prac="' + l.id + '">' + S.t('🔁 Gyakorlás') + '</button><button type="button" class="btn" data-tab="' + l.id + '">' + S.t('📊 Ranglista') + '</button></div>'
          : '<p class="muted">' + S.t('10 kérdés · {s} mp kérdésenként', { s: l.sec }) + '</p>' +
            '<div class="hk-lv-btns"><button type="button" class="btn primary" data-go="' + l.id + '">' + (going ? S.t('▶ Folytatás ({i}. kérdéstől)', { i: Math.min(NQ, Math.max(fr.seen || 0, fr.ans.length) + 1) }) : S.t('▶ Éles kör indítása')) + '</button></div>') + '</div>';
      }).join('') + '</div>' +
      '<details class="hk-rules card pad"><summary>' + S.t('ℹ️ Hogyan működik a pontozás?') + '</summary><ul>' +
      '<li>' + S.t('Helyes válasz: <b>600 pont</b>, plusz legfeljebb <b>400 gyorsasági bónusz</b> – minél hamarabb válaszolsz, annál több (az első 3 mp-ben a teljes bónusz).') + '</li>' +
      '<li>' + S.t('Rossz válasz vagy lejárt idő: 0 pont. Egy hét egy szintjén legfeljebb <b>10 000 pont</b> szerezhető.') + '</li>' +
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
      var v = inp.value.replace(/\s+/g, ' ').trim(), p = nickProblem(v);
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
        var meRow = d.uid && d.rows.filter(function (x) { return x.user_id === d.uid; })[0];
        if (meRow && !S.store.get('heti.top20', 0)) { S.store.set('heti.top20', 1); var bx = main.querySelector('.hk-badges'); if (bx) bx.innerHTML = badgeHtml(stats()); }
        box.innerHTML = (d.rows.length ? '<ol class="hk-list">' + d.rows.map(function (x, i) {
          var me = d.uid && x.user_id === d.uid;
          return '<li class="hk-row' + (me ? ' me' : '') + (i < 3 ? ' top' + (i + 1) : '') + '"><span class="hk-rank">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1) + '.') + '</span><span class="hk-name">' + esc(x.nick) + (me ? ' <small>' + S.t('(te)') + '</small>' : '') + '</span>' +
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
            return '<li>' + ['🥇', '🥈', '🥉'][j] + ' <b>' + esc(x.nick) + '</b> <span class="muted">' + num(x.score) + '</span></li>'; }).join('') + '</ol>' : '<p class="muted">' + S.t('Nem volt játékos.') + '</p>') + '</div>';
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
  function play(main, lvId, prac) {
    var l = lvById(lvId), wk = nowWeek(), key = wk.key, qs = weekSet(key, l.id), at = location.hash;
    if (qs.length < NQ) { alert(S.t('Ehhez a szinthez most kevés a kérdés.')); return; }
    var fr = !prac && run(), ans = [], tm = null, t0 = 0, locked = false, note = '';
    if (!prac && resultOf(key, l.id) && resultOf(key, l.id).done) prac = true;
    if (fr && fr.w === key && fr.lv === l.id) {
      ans = fr.ans || [];
      if (fr.seen > ans.length) { ans.push({ ok: 0, p: 0, ms: l.sec * 1000 }); note = S.t('Az előző alkalommal félbehagyott kérdés 0 pontot ért.'); }
    } else if (!prac) {
      if (!confirm(S.t('Indul az éles kör: 10 kérdés, kérdésenként {s} mp. Ezen a héten ezen a szinten csak ez számít. Kezdhetjük?', { s: l.sec }))) return;
      ans = [];
    }
    if (!prac) setRun({ w: key, lv: l.id, ans: ans, seen: ans.length });
    var i = ans.length;
    function total() { return ans.reduce(function (a, x) { return a + x.p; }, 0); }
    function stopT() { if (tm) { clearInterval(tm); tm = null; } }
    function show() {
      if (!alive(main, at)) { stopT(); return; }
      if (i >= NQ) return end();
      var x = qs[i]; locked = false;
      if (!prac) setRun({ w: key, lv: l.id, ans: ans, seen: i + 1 });
      main.innerHTML = '<div class="hk-play card pad"><div class="hk-top"><span class="chip">' + l.ico + ' ' + esc(l.t) + (prac ? ' · ' + S.t('gyakorlás') : '') + '</span><span class="muted">' + (i + 1) + ' / ' + NQ + '</span><span class="hk-sum">' + num(total()) + ' ' + S.t('pont') + '</span></div>' +
        (note ? '<p class="muted hk-note2">' + esc(note) + '</p>' : '') +
        '<div class="hk-timer" aria-hidden="true"><i></i></div><p class="hk-secs muted" aria-live="off"></p>' +
        '<p class="hk-q">' + S.inline(String(x.it.q.q)) + '</p><small class="muted hk-from">' + esc((x.it.g.icon ? x.it.g.icon + ' ' : '') + x.it.g.title + ' – ' + x.it.t.title) + '</small>' +
        '<div class="hk-opts">' + x.opts.map(function (o, k) { return '<button type="button" class="hk-opt" data-k="' + k + '"><span class="hk-key">' + 'ABCD'.charAt(k) + '</span><span>' + S.inline(String(o.t)) + '</span></button>'; }).join('') + '</div>' +
        '<div class="hk-fb" aria-live="polite"></div><p class="hk-quit"><button type="button" class="btn sm" id="hk-quit">' + (prac ? S.t('✕ Kilépés') : S.t('⏸ Szünet (később folytatható)')) + '</button></p></div>';
      note = '';
      main.querySelectorAll('.hk-opt').forEach(function (b) { b.addEventListener('click', function () { answer(+b.dataset.k); }); });
      main.querySelector('#hk-quit').addEventListener('click', function () {
        stopT();
        if (!prac && !locked) { if (!confirm(S.t('Ha most kilépsz, ez a kérdés 0 pontot ér. Biztosan?'))) { tick(); return; } }
        location.hash = '#/heti'; if (location.hash === at) hub(main, at);
      });
      var bar = main.querySelector('.hk-timer i'), secs = main.querySelector('.hk-secs');
      t0 = Date.now();
      function tick() {
        stopT();
        tm = setInterval(function () {
          if (!alive(main, at)) { stopT(); return; }
          var left = Math.max(0, l.sec * 1000 - (Date.now() - t0));
          bar.style.width = (left / (l.sec * 10)) + '%';
          bar.parentNode.classList.toggle('low', left < 5000);
          secs.textContent = S.t('{s} mp', { s: Math.ceil(left / 1000) }) + (left > 0 ? ' · ' + S.t('most: {p} pont', { p: num(points(true, Date.now() - t0, l.sec)) }) : '');
          if (left <= 0) answer(-1);
        }, 200);
      }
      tick();
    }
    function onKey(e) {
      if (!alive(main, at)) { document.removeEventListener('keydown', onKey); return; }
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase());
      if (k >= 0 && !locked && main.querySelector('.hk-opt')) { e.preventDefault(); answer(k); }
      else if ((e.key === 'Enter' || e.key === ' ') && locked) { var n = main.querySelector('#hk-next'); if (n) { e.preventDefault(); n.click(); } }
    }
    document.addEventListener('keydown', onKey);
    function answer(k) {
      if (locked) return; locked = true; stopT();
      var x = qs[i], ms = Math.min(l.sec * 1000, Date.now() - t0), ok = k >= 0 && x.opts[k].ok, p = points(ok, ms, l.sec);
      ans.push({ ok: ok ? 1 : 0, p: p, ms: ms });
      if (!prac) setRun({ w: key, lv: l.id, ans: ans, seen: ans.length });
      if (!prac && S.srsRecord) S.srsRecord(x.it.q.options ? x.it.q : { id: x.it.q.id, q: x.it.q.q, options: x.opts.map(function (o) { return o.t; }), answer: x.opts.map(function (o) { return o.ok; }).indexOf(true), explain: x.it.q.explain }, ok, { label: x.it.g.title + ' – ' + x.it.t.title, href: x.it.t.href });
      main.querySelectorAll('.hk-opt').forEach(function (b) { var kk = +b.dataset.k; b.disabled = true; if (x.opts[kk].ok) b.classList.add('ok'); else if (kk === k) b.classList.add('bad'); });
      var fb = main.querySelector('.hk-fb');
      fb.innerHTML = '<div class="hk-fb-in ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✔ <b>+' + num(p) + ' ' + S.t('pont') + '</b>' : k < 0 ? '⏰ <b>' + S.t('Lejárt az idő.') + '</b>' : '✘ <b>' + S.t('Nem ez a helyes.') + '</b>') +
        (x.it.q.explain ? '<div class="hk-exp">' + S.inline(String(x.it.q.explain)) + '</div>' : '') + '</div>' +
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
      if (!prac) { saveResult(key, l.id, { w: key, lv: l.id, s: s, c: c, ms: ms, d: Date.now(), done: 1, sent: 0 }); setRun(null); }
      if (S.logActivity) S.logActivity('game', 'heti');
      var txt = S.t('🏆 Heti kihívás ({w}, {l}): {s} pont, {c}/10 helyes. Te mennyit érsz el?', { w: weekLabel(key), l: l.t, s: num(s), c: c });
      main.innerHTML = crumbs(S.t('Eredmény')) + '<div class="card pad hk-end"><div class="hk-end-ico" aria-hidden="true">' + (c === NQ ? '🎯' : s >= 7000 ? '🏆' : s >= 4000 ? '👏' : '💪') + '</div>' +
        '<h1>' + num(s) + ' ' + S.t('pont') + '</h1><p>' + S.t('{c}/10 helyes válasz · {t} mp', { c: c, t: Math.round(ms / 1000) }) + '</p>' +
        '<div class="hk-dots" aria-label="' + esc(S.t('Válaszaid')) + '">' + ans.map(function (x, j) { return '<span class="' + (x.ok ? 'ok' : 'bad') + '" title="' + (j + 1) + '. ' + (x.ok ? '+' + x.p : '0') + '">' + (x.ok ? '✔' : '✘') + '</span>'; }).join('') + '</div>' +
        (prac ? '<p class="muted">' + S.t('Ez gyakorlás volt – nem számít bele a ranglistába.') + '</p>' : '<p class="muted" id="hk-sendst">' + S.t('Beküldés…') + '</p>') +
        '<textarea readonly class="hk-share">' + esc(txt) + '</textarea>' +
        '<p class="hk-end-btns"><button type="button" class="btn" id="hk-copy">' + S.t('📋 Másolás') + '</button>' + (navigator.share ? '<button type="button" class="btn" id="hk-shr">' + S.t('📤 Megosztás') + '</button>' : '') +
        '<a class="btn primary" href="#/heti">' + S.t('📊 Vissza a ranglistához') + '</a></p></div>';
      main.querySelector('#hk-copy').addEventListener('click', function () { var t = main.querySelector('.hk-share'); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand('copy'); } this.textContent = S.t('✓ Másolva'); });
      var sh = main.querySelector('#hk-shr'); if (sh) sh.addEventListener('click', function () { navigator.share({ text: txt }).catch(function () {}); });
      if (!prac) flush(function () {
        var el = main.querySelector('#hk-sendst'); if (!el) return;
        var r = resultOf(key, l.id);
        el.textContent = r && r.sent === 1 ? S.t('✔ Beküldve a ranglistára.') : !nick() ? S.t('💡 Adj meg egy becenevet a ranglista fölött, és az eredményed felkerül.') : srv.state === 'nosql' ? S.t('A közös ranglista még nem érhető el – az eredményed itt, a készülékeden megmarad, és később automatikusan felkerül.') : S.t('Az eredményed itt, a készülékeden elmentve; internetkapcsolattal (mitudi.hu) felkerül a ranglistára.');
      });
    }
    show();
  }
})();
