/* MiTudi – névtelen látogatásszámlálás (GoatCounter: tudasmuhely.goatcounter.com – a régi néven marad, amíg a tulajdonos át nem nevezi a GoatCounter-oldalt).
 * Csak a közzétett weboldalon fut (mitudi.hu, illetve a régi alexanderkristof.github.io cím), a letöltött / offline változat semmit nem küld.
 * Nincs süti, nincs személyes adat; csak az oldal neve (lekérdezési rész NÉLKÜL – pl. a haladás-link adatai
 * soha nem mennek el), a böngésző típusa, a képernyőméret és az ország. A botokat a GoatCounter kiszűri.
 * Kikapcsolható: Adatvédelem oldal (#/adatvedelem, js/jogi.js) és Letöltés és használat oldal (#/nevjegy) → „Ne számolja a látogatásaimat”
 * kapcsoló (S.store 'nostat'). Ha a böngészőben be van kapcsolva a „Do Not Track” vagy a „Global Privacy Control” jelzés,
 * a számláló magától sem fut. */
(function () {
  'use strict';
  var S = window.STUDIE;
  if (typeof document === 'undefined' || typeof location === 'undefined') { S.statPanel = function () { return ''; }; return; }
  var HOSTS = { 'mitudi.hu': 1, 'www.mitudi.hu': 1, 'alexanderkristof.github.io': 1 }, ENDPOINT = 'https://tudasmuhely.goatcounter.com/count';
  var on = !!HOSTS[location.hostname] && /^https:/.test(location.protocol);
  /* a böngésző „ne kövess” jelzései (Do Not Track / Global Privacy Control) */
  var dnt = false;
  try { dnt = navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes' || window.doNotTrack === '1' || navigator.msDoNotTrack === '1' || navigator.globalPrivacyControl === true; } catch (e) { /* */ }
  S.statDnt = dnt; S.statOn = on;
  function allowed() { return on && !dnt && !S.store.get('nostat', false); }
  var loaded = false, last = '';
  function path() {
    var h = (location.hash || '#/').split('?')[0];
    /* a hosszú, egyedi azonosítók helyett csak az oldal típusa kerül be, pl. #/lecke/fizika/elektromossag marad,
       de minden lekérdezési rész (?d=, ?p=, ?c=…) le van vágva */
    return location.pathname + h;
  }
  function count() {
    if (!allowed() || !window.goatcounter || !window.goatcounter.count) return;
    var p = path(); if (p === last) return; last = p;
    try { window.goatcounter.count({ path: p, title: document.title }); } catch (e) { /* */ }
  }
  function load() {
    if (loaded || !allowed()) return; loaded = true;
    window.goatcounter = { no_onload: true };
    var s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.setAttribute('data-goatcounter', ENDPOINT);
    s.onload = function () { setTimeout(count, 0); };
    document.head.appendChild(s);
  }
  window.addEventListener('hashchange', function () { setTimeout(count, 300); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();

  /* kapcsoló + tájékoztatás (a Letöltés és használat és az Adatvédelem oldalon jelenik meg) */
  S.statPanel = function () {
    return '<section class="card pad" style="margin-top:18px"><h2 style="margin-top:0">' + S.t('📊 Névtelen látogatásszámlálás') + '</h2>' +
      '<p>' + S.t('Az interneten közzétett változat megszámolja, hányan és mely oldalakat nézik meg (GoatCounter). Ehhez') + ' <b>' + S.t('nem használ sütit') + '</b>' + S.t(', nem gyűjt és nem tárol nevet, e-mail-címet vagy IP-címet, és') + ' <b>' + S.t('a haladásod, jegyzeteid, eredményeid soha nem kerülnek bele') + '</b>' + S.t('. Csak az oldal neve, a böngésző típusa, a képernyőméret és az ország. A letöltött, offline változat semmit nem küld.') + '</p>' +
      (on ? '<label class="ts-topic"><input type="checkbox" id="st-nostat"' + (S.store.get('nostat', false) ? ' checked' : '') + '><span><b>' + S.t('Ne számolja a látogatásaimat') + '</b><br><small class="muted">' + S.t('Ezen az eszközön kikapcsolja a számlálást.') + '</small></span></label>' +
          (dnt ? '<p class="muted">' + S.t('A böngésződben be van kapcsolva a „ne kövess” (Do Not Track / Global Privacy Control) jelzés, ezért a számlálás akkor sem fut, ha ez a kapcsoló ki van kapcsolva.') + '</p>' : '')
        : '<p class="muted">' + S.t('Ezen a változaton a számlálás nem fut.') + '</p>') + '</section>';
  };
  S.bindStatPanel = function (root) {
    var c = root.querySelector('#st-nostat');
    if (c) c.addEventListener('change', function () { S.store.set('nostat', c.checked); if (!c.checked) load(); });
  };
})();
