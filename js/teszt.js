/* MiTudi – Tesztközpont: témákra bontott kérdésbank, 4 válaszlehetőség,
 * azonnali visszajelzés vagy vizsga mód (értékelés csak a végén).
 *
 * Extra kérdések hozzáadása (data/kerdesek/*.js):
 *   STUDIE.addQuestions('villanyszereles', {
 *     alapfogalmak: [ { q: '…', options: ['helyes', 'rossz', 'rossz', 'rossz'], answer: 0, explain: '…' } ]
 *   });
 * Az első kulcs a tantárgy (vagy egyetemi kurzus) azonosítója, a belső kulcsok a lecke (vagy témakör) azonosítói. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  S.bank = {};
  S.addQuestions = function (group, byTopic) {
    var g = S.bank[group] = S.bank[group] || {};
    Object.keys(byTopic).forEach(function (t) { g[t] = (g[t] || []).concat(byTopic[t]); });
  };
  /* 🏡 Családi kvíz (data/csaladi/*.js): előre összeállított, szórakoztató érdekesség-kérdések témánként,
   * három nehézséggel – lv: 1 könnyű (általános iskolás is), 2 közepes (alap), 3 nehéz (mind a négy válasz hihető).
   *   STUDIE.addCsaladi({ id, title, icon, subs: [{ id, title, icon }], questions: [{ q, options: [4], answer, explain, lv, st }] })
   *     (subs: résztémák – a szobában egyenként is kiválaszthatók; st: a kérdés résztémája)
   *   STUDIE.addIgazHamis([{ s: 'önálló állítás', a: true|false, x: 'magyarázat', t: 'témaazonosító', lv, st: 'résztéma' }])  (a Dühöngő igaz/hamis köreihez) */
  S.csaladi = S.csaladi || [];
  S.addCsaladi = function (th) {
    var cur = S.csaladi.filter(function (x) { return x.id === th.id; })[0];
    if (cur) { cur.questions = cur.questions.concat(th.questions || []); if (th.subs) cur.subs = (cur.subs || []).concat(th.subs); }
    else S.csaladi.push({ id: th.id, title: th.title, icon: th.icon || '', subs: (th.subs || []).slice(), questions: (th.questions || []).slice() });
  };
  S.igazHamis = S.igazHamis || [];
  S.addIgazHamis = function (arr) { S.igazHamis = S.igazHamis.concat(arr || []); };
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* ---------- a kérdésbank összeállítása ---------- */
  function genTermQuestions(c, topicId) {
    var terms = c.terms.filter(function (t) { return t.topic === topicId; }), out = [];
    function distract(t, pick) {
      var same = S.shuffle(c.terms.filter(function (x) { return x !== t && x.topic === t.topic && pick(x); }));
      var other = S.shuffle(c.terms.filter(function (x) { return x !== t && x.topic !== t.topic && pick(x); }));
      return same.concat(other).slice(0, 3);
    }
    terms.forEach(function (t) {
      var d = distract(t, function () { return true; });
      if (d.length === 3) {
        out.push({ id: 'g-' + c.id + '-' + t.id + '-def', q: S.t('Melyik fogalomra illik ez a meghatározás? „{x}”', { x: t.short }), options: [t.term].concat(d.map(function (x) { return x.term; })), answer: 0,
          explain: '**' + t.term + '**' + (t.en ? ' (🇬🇧 ' + t.en + ')' : '') + '. [[#/egyetem/' + c.id + '/fogalom/' + t.id + '|' + S.t('A szakszó részletes leírása →') + ']]' });
        out.push({ id: 'g-' + c.id + '-' + t.id + '-rev', q: S.t('Mit jelent a(z) **{x}** kifejezés?', { x: t.term }), options: [t.short].concat(d.map(function (x) { return x.short; })), answer: 0,
          explain: t.short });
      }
      if (t.en) {
        var de = distract(t, function (x) { return !!x.en; });
        if (de.length === 3) out.push({ id: 'g-' + c.id + '-' + t.id + '-en', q: S.t('Mi a(z) **{x}** angol szakkifejezése?', { x: t.term }), options: [t.en].concat(de.map(function (x) { return x.en; })), answer: 0, explain: t.term + ' = ' + t.en + '.' });
      }
    });
    return out;
  }

  /* Csoportok → témák → kérdések. Minden kérdés kap egy stabil azonosítót a statisztikához. */
  function buildGroups() {
    var groups = [];
    var en = S.lang !== 'hu';
    /* más nyelven CSAK a lefordított kérdések: a leckekvíz a lefordított leckéké, a kérdésbankból a data/en/kerdesek/
     * fordítások (S.qTr, js/i18n.js); a magyar-specifikus (region: 'HU') rész és az egyetemi szakszó-kérdések kimaradnak */
    function trq(gid, tid, q) { return S.qTr ? S.qTr(gid, tid, q) : null; }
    S.subjects.forEach(function (s) {
      var extra = S.bank[s.id] || {};
      var gt = en && !s._tr && S.qTrTitle ? S.qTrTitle(s.id) : null;
      groups.push({ id: s.id, title: gt || s.title, icon: s.icon, color: s.color, kind: S.stageTitle(s.stage).replace(/^\S+\s/, ''),
        topics: s.lessons.map(function (l) {
          var nq = (l.quiz || []).length, hu = en && (s.region === 'HU' || l.region === 'HU');
          var qs = hu ? [] : (l.quiz || []).concat(extra[l.id] || []).map(function (q, i) {
            if (en) q = i < nq ? (l._tr ? q : null) : trq(s.id, l.id, q);
            return q && Object.assign({ id: s.id + '/' + l.id + '/' + i }, q);
          }).filter(Boolean);
          var tt = en && !l._tr && S.qTrTitle ? S.qTrTitle(s.id, l.id) : null;
          return { id: l.id, title: tt || l.title, href: '#/lecke/' + s.id + '/' + l.id, questions: qs, _tr: l._tr || !!tt, hu: en && !l._tr && !tt };
        }).filter(function (t) { return t.questions.length; }), _tr: s._tr || !!gt, region: s.region });
    });
    /* 🏡 Családi kvíz – csak magyarul (a kérdések nincsenek lefordítva) */
    if (!en && S.csaladi.length) groups.push({ id: 'csaladi', title: S.t('Családi kvíz'), icon: '🏡', color: '#e8590c', kind: S.t('Családi kvíz'),
      topics: S.csaladi.map(function (th) {
        return { id: th.id, title: (th.icon ? th.icon + ' ' : '') + th.title, href: '#/teszt', questions: th.questions.map(function (q, i) { return Object.assign({ id: 'csaladi/' + th.id + '/' + i }, q); }) };
      }).filter(function (t) { return t.questions.length; }) });
    var models = Object.keys(S.models).map(function (k) { return S.models[k]; }).filter(function (m) { return m.quiz && m.quiz.length; });
    if (models.length) groups.push({ id: 'felfedezo', title: S.t('Mi miből áll?'), icon: '🔍', color: '#0e9aa7', kind: S.t('Felfedező'), _tr: true,
      topics: models.map(function (m) {
        var nq = m.quiz.length;
        return { id: m.id, title: m.title, href: '#/felfedezo/' + m.id, hu: en && !m._tr, questions: m.quiz.concat((S.bank.felfedezo || {})[m.id] || []).map(function (q, i) {
          if (en) q = i < nq ? (m._tr ? q : null) : trq('felfedezo', m.id, q);
          return q && Object.assign({ id: 'model/' + m.id + '/' + i }, q);
        }).filter(Boolean) };
      }).filter(function (t) { return t.questions.length; }) });
    (S.courses || []).forEach(function (c) {
      var extra = S.bank[c.id] || {};
      groups.push({ id: c.id, title: (en && S.qTrTitle && S.qTrTitle(c.id)) || c.title, icon: c.icon, color: c.color, kind: 'Egyetem', _tr: en && !!(S.qTrTitle && S.qTrTitle(c.id)),
        topics: (c.topics || []).map(function (t) {
          var tt = en && S.qTrTitle ? S.qTrTitle(c.id, t.id) : null;
          return { id: t.id, title: tt || t.title, href: '#/egyetem/' + c.id, hu: en && !tt, questions: (en ? [] : genTermQuestions(c, t.id)).concat((extra[t.id] || []).map(function (q, i) {
            if (en) q = trq(c.id, t.id, q);
            return q && Object.assign({ id: c.id + '/' + t.id + '/x' + i }, q);
          }).filter(Boolean)) };
        }).filter(function (t) { return t.questions.length; }) });
    });
    return groups.filter(function (g) { return g.topics.length; });
  }

  /* ---------- statisztika ---------- */
  function stats() { return S.store.get('teszt.stats', {}); }
  function topicPct(st, key) { var x = st[key]; return x && x.n ? Math.round(x.ok / x.n * 100) : null; }
  function grade(pct) {
    return pct >= 88 ? [5, S.t('jeles')] : pct >= 75 ? [4, S.t('jó')] : pct >= 62 ? [3, S.t('közepes')] : pct >= 50 ? [2, S.t('elégséges')] : [1, S.t('elégtelen')];
  }

  /* ---------- beállító oldal ---------- */
  /* ---------- megosztható osztálydolgozat ---------- */
  function encodeCfg(c) { return btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decodeCfg(s) {
    try { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return JSON.parse(decodeURIComponent(escape(atob(s)))); }
    catch (e) { return null; }
  }
  function sshuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sharedTest(main, cfg, running) {
    var groups = buildGroups(), pool = [];
    cfg.s.forEach(function (key) {
      var p = key.split('/'), g = groups.filter(function (x) { return x.id === p[0]; })[0];
      var t = g && g.topics.filter(function (x) { return x.id === p[1]; })[0];
      if (t) t.questions.forEach(function (q) { pool.push({ q: q, g: g, t: t }); });
    });
    var items = sshuffle(pool, seeded(cfg.r));
    if (cfg.n) items = items.slice(0, cfg.n);
    var topics = [];
    items.forEach(function (x) { var n = x.g.icon + ' ' + x.t.title; if (topics.indexOf(n) < 0) topics.push(n); });
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Osztálydolgozat') + '</span></nav>' +
      (running ? resumeCard(running) : '') + '<div class="card pad shared-test"><h1>' + S.t('📝 Osztálydolgozat') + '</h1>' +
      (items.length ? '<p class="lead">' + S.t('{n} kérdés', { n: items.length }) + (cfg.t ? ' · ⏱ ' + S.t('{n} perc', { n: cfg.t }) : '') + ' · ' + (cfg.m === 'vizsga' ? S.t('értékelés a végén') : S.t('azonnali visszajelzés')) + '</p>' +
        '<p class="muted">' + S.t('Témák:') + ' ' + topics.map(esc).join(', ') + '</p>' +
        '<form id="sh-form" class="row"><input type="text" id="sh-name" placeholder="' + S.esc(S.t('Írd be a neved')) + '" required style="padding:10px 12px;border-radius:10px;border:1px solid var(--line);min-width:220px">' +
        '<button class="btn primary" type="submit">' + S.t('Kezdés →') + '</button></form><p class="muted" style="font-size:.85rem">' + S.t('A végén mutasd meg a tanárodnak az eredményoldalt.') + '</p>'
        : '<p>' + S.t('Ez a dolgozat-link olyan témákra hivatkozik, amelyek ebben a változatban nem találhatók.') + '</p>') + '</div>';
    if (running) bindResume(main, running);
    var f = main.querySelector('#sh-form');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = main.querySelector('#sh-name').value.trim();
      run(main, items, cfg.m === 'vizsga' ? 'vizsga' : 'azonnali', 'osztaly', { seed: cfg.r, minutes: cfg.t || 0, label: S.t('Osztálydolgozat') + ' – ' + name, student: name, backHref: '#/', backLabel: S.t('Kezdőlap') });
    });
  }

  /* A tesztközpont nagy címsorai: iskolai szintek, egyetem, szakmák, felfedező. */
  var SECTIONS = [['altalanos', S.t('🎒 Általános iskola')], ['kozep', S.t('🏫 Középiskola')], ['egyetem', S.t('🎓 Egyetem')], ['szakma', S.t('🛠️ Szakmák')], ['sport', S.t('⚽ Sport és mozgás')], ['elet', S.t('🧭 Felnőtt élet')], ['felfedezo', S.t('🔍 Mi miből áll? (modellek)')]];
  function secOf(g) {
    if (g.id === 'felfedezo') return 'felfedezo';
    if (S.courseById && S.courseById(g.id)) return 'egyetem';
    var sj = S.subjects.filter(function (x) { return x.id === g.id; })[0];
    return sj ? (sj.stage || 'kozep') : 'kozep';
  }
  S.pageTeszt = function (main, params) {
    params = params || {};
    var running = loadRun();
    /* a tesztből nyitott linkről a Vissza gombbal jöttünk: a teszt magától folytatódik */
    if (running && running.auto && running.route === location.hash) return resumeRun(main, running);
    if (params.d) { var cfg = decodeCfg(params.d); if (cfg && cfg.s) return sharedTest(main, cfg, running && running.route === location.hash ? running : null); }
    var groups = buildGroups(), st = stats();
    function groupHtml(g) {
        var n = 0; g.topics.forEach(function (t) { n += t.questions.length; });
        return '<details class="card ts-group" style="--tile:' + g.color + '"' + (S.lang !== 'hu' && !g._tr ? ' lang="hu"' : '') + (g.topics.some(function (t) { return sel[g.id + '/' + t.id]; }) ? ' open' : '') + '>' +
          '<summary><span class="ico">' + g.icon + '</span><span class="ts-gt"><b>' + esc(g.title) + (S.trBadge && g.id !== 'felfedezo' && !(S.courseById && S.courseById(g.id)) ? S.trBadge(g) : S.lang !== 'hu' && g.id !== 'felfedezo' ? S.trBadge({}) : '') + '</b><small>' + S.t('{n} téma', { n: g.topics.length }) + ' · ' + S.t('{n} kérdés', { n: n }) + '</small></span>' +
          '<label class="ts-all"><input type="checkbox" data-group="' + g.id + '"> ' + S.t('mind') + '</label></summary>' +
          '<div class="ts-list">' + g.topics.map(function (t) {
            var key = g.id + '/' + t.id, p = topicPct(st, key);
            return '<label class="ts-topic"><input type="checkbox" data-key="' + key + '"' + (sel[key] ? ' checked' : '') + '><span' + (t.hu ? ' lang="hu"' : '') + '>' + esc(t.title) + '</span>' +
              (p != null ? '<span class="badge ' + (p >= 80 ? 'l1' : p >= 60 ? 'l2' : 'l3') + '">' + p + '%</span>' : '') + '<small>' + t.questions.length + '</small></label>';
          }).join('') + '</div></details>';
    }
    var saved = S.store.get('teszt.setup', { mode: 'azonnali', count: 20, sel: null });
    var help = saved.help !== false; /* 💡 Segítség gomb: alapból bekapcsolva */
    var sel = {};
    if (params.targy) groups.forEach(function (g) { if (g.id === params.targy) g.topics.forEach(function (t) { sel[g.id + '/' + t.id] = 1; }); });
    else if (saved.sel) saved.sel.forEach(function (k) { sel[k] = 1; });
    else groups.slice(0, 1).forEach(function (g) { g.topics.forEach(function (t) { sel[g.id + '/' + t.id] = 1; }); });
    var mode = saved.mode, count = saved.count;
    var total = 0; groups.forEach(function (g) { g.topics.forEach(function (t) { total += t.questions.length; }); });

    // gyenge témák: legalább 4 megválaszolt kérdés, 70% alatt
    var weak = [];
    groups.forEach(function (g) { g.topics.forEach(function (t) { var p = topicPct(st, g.id + '/' + t.id); if (p != null && st[g.id + '/' + t.id].n >= 4 && p < 70) weak.push({ g: g, t: t, p: p }); }); });
    weak.sort(function (a, b) { return a.p - b.p; });

    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Tesztközpont') + '</span></nav>' +
      '<h1>' + S.t('Tesztközpont') + '</h1>' + (running ? resumeCard(running) : '') + '<p class="lead">' + S.t('Válassz témákat, állítsd be a kérdések számát és a módot. A kérdésbankban jelenleg') + ' <b>' + total + '</b> ' + S.t('kérdés van, mindegyik 4 válaszlehetőséggel.') + '</p>' +
      (S.lang !== 'hu' ? '<p class="muted">' + S.t('Angol nézetben csak a már lefordított kérdések szerepelnek; a többi témát a magyar nézetben éred el.') + '</p>' : '') +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin:8px 0"><a class="btn" href="#/parbaj">' + S.t('⚔️ Párbaj egymás ellen') + '</a><a class="btn" href="#/sajat">' + S.t('✏️ Saját kérdéseim') + '</a><a class="btn" href="#/ismetles">' + S.t('🔁 Mai ismétlés') + (S.srsDue && S.srsDue().length ? ' (' + S.srsDue().length + ')' : '') + '</a></div>' +
      '<a class="card osz-promo" href="#/osszeallito"><span class="ico">🧩</span><span><b>' + S.t('Kérdés-összeállító') + '</b><small>' + S.t('Keress kulcsszóra az összes kérdés között, válogasd ki, ami kell, és készíts belőle vizsgát vagy nyomtatható dolgozatot.') + '</small></span><span class="btn primary">' + S.t('Megnyitás →') + '</span></a>' +
      (weak.length ? '<div class="note warn"><b class="t">' + S.t('Gyenge pontjaid: ezeket érdemes gyakorolni') + '</b><div class="chips" style="margin-top:6px">' + weak.slice(0, 6).map(function (w) {
        return '<button type="button" class="chip" data-weak="' + w.g.id + '/' + w.t.id + '">' + w.g.icon + ' ' + esc(w.t.title) + ' · ' + w.p + '%</button>';
      }).join('') + '</div></div>' : '') +
      '<div class="ts-find card pad"><input type="search" id="ts-find" aria-label="' + S.esc(S.t('Keresés tantárgyra, kurzusra vagy témára')) + '" placeholder="' + S.esc(S.t('🔎 Keresés tantárgyra, kurzusra vagy témára… (pl. fizika, Ohm, IFRS, sejt, 1848)')) + '" autocomplete="off">' +
      '<span class="muted" id="ts-find-n"></span><a class="btn sm" id="ts-find-q" href="#/osszeallito">' + S.t('🧩 Keresés a kérdések szövegében is') + '</a></div>' +
      '<div class="ts-layout"><div class="ts-topics">' + SECTIONS.map(function (sec) {
        var gs = groups.filter(function (g) { return secOf(g) === sec[0]; });
        if (!gs.length) return '';
        var qn = 0; gs.forEach(function (g) { g.topics.forEach(function (t) { qn += t.questions.length; }); });
        var any = gs.some(function (g) { return g.topics.some(function (t) { return sel[g.id + '/' + t.id]; }); });
        return '<details class="ts-section" data-sec="' + sec[0] + '"' + (any ? ' open' : '') + '><summary class="ts-sec-head"><span class="ts-sec-title">' + sec[1] + '</span>' +
          '<span class="ts-sec-meta">' + S.t(sec[0] === 'felfedezo' ? '{n} csoport' : sec[0] === 'egyetem' ? '{n} kurzus' : S.t('{n} tantárgy'), { n: gs.length }) + ' · ' + S.t('{n} kérdés', { n: qn }) + ' <b data-seccount="' + sec[0] + '"></b></span>' +
          '<label class="ts-all"><input type="checkbox" data-section="' + sec[0] + '"> ' + S.t('mind') + '</label></summary><div class="ts-sec-body">' + gs.map(groupHtml).join('') + '</div></details>';
      }).join('') + '</div>' +
      '<aside class="card pad ts-side"><h3>' + S.t('Beállítások') + '</h3>' +
      '<p class="muted" style="margin:0 0 4px">' + S.t('Visszajelzés') + '</p><div class="ts-modes">' +
      '<button type="button" data-mode="azonnali"><b>' + S.t('⚡ Azonnali') + '</b><span>' + S.t('Minden kérdés után kiírja, hogy helyes volt-e, magyarázattal.') + '</span></button>' +
      '<button type="button" data-mode="vizsga"><b>' + S.t('📝 Vizsga mód') + '</b><span>' + S.t('Csak a végén értékel. Közben visszaléphetsz és módosíthatsz.') + '</span></button></div>' +
      '<p class="muted" style="margin:14px 0 4px">' + S.t('Kérdések száma') + '</p><div class="seg" id="ts-count">' + [10, 20, 30, 50, 0].map(function (c) {
        return '<button type="button" data-c="' + c + '">' + (c || 'Mind') + '</button>';
      }).join('') + '</div>' +
      '<label class="ts-helpset"><input type="checkbox" id="ts-help"' + (help ? ' checked' : '') + '> <span>' + S.t('💡 Segítség gomb a kérdéseknél') + '<small>' + S.t('Nem árulja el a megoldást: megmutatja, mit kell csinálni, és kérhetsz felezést is.') + '</small></span></label>' +
      '<p class="ts-sum" id="ts-sum"></p><button type="button" class="btn primary" id="ts-start" style="width:100%;justify-content:center">' + S.t('Teszt indítása →') + '</button>' +
      '<button type="button" class="btn" id="ts-print" style="width:100%;justify-content:center;margin-top:8px">' + S.t('🖨 Nyomtatható feladatlap') + '</button>' +
      '<button type="button" class="btn" id="ts-link" style="width:100%;justify-content:center;margin-top:8px">' + S.t('🔗 Osztálydolgozat-link') + '</button><div id="ts-linkbox"></div>' +
      (S.store.get('teszt.history', []).length ? '<h3 style="margin-top:20px">' + S.t('Legutóbbi tesztjeid') + '</h3><ul class="ts-hist">' + S.store.get('teszt.history', []).slice(0, 5).map(function (h) {
        var gr = grade(h.pct);
        return '<li><b>' + h.pct + '%</b> <span class="badge">' + gr[0] + ' (' + gr[1] + ')</span> <small class="muted">' + S.t('{n} kérdés', { n: h.n }) + ' · ' + (h.mode === 'vizsga' ? S.t('vizsga') : S.t('azonnali')) + ' · ' + esc(h.date) + '</small></li>';
      }).join('') + '</ul>' : '') + '</aside></div>';

    function selected() {
      var qs = [];
      groups.forEach(function (g) { g.topics.forEach(function (t) { if (sel[g.id + '/' + t.id]) t.questions.forEach(function (q) { qs.push({ q: q, g: g, t: t }); }); }); });
      return qs;
    }
    function paint() {
      main.querySelectorAll('[data-mode]').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === mode); });
      main.querySelectorAll('#ts-count button').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === count); });
      main.querySelectorAll('[data-key]').forEach(function (i) { i.checked = !!sel[i.dataset.key]; });
      main.querySelectorAll('[data-group]').forEach(function (i) {
        var g = groups.filter(function (x) { return x.id === i.dataset.group; })[0];
        var k = g.topics.filter(function (t) { return sel[g.id + '/' + t.id]; }).length;
        i.checked = k === g.topics.length; i.indeterminate = k > 0 && k < g.topics.length;
      });
      (function () {
        var fi = main.querySelector('#ts-find'), cnt = main.querySelector('#ts-find-n'), qa = main.querySelector('#ts-find-q');
        if (!fi || fi.dataset.bound) return; /* a figyelő egyszer kerül fel (a paint() minden változáskor lefut) */
        fi.dataset.bound = '1';
        function ws(x) { return ' ' + x.replace(/[^a-z0-9]+/g, ' ') + ' '; }
        function hit(x, w) { return x.indexOf(' ' + w) >= 0; }
        var qText = {};
        groups.forEach(function (g) { g.topics.forEach(function (t) { qText[g.id + '/' + t.id] = t.questions.map(function (q) { return ws(S.norm(q.q + ' ' + q.options.join(' '))); }); }); });
        fi.addEventListener('input', function () {
          var qHits = 0;
          var q = S.norm(fi.value.trim()), words = q.split(/\s+/).filter(Boolean), hitT = 0;
          qa.href = '#/osszeallito' + (fi.value.trim() ? '?q=' + encodeURIComponent(fi.value.trim()) : '');
          main.querySelectorAll('.ts-section').forEach(function (sec) {
            var secTitle = S.norm(sec.querySelector('.ts-sec-title').textContent), secHit = false;
            sec.querySelectorAll('.ts-group').forEach(function (gr) {
              var gTitle = S.norm(gr.querySelector('.ts-gt b').textContent), gHit = false;
              var gAll = words.length && words.every(function (w) { return hit(ws(gTitle + ' ' + secTitle), w); });
              gr.querySelectorAll('.ts-topic').forEach(function (tp) {
                var tTitle = S.norm(tp.querySelector('span').textContent), key = tp.querySelector('input').dataset.key;
                var ok = !words.length || gAll || words.every(function (w) { return hit(ws(tTitle + ' ' + gTitle + ' ' + secTitle), w); });
                var nq = words.length ? (qText[key] || []).filter(function (x) { return words.every(function (w) { return hit(x, w); }); }).length : 0;
                var badge = tp.querySelector('.ts-qhit'); if (badge) badge.remove();
                if (!ok && nq) { ok = true; qHits += nq; tp.insertAdjacentHTML('beforeend', '<span class="badge ts-qhit">🔎 ' + S.t('{n} kérdés', { n: nq }) + '</span>'); }
                tp.hidden = !ok; if (ok) { gHit = true; if (words.length) hitT++; }
              });
              gr.hidden = !gHit; if (gHit) secHit = true;
              if (words.length) gr.open = gHit;
            });
            sec.hidden = !secHit;
            if (words.length) sec.open = secHit;
          });
          cnt.textContent = words.length ? (hitT ? S.t('{n} téma illik a keresésre', { n: hitT }) + (qHits ? ' ' + S.t('(ebből {n} kérdés szövegében is szerepel)', { n: qHits }) : '') + ' – ' + S.t('pipáld ki, amelyik kell.') : S.t('Nincs találat.')) : '';
        });
      })();
      main.querySelectorAll('[data-section]').forEach(function (i) {
        var tot = 0, k = 0;
        groups.forEach(function (g) { if (secOf(g) !== i.dataset.section) return; g.topics.forEach(function (t) { tot++; if (sel[g.id + '/' + t.id]) k++; }); });
        i.checked = tot > 0 && k === tot; i.indeterminate = k > 0 && k < tot;
        var lab = main.querySelector('[data-seccount="' + i.dataset.section + '"]');
        if (lab) lab.textContent = k ? '· ' + S.t('{n} téma kijelölve', { n: k }) : '';
      });
      var avail = selected().length, n = count ? Math.min(count, avail) : avail;
      main.querySelector('#ts-sum').innerHTML = avail ? S.t(mode === 'vizsga' ? S.t('<b>{n}</b> kérdés a kiválasztott <b>{a}</b> közül, vizsga módban.') : S.t('<b>{n}</b> kérdés a kiválasztott <b>{a}</b> közül, azonnali visszajelzéssel.'), { n: n, a: avail }) : S.t('Jelölj ki legalább egy témát!');
      main.querySelector('#ts-start').disabled = !avail;
      /* a kijelölés minden változáskor mentődik (nem csak indításkor): így egy újratöltés / visszalépés sem hozza vissza a régit */
      S.store.set('teszt.setup', { mode: mode, count: count, sel: Object.keys(sel), help: help });
    }
    main.querySelectorAll('label.ts-all').forEach(function (l) { l.addEventListener('click', function (e) { e.stopPropagation(); }); }); /* a „mind” ne nyissa / zárja a lenyílót */
    main.querySelectorAll('[data-key]').forEach(function (i) { i.addEventListener('change', function () { if (i.checked) sel[i.dataset.key] = 1; else delete sel[i.dataset.key]; paint(); }); });
    main.querySelectorAll('[data-group]').forEach(function (i) {
      i.addEventListener('change', function () {
        var g = groups.filter(function (x) { return x.id === i.dataset.group; })[0];
        g.topics.forEach(function (t) { if (i.checked) sel[g.id + '/' + t.id] = 1; else delete sel[g.id + '/' + t.id]; });
        paint();
      });
    });
    main.querySelectorAll('[data-section]').forEach(function (i) {
      i.addEventListener('change', function () {
        groups.forEach(function (g) {
          if (secOf(g) !== i.dataset.section) return;
          g.topics.forEach(function (t) { if (i.checked) sel[g.id + '/' + t.id] = 1; else delete sel[g.id + '/' + t.id]; });
        });
        paint();
      });
    });
    main.querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.mode; paint(); }); });
    main.querySelectorAll('#ts-count button').forEach(function (b) { b.addEventListener('click', function () { count = +b.dataset.c; paint(); }); });
    main.querySelectorAll('[data-weak]').forEach(function (b) {
      b.addEventListener('click', function () { sel = {}; sel[b.dataset.weak] = 1; paint(); main.querySelector('#ts-start').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    });
    main.querySelector('#ts-link').addEventListener('click', function () {
      var keys = Object.keys(sel);
      if (!keys.length) return;
      var mins = prompt(S.t('Időkorlát percben (0 = nincs időkorlát):'), count ? String(Math.round((count || 20) * 1.5)) : '0');
      if (mins === null) return;
      var cfg = { s: keys, n: count || 0, m: mode, t: Math.max(0, parseInt(mins, 10) || 0), r: Math.floor(Math.random() * 1e9) };
      var url = location.href.split('#')[0] + '#/teszt?d=' + encodeCfg(cfg);
      var box = main.querySelector('#ts-linkbox');
      box.innerHTML = '<div class="linkbox"><input type="text" readonly value="' + esc(url) + '"><button type="button" class="btn sm" id="ts-copy">' + S.t('Másolás') + '</button>' +
        '<small class="muted">' + S.t(cfg.t ? S.t('Küldd el ezt a linket a diákoknak. Mindenki ugyanazt a {n} kérdést kapja ugyanabban a sorrendben, {m} perc alatt. A link a weboldalas (GitHub Pages) változattal működik.') : S.t('Küldd el ezt a linket a diákoknak. Mindenki ugyanazt a {n} kérdést kapja ugyanabban a sorrendben. A link a weboldalas (GitHub Pages) változattal működik.'), { n: cfg.n || S.t('összes'), m: cfg.t }) + '</small></div>';
      var inp = box.querySelector('input'); inp.select();
      box.querySelector('#ts-copy').addEventListener('click', function () {
        inp.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* régi böngésző */ }
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { ok = true; }, function () {});
        this.textContent = S.t('✔ Másolva');
      });
    });
    main.querySelector('#ts-print').addEventListener('click', function () {
      var pool = S.shuffle(selected()), list = count ? pool.slice(0, count) : pool;
      printSheet(list);
    });
    main.querySelector('#ts-help').addEventListener('change', function () { help = this.checked; paint(); });
    if (running) bindResume(main, running);
    main.querySelector('#ts-start').addEventListener('click', function () {
      S.store.set('teszt.setup', { mode: mode, count: count, sel: Object.keys(sel), help: help });
      var pool = S.shuffle(selected());
      run(main, count ? pool.slice(0, count) : pool, mode);
    });
    paint();
  };

  /* ---------- nyomtatható feladatlap megoldókulccsal ---------- */
  function plain(t) { return String(t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1').replace(/\[\[[^|\]]+\|(.+?)\]\]/g, '$1'); }
  function printSheet(items, title) {
    var qs = items.map(function (it) {
      var opts = S.shuffle(it.q.options.map(function (t, k) { return { t: t, ok: k === it.q.answer }; }));
      return { q: it.q, t: it.t, g: it.g, opts: opts };
    });
    var topics = [];
    qs.forEach(function (x) { var n = x.g.title + ' – ' + x.t.title; if (topics.indexOf(n) < 0) topics.push(n); });
    var html = '<!doctype html><html lang="hu"><head><meta charset="utf-8"><title>' + S.t('Feladatlap – MiTudi') + '</title><style>' +
      'body{font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111;max-width:780px;margin:24px auto;padding:0 16px}' +
      'h1{font-size:20px;margin:0 0 4px}.meta{color:#555;font-size:12px;margin-bottom:14px}.name{display:flex;gap:24px;margin:10px 0 18px}' +
      '.name span{flex:1;border-bottom:1px solid #999;padding-bottom:2px}ol.q>li{margin:0 0 12px;break-inside:avoid}ol.q>li>b{display:block;margin-bottom:4px}' +
      '.o{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}.o div:before{content:"☐ ";}' +
      '.key{break-before:page}.key ol{columns:3;font-size:12px}.key li{break-inside:avoid;margin-bottom:4px}' +
      '@media print{.noprint{display:none}}</style></head><body>' +
      '<p class="noprint"><button data-print="1">' + S.t('🖨 Nyomtatás') + '</button></p>' +
      '<h1>' + esc(title || S.t('Feladatlap')) + '</h1><div class="meta">' + (topics.length > 6 ? topics.slice(0, 6).map(esc).join(' · ') + ' · …' : topics.map(esc).join(' · ')) + '<br>' + S.t('{n} kérdés', { n: qs.length }) + ' · MiTudi</div>' +
      '<div class="name"><span>' + S.t('Név:') + '</span><span>' + S.t('Osztály:') + '</span><span>' + S.t('Dátum:') + '</span><span>Pont: &nbsp;&nbsp;&nbsp;/ ' + qs.length + '</span></div>' +
      '<ol class="q">' + qs.map(function (x) {
        return '<li><b>' + esc(plain(x.q.q)) + '</b><div class="o">' + x.opts.map(function (o, k) { return '<div>' + LETTERS[k] + ') ' + esc(plain(o.t)) + '</div>'; }).join('') + '</div></li>';
      }).join('') + '</ol>' +
      '<div class="key"><h1>' + S.t('Megoldókulcs') + '</h1><ol>' + qs.map(function (x) {
        var k = x.opts.findIndex(function (o) { return o.ok; });
        return '<li><b>' + LETTERS[k] + '</b> – ' + esc(plain(x.opts[k].t)) + '</li>';
      }).join('') + '</ol></div></body></html>';
    var w = window.open('', '_blank');
    if (!w) { alert(S.t('A böngésző letiltotta az új ablakot. Engedélyezd a felugró ablakokat ehhez az oldalhoz.')); return; }
    w.document.open(); w.document.write(html); w.document.close(); if (S.printBind) S.printBind(w);
  }

  /* ---------- napi kihívás: dátumból kevert, mindenkinek ugyanaz az 5 kérdés ---------- */
  function seeded(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  S.dailyKey = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  S.startDaily = function (main) {
    var all = [];
    var uni = S.level === 'egyetem';
    buildGroups().filter(function (g) { return uni ? g.kind === 'Egyetem' || g.id === 'felfedezo' || g.kind === 'Középiskola' : g.kind !== 'Egyetem'; }).forEach(function (g) { g.topics.forEach(function (t) { t.questions.forEach(function (q) { if (q.options.length === 4) all.push({ q: q, g: g, t: t }); }); }); });
    var key = S.dailyKey() + (uni ? 'u' : ''), seed = 0;
    for (var i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) % 4294967296;
    var rnd = seeded(seed);
    for (var j = all.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)); var tmp = all[j]; all[j] = all[k]; all[k] = tmp; }
    run(main, all.slice(0, 5), 'azonnali', 'napi');
  };

  /* ---------- ✏️ Tábla: egyszerű rajzlap a levezetéshez ----------
   * S.tabla(doboz, { strokes: [] }) – a vonalak ADATKÉNT élnek a megadott tömbben (a hívó őrzi meg, pl. kérdésenként),
   * így átméretezéskor, témaváltáskor és újrarajzoláskor sem vesznek el. Egér, ujj és toll (pointer events).
   * Egy vonal: { c: 'fg'|'accent'|'bad'|'ok', w: vastagság, e: radír?, p: [x, y, x, y, …] } (CSS-pixelben);
   * a „mindent töröl” egy { clear: true } jel, így az is visszavonható. Semmit nem ment a böngészőbe. */
  var TB_COLORS = [['fg', 'Alapszín'], ['accent', 'Kék'], ['bad', 'Piros'], ['ok', 'Zöld']];
  var TB_SIZES = [[2, 'Vékony'], [4, 'Közepes'], [8, 'Vastag']];
  S.tabla = function (box, o) {
    o = o || {};
    var strokes = o.strokes || [], color = 'fg', size = 4, erase = false;
    box.classList.add('tb');
    box.innerHTML = '<div class="tb-bar" role="toolbar" aria-label="' + esc(S.t('A tábla eszközei')) + '">' +
      '<span class="tb-grp">' + TB_COLORS.map(function (c) {
        return '<button type="button" class="tb-col" data-tbc="' + c[0] + '" style="--tb-c:var(--' + c[0] + ')" aria-label="' + esc(S.t('Toll: {c}', { c: S.t(c[1]) })) + '" title="' + esc(S.t(c[1])) + '"><i></i></button>';
      }).join('') + '</span><span class="tb-grp">' + TB_SIZES.map(function (s) {
        return '<button type="button" class="tb-size" data-tbs="' + s[0] + '" aria-label="' + esc(S.t(s[1])) + '" title="' + esc(S.t(s[1])) + '"><i style="width:' + (s[0] + 3) + 'px;height:' + (s[0] + 3) + 'px"></i></button>';
      }).join('') + '</span><span class="tb-grp">' +
      '<button type="button" class="tb-btn" data-tbe aria-pressed="false">' + S.t('🧽 Radír') + '</button>' +
      '<button type="button" class="tb-btn" data-tbu>' + S.t('↶ Vissza') + '</button>' +
      '<button type="button" class="tb-btn" data-tbx>' + S.t('🗑 Törlés') + '</button></span></div>' +
      '<div class="tb-stage"><canvas class="tb-cv" role="img" aria-label="' + esc(S.t('Rajzlap: itt vezetheted le a számolást egérrel, ujjal vagy tollal')) + '"></canvas></div>';
    var stage = box.querySelector('.tb-stage'), cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, scale = 1, cur = null, raf = 0;
    function cssVar(k) { var v = getComputedStyle(box).getPropertyValue('--' + k).trim(); return v || '#888'; }
    function visible() {
      var k = strokes.length - 1;
      while (k >= 0 && !strokes[k].clear) k--;
      return strokes.slice(k + 1);
    }
    /* ha a rajz nagyobb, mint a (kisebbre vett) lap, arányosan kicsinyítve fér el – semmi nem vész el */
    function fit(list) {
      var mx = 0, my = 0;
      list.forEach(function (s) { for (var j = 0; j < s.p.length; j += 2) { if (s.p[j] > mx) mx = s.p[j]; if (s.p[j + 1] > my) my = s.p[j + 1]; } });
      return Math.min(1, mx ? (W - 6) / mx : 1, my ? (H - 6) / my : 1);
    }
    function paintStroke(s, cols) {
      var p = s.p, n = p.length / 2;
      if (!n) return;
      ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ctx.fillStyle = s.e ? '#000' : cols[s.c] || cols.fg;
      ctx.lineWidth = s.e ? s.w * 4 : s.w;
      if (n === 1) { ctx.beginPath(); ctx.arc(p[0], p[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(p[0], p[1]);
      /* sima vonal: másodfokú görbék a pontok közti felezőpontokon át */
      for (var j = 1; j < n - 1; j++) {
        var x = p[j * 2], y = p[j * 2 + 1];
        ctx.quadraticCurveTo(x, y, (x + p[j * 2 + 2]) / 2, (y + p[j * 2 + 3]) / 2);
      }
      ctx.lineTo(p[(n - 1) * 2], p[(n - 1) * 2 + 1]);
      ctx.stroke();
    }
    function redraw() {
      raf = 0;
      if (!W || !H) return;
      var list = visible(), cols = {};
      TB_COLORS.forEach(function (c) { cols[c[0]] = cssVar(c[0]); });
      if (!cur) scale = fit(list);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      list.forEach(function (s) { paintStroke(s, cols); });
      ctx.globalCompositeOperation = 'source-over';
      var u = box.querySelector('[data-tbu]'), x = box.querySelector('[data-tbx]');
      if (u) u.disabled = !strokes.length;
      if (x) x.disabled = !list.length;
    }
    function later() { if (!raf) raf = window.requestAnimationFrame ? window.requestAnimationFrame(redraw) : setTimeout(redraw, 16); }
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h || (w === W && h === H && dpr === (window.devicePixelRatio || 1))) return;
      W = w; H = h; dpr = window.devicePixelRatio || 1;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      redraw();
    }
    function pt(e) {
      var r = cv.getBoundingClientRect();
      return [Math.round((e.clientX - r.left) / scale * 10) / 10, Math.round((e.clientY - r.top) / scale * 10) / 10];
    }
    function add(e) {
      var q = pt(e), p = cur.p, n = p.length;
      if (n && Math.abs(p[n - 2] - q[0]) + Math.abs(p[n - 1] - q[1]) < 0.8) return;
      p.push(q[0], q[1]);
    }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* régi böngésző */ }
      cur = { c: color, w: size, e: erase, p: [] };
      strokes.push(cur); add(e); later();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!cur) return;
      var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      (list && list.length ? list : [e]).forEach(add);
      later();
    });
    function end() { if (!cur) return; cur = null; later(); if (o.onChange) o.onChange(strokes); }
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('lostpointercapture', end);
    function tools() {
      box.querySelectorAll('[data-tbc]').forEach(function (b) { var on = !erase && b.dataset.tbc === color; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      box.querySelectorAll('[data-tbs]').forEach(function (b) { var on = +b.dataset.tbs === size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      var eb = box.querySelector('[data-tbe]'); eb.classList.toggle('on', erase); eb.setAttribute('aria-pressed', erase);
      box.classList.toggle('tb-erasing', erase);
    }
    function undo() { if (strokes.length) { strokes.pop(); redraw(); if (o.onChange) o.onChange(strokes); } }
    box.querySelector('.tb-bar').addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b) return;
      if (b.dataset.tbc) { color = b.dataset.tbc; erase = false; }
      else if (b.dataset.tbs) size = +b.dataset.tbs;
      else if (b.hasAttribute('data-tbe')) erase = !erase;
      else if (b.hasAttribute('data-tbu')) undo();
      else if (b.hasAttribute('data-tbx')) { if (visible().length) { strokes.push({ clear: true, p: [] }); redraw(); if (o.onChange) o.onChange(strokes); } }
      tools();
    });
    box.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); e.stopPropagation(); undo(); }
    });
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!document.body.contains(box)) { ro.disconnect(); return; } resize(); }) : null;
    if (ro) ro.observe(stage);
    function onWin() { if (!document.body.contains(box)) { window.removeEventListener('resize', onWin); return; } resize(); }
    window.addEventListener('resize', onWin); /* a nagyítás (devicePixelRatio) változása is */
    /* témaváltáskor (világos / sötét) az alapszín is vált: újrarajzolás */
    var mo = window.MutationObserver ? new MutationObserver(function () { if (!document.body.contains(box)) { mo.disconnect(); return; } later(); }) : null;
    if (mo) mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-scheme', 'class'] });
    tools(); resize();
    return { redraw: redraw, resize: resize, strokes: strokes, undo: undo };
  };

  /* ---------- 💡 Segítség: mit kell itt csinálni? (a megoldás elárulása nélkül) ----------
   * 1. szint: a kérdés saját „hint” mezője, vagy a leckéjének (modelljének) a kérdéshez leginkább illő része:
   *    a cím + a tipp vagy 1–2 mondat. Válaszszivárgás-őr: ami a helyes választ tartalmazza, kimarad.
   *    Mellé egy általános „hogyan fogj hozzá” mondat a kérdés típusa szerint. 2. szint: felezés (50:50). */
  var STOP = {};
  ('a az egy es vagy hogy nem is de ha mi mit mely melyik melyek milyen mikor hol hogyan miert mennyi hany van vannak volt ' +
    'lesz ez ezt ezek ezzel azt azok ami amely amelyik amit amik aki kell lehet csak meg mar mint igen sem minden nagyon ki be fel le el ' +
    'ra re rol bol ben ban nak nek val vel tol ig kozul kozott szerint utan elott alatt felett mellett eseten soran altal szamara ' +
    'helyes valasz igaz hamis allitas kerdes leginkabb legjobban jellemzo jelent jelenti nevezzuk hivjuk tortenik sok keves mas masik egyik ' +
    'mindket kb pl stb pedig ugyanis tehat ezert akkor amikor mert illetve mindig soha nincs van-e vagyis ugy igy itt ott the of and in to for').split(' ').forEach(function (w) { STOP[w] = 1; });
  function toks(s) { return (S.norm(plain(s)).match(/[a-z0-9]+(?:[.,][0-9]+)*/g) || []); }
  function words(s) { return toks(s).filter(function (w) { return !STOP[w] && (w.length >= 3 || /\d/.test(w)); }); }
  function stem(w) { return /\d/.test(w) ? w : w.slice(0, 5); }
  function stemSet(s) { var o = {}; words(s).forEach(function (w) { o[stem(w)] = 1; }); return o; }
  /* mondatokra bontás (a „pl.”, „kb.” rövidítéseknél nem vág) */
  /* a darabolás után félbemaradt jelölés (** vagy `) ne rontsa el a megjelenítést */
  function tidy(x) {
    if ((x.match(/\*\*/g) || []).length % 2) x = x.replace(/\*\*/g, '');
    if ((x.match(/`/g) || []).length % 2) x = x.replace(/`/g, '');
    if ((x.match(/\(/g) || []).length !== (x.match(/\)/g) || []).length) x = x.replace(/[()]/g, '');
    return x.replace(/^[\s–—:;,-]+/, '').trim();
  }
  function sentences(text) {
    var t = String(text || '').replace(/\n\s*(?:[-*]|\d+\.)\s+/g, ' • ').replace(/\s+/g, ' ').trim()
      .replace(/\b(pl|kb|stb|ún|ill|vö|Pl|Kb|db|ca|ld|sz|ny|kr|Kr|e|i|[IVXLC]+|[A-Z])\.(?=\s)/g, '$1\u2024');
    /* mondathatár: írásjel (+ záró zárójel, idézőjel, jelölés) után szóköz, majd NAGYBETŰ – így a „2026. január” nem vág */
    var out = [], from = 0, re = /[.!?]+[)"”’*`]*\s+/g, m;
    while ((m = re.exec(t))) {
      var rest = t.slice(m.index + m[0].length).replace(/^[*`„"(•\s]+/, ''), ch = rest.charAt(0);
      if (ch && ch !== ch.toLowerCase()) { out.push(t.slice(from, m.index + m[0].length)); from = m.index + m[0].length; }
    }
    out.push(t.slice(from));
    return out.map(function (x) {
      x = tidy(x.replace(/\u2024/g, '.').replace(/^•\s*/, ''));
      if (x.length > 280) { x = x.slice(0, 270).replace(/\s+\S*$/, '').replace(/\*+$/, ''); x = tidy(x) + ' …'; }
      return x;
    }).filter(function (x) { return x.length > 2; });
  }
  function hintSource(t) {
    var href = t && t.href || '', m = href.match(/^#\/lecke\/([^/]+)\/([^/?]+)/), mm = href.match(/^#\/felfedezo\/([^/?]+)/);
    if (m) {
      var s = S.subjects.filter(function (x) { return x.id === m[1]; })[0], l = s && (s.lessons || []).filter(function (x) { return x.id === m[2]; })[0];
      if (l && l.sections && l.sections.length) return { kind: 'lecke', href: href, title: l.title, secs: l.sections.filter(function (x) { return x && (x.text || x.tip); }) };
    }
    if (mm && S.models && S.models[mm[1]]) {
      var md = S.models[mm[1]];
      return { kind: 'modell', href: href, title: md.title, secs: [{ title: md.title, text: md.intro || md.summary || '' }].concat((md.parts || []).filter(function (p) { return p.what; }).map(function (p) { return { title: p.name, text: p.what }; })) };
    }
    return { kind: '', href: href && /^#\//.test(href) && !/^#\/(ismetles|teszt)/.test(href) ? href : '', title: t && t.title || '', secs: [] };
  }
  function strategy(q, opts) {
    var qt = ' ' + toks(q.q).join(' ') + ' ';
    var num = opts.filter(function (o) { return /\d/.test(o) && plain(o).length <= 22 && !/^\D*\b1\d{3}|20\d\d\b/.test(plain(o)); }).length;
    var years = opts.filter(function (o) { o = plain(o); return /\b(1\d{3}|20\d\d)\b/.test(o) && !/Ft|%|forint|euró|\d \d{3}/i.test(o); }).length;
    if (/ (mikor|melyik evben|melyik szazadban|hanyban) /.test(qt) || years >= 3 && !/ (hany|mennyi|mekkora|szamold|szamitsd) /.test(qt)) return S.t('Időrendi kérdés: idézd fel, melyik korszakhoz és milyen eseményekhez kapcsolódik a téma, és helyezd el az időszalagon. Ami túl korai vagy túl késői, az kiesik.');
    if (/ (nem|kiveve|helytelen|hamis) /.test(qt) && /melyik|mi |mit /.test(qt)) return S.t('Figyelj a tagadásra: itt azt a választ keresed, amelyik NEM igaz, vagy nem illik a többi közé. Nézd végig a válaszokat egyenként, és mindegyikről döntsd el, igaz-e.');
    if (num >= 3 || / (hany|mennyi|szamold|szamitsd|mekkora|hanyszor) /.test(qt)) return S.t('Számolós feladat: írd ki, mit tudsz (adatok, mértékegységek), döntsd el, melyik szabály vagy képlet kell, és számolj lépésenként. A ✏️ Táblán le is vezetheted. A végén becsüld meg, reális-e az eredmény.');
    if (/ angol| english/.test(qt)) return S.t('Szakszavas kérdés: gondold végig, hol hallottad a kifejezést; a többi lehetőség ugyanabból a témából való, ezért a pontos jelentésre figyelj.');
    if (/ (mit jelent|meghatarozas|fogalom|fogalomra|nevezzuk|hivjuk) /.test(qt)) return S.t('Fogalmas kérdés: mielőtt a válaszokat elolvasod, idézd fel a saját szavaiddal, mit jelent a fogalom, és keresd azt a választ, amelyik ugyanezt mondja.');
    if (/ miert /.test(qt)) return S.t('Ok-okozati kérdés: azt a választ keresd, amelyik valóban MEGMAGYARÁZZA a jelenséget, nem elég, ha csak igaz állítás.');
    if (/ (mi tortenik|mi lesz|mi lenne|mi valtozik|ha ) /.test(qt)) return S.t('Képzeld el a folyamatot lépésről lépésre: mi változik először, és az mire hat tovább?');
    return S.t('Olvasd el figyelmesen a kérdést, keresd meg benne a kulcsszót, és zárd ki először azokat a válaszokat, amelyek biztosan nem jók. Gyakran kettő gyorsan kiesik.');
  }
  /* igaz, ha a szöveg elárulná a helyes választ */
  function leakTest(q) {
    var ans = String(q.options[q.answer] == null ? '' : q.options[q.answer]), at = toks(ans), an = ' ' + at.join(' ') + ' ';
    var qs0 = stemSet(q.q), wrong = {};
    q.options.forEach(function (o, k) { if (k !== q.answer) words(o).forEach(function (w) { wrong[stem(w)] = 1; }); });
    /* a helyes válasz „árulkodó” szavai: amelyek se a kérdésben, se a rossz válaszokban nincsenek */
    var dist = words(ans).filter(function (w, k, a) { return a.indexOf(w) === k && !qs0[stem(w)] && !wrong[stem(w)]; });
    var numeric = /\d/.test(ans) && at.length <= 4;
    /* rokon szóalak (toldalék, igekötő): közös 4–5 betűs eleje, vagy az egyik eleje benne van a másikban (kikapcsolni ~ kapcsold) */
    function kin(a, b) {
      if (/\d/.test(a) || /\d/.test(b)) return a === b;
      var n = Math.min(5, a.length, b.length);
      if (n >= 4 && a.slice(0, n) === b.slice(0, n)) return true;
      return (b.length >= 5 && a.indexOf(b.slice(0, 5)) > 0) || (a.length >= 5 && b.indexOf(a.slice(0, 5)) > 0);
    }
    return function (s) {
      var st = toks(s), sn = ' ' + st.join(' ') + ' ';
      if (at.length && (an.trim().length > 2 || numeric) && sn.indexOf(an) >= 0) return true;
      if (!dist.length) return false;
      var sw = st.filter(function (w) { return w.length >= 3 || /\d/.test(w); });
      var hits = dist.filter(function (w) { return sw.some(function (x) { return kin(w, x); }); }), hit = hits.length;
      /* egy hosszú, árulkodó szó is elég (pl. „alapjánál”), ha a válasz rövid */
      if (dist.length >= 2) return hit / dist.length >= 0.5 || (dist.length <= 6 && hits.some(function (w) { return w.length >= 8; }));
      return hit === 1 && dist[0].length >= 5 && at.length <= 4 && !/\d/.test(dist[0]);
    };
  }
  S.testHint = function (item) {
    var q = item.q, t = item.t || {}, src = hintSource(t), opts = (q.options || []).map(String);
    var out = { src: 'none', strat: strategy(q, opts), lessonHref: src.href, topic: t.title || '', leak: false, title: '', text: '' };
    var leaks = leakTest(q);
    if (q.hint) {
      var hs = sentences(q.hint), ok = hs.filter(function (x) { return !leaks(x); });
      if (ok.length < hs.length) out.leak = true;
      if (ok.length) { out.src = 'hint'; out.text = ok.join(' '); return out; }
    }
    if (!src.secs.length) return out;
    /* relevancia: a kérdés szavai kétszer, a válaszoké egyszer számítanak; a ritka (sok részben elő nem forduló) szavak többet érnek */
    var qw = {}, N = src.secs.length;
    words(opts.join(' ')).forEach(function (w) { qw[stem(w)] = 1; });
    words(q.q).forEach(function (w) { qw[stem(w)] = 2; });
    var docs = src.secs.map(function (x) { return { s: x, ti: stemSet(x.title), tx: stemSet((x.text || '') + ' ' + (x.tip || '')) }; });
    var df = {};
    docs.forEach(function (d) { Object.keys(qw).forEach(function (w) { if (d.ti[w] || d.tx[w]) df[w] = (df[w] || 0) + 1; }); });
    docs.forEach(function (d) {
      d.sc = 0;
      Object.keys(qw).forEach(function (w) { if (d.ti[w] || d.tx[w]) d.sc += qw[w] * Math.log(1 + N / df[w]) * (d.ti[w] ? 2 : 1); });
    });
    var ranked = docs.filter(function (d) { return d.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 4);
    var fallbackTitle = '', fallback = null;
    function finish(d, pick) {
      pick.sort(function (a, b) { return a.k - b.k; });
      var txt = '';
      pick.forEach(function (c) { if (!txt || txt.length + c.t.length < 360) txt += (txt ? ' ' : '') + c.t; });
      out.src = 'section'; out.title = d.s.title || src.title; out.text = txt;
      return out;
    }
    /* a legjobb részek közül az első, amelyben van a kérdéshez illő (és a választ el nem áruló) mondat */
    for (var r = 0; r < ranked.length; r++) {
      var d = ranked[r];
      if (leaks(d.s.title || '')) { out.leak = true; continue; }
      if (!fallbackTitle) fallbackTitle = d.s.title || '';
      var cand = sentences(d.s.text).map(function (x, k) { return { t: x, k: k, tip: false }; });
      if (d.s.tip) sentences(d.s.tip).forEach(function (x, k) { cand.push({ t: x, k: 1000 + k, tip: true }); });
      var good = cand.filter(function (c) { if (leaks(c.t)) { out.leak = true; return false; } return true; });
      if (!good.length) continue;
      good.forEach(function (c) { var ws = stemSet(c.t); c.sc = (c.tip ? 0.5 : 0); Object.keys(qw).forEach(function (w) { if (ws[w]) c.sc += qw[w]; }); });
      var pick = good.filter(function (c) { return c.sc >= 1; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 2);
      if (pick.length) return finish(d, pick);
      if (!fallback) fallback = [d, good.slice(0, 1)];
    }
    if (fallback) return finish(fallback[0], fallback[1]);
    if (fallbackTitle) { out.src = 'title'; out.title = fallbackTitle; }
    return out;
  };

  /* ---------- ▶ a félbehagyott teszt megőrzése (teszt.futo) ----------
   * Minden válasz és lapozás után elmentjük, így ha a diák elkattint (lecke, Tudtad?, másik oldal, újratöltés),
   * a Tesztközpont felajánlja a folytatást; ha a tesztből nyitott linkről a Vissza gombbal jön vissza, magától folytatódik. */
  var RUN_KEY = 'teszt.futo', liveFinish = {};
  function loadRun() { var st = S.store.get(RUN_KEY, null); return st && st.v === 1 && st.items && st.items.length ? st : null; }
  function clearRun() { S.store.set(RUN_KEY, null); }
  function resumeRun(main, st) {
    st.auto = false; S.store.set(RUN_KEY, st);
    var ro = Object.assign({}, st.ropts || {}, { restore: st, kind: st.kind });
    if (liveFinish[st.id]) ro.onFinish = liveFinish[st.id];
    (S.runTest || function (m, it, md, o) { run(m, it, md, o.kind, o); })(main, st.items.map(function (x) { return { q: x.q, g: x.g, t: x.t, meta: x.meta }; }), st.mode, ro);
  }
  function resumeCard(st) {
    var done = st.items.filter(function (x) { return x.pick != null; }).length;
    return '<div class="card ts-resume" role="region" aria-label="' + esc(S.t('Megkezdett teszt')) + '"><span class="ico" aria-hidden="true">▶</span><div><b>' + S.t('Folytatod a megkezdett tesztet? ({d}/{n} kérdés kész)', { d: done, n: st.items.length }) + '</b>' +
      '<small>' + esc(st.ropts && st.ropts.label || (st.mode === 'vizsga' ? S.t('📝 Vizsga mód') : S.t('⚡ Azonnali visszajelzés'))) + (st.deadline ? ' · ⏱ ' + S.t('az idő közben is telik') : '') + '</small></div>' +
      '<div class="row"><button type="button" class="btn primary" id="ts-resume">' + S.t('Folytatás') + '</button><button type="button" class="btn" id="ts-drop">' + S.t('Új teszt') + '</button></div></div>';
  }
  function bindResume(main, st, after) {
    var a = main.querySelector('#ts-resume'), b = main.querySelector('#ts-drop');
    if (a) a.addEventListener('click', function () { resumeRun(main, st); });
    if (b) b.addEventListener('click', function () { clearRun(); var c = main.querySelector('.ts-resume'); if (c) c.remove(); if (after) after(); });
  }
  /* a tesztből nyitott linkről a Vissza gombbal visszatérve: más futtatók oldalán (összeállító, ismétlés, felkészítő …) is folytatódik */
  if (window.addEventListener && typeof document !== 'undefined') window.addEventListener('hashchange', function () {
    document.documentElement.classList.remove('ts-tb-lock');
    var st = loadRun();
    if (!st || !st.auto || location.hash !== st.route || /^#\/teszt(\?|$)/.test(st.route)) return;
    setTimeout(function () {
      S.need(function () {
        var main = document.getElementById('main'), cur = loadRun();
        if (main && cur && cur.auto && location.hash === cur.route && !main.querySelector('.ts-run')) resumeRun(main, cur);
      });
    }, 30);
  });

  /* ---------- a teszt futtatása ---------- */
  /* Más modulok (pl. a vizsgafelkészítő) számára. */
  S.testGroups = buildGroups;
  S.printSheet = printSheet;
  S.testItems = function (groupId, topicIds) {
    var out = [];
    buildGroups().forEach(function (g) {
      if (g.id !== groupId) return;
      g.topics.forEach(function (t) { if (!topicIds || topicIds.indexOf(t.id) >= 0) t.questions.forEach(function (q) { out.push({ q: q, g: g, t: t }); }); });
    });
    return out;
  };
  S.runTest = function (main, items, mode, opts) { run(main, items, mode, opts && opts.kind, opts || {}); };
  S.testGrade = grade;

  function run(main, items, mode, kind, ropts) {
    ropts = ropts || {};
    var orng = ropts.seed != null ? seeded(ropts.seed + 7) : null;
    var rs = ropts.restore || null;
    var qs = items.map(function (it, n) {
      var base = it.q.options.map(function (t, k) { return { t: t, ok: k === it.q.answer, o: k }; });
      var r = rs && rs.items[n];
      if (r && r.order && r.order.length === base.length) {
        return { q: it.q, g: it.g, t: it.t, meta: it.meta, opts: r.order.map(function (k) { return base[k]; }), pick: r.pick, locked: !!r.locked, help: r.help || 0, halved: r.halved || null, strokes: [] };
      }
      var opts = orng ? sshuffle(base, orng) : S.shuffle(base);
      return { q: it.q, g: it.g, t: it.t, meta: it.meta, opts: opts, pick: null, locked: false, help: 0, halved: null, strokes: [] };
    });
    var i = rs ? Math.min(rs.i || 0, qs.length - 1) : 0, t0 = rs ? rs.t0 : Date.now(), finished = false, timer = null;
    /* 💡 Segítség: a Tesztközpont beállítása szerint (az osztálydolgozatban nincs) */
    var helpOn = ropts.help != null ? !!ropts.help : kind !== 'osztaly' && S.store.get('teszt.setup', {}).help !== false;
    var tbOpen = false, tbBig = false, hintCache = {};
    var runId = rs ? rs.id : String(Date.now()) + Math.floor(Math.random() * 1000), route = rs ? rs.route : location.hash;
    var deadline = rs ? rs.deadline || 0 : ropts.minutes ? t0 + ropts.minutes * 60000 : 0;
    if (ropts.onFinish) liveFinish[runId] = ropts.onFinish;
    var keepOpts = {};
    ['label', 'backHref', 'backLabel', 'minutes', 'student', 'seed', 'help'].forEach(function (k) { if (ropts[k] != null) keepOpts[k] = ropts[k]; });
    function save() {
      if (finished) return;
      S.store.set(RUN_KEY, { v: 1, id: runId, route: route, mode: mode, kind: kind || '', ropts: keepOpts, t0: t0, deadline: deadline, i: i, auto: false,
        items: qs.map(function (x) {
          return { q: x.q, g: { id: x.g.id, title: x.g.title, icon: x.g.icon, color: x.g.color, srs: x.g.srs }, t: { id: x.t.id, title: x.t.title, href: x.t.href, hu: x.t.hu }, meta: x.meta,
            order: x.opts.map(function (o) { return o.o; }), pick: x.pick, locked: x.locked, help: x.help, halved: x.halved };
        }) });
    }
    window.scrollTo(0, 0);
    if (deadline) {
      timer = setInterval(function () {
        var el = main.querySelector('#ts-timer');
        if (!el || finished) { if (!el) { clearInterval(timer); } return; }
        var left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
        el.textContent = '⏱ ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
        el.classList.toggle('low', left < 120);
        if (!left) { clearInterval(timer); finished = true; alert(S.t('Lejárt az idő! A dolgozatot beadtuk.')); results(); }
      }, 500);
    }

    function palette() {
      return '<div class="ts-pal" role="group" aria-label="' + S.esc(S.t('Kérdések')) + '">' + qs.map(function (x, k) {
        var cls = k === i ? 'cur' : '', st = '';
        if (mode === 'azonnali' && x.locked) { cls += x.opts[x.pick].ok ? ' ok' : ' bad'; st = x.opts[x.pick].ok ? S.t('helyes') : S.t('hibás'); }
        else if (x.pick != null) { cls += ' done'; st = S.t('megválaszolva'); }
        if (x.help) { cls += ' helped'; st += (st ? ', ' : '') + S.t('segítséggel'); }
        return '<button type="button" data-go="' + k + '" class="' + cls + '" aria-label="' + S.esc(S.t('{n}. kérdés', { n: k + 1 }) + (st ? ' – ' + st : '')) + '"' + (k === i ? ' aria-current="step"' : '') + '>' + (k + 1) + '</button>';
      }).join('') + '</div>';
    }
    /* azonnali módban a számok alatt az előző kérdés részletes megoldása marad kint */
    function prevExplain() {
      if (mode !== 'azonnali') return '';
      var k = i - 1; while (k >= 0 && !qs[k].locked) k--;
      if (k < 0) return '';
      var y = qs[k], ok = y.opts[y.pick].ok, right = y.opts.filter(function (o) { return o.ok; })[0];
      return '<div class="ts-prevx ' + (ok ? 'ok' : 'bad') + '"><div class="ts-prevx-h"><b>' + S.t('{n}. kérdés megoldása', { n: k + 1 }) + '</b><span>' + (ok ? S.t('✔ Eltaláltad') : S.t('✘ Nem találtad el')) + '</span></div>' +
        '<p class="ts-prevx-q">' + S.inline(y.q.q) + '</p>' +
        (ok ? '' : '<p class="ts-prevx-you">Te: ' + S.inline(y.opts[y.pick].t) + '</p>') +
        '<p class="ts-prevx-right">✔ ' + S.inline(right.t) + '</p>' +
        (y.q.explain ? '<div class="ts-prevx-why"><b>' + S.t('Miért?') + '</b> ' + S.inline(y.q.explain) + '</div>' : '') +
        (y.t && y.t.href ? '<a class="ts-prevx-more" href="' + esc(newTab(y.t.href)) + '" target="_blank" rel="noopener">' + S.t('📘 Részletesen a leckében →') + '<span class="sr-only"> ' + S.t('(új lapon)') + '</span></a>' : '') + relatedFact(y) + '</div>';
    }
    /* kapcsolódó „Tudtad?” tény: a kérdés leckéjéhez/modelljéhez kötött tények közül a szövegben leginkább hasonló */
    var factCache = {};
    function relatedFact(y) {
      if (!S.factsFor || !S.factCard || !y.t || !y.t.href) return '';
      var key = y.q.id || y.q.q;
      if (!(key in factCache)) {
        var m = y.t.href.match(/^#\/lecke\/([^/]+\/[^/?]+)/), mm = y.t.href.match(/^#\/felfedezo\/([^/?]+)/);
        var list = m ? S.factsFor('lecke:' + m[1]) : mm ? S.factsFor('modell:' + mm[1], { prefix: true }) : [];
        var words = norm(y.q.q + ' ' + y.opts.map(function (o) { return o.t; }).join(' ') + ' ' + (y.q.explain || '')).split(/\s+/).filter(function (w) { return w.length > 4; });
        var best = null, bestScore = -1;
        list.forEach(function (f) {
          var txt = norm(f.q + ' ' + f.why), sc = 0;
          words.forEach(function (w) { if (txt.indexOf(w.slice(0, 6)) >= 0) sc++; });
          if (sc > bestScore) { bestScore = sc; best = f; }
        });
        factCache[key] = bestScore >= 1 ? best : null; /* csak ha legalább egy fontos szó egyezik */
      }
      var f = factCache[key];
      return f ? '<div class="ts-prevx-fact"><b>' + S.t('💡 Tudtad?') + '</b>' + S.factCard(f, { skipHref: y.t.href }) + '</div>' : '';
    }
    function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' '); }
    function score() { return qs.filter(function (x) { return x.pick != null && x.opts[x.pick].ok; }).length; }
    function hintOf(x) { var k = qs.indexOf(x); if (!hintCache[k]) hintCache[k] = S.testHint(x); return hintCache[k]; }
    function newTab(href) { return location.href.split('#')[0] + href; }
    function helpBox(x, reveal) {
      var h = hintOf(x), canHalf = !reveal && !x.halved && x.opts.length >= 3;
      return '<div class="ts-help" id="ts-help" role="region" aria-label="' + esc(S.t('Segítség')) + '"><div class="ts-help-h"><b>' + S.t('💡 Mit kell itt csinálni?') + '</b>' +
        '<button type="button" class="ts-help-x" id="ts-help-x" aria-label="' + esc(S.t('Segítség bezárása')) + '">✕</button></div>' +
        '<p class="ts-help-how">' + esc(h.strat) + '</p>' +
        (h.src === 'hint' ? '<p class="ts-help-sec">' + S.inline(h.text) + '</p>' :
          h.src === 'section' ? '<div class="ts-help-sec"><span class="muted">' + S.t('Ez segíthet:') + '</span> <b>' + S.inline(h.title) + '</b><p>' + S.inline(h.text) + '</p></div>' :
          h.src === 'title' ? '<div class="ts-help-sec"><span class="muted">' + S.t('Ez segíthet:') + '</span> <b>' + S.inline(h.title) + '</b> ' + S.t('– nézd át a lecke ezen részét.') + '</div>' :
          h.topic ? '<div class="ts-help-sec"><span class="muted">' + S.t('Téma:') + '</span> <b>' + esc(h.topic) + '</b></div>' : '') +
        '<div class="ts-help-act">' + (canHalf ? '<button type="button" class="btn sm" id="ts-half">' + S.t('✂️ Felezés: két rossz válasz eltűnik') + '</button>' : x.halved ? '<span class="muted">' + S.t('✂️ Felezés: két rossz válasz kiesett.') + '</span>' : '') +
        (h.lessonHref ? '<a class="btn sm" href="' + esc(newTab(h.lessonHref)) + '" target="_blank" rel="noopener">' + S.t('📘 A lecke (új lapon)') + '</a>' : '') + '</div></div>';
    }
    function tablaHtml(x) {
      return '<section class="card ts-tb' + (tbBig ? ' big' : '') + '" id="ts-tb" aria-label="' + esc(S.t('Tábla')) + '"><div class="ts-tb-h"><b>' + S.t('✏️ Tábla') + '</b>' +
        (tbBig ? '<div class="ts-tb-q">' + S.inline(x.q.q) + '</div>' : '<span class="muted ts-tb-note">' + S.t('Vezesd le itt a számolást. Kérdésenként megmarad, a teszt végén törlődik.') + '</span>') +
        '<span class="ts-tb-btns"><button type="button" class="btn sm" id="ts-tb-big" aria-pressed="' + tbBig + '">' + (tbBig ? S.t('⤡ Kisebb') : S.t('⤢ Nagyobb')) + '</button>' +
        '<button type="button" class="btn sm" id="ts-tb-close">' + S.t('✕ Bezárás') + '</button></span></div><div class="ts-tb-body"></div></section>';
    }

    function show(focusTo) {
      var x = qs[i], answered = qs.filter(function (y) { return y.pick != null; }).length;
      var reveal = mode === 'azonnali' && x.locked;
      save();
      main.innerHTML = '<nav class="crumbs"><a href="' + (ropts.backHref || '#/teszt') + '">' + esc(ropts.backLabel || S.t('Tesztközpont')) + '</a><span>›</span><span>' + (ropts.label ? esc(ropts.label) : mode === 'vizsga' ? S.t('📝 Vizsga mód') : S.t('⚡ Azonnali visszajelzés')) + '</span></nav>' +
        '<h1 class="sr-only">' + (ropts.label ? esc(ropts.label) : S.t('Tesztközpont')) + '</h1>' +
        '<div class="ts-run ts-run2"><div class="ts-main"><div class="ts-top"><span class="badge" style="background:color-mix(in srgb,' + x.g.color + ' 18%,transparent)">' + x.g.icon + ' ' + esc(x.g.title) + ' › ' + esc(x.t.title) + '</span>' +
        (ropts.minutes ? '<span class="ts-timer" id="ts-timer">⏱</span>' : '') +
        '<span class="muted">' + (mode === 'azonnali' ? S.t('Pontszám:') + ' <b>' + score() + '</b> / ' + qs.filter(function (y) { return y.locked; }).length : S.t('Megválaszolva:') + ' <b>' + answered + '</b> / ' + qs.length) + '</span></div>' +
        '<div class="bar ts-bar"><i style="width:' + Math.round((i + 1) / qs.length * 100) + '%"></i></div>' +
        '<div class="card quiz ts-q"' + (S.lang !== 'hu' && x.t && x.t.hu ? ' lang="hu"' : '') + '><div class="ts-qhead"><div class="progress">' + S.t('{i}. kérdés / {n}', { i: i + 1, n: qs.length }) + (x.help ? ' · <span class="ts-helped">' + S.t('💡 segítséggel') + '</span>' : '') + '</div>' +
        '<div class="ts-tools">' + (helpOn && !reveal ? '<button type="button" class="btn sm ts-helpbtn" id="ts-helpbtn" aria-expanded="' + !!x.helpOpen + '" aria-controls="ts-help">' + S.t('💡 Segítség') + '</button>' : '') +
        '<button type="button" class="btn sm" id="ts-tbbtn" aria-pressed="' + tbOpen + '">' + S.t('✏️ Tábla') + '</button></div></div><div class="q" id="ts-qq" tabindex="-1">' + S.inline(x.q.q) + '</div><div class="opts" role="group" aria-labelledby="ts-qq">' +
        x.opts.map(function (o, k) {
          var cls = 'opt', gone = !reveal && x.halved && x.halved.indexOf(k) >= 0;
          if (reveal) { if (o.ok) cls += ' right'; else if (k === x.pick) cls += ' wrong'; }
          else if (k === x.pick) cls += ' picked';
          if (gone) cls += ' ts-gone';
          var sr = reveal ? (o.ok ? ' – ' + S.t('helyes válasz') : k === x.pick ? ' – ' + S.t('a te válaszod, hibás') : '') : gone ? ' – ' + S.t('kiesett (felezés)') : k === x.pick ? ' – ' + S.t('kiválasztva') : '';
          return '<button type="button" class="' + cls + '" data-k="' + k + '"' + (reveal || gone ? ' disabled' : '') + '><span class="ltr">' + LETTERS[k] + '</span>' + S.inline(o.t) + (sr ? '<span class="sr-only">' + sr + '</span>' : '') + '</button>';
        }).join('') + '</div>' +
        (helpOn && !reveal && x.helpOpen ? helpBox(x, reveal) : '') +
        (reveal ? '<div class="explain" id="ts-explain"><b>' + (x.opts[x.pick].ok ? S.t('✔ Helyes!') : S.t('✘ Nem jó. A helyes válasz:') + ' ' + LETTERS[x.opts.findIndex(function (o) { return o.ok; })]) + '</b> ' + S.inline(x.q.explain || '') + '</div>' : '') +
        '<div class="row ts-nav"><button type="button" class="btn" id="ts-prev"' + (i ? '' : ' disabled') + '>' + S.t('← Előző') + '</button>' +
        (i < qs.length - 1 ? '<button type="button" class="btn primary" id="ts-next"' + (mode === 'azonnali' && !x.locked ? ' disabled' : '') + (reveal ? ' aria-describedby="ts-explain"' : '') + '>' + S.t('Következő →') + '</button>' : '') +
        (mode === 'vizsga' || i === qs.length - 1 ? '<button type="button" class="btn ' + (i === qs.length - 1 ? 'primary' : '') + '" id="ts-submit"' + (mode === 'azonnali' && !x.locked ? ' disabled' : '') + '>' + (mode === 'vizsga' ? S.t('Beadás és értékelés') : S.t('Eredmény')) + '</button>' : '') +
        '</div><p class="muted ts-keys">' + S.t('Billentyűk: 1–4 vagy A–D a válaszhoz, Enter a továbblépéshez.') + '</p></div>' +
        (tbOpen ? tablaHtml(x) : '') + '</div><aside class="ts-aside" aria-label="' + esc(S.t('Kérdések és megoldások')) + '">' + palette() + prevExplain() + '</aside></div>';
      if (tbOpen) S.tabla(main.querySelector('.ts-tb-body'), { strokes: x.strokes });
      bindTools(x, reveal);

      main.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () { choose(+b.dataset.k); });
      });
      var nx = main.querySelector('#ts-next'), pv = main.querySelector('#ts-prev'), sb = main.querySelector('#ts-submit');
      if (nx) nx.addEventListener('click', function () { i++; show('q'); });
      pv.addEventListener('click', function () { i--; show('q'); });
      if (sb) sb.addEventListener('click', submit);
      main.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { i = +b.dataset.go; show('q'); }); });
      /* a teljes újrarajzolás után a fókusz ne vesszen el: azonnali módban a Tovább gombra (leírása a magyarázat), lapozáskor a kérdésre */
      if (reveal && (nx || sb)) { if (sb && !nx) sb.setAttribute('aria-describedby', 'ts-explain'); (nx || sb).focus(); }
      else if (focusTo === 'q') { var qq = main.querySelector('#ts-qq'); if (qq) qq.focus({ preventScroll: true }); }
      else if (typeof focusTo === 'number') { var ob = main.querySelector('.opt[data-k="' + focusTo + '"]'); if (ob) ob.focus(); }
    }
    function bindTools(x, reveal) {
      var hb = main.querySelector('#ts-helpbtn'), tb = main.querySelector('#ts-tbbtn');
      if (hb) hb.addEventListener('click', function () {
        x.helpOpen = !x.helpOpen;
        if (x.helpOpen && !x.help) x.help = 1;
        show(); var hx = main.querySelector(x.helpOpen ? '#ts-help' : '#ts-helpbtn'); if (hx) { if (x.helpOpen) hx.setAttribute('tabindex', '-1'); hx.focus({ preventScroll: false }); }
      });
      var hc = main.querySelector('#ts-help-x');
      if (hc) hc.addEventListener('click', function () { x.helpOpen = false; show(); var b = main.querySelector('#ts-helpbtn'); if (b) b.focus(); });
      var half = main.querySelector('#ts-half');
      if (half) half.addEventListener('click', function () {
        var bad = [];
        x.opts.forEach(function (o, k) { if (!o.ok) bad.push(k); });
        x.halved = S.shuffle(bad).slice(0, x.opts.length >= 4 ? 2 : 1); /* 4 válaszból 2 rossz esik ki, 3-ból 1 */
        if (x.pick != null && x.halved.indexOf(x.pick) >= 0) x.pick = null;
        x.help = 2; show(); var hh = main.querySelector('#ts-help'); if (hh) { hh.setAttribute('tabindex', '-1'); hh.focus(); }
      });
      if (tb) tb.addEventListener('click', function () { tbOpen = !tbOpen; tbBig = false; show(); var t = main.querySelector(tbOpen ? '#ts-tb canvas' : '#ts-tbbtn'); if (t) { if (tbOpen) main.querySelector('#ts-tb').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); else t.focus(); } });
      var big = main.querySelector('#ts-tb-big'), cl = main.querySelector('#ts-tb-close');
      if (big) big.addEventListener('click', function () { tbBig = !tbBig; show(); var b2 = main.querySelector('#ts-tb-big'); if (b2) b2.focus(); });
      if (cl) cl.addEventListener('click', function () { tbOpen = false; tbBig = false; show(); var b3 = main.querySelector('#ts-tbbtn'); if (b3) b3.focus(); });
      document.documentElement.classList.toggle('ts-tb-lock', tbOpen && tbBig);
      /* a tesztből nyitott, ugyanebben a lapban megnyíló belső link (pl. a magyarázatban): a Vissza gombbal a teszt magától folytatódik */
      var run0 = main.querySelector('.ts-run');
      if (run0) run0.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#/"]');
        if (!a || a.target === '_blank') return;
        var st = loadRun(); if (st && st.id === runId) { st.auto = true; S.store.set(RUN_KEY, st); }
      });
      /* a Tudtad? kártya linkjei is új lapon nyílnak: a teszt itt marad */
      main.querySelectorAll('.ts-prevx-fact a[href^="#/"]').forEach(function (a) { a.href = newTab(a.getAttribute('href')); a.target = '_blank'; a.rel = 'noopener'; });
    }
    function choose(k) {
      var x = qs[i];
      if (x.locked) return;
      if (x.halved && x.halved.indexOf(k) >= 0) return; /* felezéssel kiesett válasz */
      x.pick = k;
      if (mode === 'azonnali') x.locked = true;
      show(k);
    }
    function submit() {
      var open = qs.filter(function (x) { return x.pick == null; }).length;
      if (open && !confirm(S.t('{n} kérdésre még nem válaszoltál. Biztosan beadod?', { n: open }))) return;
      finished = true;
      results();
    }
    function onKey(e) {
      if (finished || !document.body.contains(main.querySelector('.ts-run'))) { document.removeEventListener('keydown', onKey); return; }
      if (e.target.closest && e.target.closest('input, textarea, .ts-tb')) { if (e.key === 'Escape' && tbBig) { tbBig = false; show(); } return; }
      if (e.key === 'Escape' && tbOpen && tbBig) { tbBig = false; show(); return; }
      var k = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
      if (k != null && k < qs[i].opts.length) { choose(k); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        if (i < qs.length - 1 && (mode === 'vizsga' || qs[i].locked)) { i++; show('q'); e.preventDefault(); }
      } else if (e.key === 'ArrowLeft' && i > 0) { i--; show('q'); }
    }
    document.addEventListener('keydown', onKey);

    function results() {
      finished = true; clearRun(); delete liveFinish[runId];
      document.documentElement.classList.remove('ts-tb-lock');
      qs.forEach(function (x) { x.strokes = []; }); /* a tábla rajzai a teszt végén törlődnek */
      var helped = qs.filter(function (x) { return x.help; }).length;
      var ok = score(), pct = Math.round(ok / qs.length * 100), gr = grade(pct), secs = Math.round((Date.now() - t0) / 1000);
      // statisztika mentése témánként
      var st = stats(), byTopic = {};
      qs.forEach(function (x) {
        var key = x.g.id + '/' + x.t.id, good = x.pick != null && x.opts[x.pick].ok;
        if (S.srsRecord) S.srsRecord(x.q, good, x.meta || { label: x.g.title + ' – ' + x.t.title, href: x.t.href, gid: x.g.id, tid: x.t.id });
        if (S.logAnswer && !x.g.srs) S.logAnswer({ gid: x.g.id, tid: x.t.id, q: x.q.q, your: x.pick != null ? x.opts[x.pick].t : null, right: x.q.options[x.q.answer], href: x.t.href, label: x.g.title + ' – ' + x.t.title, src: 'teszt' }, good);
        if (x.g.srs) return;
        st[key] = st[key] || { n: 0, ok: 0 }; st[key].n++; if (good) st[key].ok++;
        byTopic[key] = byTopic[key] || { g: x.g, t: x.t, n: 0, ok: 0 }; byTopic[key].n++; if (good) byTopic[key].ok++;
      });
      S.store.set('teszt.stats', st);
      var hist = S.store.get('teszt.history', []);
      hist.unshift({ pct: pct, n: qs.length, mode: mode, date: new Date().toLocaleDateString(S.locale || 'hu-HU') + ' ' + new Date().toLocaleTimeString(S.locale || 'hu-HU', { hour: '2-digit', minute: '2-digit' }) });
      S.store.set('teszt.history', hist.slice(0, 30));
      if (timer) clearInterval(timer);
      if (ropts.onFinish) { try { ropts.onFinish(pct, ok, qs.length); } catch (e) { /* nem kritikus */ } }
      if (kind === 'napi') { var dl = S.store.get('daily', {}); dl[S.dailyKey()] = ok; S.store.set('daily', dl); }
      var wrong = qs.filter(function (x) { return x.pick == null || !x.opts[x.pick].ok; });
      var filter = 'mind';

      function paintReview() {
        var list = filter === 'hibas' ? wrong : qs;
        main.querySelector('#ts-review').innerHTML = list.length ? list.map(function (x) {
          var n = qs.indexOf(x) + 1, good = x.pick != null && x.opts[x.pick].ok;
          return '<div class="card ts-rv ' + (good ? 'ok' : 'bad') + '"><div class="row" style="justify-content:space-between"><b>' + n + '. ' + (good ? '✔' : x.pick == null ? S.t('– nincs válasz') : '✘') +
            (x.help ? ' <span class="badge ts-helped">' + S.t('💡 segítséggel') + (x.help > 1 ? ' · ' + S.t('felezés') : '') + '</span>' : '') + '</b><small class="muted">' + x.g.icon + ' ' + esc(x.t.title) + '</small></div>' +
            '<div class="q">' + S.inline(x.q.q) + '</div><ul>' + x.opts.map(function (o, k) {
              return '<li class="' + (o.ok ? 'right' : k === x.pick ? 'wrong' : '') + '"><span class="ltr">' + LETTERS[k] + '</span>' + S.inline(o.t) + (o.ok ? ' <b>' + S.t('✔ helyes') + '</b>' : k === x.pick ? ' <b>' + S.t('← a te válaszod') + '</b>' : '') + '</li>';
            }).join('') + '</ul>' + (x.q.explain ? '<div class="explain">' + S.inline(x.q.explain) + '</div>' : '') + '</div>';
        }).join('') : '<div class="empty card">' + S.t('Nincs hibás válasz. 🎉') + '</div>';
        main.querySelectorAll('[data-f]').forEach(function (b) { b.classList.toggle('on', b.dataset.f === filter); });
      }

      main.innerHTML = '<nav class="crumbs"><a href="' + (ropts.backHref || '#/teszt') + '">' + esc(ropts.backLabel || S.t('Tesztközpont')) + '</a><span>›</span><span>' + S.t('Eredmény') + '</span></nav>' +
        '<div class="ts-result card pad"><div class="ts-score g' + gr[0] + '"><b>' + pct + '%</b><span>' + gr[0] + ' – ' + gr[1] + '</span></div>' +
        '<div><h1 style="margin-bottom:4px">' + S.t(pct === 100 ? S.t('Hibátlan! 🏆') : pct >= 75 ? S.t('Szép munka!') : pct >= 50 ? S.t('Átmentél, de van még mit gyakorolni.') : S.t('Ezt még gyakorolni kell.')) + '</h1>' +
        (ropts.student ? '<p style="margin:0 0 4px"><b>' + esc(ropts.student) + '</b> · ' + esc(new Date().toLocaleString(S.locale || 'hu-HU')) + '</p>' : '') +
        '<p class="muted">' + S.t('{ok} helyes válasz {n} kérdésből', { ok: ok, n: qs.length }) + ' · ' + S.t('{m} perc {s} mp', { m: Math.floor(secs / 60), s: secs % 60 }) + ' · ' + (mode === 'vizsga' ? S.t('vizsga mód') : S.t('azonnali visszajelzés')) + '</p>' +
        (helped ? '<p class="ts-helpsum">' + S.t('💡 {n} kérdésnél kértél segítséget.', { n: helped }) + '</p>' : '') +
        '<div class="row">' + (wrong.length && kind !== 'osztaly' ? '<button type="button" class="btn primary" id="ts-redo">' + S.t('↻ A hibásak újra ({n})', { n: wrong.length }) + '</button>' : '') +
        (ropts.backHref ? '<a class="btn" href="' + ropts.backHref + '">← Vissza: ' + esc(ropts.backLabel || '') + '</a>' : '<button type="button" class="btn" id="ts-again">' + S.t('Ugyanezek a témák, új kérdésekkel') + '</button><a class="btn" href="#/teszt">' + S.t('Új beállítás') + '</a>') + '</div></div></div>' +
        '<h2>' + S.t('Témánként') + '</h2><div class="ts-topicres">' + Object.keys(byTopic).map(function (k) {
          var b = byTopic[k], p = Math.round(b.ok / b.n * 100);
          return '<a class="card" href="' + b.t.href + '"><span>' + b.g.icon + ' ' + esc(b.t.title) + '</span><span class="bar" style="--tile:' + (p >= 75 ? 'var(--ok)' : p >= 50 ? 'var(--warn)' : 'var(--bad)') + '"><i style="width:' + p + '%"></i></span><b>' + b.ok + '/' + b.n + '</b></a>';
        }).join('') + '</div>' +
        '<div class="row" style="justify-content:space-between;margin-top:28px"><h2 style="margin:0">' + S.t('Válaszaid') + '</h2><div class="seg"><button type="button" data-f="mind">Mind</button><button type="button" data-f="hibas">' + S.t('Csak a hibásak') + '</button></div></div>' +
        '<div id="ts-review" class="ts-reviews"></div>';
      main.querySelectorAll('[data-f]').forEach(function (b) { b.addEventListener('click', function () { filter = b.dataset.f; paintReview(); }); });
      var rd = main.querySelector('#ts-redo');
      if (rd) rd.addEventListener('click', function () { run(main, S.shuffle(wrong.map(function (x) { return { q: x.q, g: x.g, t: x.t }; })), mode, kind, ropts); });
      var ag = main.querySelector('#ts-again');
      if (ag) ag.addEventListener('click', function () { S.pageTeszt(main, {}); main.querySelector('#ts-start').click(); });
      paintReview();
      window.scrollTo(0, 0);
      var rh = main.querySelector('.ts-result h1'); if (rh) { rh.setAttribute('tabindex', '-1'); rh.focus({ preventScroll: true }); } /* képernyőolvasó: az eredmény címe hangzik el */
    }
    show();
  }
})();
