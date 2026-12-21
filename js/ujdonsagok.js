/* MiTudi – 🆕 Újdonságok: mi került fel legutóbb (#/ujdonsagok). Adat: data/hirek.js (titkosítva, tools/hirek.js) */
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
  /* 🛡 Az Újdonságok csak a főadminnak szól (mitudi.hibak@gmail.com fiókkal belépve, js/naplo.js S.naploIsAdmin):
   * a menüben csak neki látszik, az oldal másnak „nem található”, az adat (data/hirek.js) titkosított, a feloldó kulcsot
   * pedig a Supabase csak neki adja ki (supabase/naplo-8.sql). */
  var ADM = 'ujdonsag.adm';
  function navShow(on) { var a = document.querySelector('.topnav a[data-nav="ujdonsagok"]'); if (a) a.classList.toggle('adm-off', !on); if (S.fitTopnav) S.fitTopnav(); }
  function b64(t) { var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function decrypt(jwk, chunks) {
    var C = window.crypto && window.crypto.subtle, RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
    if (!C) return Promise.reject(new Error('nincs WebCrypto'));
    return C.importKey('jwk', JSON.parse(jwk), RSA, false, ['decrypt']).then(function (pk) {
      return Promise.all(chunks.map(function (x) {
        return C.decrypt(RSA, pk, b64(x.k)).then(function (raw) { return C.importKey('raw', raw, 'AES-GCM', false, ['decrypt']); })
          .then(function (aes) { return C.decrypt({ name: 'AES-GCM', iv: b64(x.iv) }, aes, b64(x.c)); })
          .then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); });
      }));
    }).then(function (lists) { S.news = []; lists.forEach(function (l) { l.forEach(function (n) { S.news.push(n); }); }); });
  }
  function loadData(cb) {
    if (S.news.length) { cb(true); return; }
    S.naploNewsKey(function (jwk) {
      if (!jwk) { cb(false); return; }
      var s = document.createElement('script'); s.src = 'data/hirek.js?t=' + Date.now();
      s.onload = function () { decrypt(jwk, S.hirekTitkos || []).then(function () { cb(true); }, function () { cb(false); }); };
      s.onerror = function () { cb(false); };
      document.head.appendChild(s);
    });
  }
  function notFound(main) {
    main.innerHTML = '<div class="empty" style="padding:30px 14px;text-align:center"><h1>' + S.t('Ez az oldal nem található') + '</h1><p><a class="btn primary" href="#/">' + S.t('Vissza a kezdőlapra') + '</a></p></div>';
  }
  function paint(main) {
    var s = seen();
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Újdonságok') + '</span></nav>' +
      '<h1>' + S.t('🆕 Újdonságok') + ' <small class="muted">' + S.t('(csak a főadmin látja)') + '</small></h1>' +
      S.news.map(function (n) {
        return '<section class="card pad nw-item' + (!s[n.id] ? ' fresh' : '') + '"><div class="nw-head"><h2>' + esc(n.title) + '</h2><small class="muted">' + esc(n.date) + (!s[n.id] ? ' · <b class="nw-new">' + S.t('ÚJ') + '</b>' : '') + '</small></div>' +
          (n.plus && n.plus.length ? '<div class="nw-pl">' + plusHtml(n) + '</div>' : '') +
          '<ul class="nw-list">' + (n.items || []).map(function (it) { return '<li>' + (it[1] ? '<a href="' + it[1] + '">' + esc(it[0]) + ' →</a>' : esc(it[0])) + '</li>'; }).join('') + '</ul></section>';
      }).join('');
    S.news.forEach(function (n) { s[n.id] = 1; }); S.store.set('ujdonsag.latott', s);
    S.paintNewsBadge();
  }
  S.pageUjdonsagok = function (main) {
    main.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Betöltés…') + '</div>';
    var h0 = location.hash;
    function check() {
      if (!S.naploIsAdmin) { notFound(main); return; }
      S.naploIsAdmin(function (ok) {
        if (location.hash !== h0) return;
        S.store.set(ADM, ok ? 1 : 0); navShow(ok);
        if (!ok) { notFound(main); return; }
        loadData(function (ok2) { if (location.hash !== h0) return; if (ok2) paint(main); else main.innerHTML = '<div class="empty" style="padding:30px 14px;text-align:center"><p>' + S.t('Az Újdonságok most nem tölthetők be (lehet, hogy a supabase/naplo-8.sql még nincs lefuttatva, vagy nincs internet).') + '</p></div>'; });
      });
    }
    if (S.naploIsAdmin || !S.need) check(); else S.need(check);
    return true;
  };
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', function () { if (S.store.get(ADM, 0)) { navShow(true); if (S.paintNewsBadge) S.paintNewsBadge(); } });
})();
