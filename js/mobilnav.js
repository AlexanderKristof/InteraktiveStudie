/* MiTudi – 📱 alsó menüsor telefonon (mint egy appban) + „Menü” lap az összes oldallal. */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var S = window.STUDIE;
  var TABS = [['#/', '🏠', 'Kezdőlap', 'home'], ['#/kereses', '🔎', 'Keresés', 'kereses'], ['#/teszt', '📝', 'Teszt', 'teszt'], ['#/tanulas', '📚', 'Tanulás', 'tanulas']];
  var MENU = [
    ['#/', '📘', 'Tantárgyak'], ['#/felfedezo', '🔍', 'Mi miből áll?'], ['#/egyetem', '🎓', 'Egyetem'],
    ['#/teszt', '📝', 'Tesztközpont'], ['#/ismetles', '🔁', 'Mai ismétlés'], ['#/parbaj', '⚔️', 'Párbaj'], ['#/sajat', '✏️', 'Saját kérdések'],
    ['#/tanulas', '📚', 'Tanulássegéd'], ['#/felkeszito', '📅', 'Vizsgára'], ['#/tudtad', '💡', 'Tudtad?'], ['#/sport', '⚽', 'Sport'],
    ['#/nyelvek', '🗣️', 'Nyelvek'], ['#/utvonalak', '🧭', 'Útvonalak'], ['#/tanaroknak', '🍎', 'Tanároknak'], ['#/edzoknek', '🏋️', 'Edzőknek'],
    ['#/tartalom', '🗂️', 'Tartalomjegyzék'], ['#/haladas', '📈', 'Haladásom'], ['#/jegyzetek', '🗒️', 'Jegyzeteim'], ['#/beallitasok', '⚙️', 'Beállítások']
  ];
  /* a bővítmények (labor, szimulátorok, pályaorientáció…) maguktól is felkerülnek, ha léteznek */
  var EXTRA = [['labor', '🧪', 'Virtuális labor'], ['aramkor', '🔌', 'Áramkör-labor'], ['feladatok', '🧮', 'Feladatmegoldó'], ['szimulatorok', '💹', 'Szimulátorok'], ['palya', '🧭', 'Pályaorientáció'], ['setup', '🏁', 'Setup-szimulátor'], ['erettsegi', '🎓', 'Érettségi'], ['szoba', '🌐', 'Online szoba'], ['heti', '🏆', 'Heti kihívás'], ['tanuloszoba', '👥', 'Tanulószoba'], ['naplo', '📒', 'Tanári napló'], ['kodolas', '💻', 'Programozás'], ['szabadulo', '🔐', 'Szabadulószoba'], ['idovonal', '🕰️', 'Idővonal'], ['gyengepontok', '🎯', 'Gyengepontok'], ['magyarazd', '🗣️', 'Magyarázd el!'], ['fuzet', '📓', 'Jegyzetfüzet'], ['kepletek', '📐', 'Képletek'], ['jatekter', '🎱', 'Játéktér'], ['molekula', '⚗️', 'Molekulaépítő'], ['hangos', '🎧', 'Hangos tanulás'], ['penzterv', '💼', 'Pénzügyi terv és háztartás'], ['szulo', '👪', 'Szülői felület'], ['kritikus', '🔍', 'Kritikus gondolkodás'], ['zene', '🎵', 'Zene'], ['rajz', '🎨', 'Rajz'], ['agytorna', '🧩', 'Agytorna'], ['gepeles', '⌨️', 'Gépelés-tanuló'], ['digi', '🖱️', 'Digitális gyakorló'], ['karrier', '💼', 'Karrier-műhely'], ['szamolas', '🔢', 'Számolás játszva'], ['mesek', '📖', 'Felfedező mesék'], ['fuzetek', '📚', 'Miért? Hogyan? – képes füzetek'], ['projektek', '🏕️', 'Táborok és projektek'], ['kvizest', '🎉', 'Családi kvízest'], ['biosim', '🧫', 'Biológiai szimulációk'], ['jegyzetkartya', '🪄', 'Jegyzetből kártya'], ['naptar', '🗓️', 'Jeles napok naptára'], ['terkep', '🗺️', 'Térképjáték'], ['irodalom', '📕', 'Irodalmi kalauz'], ['vizsga', '🚗', 'KRESZ és szakmai vizsgák'], ['szakmasim', '🧰', 'Szakmai szimulátorok'], ['szinkron', '🔄', 'Átvitel']];
  /* a Menü lap csoportjai: fentről lefelé a kicsiktől az egyetemig; ami nincs felsorolva, az „Egyéb” csoportba kerül */
  var GROUPS = [
    ['🧒 Kicsiknek', ['#/szamolas', '#/mesek', '#/fuzetek', '#/agytorna', '#/rajz', '#/zene', '#/gepeles']],
    ['📘 Iskolai tananyag', ['#/', '#/felfedezo', '#/tudtad', '#/nyelvek', '#/irodalom', '#/idovonal', '#/terkep', '#/kepletek', '#/naptar', '#/sport']],
    ['🧪 Laborok és gyakorlás', ['#/labor', '#/aramkor', '#/molekula', '#/biosim', '#/feladatok', '#/kodolas', '#/szimulatorok', '#/jatekter', '#/szabadulo', '#/digi', '#/kritikus']],
    ['📝 Teszt, ismétlés, vizsga', ['#/teszt', '#/ismetles', '#/gyengepontok', '#/sajat', '#/jegyzetkartya', '#/tanulas', '#/hangos', '#/magyarazd', '#/felkeszito', '#/erettsegi', '#/utvonalak']],
    ['🌐 Online és közösen', ['#/szoba', '#/heti', '#/parbaj', '#/tanuloszoba', '#/kvizest']],
    ['💼 Pálya, szakma, felnőtt élet', ['#/palya', '#/karrier', '#/vizsga', '#/szakmasim', '#/setup', '#/penzterv', '#/projektek']],
    ['⚙️ Saját és egyéb', ['#/haladas', '#/jegyzetek', '#/fuzet', '#/beallitasok', '#/szinkron', '#/tartalom', '#/tanaroknak', '#/edzoknek', '#/szulo']],
    ['🎓 Egyetem', ['#/egyetem']]
  ];
  var OPEN = {};
  function groupsHtml() {
    var T = S.t || function (x) { return x; }, by = {}, used = {};
    MENU.concat(EXTRA.filter(function (e) { return (S.routes && S.routes[e[0]]) || e[0] === 'setup'; }).map(function (e) { return ['#/' + e[0], e[1], e[2]]; }))
      .forEach(function (m) { if (!by[m[0]]) by[m[0]] = m; });
    /* 📂 a csoportok összecsukva indulnak (kevesebb hely); a címre koppintva nyílnak ki – a nyitott állapot a munkamenetben megmarad */
    function sec(name, items) {
      return '<details class="msheet-sec" data-g="' + S.esc(name) + '"' + (OPEN[name] ? ' open' : '') + '><summary><h3>' + T(name) + '</h3><span class="msheet-n">' + items.length + '</span></summary><div class="msheet-g">' + items.join('') + '</div></details>';
    }
    function item(m) { return '<a href="' + m[0] + '"><span>' + m[1] + '</span><small>' + T(m[2]) + '</small></a>'; }
    var html = GROUPS.map(function (g) {
      var items = g[1].filter(function (h) { return by[h]; }).map(function (h) { used[h] = 1; return item(by[h]); });
      /* az egyetemi kurzusok egyenként, a lap alján */
      if (g[1][0] === '#/egyetem') (S.courses || []).forEach(function (c) { items.push(item(['#/egyetem/' + c.id, c.icon || '🎓', c.title])); });
      return items.length ? sec(g[0], items) : '';
    });
    var rest = Object.keys(by).filter(function (h) { return !used[h]; }).map(function (h) { return item(by[h]); });
    if (rest.length) html.splice(html.length - 2, 0, sec('📂 További oldalak', rest));
    return html.join('');
  }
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
      (S.langPickerHtml ? '<div class="msheet-lang" data-no-tr><span>🌐</span>' + S.langPickerHtml('seg') + '</div>' : '') + '<div class="msheet-body">' + groupsHtml() + '</div></div>';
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
      var body = sheet.querySelector('.msheet-body'); if (body) body.innerHTML = groupsHtml();
      fit && tnav && fit();
    });
    var more = nav.querySelector('#mnav-more');
    var opener = null;
    more.setAttribute('aria-controls', 'msheet');
    function close(back) { if (sheet.hidden) return; sheet.hidden = true; more.setAttribute('aria-expanded', 'false'); if (tmore) tmore.setAttribute('aria-expanded', 'false'); if (back) (opener || more).focus(); opener = null; }
    function open() { var tb = document.querySelector('.topbar'), si = sheet.querySelector('.msheet-in'); if (tb && si && opener) { var top = Math.round(tb.getBoundingClientRect().bottom + 6); si.style.top = top + 'px'; si.style.maxHeight = (window.innerHeight - top - 12) + 'px'; } else if (si) { si.style.top = ''; si.style.maxHeight = ''; } sheet.hidden = false; (opener || more).setAttribute('aria-expanded', 'true'); var x = sheet.querySelector('#msheet-x'); if (x) x.focus(); }
    more.addEventListener('click', function () { if (sheet.hidden) open(); else close(); });
    /* párbeszédablak: Esc bezár (a fókusz visszakerül a Menü gombra), a Tab a lapon belül marad */
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(sheet.querySelectorAll('a[href], button:not([disabled]), summary'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    sheet.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.g) OPEN[d.dataset.g] = d.open; }, true);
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
