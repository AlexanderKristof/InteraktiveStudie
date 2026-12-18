/* MiTudi – 🆕 Újdonságok: mi került fel legutóbb (#/ujdonsagok). Adat: data/ujdonsagok.js */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  S.news = [];
  S.addNews = function (n) { S.news.push(n); };
  function seen() { return S.store.get('ujdonsag.latott', {}); }
  S.newsUnseen = function () { var s = seen(); return S.news.filter(function (n) { return !s[n.id]; }); };
  S.paintNewsBadge = function () {
    var a = document.querySelector('.topnav a[data-nav="ujdonsagok"]'); if (!a) return;
    var n = S.newsUnseen().length, b = a.querySelector('.nb');
    if (n && !b) { a.insertAdjacentHTML('beforeend', ' <span class="nb">' + n + '</span>'); }
    else if (b) { if (n) b.textContent = n; else b.remove(); }
  };
  function plusHtml(n) {
    return (n.plus || []).map(function (p) { return '<span class="nw-plus"><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + '</span>'; }).join('');
  }
  S.newsHomeCard = function () {
    var un = S.newsUnseen(), n = un[0] || S.news[0];
    if (!n) return '';
    /* képernyőolvasónak tagolt szöveg: a részek közé rejtett pont/pontosvessző kerül, különben egybefolyna */
    var sep = function (x) { return '<span class="sr-only">' + x + ' </span>'; };
    return '<a class="card nw-home' + (un.length ? ' fresh' : '') + '" href="#/ujdonsagok"><span class="ico" aria-hidden="true">🆕</span><span><small>' + sep(S.t('Újdonságok:')) + (un.length ? un.length + ' új frissítés, amit még nem néztél meg' : 'Legutóbbi frissítés') + ' · ' + esc(n.date) + sep('.') + '</small>' +
      '<b>' + esc(n.title) + sep('.') + '</b><span class="nw-pl">' + (n.plus || []).map(function (p, i) { return '<span class="nw-plus"><b>' + esc(p[0]) + '</b> ' + esc(p[1]) + (i < n.plus.length - 1 ? sep(';') : sep('.')) + '</span>'; }).join('') + '</span></span><span class="btn primary">' + S.t('Megnézem →') + '</span></a>';
  };
  S.pageUjdonsagok = function (main) {
    var s = seen();
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Újdonságok') + '</span></nav>' +
      '<h1>' + S.t('🆕 Újdonságok') + '</h1><p class="lead">' + S.t('Minden frissítés itt jelenik meg: mi lett új, mennyivel bővült, és egy kattintással oda is mehetsz.') + ' <a class="nw-rss" href="feed.xml" title="' + S.esc(S.t('Feliratkozás RSS-olvasóval')) + '">' + S.t('📡 RSS') + '</a></p>' +
      S.news.map(function (n) {
        return '<section class="card pad nw-item' + (!s[n.id] ? ' fresh' : '') + '"><div class="nw-head"><h2>' + esc(n.title) + '</h2><small class="muted">' + esc(n.date) + (!s[n.id] ? ' · <b class="nw-new">' + S.t('ÚJ') + '</b>' : '') + '</small></div>' +
          (n.plus && n.plus.length ? '<div class="nw-pl">' + plusHtml(n) + '</div>' : '') +
          '<ul class="nw-list">' + (n.items || []).map(function (it) { return '<li>' + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + ' →</a>' : esc(it[0])) + '</li>'; }).join('') + '</ul></section>';
      }).join('');
    S.news.forEach(function (n) { s[n.id] = 1; }); S.store.set('ujdonsag.latott', s);
    S.paintNewsBadge();
    return true;
  };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () { if (S.paintNewsBadge) S.paintNewsBadge(); });
})();
