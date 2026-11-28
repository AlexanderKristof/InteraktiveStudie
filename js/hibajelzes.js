/* MiTudi – MI-átláthatósági megjegyzés és „Hibát jelzek” gomb a láblécben (minden oldalon).
 * A gomb előre kitöltött e-mailt nyit az aktuális oldal címével és linkjével. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var S = window.STUDIE;
  var MAIL = 'mitudi.hibak@gmail.com', SITE = 'https://mitudi.hu/';
  function link() {
    var url = (/^https?:/.test(location.protocol) ? location.href.split('#')[0] : SITE) + (location.hash || '#/').split('?')[0];
    var t = (document.title || '').replace(/ – MiTudi$/, '') || S.t('Kezdőlap');
    /* a bejelentés nyelve a felület nyelve; a [EN] jelölés segít a válogatásban */
    var body = S.t('Szia!\n\nHibát találtam ezen az oldalon:\n{t}\n{url}\n\nMi a hiba? (írd le röviden, ha tudod, a helyes változatot is):\n\n', { t: t, url: url }) +
      (S.lang !== 'hu' ? '\n\n---\nLanguage: ' + S.lang + ' · ' + (navigator.language || '') : '');
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent((S.lang !== 'hu' ? '[' + S.lang.toUpperCase() + '] ' : '') + S.t('Hibajelzés: {t}', { t: t })) + '&body=' + encodeURIComponent(body);
  }
  function build() {
    var f = document.querySelector('footer.foot'); if (!f || f.querySelector('.ai-note')) return;
    var p = document.createElement('p'); p.className = 'ai-note';
    p.innerHTML = '🤖 <b>' + S.t('Mesterséges intelligencia segítségével készült.') + '</b> ' + S.t('A MiTudi tartalmát és programját MI segítségével írtuk – ez teszi lehetővé, hogy ilyen sok témát, ilyen részletesen és ingyen kínálhassunk. Az MI és az ember is tévedhet, ezért az itt olvasottakat érdemes kritikusan kezelni, és fontos ügyekben más forrásból is ellenőrizni.') + ' <b>' + S.t('Hibát találtál?') + '</b> ' + S.t('Írd meg nekünk – kijavítjuk!') + ' <a class="btn sm" id="hibajelzes" href="' + link() + '">' + S.t('✉️ Hibát jelzek') + '</a>';
    f.insertBefore(p, f.firstChild);
    p.querySelector('#hibajelzes').addEventListener('click', function () { this.href = link(); });
  }
  document.addEventListener('DOMContentLoaded', build);
  if (document.readyState !== 'loading') build();
})();
