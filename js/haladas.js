/* MiTudi – Haladás: összesítés, napi sorozat, kitűzők, mentés/betöltés fájlba. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var PREFIX = 'tudasmuhely.'; /* a régi előtag szándékosan marad (MiTudi-átnevezés): így megmaradnak a mentett adatok; a mentésfájl app-azonosítója is ezért 'tudasmuhely' */

  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* Napi aktivitás naplózása (az útválasztó hívja minden oldalváltáskor). */
  S.logActivity = function (kind, id) {
    var act = S.store.get('activity', {}), d = today();
    act[d] = (act[d] || 0) + 1;
    S.store.set('activity', act);
    if (kind === 'model' && id) {
      var seen = S.store.get('seenModels', {});
      if (!seen[id]) { seen[id] = d; S.store.set('seenModels', seen); }
    }
    if (kind === 'term' && id) { var st = S.store.get('seenTerms', {}); if (!st[id]) { st[id] = d; S.store.set('seenTerms', st); } }
    if (kind === 'deep' && id) S.store.set('deepest', Math.max(S.store.get('deepest', 0), id));
  };

  function streak() {
    var act = S.store.get('activity', {}), n = 0, d = new Date();
    if (!act[today(d)]) d.setDate(d.getDate() - 1); // ma még nem tanult: a tegnapi sorozat még él
    while (act[today(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function bestStreak() {
    var days = Object.keys(S.store.get('activity', {})).sort(), best = 0, cur = 0, prev = null;
    days.forEach(function (k) {
      var t = new Date(k + 'T12:00:00');
      cur = prev && (t - prev) / 864e5 < 1.5 ? cur + 1 : 1;
      best = Math.max(best, cur); prev = t;
    });
    return best;
  }

  function summary() {
    var prog = S.store.get('progress', {}), done = 0, total = 0, perfect = 0;
    var subjects = S.subjects.map(function (s) {
      var d = s.lessons.filter(function (l) { var p = prog[s.id + '/' + l.id]; return p && p.done; }).length;
      done += d; total += s.lessons.length;
      return { s: s, done: d, total: s.lessons.length };
    });
    Object.keys(prog).forEach(function (k) { if (prog[k].quizBest === 100) perfect++; });
    var hist = S.store.get('teszt.history', []), stats = S.store.get('teszt.stats', {}), answered = 0, correct = 0;
    Object.keys(stats).forEach(function (k) { answered += stats[k].n; correct += stats[k].ok; });
    var cards5 = 0;
    (S.courses || []).forEach(function (c) { var b = S.store.get('leitner.' + c.id, {}); Object.keys(b).forEach(function (k) { if (b[k] >= 5) cards5++; }); });
    return { subjects: subjects, done: done, total: total, perfect: perfect, hist: hist, answered: answered, correct: correct,
      cards5: cards5, seen: Object.keys(S.store.get('seenModels', {})).length, streak: streak(), best: bestStreak(), deepest: S.store.get('deepest', 0),
      days: Object.keys(S.store.get('activity', {})).length };
  }

  function badges(x) {
    var list = [
      ['🌱', S.t('Első lépés'), S.t('Elvégezted az első leckét.'), x.done >= 1],
      ['📗', 'Szorgalmas', S.t('10 lecke kész.'), x.done >= 10],
      ['📚', S.t('Könyvmoly'), S.t('30 lecke kész.'), x.done >= 30],
      ['💯', S.t('Hibátlan'), S.t('Egy leckekvízt 100%-ra teljesítettél.'), x.perfect >= 1],
      ['🎯', S.t('Mesterlövész'), S.t('5 leckekvíz 100%-on.'), x.perfect >= 5],
      ['📝', S.t('Vizsgázó'), S.t('Kitöltöttél egy tesztet a Tesztközpontban.'), x.hist.length >= 1],
      ['🏆', 'Jeles', S.t('Legalább 20 kérdéses teszt 88% felett.'), x.hist.some(function (h) { return h.n >= 20 && h.pct >= 88; })],
      ['🧠', S.t('Kérdésfaló'), S.t('200 megválaszolt tesztkérdés.'), x.answered >= 200],
      ['🔥', S.t('Kitartó'), S.t('3 napos tanulási sorozat.'), x.best >= 3],
      ['⚡', S.t('Megállíthatatlan'), S.t('7 napos tanulási sorozat.'), x.best >= 7],
      ['🔍', S.t('Felfedező'), S.t('5 különböző modellt néztél meg.'), x.seen >= 5],
      ['⚛️', S.t('Mélyfúró'), S.t('Lejutottál az alaplaptól az atomig.'), x.deepest >= 4],
      ['🃏', S.t('Szótárbúvár'), S.t('20 egyetemi szakszó az 5. dobozban.'), x.cards5 >= 20],
      ['🎯', 'Sasszem', S.t('Egy modell „Keresd meg!” játékát hibátlanul megoldottad.'), Object.keys(S.store.get('exGame', {})).some(function (k) { var m = S.models[k]; return m && S.store.get('exGame', {})[k] >= m.parts.length; })],
      ['📅', S.t('Felkészültem'), S.t('Egy vizsgánál elérted a 80%-os felkészültséget.'), !!(S.examsReady && S.examsReady())],
      ['🗣️', S.t('Nyelvtanuló'), S.t('Teljesítettél egy nyelvi kört.'), !!(S.langStarted && S.langStarted() >= 1)],
      ['🌍', 'Poliglott', S.t('Három különböző nyelvet is gyakoroltál.'), !!(S.langStarted && S.langStarted() >= 3)],
      ['🔥', S.t('Hétnapos nyelvi sorozat'), S.t('7 egymást követő napon gyakoroltál nyelvet.'), !!(S.langStreak && S.langStreak() >= 7)],
      ['💡', S.t('Kíváncsi elme'), S.t('Elolvastál 25 „Tudtad?” érdekességet.'), Object.keys(S.store.get('tudtad.seen', {})).length >= 25],
      ['🧭', S.t('Célba értem'), S.t('Teljesítettél egy tanulási útvonalat.'), (S.paths || []).some(function (p) { return p.steps.every(function (st) { var r = S.pathStep(st); return !r || r.done; }); })]
    ];
    list.forEach(function (b) { b[1] = S.t(b[1]); b[2] = S.t(b[2]); });
    x.subjects.forEach(function (r) { list.push([r.s.icon, S.t('{x} mestere', { x: r.s.title }), S.t('Minden lecke kész ebből: {x}.', { x: r.s.title }), r.total > 0 && r.done === r.total]); });
    return list;
  }

  /* ---------- mentés / betöltés ---------- */
  function exportData() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k.indexOf(PREFIX) === 0) data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k));
      }
    } catch (e) { alert(S.t('A böngésző nem engedi az adatok olvasását.')); return; }
    var blob = new Blob([JSON.stringify({ app: 'tudasmuhely', version: 1, date: new Date().toISOString(), data: data }, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mitudi-haladas-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function importData(file, done) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result);
        if (j.app !== 'tudasmuhely' || !j.data) throw new Error('format');
        if (!confirm(S.t('Betöltöd a mentést ({d})? A jelenlegi haladásod felülíródik.', { d: (j.date || '').slice(0, 10) }))) return;
        Object.keys(j.data).forEach(function (k) { S.store.set(k, j.data[k]); });
        done(true);
      } catch (e) { alert(S.t('Ez nem egy MiTudi mentésfájl.')); }
    };
    r.readAsText(file);
  }

  /* ---------- oldal ---------- */
  S.pageHaladas = function (main) {
    var x = summary(), bs = badges(x), got = bs.filter(function (b) { return b[3]; }).length;
    var act = S.store.get('activity', {});
    // 12 hetes naptár (GitHub-szerű)
    var cells = '', d = new Date(); d.setDate(d.getDate() - 83 - d.getDay());
    for (var i = 0; i < 84 + new Date().getDay(); i++) {
      var k = today(d), v = act[k] || 0, lvl = v ? (v >= 20 ? 4 : v >= 10 ? 3 : v >= 4 ? 2 : 1) : 0;
      cells += '<i class="cal l' + lvl + '" title="' + k + ': ' + S.t('{n} oldal', { n: v }) + '"></i>';
      d.setDate(d.getDate() + 1);
    }
    var pct = x.total ? Math.round(x.done / x.total * 100) : 0, acc = x.answered ? Math.round(x.correct / x.answered * 100) : null;
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Haladásom') + '</span></nav><h1>' + S.t('Haladásom') + '</h1>' +
      '<div class="stat-row">' + [
        ['🔥', S.t('{n} nap', { n: x.streak }), S.t('tanulási sorozat (legjobb: {n})', { n: x.best })],
        ['📘', x.done + ' / ' + x.total, S.t('lecke kész ({p}%)', { p: pct })],
        ['📝', x.answered, S.t('megválaszolt tesztkérdés') + (acc != null ? ' · ' + S.t('{p}% helyes', { p: acc }) : '')],
        ['🏅', got + ' / ' + bs.length, S.t('kitűző')]
      ].map(function (s) { return '<div class="card stat"><span class="ico">' + s[0] + '</span><b>' + s[1] + '</b><small>' + s[2] + '</small></div>'; }).join('') + '</div>' +
      '<h2>' + S.t('Aktivitás az elmúlt 12 hétben') + '</h2><div class="card pad"><div class="cal-grid">' + cells + '</div><p class="muted" style="margin:8px 0 0;font-size:.85rem">' + S.t('Minden négyzet egy nap; minél sötétebb, annál többet tanultál aznap.') + '</p></div>' +
      '<h2>' + S.t('Kitűzők') + '</h2><div class="badge-grid">' + bs.map(function (b) {
        return '<div class="card bdg' + (b[3] ? ' got' : '') + '" title="' + esc(b[2]) + '"><span>' + b[0] + '</span><b>' + esc(b[1]) + '</b><small>' + esc(b[2]) + '</small></div>';
      }).join('') + '</div>' +
      '<h2>' + S.t('Tantárgyak') + '</h2><div class="ts-topicres">' + x.subjects.map(function (r) {
        var p = r.total ? Math.round(r.done / r.total * 100) : 0;
        return '<a class="card" href="#/tantargy/' + r.s.id + '"><span>' + r.s.icon + ' ' + esc(r.s.title) + '</span><span class="bar" style="--tile:' + r.s.color + '"><i style="width:' + p + '%"></i></span><b>' + r.done + '/' + r.total + '</b></a>';
      }).join('') + '</div>' +
      '<p style="margin-top:20px"><a class="btn" href="#/jegyzetek">' + S.t('📝 Jegyzeteim és ⭐ kedvenceim') + '</a> <a class="btn" href="#/utvonalak">' + S.t('🧭 Tanulási útvonalak') + '</a> <a class="btn" href="#/felkeszito">' + S.t('📅 Vizsgafelkészítő') + '</a></p>' +
      '<h2>' + S.t('Mentés és betöltés') + '</h2><div class="card pad"><p style="margin-top:0">' + S.t('A haladásod ebben a böngészőben tárolódik. Ha másik gépen vagy telefonon is folytatnád, mentsd el fájlba, és ott töltsd be.') + '</p>' +
      '<div class="row"><a class="btn primary" href="#/szinkron">' + S.t('🔄 Átvitel másik eszközre (link / QR-kód)') + '</a><button type="button" class="btn" id="hx-exp">' + S.t('⬇ Haladás mentése fájlba') + '</button><label class="btn" style="cursor:pointer">' + S.t('⬆ Mentés betöltése') + '<input type="file" accept=".json,application/json" id="hx-imp" hidden></label></div></div>';
    main.querySelector('#hx-exp').addEventListener('click', exportData);
    main.querySelector('#hx-imp').addEventListener('change', function (e) {
      if (e.target.files[0]) importData(e.target.files[0], function () { if (S.reloadProgress) S.reloadProgress(); if (S.applySettings) try { S.applySettings(); } catch (x) { /* */ } S.pageHaladas(main); alert(S.t('Betöltve!')); });
    });
  };
})();
