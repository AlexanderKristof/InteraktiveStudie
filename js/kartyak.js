/* MiTudi – tantárgyi tanulókártyák (Leitner-módszer, 5 doboz).
 * A kártyák a leckék kvízkérdéseiből és a kérdésbankból készülnek: elöl a kérdés, hátul a helyes válasz és a magyarázat.
 * Tárolás: 'kartya.<tantárgy>' → { 'lecke/q3': doboz, 'lecke/b7': doboz } */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  function deck(s) {
    var cards = [];
    /* S.lessonQs: magyarul minden kérdés; más nyelven csak a lefordítottak (a kulcs az eredeti sorszám marad) */
    s.lessons.forEach(function (l) {
      S.lessonQs(s, l).forEach(function (x) { cards.push({ key: l.id + '/' + x.k, lesson: l, q: x.q }); });
    });
    return cards;
  }

  S.pageKartyak = function (main, sid, params) {
    var s = S.subjects.filter(function (x) { return x.id === sid; })[0];
    if (!s) return false;
    var all = deck(s), hu = S.lang === 'hu', stitle = S.qTitleOf(s), skey = 'kartya.' + s.id, boxes = S.store.get(skey, {});
    var lesson = params && params.lecke || '';
    var queue = [], cur = null, flipped = false, seen = 0, good = 0;

    function pool() { return all.filter(function (c) { return !lesson || c.lesson.id === lesson; }); }
    function build() {
      var weighted = [];
      pool().forEach(function (c) { var b = boxes[c.key] || 1; for (var i = 0; i < 6 - b; i++) weighted.push(c); });
      queue = S.shuffle(weighted).filter(function (c, i, a) { return a.indexOf(c) === i; }).slice(0, 12);
      queue.sort(function (a, b) { return (boxes[a.key] || 1) - (boxes[b.key] || 1) + (Math.random() - 0.5) * 2; });
    }
    function stats() {
      var cnt = [0, 0, 0, 0, 0], p = pool();
      p.forEach(function (c) { cnt[(boxes[c.key] || 1) - 1]++; });
      return '<div class="leitner">' + cnt.map(function (n, i) {
        return '<div><small>' + S.t('{n}. doboz', { n: i + 1 }) + '</small><b>' + n + '</b><span class="bar"><i style="width:' + (p.length ? Math.round(n / p.length * 100) : 0) + '%"></i></span></div>';
      }).join('') + '</div>';
    }
    function shell(inner) {
      main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/tantargy/' + s.id + '">' + esc(stitle) + '</a><span>›</span><span>' + S.t('Tanulókártyák') + '</span></nav>' +
        '<h1>' + S.t('🃏 Tanulókártyák: {x}', { x: esc(stitle) }) + '</h1><p class="muted">' + S.t('{n} kártya. A jól tudottak hátrébb kerülnek (5. doboz), a rosszul tudottak gyakrabban előjönnek.', { n: all.length }) + '</p>' +
        '<div class="chips" id="kc-lessons" style="margin:0 0 12px"><a class="chip' + (lesson ? '' : ' on') + '" href="#/kartyak/' + s.id + '">' + S.t('Mind') + '</a>' + (hu ? s.lessons : s.lessons.filter(function (l) { return all.some(function (c) { return c.lesson === l; }); })).map(function (l) {
          return '<a class="chip' + (lesson === l.id ? ' on' : '') + '" href="#/kartyak/' + s.id + '?lecke=' + l.id + '">' + esc(S.qTitleOf(s, l)) + '</a>';
        }).join('') + '</div>' + stats() + inner;
    }
    function show() {
      if (!hu && !pool().length) {
        shell('<div class="card pad"><p>' + S.t('Ehhez még nincsenek lefordított kártyák.') + '</p><div class="row"><a class="btn" href="#/tantargy/' + s.id + '">' + S.t('← Vissza a tantárgyhoz') + '</a></div></div>');
        return;
      }
      if (!queue.length) {
        shell('<div class="card pad"><h3>' + S.t('Kör vége') + '</h3><p>' + S.t('{a} / {n} kártyát tudtál.', { a: good, n: seen }) + '</p><div class="row"><button type="button" class="btn primary" id="kc-again">' + S.t('Új kör') + '</button>' +
          '<button type="button" class="btn" id="kc-reset">' + S.t('Dobozok ürítése') + '</button><a class="btn" href="#/teszt?targy=' + s.id + '">' + S.t('📝 Teszt ebből a tárgyból') + '</a></div></div>');
        main.querySelector('#kc-again').addEventListener('click', function () { seen = good = 0; build(); show(); });
        main.querySelector('#kc-reset').addEventListener('click', function () {
          if (!confirm(S.t('Minden kártya visszakerül az 1. dobozba. Biztos?'))) return;
          boxes = {}; S.store.set(skey, boxes); seen = good = 0; build(); show();
        });
        return;
      }
      cur = queue[0]; flipped = false;
      shell('<button type="button" class="flash" id="kc-card"><span class="muted">' + esc(S.qTitleOf(s, cur.lesson)) + ' · ' + S.t('{n}. doboz', { n: boxes[cur.key] || 1 }) + '</span>' +
        '<span class="flash-front kc-q">' + S.inline(cur.q.q) + '</span><span class="flash-hint muted">' + S.t('Gondold végig a választ, aztán kattints a megfordításhoz!') + '</span></button>' +
        '<div class="row" id="kc-act" style="justify-content:center;margin-top:12px"></div>');
      var card = main.querySelector('#kc-card');
      card.addEventListener('click', function () {
        if (flipped) return; flipped = true;
        card.classList.add('flipped');
        card.innerHTML = '<span class="muted">' + S.inline(cur.q.q) + '</span><span class="flash-back"><b>' + S.inline(cur.q.options[cur.q.answer]) + '</b></span>' +
          (cur.q.explain ? '<span class="muted" style="font-size:.92rem">' + S.inline(cur.q.explain) + '</span>' : '');
        var act = main.querySelector('#kc-act');
        act.innerHTML = '<button type="button" class="btn" id="kc-no">' + S.t('✘ Nem tudtam') + '</button><button type="button" class="btn primary" id="kc-yes">' + S.t('✔ Tudtam') + '</button>' +
          '<a class="btn" href="#/lecke/' + s.id + '/' + cur.lesson.id + '">' + S.t('📘 Lecke') + '</a>';
        act.querySelector('#kc-yes').addEventListener('click', function () { answer(true); });
        act.querySelector('#kc-no').addEventListener('click', function () { answer(false); });
        act.querySelector('#kc-yes').focus();
      });
    }
    function answer(ok) {
      seen++; if (ok) good++;
      boxes[cur.key] = ok ? Math.min(5, (boxes[cur.key] || 1) + 1) : 1;
      S.store.set(skey, boxes);
      queue.shift();
      if (!ok) queue.splice(Math.min(queue.length, 3), 0, cur);
      if (seen > 24) queue = [];
      if (S.logActivity) S.logActivity();
      show();
    }
    build(); show();
    return true;
  };
})();
