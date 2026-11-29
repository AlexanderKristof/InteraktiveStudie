/* MiTudi – 📱 alsó menüsor telefonon (mint egy appban) + „Menü” lap az összes oldallal. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var S = window.STUDIE;
  var TABS = [['#/', '🏠', 'Kezdőlap', 'home'], ['#/kereses', '🔎', 'Keresés', 'kereses'], ['#/teszt', '📝', 'Teszt', 'teszt'], ['#/tanulas', '📚', 'Tanulás', 'tanulas']];
  var MENU = [
    ['#/ujdonsagok', '🆕', 'Újdonságok'], ['#/', '📘', 'Tantárgyak'], ['#/felfedezo', '🔍', 'Mi miből áll?'], ['#/egyetem', '🎓', 'Egyetem'],
    ['#/teszt', '📝', 'Tesztközpont'], ['#/ismetles', '🔁', 'Mai ismétlés'], ['#/parbaj', '⚔️', 'Párbaj'], ['#/sajat', '✏️', 'Saját kérdések'],
    ['#/tanulas', '📚', 'Tanulássegéd'], ['#/felkeszito', '📅', 'Vizsgára'], ['#/tudtad', '💡', 'Tudtad?'], ['#/sport', '⚽', 'Sport'],
    ['#/nyelvek', '🗣️', 'Nyelvek'], ['#/utvonalak', '🧭', 'Útvonalak'], ['#/tanaroknak', '👩‍🏫', 'Tanároknak'], ['#/edzoknek', '🏋️', 'Edzőknek'],
    ['#/tartalom', '🗂️', 'Tartalomjegyzék'], ['#/haladas', '📈', 'Haladásom'], ['#/jegyzetek', '🗒️', 'Jegyzeteim'], ['#/beallitasok', '⚙️', 'Beállítások']
  ];
  /* a bővítmények (labor, szimulátorok, pályaorientáció…) maguktól is felkerülnek, ha léteznek */
  var EXTRA = [['labor', '🧪', 'Virtuális labor'], ['aramkor', '🔌', 'Áramkör-labor'], ['feladatok', '🧮', 'Feladatmegoldó'], ['szimulatorok', '💹', 'Szimulátorok'], ['palya', '🧭', 'Pályaorientáció'], ['setup', '🏁', 'Setup-szimulátor'], ['erettsegi', '🎓', 'Érettségi'], ['szoba', '🌐', 'Online szoba'], ['osztaly', '🏫', 'Osztályterem'], ['kodolas', '💻', 'Programozás'], ['szabadulo', '🔐', 'Szabadulószoba'], ['idovonal', '🕰️', 'Idővonal'], ['gyengepontok', '🎯', 'Gyengepontok'], ['magyarazd', '🗣️', 'Magyarázd el!'], ['fuzet', '📓', 'Jegyzetfüzet'], ['kepletek', '📐', 'Képletek'], ['jatekter', '🎱', 'Játéktér'], ['molekula', '⚗️', 'Molekulaépítő'], ['hangos', '🎧', 'Hangos tanulás'], ['penzterv', '💼', 'Pénzügyi terv és háztartás'], ['szulo', '👪', 'Szülői felület'], ['kritikus', '🔍', 'Kritikus gondolkodás'], ['zene', '🎵', 'Zene'], ['rajz', '🎨', 'Rajz'], ['agytorna', '🧩', 'Agytorna'], ['gepeles', '⌨️', 'Gépelés-tanuló'], ['digi', '🖱️', 'Digitális gyakorló'], ['karrier', '💼', 'Karrier-műhely'], ['szamolas', '🔢', 'Számolás játszva'], ['mesek', '📖', 'Felfedező mesék'], ['fuzetek', '📚', 'Miért? Hogyan? – képes füzetek'], ['projektek', '🏕️', 'Táborok és projektek'], ['kvizest', '🎉', 'Családi kvízest'], ['biosim', '🧫', 'Biológiai szimulációk'], ['jegyzetkartya', '🪄', 'Jegyzetből kártya'], ['naptar', '🗓️', 'Jeles napok naptára'], ['terkep', '🗺️', 'Térképjáték'], ['irodalom', '📕', 'Irodalmi kalauz'], ['vizsga', '🚗', 'KRESZ és szakmai vizsgák'], ['szakmasim', '🧰', 'Szakmai szimulátorok'], ['szinkron', '🔄', 'Átvitel']];
  function build() {
    if (document.getElementById('mnav')) return;
    var extra = EXTRA.filter(function (e) { return (S.routes && S.routes[e[0]]) || e[0] === 'setup'; }).map(function (e) { return ['#/' + e[0], e[1], e[2]]; });
    var nav = document.createElement('nav');
    var T = S.t || function (x) { return x; };
    nav.id = 'mnav'; nav.className = 'mnav'; nav.setAttribute('aria-label', T('Alsó menü'));
    nav.innerHTML = TABS.map(function (t) { return '<a href="' + t[0] + '" data-m="' + t[3] + '"><span>' + t[1] + '</span><small>' + T(t[2]) + '</small></a>'; }).join('') +
      '<button type="button" id="mnav-more" aria-expanded="false"><span>☰</span><small>' + T('Menü') + '</small></button>';
    var sheet = document.createElement('div');
    sheet.id = 'msheet'; sheet.className = 'msheet'; sheet.hidden = true;
    sheet.innerHTML = '<div class="msheet-in" role="dialog" aria-modal="true" aria-label="' + S.esc(T('Menü')) + '"><div class="msheet-h"><b>' + T('Minden oldal') + '</b><button type="button" class="btn sm" id="msheet-x" aria-label="' + S.esc(T('Bezárás')) + '">✕</button></div>' +
      (S.langPickerHtml ? '<div class="msheet-lang" data-no-tr><span>🌐</span>' + S.langPickerHtml('seg') + '</div>' : '') + '<div class="msheet-g">' +
      MENU.concat(extra).map(function (m) { return '<a href="' + m[0] + '"><span>' + m[1] + '</span><small>' + T(m[2]) + '</small></a>'; }).join('') + '</div></div>';
    document.body.appendChild(sheet); document.body.appendChild(nav);
    /* asztali gép: „☰ Menü” gomb a felső menü végén (ugyanazt a lapot nyitja), a ki nem férő fülek elrejtve – a lapon mind megvan */
    var tnav = document.querySelector('.topnav'), tmore = null;
    if (tnav) {
      tmore = document.createElement('button');
      tmore.type = 'button'; tmore.id = 'tnav-more'; tmore.className = 'tnav-more';
      tmore.setAttribute('aria-expanded', 'false'); tmore.setAttribute('aria-controls', 'msheet');
      tmore.innerHTML = '☰ <span>' + T('Menü') + '</span>';
      tnav.parentNode.insertBefore(tmore, tnav.nextSibling);
      tmore.addEventListener('click', function () { if (sheet.hidden) { opener = tmore; open(); } else close(); });
      var fitT = 0, fit = function () {
        var links = Array.prototype.slice.call(tnav.querySelectorAll('a'));
        links.forEach(function (x) { x.hidden = false; });
        if (!tnav.offsetParent) return;
        for (var i = links.length - 1; i >= 0 && tnav.scrollWidth > tnav.clientWidth + 1; i--) {
          if (links[i].classList.contains('active') && i > 0) { links[i - 1].hidden = true; i--; continue; }
          links[i].hidden = true;
        }
        var hid = links.filter(function (x) { return x.hidden; }).length;
        tmore.classList.toggle('has-more', hid > 0);
        tmore.title = hid ? T('Még {n} menüpont és minden oldal', { n: hid }) : T('Minden oldal');
      };
      S.fitTopnav = fit;
      window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fit, 80); });
      window.addEventListener('hashchange', function () { setTimeout(fit, 0); });
      setTimeout(fit, 0);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    }
    /* a lustán betöltődő bővítmények (labor, szoba …) utólag is felkerülnek a lapra */
    if (S.afterLazy) S.afterLazy(function () {
      var have = {}; sheet.querySelectorAll('.msheet-g a').forEach(function (a) { have[a.getAttribute('href')] = 1; });
      var add = EXTRA.filter(function (e) { return S.routes && S.routes[e[0]] && !have['#/' + e[0]]; });
      if (add.length) sheet.querySelector('.msheet-g').insertAdjacentHTML('beforeend', add.map(function (e) { return '<a href="#/' + e[0] + '"><span>' + e[1] + '</span><small>' + T(e[2]) + '</small></a>'; }).join(''));
      fit && tnav && fit();
    });
    var more = nav.querySelector('#mnav-more');
    var opener = null;
    more.setAttribute('aria-controls', 'msheet');
    function close(back) { if (sheet.hidden) return; sheet.hidden = true; more.setAttribute('aria-expanded', 'false'); if (tmore) tmore.setAttribute('aria-expanded', 'false'); if (back) (opener || more).focus(); opener = null; }
    function open() { var tb = document.querySelector('.topbar'), si = sheet.querySelector('.msheet-in'); if (tb && si && opener) si.style.top = Math.round(tb.getBoundingClientRect().bottom + 6) + 'px'; else if (si) si.style.top = ''; sheet.hidden = false; (opener || more).setAttribute('aria-expanded', 'true'); var x = sheet.querySelector('#msheet-x'); if (x) x.focus(); }
    more.addEventListener('click', function () { if (sheet.hidden) open(); else close(); });
    /* párbeszédablak: Esc bezár (a fókusz visszakerül a Menü gombra), a Tab a lapon belül marad */
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(sheet.querySelectorAll('a[href], button:not([disabled])'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    sheet.addEventListener('click', function (e) { if (e.target === sheet || (e.target.closest('a') && !e.target.closest('.i18n-online')) || e.target.id === 'msheet-x') close(e.target.id === 'msheet-x'); });
    window.addEventListener('hashchange', function () { close(); mark(); });
    mark();
  }
  function mark() {
    var page = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'home';
    document.querySelectorAll('#mnav a').forEach(function (a) { a.classList.toggle('on', a.dataset.m === page); });
    var n = S.newsUnseen ? S.newsUnseen().length : 0, more = document.getElementById('mnav-more'), dot = more && more.querySelector('.nb');
    if (more) { if (n && !dot) more.insertAdjacentHTML('beforeend', '<i class="nb mnb">' + n + '</i>'); else if (dot) { if (n) dot.textContent = n; else dot.remove(); } }
  }
  document.addEventListener('DOMContentLoaded', build);
  if (document.readyState !== 'loading') build();
})();
