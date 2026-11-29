/* 👪 Szülői felület – #/szulo
 * A szülő ugyanazon az eszközön látja, mit gyakorolt a gyerek: utolsó 7 / 30 nap aktivitása napra bontva,
 * tantárgyak, helyes arány, erősségek és gyengébb témák, célkitűzés, nyomtatható heti jelentés.
 * MINDEN az eszközön marad (localStorage), semmit nem küld sehova.
 *
 * Napi napló ('szulo.nap' → { 'ÉÉÉÉ-HH-NN': nap }) – a meglévő naplózási pontok becsomagolásával, más fájl érintése nélkül:
 *   - S.logActivity (haladas.js; az útválasztó minden oldalváltáskor hívja) → oldalmegnyitás, tantárgy (az aktuális #/ útvonalból),
 *     megnyitott lecke, nyelvi kör ('lang'), játék ('game'). A #/szulo oldal megnyitása NEM számít a gyerek aktivitásának.
 *   - S.logAnswer (gyengepont.js; lecke-/modell-/egyetemi kvíz, Tesztközpont) → megválaszolt / helyes kérdés tantárgyanként.
 *   - S.store.set figyelése: 'progress' (lecke elvégezve), 'teszt.history' (teszt befejezve).
 *   - S.classEvent (osztaly.js) közvetlen hívásai közül az „Igaz vagy hamis?” játék eredménye.
 *   - Aktív idő: 15 másodpercenként, ha a lap látható és az elmúlt 2 percben volt érintés/gépelés/görgetés.
 *   nap = { v: oldal, sec: aktív mp, q: kérdés, ok: helyes, s: { tantárgy: { v, n, ok } }, lo: [megnyitott leckék], ld: [kész leckék], t: teszt, g: játék }
 * Az erősségek / gyengébb témák a gyengepont-adatból ('gyp') jönnek (összesített témastatisztika).
 * Beállítások: 'szulo.cel' (célok), 'szulo.pin' (PIN ujjlenyomata – NEM biztonsági funkció), 'szulo.kezdet' (a napló kezdete).
 *
 * Kezdőlapi kártya: S.parentGoalCard() → HTML-szöveg (üres, ha nincs beállított cél); a kezdőlapra a főfolyamat köti be. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var DK = 'szulo.nap', GK = 'szulo.cel', PK = 'szulo.pin', KK = 'szulo.kezdet', KEEP = 120;
  var unlockedUntil = 0, lastInput = 0, lastHash = '', lastHashT = 0;

  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function onParentPage() { return /^#\/szulo(\/|\?|$)/.test(location.hash || ''); }
  function loadDays() { var x = S.store.get(DK, null); return x && typeof x === 'object' ? x : {}; }
  function saveDays(all) {
    var ks = Object.keys(all).sort();
    if (ks.length > KEEP) ks.slice(0, ks.length - KEEP).forEach(function (k) { delete all[k]; });
    S.store.set(DK, all);
  }
  function blank() { return { v: 0, sec: 0, q: 0, ok: 0, s: {}, lo: [], ld: [], t: 0, g: 0 }; }
  function edit(fn) {
    try {
      var all = loadDays(), k = dkey(), d = all[k] || blank();
      d.s = d.s || {}; d.lo = d.lo || []; d.ld = d.ld || [];
      fn(d); all[k] = d; saveDays(all);
      if (!S.store.get(KK, null)) S.store.set(KK, k);
    } catch (e) { /* a napló sosem akaszthatja meg a tanulást */ }
  }
  function subj(d, gid) { return (d.s[gid] = d.s[gid] || { v: 0, n: 0, ok: 0 }); }
  function pushUniq(arr, x, max) { if (arr.indexOf(x) < 0) { arr.push(x); if (arr.length > max) arr.shift(); } }

  /* az aktuális útvonalból: melyik tantárgy / lecke */
  function hashTarget() {
    var h = (location.hash || '').split('?')[0], m;
    if ((m = /^#\/lecke\/([^\/]+)\/([^\/]+)/.exec(h))) return { gid: decodeURIComponent(m[1]), lesson: decodeURIComponent(m[1]) + '/' + decodeURIComponent(m[2]) };
    if ((m = /^#\/tantargy\/([^\/]+)/.exec(h))) return { gid: decodeURIComponent(m[1]) };
    if ((m = /^#\/egyetem\/([^\/]+)/.exec(h))) return { gid: decodeURIComponent(m[1]) };
    if (/^#\/felfedezo\/./.test(h)) return { gid: 'felfedezo' };
    return null;
  }

  /* ---------- becsomagolások ---------- */
  (function wrapActivity() {
    if (!S.logActivity || S.logActivity.szl) return;
    var orig = S.logActivity;
    S.logActivity = function (kind, id) {
      if (onParentPage()) return;                     /* a szülő nézelődése nem a gyerek tanulása */
      orig.apply(this, arguments);
      var now = Date.now(), h = location.hash;
      if (!kind && h === lastHash && now - lastHashT < 3000) return; /* ugyanaz az oldal kétszer (lusta betöltés) */
      if (!kind) { lastHash = h; lastHashT = now; }
      edit(function (d) {
        d.v++;
        if (kind === 'lang' && id) subj(d, 'nyelv:' + id).v++;
        else if (kind === 'game') d.g++;
        else if (!kind) {
          var t = hashTarget();
          if (t) { subj(d, t.gid).v++; if (t.lesson) pushUniq(d.lo, t.lesson, 60); }
        }
      });
    };
    S.logActivity.szl = 1;
  })();

  function resolveGid(meta) {
    if (meta.gid) return meta.gid;
    var p = String(meta.key || '').split('/');
    if (p[0] === 'model') return 'felfedezo';
    if (p[0] === 'course') return p[1] || '_';
    return p[0] || '_';
  }
  var wrapped = {};   /* egyszer csomagolunk (más modulok is csomagolnak, ezért nem a függvényen jelölünk) */
  function wrapLater() {
    if (S.logAnswer && !wrapped.la) {
      wrapped.la = 1;
      var la = S.logAnswer;
      S.logAnswer = function (meta, ok) {
        la.apply(this, arguments);
        if (onParentPage()) return;
        var gid = resolveGid(meta || {});
        edit(function (d) { d.q++; if (ok) d.ok++; var x = subj(d, gid); x.n++; if (ok) x.ok++; });
      };
      if (la.ot) S.logAnswer.ot = la.ot;   /* az osztályterem-modul jelölése maradjon meg (különben újra csomagolna) */
    }
    if (S.classEvent && !wrapped.ce) {
      wrapped.ce = 1;
      var ce = S.classEvent;
      S.classEvent = function (e) {
        try {
          if (e && e.type === 'igazhamis' && +e.total > 0) {
            edit(function (d) { d.g++; var x = subj(d, e.gid || 'igazhamis'); x.n += +e.total; x.ok += +e.correct || 0; d.q += +e.total; d.ok += +e.correct || 0; });
          }
        } catch (er) { /* nem kritikus */ }
        return ce.apply(this, arguments);
      };
    }
  }
  (function wrapStore() {
    var orig = S.store.set;
    S.store.set = function (k, v) {
      var prev = (k === 'progress' || k === 'teszt.history') ? S.store.get(k, null) : null;
      orig.call(S.store, k, v);
      try {
        if (k === 'progress' && v) {
          prev = prev || {};
          var fresh = Object.keys(v).filter(function (x) { return v[x] && v[x].done && !(prev[x] && prev[x].done) && x.indexOf('/') > 0; });
          if (fresh.length && fresh.length <= 3) edit(function (d) { fresh.forEach(function (x) { pushUniq(d.ld, x, 60); }); });
        } else if (k === 'teszt.history' && Array.isArray(v) && v[0]) {
          prev = Array.isArray(prev) ? prev : [];
          var isNew = !prev[0] || (JSON.stringify(prev[0]) !== JSON.stringify(v[0]) && JSON.stringify(v[1]) === JSON.stringify(prev[0]));
          if (isNew) edit(function (d) { d.t++; });
        }
      } catch (e) { /* nem kritikus */ }
    };
  })();

  /* aktív idő */
  if (typeof window !== 'undefined' && window.addEventListener && typeof document !== 'undefined') {
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (ev) {
      window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true });
    });
    setInterval(function () {
      if (document.hidden || onParentPage() || Date.now() - lastInput > 120000 || !lastInput) return;
      edit(function (d) { d.sec += 15; });
    }, 15000);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapLater); else setTimeout(wrapLater, 0);
    window.addEventListener('load', wrapLater);
    if (S.afterLazy) S.afterLazy(wrapLater); /* ⚡ a becsomagolandó modulok a háttérben töltődnek (js/lazy.js) */
  }

  /* ---------- összesítés ---------- */
  function rangeDays(n) {
    var out = [], d = new Date();
    d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (n - 1));
    for (var i = 0; i < n; i++) { out.push(dkey(d)); d.setDate(d.getDate() + 1); }
    return out;
  }
  function weekDays() { /* hétfőtől vasárnapig, az aktuális hét */
    var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    var out = []; for (var i = 0; i < 7; i++) { out.push(dkey(d)); d.setDate(d.getDate() + 1); } return out;
  }
  function aggregate(keys) {
    var all = loadDays(), act = S.store.get('activity', {}), r = { days: [], v: 0, sec: 0, q: 0, ok: 0, t: 0, g: 0, ld: [], lo: [], s: {}, active: 0, oldOnly: 0 };
    keys.forEach(function (k) {
      var d = all[k], old = !d && act[k] ? act[k] : 0;
      var row = d ? { k: k, v: d.v || 0, min: Math.round((d.sec || 0) / 60), q: d.q || 0, ok: d.ok || 0, ld: (d.ld || []).length, t: d.t || 0, g: d.g || 0 } : { k: k, v: old, min: 0, q: 0, ok: 0, ld: 0, t: 0, g: 0, old: !!old };
      r.days.push(row);
      if (row.v || row.min || row.q) r.active++;
      if (row.old) r.oldOnly++;
      if (!d) { r.v += old; return; }
      r.v += d.v || 0; r.sec += d.sec || 0; r.q += d.q || 0; r.ok += d.ok || 0; r.t += d.t || 0; r.g += d.g || 0;
      (d.ld || []).forEach(function (x) { if (r.ld.indexOf(x) < 0) r.ld.push(x); });
      (d.lo || []).forEach(function (x) { if (r.lo.indexOf(x) < 0) r.lo.push(x); });
      Object.keys(d.s || {}).forEach(function (g) { var a = d.s[g], b = r.s[g] = r.s[g] || { v: 0, n: 0, ok: 0 }; b.v += a.v || 0; b.n += a.n || 0; b.ok += a.ok || 0; });
    });
    return r;
  }
  function subjInfo(gid) {
    if (gid.indexOf('nyelv:') === 0) {
      var lc = S.langById && S.langById(gid.slice(6));
      return { icon: (lc && lc.flag) || '🗣️', title: lc ? lc.title || lc.name || S.t('Nyelvtanulás') : S.t('Nyelvtanulás'), href: '#/nyelvek' };
    }
    var s = S.subjects.filter(function (x) { return x.id === gid; })[0];
    if (s) return { icon: s.icon, title: s.title, href: '#/tantargy/' + s.id };
    var c = S.courseById && S.courseById(gid);
    if (c) return { icon: c.icon || '🎓', title: c.title, href: '#/egyetem/' + c.id };
    if (gid === 'felfedezo') return { icon: '🔍', title: S.t('Felfedező (modellek)'), href: '#/felfedezo' };
    if (gid === 'igazhamis') return { icon: '⚡', title: S.t('Igaz vagy hamis? (vegyes)'), href: '#/tanulas/igazhamis' };
    if (/^lepesek/.test(gid)) return { icon: '🧮', title: S.t('Feladatmegoldó'), href: '#/feladatok' };
    return { icon: '📘', title: gid === '_' ? S.t('Egyéb') : gid, href: '' };
  }
  function lessonTitle(key) {
    var p = key.split('/'), s = S.subjects.filter(function (x) { return x.id === p[0]; })[0];
    var l = s && s.lessons.filter(function (x) { return x.id === p[1]; })[0];
    return l ? { t: l.title, s: s, href: '#/lecke/' + p[0] + '/' + p[1] } : { t: key, s: null, href: '' };
  }
  function topics(sinceTs) {
    var d = S.store.get('gyp', null) || {}, st = d.st || {}, G = {}, rows = [];
    try { (S.testGroups ? S.testGroups() : []).forEach(function (g) { G[g.id] = g; }); } catch (e) { /* nincs tesztmodul */ }
    Object.keys(st).forEach(function (k) {
      var x = st[k]; if (!x || (x.n || 0) < 3) return;
      if (sinceTs && x.t && x.t < sinceTs) return;
      if (sinceTs && !x.t) return;
      var i = k.indexOf('/'), gid = k.slice(0, i), tid = k.slice(i + 1), g = G[gid];
      var t = g && g.topics.filter(function (y) { return y.id === tid; })[0], si = subjInfo(gid), lt = lessonTitle(k);
      rows.push({ k: k, gid: gid, n: x.n, ok: x.ok, acc: x.ok / x.n, title: t ? t.title : (lt.s ? lt.t : tid === '_' ? S.t('Vegyes kérdések') : tid), href: (t && t.href) || lt.href || si.href, si: si });
    });
    return rows;
  }
  function goal() { var g = S.store.get(GK, null); return g && typeof g === 'object' ? g : { perc: 0, lecke: 0, nap: 0 }; }
  function hasGoal(g) { return !!(g.perc || g.lecke || g.nap); }
  function goalStatus() {
    var g = goal(), today = aggregate([dkey()]), wk = aggregate(weekDays()), wkPast = weekDays().filter(function (k) { return k <= dkey(); });
    var activeWk = wk.days.filter(function (r) { return r.min >= 5 || r.q > 0 || r.ld > 0; }).length;
    var perfDays = g.perc ? wk.days.filter(function (r) { return r.min >= g.perc; }).length : 0;
    return { g: g, todayMin: Math.round(today.sec / 60), weekLessons: wk.ld.length, weekActive: activeWk, perfDays: perfDays, daysSoFar: wkPast.length, wk: wk };
  }
  function pct(a, b) { return b ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0; }
  function fmtMin(m) { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + S.t(' ó ') + (m % 60) + ' p' : m + S.t(' perc'); }
  function dayLabel(k, short) {
    var d = new Date(k + 'T12:00:00'), wd = ['V', 'H', 'K', 'Sze', 'Cs', 'P', 'Szo'][d.getDay()];
    return short ? wd : (d.getMonth() + 1) + '. ' + d.getDate() + '. (' + wd + ')';
  }
  function bar(p, cls) { return '<span class="szl-bar' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + p + '%"><i style="width:' + p + '%"></i></span>'; }

  /* ---------- kezdőlapi célkártya ---------- */
  S.parentGoalCard = function () {
    var x = goalStatus(), g = x.g;
    if (!hasGoal(g)) return '';
    var rows = [];
    if (g.perc) rows.push(['⏱️', 'Ma', x.todayMin + ' / ' + g.perc + S.t(' perc'), pct(x.todayMin, g.perc)]);
    if (g.lecke) rows.push(['📗', S.t('A héten'), x.weekLessons + ' / ' + g.lecke + S.t(' lecke'), pct(x.weekLessons, g.lecke)]);
    if (g.nap) rows.push(['📅', S.t('A héten'), x.weekActive + ' / ' + g.nap + S.t(' tanulós nap'), pct(x.weekActive, g.nap)]);
    var all = rows.every(function (r) { return r[3] >= 100; });
    return S.t('<a class="card szl-goalcard" href="#/szulo" aria-label="Célok – Szülői felület">') +
      '<b class="szl-gc-h">' + (all ? S.t('🎉 Célok teljesítve!') : S.t('🎯 Mai és heti célok')) + '</b>' +
      rows.map(function (r) { return '<span class="szl-gc-r"><span>' + r[0] + ' ' + esc(r[1]) + ': <b>' + esc(r[2]) + '</b></span>' + bar(r[3], r[3] >= 100 ? 'ok' : '') + '</span>'; }).join('') +
      S.t('<small class="muted">👪 Szülői felület →</small></a>');
  };

  /* ---------- PIN (csak kényelmi zár, NEM biztonság) ---------- */
  function pinHash(p) { var h = 5381, s = 'szulo:' + p; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function locked() { return !!S.store.get(PK, null) && Date.now() > unlockedUntil; }

  function pageLock(main) {
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Szülői felület</span></nav>') +
      S.t('<div class="card pad szl-lock"><div class="szl-lock-ico" aria-hidden="true">🔒</div><h1>Szülői felület</h1>') +
      S.t('<p>Add meg a szülői PIN-kódot.</p>') +
      S.t('<form id="szl-pinf" class="szl-pinrow"><input id="szl-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" aria-label="PIN-kód" placeholder="PIN">') +
      S.t('<button class="btn primary" type="submit">Belépés</button></form><p id="szl-pinmsg" class="szl-msg" role="status"></p>') +
      S.t('<details class="szl-forgot"><summary>Elfelejtetted a PIN-t?</summary><p class="muted">A PIN csak kényelmi zár ezen az eszközön, nem valódi védelem. Törölheted: írd be a mezőbe, hogy <b>TÖRLÉS</b>. A napló és a célok megmaradnak.</p>') +
      S.t('<div class="szl-pinrow"><input id="szl-forget" type="text" autocomplete="off" aria-label="Írd be: TÖRLÉS"><button class="btn" type="button" id="szl-forgetb">PIN törlése</button></div></details></div>');
    var inp = main.querySelector('#szl-pin'); inp.focus();
    main.querySelector('#szl-pinf').addEventListener('submit', function (e) {
      e.preventDefault();
      if (pinHash(inp.value.trim()) === S.store.get(PK, null)) { unlockedUntil = Date.now() + 15 * 60000; page(main); }
      else { main.querySelector('#szl-pinmsg').textContent = S.t('❌ Nem ez a PIN. Próbáld újra.'); inp.value = ''; inp.focus(); }
    });
    main.querySelector('#szl-forgetb').addEventListener('click', function () {
      var fv = S.norm(main.querySelector('#szl-forget').value.trim()); if (fv === 'torles' || fv === 'delete') { S.store.set(PK, null); page(main); }
      else main.querySelector('#szl-pinmsg').textContent = S.t('A törléshez írd be pontosan: TÖRLÉS');
    });
  }

  /* ---------- az oldal ---------- */
  var range = 7;
  function page(main, rest, params) {
    if (locked()) return pageLock(main);
    var uni = S.level === 'egyetem';
    range = +(S.store.get('szulo.tav', 7)) === 30 ? 30 : 7;
    var keys = rangeDays(range), A = aggregate(keys), gs = goalStatus(), g = gs.g, start = S.store.get(KK, null);
    var acc = A.q ? Math.round(A.ok / A.q * 100) : null;
    var maxV = Math.max.apply(null, A.days.map(function (r) { return r.min || 0; }).concat([1]));
    var useMin = A.sec > 0, maxY = useMin ? maxV : Math.max.apply(null, A.days.map(function (r) { return r.v; }).concat([1]));

    /* napi oszlopdiagram */
    var chart = '<div class="szl-chart' + (range === 30 ? ' wide' : '') + S.t('" role="img" aria-label="Napi aktivitás az elmúlt ') + range + ' napban">' +
      A.days.map(function (r) {
        var val = useMin ? r.min : r.v, h = val ? Math.max(4, Math.round(val / maxY * 100)) : 0;
        var tip = dayLabel(r.k) + ': ' + (r.min ? fmtMin(r.min) + ', ' : '') + r.v + S.t(' oldal') + (r.q ? ', ' + r.q + S.t(' kérdés (') + Math.round(r.ok / r.q * 100) + S.t('% helyes)') : '') + (r.ld ? ', ' + r.ld + S.t(' lecke kész') : '') + (r.old ? S.t(' (régebbi, csak oldalszám)') : '');
        return '<div class="szl-col" title="' + esc(tip) + '" tabindex="0" aria-label="' + esc(tip) + '"><div class="szl-colv"><i style="height:' + h + '%"' + (r.old ? ' class="old"' : '') + '></i></div>' +
          '<small>' + (range === 30 ? (new Date(r.k + 'T12:00:00').getDate()) : dayLabel(r.k, true)) + '</small></div>';
      }).join('') + '</div>' +
      '<p class="muted szl-note">' + (useMin ? S.t('Oszlopmagasság: aktív tanulási idő (perc) naponta.') : S.t('Oszlopmagasság: megnyitott oldalak száma naponta.')) + S.t(' Vidd az egeret (vagy koppints) egy oszlopra a részletekért.') +
      (A.oldOnly && !useMin ? S.t(' A halványabb oszlopok a szülői napló indulása előtti napok (csak oldalszám ismert).') : '') + '</p>';

    /* tantárgyak */
    var sRows = Object.keys(A.s).map(function (gid) { var x = A.s[gid]; return { gid: gid, si: subjInfo(gid), v: x.v, n: x.n, ok: x.ok }; })
      .filter(function (r) { return r.v || r.n; }).sort(function (a, b) { return (b.n * 2 + b.v) - (a.n * 2 + a.v); });
    var subjHtml = sRows.length ? S.t('<div class="szl-table-wrap"><table class="szl-table"><thead><tr><th>Tantárgy</th><th>Oldal</th><th>Kérdés</th><th>Helyes</th></tr></thead><tbody>') +
      sRows.map(function (r) {
        var p = r.n ? Math.round(r.ok / r.n * 100) : null;
        return '<tr><td>' + (r.si.href ? '<a href="' + r.si.href + '">' : '') + r.si.icon + ' ' + esc(r.si.title) + (r.si.href ? '</a>' : '') + '</td><td>' + r.v + '</td><td>' + r.n + '</td><td>' +
          (p == null ? '<span class="muted">–</span>' : '<span class="szl-pct">' + bar(p, p >= 80 ? 'ok' : p < 60 ? 'bad' : '') + ' ' + p + '%</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : S.t('<p class="muted">Ebben az időszakban még nincs tantárgyhoz köthető tanulás.</p>');

    /* erősségek / gyengébb témák */
    var since = Date.now() - range * 864e5, T = topics(since), allT = false;
    if (!T.length) { T = topics(0); allT = T.length > 0; }
    var strong = T.filter(function (r) { return r.acc >= 0.8; }).sort(function (a, b) { return b.acc * Math.log(1 + b.n) - a.acc * Math.log(1 + a.n); }).slice(0, uni ? 8 : 5);
    var weak = T.filter(function (r) { return r.acc < 0.6; }).sort(function (a, b) { return a.acc - b.acc || b.n - a.n; }).slice(0, uni ? 8 : 5);
    function tl(list, cls) {
      if (!list.length) return '<p class="muted">' + (cls === 'ok' ? S.t('Még nincs olyan téma, ahol legalább 3 kérdésből 80% felett lenne.') : S.t('Nincs 60% alatti téma – szép munka!')) + '</p>';
      return '<ul class="szl-topics">' + list.map(function (r) {
        var p = Math.round(r.acc * 100);
        return '<li><span>' + r.si.icon + ' ' + (r.href ? '<a href="' + r.href + '">' + esc(r.title) + '</a>' : esc(r.title)) + '<small class="muted"> · ' + esc(r.si.title) + '</small></span>' +
          '<span class="szl-pct">' + bar(p, cls) + ' ' + p + '% <small class="muted">(' + r.ok + '/' + r.n + ')</small></span></li>';
      }).join('') + '</ul>';
    }

    /* célok */
    function sel(id, val, opts, unit) {
      return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o + '"' + (o === val ? ' selected' : '') + '>' + (o ? o + ' ' + unit : S.t('nincs cél')) + '</option>'; }).join('') + '</select>';
    }
    var goalRows = [];
    if (g.perc) goalRows.push(['⏱️ Ma ' + gs.todayMin + ' / ' + g.perc + S.t(' perc'), pct(gs.todayMin, g.perc)], [S.t('🗓️ A héten ') + gs.perfDays + S.t(' napon volt meg a napi ') + g.perc + S.t(' perc'), pct(gs.perfDays, gs.daysSoFar)]);
    if (g.lecke) goalRows.push([S.t('📗 A héten ') + gs.weekLessons + ' / ' + g.lecke + S.t(' lecke kész'), pct(gs.weekLessons, g.lecke)]);
    if (g.nap) goalRows.push([S.t('📅 A héten ') + gs.weekActive + ' / ' + g.nap + S.t(' tanulós nap'), pct(gs.weekActive, g.nap)]);

    /* lecke-listák */
    var doneList = A.ld.map(lessonTitle), openList = A.lo.filter(function (k) { return A.ld.indexOf(k) < 0; }).map(lessonTitle);
    function ll(list) {
      return '<ul class="szl-lessons">' + list.slice(0, uni ? 40 : 15).map(function (x) { return '<li>' + (x.s ? x.s.icon + ' ' : '') + (x.href ? '<a href="' + x.href + '">' + esc(x.t) + '</a>' : esc(x.t)) + '</li>'; }).join('') + '</ul>' +
        (list.length > (uni ? 40 : 15) ? S.t('<p class="muted">… és még ') + (list.length - (uni ? 40 : 15)) + '.</p>' : '');
    }

    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Szülői felület</span></nav>') +
      '<div class="szl">' +
      S.t('<h1>👪 Szülői felület</h1>') +
      S.t('<p class="szl-lead">Itt láthatod, mit gyakorolt a gyerek <b>ezen az eszközön</b>. Minden adat csak ebben a böngészőben van, semmit nem küldünk el sehova.') +
      (start ? S.t(' A részletes napló ') + esc(start.replace(/-/g, '. ')) + S.t('. óta gyűjt.') : S.t(' A részletes napló mostantól gyűjt.')) + '</p>' +
      S.t('<div class="szl-toolbar"><div class="chips" role="group" aria-label="Időszak"><button type="button" class="chip') + (range === 7 ? ' on' : '') + '" data-r="7" aria-pressed="' + (range === 7) + S.t('">Utolsó 7 nap</button>') +
      '<button type="button" class="chip' + (range === 30 ? ' on' : '') + '" data-r="30" aria-pressed="' + (range === 30) + S.t('">Utolsó 30 nap</button></div>') +
      S.t('<button type="button" class="btn" id="szl-print">🖨️ Heti jelentés nyomtatása</button></div>') +

      '<div class="stat-row szl-stats">' + [
        ['📅', A.active + ' / ' + range, S.t('nap volt tanulás')],
        ['⏱️', A.sec ? fmtMin(A.sec / 60) : '–', S.t('aktív idő') + (A.sec && A.active ? S.t(' (átlag ') + Math.round(A.sec / 60 / Math.max(1, A.active)) + S.t(' perc/nap)') : '')],
        ['📝', A.q, S.t('megválaszolt kérdés') + (acc != null ? ' · ' + acc + S.t('% helyes') : '')],
        ['📗', A.ld.length, S.t('elvégzett lecke') + (A.t ? ' · ' + A.t + S.t(' teszt') : '') + (A.g ? ' · ' + A.g + S.t(' játék') : '')]
      ].map(function (s) { return '<div class="card stat"><span class="ico">' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small></div>'; }).join('') + '</div>' +

      S.t('<h2>Aktivitás napra bontva</h2><div class="card pad">') + chart + '</div>' +
      S.t('<h2>Tantárgyak</h2><div class="card pad">') + subjHtml + '</div>' +
      S.t('<div class="szl-two"><section><h2>💪 Erősségek</h2><div class="card pad">') + tl(strong, 'ok') + '</div></section>' +
      S.t('<section><h2>🌱 Ezt érdemes gyakorolni</h2><div class="card pad">') + tl(weak, 'bad') +
      (weak.length ? S.t('<p class="szl-note"><a href="#/gyengepontok">🩺 Részletes gyengepont-térkép</a> · <a href="#/ismetles">🔁 Okos ismétlés</a></p>') : '') + '</div></section></div>' +
      '<p class="muted szl-note">' + (allT ? S.t('Ebben az időszakban nem volt elég kvízválasz, ezért az eddigi összes eredmény alapján. ') : '') +
      S.t('Témánként legalább 3 megválaszolt kérdés kell; a százalék a téma összesített eredménye. Egy-egy gyengébb téma teljesen természetes: ez nem minősítés, hanem iránytű.</p>') +

      (doneList.length || openList.length ? S.t('<h2>Leckék az időszakban</h2><div class="szl-two">') +
        S.t('<section class="card pad"><h3>✅ Elvégezve (') + doneList.length + ')</h3>' + (doneList.length ? ll(doneList) : S.t('<p class="muted">Még egy sem.</p>')) + '</section>' +
        '<section class="card pad"><h3>👀 Megnyitva (' + openList.length + ')</h3>' + (openList.length ? ll(openList) : '<p class="muted">–</p>') + '</section></div>' : '') +

      S.t('<h2>🎯 Célkitűzés</h2><div class="card pad szl-goals">') +
      S.t('<div class="szl-goalset"><label>Napi tanulási idő ') + sel('szl-perc', g.perc || 0, [0, 10, 15, 20, 30, 45, 60], 'perc') + '</label>' +
      S.t('<label>Elvégzett lecke hetente ') + sel('szl-lecke', g.lecke || 0, [0, 1, 2, 3, 4, 5, 7, 10], 'lecke') + '</label>' +
      S.t('<label>Tanulós nap hetente ') + sel('szl-nap', g.nap || 0, [0, 2, 3, 4, 5, 6, 7], 'nap') + '</label></div>' +
      (goalRows.length ? '<div class="szl-goalprog">' + goalRows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span>' + bar(r[1], r[1] >= 100 ? 'ok' : '') + '</div>'; }).join('') + '</div>' +
        S.t('<p class="muted szl-note">A hét hétfőn kezdődik. A célokról érdemes együtt dönteni – a kutatások szerint a közösen kitűzött, elérhető cél jobban motivál, mint a szigorú elvárás. Tipp: <a href="#/tantargy/szuloknek">Szülőknek</a> tantárgy.</p>')
        : S.t('<p class="muted szl-note">Állíts be egy kis, elérhető célt (pl. napi 15 perc vagy heti 3 lecke). Ha van cél, egy kis haladásjelző kártya is megjelenhet a kezdőlapon.</p>')) +
      '</div>' +

      S.t('<h2>🔒 PIN és adatok</h2><div class="card pad szl-set">') +
      S.t('<p><b>Szülői PIN (nem kötelező).</b> ') + (S.store.get(PK, null) ? S.t('Be van állítva.') : S.t('Nincs beállítva.')) + S.t(' A PIN csak kényelmi zár ezen az eszközön – <b>nem biztonsági funkció</b>: egy ügyes kéz a böngésző beállításaiban megkerülheti, és nem titkosít semmit.</p>') +
      S.t('<div class="szl-pinrow"><input id="szl-newpin" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password" placeholder="4–8 számjegy" aria-label="Új PIN">') +
      '<button class="btn" type="button" id="szl-setpin">' + (S.store.get(PK, null) ? S.t('PIN módosítása') : S.t('PIN beállítása')) + '</button>' +
      (S.store.get(PK, null) ? S.t('<button class="btn" type="button" id="szl-delpin">PIN törlése</button><button class="btn" type="button" id="szl-lock">🔒 Zárolás most</button>') : '') + '</div><p id="szl-setmsg" class="szl-msg" role="status"></p>' +
      S.t('<p class="muted szl-note">Mit naplózunk? Napra bontva: megnyitott oldalak, aktív idő (csak amikor a lap látható és használják), kvíz- és tesztválaszok tantárgyanként, elvégzett leckék, tesztek, játékok. A szülői oldal megnyitása nem számít bele. Másik eszközre a <a href="#/haladas">Haladásom</a> oldal „Mentés fájlba” gombjával lehet átvinni.</p>') +
      S.t('<button class="btn" type="button" id="szl-wipe">🗑️ Szülői napló törlése</button></div>') +
      '</div>' + reportHtml();

    main.querySelectorAll('[data-r]').forEach(function (b) {
      b.addEventListener('click', function () { S.store.set('szulo.tav', +b.dataset.r); page(main); });
    });
    ['perc', 'lecke', 'nap'].forEach(function (k) {
      main.querySelector('#szl-' + k).addEventListener('change', function (e) { var gg = goal(); gg[k] = +e.target.value; S.store.set(GK, gg); page(main); });
    });
    main.querySelector('#szl-print').addEventListener('click', function () {
      document.body.classList.add('szl-printing');
      var off = function () { document.body.classList.remove('szl-printing'); window.removeEventListener('afterprint', off); };
      window.addEventListener('afterprint', off);
      setTimeout(function () { window.print(); setTimeout(off, 1000); }, 50);
    });
    var msg = main.querySelector('#szl-setmsg');
    main.querySelector('#szl-setpin').addEventListener('click', function () {
      var v = main.querySelector('#szl-newpin').value.trim();
      if (!/^\d{4,8}$/.test(v)) { msg.textContent = S.t('A PIN 4–8 számjegyből álljon.'); return; }
      S.store.set(PK, pinHash(v)); unlockedUntil = Date.now() + 15 * 60000; page(main);
      var m2 = main.querySelector('#szl-setmsg'); if (m2) m2.textContent = S.t('✅ PIN elmentve. Legközelebb ezt kell megadni.');
    });
    var dp = main.querySelector('#szl-delpin');
    if (dp) dp.addEventListener('click', function () { if (confirm(S.t('Törlöd a szülői PIN-t?'))) { S.store.set(PK, null); page(main); } });
    var lk = main.querySelector('#szl-lock');
    if (lk) lk.addEventListener('click', function () { unlockedUntil = 0; page(main); });
    main.querySelector('#szl-wipe').addEventListener('click', function () {
      if (confirm(S.t('Törlöd a szülői naplót (napi bontás)? A gyerek haladása, leckéi és eredményei megmaradnak.'))) { S.store.set(DK, {}); S.store.set(KK, dkey()); page(main); }
    });
  }

  /* nyomtatható heti jelentés (képernyőn rejtve, nyomtatáskor csak ez látszik) */
  function reportHtml() {
    var keys = rangeDays(7), A = aggregate(keys), gs = goalStatus(), g = gs.g, acc = A.q ? Math.round(A.ok / A.q * 100) : null;
    var T = topics(Date.now() - 7 * 864e5);
    var strong = T.filter(function (r) { return r.acc >= 0.8; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
    var weak = T.filter(function (r) { return r.acc < 0.6; }).sort(function (a, b) { return a.acc - b.acc; }).slice(0, 5);
    var subs = Object.keys(A.s).map(function (gid) { var x = A.s[gid]; return { si: subjInfo(gid), v: x.v, n: x.n, ok: x.ok }; }).filter(function (r) { return r.v || r.n; }).sort(function (a, b) { return (b.n * 2 + b.v) - (a.n * 2 + a.v); });
    function li(list) { return list.length ? '<ul>' + list.map(function (r) { return '<li>' + esc(r.title) + ' (' + esc(r.si.title) + ') – ' + Math.round(r.acc * 100) + '%</li>'; }).join('') + '</ul>' : '<p>–</p>'; }
    return S.t('<section class="szl-report" aria-hidden="true"><h1>Heti tanulási jelentés</h1>') +
      S.t('<p>Időszak: ') + esc(dayLabel(keys[0])) + ' – ' + esc(dayLabel(keys[6])) + S.t(' · készült: ') + esc(new Date().toLocaleDateString(S.locale || 'hu-HU')) + '</p>' +
      S.t('<table><tbody><tr><th>Tanulós napok</th><td>') + A.active + S.t(' / 7</td></tr><tr><th>Aktív idő</th><td>') + (A.sec ? fmtMin(A.sec / 60) : '–') + '</td></tr>' +
      S.t('<tr><th>Megválaszolt kérdés</th><td>') + A.q + (acc != null ? ' (' + acc + S.t('% helyes)') : '') + S.t('</td></tr><tr><th>Elvégzett lecke</th><td>') + A.ld.length + S.t('</td></tr><tr><th>Teszt / játék</th><td>') + A.t + ' / ' + A.g + '</td></tr></tbody></table>' +
      S.t('<h2>Napi bontás</h2><table><thead><tr><th>Nap</th><th>Perc</th><th>Oldal</th><th>Kérdés</th><th>Helyes</th><th>Lecke</th></tr></thead><tbody>') +
      A.days.map(function (r) { return '<tr><td>' + esc(dayLabel(r.k)) + '</td><td>' + (r.min || '–') + '</td><td>' + r.v + '</td><td>' + r.q + '</td><td>' + (r.q ? Math.round(r.ok / r.q * 100) + '%' : '–') + '</td><td>' + r.ld + '</td></tr>'; }).join('') + '</tbody></table>' +
      S.t('<h2>Tantárgyak</h2>') + (subs.length ? S.t('<table><thead><tr><th>Tantárgy</th><th>Oldal</th><th>Kérdés</th><th>Helyes</th></tr></thead><tbody>') + subs.map(function (r) { return '<tr><td>' + esc(r.si.title) + '</td><td>' + r.v + '</td><td>' + r.n + '</td><td>' + (r.n ? Math.round(r.ok / r.n * 100) + '%' : '–') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p>–</p>') +
      S.t('<h2>Erősségek</h2>') + li(strong) + S.t('<h2>Ezt érdemes gyakorolni</h2>') + li(weak) +
      (hasGoal(g) ? S.t('<h2>Célok</h2><ul>') + (g.perc ? S.t('<li>Napi ') + g.perc + S.t(' perc: a héten ') + gs.perfDays + S.t(' napon teljesült</li>') : '') + (g.lecke ? S.t('<li>Heti ') + g.lecke + S.t(' lecke: ') + gs.weekLessons + S.t(' kész</li>') : '') + (g.nap ? S.t('<li>Heti ') + g.nap + S.t(' tanulós nap: ') + gs.weekActive + '</li>' : '') + '</ul>' : '') +
      S.t('<p class="szl-rep-foot">Az adatok csak ezen az eszközön tárolódnak. Az aktív idő becslés (látható lap + használat).</p></section>');
  }

  S.addRoute('szulo', { title: S.t('Szülői felület'), nav: '', page: page });
})();
