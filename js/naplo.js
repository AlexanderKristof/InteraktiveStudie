/* MiTudi – 📒 Tanári napló (#/naplo): a tanár KIEGÉSZÍTŐ naplója a hivatalos (KRÉTA) napló mellett.
 * 1–2. kör: e-mailes fiók, szerepek (osztályfőnök, szaktanár, szülő, diák), meghívókódok; órák rögzítése jelenléttel és
 * feljegyzésekkel, utólagos szerkesztés módosítási naplóval, diáklap (idővonal + összesítő), havi mulasztási összesítő,
 * CSV-export, szülői / diák nézet (csak olvasás).
 * 3. kör (supabase/naplo-2.sql): jegyek és átlagok – tanári rács tantárgyanként (gyors beírás, közös jegy az egész
 * osztálynak, súly, típus, súlyozott átlag, javasolt félévi jegy határesettel, jegyeloszlás), félévi / év végi jegy,
 * osztály-áttekintés (diák × tantárgy átlagmátrix, bukásveszély, trend), a diák / szülő jegynézete „mi kell a jobb
 * jegyhez” kalkulátorral, CSV-export.
 * 4. kör (supabase/naplo-3.sql): üzenetek (tanár ↔ egy diák szülei, körüzenet az osztály szüleinek olvasottsági
 * kimutatással, tanár ↔ kolléga), szülői igazolás beküldése és elbírálása (osztályfőnök, keret-figyelmeztetéssel),
 * szülői kezdőlap (gyermekenként kártya: heti összefoglaló, „ÚJ” jegyek, teendők), diák nézet (csak a neki szóló üzenetek).
 * 5. kör (supabase/naplo-4.sql): naptár (havi / heti / lista nézet, eseménytípusok, dupla dolgozat figyelmeztetés, órák és
 * közös jegyek halványan, .ics export; a szülő / diák láthatóság szerint, „Közelgő események” a gyermek kártyáján) és
 * kimutatások (mulasztás diákonként és tantárgyanként, jelzési szintek, feljegyzések, igazolások, jegystatisztika,
 * CSS-diagramok, CSV, nyomtatható nézet).
 * 6. kör (supabase/naplo-5.sql + supabase/functions/naplo-ertesito): e-mail-értesítés – összefoglaló levél (negyedóránként
 * vagy naponta) csak darabszámokkal; beállítás a „👤 Fiókom → 🔔 E-mail-értesítések” blokkban (alapból KI), egyszeri
 * ajánló kártya a kezdőlapon, egy kattintásos leiratkozás (#/naplo?leiratkozas=ok|hiba).
 * 7. kör (supabase/naplo-6.sql): 🔔 értesítési központ a fejlécben (S.naploInbox; a gombot a js/app.js kapcsolja be),
 * szerveroldali olvasottsággal; élő üzenetek (nyitott szálban 4,5 mp-es, a szállistán és a fül-jelvényen 15 mp-es
 * lekérdezés, csak látható lapon).
 * 8. kör (supabase/naplo-7.sql): 🍎 tanári jogosultság – osztályt létrehozni és szaktanári meghívót elfogadni csak
 * jóváhagyott tanár tud; kérelem a kezdőlapon (név, iskola, tantárgyak, megjegyzés), elbírálás a 🛡 Főadmin oldalon
 * (#/naplo/admin; főadmin: mitudi.hibak@gmail.com, megerősített címmel). Szülői / diák rész: változatlan.
 * 13. kör (supabase/naplo-13.sql): ▶️ élő óra – „Óra indítása” a kezdőlapon és az Órák fülön (osztály + tantárgy),
 * óra közbeni gyors jelölés (hiányzás, késés, pont / jegy az évfolyamszabály szerint, feljegyzés, megjegyzés) azonnali
 * mentéssel és visszavonással, befejezés összegzéssel; az óra a tényleges indítás idejét kapja (utólag módosítható,
 * múltbeli időponttal pótolható), és a naptárban ennek az időpontjában jelenik meg.
 *
 * Útvonalak:
 *   #/naplo                       belépés / regisztráció, illetve a kezdőlap (osztályaim, gyermekeim, kód beváltása)
 *   #/naplo/jelszo                új jelszó (a jelszó-visszaállító levél linkje ide hoz)
 *   #/naplo/admin[?f=fuggo|tanarok|egyeb&q=…]   🛡 főadmin: tanári kérelmek elbírálása, jóváhagyott tanárok, visszavonás
 *   #/naplo/o/<osztály>[/fül]     osztály: orak · naptar · jegyek · atlagok · kimutatas · diakok · tantargyak · tanarok · osszesito · naplo · beallitas
 *   #/naplo/o/<osztály>/jegy/<oszlop|uj|felevi|evvegi>?t=<tantárgy>   közös jegy az egész osztálynak / félévi / év végi jegyek
 *   #/naplo/o/<osztály>/ora/<óra|uj>[?vege=1]   óra rögzítése / szerkesztése (vege=1: az élő óra befejezése utáni összegzés)
 *   #/naplo/o/<osztály>/elo/<óra>[?m=hiany|hazi|felsz]   ▶️ élő óra (gyors jelölés óra közben; naplo-13.sql)
 *   #/naplo/o/<osztály>/orak?indit=1               az Órák fül a „▶️ Óra indítása” ablakkal nyitva
 *   #/naplo/o/<osztály>/naptar[?nezet=honap|het|lista&ho=ÉÉÉÉ-HH&nap=ÉÉÉÉ-HH-NN] · /esemeny/<esemény|uj>[?nap=…] · /kimutatas[?idoszak=…]
 *   #/naplo/d/<diák>/naptar[?nezet=…]           szülő / diák naptára (csak olvasás)
 *   #/naplo/o/<osztály>/diak/<diák>[?nezet=jegyek]    diáklap (tanárnak)
 *   #/naplo/d/<diák>[?nezet=jegyek]              szülői / diák nézet (csak olvasás)
 *   #/naplo/o/<osztály>/uzenet/<szál|uj>         beszélgetés / új üzenet (tanár); ?diak=<diák> | ?tipus=osztaly|tanari | ?tipus=csoport&t=<tantárgy> (👥 naplo-11.sql)
 *   #/naplo/d/<diák>/uzenetek | /uzenet/<szál|uj>[?valasz=<körüzenet>] | /igazolasok[?orak=<óra,óra…>]   szülő / diák
 *
 * Adatbázis: supabase/naplo.sql (szigorú RLS: a jogosultságot az adatbázis ellenőrzi; a kliens csak a gombokat rejti el).
 * Supabase-kapcsolat: SAJÁT kliens, saját tárolókulccsal ('mitudi-naplo-auth') – a párbajszoba / Tanulószoba névtelen
 * munkamenete (S.sb, 'mitudi-szoba-auth') így nem keveredik a napló e-mailes munkamenetével; egyik a másikat nem
 * jelentkezteti ki. A supabase-js (js/vendor/supabase.js) lustán töltődik be, ugyanúgy, mint a js/szobak.js-ben.
 * PKCE-folyamat: a megerősítő / jelszó-visszaállító link ?code=… paramétert kap (a #/ útvonalat nem zavarja), és ugyanabban
 * a böngészőben kell megnyitni, ahol a kérés történt. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var SB_URL = 'https://acrlrhijksveqsuirbxt.supabase.co';
  var SB_KEY = 'sb_publishable_HJ2RCgin6oJ3UaISCRIYNA_Loc9Tlss'; /* nyilvános (publishable) kulcs – a jogosultságot az RLS adja */
  var LIB = 'js/vendor/supabase.js', HOME = 'https://mitudi.hu/', AUTH_KEY = 'mitudi-naplo-auth';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var sb = null, libState = 0, libWait = [], started = null, me = null, prof = null, flash = '', tok = 0;
  var guard = null; /* óraszerkesztő, jegybeírás: van-e nem mentett változás */
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('beforeunload', function (ev) { if (guard && guard()) { ev.preventDefault(); ev.returnValue = ''; } });
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href^="#/"]');
    if (!a || !guard || !guard() || a.closest('.nl-dlgov')) return;
    /* a saját ablakunk aszinkron: most megállítjuk, és a válasz után lépünk tovább (Mentés és tovább / Eldobás / Mégse) */
    ev.preventDefault(); ev.stopPropagation();
    var href = a.getAttribute('href');
    leaveOk().then(function (ok) { if (ok) { if (location.hash === href) { if (lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params); } else location.hash = href; } });
  }, true);

  /* ================= szövegek ================= */
  var NOTICE = S.t('Ez a napló a tanár saját, kiegészítő nyilvántartása – nem hivatalos napló, és nem helyettesíti a KRÉTA-t.');
  var OFFLINE = S.t('A tanári naplóhoz internet kell – nyisd meg a https://mitudi.hu oldalon.');
  var KINDS = [
    ['felszereles', S.t('🎒 Felszerelés hiányzik'), S.t('pl. tolla hiányzott'), S.t('🎒 Felszerelés')],
    ['hazi', S.t('📓 Házi feladat hiányzik'), S.t('pl. a 3. feladat nincs kész'), S.t('📓 Házi')],
    ['felmentes', S.t('🩺 Felmentés'), S.t('pl. testnevelés alól orvosi igazolással'), S.t('🩺 Felmentés')],
    ['dicseret', S.t('⭐ Dicséret'), S.t('pl. kiváló kiselőadás'), S.t('⭐ Dicséret')],
    ['figyelmeztetes', S.t('⚠️ Figyelmeztetés'), S.t('pl. óra közben telefonozott'), S.t('⚠️ Figyelm.')],
    ['egyeb', S.t('✏️ Egyéb'), S.t('rövid megjegyzés'), S.t('✏️ Egyéb')]
  ];
  var KIND = {}; KINDS.forEach(function (k) { KIND[k[0]] = k; });
  var ST = { jelen: S.t('Jelen'), hianyzik: S.t('Hiányzik'), keses: S.t('Késik') };
  var JU = { varakozik: S.t('Igazolásra vár'), igazolt: S.t('Igazolt'), igazolatlan: S.t('Igazolatlan') };
  var TABS = [['orak', S.t('🕐 Órák')], ['jegyek', S.t('🔢 Jegyek')], ['ertekeles', S.t('📝 Értékelés')], ['diakok', S.t('👥 Diákok')], ['tantargyak', S.t('📚 Tantárgyak')], ['atlagok', S.t('📈 Átlagok')], ['naptar', S.t('🗓 Naptár')], ['uzenetek', S.t('✉️ Üzenetek')], ['igazolasok', S.t('📨 Igazolások')], ['tanarok', S.t('👩‍🏫 Tanárok')], ['kimutatas', S.t('📊 Kimutatások')],
    ['osszesito', S.t('🧮 Havi összesítő')], ['naplo', S.t('🕘 Módosítások')], ['beallitas', S.t('⚙️ Beállítások')]];
  var DAYS = [S.t('vasárnap'), S.t('hétfő'), S.t('kedd'), S.t('szerda'), S.t('csütörtök'), S.t('péntek'), S.t('szombat')];

  /* ================= segédek ================= */
  function online() { return typeof location !== 'undefined' && /^https?:$/.test(location.protocol) && navigator.onLine !== false; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoDate(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return isoDate(new Date()); }
  function parseIso(s) { var p = String(s || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function huDate(s) { var p = String(s || '').slice(0, 10).split('-'); return p.length === 3 ? p[0] + '. ' + p[1] + '. ' + p[2] + '.' : ''; }
  function huDay(s) { return DAYS[parseIso(s).getDay()] || ''; }
  function huTime(ts) {
    var d = new Date(ts); if (isNaN(d)) return '';
    return huDate(isoDate(d)) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function monthRange(ym) {
    var p = String(ym).split('-'), y = +p[0], m = +p[1];
    return [ym + '-01', isoDate(new Date(y, m, 0))];
  }
  function schoolYear(d) { d = d || new Date(); var y = d.getFullYear(); return d.getMonth() >= 8 ? y + '/' + (y + 1) : (y - 1) + '/' + y; }
  function schoolYearStart() { var d = new Date(); var y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; return y + '-09-01'; }
  function huSort(a, b) { return String(a).localeCompare(String(b), 'hu'); }
  var INVIS = /[\u0000-\u001f\u007f<>\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
  function clean(s, n) { return String(s || '').replace(INVIS, '').replace(/\s+/g, ' ').trim().slice(0, n); }
  function fmtCode(c) { c = String(c || ''); return c.slice(0, 4) + '-' + c.slice(4, 8) + '-' + c.slice(8); }
  function baseUrl() {
    var h = location.hostname;
    if (/^https?:$/.test(location.protocol) && h) return location.origin + location.pathname;
    return HOME;
  }
  function crumbs(parts) {
    var h = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span>';
    if (!parts || !parts.length) return h + '<span>' + S.t('Tanári napló') + '</span></nav>';
    h += '<a href="#/naplo">' + S.t('Tanári napló') + '</a>';
    parts.forEach(function (p, i) {
      h += '<span>›</span>' + (p[1] && i < parts.length - 1 ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : '<span>' + esc(p[0]) + '</span>');
    });
    return h + '</nav>';
  }
  /* fülsorok (.nl-tabs): telefonon vízszintesen görgethetők – a kiválasztott fül mindig látszódjon, és a széleken
     halványodás jelezze, hogy van még fül (nl-tl / nl-tr). A tartalom aszinkron is megjelenhet, ezért figyeljük a main-t. */
  function tabsEdge(n) {
    var sc = n.scrollWidth > n.clientWidth + 2;
    n.classList.toggle('nl-tl', sc && n.scrollLeft > 2);
    n.classList.toggle('nl-tr', sc && n.scrollLeft + n.clientWidth < n.scrollWidth - 2);
  }
  function tabsFix(root) {
    [].forEach.call(root.querySelectorAll('.nl-tabs:not([data-fx])'), function (n) {
      n.setAttribute('data-fx', '1');
      var on = n.querySelector('.chip.on');
      if (on && n.scrollWidth > n.clientWidth + 2) {
        var l = on.offsetLeft - n.offsetLeft, r = l + on.offsetWidth;
        if (l < n.scrollLeft || r > n.scrollLeft + n.clientWidth) n.scrollLeft = Math.max(0, l - (n.clientWidth - on.offsetWidth) / 2);
      }
      tabsEdge(n);
      n.addEventListener('scroll', function () { tabsEdge(n); }, { passive: true });
    });
  }
  function tabsWatch(main) {
    if (main.__nlTabs || typeof MutationObserver === 'undefined') return;
    var raf = 0;
    main.__nlTabs = new MutationObserver(function () {
      if (raf || !/^#\/naplo(\/|\?|$)/.test(location.hash)) return;
      raf = (window.requestAnimationFrame || setTimeout)(function () { raf = 0; tabsFix(main); });
    });
    main.__nlTabs.observe(main, { childList: true, subtree: true });
    if (window.addEventListener) window.addEventListener('resize', function () { [].forEach.call(main.querySelectorAll('.nl-tabs[data-fx]'), tabsEdge); });
  }
  function notice() { return '<p class="nl-notice">ℹ️ ' + esc(NOTICE) + '</p>'; }
  function loading() { return '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Betöltés…') + '</div>'; }
  function msgBox(id) { return '<p class="nl-msg" id="' + id + '" role="alert" aria-live="polite"></p>'; }
  function setMsg(root, id, txt, ok) { var m = root.querySelector('#' + id); if (m) { m.textContent = txt || ''; m.className = 'nl-msg' + (ok ? ' ok' : txt ? ' bad' : ''); } }
  function busy(btn, on) { if (btn) { btn.disabled = !!on; btn.classList.toggle('nl-busy', !!on); } }
  /* ================= 💬 saját párbeszédablak (22. kör) =================
   * A böngésző natív confirm / prompt / alert ablaka helyett MINDENHOL ez: nagy, magyar, oldalon belüli ablak (egyes
   * környezetek a natív ablakot csendben elvetik, és egy tanárnak ez barátságosabb is). Promise-alapú; fókuszcsapda,
   * Esc = Mégse, role="dialog" + aria-modal, a háttérre kattintás NEM zár be (véletlen kattintás ellen). A fókusz bezárás
   * után visszakerül oda, ahonnan jött. (A lap bezárásakor – beforeunload – marad a böngésző saját kérdése.)
   * o: { title, msg (szöveg, \n = új sor), html (kész HTML a szöveg helyett), ok, cancel, danger, kind: 'confirm' | 'alert' |
   *      'prompt' | 'choice', value, placeholder, label, check(v) → hibaüzenet vagy '' (a promptnál: hibás érték mellett
   *      nyitva marad), buttons: [{ r, label, primary, danger }] (choice) }
   * Eredmény: confirm → true / false; alert → true; prompt → a beírt szöveg / null; choice → a gomb r értéke / null (Mégse). */
  var dlgN = 0;
  function dlg(o) {
    o = o || {};
    return new Promise(function (res) {
      if (typeof document === 'undefined' || !document.body) { res(o.kind === 'prompt' || o.kind === 'choice' ? null : o.kind === 'alert'); return; }
      var id = 'nl-dlg' + (++dlgN), kind = o.kind || 'confirm', back = document.activeElement;
      var ov = document.createElement('div'); ov.className = 'nl-dlgov';
      var btns = kind === 'choice' ? (o.buttons || []) : kind === 'alert' ? [{ r: 'ok', label: o.ok || S.t('Rendben'), primary: true }]
        : [{ r: 'ok', label: o.ok || (kind === 'prompt' ? S.t('✔ Rendben') : S.t('✔ Igen')), primary: !o.danger, danger: !!o.danger }];
      var msg = o.html != null ? o.html : esc(o.msg || '').replace(/\n/g, '<br>');
      ov.innerHTML = '<div class="nl-dlg card' + (o.danger ? ' nl-dlgd' : '') + '" role="' + (o.danger || kind === 'alert' ? 'alertdialog' : 'dialog') + '" aria-modal="true" aria-labelledby="' + id + 'h" aria-describedby="' + id + 'm" data-kind="' + kind + '" tabindex="-1">' +
        '<h2 id="' + id + 'h">' + esc(o.title || (o.danger ? S.t('⚠️ Figyelem') : kind === 'alert' ? S.t('ℹ️ Tudnivaló') : kind === 'prompt' ? S.t('✏️ Add meg') : S.t('❓ Biztos vagy benne?'))) + '</h2>' +
        '<div class="nl-dlgm" id="' + id + 'm">' + msg + '</div>' +
        (kind === 'prompt' ? '<label class="nl-f nl-dlgf"><span>' + esc(o.label || S.t('Válasz')) + '</span>' + (o.options ? '<select class="nl-dlgin">' + o.options.map(function (x) { return '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>'; }).join('') + '</select>' :
          '<input class="nl-dlgin" maxlength="' + (o.max || 200) + '" autocomplete="off" spellcheck="false" placeholder="' + esc(o.placeholder || '') + '">') + '</label><p class="nl-msg bad nl-dlge" role="alert" aria-live="assertive"></p>' : '') +
        '<div class="row nl-dlgb">' + btns.map(function (b) {
          return '<button type="button" class="btn nl-big' + (b.primary ? ' primary' : '') + (b.danger ? ' nl-danger' : '') + '" data-r="' + esc(b.r) + '">' + esc(b.label) + '</button>';
        }).join('') + (kind === 'alert' ? '' : '<button type="button" class="btn nl-big" data-r="cancel">' + esc(o.cancel || S.t('Mégse')) + '</button>') + '</div></div>';
      var box = ov.querySelector('.nl-dlg'), inp = ov.querySelector('.nl-dlgin');
      if (inp && o.value != null) inp.value = String(o.value); else if (inp && !o.options) inp.value = '';
      function focusables() { return [].filter.call(box.querySelectorAll('button, input, select, textarea, a[href]'), function (x) { return !x.disabled && x.offsetParent !== null; }); }
      function done(r) {
        document.removeEventListener('keydown', key, true);
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        if (!document.querySelector('.nl-dlgov')) document.documentElement.classList.remove('nl-dlgon');
        if (back && back.focus && document.contains(back)) try { back.focus({ preventScroll: true }); } catch (e) { /* */ }
        res(r);
      }
      function cancel() { done(kind === 'prompt' || kind === 'choice' ? null : kind === 'alert'); }
      function pick(r) {
        if (r === 'cancel') { cancel(); return; }
        if (kind === 'prompt') {
          var v = inp.value, er = o.check ? o.check(v) : '';
          if (er) { var e = box.querySelector('.nl-dlge'); e.textContent = er; inp.setAttribute('aria-invalid', 'true'); inp.focus(); if (inp.select) inp.select(); return; }
          done(v); return;
        }
        done(kind === 'choice' ? r : true);
      }
      function key(ev) {
        if (!document.contains(ov) || ov !== [].slice.call(document.querySelectorAll('.nl-dlgov')).pop()) return;
        if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cancel(); return; }
        if (ev.key === 'Enter' && ev.target === inp && inp.tagName === 'INPUT') { ev.preventDefault(); pick('ok'); return; }
        if (ev.key === 'Tab') {
          var f = focusables(); if (!f.length) return;
          var i = f.indexOf(document.activeElement);
          if (ev.shiftKey && (i <= 0)) { ev.preventDefault(); f[f.length - 1].focus(); }
          else if (!ev.shiftKey && (i < 0 || i === f.length - 1)) { ev.preventDefault(); f[0].focus(); }
        }
      }
      box.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('button[data-r]'); if (b) pick(b.getAttribute('data-r')); });
      if (inp) inp.addEventListener('input', function () { var e = box.querySelector('.nl-dlge'); if (e.textContent) { e.textContent = ''; inp.removeAttribute('aria-invalid'); } });
      document.addEventListener('keydown', key, true);
      document.body.appendChild(ov); document.documentElement.classList.add('nl-dlgon');
      /* fókusz: a beviteli mező; veszélyes kérdésnél a Mégse (Enterrel ne lehessen véletlenül törölni); különben az első gomb */
      var f0 = inp || (o.danger ? box.querySelector('[data-r=cancel]') : box.querySelector('.nl-dlgb .primary') || box.querySelector('.nl-dlgb button'));
      setTimeout(function () { if (f0 && document.contains(f0)) { f0.focus(); if (inp && inp.select) inp.select(); } else box.focus(); }, 0);
    });
  }
  function ask(msg, o) { return dlg(Object.assign({ kind: 'confirm', msg: msg }, o || {})); }
  /* csak akkor kérdez, ha cond igaz (különben azonnal „igen”) */
  function gate(cond, msg, o) { return cond ? ask(msg, o) : Promise.resolve(true); }
  function say(msg, o) { return dlg(Object.assign({ kind: 'alert', msg: msg }, o || {})); }
  function askText(msg, value, o) { return dlg(Object.assign({ kind: 'prompt', msg: msg, value: value }, o || {})); }
  /* mentetlen változás: { save } ha a lap el tudja menteni → „💾 Mentés és tovább / 🗑 Eldobás / Mégse”, különben „Eldobás / Mégse”
   * → 'save' | 'discard' | null */
  function askLeave(g, msg) {
    var canSave = g && typeof g.save === 'function' && (!g.canSave || g.canSave());
    return dlg({ kind: 'choice', title: S.t('⚠️ Nem mentett változások'), msg: msg || (canSave ? S.t('Az itt beírt változásokat még nem mentetted. Mit tegyek, mielőtt továbblépsz?') : S.t('Az itt beírt változásokat még nem mentetted. Ha továbblépsz, elvesznek.')),
      buttons: (canSave ? [{ r: 'save', label: S.t('💾 Mentés és tovább'), primary: true }] : []).concat([{ r: 'discard', label: S.t('🗑 Eldobás és tovább'), danger: true }]) });
  }
  /* a guard (mentetlen változás) kezelése: ha nincs mit menteni → azonnal tovább; különben kérdez, ment / eldob → Promise<boolean> */
  function leaveOk(msg) {
    var g = guard; if (!g || !g()) return Promise.resolve(true);
    return askLeave(g, msg).then(function (r) {
      if (r === 'discard') { if (guard === g) guard = null; return true; }
      if (r === 'save') return Promise.resolve(g.save()).then(function (ok) { if (ok === false || g()) return false; if (guard === g) guard = null; return true; }, function () { return false; });
      return false;
    });
  }
  function offlineCard() {
    return '<div class="card pad nl-warn"><p><b>📡 ' + esc(OFFLINE) + '</b></p>' +
      '<p><a class="btn primary" href="' + HOME + '#/naplo">' + S.t('🌐 mitudi.hu megnyitása') + '</a></p></div>';
  }
  function errText(e, ctx) {
    var m = String((e && (e.message || e.error_description || e.msg || e.code)) || e || ''), c = String((e && e.code) || '');
    if (navigator.onLine === false || /failed to fetch|networkerror|load failed|network request failed/i.test(m)) return S.t('Nem érem el a szervert. Ellenőrizd az internetkapcsolatot, és próbáld újra.');
    if (/invalid login credentials/i.test(m)) return S.t('Hibás e-mail-cím vagy jelszó.');
    if (/email not confirmed/i.test(m)) return S.t('Még nem erősítetted meg az e-mail-címedet. Kattints a regisztráció után kapott levélben lévő linkre, majd lépj be.');
    if (/already registered|already been registered/i.test(m)) return S.t('Ezzel az e-mail-címmel már van fiók. Lépj be, vagy kérj új jelszót.');
    if (/password should be|weak password|at least/i.test(m) && /password/i.test(m)) return S.t('A jelszó túl gyenge: legalább 8 karakter legyen, betűvel és számmal.');
    if (/same password|different from the old/i.test(m)) return S.t('Az új jelszó nem lehet ugyanaz, mint a régi.');
    if (/email.*invalid|invalid.*email|unable to validate email/i.test(m)) return S.t('Ez nem érvényes e-mail-cím.');
    if (/signups? not allowed|signup.*disabled/i.test(m)) return S.t('A regisztráció most nincs bekapcsolva a szerveren.');
    if (/rate limit|too many|429|security purposes/i.test(m)) return S.t('Túl sok próbálkozás rövid idő alatt – várj egy kicsit (akár egy órát), és próbáld újra.');
    if (/mar_visszavonva/.test(m)) return S.t('Ezt a műveletet már visszavontad.');
    if (/tul_sok_proba/.test(m)) return S.t('Túl sok hibás kód rövid idő alatt – próbáld újra egy óra múlva.');
    if (/nem_tanar/.test(m)) return S.t('Ehhez jóváhagyott tanári jogosultság kell. Kérd a Tanári napló kezdőlapján („🍎 Tanári jogosultság kérése”).');
    if (/mar_tanar/.test(m)) return S.t('Már jóváhagyott tanár vagy – töltsd újra az oldalt.');
    if (/hianyos_kerelem/.test(m)) return S.t('Add meg a teljes neved, az iskolát a településsel együtt és a tantárgyaidat.');
    if (/tul_sok_kerelem/.test(m)) return S.t('Naponta legfeljebb 5-ször küldheted be vagy módosíthatod a kérelmet. Próbáld újra holnap.');
    if (/nincs_igazolva/.test(m)) return S.t('Előbb erősítsd meg az e-mail-címedet (a regisztráció után kapott levélben lévő linkkel).');
    if (/nincs_kerelem/.test(m) || (ctx === 'admin' && /mar_elbiralt/.test(m))) return S.t('Ezt a kérelmet időközben már elbírálták vagy módosították. Töltsd újra az oldalt.');
    if (ctx === 'admin' && (c === '42501' || /nincs_jog/.test(m))) return S.t('Ez az oldal csak a főadminnak érhető el (megerősített e-mail-címmel).');
    if (/tul_sok_osztaly/.test(m)) return S.t('Legfeljebb 30 saját osztályod lehet. Törölj vagy archiválj egy régit.');
    if (/tul_sok_csoporttag/.test(m)) return S.t('Egy tantárgyhoz legfeljebb 80 diák rendelhető.');
    if (/tul_sok_diak/.test(m)) return S.t('Egy osztályban legfeljebb 80 diák lehet.');
    if (/tul_sok_tantargy/.test(m)) return S.t('Egy osztálynak legfeljebb 40 tantárgya lehet.');
    if (/tul_sok_jegy/.test(m)) return S.t('Túl sok jegy ebben a tantárgyban (diákonként legfeljebb 400, tantárgyanként legfeljebb 300 közös jegy).');
    if (/hibas_adat/.test(m) || c === '22P02' || c === '22007' || c === '22008') return S.t('Valamelyik adat formája hibás (pl. dátum vagy jegy). Ellenőrizd, és próbáld újra.');
    if (/nincs_szabad_ora/.test(m)) return S.t('Erre a napra ebből a tantárgyból már mind a 10 óraszám foglalt. Válassz másik napot, vagy töröld a fölösleges órát.');
    if (/naplo_lessons_live_chk/.test(m)) return S.t('Az óra befejezése nem lehet a kezdése előtt, és legfeljebb 12 órával lehet utána.');
    if (/tul_sok_kod/.test(m)) return S.t('Túl sok aktív meghívókód van ebben az osztályban – vonj vissza néhányat.');
    if (/archivalt/.test(m)) return S.t('Az osztály archivált: csak olvasható. A Beállításokban visszaállíthatod.');
    if (/nincs_profil/.test(m)) return S.t('Előbb add meg a neved.');
    if (/nincs_diak/.test(m)) return S.t('Ez a diák nincs ebben az osztályban.');
    if (/nincs_munkamenet|jwt|not authenticated/i.test(m)) return S.t('Lejárt a belépésed. Lépj be újra.');
    if (c === '23505' || /duplicate key/i.test(m)) return ctx === 'ora' ? S.t('Erre a napra, óraszámra és tantárgyra már van rögzített óra. Nyisd meg azt, és módosítsd.') : S.t('Ilyen név már van.');
    if (c === '23503' || /foreign key/i.test(m)) return ctx === 'tantargy' ? S.t('Ennek a tantárgynak már vannak órái vagy jegyei, ezért nem törölhető.') : S.t('Az adat időközben megváltozott. Töltsd újra az oldalt.');
    if (c === '23514' || /check constraint/i.test(m)) return S.t('Valamelyik mező értéke nem megengedett (pl. túl hosszú szöveg).');
    if (c === '42501' || /nincs_jog|row-level security|permission denied/i.test(m)) return S.t('Ehhez nincs jogosultságod.');
    if (/tul_sok_uzenet/.test(m)) return S.t('Túl sok üzenet rövid idő alatt (óránként legfeljebb 30, körüzenetből naponta 20). Várj egy kicsit, és próbáld újra.');
    if (/tul_hosszu/.test(m)) return S.t('Túl hosszú szöveg (üzenet: legfeljebb 2000, tárgy: 120, indoklás: 500 karakter).');
    if (/ures_uzenet/.test(m)) return S.t('Írd be a tárgyat és az üzenetet.');
    if (/lejart_szerkesztes/.test(m)) return S.t('Az üzenetet csak az elküldés utáni 10 percben lehet módosítani.');
    if (/lejart_visszavonas/.test(m)) return S.t('Az üzenetet csak az elküldés utáni 24 órában lehet visszavonni.');
    if (/nem_valaszolhato/.test(m)) return S.t('Erre a körüzenetre nem lehet válaszolni. Ha kérdésed van, írj új üzenetet a tanárnak.');
    if (/nincs_csoport/.test(m)) return S.t('Ennek a tantárgynak nincs csoportja (az egész osztály jár rá) – küldj körüzenetet az osztálynak.');
    if (/evfolyam_szabaly/.test(m) && /skala/.test(String((e && e.details) || ''))) return S.t('1–2. évfolyamon félévkor és év végén a kiv / jó / mgf / gyt / nfm minősítés csak akkor adható, ha a tantárgynál ez a skála van beállítva (Tantárgyak fül). Válaszd ott, vagy használd a KT / JT / MT / FSZ minősítést.');
    if (/evfolyam_szabaly/.test(m)) return S.t('Ez az értékelés ezen az évfolyamon nem adható (Nkt. 54. §): 1. évfolyamon nincs osztályzat (évközben szöveges értékelés vagy 🔴 / ⚫ pont, félévkor és év végén szöveges minősítés); 2. évfolyamon félévkor csak szöveges minősítés; piros / fekete pont csak 1. évfolyamon adható.');
    if (/nincs_tanar/.test(m)) return S.t('Ez a tanár nem tanít ebben az osztályban. Válassz másik címzettet.');
    if (/mar_elbiralt/.test(m)) return S.t('Ezt az igazolást már elbírálták (vagy visszavonták). Töltsd újra az oldalt.');
    if (/indoklas_kell/.test(m)) return S.t('Írj rövid indoklást is.');
    if (/hibas_ora/.test(m)) return S.t('A kiválasztott órák közül valamelyiken nem hiányzott a gyermek (vagy időközben módosult). Töltsd újra az oldalt.');
    if (/hibas_idoszak/.test(m)) return S.t('Hibás időszak: legfeljebb 32 nap lehet, és legfeljebb 30 nappal előre.');
    if (/tul_sok_igazolas/.test(m)) return S.t('Túl sok igazolás rövid idő alatt (naponta legfeljebb 10). Várj az elbírálásra.');
    if (/tul_sok_esemeny/.test(m)) return S.t('Túl sok esemény (óránként legfeljebb 60 új, osztályonként legfeljebb 1500). Várj egy kicsit, vagy törölj régieket.');
    if (/visszavonva/.test(m)) return S.t('Ezt az üzenetet már visszavontad.');
    if (c === 'PGRST202' || c === '42P01' || c === '42883' || c === '42703' || /could not find the (function|table)|does not exist|schema cache/i.test(m)) return /naplo_(teacher|admin|my_teacher)/.test(m) ? S.t('A tanári jogosultság adatbázisa még nincs beállítva a szerveren (supabase/naplo-7.sql) – szólj a napló üzemeltetőjének.') : /naplo_notify/.test(m) ? S.t('Az e-mail-értesítések adatbázisa még nincs beállítva a szerveren (supabase/naplo-5.sql) – szólj a napló üzemeltetőjének.') : /naplo_(event|stats)/.test(m) ? S.t('A naptár és a kimutatások adatbázisa még nincs beállítva a szerveren (supabase/naplo-4.sql).') : /naplo_(thread|message|excuse|unread|class_contacts)|excuse_days/.test(m) ? S.t('Az üzenetek és a szülői igazolások adatbázisa még nincs beállítva a szerveren (supabase/naplo-3.sql).') : /naplo_grade/.test(m) ? S.t('A jegyek adatbázisa még nincs beállítva a szerveren (supabase/naplo-2.sql).') : S.t('A napló adatbázisa még nincs beállítva a szerveren (supabase/naplo.sql).');
    return S.t('Hiba történt: ') + m;
  }
  function q(p) { return p.then(function (r) { if (r && r.error) throw r.error; return r ? r.data : null; }); }
  function csvDownload(name, rows) {
    var txt = '\ufeff' + rows.map(function (r) {
      return r.map(function (v) { v = v == null ? '' : String(v); return /[";\n\r]/.test(v) || /^[=+\-@]/.test(v) ? '"' + v.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"' : v; }).join(';');
    }).join('\r\n');
    fileDownload(name, txt, 'text/csv;charset=utf-8');
  }
  function fileDownload(name, txt, type) {
    var blob = new Blob([txt], { type: type }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
  }
  function fileSafe(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'naplo'; }

  /* ================= kapcsolat ================= */
  function loadLib(cb) {
    if (sb) { sb = jWrap(sb); cb(null); return; }
    if (!online()) { cb('offline'); return; }
    libWait.push(cb);
    if (libState === 1) return;
    libState = 1;
    function done(err) { libState = err ? 0 : 2; var w = libWait; libWait = []; w.forEach(function (f) { f(err); }); }
    function make() {
      try {
        /* 🕘 a burkoló minden napló-írást feljegyez a „Műveleteim” listába (23. kör) */
        sb = jWrap(window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: AUTH_KEY } }));
        sb.auth.onAuthStateChange(function (ev, ses) {
          var id = ses && ses.user ? ses.user.id : null;
          if (ev === 'SIGNED_OUT' || (me && me.id !== id)) { me = ses ? ses.user : null; prof = null; }
        });
        done(null);
      } catch (e) { done('offline'); }
    }
    if (window.supabase && window.supabase.createClient) { make(); return; }
    var s = document.createElement('script');
    s.src = LIB; s.async = true;
    s.onload = function () { if (window.supabase && window.supabase.createClient) make(); else done('offline'); };
    s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); done('offline'); };
    document.head.appendChild(s);
  }
  /* első indulás: a megerősítő / visszaállító link ?code= paraméterét a kliens magától beváltja (PKCE);
   * utána eltüntetjük a címsorból, és ha nem sikerült, érthető üzenetet adunk */
  function start() {
    if (started) return started;
    var sp = location.search || '', hadCode = /[?&]code=/.test(sp), errD = (sp.match(/[?&]error_description=([^&]*)/) || [])[1];
    started = sb.auth.getSession().then(function (r) {
      var ses = r && r.data && r.data.session;
      me = ses ? ses.user : null;
      if (hadCode || errD) {
        try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* régi böngésző */ }
        if (errD) flash = S.t('A link lejárt vagy már felhasználták. Kérj újat (pl. „Elfelejtettem a jelszavam”), vagy lépj be.');
        else if (!ses) flash = S.t('Ezt a linket abban a böngészőben kell megnyitni, ahol a regisztrációt vagy a jelszókérést indítottad. Ha a regisztrációt erősítetted meg, az valószínűleg megtörtént – próbálj belépni.');
        else flash = S.t('✔ Sikeres megerősítés – be vagy lépve.');
      }
    }, function () { me = null; });
    return started;
  }
  function loadProfile() {
    if (!me) return Promise.resolve(null);
    if (prof && prof.user_id === me.id) return Promise.resolve(prof);
    return q(sb.from('naplo_profiles').select('user_id,display_name').eq('user_id', me.id).maybeSingle()).then(function (p) {
      if (p) { prof = p; return p; }
      var nm = clean(me.user_metadata && me.user_metadata.display_name, 80);
      if (nm.length < 2) return null;
      return q(sb.from('naplo_profiles').insert({ user_id: me.id, display_name: nm }).select().maybeSingle()).then(function (x) { prof = x || { user_id: me.id, display_name: nm }; return prof; });
    });
  }

  /* ================= belépés, regisztráció ================= */
  var authBack = [];
  function pageAuth(main, params) {
    if (S.clearSectionNav) S.clearSectionNav();
    var mode = params && params.mod === 'reg' ? 'reg' : 'login';
    main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' +
      (authBack[0] === 'uzenet' ? '<p class="card pad nl-warn">' + S.t('💬 Üzenetet belépett fiókkal küldhetsz (hogy válaszolni tudjunk). Lépj be, vagy regisztrálj – utána visszaviszünk az üzenetíráshoz.') + '</p>' : '') +
      '<p class="lead">' + S.t('Modern, gyors napló tanároknak: órák rögzítése egy kattintásos jelenléttel, feljegyzések (felszerelés, házi feladat, dicséret …) megjegyzéssel, diákonkénti idővonal és összesítő, havi mulasztási kimutatás, jegyek súlyozott átlaggal. A szülők és a diákok meghívókóddal csak a saját adataikat látják.') + '</p>' + notice() +
      '<p><a class="btn sm" href="#/naplosugo">' + S.t('📘 Súgó: hogyan működik?') + '</a></p>' +
      (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') + unsubNote(params) +
      '<div class="nl-auth card pad">' +
      '<div class="nl-seg" role="tablist"><button type="button" role="tab" class="btn' + (mode === 'login' ? ' on' : '') + '" data-m="login" aria-selected="' + (mode === 'login') + '">' + S.t('🔑 Belépés') + '</button>' +
      '<button type="button" role="tab" class="btn' + (mode === 'reg' ? ' on' : '') + '" data-m="reg" aria-selected="' + (mode === 'reg') + '">' + S.t('✨ Regisztráció') + '</button>' +
      '<button type="button" role="tab" class="btn' + (mode === 'forgot' ? ' on' : '') + '" data-m="forgot">' + S.t('❓ Elfelejtett jelszó') + '</button></div>' +
      '<form id="nl-af" novalidate></form>' + msgBox('nl-am') + '</div>' +
      '<details class="card pad nl-how"><summary>' + S.t('ℹ️ Kinek való, hogyan működik?') + '</summary><ul>' +
      '<li>' + S.t('👩‍🏫 Tanár: regisztrál, osztályt hoz létre, felveszi a diákokat (valódi névvel), tantárgyakat ad hozzá, és rögzíti az órákat. Az osztályfőnök meghívókóddal szaktanárt is hívhat – ő csak a saját tantárgyait írja.') + '</li>' +
      '<li>' + S.t('👪 Szülő: a tanártól kapott meghívókóddal kapcsolódik a gyerekéhez (több gyerek is lehet), és csak az ő mulasztásait, feljegyzéseit és jegyeit látja.') + '</li>' +
      '<li>' + S.t('🎒 Diák: ha a tanár ad neki kódot, a saját adatait láthatja. A diáknak nem kötelező fiók.') + '</li>' +
      '<li>' + S.t('🔒 Ki mit láthat, azt az adatbázis ellenőrzi. Részletek: Adatvédelem → Tanári napló.') + ' <a href="#/adatvedelem">' + S.t('🔒 Adatvédelem') + '</a></li></ul></details>';
    flash = '';
    var form = main.querySelector('#nl-af');
    function draw(m) {
      mode = m;
      [].forEach.call(main.querySelectorAll('.nl-seg .btn'), function (b) { var on = b.getAttribute('data-m') === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
      setMsg(main, 'nl-am', '');
      var em = '<label class="nl-f"><span>' + S.t('E-mail-cím') + '</span><input type="email" id="nl-em" autocomplete="email" inputmode="email" required maxlength="120"></label>';
      if (m === 'login') form.innerHTML = em + '<label class="nl-f"><span>' + S.t('Jelszó') + '</span><input type="password" id="nl-pw" autocomplete="current-password" required maxlength="72"></label>' +
        '<p><button class="btn primary nl-big" type="submit">' + S.t('🔑 Belépés') + '</button></p>';
      else if (m === 'reg') form.innerHTML = '<label class="nl-f"><span>' + S.t('A neved (ezt látják a tanártársak és a szülők)') + '</span><input id="nl-nm" autocomplete="name" required maxlength="80" placeholder="' + esc(S.t('pl. Kovács Anna')) + '"></label>' + em +
        '<label class="nl-f"><span>' + S.t('Jelszó (legalább 8 karakter, betű és szám)') + '</span><input type="password" id="nl-pw" autocomplete="new-password" required maxlength="72"></label>' +
        '<label class="nl-f"><span>' + S.t('Jelszó még egyszer') + '</span><input type="password" id="nl-pw2" autocomplete="new-password" required maxlength="72"></label>' +
        '<label class="nl-chk"><input type="checkbox" id="nl-ok"> <span>' + S.t('Elolvastam az adatvédelmi tájékoztatót, és tudomásul veszem, hogy ez nem hivatalos napló.') + ' <a href="#/adatvedelem" target="_blank" rel="noopener">' + S.t('🔒 Adatvédelem') + '</a></span></label>' +
        '<p><button class="btn primary nl-big" type="submit">' + S.t('✨ Fiók létrehozása') + '</button></p>';
      else form.innerHTML = '<p class="muted">' + S.t('Megadod az e-mail-címed, és küldünk egy linket, amellyel új jelszót állíthatsz be. A linket ugyanebben a böngészőben nyisd meg.') + '</p>' + em +
        '<p><button class="btn primary nl-big" type="submit">' + S.t('✉️ Link küldése') + '</button></p>';
      var f = form.querySelector('input'); if (f && main.querySelector('.nl-seg .btn.on') === document.activeElement) f.focus();
    }
    [].forEach.call(main.querySelectorAll('.nl-seg .btn'), function (b) { b.addEventListener('click', function () { draw(b.getAttribute('data-m')); }); });
    draw(mode);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('button[type=submit]'), email = String((form.querySelector('#nl-em') || {}).value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg(main, 'nl-am', S.t('Adj meg egy érvényes e-mail-címet.')); return; }
      if (mode === 'forgot') {
        busy(btn, true);
        sb.auth.resetPasswordForEmail(email, { redirectTo: baseUrl() + '#/naplo/jelszo' }).then(function (r) {
          busy(btn, false);
          if (r && r.error) { setMsg(main, 'nl-am', errText(r.error)); return; }
          setMsg(main, 'nl-am', S.t('Ha van fiók ezzel a címmel, elküldtük a linket. Nézd meg a beérkezett leveleket (és a levélszemetet is).'), true);
        }, function (e) { busy(btn, false); setMsg(main, 'nl-am', errText(e)); });
        return;
      }
      var pw = form.querySelector('#nl-pw').value;
      if (mode === 'login') {
        if (!pw) { setMsg(main, 'nl-am', S.t('Add meg a jelszavad.')); return; }
        busy(btn, true);
        sb.auth.signInWithPassword({ email: email, password: pw }).then(function (r) {
          busy(btn, false);
          if (r && r.error) { setMsg(main, 'nl-am', errText(r.error)); return; }
          me = r.data.user; prof = null; route(main, authBack || [], params || {});
        }, function (e) { busy(btn, false); setMsg(main, 'nl-am', errText(e)); });
        return;
      }
      var nm = clean(form.querySelector('#nl-nm').value, 80);
      if (nm.length < 2) { setMsg(main, 'nl-am', S.t('Add meg a neved (legalább 2 betű).')); return; }
      if (pw.length < 8 || !/[A-Za-zÁÉÍÓÖŐÚÜŰáéíóöőúüű]/.test(pw) || !/[0-9]/.test(pw)) { setMsg(main, 'nl-am', S.t('A jelszó legalább 8 karakter legyen, és legyen benne betű és szám is.')); return; }
      if (pw !== form.querySelector('#nl-pw2').value) { setMsg(main, 'nl-am', S.t('A két jelszó nem egyezik.')); return; }
      if (!form.querySelector('#nl-ok').checked) { setMsg(main, 'nl-am', S.t('Kérjük, jelöld be, hogy elolvastad az adatvédelmi tájékoztatót.')); return; }
      busy(btn, true);
      sb.auth.signUp({ email: email, password: pw, options: { emailRedirectTo: baseUrl() + '#/naplo', data: { display_name: nm } } }).then(function (r) {
        busy(btn, false);
        if (r && r.error) { setMsg(main, 'nl-am', errText(r.error)); return; }
        if (r.data && r.data.session) { me = r.data.user; prof = null; route(main, [], params || {}); return; }
        form.innerHTML = '';
        setMsg(main, 'nl-am', S.t('✉️ Majdnem kész! Elküldtük a megerősítő levelet a(z) {e} címre. Kattints a benne lévő linkre ugyanebben a böngészőben, majd lépj be. (Ha nem jön meg pár percen belül, nézd meg a levélszemetet; ha már van fiókod ezzel a címmel, egyszerűen lépj be.)', { e: email }), true);
      }, function (e) { busy(btn, false); setMsg(main, 'nl-am', errText(e)); });
    });
  }

  function pageName(main) {
    if (S.clearSectionNav) S.clearSectionNav();
    main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' + notice() +
      '<form class="card pad nl-auth" id="nl-nf"><h2>' + S.t('👋 Hogyan szólíthatunk?') + '</h2><p class="muted">' + S.t('A neved a tanártársak és a kapcsolódó szülők látják (pl. ki rögzítette az órát).') + '</p>' +
      '<label class="nl-f"><span>' + S.t('A neved') + '</span><input id="nl-nm" autocomplete="name" maxlength="80" required></label>' +
      '<p><button class="btn primary nl-big" type="submit">' + S.t('✔ Mentés') + '</button></p>' + msgBox('nl-nm-m') + '</form>';
    main.querySelector('#nl-nf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nm = clean(main.querySelector('#nl-nm').value, 80), btn = main.querySelector('#nl-nf button');
      if (nm.length < 2) { setMsg(main, 'nl-nm-m', S.t('Add meg a neved (legalább 2 betű).')); return; }
      busy(btn, true);
      q(sb.from('naplo_profiles').insert({ user_id: me.id, display_name: nm }).select().maybeSingle()).then(function (p) {
        prof = p || { user_id: me.id, display_name: nm }; route(main, [], S.params || {});
      }, function (e) { busy(btn, false); setMsg(main, 'nl-nm-m', errText(e)); });
    });
  }

  function pagePassword(main) {
    var has = !!me;
    if (has) homeNav('fiok'); else if (S.clearSectionNav) S.clearSectionNav();
    main.innerHTML = crumbs([[S.t('Új jelszó')]]) + '<h1>' + S.t('🔐 Új jelszó') + '</h1>' +
      (has ? '<form class="card pad nl-auth" id="nl-pf"><p class="muted">' + S.t('Fiók: {e}', { e: me.email || '' }) + '</p>' +
        '<label class="nl-f"><span>' + S.t('Új jelszó (legalább 8 karakter, betű és szám)') + '</span><input type="password" id="nl-p1" autocomplete="new-password" maxlength="72"></label>' +
        '<label class="nl-f"><span>' + S.t('Új jelszó még egyszer') + '</span><input type="password" id="nl-p2" autocomplete="new-password" maxlength="72"></label>' +
        '<p><button class="btn primary nl-big" type="submit">' + S.t('✔ Jelszó mentése') + '</button></p>' + msgBox('nl-pm') + '</form>'
        : '<div class="card pad nl-warn"><p>' + esc(flash || S.t('A jelszó-visszaállító link nem érvényes ebben a böngészőben, vagy lejárt.')) + '</p><p><a class="btn primary" href="#/naplo?mod=login">' + S.t('🔑 Belépés / új link kérése') + '</a></p></div>');
    flash = '';
    if (!has) return;
    main.querySelector('#nl-pf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var a = main.querySelector('#nl-p1').value, b = main.querySelector('#nl-p2').value, btn = main.querySelector('#nl-pf button');
      if (a.length < 8 || !/[0-9]/.test(a) || !/[^0-9]/.test(a)) { setMsg(main, 'nl-pm', S.t('A jelszó legalább 8 karakter legyen, és legyen benne betű és szám is.')); return; }
      if (a !== b) { setMsg(main, 'nl-pm', S.t('A két jelszó nem egyezik.')); return; }
      busy(btn, true);
      sb.auth.updateUser({ password: a }).then(function (r) {
        busy(btn, false);
        if (r && r.error) { setMsg(main, 'nl-pm', /reauth|recent/i.test(r.error.message || '') ? S.t('Biztonsági okból jelszót csak friss belépés után lehet cserélni: jelentkezz ki, lépj be újra, és próbáld meg ismét (vagy kérj jelszó-visszaállító levelet).') : errText(r.error)); return; }
        flash = S.t('✔ Az új jelszavad elmentve.');
        location.hash = '#/naplo';
      }, function (e) { busy(btn, false); setMsg(main, 'nl-pm', errText(e)); });
    });
  }

  /* ================= kezdőlap: osztályaim, gyermekeim, kód ================= */
  /* az új osztály tantárgya alapból: a legutóbb használt, különben a sablonom „Amit tanítok” mezője, a tanári kérelem tantárgya */
  function newSubDef(ts) {
    var l = clean(S.store.get('naplo.lastsub', ''), 60);
    if (l) return l;
    return clean(String(tplMe().newc.subs || (ts && ts.request && ts.request.subjects) || '').split(/[,;]+/)[0], 60);
  }
  function pageHome(main, params, my) {
    var myT = {};
    (my.teach || []).forEach(function (t) { myT[t.class_id] = t.role; });
    var cls = (my.classes || []).slice().sort(function (a, b) { return huSort(a.name, b.name); });
    var tcls = cls.filter(function (c) { return myT[c.id]; }), cmap = {};
    cls.forEach(function (c) { cmap[c.id] = c; });
    var smap = {}; (my.students || []).forEach(function (s) { smap[s.id] = s; });
    /* a meghívó linkjéből (#/naplo?kod=…) jövő kód a regisztráció / e-mail-megerősítés után is megmarad */
    var code = clean((params && params.kod) || S.store.get('naplo.kod', ''), 20).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    /* jelvények: olvasatlan üzenet, elbírálandó igazolás (tanárként) */
    var unr = {}, pend = {}, unrN = 0, pendN = 0, parentOnly = !tcls.length && (my.links || []).length > 0;
    /* 🍎 tanári jogosultság (naplo-7.sql): osztályt létrehozni és szaktanári kódot beváltani csak jóváhagyott tanár tud */
    var ts = my.ts, canTeach = !ts || !!ts.teacher, showCls = !parentOnly && (canTeach || tcls.length > 0);
    /* ▶️ élő óra: indítóablak (osztály + tantárgy) és a futó órák */
    var lvl = liveList(tcls, my.subjects || []), smapL = {}; (my.subjects || []).forEach(function (s) { smapL[s.id] = s; });
    function lvNames(cid, sid) { return { c: (cmap[cid] || {}).name || '?', s: (smapL[sid] || {}).name || '?' }; }
    (my.unread || []).forEach(function (x) { if (myT[x.class_id]) { unr[x.class_id] = (unr[x.class_id] || 0) + x.unread; unrN += x.unread; } });
    (my.pending || []).forEach(function (x) { if (myT[x.class_id] === 'of') { pend[x.class_id] = (pend[x.class_id] || 0) + 1; pendN++; } });
    main.innerHTML = crumbs() + '<div class="nl-top"><h1>' + S.t('📒 Tanári napló') + '</h1><div class="nl-me"><span>👤 <b>' + esc(prof.display_name) + '</b> <small class="muted">' + esc(me.email || '') + '</small></span>' +
      (tcls.length ? '<button type="button" class="btn primary" data-bkopen="1" title="' + esc(S.t('Minden adatod egy Excel-fájlban')) + '">' + S.t('💾 Biztonsági mentés') + '</button>' : '') +
      '<button type="button" class="btn" id="nl-out">' + S.t('🚪 Kijelentkezés') + '</button></div></div>' + notice() + '<div id="nl-local"></div>' +
      (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') + (tcls.length ? histSlot('') : '') + unsubNote(params) + ntfOffer(my) +
      (unrN || pendN ? '<div class="card pad nl-todo" role="status"><b>' + S.t('🔔 Teendők:') + '</b> ' +
        tcls.filter(function (c) { return unr[c.id] || pend[c.id]; }).map(function (c) {
          return '<span class="nl-todoi"><b>' + esc(c.name) + ':</b> ' + (unr[c.id] ? '<a href="#/naplo/o/' + c.id + '/uzenetek">' + S.t('✉️ {n} olvasatlan üzenet', { n: unr[c.id] }) + '</a>' : '') + (unr[c.id] && pend[c.id] ? ' · ' : '') +
            (pend[c.id] ? '<a href="#/naplo/o/' + c.id + '/igazolasok">' + S.t('📨 {n} elbírálandó igazolás', { n: pend[c.id] }) + '</a>' : '') + '</span>';
        }).join('') + '</div>' : '') + adminLink(ts) +
      ((my.links || []).length ? '<section class="nl-fam" id="nl-fam" aria-live="polite">' + loading() + '</section>' : '') +
      (showCls ? runningCard(my.running, lvNames) + (lvl.length ? '<div class="nl-lvhome">' + startFormHtml(lvl, '') + '</div>' : '') : '') +
      '<div class="nl-home">' +
      (showCls ? '<section class="card pad" id="nl-clsbox"><h2>' + S.t('👩‍🏫 Osztályaim') + '</h2>' : '') + (!showCls ? '' : tcls.length ? '<ul class="nl-list">' + tcls.map(function (c) {
        var cs = (my.subjects || []).filter(function (x) { return x.class_id === c.id; });
        return '<li><a class="nl-cls" href="#/naplo/o/' + c.id + '"><b>' + esc(c.name) + (cs.length ? ' · ' + esc(subNames(cs)) : '') + '</b> <small class="muted">' + esc([c.school_year, c.school].filter(Boolean).join(' · ')) + '</small></a> ' +
          '<span class="badge ' + (myT[c.id] === 'of' ? 'l1' : '') + '">' + (myT[c.id] === 'of' ? S.t('osztályfőnök') : S.t('szaktanár')) + '</span>' + (c.archived ? ' <span class="badge">' + S.t('archivált') + '</span>' : '') +
          (unr[c.id] ? ' <a class="nl-unb" href="#/naplo/o/' + c.id + '/uzenetek" title="' + esc(S.t('{n} olvasatlan üzenet', { n: unr[c.id] })) + '">✉️ ' + unr[c.id] + '</a>' : '') +
          (pend[c.id] ? ' <a class="nl-unb nl-unb2" href="#/naplo/o/' + c.id + '/igazolasok" title="' + esc(S.t('{n} elbírálandó igazolás', { n: pend[c.id] })) + '">📨 ' + pend[c.id] + '</a>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs osztályod. Hozz létre egyet lent, vagy ha szaktanárként hívtak meg, írd be a kapott kódot.') + '</p>') +
      (showCls ? '<p class="nl-tpllink"><a class="btn" href="#/naplo/sablonok">' + S.t('🎨 Sablonjaim – saját jegyszínek, feliratok, beállítások') + '</a></p>' : '') + (showCls ? (canTeach ? '' : '<p class="muted">' + S.t('ℹ️ A tanári jogosultságodat visszavonták: ezeket az osztályokat továbbra is eléred, de újat nem hozhatsz létre, és új szaktanári meghívót nem fogadhatsz el.') + '</p>') + '</section>' : '') +
      '<section class="card pad" id="nl-rfbox"><h2>' + S.t('🔑 Meghívókód beváltása') + '</h2><p class="muted">' + S.t('Szülő, diák vagy szaktanár vagy? Írd be a tanártól kapott 12 jegyű kódot.') + '</p>' +
      '<form id="nl-rf" class="nl-inline"><input id="nl-code" class="nl-codein" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="ABCD-EFGH-JKLM" value="' + esc(code) + '" aria-label="' + esc(S.t('Meghívókód')) + '">' +
      '<button class="btn primary" type="submit">' + S.t('✔ Beváltás') + '</button></form>' + msgBox('nl-rm') + '</section>' +
      (!canTeach ? teacherReqCard(ts, parentOnly || (my.links || []).length > 0) :
      (parentOnly ? '<details class="card pad" id="nl-cfbox"><summary><b>' + S.t('👩‍🏫 Tanár vagy? Új osztály létrehozása') + '</b></summary>' : '<section class="card pad" id="nl-cfbox"><h2>' + S.t('➕ Új osztály (osztályfőnökként)') + '</h2>') +
      '<form id="nl-cf"><label class="nl-f"><span>' + S.t('Az osztály neve') + '</span><input id="nl-cn" maxlength="60" placeholder="' + esc(S.t('pl. 9.B')) + '"></label>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('Tanév') + '</span><input id="nl-cy" maxlength="9" value="' + esc(schoolYear()) + '" placeholder="2026/2027"></label>' +
      '<label class="nl-f"><span>' + S.t('Iskola (nem kötelező)') + '</span><input id="nl-cs" maxlength="120"></label></div>' +
      '<label class="nl-f"><span>' + S.t('📚 Mit tanítasz ebben az osztályban?') + '</span><input id="nl-csub" maxlength="60" placeholder="' + esc(S.t('pl. Angol')) + '" value="' + esc(newSubDef(ts)) + '"></label>' +
      '<p class="muted nl-hint">' + S.t('Egy osztály = egy tantárgy: a jegyeket, órákat ehhez írod. Ha ugyanennek az osztálynak mást is tanítasz, arra hozz létre még egy osztályt (pl. 1.A · Angol, 1.A · Ének).') + '</p>' +
      '<p><button class="btn primary" type="submit">' + S.t('➕ Létrehozás') + '</button></p></form>' + msgBox('nl-cm') + (parentOnly ? '</details>' : '</section>')) +
      '<details class="card pad" id="nl-acc"' + (params && (params.ertesites || params.leiratkozas) ? ' open' : '') + '><summary>' + S.t('👤 Fiókom') + '</summary>' +
      '<form id="nl-pnf" class="nl-inline"><input id="nl-pn" maxlength="80" value="' + esc(prof.display_name) + '" aria-label="' + esc(S.t('A neved')) + '"><button class="btn" type="submit">' + S.t('✔ Név mentése') + '</button></form>' + msgBox('nl-pnm') +
      '<p class="muted nl-csinfo">' + S.t('🔔 Értesítések a fejlécben: a csengő az elmúlt 30 nap újdonságait mutatja (üzenet, igazolás, esemény, jegy …), a számjelvény az olvasatlanokat. Hogy mit olvastál el, azt a fiókodhoz mentjük, így kilépés után és másik eszközön is megmarad.') + '</p>' +
      '<section class="nl-ntf" id="nl-ntf" aria-labelledby="nl-ntf-h"></section>' + (tcls.length ? bkBox() : '') +
      '<p class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#/naplo/jelszo">' + S.t('🔑 Jelszó módosítása') + '</a><a class="btn" href="#/naplosugo">' + S.t('📘 Súgó') + '</a></p>' +
      '<p class="muted">' + S.t('Fióktörlés: írj nekünk (Kapcsolat oldal); a saját osztályaidat te magad is törölheted a Beállításokban.') + '</p></details>' +
      '</div>';
    flash = '';
    homeNav(params && params.indit && showCls && lvl.length ? 'indit' : 'osztalyok', { home: true, cls: showCls, tpl: showCls, start: showCls && lvl.length > 0, todo: unrN + pendN, fam: (my.links || []).length > 0,
      newCls: canTeach, req: !canTeach, admin: !!(ts && ts.admin), adminN: ts && ts.admin ? +ts.pending || 0 : 0 });
    /* a sávról vagy a fejlécből érkezve: odaugrunk a kért részhez (▶️ Óra indítása, 🔑 Kód …) */
    var jump = params && params.indit ? '.nl-lvhome' : params && /^nl-[a-z]+$/.test(params.ugras || '') ? (params.ugras === 'nl-todo' ? '.nl-todo' : '#' + params.ugras) : '';
    if (jump && S.scrollToPart) setTimeout(function () { if (main.querySelector(jump)) S.scrollToPart(jump); }, 60);
    if ((my.links || []).length) family(main.querySelector('#nl-fam'), my, cmap, smap);
    if (showCls && lvl.length) bindStartForm(main, lvl, '', lvNames);
    notifyBox(main, my);
    bindNtfOffer(main, my);
    /* 💾 biztonsági mentés, ⚠️ helyben tárolt tételek, emlékeztető (naponta legfeljebb egyszer, élő óra közben soha) */
    bindBk(main);
    var cname = {}; tcls.forEach(function (c) { cname[c.id] = c.name; });
    var lb = main.querySelector('#nl-local'); if (lb) { lb.__cname = cname; localBar(lb, cname); }
    if (tcls.length) setTimeout(function () { soft(bkCheck(main, my, tcls.map(function (c) { return c.id; }))); }, 400);
    main.querySelector('#nl-out').addEventListener('click', function () {
      sb.auth.signOut().then(function () { me = null; prof = null; route(main, [], {}); }, function () { me = null; prof = null; route(main, [], {}); });
    });
    var ci = main.querySelector('#nl-code');
    ci.addEventListener('input', function () { var p = ci.selectionStart === ci.value.length; ci.value = ci.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); if (p) ci.selectionStart = ci.selectionEnd = ci.value.length; });
    main.querySelector('#nl-rf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var c = ci.value.replace(/[^A-Z0-9]/g, ''), btn = main.querySelector('#nl-rf button');
      if (c.length !== 12) { setMsg(main, 'nl-rm', S.t('A kód 12 betű és szám (a kötőjelek nem számítanak).')); return; }
      busy(btn, true);
      q(sb.rpc('naplo_invite_redeem', { p_code: c })).then(function (rows) {
        busy(btn, false);
        var r = (rows || [])[0] || { status: 'ervenytelen' };
        if (r.status === 'ervenytelen') { setMsg(main, 'nl-rm', S.t('Ez a kód nem érvényes: elírás, lejárt, visszavonták vagy már felhasználták. Kérj újat a tanártól.')); return; }
        if (r.status === 'foglalt') { setMsg(main, 'nl-rm', S.t('Ehhez a diákhoz már tartozik diákfiók. Ha ez hiba, szólj az osztályfőnöknek.')); return; }
        if (r.status === 'nem_tanar') { setMsg(main, 'nl-rm', S.t('Ez szaktanári meghívókód: az elfogadásához jóváhagyott tanári jogosultság kell. Kérd lent, a „🍎 Tanári jogosultság kérése” résznél – a jóváhagyás után írd be újra a kódot.')); openReq(main); return; }
        S.store.set('naplo.kod', '');
        flash = r.status === 'mar_kapcsolva' ? S.t('Ehhez már kapcsolódsz.') :
          r.kind === 'tanar' ? S.t('✔ Csatlakoztál szaktanárként: {c}. A Tantárgyak fülön látod, melyik tantárgy a tiéd (ha az osztályfőnök előre kijelölte, már hozzád került) – ha hiányzik, ott veheted fel.', { c: r.class_name || '' }) :
          S.t('✔ Kapcsolódtál: {s} ({c}).', { s: r.student_name || '', c: r.class_name || '' });
        location.hash = r.kind === 'tanar' ? '#/naplo/o/' + r.class_id + (r.status === 'ok' ? '/tantargyak' : '') : '#/naplo/d/' + r.student_id;
      }, function (e) { busy(btn, false); setMsg(main, 'nl-rm', errText(e)); if (/nem_tanar/.test(String(e && e.message))) openReq(main); });
    });
    bindTeacherReq(main);
    if (main.querySelector('#nl-cf')) main.querySelector('#nl-cf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-cn').value, 60), y = main.querySelector('#nl-cy').value.trim(), s = clean(main.querySelector('#nl-cs').value, 120), btn = main.querySelector('#nl-cf button');
      if (!n) { setMsg(main, 'nl-cm', S.t('Add meg az osztály nevét.')); return; }
      if (y && !/^\d{4}\/\d{4}$/.test(y)) { setMsg(main, 'nl-cm', S.t('A tanév formája: 2026/2027.')); return; }
      busy(btn, true);
      var sub1 = clean(main.querySelector('#nl-csub').value, 60);
      if (!sub1) { busy(btn, false); setMsg(main, 'nl-cm', S.t('Írd be, mit tanítasz ebben az osztályban (pl. Angol).')); return; }
      if (/[,;]/.test(sub1)) { busy(btn, false); setMsg(main, 'nl-cm', S.t('Egy tantárgyat adj meg (pl. Angol). Ha ennek az osztálynak több tantárgyat is tanítasz, mindegyikhez hozz létre külön osztályt (pl. 1.A · Angol, 1.A · Ének).')); return; }
      altNamesFix([sub1]).then(function (subs) {
      if (!subs) { busy(btn, false); return; }
      q(sb.rpc('naplo_class_create', { p_name: n, p_year: y || null, p_school: s || null })).then(function (id) {
        var go = function (extra) { flash = S.t('✔ Kész! Most vedd fel a diákokat (egy sorba egy név).') + (extra || ''); location.hash = '#/naplo/o/' + id + '/diakok'; };
        if (!subs.length) { go(); return; }
        S.store.set('naplo.lastsub', subs[0]);
        q(sb.from('naplo_subjects').insert(subs.map(function (x) { return { class_id: id, name: x, teacher_id: me.id }; })).select('id,class_id')).then(function (ns) { return subScaleDef(ns, n); }).then(function () { go(' ' + S.t('Tantárgy: {n}.', { n: subs.join(', ') })); }, function () { go(' ' + S.t('A tantárgyat nem sikerült felvenni – a 📚 Tantárgyak fülön pótold.')); });
      }, function (e) { busy(btn, false); setMsg(main, 'nl-cm', errText(e)); });
      });
    });
    main.querySelector('#nl-pnf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-pn').value, 80);
      if (n.length < 2) { setMsg(main, 'nl-pnm', S.t('Add meg a neved (legalább 2 betű).')); return; }
      q(sb.from('naplo_profiles').update({ display_name: n }).eq('user_id', me.id)).then(function () {
        prof.display_name = n; setMsg(main, 'nl-pnm', S.t('✔ Mentve.'), true);
        var b = main.querySelector('.nl-me b'); if (b) b.textContent = n;
      }, function (e) { setMsg(main, 'nl-pnm', errText(e)); });
    });
  }
  /* ================= 🍎 tanári jogosultság kérése és 🛡 főadmin (supabase/naplo-7.sql) =================
   * Osztályt létrehozni és szaktanári meghívót elfogadni csak jóváhagyott tanár tud (a szerver ellenőrzi). Aki még nem
   * az, a kezdőlapon kérheti (név, iskola településsel, tantárgyak, megjegyzés); a főadmin (mitudi.hibak@gmail.com,
   * megerősített címmel) a #/naplo/admin oldalon bírálja el. A szülői és a diák rész jóváhagyás nélkül működik. */
  function cleanBody(v, n) { return String(v || '').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, n); }
  var TR_ST = { pending: S.t('⏳ Elbírálásra vár'), approved: S.t('✅ Jóváhagyva'), rejected: S.t('❌ Nem hagytuk jóvá'), revoked: S.t('🚫 Visszavonva') };
  function adminLink(ts) {
    if (!ts || !ts.admin) return '';
    var n = +ts.pending || 0;
    return '<div class="card pad nl-admlink"><b>' + S.t('🛡 Főadmin') + '</b><a class="btn' + (n ? ' primary' : '') + '" href="#/naplo/admin">' + S.t('🍎 Tanári kérelmek') +
      (n ? ' <span class="nl-unb" title="' + esc(S.t('{n} elbírálandó kérelem', { n: n })) + '">' + n + '</span>' : '') + '</a>' +
      (n ? '<span class="muted">' + S.t('{n} elbírálandó kérelem', { n: n }) + '</span>' : '<span class="muted">' + S.t('nincs új kérelem') + '</span>') + '</div>';
  }
  function teacherReqCard(ts, collapsed) {
    var r = (ts && ts.request) || null, st = r ? r.status : '';
    var v = r || { full_name: prof ? prof.display_name : '', school: '', subjects: '', note: '' };
    var status = !r ? '' : '<div class="nl-trst' + (st === 'pending' ? '' : ' bad') + '" role="status"><b>' + TR_ST[st] + '</b>' +
      (st === 'pending' ? ' · ' + S.t('beküldve: {d}', { d: huTime(r.updated_at) }) + '<br><span class="muted">' + S.t('A döntésről e-mailt kapsz. Addig is használhatod a napló szülői és diák részét.') + '</span>' :
        (r.decided_at ? ' · ' + huTime(r.decided_at) : '') + (r.reason ? '<br>' + S.t('Indoklás:') + ' ' + nlBody(r.reason) : '') +
        '<br><span class="muted">' + (st === 'revoked' ? S.t('A meglévő osztályaidat továbbra is eléred. Ha szerinted tévedés, módosítsd és küldd be újra a kérelmet.') : S.t('Ha szerinted tévedés történt, módosítsd az adatokat, és küldd be újra.')) + '</span>') + '</div>';
    var open = !collapsed || !!r;
    return (open ? '<section class="card pad nl-treq" id="nl-treq"><h2>' + S.t('🍎 Tanári jogosultság kérése') + '</h2>' : '<details class="card pad nl-treq" id="nl-treq"><summary><b>' + S.t('🍎 Tanár vagy? Tanári jogosultság kérése') + '</b></summary>') + status +
      '<p class="muted">' + S.t('Osztályt létrehozni és szaktanári meghívót elfogadni jóváhagyott tanári jogosultsággal lehet. A kérelmet a MiTudi főadminja bírálja el, a döntésről e-mailt kapsz. Szülőként vagy diákként nem kell kérned semmit: a kapott meghívókódot fent beválthatod.') + '</p>' +
      (st === 'pending' ? '<details><summary>' + S.t('✏️ Kérelem módosítása') + '</summary>' : '') +
      '<form id="nl-trf" novalidate><label class="nl-f"><span>' + S.t('Teljes név') + '</span><input id="nl-trn" maxlength="80" autocomplete="name" value="' + esc(v.full_name || '') + '"></label>' +
      '<label class="nl-f"><span>' + S.t('Iskola neve, településsel') + '</span><input id="nl-trs" maxlength="160" placeholder="' + esc(S.t('pl. Petőfi Sándor Gimnázium, Pécs')) + '" value="' + esc(v.school || '') + '"></label>' +
      '<label class="nl-f"><span>' + S.t('Tantárgy(ak)') + '</span><input id="nl-trt" maxlength="200" placeholder="' + esc(S.t('pl. matematika, fizika')) + '" value="' + esc(v.subjects || '') + '"></label>' +
      '<label class="nl-f"><span>' + S.t('Megjegyzés (nem kötelező)') + '</span><textarea id="nl-tro" rows="2" maxlength="500" placeholder="' + esc(S.t('pl. osztályfőnök vagyok a 9.B-ben; az iskola honlapján szerepel a nevem')) + '">' + esc(v.note || '') + '</textarea></label>' +
      '<p class="muted"><small>' + S.t('🔒 A kérelmet csak a MiTudi főadminja látja. Amíg a fiókod megvan, megőrizzük (a fiók törlésével törlődik).') + ' <a href="#/adatvedelem">' + S.t('Adatvédelem') + '</a></small></p>' +
      '<p><button class="btn primary" type="submit">' + (st === 'pending' ? S.t('💾 Módosítás mentése') : r ? S.t('📨 Újra beküldöm') : S.t('📨 Kérelem beküldése')) + '</button></p></form>' + msgBox('nl-trm') +
      (st === 'pending' ? '</details>' : '') + (open ? '</section>' : '</details>');
  }
  function openReq(main) {
    var d = main.querySelector('#nl-treq'); if (!d) return;
    if (d.tagName === 'DETAILS') d.open = true;
    if (d.scrollIntoView) d.scrollIntoView({ block: 'nearest' });
  }
  function bindTeacherReq(main) {
    var f = main.querySelector('#nl-trf'); if (!f) return;
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(f.querySelector('#nl-trn').value, 80), sc = clean(f.querySelector('#nl-trs').value, 160), t = clean(f.querySelector('#nl-trt').value, 200),
        o = cleanBody(f.querySelector('#nl-tro').value, 500), btn = f.querySelector('button[type="submit"]');
      if (n.length < 2) { setMsg(main, 'nl-trm', S.t('Add meg a teljes neved.')); f.querySelector('#nl-trn').focus(); return; }
      if (sc.length < 3 || sc.indexOf(',') < 0 && sc.split(' ').length < 2) { setMsg(main, 'nl-trm', S.t('Add meg az iskola nevét a településsel együtt (pl. Petőfi Sándor Gimnázium, Pécs).')); f.querySelector('#nl-trs').focus(); return; }
      if (t.length < 2) { setMsg(main, 'nl-trm', S.t('Add meg, milyen tantárgyakat tanítasz.')); f.querySelector('#nl-trt').focus(); return; }
      busy(btn, true);
      q(sb.rpc('naplo_teacher_request', { p_full_name: n, p_school: sc, p_subjects: t, p_note: o || null })).then(function () {
        flash = S.t('✔ A kérelmedet elküldtük. A döntésről e-mailt kapsz.');
        route(main, [], {});
      }, function (e) { busy(btn, false); setMsg(main, 'nl-trm', errText(e)); });
    });
  }
  function admLi(r, kind) {
    var dl = '<dl><dt>' + S.t('E-mail') + '</dt><dd>' + esc(r.email || '–') + '</dd><dt>' + S.t('Iskola') + '</dt><dd>' + esc(r.school || '–') + '</dd>' +
      '<dt>' + S.t('Tantárgyak') + '</dt><dd>' + esc(r.subjects || '–') + '</dd>' + (r.note ? '<dt>' + S.t('Megjegyzés') + '</dt><dd>' + esc(r.note) + '</dd>' : '') +
      (r.classes ? '<dt>' + S.t('Napló-osztályai') + '</dt><dd>' + r.classes + '</dd>' : '') +
      (r.reason ? '<dt>' + S.t('Indoklás') + '</dt><dd>' + esc(r.reason) + '</dd>' : '') + '</dl>';
    var head = '<div class="nl-admhead"><b>' + esc(r.full_name) + '</b><span class="badge' + (r.status === 'approved' ? ' l1' : '') + '">' + TR_ST[r.status] + '</span>' +
      (r.grandfathered ? '<span class="badge" title="' + esc(S.t('A tanári jog bevezetésekor már tanár volt, ezért automatikusan jóváhagytuk.')) + '">' + S.t('korábbi tanár') + '</span>' : '') +
      '<small class="muted">' + (kind === 'p' ? S.t('beküldve: {d}', { d: huTime(r.updated_at) }) : r.decided_at ? huTime(r.decided_at) : '') + '</small></div>';
    var act = kind === 'p' ? '<label class="nl-f"><span>' + S.t('Indoklás (nem kötelező – a kérelmező e-mailben megkapja)') + '</span><textarea rows="2" maxlength="500" data-reason="' + esc(r.id) + '"></textarea></label>' +
        '<div class="nl-admact"><button type="button" class="btn primary" data-act="ok" data-id="' + esc(r.id) + '">' + S.t('✔ Jóváhagyás') + '</button><button type="button" class="btn" data-act="no" data-id="' + esc(r.id) + '">' + S.t('✖ Elutasítás') + '</button></div>'
      : kind === 'a' ? '<div class="nl-admact"><button type="button" class="btn" data-act="revoke" data-user="' + esc(r.user_id) + '" data-name="' + esc(r.full_name) + '">' + S.t('🚫 Visszavonás') + '</button></div>'
        : '<div class="nl-admact"><button type="button" class="btn" data-act="ok" data-id="' + esc(r.id) + '">' + S.t('✔ Mégis jóváhagyom') + '</button></div>';
    return '<li>' + head + dl + act + '</li>';
  }
  /* ================= 💬 Írj nekünk (supabase/visszajelzes.sql): levélszerű üzenet a főadminnak ================= */
  var FB_T = [['otlet', S.t('💡 Ötlet')], ['hiba', S.t('🐞 Hibajelzés')], ['kerdes', S.t('❓ Kérdés')], ['dicseret', S.t('👍 Dicséret')], ['tanari', S.t('🍎 Tanári kérés')], ['egyeb', S.t('✉️ Egyéb')]];
  function fbTopic(k) { var r = FB_T.filter(function (x) { return x[0] === k; })[0]; return r ? r[1] : FB_T[5][1]; }
  var FB_ST = { uj: S.t('🆕 Új'), olvasott: S.t('👀 Olvasva'), kesz: S.t('✅ Elintézve') };
  function fbErr(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (/PGRST202|Could not find the function|404/.test(m) || (e && e.code === 'PGRST202')) return S.t('Az üzenetküldés még nincs bekapcsolva a szerveren. Kérjük, próbáld újra később.');
    if (/nincs_megerositett_cim/.test(m)) return S.t('Üzenetet csak megerősített e-mail-címmel, regisztrált fiókkal küldhetsz.');
    if (/tul_gyors/.test(m)) return S.t('Az előző üzeneted épp most ment el – várj 2 percet a következővel.');
    if (/napi_limit/.test(m)) return S.t('Ma már elküldted a napi 5 üzenetet. Holnap újra írhatsz.');
    if (/rossz_targy/.test(m)) return S.t('Adj meg egy rövid tárgyat (legfeljebb 120 karakter).');
    if (/rossz_szoveg/.test(m)) return S.t('Az üzenet legalább 10, legfeljebb 8000 karakter legyen.');
    return errText(e);
  }
  function pageUzenet(main, params) {
    homeNav('uzenet');
    var t0 = tok, from = clean(params.honnan || '', 200).replace(/[^\w#\/?=&%.\-áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/g, '');
    var dr = S.store.get('uzenet.vazlat', null) || {}, topic = FB_T.some(function (x) { return x[0] === (params.tema || dr.t); }) ? (params.tema || dr.t) : 'otlet';
    function mine() {
      var box = main.querySelector('#fb-mine'); if (!box) return;
      q(sb.rpc('mitudi_feedback_mine')).then(function (rows) {
        if (t0 !== tok || !box.isConnected) return;
        rows = rows || [];
        box.innerHTML = rows.length ? '<h2>' + S.t('📬 Korábbi üzeneteid') + '</h2><ul class="fb-mine">' + rows.map(function (r) {
          return '<li><span class="badge">' + esc(FB_ST[r.status] || r.status) + '</span> <b>' + esc(r.subject) + '</b> <small class="muted">' + esc(fbTopic(r.topic)) + ' · ' + esc(new Date(r.created_at).toLocaleString(S.lang === 'en' ? 'en-GB' : 'hu-HU')) + '</small></li>';
        }).join('') + '</ul>' : '';
      }, function () { /* a lista nem kötelező */ });
    }
    function paint() {
      main.innerHTML = crumbs([[S.t('💬 Írj nekünk')]]) + '<h1>' + S.t('💬 Írj nekünk') + '</h1>' +
        '<p class="lead">' + S.t('Ötleted van, hibát találtál, kérdeznél, vagy csak elmondanád a véleményed? Írj nyugodtan hosszan – akár egy egész levelet. Minden üzenetet elolvasunk, és ha kell, e-mailben válaszolunk a fiókod címére.') + '</p>' +
        '<form class="card pad fb-form" id="fb-form" novalidate>' +
        '<fieldset class="fb-topics"><legend>' + S.t('Miről írsz?') + '</legend>' + FB_T.map(function (x) {
          return '<label class="chip' + (x[0] === topic ? ' on' : '') + '"><input type="radio" name="fb-t" value="' + x[0] + '"' + (x[0] === topic ? ' checked' : '') + '> ' + esc(x[1]) + '</label>';
        }).join('') + '</fieldset>' +
        '<label class="fb-l">' + S.t('Tárgy') + '<input id="fb-s" maxlength="120" required value="' + esc(dr.s || '') + '" placeholder="' + esc(S.t('pl. Ötlet a szókártyákhoz')) + '"></label>' +
        '<label class="fb-l">' + S.t('Üzenet') + '<textarea id="fb-b" rows="14" maxlength="8000" required placeholder="' + esc(S.t('Kedves MiTudi! …')) + '">' + esc(dr.b || '') + '</textarea></label>' +
        '<p class="fb-cnt muted" id="fb-cnt" aria-live="off"></p>' +
        (from ? '<p class="muted fb-from">' + S.t('Ehhez az oldalhoz kapcsolódik: {p}', { p: esc(from) }) + '</p>' : '') +
        msgBox('fb-m') +
        '<p class="fb-btns"><button class="btn primary" type="submit" id="fb-go">' + S.t('📨 Elküldöm') + '</button> <small class="muted">' + S.t('A piszkozatot közben megjegyezzük ezen az eszközön.') + '</small></p>' +
        '</form><div id="fb-mine"></div>' +
        '<p class="muted">' + S.t('Az üzenetedet a fiókod nevével és e-mail-címével kapjuk meg, hogy válaszolni tudjunk. Máshová nem kerül.') + '</p>';
      var b = main.querySelector('#fb-b'), sj = main.querySelector('#fb-s'), cnt = main.querySelector('#fb-cnt');
      function save() {
        var t = (main.querySelector('input[name="fb-t"]:checked') || {}).value || 'otlet';
        S.store.set('uzenet.vazlat', { t: t, s: sj.value, b: b.value });
        cnt.textContent = S.t('{n} / 8000 karakter', { n: b.value.length });
      }
      save();
      main.querySelector('#fb-form').addEventListener('input', save);
      main.querySelector('.fb-topics').addEventListener('change', function (e) {
        main.querySelectorAll('.fb-topics .chip').forEach(function (l) { l.classList.toggle('on', l.contains(e.target) && e.target.checked); }); save();
      });
      main.querySelector('#fb-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var t = (main.querySelector('input[name="fb-t"]:checked') || {}).value || 'otlet', subj = clean(sj.value, 120), body = cleanBody(b.value, 8000);
        if (!subj) { setMsg(main, 'fb-m', S.t('Adj meg egy rövid tárgyat.')); sj.focus(); return; }
        if (body.length < 10) { setMsg(main, 'fb-m', S.t('Az üzenet legalább 10 karakter legyen.')); b.focus(); return; }
        var go = main.querySelector('#fb-go'); busy(go, true); setMsg(main, 'fb-m', '');
        q(sb.rpc('mitudi_feedback_send', { p_topic: t, p_subject: subj, p_body: body, p_page: from || null })).then(function () {
          if (t0 !== tok) return;
          S.store.set('uzenet.vazlat', null);
          main.querySelector('#fb-form').outerHTML = '<div class="card pad fb-ok" role="status"><h2>' + S.t('✅ Köszönjük, megkaptuk!') + '</h2><p>' + S.t('Az üzeneted („{s}”) elment. Ha válasz kell rá, e-mailben írunk a fiókod címére.', { s: esc(subj) }) + '</p>' +
            '<p><button type="button" class="btn" id="fb-new">' + S.t('✍️ Új üzenet') + '</button> <a class="btn" href="#/">' + S.t('🏠 Kezdőlap') + '</a></p></div>';
          main.querySelector('#fb-new').addEventListener('click', function () { dr = {}; paint(); });
          mine();
        }, function (er) { busy(go, false); setMsg(main, 'fb-m', fbErr(er)); });
      });
      mine();
    }
    paint();
  }
  /* főadmin: a beérkezett üzenetek */
  function pageAdminMsgs(main, params) {
    homeNav('admin', { admin: true });
    var t0 = tok, st = params.s === 'uj' || params.s === 'kesz' || params.s === 'olvasott' ? params.s : '';
    main.innerHTML = crumbs([[S.t('🛡 Főadmin'), '#/naplo/admin'], [S.t('💬 Üzenetek')]]) + '<h1>' + S.t('💬 Felhasználói üzenetek') + '</h1>' + loading();
    q(sb.rpc('mitudi_feedback_admin_list', { p_status: st || null })).then(function (rows) {
      if (t0 !== tok) return;
      rows = rows || [];
      function chip(v, l) { return '<a class="chip' + (st === v ? ' on' : '') + '" href="#/naplo/admin?f=uzenet' + (v ? '&s=' + v : '') + '">' + l + '</a>'; }
      main.innerHTML = crumbs([[S.t('🛡 Főadmin'), '#/naplo/admin'], [S.t('💬 Üzenetek')]]) + '<h1>' + S.t('💬 Felhasználói üzenetek') + '</h1>' +
        '<nav class="nl-tabs">' + chip('', S.t('Mind')) + chip('uj', FB_ST.uj) + chip('olvasott', FB_ST.olvasott) + chip('kesz', FB_ST.kesz) + ' <a class="chip" href="#/naplo/admin">' + S.t('🍎 Tanári kérelmek') + '</a></nav>' + msgBox('fb-am') +
        (rows.length ? '<ul class="fb-adm">' + rows.map(function (r) {
          return '<li class="card pad' + (r.status === 'uj' ? ' fb-new' : '') + '"><div class="fb-head"><span class="badge">' + esc(FB_ST[r.status] || r.status) + '</span> <b>' + esc(r.subject) + '</b> <small class="muted">' + esc(fbTopic(r.topic)) + ' · ' + esc(new Date(r.created_at).toLocaleString('hu-HU')) + '</small></div>' +
            '<p class="muted">' + esc(r.name ? r.name + ' – ' : '') + (r.email ? '<a href="mailto:' + esc(r.email) + '?subject=' + encodeURIComponent('Re: ' + r.subject) + '">' + esc(r.email) + '</a>' : '–') + (r.page ? ' · ' + esc(r.page) : '') + '</p>' +
            '<div class="fb-body">' + esc(r.body).replace(/\n/g, '<br>') + '</div>' +
            '<p class="fb-acts">' + (r.status !== 'olvasott' ? '<button type="button" class="btn sm" data-fb="olvasott" data-id="' + r.id + '">' + S.t('👀 Olvasva') + '</button> ' : '') +
            (r.status !== 'kesz' ? '<button type="button" class="btn sm" data-fb="kesz" data-id="' + r.id + '">' + S.t('✅ Elintézve') + '</button> ' : '') +
            (r.status !== 'uj' ? '<button type="button" class="btn sm" data-fb="uj" data-id="' + r.id + '">' + S.t('🆕 Újnak jelölöm') + '</button> ' : '') +
            '<button type="button" class="btn sm" data-fb="del" data-id="' + r.id + '">' + S.t('🗑 Törlés') + '</button></p></li>';
        }).join('') + '</ul>' : '<p class="card pad muted">' + S.t('Nincs ilyen üzenet.') + '</p>') +
        '<p><a class="btn" href="#/naplo/admin">' + S.t('← Vissza') + '</a></p>';
      main.addEventListener('click', function on(ev) {
        var b = ev.target.closest && ev.target.closest('button[data-fb]'); if (!b || t0 !== tok) return;
        var v = b.getAttribute('data-fb'), id = b.getAttribute('data-id');
        (v === 'del' ? ask(S.t('Végleg törlöd ezt az üzenetet?'), { danger: true, ok: S.t('🗑 Igen, törlöm') }) : Promise.resolve(true)).then(function (ok) {
          if (!ok) return;
          busy(b, true);
          q(v === 'del' ? sb.rpc('mitudi_feedback_admin_delete', { p_id: id }) : sb.rpc('mitudi_feedback_admin_set', { p_id: id, p_status: v })).then(function () {
            main.removeEventListener('click', on); pageAdminMsgs(main, params);
          }, function (e) { busy(b, false); setMsg(main, 'fb-am', fbErr(e)); });
        });
      });
    }, function (e) {
      if (t0 !== tok) return;
      main.innerHTML = crumbs([[S.t('🛡 Főadmin'), '#/naplo/admin'], [S.t('💬 Üzenetek')]]) + '<h1>' + S.t('💬 Felhasználói üzenetek') + '</h1><div class="card pad nl-warn"><p>' + esc(/nincs_jog|42501/.test(String(e && (e.message || e.code))) ? errText(e, 'admin') : fbErr(e)) + '</p></div>';
    });
  }
  function pageAdmin(main, params) {
    if (params.f === 'uzenet') { pageAdminMsgs(main, params); return; }
    homeNav('admin', { admin: true });
    var t0 = tok;
    main.innerHTML = crumbs([[S.t('🛡 Főadmin')]]) + '<h1>' + S.t('🛡 Főadmin – tanári kérelmek') + '</h1>' + loading();
    q(sb.rpc('naplo_admin_requests')).then(function (rows) {
      if (t0 !== tok) return;
      rows = rows || [];
      var f = params.f === 'tanarok' || params.f === 'egyeb' ? params.f : 'fuggo', qs = clean(params.q || '', 60).toLowerCase();
      var P = rows.filter(function (r) { return r.status === 'pending'; }), A = rows.filter(function (r) { return r.status === 'approved'; }),
        O = rows.filter(function (r) { return r.status === 'rejected' || r.status === 'revoked'; });
      var list = f === 'tanarok' ? A : f === 'egyeb' ? O : P;
      if (qs) list = list.filter(function (r) { return [r.full_name, r.email, r.school, r.subjects].join(' ').toLowerCase().indexOf(qs) >= 0; });
      if (f === 'tanarok') list.sort(function (a, b) { return huSort(a.full_name, b.full_name); });
      function tab(id, label, n) { return '<a class="chip' + (f === id ? ' on' : '') + '" href="#/naplo/admin?f=' + id + '"' + (f === id ? ' aria-current="page"' : '') + '>' + label + ' <span class="nl-unb' + (id === 'fuggo' && n ? '' : ' nl-unb0') + '">' + n + '</span></a>'; }
      main.innerHTML = crumbs([[S.t('🛡 Főadmin')]]) + '<h1>' + S.t('🛡 Főadmin – tanári kérelmek') + '</h1>' +
        '<p class="muted">' + S.t('A jóváhagyott tanár osztályt hozhat létre és szaktanári meghívót fogadhat el. A visszavont tanár a meglévő osztályait továbbra is eléri, de újat nem hozhat létre. A döntésről a kérelmező e-mailt kap.') + '</p>' +
        '<nav class="nl-tabs" aria-label="' + esc(S.t('Kérelmek')) + '">' + tab('fuggo', S.t('⏳ Függő'), P.length) + tab('tanarok', S.t('✅ Jóváhagyott tanárok'), A.length) + '<a class="chip" href="#/naplo/admin?f=uzenet">' + S.t('💬 Üzenetek') + '</a>' + tab('egyeb', S.t('Elutasított / visszavont'), O.length) + '</nav>' +
        (f !== 'fuggo' ? '<form class="nl-inline" id="nl-admq" role="search"><input id="nl-admqi" maxlength="60" value="' + esc(params.q || '') + '" placeholder="' + esc(S.t('Keresés: név, e-mail, iskola')) + '" aria-label="' + esc(S.t('Keresés')) + '"><button class="btn" type="submit">' + S.t('🔍 Keresés') + '</button></form>' : '') +
        msgBox('nl-admm') +
        (list.length ? '<ul class="nl-adm">' + list.map(function (r) { return admLi(r, f === 'fuggo' ? 'p' : f === 'tanarok' ? 'a' : 'o'); }).join('') + '</ul>'
          : '<p class="card pad muted">' + (f === 'fuggo' ? S.t('Nincs elbírálandó kérelem. 🎉') : S.t('Nincs ilyen tétel.')) + '</p>') +
        '<p><a class="btn" href="#/naplo">' + S.t('← Vissza a naplóba') + '</a></p>';
      var sf = main.querySelector('#nl-admq');
      if (sf) sf.addEventListener('submit', function (ev) { ev.preventDefault(); var v = clean(main.querySelector('#nl-admqi').value, 60); location.hash = '#/naplo/admin?f=' + f + (v ? '&q=' + encodeURIComponent(v) : ''); });
      main.querySelector('.nl-adm') && main.querySelector('.nl-adm').addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button[data-act]'); if (!b) return;
        var act = b.getAttribute('data-act'), pp;
        if (act === 'revoke') {
          pp = askText(S.t('{n} tanári jogának visszavonása. Indoklás (nem kötelező – a tanár e-mailben megkapja):', { n: b.getAttribute('data-name') }), '', { title: S.t('🚫 Tanári jog visszavonása'), label: S.t('Indoklás (nem kötelező)'), max: 500, ok: S.t('🚫 Visszavonás') }).then(function (why) {
            /* (a lekérdezés „thenable”: dobozban adjuk tovább, különben a Promise-lánc idő előtt lefuttatná) */
            return why === null ? null : { r: sb.rpc('naplo_admin_revoke', { p_user: b.getAttribute('data-user'), p_reason: cleanBody(why, 500) || null }) };
          });
        } else {
          var ta = main.querySelector('textarea[data-reason="' + b.getAttribute('data-id') + '"]'), rs = ta ? cleanBody(ta.value, 500) : '';
          pp = (act === 'no' ? ask(S.t('Elutasítod a kérelmet?'), { ok: S.t('✖ Igen, elutasítom') }) : Promise.resolve(true)).then(function (ok) {
            return ok ? { r: sb.rpc('naplo_admin_decide', { p_id: b.getAttribute('data-id'), p_approve: act === 'ok', p_reason: rs || null }) } : null;
          });
        }
        pp.then(function (p) {
          if (!p) return;
          busy(b, true);
          q(p.r).then(function () {
            if (S.toast) S.toast(act === 'ok' ? S.t('✔ Jóváhagyva – a kérelmező e-mailt kap.') : act === 'no' ? S.t('Elutasítva – a kérelmező e-mailt kap.') : S.t('Visszavonva – a tanár e-mailt kap.'));
            pageAdmin(main, params);
          }, function (e) { busy(b, false); setMsg(main, 'nl-admm', errText(e, 'admin')); });
        });
      });
    }, function (e) {
      if (t0 !== tok) return;
      main.innerHTML = crumbs([[S.t('🛡 Főadmin')]]) + '<h1>' + S.t('🛡 Főadmin') + '</h1><div class="card pad nl-warn"><p>' + esc(errText(e, 'admin')) + '</p><p><a class="btn" href="#/naplo">' + S.t('← Vissza a naplóba') + '</a></p></div>';
    });
  }
  /* ================= e-mail-értesítés (supabase/naplo-5.sql + supabase/functions/naplo-ertesito) =================
   * Alapból KI (adatvédelem). A beállítást a felhasználó maga írja (RLS: csak a sajátját); a leveleket a szerver
   * (Edge Function) küldi negyedóránként / naponta, CSAK darabszámokkal. A levél leiratkozó linkje a
   * #/naplo?leiratkozas=ok|hiba címre irányít vissza. */
  var NTF_SEL = 'freq,daily_hour,c_uzenet,c_igazolas,c_esemeny,c_jegy,c_feljegyzes,c_hianyzas,last_sent_at';
  var NTF_DEF = { freq: 'ki', daily_hour: 16, c_uzenet: true, c_igazolas: true, c_esemeny: true, c_jegy: false, c_feljegyzes: false, c_hianyzas: false };
  var NTF_KEYS = ['freq', 'daily_hour', 'c_uzenet', 'c_igazolas', 'c_esemeny', 'c_jegy', 'c_feljegyzes', 'c_hianyzas'];
  function ntfRoles(my) {
    var links = my.links || [], teach = my.teach || [];
    return { teacher: teach.length > 0, of: teach.some(function (t) { return t.role === 'of'; }),
      parent: links.some(function (k) { return k.kind === 'szulo'; }), student: links.some(function (k) { return k.kind === 'diak'; }) };
  }
  /* [mező, cím, magyarázat, érzékeny-e] – csak a szerepeihez illő kategóriák látszanak */
  function ntfCats(r) {
    var c = [['c_uzenet', S.t('✉️ Új üzenetek'), r.teacher && r.parent ? S.t('szülőtől, kollégától, illetve a gyermeked tanáraitól') : r.teacher ? S.t('szülőtől, kollégától') : r.parent ? S.t('a tanároktól, körüzenetek is') : S.t('a neked is szóló üzenetek'), false]];
    if (r.parent || r.of) c.push(['c_igazolas', S.t('📨 Igazolások'), r.parent && r.of ? S.t('elbírálták a tiédet; osztályfőnökként: új beküldött igazolás') : r.parent ? S.t('elfogadták vagy elutasították') : S.t('új beküldött igazolás (osztályfőnökként)'), false]);
    if (r.parent || r.student) c.push(['c_esemeny', S.t('🗓 Új naptáresemények'), S.t('dolgozat, kirándulás, szülői értekezlet … a következő 2 hétből'), false]);
    if (r.parent) c.push(['c_jegy', S.t('🔢 Új jegyek'), S.t('csak a darabszám, a jegy nem'), true],
      ['c_feljegyzes', S.t('📝 Új feljegyzések'), S.t('csak a darabszám, a szöveg nem'), true],
      ['c_hianyzas', S.t('🕐 Hiányzás, késés rögzítése'), S.t('csak a darabszám'), true]);
    return c;
  }
  function ntfMerge(p) { var o = {}; NTF_KEYS.forEach(function (k) { o[k] = p && p[k] != null ? p[k] : NTF_DEF[k]; }); o.last_sent_at = p && p.last_sent_at || null; return o; }
  /* mentés: van sor → módosítás; nincs → létrehozás (ha közben máshol létrejött: módosítás) */
  function ntfSave(n, row) {
    function upd() { return q(sb.from('naplo_notify_prefs').update(row).eq('user_id', me.id).select(NTF_SEL)).then(function (x) { return (x && x.length ? x[0] : x) || row; }); }
    if (n.p) return upd();
    var ins = { user_id: me.id }; NTF_KEYS.forEach(function (k) { ins[k] = row[k]; });
    return q(sb.from('naplo_notify_prefs').insert(ins).select(NTF_SEL).maybeSingle()).then(function (x) { return x || row; }, function (e) {
      if (String(e && e.code) === '23505') return upd();
      throw e;
    });
  }
  function unsubNote(params) {
    var v = params && params.leiratkozas;
    if (v === 'ok') return '<p class="nl-flash card pad" role="status">' + S.t('✔ Leiratkoztál az e-mail-értesítésekről. Bármikor visszakapcsolhatod: 👤 Fiókom → 🔔 E-mail-értesítések.') + '</p>';
    if (v) return '<p class="card pad nl-warn" role="status">' + S.t('⚠️ Ez a leiratkozó link nem érvényes (vagy a fiók már nem létezik). Lépj be, és a 👤 Fiókom → 🔔 E-mail-értesítések részben kapcsold ki az értesítést.') + '</p>';
    return '';
  }
  function ntfOfferKey() { return 'naplo.ntfAjanlo.' + me.id; }
  /* egyszeri, bezárható ajánló a kezdőlapon (szülőnek / tanárnak), amíg még soha nem állította be */
  function ntfOffer(my) {
    var r = ntfRoles(my), n = my.notify;
    if (!(r.parent || r.teacher) || !n || !n.ok || n.p || S.store.get(ntfOfferKey(), 0)) return '';
    var what = r.parent ? S.t('Ha a tanár üzenetet küld, elbírálja az igazolást, vagy új esemény kerül a naptárba,') : r.of ? S.t('Ha szülő vagy kolléga ír neked, vagy új igazolás érkezik,') : S.t('Ha szülő vagy kolléga ír neked,');
    return '<section class="card pad nl-ntfo" id="nl-ntfo" aria-labelledby="nl-ntfo-h"><button type="button" class="nl-ntfx" data-a="x" aria-label="' + esc(S.t('Bezárás')) + '" title="' + esc(S.t('Bezárás')) + '">✕</button>' +
      '<h2 id="nl-ntfo-h">' + S.t('🔔 Kérsz e-mail-értesítést?') + '</h2>' +
      '<p>' + what + ' ' + S.t('rövid összefoglaló levelet küldünk – negyedóránként legfeljebb egyet.') + '</p>' +
      '<p class="muted">' + S.t('🔒 A levélben csak darabszám van (pl. „9.B: 2 új üzenet”) – üzenetszöveg, jegy, név nem. Bármikor kikapcsolhatod, a levél alján egy kattintással is.') + '</p>' +
      '<p class="nl-ntfb"><button type="button" class="btn primary" data-a="on">' + S.t('✔ Igen, kérem') + '</button><button type="button" class="btn" data-a="set">' + S.t('⚙️ Beállítom') + '</button><button type="button" class="btn" data-a="x">' + S.t('Most nem') + '</button></p>' + msgBox('nl-ntfo-m') + '</section>';
  }
  function bindNtfOffer(main, my) {
    var box = main.querySelector('#nl-ntfo'); if (!box) return;
    function close() { S.store.set(ntfOfferKey(), 1); if (box.parentNode) box.parentNode.removeChild(box); }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-a]'); if (!b || b.disabled) return;
      var a = b.getAttribute('data-a');
      if (a === 'x') { close(); return; }
      if (a === 'set') {
        close();
        var d = main.querySelector('#nl-acc'), f = main.querySelector('#nl-ntf');
        if (d) d.open = true;
        if (f && f.scrollIntoView) f.scrollIntoView({ block: 'start' });
        return;
      }
      var row = ntfMerge(null); row.freq = '15perc';
      busy(b, true);
      ntfSave(my.notify, row).then(function (x) {
        my.notify.p = ntfMerge(x); S.store.set(ntfOfferKey(), 1);
        box.innerHTML = '<p class="nl-msg ok" role="status">' + esc(S.t('✔ Bekapcsolva! Az újdonságokról összefoglaló levelet kapsz ide: {e}. Módosítás: 👤 Fiókom → 🔔 E-mail-értesítések.', { e: me.email || '' })) + '</p>';
        notifyBox(main, my);
      }, function (e) { busy(b, false); setMsg(box, 'nl-ntfo-m', errText(e)); });
    });
  }
  /* „🔔 E-mail-értesítések” blokk a Fiókom részben */
  function notifyBox(main, my) {
    var box = main.querySelector('#nl-ntf'); if (!box) return;
    var n = my.notify || { ok: false }, head = '<h3 id="nl-ntf-h">' + S.t('🔔 E-mail-értesítések') + '</h3>';
    if (!n.ok) { box.innerHTML = head + '<p class="nl-msg bad">' + esc(errText(n.e)) + '</p>'; return; }
    var p = ntfMerge(n.p), r = ntfRoles(my), cats = ntfCats(r), hours = [];
    for (var h = 6; h <= 21; h++) hours.push(h);
    var FREQ = [['ki', S.t('🔕 Kikapcsolva'), S.t('nem küldünk levelet')], ['15perc', S.t('⚡ Hamar'), S.t('negyedóránként legfeljebb egy összefoglaló')], ['napi', S.t('📅 Naponta egyszer'), S.t('egy összefoglaló a választott időpontban')]];
    box.innerHTML = head +
      '<p class="muted">' + esc(S.t('Összefoglaló levél az újdonságokról ide: {e}. Csak darabszámok (pl. „9.B: 2 új üzenet, 1 elfogadott igazolás”) – tartalom, jegy, név nem kerül a levélbe.', { e: me.email || '' })) + '</p>' +
      '<form id="nl-ntff" class="nl-ntff">' +
      '<fieldset class="nl-ntfq"><legend>' + S.t('Mikor kapjak levelet?') + '</legend>' + FREQ.map(function (f) {
        return '<label class="nl-ntfr"><input type="radio" name="nl-ntfq" value="' + f[0] + '"' + (p.freq === f[0] ? ' checked' : '') + '><span><b>' + f[1] + '</b> <small class="muted">' + f[2] + '</small></span></label>';
      }).join('') +
      '<label class="nl-f nl-sm nl-ntfh"' + (p.freq === 'napi' ? '' : ' hidden') + '><span>' + S.t('A napi levél ideje') + '</span><select id="nl-ntfhr">' + hours.map(function (x) { return '<option value="' + x + '"' + (x === +p.daily_hour ? ' selected' : '') + '>' + pad(x) + ':00</option>'; }).join('') + '</select></label></fieldset>' +
      '<fieldset class="nl-ntfc"' + (p.freq === 'ki' ? ' disabled' : '') + '><legend>' + S.t('Miről?') + '</legend>' + cats.map(function (c) {
        return '<label class="nl-ntfk"><input type="checkbox" data-k="' + c[0] + '"' + (p[c[0]] ? ' checked' : '') + '><span><b>' + c[1] + '</b> <small class="muted">' + c[2] + '</small>' + (c[3] ? ' <span class="badge">' + S.t('érzékeny') + '</span>' : '') + '</span></label>';
      }).join('') + (r.parent ? '<p class="muted small">' + S.t('Az „érzékeny” pontok alapból ki vannak kapcsolva: ha más is olvashatja a postafiókodat, inkább hagyd így.') + '</p>' : '') + '</fieldset>' +
      '<p><button class="btn primary" type="submit">' + S.t('✔ Mentés') + '</button></p></form>' + msgBox('nl-ntfm') +
      (p.last_sent_at ? '<p class="muted small">' + esc(S.t('Utolsó értesítő: {t}', { t: huTime(p.last_sent_at) })) + '</p>' : '') +
      '<p class="muted small">' + S.t('A leveleket a MiTudi Gmail-fiókja küldi (adatfeldolgozó: Google). Leiratkozás: a levél alján egy kattintással, vagy itt a „Kikapcsolva” választásával.') + ' <a href="#/adatvedelem">' + S.t('🔒 Adatvédelem') + '</a></p>';
    var form = box.querySelector('#nl-ntff');
    form.addEventListener('change', function () {
      var f = (form.querySelector('input[name=nl-ntfq]:checked') || {}).value || 'ki';
      form.querySelector('.nl-ntfh').hidden = f !== 'napi';
      form.querySelector('.nl-ntfc').disabled = f === 'ki';
      setMsg(box, 'nl-ntfm', '');
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var row = ntfMerge(p), btn = form.querySelector('button[type=submit]');
      row.freq = (form.querySelector('input[name=nl-ntfq]:checked') || {}).value || 'ki';
      row.daily_hour = +form.querySelector('#nl-ntfhr').value || 16;
      [].forEach.call(form.querySelectorAll('input[data-k]'), function (i) { row[i.getAttribute('data-k')] = i.checked; });
      delete row.last_sent_at;
      if (row.freq !== 'ki' && !cats.some(function (c) { return row[c[0]]; })) { setMsg(box, 'nl-ntfm', S.t('Jelölj be legalább egy témát, vagy válaszd a „Kikapcsolva” lehetőséget.')); return; }
      busy(btn, true);
      ntfSave(n, row).then(function (x) {
        busy(btn, false);
        n.p = ntfMerge(x); n.p.last_sent_at = p.last_sent_at; p = ntfMerge(n.p);
        S.store.set(ntfOfferKey(), 1);
        var o = main.querySelector('#nl-ntfo'); if (o && o.parentNode) o.parentNode.removeChild(o);
        setMsg(box, 'nl-ntfm', row.freq === 'ki' ? S.t('✔ Mentve – az e-mail-értesítés ki van kapcsolva.') :
          row.freq === 'napi' ? S.t('✔ Mentve – naponta egyszer, {h}:00 után kapsz összefoglalót (ha volt újdonság).', { h: pad(row.daily_hour) }) :
          S.t('✔ Mentve – az újdonságokról negyedórán belül összefoglaló levelet kapsz.'), true);
      }, function (e) { busy(btn, false); setMsg(box, 'nl-ntfm', errText(e)); });
    });
  }
  function loadMine() {
    return Promise.all([
      q(sb.from('naplo_teachers').select('class_id,role').eq('user_id', me.id)),
      q(sb.from('naplo_links').select('id,student_id,class_id,kind').eq('user_id', me.id)),
      q(sb.from('naplo_classes').select('id,name,school_year,school,archived,owner_id'))
    ]).then(function (r) {
      var links = r[1] || [], ids = links.map(function (k) { return k.student_id; });
      return Promise.all([
        ids.length ? q(sb.from('naplo_students').select('id,full_name,class_id,active').in('id', ids)) : Promise.resolve([]),
        soft(q(sb.rpc('naplo_unread'))),
        (r[0] || []).some(function (t) { return t.role === 'of'; }) ? soft(q(sb.from('naplo_excuses').select('id,class_id,status').eq('status', 'bekuldve'))) : null,
        /* e-mail-értesítés beállítása (naplo-5.sql); ha a tábla nincs meg, a hibát a Fiókom blokk írja ki */
        q(sb.from('naplo_notify_prefs').select(NTF_SEL).eq('user_id', me.id).maybeSingle()).then(function (p) { return { ok: true, p: p || null }; }, function (e) { return { ok: false, e: e }; }),
        /* 🍎 tanári jogosultság (naplo-7.sql); ha a függvény még nincs a szerveren: null → a régi viselkedés */
        soft(q(sb.rpc('naplo_my_teacher_status'))),
        /* ▶️ élő óra: a tanított osztályok tantárgyai (az indítóablakhoz) és a ma indított, még futó órák */
        (r[0] || []).length ? soft(q(sb.from('naplo_subjects').select('id,class_id,name,teacher_id').in('class_id', (r[0] || []).map(function (t) { return t.class_id; })))) : null,
        (r[0] || []).length ? soft(runningMine()) : null,
        /* 🎨 a saját alapértelmezett sablonom (csengetési rend, új osztály tantárgyai …) */
        soft(tplMine())
      ]).then(function (x) {
        try { if (x[4]) S.store.set('naplo.tanar', !!x[4].teacher); } catch (e) { /* */ }
        try { jLoad(); (r[2] || []).forEach(function (c) { JN.c[c.id] = c.name; }); (x[5] || []).forEach(function (sj) { JN.sb[sj.id] = sj.name; }); jNameSave(); } catch (e) { /* */ }
        return { teach: r[0] || [], links: links, classes: r[2] || [], students: x[0] || [], unread: x[1] || [], pending: x[2] || [], unreadOk: !!x[1], notify: x[3], ts: x[4] || null, subjects: x[5] || [], running: x[6] || [] };
      });
    });
  }

  /* ================= osztály: közös adatok ================= */
  function loadClass(cid) {
    return Promise.all([
      q(sb.from('naplo_classes').select('*').eq('id', cid).maybeSingle()),
      /* '*': a text_scale (🅼 naplo-14.sql) is, ha már megvan */
      q(sb.from('naplo_subjects').select('*').eq('class_id', cid)).then(noteScale),
      q(sb.from('naplo_students').select('id,full_name,active,created_at').eq('class_id', cid)),
      q(sb.from('naplo_teachers').select('user_id,role,joined_at').eq('class_id', cid)),
      /* 👥 tantárgyi csoportok (supabase/naplo-10.sql) – ha a tábla még nincs meg, minden a régi módon működik */
      fetchAll(function () { return sb.from('naplo_subject_students').select('subject_id,student_id').eq('class_id', cid); }, ['subject_id', 'student_id'])
        .then(function (x) { return { ok: true, rows: x || [] }; }, function (e) { return { ok: false, e: e }; })
    ]).then(function (r) {
      var c = r[0];
      if (!c) return null;
      var teachers = r[3] || [];
      return q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', teachers.map(function (t) { return t.user_id; }).concat([me.id]))).then(function (ps) {
        var names = {}; (ps || []).forEach(function (p) { names[p.user_id] = p.display_name; });
        var ctx = {
          cls: c, owner: c.owner_id === me.id, names: names,
          subjects: (r[1] || []).sort(function (a, b) { return huSort(a.name, b.name); }),
          students: (r[2] || []).sort(function (a, b) { return huSort(a.full_name, b.full_name); }),
          teachers: teachers.sort(function (a, b) { return a.role === b.role ? huSort(names[a.user_id] || '', names[b.user_id] || '') : a.role === 'of' ? -1 : 1; })
        };
        ctx.isTeacher = teachers.some(function (t) { return t.user_id === me.id; });
        ctx.sub = {}; ctx.subjects.forEach(function (s) { ctx.sub[s.id] = s; SUBY[s.id] = gradeYear(c); });
        ctx.stu = {}; ctx.students.forEach(function (s) { ctx.stu[s.id] = s; });
        ctx.grp = {}; ctx.grpOk = r[4].ok; ctx.grpErr = r[4].ok ? null : r[4].e;
        if (r[4].ok) r[4].rows.forEach(function (x) { if (ctx.sub[x.subject_id]) (ctx.grp[x.subject_id] = ctx.grp[x.subject_id] || {})[x.student_id] = 1; });
        ctx.canWrite = function (sid) { var s = ctx.sub[sid]; return !c.archived && !!s && (ctx.owner || s.teacher_id === me.id); };
        ctx.writable = ctx.subjects.filter(function (s) { return ctx.canWrite(s.id); });
        ctx.badge = {};
        try { jNames(ctx); } catch (e) { /* */ }
        /* jelvények a füleken (a naplo-3.sql nélkül csendben elmaradnak); 🎨 a tanárok sablonjai (naplo-15.sql) */
        return Promise.all([soft(q(sb.rpc('naplo_unread'))), ctx.owner ? soft(q(sb.from('naplo_excuses').select('id').eq('class_id', cid).eq('status', 'bekuldve'))) : null,
          tplPrime(cid, ctx.subjects, teachers.map(function (t) { return t.user_id; }))]).then(function (b) {
          ctx.badge.uzenetek = (b[0] || []).filter(function (x) { return x.class_id === cid; }).reduce(function (a, x) { return a + x.unread; }, 0);
          ctx.badge.igazolasok = (b[1] || []).length;
          return ctx;
        });
      });
    });
  }
  function who(ctx, id) { return id ? (ctx.names[id] || S.t('(volt tanár)')) : '–'; }
  /* 👥 tantárgyi csoport: ha egy tantárgyhoz nincs csoport, az egész osztály jár rá */
  function hasGrp(ctx, sid) { return !!(sid && ctx.grp && ctx.grp[sid]); }
  function inGrp(ctx, sid, stuId) { return !hasGrp(ctx, sid) || !!ctx.grp[sid][stuId]; }
  /* a tantárgy (aktív) diákjai; sid nélkül: az egész osztály */
  function stuFor(ctx, sid) { return ctx.students.filter(function (s) { return s.active && inGrp(ctx, sid, s.id); }); }
  /* a lista sorai: a tantárgy diákjai, plusz akinek már van adata (jegy, bejegyzés) – ők halványan */
  function stuRows(ctx, sid, has) { return ctx.students.filter(function (s) { return (s.active && inGrp(ctx, sid, s.id)) || !!(has && has(s.id)); }); }
  function isOut(ctx, sid, s) { return !s.active || !inGrp(ctx, sid, s.id); }
  function outNote(ctx, sid, s, txt) {
    return !s.active ? ' <small class="muted">' + (txt || S.t('(már nem jár ide)')) + '</small>' : !inGrp(ctx, sid, s.id) ? ' <small class="muted">' + S.t('(nem jár erre az órára)') + '</small>' : '';
  }
  function grpNote(ctx, sid) {
    if (!hasGrp(ctx, sid)) return '';
    var n = stuFor(ctx, sid).length;
    return '<p class="muted nl-hint nl-grpn">' + (oneSub(ctx) ? S.t('👥 Csoport: {n} diák jár erre az órára (az osztályból {m}). Módosítás: ⚙️ Beállítások › 🔧 Haladó.', { n: n, m: stuFor(ctx, null).length }) : S.t('👥 Csoport: {n} diák jár erre az órára (az osztályból {m}). Módosítás: 📚 Tantárgyak fül.', { n: n, m: stuFor(ctx, null).length })) + '</p>';
  }
  function grpMissing(e) { var m = (e && (e.message || '')) + ' ' + (e && e.code || ''); return /naplo_subject_students|42P01|PGRST205|schema cache/.test(m); }
  /* 🧭 felső ikonsáv (js/app.js S.setSectionNav): az osztály részei – a régi fülsor (.nl-tabs) helyett. Az első elem vissza a
     napló kezdőlapjára, utána a kiemelt ▶️ Óra indítása; a sorrend a fontosság szerint (ami nem fér ki, a „⋯ Több” alá kerül). */
  /* 24. kör: a tanárok kérésére „egy osztály = egy tantárgy” – a sorrend: Órák · Jegyek · Értékelés · Diákok · Üzenetek ·
     Igazolások · Naptár · Átlagok · Kimutatások · (Műveleteim) · … · Beállítások. A 📚 Tantárgyak és a 👩‍🏫 Tanárok fül csak
     akkor látszik, ha az osztályban több tantárgy / több tanár van (egyébként a ⚙️ Beállítások › 🔧 Haladó részből érhető el). */
  var TAB_ORDER = ['orak', 'jegyek', 'ertekeles', 'diakok', 'uzenetek', 'igazolasok', 'naptar', 'atlagok', 'kimutatas', '_muv', 'osszesito', 'naplo', 'tantargyak', 'tanarok', 'beallitas'];
  var SUB_TAB = { ora: 'orak', elo: 'orak', diak: 'diakok', jegy: 'jegyek', uzenet: 'uzenetek', esemeny: 'naptar' };
  function splitIco(s) { var m = String(s).match(/^(\S+)\s+(.*)$/); return m ? [m[1], m[2]] : ['', s]; }
  function navCtx(seg) { return seg[0] === 'o' || seg[0] === 'd' ? seg[0] + ':' + (seg[1] || '') : 'home'; }
  function classNav(ctx, tab) {
    if (!S.setSectionNav) return;
    var c = ctx.cls, base = '#/naplo/o/' + c.id, TM = {};
    TABS.forEach(function (t) { TM[t[0]] = t[1]; });
    if (!tab) { var m = location.hash.match(/#\/naplo\/o\/[0-9a-f-]{36}\/([a-z]+)/); tab = m ? (SUB_TAB[m[1]] || m[1]) : 'orak'; }
    var items = [{ icon: '📒', label: S.t('Osztályaim'), href: '#/naplo', key: 'vissza', back: true, title: S.t('Vissza a Tanári napló kezdőlapjára') }];
    if (ctx.writable.length && !c.archived) items.push({ icon: '▶️', label: S.t('Óra indítása'), short: S.t('Indítás'), href: base + '/orak?indit=1', key: 'indit', primary: true });
    TAB_ORDER.forEach(function (k) {
      if (k === '_muv') { items.push({ icon: '🕘', label: S.t('Műveleteim'), href: '#/naplo/muveletek?o=' + c.id, key: 'muv', title: S.t('🕘 Saját műveleteim ebben az osztályban – bármikor visszavonható') }); return; }
      if (k === 'tantargyak' && oneSub(ctx)) return;
      if (k === 'tanarok' && oneSub(ctx) && ctx.teachers.length <= 1) return;
      var n = (ctx.badge || {})[k], p = splitIco(TM[k]);
      items.push({ icon: p[0], label: p[1], href: base + '/' + k, key: k, badge: n || 0,
        badgeTitle: n ? (k === 'uzenetek' ? S.t('{n} olvasatlan üzenet', { n: n }) : S.t('{n} elbírálandó igazolás', { n: n })) : '' });
    });
    items.push({ icon: '🎨', label: S.t('Sablonom'), href: '#/naplo/o/' + c.id + '/beallitas?ugras=nl-tplcls', key: 'sablon', title: S.t('🎨 Az én jegyeim színe, feliratai ebben az osztályban') });
    /* egy tantárgyas osztályban a Tantárgyak / Tanárok oldal a Beállítások alá tartozik */
    if ((tab === 'tantargyak' || tab === 'tanarok') && !items.some(function (x) { return x.key === tab; })) tab = 'beallitas';
    S.setSectionNav({ scope: 'naplo', ctx: 'o:' + c.id, label: S.t('{c} osztály menü', { c: clsTitle(ctx) }), items: items, active: tab });
  }
  /* a napló kezdőlapjának sávja: a kezdőlap részei (görgetéssel), plusz súgó és üzenet nekünk */
  function homeNav(active, o) {
    if (!S.setSectionNav) return;
    o = o || {};
    var items = [{ icon: '🏠', label: S.t('Kezdőlap'), href: '#/', key: 'vissza', back: true, title: S.t('Vissza a MiTudi kezdőlapjára') }];
    if (o.cls !== false) items.push({ icon: '👩‍🏫', label: S.t('Osztályaim'), href: '#/naplo', key: 'osztalyok', scroll: o.home ? '#nl-clsbox' : '' });
    if (o.start) items.push({ icon: '▶️', label: S.t('Óra indítása'), short: S.t('Indítás'), href: '#/naplo?indit=1', key: 'indit', scroll: '.nl-lvhome', primary: true });
    if (o.tpl) items.push({ icon: '🕘', label: S.t('Műveleteim'), href: '#/naplo/muveletek', key: 'muv', title: S.t('🕘 Minden saját műveletem – bármikor visszavonható') });
    if (o.tpl) items.push({ icon: '🎨', label: S.t('Sablonjaim'), href: '#/naplo/sablonok', key: 'sablon', title: S.t('🎨 Saját beállításaim: jegyszínek, feliratok, sablonok') });
    if (o.todo) items.push({ icon: '🔔', label: S.t('Teendők'), href: '#/naplo?ugras=nl-todo', key: 'teendok', scroll: '.nl-todo', badge: o.todo, badgeTitle: S.t('{n} teendő', { n: o.todo }) });
    if (o.fam) items.push({ icon: '👪', label: S.t('Gyermekeim'), href: '#/naplo?ugras=nl-fam', key: 'fam', scroll: '#nl-fam' });
    items.push({ icon: '🔑', label: S.t('Kód beváltása'), short: S.t('Kód'), href: '#/naplo?ugras=nl-rfbox', key: 'kod', scroll: '#nl-rfbox' });
    if (o.newCls) items.push({ icon: '➕', label: S.t('Új osztály'), href: '#/naplo?ugras=nl-cfbox', key: 'uj', scroll: '#nl-cfbox' });
    else if (o.req) items.push({ icon: '🍎', label: S.t('Tanári jog'), href: '#/naplo?ugras=nl-treq', key: 'treq', scroll: '#nl-treq' });
    items.push({ icon: '⚙️', label: S.t('Fiókom'), href: '#/naplo?ugras=nl-acc', key: 'fiok', scroll: '#nl-acc' });
    if (o.admin) items.push({ icon: '🛡', label: S.t('Főadmin'), href: '#/naplo/admin', key: 'admin', badge: o.adminN || 0, badgeTitle: o.adminN ? S.t('{n} elbírálandó kérelem', { n: o.adminN }) : '' });
    items.push({ icon: '📘', label: S.t('Súgó'), href: '#/naplosugo', key: 'sugo' });
    items.push({ icon: '💬', label: S.t('Írj nekünk'), href: '#/naplo/uzenet', key: 'uzenet' });
    S.setSectionNav({ scope: 'naplo', ctx: 'home', label: S.t('Tanári napló menü'), items: items, active: active });
  }
  /* a szülő / diák nézet sávja: a nekik elérhető részek */
  function kidNav(k, on) {
    if (!S.setSectionNav) return;
    var items = [{ icon: '📒', label: S.t('Napló'), href: '#/naplo', key: 'vissza', back: true, title: S.t('Vissza a napló kezdőlapjára') },
      { icon: '📅', label: S.t('Mulasztások'), short: S.t('Hiányzás'), href: k.self, key: 'm', title: S.t('📅 Mulasztások, feljegyzések') },
      { icon: '🔢', label: S.t('Jegyek'), href: k.self + '?nezet=jegyek', key: 'j', title: S.t('🔢 Jegyek és átlagok') }];
    kidTabs(k).forEach(function (t) { var p = splitIco(t[1]); items.push({ icon: p[0], label: p[1], href: t[0], key: t[2] }); });
    S.setSectionNav({ scope: 'naplo', ctx: 'd:' + k.s.id, label: S.t('{n} – napló menü', { n: k.s.full_name }), items: items, active: on });
  }
  function classHead(ctx, tab, extra) {
    var c = ctx.cls;
    classNav(ctx, tab);
    /* az osztálynév a morzsamenüben minden aloldalon link (a „← Vissza” így az osztályhoz visz, nem a napló kezdőlapjára) */
    var tl = ''; if (tab && !(extra && extra.length)) TABS.forEach(function (t) { if (t[0] === tab) tl = splitIco(t[1])[1]; });
    return crumbs([[c.name, '#/naplo/o/' + c.id]].concat(extra && extra.length ? extra : tl ? [[tl]] : [])) +
      '<div class="nl-top"><h1>📒 ' + esc(c.name) + (ctx.subjects.length ? ' <span class="nl-clsub">· ' + esc(subNames(ctx.subjects)) + '</span>' : '') + ' <small class="muted">' + esc([c.school_year, c.school].filter(Boolean).join(' · ')) + '</small></h1>' +
      '<span class="badge ' + (ctx.owner ? 'l1' : '') + '">' + (ctx.owner ? S.t('osztályfőnök') : S.t('szaktanár')) + '</span>' + (c.archived ? ' <span class="badge l2">' + S.t('archivált – csak olvasható') + '</span>' : '') + subSwitch(ctx, tab) + '</div>' +
      '' + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') + (tab ? firstSteps(ctx, tab) : '');
  }
  /* 🧭 első lépések: amíg nincs diák vagy nincs saját tantárgy, minden fül tetején mutatjuk (a tantárgy itt helyben felvehető) */
  function firstSteps(ctx, tab) {
    var c = ctx.cls; if (c.archived) return '';
    var nStu = ctx.students.filter(function (s) { return s.active; }).length;
    var mySub = ctx.subjects.filter(function (s) { return s.teacher_id === me.id || (ctx.owner && !s.teacher_id); }).length;
    if (nStu && mySub) return '';
    var b = '#/naplo/o/' + c.id;
    function st(ok, n, html) { return '<li class="' + (ok ? 'ok' : '') + '"><span class="nl-fsn">' + (ok ? '✔' : n) + '</span><div>' + html + '</div></li>'; }
    return '<section class="card pad nl-first" aria-label="' + esc(S.t('Első lépések')) + '"><h2>' + S.t('🧭 Első lépések') + '</h2><ol>' +
      st(nStu > 0, 1, nStu ? S.t('{n} diák az osztályban', { n: nStu }) + ' · <a href="' + b + '/diakok">' + S.t('kezelés') + '</a>' : '<a class="btn primary" href="' + b + '/diakok">' + S.t('👥 Diákok felvétele') + '</a>') +
      st(mySub > 0, 2, mySub ? S.t('Van tantárgyad') + ' · <a href="' + b + (oneSub(ctx) ? '/beallitas?ugras=nl-adv' : '/tantargyak') + '">' + S.t('📚 Tantárgy') + '</a>' :
        '<form class="nl-inline" id="nl-fsf"><label class="nl-f"><span>' + S.t('📚 Mit tanítasz ebben az osztályban?') + '</span><input id="nl-fsi" maxlength="60" placeholder="' + esc(S.t('pl. Angol')) + '" value="' + esc(ctx.subjects.length ? '' : newSubDef(null)) + '"></label><button class="btn primary" type="submit">' + S.t('➕ Tantárgy felvétele') + '</button></form><p class="nl-msg" id="nl-fsm" role="alert"></p>') +
      st(false, 3, nStu && mySub ? '<a class="btn" href="' + b + '/jegyek">' + S.t('🔢 Jegyadás') + '</a> <a class="btn" href="' + b + '/ertekeles">' + S.t('📝 Értékelés') + '</a>' : '<span class="muted">' + S.t('🔢 Jegyadás és 📝 szöveges értékelés') + '</span>') +
      '</ol></section>';
  }
  /* a fenti űrlap: vesszővel több tantárgy is felvehető egyszerre, a tanár önmaga */
  if (typeof document !== 'undefined') document.addEventListener('submit', function (ev) {
    if (!ev.target || ev.target.id !== 'nl-fsf') return;
    ev.preventDefault();
    var f = ev.target, main = f.closest('main') || document.getElementById('main'), cid = (location.hash.match(/#\/naplo\/o\/([0-9a-f-]{36})/) || [])[1];
    var names0 = clean(f.querySelector('#nl-fsi').value, 200).split(/[,;]+/).map(function (x) { return clean(x, 60); }).filter(Boolean);
    var m = f.parentNode.querySelector('#nl-fsm');
    if (!names0.length) { if (m) m.textContent = S.t('Add meg a tantárgy nevét.'); return; }
    if (!cid || !sb || !me) return;
    var btn = f.querySelector('button');
    altNamesFix(names0).then(function (names) {
    if (!names) return;
    busy(btn, true);
    q(sb.from('naplo_subjects').insert(names.map(function (n) { return { class_id: cid, name: n, teacher_id: me.id }; })).select('id,class_id')).then(function (x) { return subScaleDef(x); }).then(function () {
      flash = S.t('✔ Felvéve: {n}. Most már adhatsz jegyet.', { n: names.join(', ') });
      var seg = location.hash.replace(/^#\/naplo\/?/, '').split('?')[0].split('/');
      route(main, seg, {});
    }, function (e) { busy(btn, false); if (m) m.textContent = errText(e, 'tantargy'); });
    });
  });

  /* ---------- 📝 Értékelés (supabase/naplo-9.sql) ----------
   * Szöveges értékelés diákonként, tanévenként és időszakonként (félév / év vége / egyéb), tantárgyhoz vagy általánosan
   * (osztályfőnöki). Két mód: kézi szerkesztés soronként, vagy 🎤 felmondás (Web Speech API, hu-HU; ahol nincs, a telefon
   * billentyűzetének mikrofonjával is lehet diktálni): a szövegben a diákok nevei alapján szétválogatjuk, előnézetben
   * javítható, és csak jóváhagyás után mentjük. 📊 Excel-tábla: az oldalon megnyitva másolható (KRÉTÁba / Excelbe
   * beilleszthető), és .xlsx fájlként is letölthető (jegyek, átlag, félévi / év végi jegy, szint, értékelés). */
  var EVP = [['felev', S.t('Félév')], ['evvege', S.t('Év vége')], ['egyeb', S.t('Egyéb (pl. negyedév, szülői értekezlet)')]];
  function nrmName(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  /* 👩‍🏫 két „Általános” ne legyen: az osztályfőnöki (tantárgy nélküli) értékelés neve foglalt – ilyen nevű tantárgy
   * (ékezet, kis- / nagybetű, szóköz, írásjel nélkül is) könnyen összekeverhető vele */
  function isAltName(n) { return /^(altalanos|osztalyfonoki|altalanososztalyfonoki|of|ofo)$/.test(nrmName(n).replace(/[^a-z]+/g, '')); }
  var ALT_LABEL = S.t('👩‍🏫 Osztályfőnöki (tantárgy nélkül)');
  function subLabel(s) { return s ? s.name + (isAltName(s.name) ? ' ' + S.t('(tantárgy – nem az osztályfőnöki!)') : '') : ALT_LABEL; }
  /* új tantárgy / átnevezés: „Általános” név helyett mást kérünk (a választott név, vagy null = mégse) */
  function altNameFix(n) {
    if (!isAltName(n)) return Promise.resolve(n);
    return askText(S.t('A(z) „{n}” név összekeverhető az osztályfőnöki értékeléssel ({a}) – ott külön, tantárgy nélkül írhatod a magatartást, szorgalmat, a félév összegzését.\n\nMilyen néven vegyem fel ezt a tantárgyat?', { n: n, a: ALT_LABEL }),
      S.t('Általános tantárgy'), { title: S.t('⚠️ Összekeverhető név'), label: S.t('A tantárgy neve'), max: 60, ok: S.t('✔ Ezzel a névvel'),
        check: function (v) { v = clean(v, 60); return !v ? S.t('Add meg a tantárgy nevét.') : isAltName(v) ? S.t('Ez is összekeverhető – adj meg más nevet (pl. „Általános tantárgy”, „Környezetismeret”).') : ''; } })
      .then(function (v) { return v == null ? null : clean(v, 60); });
  }
  function altNamesFix(list) {
    return list.reduce(function (p, n) { return p.then(function (acc) { if (!acc) return null; return altNameFix(n).then(function (v) { return v == null ? null : acc.concat([v]); }); }); }, Promise.resolve([]));
  }
  /* 📚 „egy osztály = egy tantárgy” (24. kör): ha az osztályban legfeljebb egy tantárgy van, sehol nincs tantárgy-választó, a
   * Tantárgyak fül sem látszik – a tantárgy neve az osztály neve mellett áll („1.A · Angol”). Több tantárgynál (régi adat, több
   * tanár) minden a régi módon működik, és a fejlécben egy jól látható tantárgyváltó gomb is van („📚 Angol ▾”). */
  function oneSub(ctx) { return ctx.subjects.length <= 1; }
  function subNames(list) { return (list || []).map(function (s) { return s.name; }).sort(huSort).join(', '); }
  function clsTitle(ctx) { return ctx.cls.name + (ctx.subjects.length ? ' · ' + subNames(ctx.subjects) : ''); }
  /* egy tantárgynál a választó rejtve marad (az értéke továbbra is olvasható) */
  function subHid(ctx) { return oneSub(ctx) ? ' hidden' : ''; }
  function subSwitch(ctx, tab) {
    if (oneSub(ctx)) return '';
    var m = location.hash.match(/[?&]t=([0-9a-f-]{36})/), cur = m && ctx.sub[m[1]] ? m[1] : gradeSubject(ctx, {});
    var tb = tab === 'ertekeles' ? 'ertekeles' : 'jegyek', base = '#/naplo/o/' + ctx.cls.id + '/' + tb + '?t=';
    return '<details class="nl-subsw"><summary class="btn">📚 ' + esc(ctx.sub[cur] ? ctx.sub[cur].name : S.t('Tantárgy')) + ' ▾</summary><ul role="list">' + ctx.subjects.map(function (s) {
      return '<li><a class="btn' + (s.id === cur ? ' primary' : '') + '" href="' + base + s.id + '">' + esc(subLabel(s)) + (ctx.canWrite(s.id) ? '' : ' 👁') + '</a></li>';
    }).join('') + '</ul></details>';
  }
  /* a Jegyek / Értékelés fül alapból az első valódi (írható) tantárgyon nyílik – „Általános” nevűn csak, ha nincs más */
  function firstRealSub(ctx) {
    var w = ctx.writable.filter(function (s) { return !isAltName(s.name); })[0] || ctx.writable[0];
    return w ? w.id : '';
  }
  var HUNUM = { egy: 1, egyes: 1, ketto: 2, kettes: 2, ket: 2, harom: 3, harmas: 3, negy: 4, negyes: 4, ot: 5, otos: 5, hat: 6, hatos: 6 };
  /* felmondott szöveg rendbetétele: „level egy” → „Level 1”, kimondott írásjelek, nagy kezdőbetű, pont a végén */
  function tidyEval(t) {
    var E = '(?=$|[\\s.,!?;:-])';
    t = String(t || '').replace(new RegExp('\\s+vessző' + E, 'gi'), ',').replace(new RegExp('\\s+(új sor|új bekezdés)' + E + '\\s*', 'gi'), '\n').replace(new RegExp('\\s+felkiáltójel' + E, 'gi'), '!').replace(new RegExp('\\s+kérdőjel' + E, 'gi'), '?');
    t = t.replace(new RegExp('(^|[^a-záéíóöőúüű])(level|szint)\\s*([a-záéíóöőúüű]+|\\d)' + E, 'gi'), function (m, pre, w, n) { var d = /^\d$/.test(n) ? n : HUNUM[nrmName(n)]; return d ? pre + 'Level ' + d : m; });
    t = t.replace(/^[\s,.:;–-]+/, '').replace(/[ \t]+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
    t = t.replace(/(^|[.!?]\s+|\n)([a-záéíóöőúüű])/g, function (m, a, b) { return a + b.toUpperCase(); });
    if (t && !/[.!?]$/.test(t)) t += '.';
    return t;
  }
  function levelsOf(t) {
    var l = [], re = /Level (\d)/g, m;
    while ((m = re.exec(t))) if (l[l.length - 1] !== m[1]) l.push(m[1]);
    return l.length ? (l.length === 1 ? 'Level ' + l[0] : 'Level ' + l[0] + ' → Level ' + l[l.length - 1]) : '';
  }
  /* 🧒 gyakori magyar becenevek → a teljes név (ékezet nélkül, kisbetűvel) – a felmondásban „❓ bizonytalan” jelöléssel ajánljuk */
  var NICK = (function () {
    var m = {}, L = 'dani:daniel|peti:peter|zsofi,zsofka,zsofe:zsofia|gergo,geri:gergely|kriszti,krisz:krisztina,krisztian|andi:andrea|laci:laszlo|pisti,isti:istvan|' +
      'jani:janos|feri:ferenc|jozsi:jozsef|kati,katica:katalin|erzsi:erzsebet|marci:marton,marcell|bazsi,bali:balazs|adi:adam,adrienn|dorka,dori:dora,dorottya|' +
      'lili:lilla,lili,liliana|nori:nora,eleonora|boti:botond|vili:vilmos|misi:mihaly|tomi:tamas|robi:robert|zoli:zoltan|gabi:gabor,gabriella|szabi:szabolcs|' +
      'levi:levente|matyi:matyas|panni,ancsa,annus:anna|zsuzsi:zsuzsanna|eszti:eszter|timi:timea|niki:nikolett,nikoletta|viki:viktoria|rebi:rebeka|bogi:boglarka|' +
      'emi:emma,emese|edi:edit|ricsi:richard|gyuri:gyorgy|sanyi:sandor|pali:pal|karcsi:karoly|lajcsi:lajos|imi:imre|berci:bertalan|ati:attila|csabi:csaba|' +
      'bandi,andris:andras|tibi:tibor|marcsi,mari:maria|juci,judi:judit|orsi:orsolya|agi:agnes|ildi:ildiko|moni:monika|bea:beata|evi:eva|klari:klara|' +
      'zsolti:zsolt|norbi:norbert|domi:dominik|samu:samuel|benji:benjamin|oli:oliver|barni:barnabas|bence:benedek|kristof,kris:kristof|hanni:hanna|fanni:fanni|' +
      'reka:reka|kitti:kitti|szandi:szandra|vivi:vivien|petra:petra|marti:martin,marta|krisztu:krisztina';
    L.split('|').forEach(function (x) { var p = x.split(':'), v = p[1].split(','); p[0].split(',').forEach(function (k) { m[k] = v; }); });
    return m;
  })();
  /* a becenév / 3+ betűs előtag kinek lehet a neve? (pl. „Dani” → Szabó Dániel; „Zsófi” → Kiss Zsófia) */
  function nickCands(w, students) {
    w = nrmName(w).replace(/[^a-z0-9]+/g, ''); if (w.length < 3 || /^\d/.test(w)) return [];
    var tg = NICK[w] || [];
    return students.filter(function (s) {
      var p = nrmName(s.full_name).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean);
      return p.some(function (x) { return tg.indexOf(x) >= 0 || x === w || (x.length > w.length && x.indexOf(w) === 0); });
    });
  }
  /* névnek látszó szó, akit nem ismerünk: becenév-szótárbeli, vagy nagybetűs szó a szöveg / tagmondat elején (vessző után) */
  var NOTNAME = /^(a|az|egy|de|es|ha|is|ő|o|ez|azt|nem|igen|meg|majd|mert|hogy|nagyon|szepen|jol|jo|ugyes|ugyesen|kivaloan|megfeleloen|level|szint|folytassuk|kerem|koszonom|holnap|ma|tegnap|most|tovabb|utana|aztan|vegul|elso|masodik|harmadik)$/;
  function nameLike(word, atStart) {
    var n = nrmName(word).replace(/[^a-z]+/g, '');
    if (n.length < 3 || NOTNAME.test(n)) return false;
    if (NICK[n]) return true;
    return /^[A-ZÁÉÍÓÖŐÚÜŰ][a-záéíóöőúüű]+$/.test(word) && atStart;
  }
  /* a szó a szöveg vagy egy tagmondat elején áll (előtte csak szóköz, vagy vessző / pontosvessző / új sor) */
  function atClause(text, a) { var bf = text.slice(Math.max(0, a - 10), a); return (a <= 10 && /^\s*$/.test(bf)) || /[,;\n]\s*$/.test(bf); }
  /* a diktált szöveg szétosztása: a diákok teljes neve, vagy (ha egyértelmű) csak a kereszt- / vezetékneve kezd egy részt.
   * Becenév / előtag („Dani”): ❓ bizonytalan rész a lehetséges diák(ok)kal – nem automatikusan. Ismeretlen névszerű szó:
   * külön, piros „nincs ilyen diák” rész – a szövege SOSEM kerül az előző diákhoz. */
  function splitByNames(text, students) {
    var keys = [], cnt = {};
    students.forEach(function (s) {
      var p = nrmName(s.full_name).split(/\s+/).filter(Boolean);
      var v = [p.join(' ')]; if (p.length > 1) { v.push(p.slice(1).join(' ') + ' ' + p[0]); v.push(p[p.length - 1]); v.push(p[0]); }
      v.forEach(function (k, i) { if (i >= 2) cnt[k] = (cnt[k] || 0) + 1; });
      keys.push({ s: s, v: v });
    });
    var pats = [];
    keys.forEach(function (k) { k.v.forEach(function (x, i) { if (x.length >= 3 && (i < 2 || cnt[x] === 1)) pats.push({ s: k.s, x: x }); }); });
    pats.sort(function (a, b) { return b.x.length - a.x.length; });
    var nt = nrmName(text), hits = [];
    pats.forEach(function (p) {
      var i = 0;
      while ((i = nt.indexOf(p.x, i)) >= 0) {
        var e = i + p.x.length, okB = (i === 0 || !/[a-z0-9]/.test(nt[i - 1])) && (e >= nt.length || !/[a-z0-9]/.test(nt[e]));
        if (okB && !hits.some(function (h) { return i < h.e && e > h.i; })) hits.push({ i: i, e: e, s: p.s });
        i = e;
      }
    });
    /* becenevek, előtagok és ismeretlen névszerű szavak (a már felismert nevek közé nem lógva) */
    var re = /[A-Za-zÀ-ɏ]+/g, m;
    while ((m = re.exec(text))) {
      var a = m.index, b = a + m[0].length;
      if (hits.some(function (h) { return a < h.e && b > h.i; })) continue;
      var nn = nrmName(m[0]).replace(/[^a-z]+/g, ''), st = atClause(text, a); if (NOTNAME.test(nn)) continue;
      var nc = NICK[nn] || (st && /^[A-ZÁÉÍÓÖŐÚÜŰ]/.test(m[0])) ? nickCands(m[0], students) : [];
      if (nc.length) hits.push({ i: a, e: b, s: null, cands: nc, nick: m[0] });
      else if (nameLike(m[0], st)) hits.push({ i: a, e: b, s: null, cands: [], unk: m[0] });
    }
    hits.sort(function (a, b) { return a.i - b.i; });
    var out = [], rest = hits.length ? text.slice(0, hits[0].i).trim() : text.trim();
    hits.forEach(function (h, j) {
      var seg = text.slice(h.e, j + 1 < hits.length ? hits[j + 1].i : text.length);
      if (!h.s) { out.push({ s: null, cands: h.cands, who: h.nick || h.unk, unk: !!h.unk, raw: seg }); return; }
      var prev = out.filter(function (o) { return o.s && o.s.id === h.s.id; })[0];
      if (prev) prev.raw += ' ' + seg; else out.push({ s: h.s, raw: seg });
    });
    out.forEach(function (o) { o.body = tidyEval(o.raw.replace(/[\s,;:–-]+$/, '')); o.level = levelsOf(o.body); });
    return { list: out.filter(function (o) { return o.body; }), rest: rest };
  }
  /* minimális .xlsx (Office Open XML) – tömörítetlen ZIP, külső könyvtár nélkül */
  var CRCT = null;
  function crc32(b) {
    if (!CRCT) { CRCT = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRCT[n] = c >>> 0; } }
    var x = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) x = CRCT[(x ^ b[i]) & 255] ^ (x >>> 8);
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], cent = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = enc.encode(f[0]), data = enc.encode(f[1]), crc = crc32(data);
      var head = [].concat([0x50, 0x4b, 3, 4], u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nm.length), u16(0));
      parts.push(new Uint8Array(head), nm, data);
      cent.push(new Uint8Array([].concat([0x50, 0x4b, 1, 2], u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nm);
      off += head.length + nm.length + data.length;
    });
    var csz = cent.reduce(function (a, x) { return a + x.length; }, 0);
    return new Blob(parts.concat(cent, [new Uint8Array([].concat([0x50, 0x4b, 5, 6], u16(0), u16(0), u16(files.length), u16(files.length), u32(csz), u32(off), u16(0)))]),
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function xlsxBlob(sheetName, rows, widths) {
    function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
    function col(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
    var sd = rows.map(function (r, ri) {
      return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
        var ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : ' s="2"';
        if (v == null || v === '') return '';
        return typeof v === 'number' && isFinite(v) ? '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>'
          : '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    var cols = '<cols>' + widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    var NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships';
    return zipStore([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets><sheet name="' + x(sheetName.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)) + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ['xl/worksheets/sheet1.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' + cols + '<sheetData>' + sd + '</sheetData></worksheet>']
    ]);
  }
  function blobDownload(name, blob) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
  }
  function tsvOf(rows) {
    return rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); return /[\t\n"]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join('\t'); }).join('\r\n');
  }

  function tabEvals(main, ctx, params) {
    var c = ctx.cls, base = '#/naplo/o/' + c.id + '/ertekeles', t0 = tok;
    var sy0 = /^\d{4}\/\d{4}$/.test(c.school_year || '') ? c.school_year : schoolYear();
    var years = [sy0, schoolYear()].concat([(+sy0.slice(0, 4) - 1) + '/' + sy0.slice(0, 4)]).filter(function (v, i, a) { return a.indexOf(v) === i; });
    var sy = years.indexOf(params.y) >= 0 ? params.y : sy0;
    var mo = new Date().getMonth(), per = /^(felev|evvege|egyeb)$/.test(params.p || '') ? params.p : (mo >= 8 || mo === 0 ? 'felev' : 'evvege');
    /* egy tantárgyas osztályban (24. kör) nincs választó; az osztályfőnöki („Általános”) rész csak akkor jelenik meg, ha van
       benne (régi) bejegyzés – „👩‍🏫 Osztályfőnöki (régi bejegyzések)” címmel –, vagy ha a Beállítások › Haladó részből nyitották meg */
    var one = oneSub(ctx);
    var subs = (one ? [] : [['alt', ALT_LABEL]]).concat(ctx.subjects.map(function (s) { return [s.id, subLabel(s)]; })).concat(one ? [['alt', S.t('👩‍🏫 Osztályfőnöki (régi bejegyzések)')]] : []);
    /* alapból az első valódi, írható tantárgy (régen az osztályfőnöknél az „Általános” – így került oda tévedésből szöveg) */
    var sub = params.t && (params.t === 'alt' || ctx.sub[params.t]) ? params.t : (firstRealSub(ctx) || (ctx.owner ? 'alt' : ((ctx.subjects[0] || {}).id || 'alt')));
    var sid = sub === 'alt' ? null : sub;
    var canW = !c.archived && (sid ? ctx.canWrite(sid) : ctx.owner);
    var subName = sid ? ctx.sub[sid].name : S.t('Osztályfőnöki');
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    /* tantárgynál a csoportja (👥), plusz akinek már van értékelése; általánosnál az egész osztály */
    var stu = stuFor(ctx, sid);
    function opt(list, v) { return list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
    main.innerHTML = classHead(ctx, 'ertekeles') +
      '<p class="muted">' + S.t('Szöveges értékelés diákonként – kézzel vagy felmondással. A kész értékeléseket egy kattintással kimásolhatod a KRÉTÁba / Excelbe, vagy letöltheted .xlsx fájlként.') + '</p>' +
      '<div class="nl-bar"><label class="nl-f nl-sm"><span>' + S.t('Tanév') + '</span><select id="ne-y">' + opt(years.map(function (y) { return [y, y]; }), sy) + '</select></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Időszak') + '</span><select id="ne-p">' + opt(EVP, per) + '</select></label>' +
      '<label class="nl-f nl-sm" id="ne-tl"' + (one && sub !== 'alt' ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select id="ne-t">' + opt(subs, sub) + '</select></label>' +
      '<button type="button" class="btn primary" id="ne-xl" disabled>' + S.t('📊 Excel-tábla') + '</button>' + denseTg('ne-dense') + '</div>' + phraseBar(c.id) +
      (canW ? '' : '<p class="nl-msg">' + (c.archived ? S.t('Archivált osztály – csak olvasható.') : sid ? S.t('👁 Ezt a tantárgyat csak a tanára és az osztályfőnök értékelheti – te csak olvasod.') : S.t('👁 Az általános értékelést az osztályfőnök írja – te csak olvasod.')) + '</p>') +
      (canW ? '<details class="card pad ne-dict" id="ne-d"><summary><b>' + S.t('🎤 Felmondás – több diák egyszerre') + '</b> <span class="muted">' + S.t('mondd a nevet, utána az értékelést') + '</span></summary>' +
        '<p class="muted">' + S.t('Például: „Dezső Béla nagyon jó volt az órákon, jól teljesített, level 1-es szinttel kezdte, és a félév végére level 3-as szinten van. Folytassuk így! Kiss Anna …” A neveket felismerjük (elég a keresztnév is, ha az osztályban egyedi), a szöveget szétosztjuk, rendbe tesszük, és mentés előtt megmutatjuk.') + '</p>' +
        '<div class="row ne-mic">' + (SR ? '<button type="button" class="btn primary nl-big" id="ne-rec" aria-pressed="false">' + S.t('🎤 Felmondás indítása') + '</button>' : '<span class="nl-msg">' + S.t('Ez a böngésző nem tud hangot szöveggé alakítani (Chrome, Edge és Android igen). A telefon billentyűzetének 🎤 gombjával ide is diktálhatsz.') + '</span>') +
        ' <span class="muted" id="ne-int" aria-live="polite"></span></div>' +
        '<textarea id="ne-txt" class="nl-edta" rows="6" maxlength="40000" placeholder="' + esc(S.t('Ide kerül a felmondott (vagy beírt, bemásolt) szöveg – javíthatod is.')) + '"></textarea>' +
        '<p class="row"><button type="button" class="btn primary" id="ne-split">' + S.t('✨ Elrendezés diákonként') + '</button> <button type="button" class="btn" id="ne-clr">' + S.t('🗑 Szöveg törlése') + '</button></p>' +
        '<div id="ne-prev" class="ne-pbox"></div></details>' : '') +
      (canW && sid ? '<details class="card pad ne-rub" id="ne-r"><summary><b>' + S.t('📋 Szempontsoros értékelés') + '</b> <span class="muted">' + S.t('kattintós értékelés kategóriánként, a szöveg magától összeáll') + '</span></summary><div id="ne-rw">' + loading() + '</div></details>' : '') +
      grpNote(ctx, sid) + (sid && isAltName(subName) ? '<p class="nl-msg nl-altwarn" role="note">' + S.t('⚠️ Ez egy „{n}” NEVŰ TANTÁRGY, nem az osztályfőnöki értékelés. Ha ide tévedésből más tantárgy szövege került, a diák kártyáján a „⋯” menüvel áthelyezheted. Az összekeverés elkerülésére a 📚 Tantárgyak fülön nevezd át.', { n: subName }) + '</p>' : '') +
      (sid ? '' : '<p class="nl-msg nl-altnote">' + S.t('ℹ️ <b>Osztályfőnöki (tantárgy nélküli)</b> értékelés: tantárgyhoz nem kötött szöveg, amelyet az osztályfőnök ír (pl. magatartás, szorgalom, a félév összegzése). Külön tárolódik, a tantárgyak értékelését nem írja felül. A segédeszköz itt a tantárgyi átlagok átlagát mutatja tájékoztatásul – ez nem tantárgyi átlag, és az Átlagok táblába sem számít bele.') + '</p>') +
      msgBox('ne-m') + '<div id="ne-w" data-sub="' + esc(sub) + '">' + loading() + '</div><div id="ne-x"></div>';
    flash = '';
    ['ne-y', 'ne-p', 'ne-t'].forEach(function (id) {
      main.querySelector('#' + id).addEventListener('change', function () {
        var to = base + '?y=' + encodeURIComponent(main.querySelector('#ne-y').value) + '&p=' + main.querySelector('#ne-p').value + '&t=' + main.querySelector('#ne-t').value;
        if (!guard || !guard()) { location.hash = to; return; }
        /* amíg nem válaszolt, a választók a régi értéket mutatják (a mentetlen szöveg ennél a tantárgynál marad) */
        main.querySelector('#ne-y').value = sy; main.querySelector('#ne-p').value = per; main.querySelector('#ne-t').value = sub;
        leaveOk().then(function (ok) { if (ok && t0 === tok) location.hash = to; });
      });
    });
    if (one && sub !== 'alt') soft(q(sb.from('naplo_evaluations').select('id').eq('class_id', c.id).is('subject_id', null).limit(1))).then(function (r) {
      var l = main.querySelector('#ne-tl'); if (t0 === tok && l && r && r.length) l.hidden = false;
    });
    var evs = {}, dirty = {};
    /* nem mentett változás: kézzel szerkesztett sor, felmondott szöveg, vagy a szempontsor mentetlen kattintásai */
    guard = function () { return (Object.keys(dirty).length > 0 || !!(rub && rub.dirty())) && !!main.querySelector('#ne-w'); };
    /* „💾 Mentés és tovább”: a kézzel írt sorok menthetők; a felmondott, még szét nem osztott szöveg és a szempontsor nem */
    guard.canSave = function () { return !dirty._d && !(rub && rub.dirty()); };
    guard.save = function () { return saveRows([].filter.call(main.querySelectorAll('.ne-row'), function (li) { return dirty[li.getAttribute('data-s')]; })); };
    denseBind(main, 'ne-dense');
    /* 💾 a még nem mentett értékelés-szöveg piszkozata a böngészőben (lefagyás, véletlen bezárás után is megmarad) */
    var evdK = c.id + '|' + (sid || 'alt') + '|' + sy + '|' + per + '|';
    function evDr() { var d = S.store.get('naplo.evd', {}); return d && typeof d === 'object' ? d : {}; }
    function evDrSet(li) {
      var v = rowVals(li), d = evDr(), k = evdK + v[0], e = evs[v[0]] || {};
      if (v[1] === (e.body || '') && v[2] === (e.level || '') && v[3] === !!e.visible) delete d[k]; else d[k] = { b: v[1].slice(0, 4000), lv: v[2], vis: v[3], at: Date.now() };
      Object.keys(d).sort(function (a, b) { return (d[b].at || 0) - (d[a].at || 0); }).slice(200).forEach(function (x) { delete d[x]; });
      S.store.set('naplo.evd', d);
    }
    function evDrDrop(stuId) { var d = evDr(); if (d[evdK + stuId]) { delete d[evdK + stuId]; S.store.set('naplo.evd', d); } }
    function loadEv() {
      var qb = sb.from('naplo_evaluations').select('*').eq('class_id', c.id).eq('school_year', sy).eq('period', per);
      qb = sid ? qb.eq('subject_id', sid) : qb.is('subject_id', null);
      /* kliensoldalon is szűrünk a tantárgyra (általános = subject_id null) – így más tantárgy értékelése sosem keveredik ide */
      return q(qb).then(function (r) { evs = {}; (r || []).forEach(function (e) { if ((e.subject_id || null) === sid && e.school_year === sy && e.period === per) evs[e.student_id] = e; }); stu = stuRows(ctx, sid, function (id) { return !!evs[id]; }); });
    }
    /* 🧰 segédeszköz az értékelés írásához: a diák átlaga (szám + szint), jegyei, pontjai és hiányai az időszakban */
    var HELP = null, hf = per === 'felev' ? '1' : 'ev';
    function loadHelp() {
      var gq = function () { var b = sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('kind', 'evkozi'); return sid ? b.eq('subject_id', sid) : b; };
      var nq = sb.from('naplo_notes').select('student_id,subject_id,date,kind').eq('class_id', c.id).in('kind', ['felszereles', 'hazi']);
      Promise.all([fetchAll(gq), soft(q(sid ? nq.eq('subject_id', sid) : nq)), ptLoad(sid ? { class_id: c.id, subject_id: sid } : { class_id: c.id })]).then(function (r) {
        if (t0 !== tok) return;
        var gs = (r[0] || []).filter(function (g) { return inPeriod(g, hf, c); }), fb = famBy(gs, (r[1] || []).filter(function (n) { return inPeriod(n, hf, c); }), (r[2] || []).filter(function (x) { return inPeriod(x, hf, c); }));
        HELP = {};
        ctx.students.forEach(function (st) {
          var mine = gs.filter(function (g) { return g.student_id === st.id; }).sort(byDate), z = fb[st.id] || {};
          var subsOf = {}; mine.forEach(function (g) { (subsOf[g.subject_id] = subsOf[g.subject_id] || []).push(g); });
          var avgs = Object.keys(subsOf).map(function (k) { return gStats(subsOf[k]).avg; }).filter(function (a) { return a != null; });
          var stt = gStats(mine), ov = sid ? stt.avg : avgs.length ? avgs.reduce(function (a, x) { return a + x; }, 0) / avgs.length : null;
          HELP[st.id] = { st: stt, avg: ov, gs: mine, fam: famCount({ gs: mine, nts: z.nts, pts: z.pts, d: sid ? tplSub(sid) : tplMe(c.id) }) };
        });
        [].forEach.call(main.querySelectorAll('.ne-row, .ne-rrow'), function (li) {
          var b = li.querySelector('.ne-help'), at = li.querySelector('.nl-stop') || li.querySelector('.ne-rcs');
          if (b) b.outerHTML = helpHtml(li.getAttribute('data-s'));
          else if (at) at.insertAdjacentHTML(at.classList.contains('ne-rcs') ? 'beforebegin' : 'afterend', helpHtml(li.getAttribute('data-s')));
        });
      }, function () { /* a segédeszköz nélkül is működik */ });
    }
    function helpHtml(stuId) {
      var h = HELP && HELP[stuId]; if (!h) return '';
      var st = h.st, lv = sid ? (showLv(st, c) ? avgLv(st, sid) : null) : h.avg != null && (st.nt > st.n || helperOnly(st, c)) ? lvNear(h.avg, TEXTG, tplMe(c.id)) : null;
      var av = h.avg == null ? '–' : fmtAvg(h.avg, sid ? tplSub(sid) : tplMe(c.id)) + (lv ? ' → ' + lvShortOf(lv) : '');
      var chips = h.gs.filter(function (g) { return !isPont(g.text_grade); });
      return '<div class="ne-help" role="note"><span class="ne-helph">' + S.t('🧰 Segédeszköz ({p}):', { p: per === 'felev' ? S.t('1. félév') : S.t('egész tanév') }) + '</span> ' +
        '<span class="ne-helpa" title="' + esc(sid ? S.t('A tantárgy súlyozott átlaga; a szöveges minősítés a sablon szerinti számértékkel.') : S.t('A tantárgyi átlagok átlaga.')) + '">' + S.t('átlag: {a}', { a: '<b>' + esc(av) + '</b>' }) + (helperOnly(st, c) ? ' <small class="nl-segh">' + S.t('segédszám') + '</small>' : '') + '</span>' +
        (chips.length ? ' <span class="nl-gchips ne-helpg">' + chips.slice(-12).map(function (g) { return gChip(g, false); }).join('') + (chips.length > 12 ? ' <small class="muted">+' + (chips.length - 12) + '</small>' : '') + '</span>' : ' <span class="muted">' + S.t('nincs jegy') + '</span>') +
        ' ' + famChips(h.fam, null, '') + '</div>';
    }
    function rowHtml(s) {
      var e = evs[s.id] || {}, b = e.body || '';
      return '<li class="card pad ne-row' + (isOut(ctx, sid, s) ? ' nl-out' : '') + '" data-s="' + s.id + '"><div class="nl-stop"><b>' + esc(s.full_name) + '</b>' + outNote(ctx, sid, s) +
        (e.updated_at ? ' <small class="muted">' + S.t('mentve: {d}', { d: huDate(e.updated_at) }) + '</small>' : '') +
        (canW && e.id ? '<details class="nl-more ne-more"><summary class="btn sm" aria-label="' + esc(S.t('További műveletek: {n}', { n: s.full_name })) + '" title="' + esc(S.t('További műveletek')) + '">⋯</summary><div class="nl-morebox">' +
          (mvTargets().length ? '<button type="button" class="btn" data-a="mv">' + S.t('📦 Áthelyezés másik tantárgyhoz') + '</button>' : '') +
          '<button type="button" class="btn nl-danger" data-a="rmv">' + S.t('🗑 Szöveg törlése') + '</button></div></details>' : '') + '</div>' + helpHtml(s.id) +
        (canW ? '<label class="nl-f nl-sm"><span>' + S.t('Szint / haladás (nem kötelező)') + '</span><input class="ne-lv" maxlength="60" value="' + esc(e.level || '') + '" placeholder="' + esc(S.t('pl. Level 1 → Level 3')) + '"></label>' +
          '<textarea class="nl-edta ne-b ne-grow" rows="2" maxlength="4000" placeholder="' + esc(S.t('Értékelés…')) + '">' + esc(b) + '</textarea>' +
          '<div class="row ne-rb"><label class="nl-chk"><input type="checkbox" class="ne-vis"' + (e.visible ? ' checked' : '') + '> ' + S.t('a szülő / diák is láthatja') + '</label>' +
          '<small class="muted ne-cnt">' + b.length + ' / 4000</small><button type="button" class="btn" data-a="save">' + S.t('💾 Mentés') + '</button></div>'
          : (e.level ? '<p><b>' + esc(e.level) + '</b></p>' : '') + '<p class="ne-ro">' + (b ? esc(b).replace(/\n/g, '<br>') : '<span class="muted">' + S.t('Még nincs értékelés.') + '</span>') + '</p>') + '</li>';
    }
    function draw() {
      /* ⚠️ csak a saját (még látható) példány rajzolhat: egy korábbi tantárgy késve befejeződő mentése / betöltése nem írhatja
       * a saját szövegeit az új tantárgy (pl. „Általános”) oldalára – onnan mentve felülírná a másik tantárgy értékelését */
      var w = main.querySelector('#ne-w'); if (!w || t0 !== tok || w.getAttribute('data-sub') !== sub) return;
      if (!stu.length) { w.innerHTML = '<p class="muted card pad">' + S.t('Még nincs diák az osztályban – vedd fel őket a 👥 Diákok fülön.') + '</p>'; return; }
      var n = stu.filter(function (s) { return evs[s.id]; }).length, keep = {};
      /* a még nem mentett (más) sorok beírt szövege az újrarajzolás után is megmarad */
      [].forEach.call(w.querySelectorAll('.ne-row'), function (li) { var k = li.getAttribute('data-s'); if (dirty[k] && li.querySelector('.ne-b')) keep[k] = rowVals(li); });
      w.innerHTML = '<p class="row"><b>' + S.t('{n} / {m} diák értékelve', { n: n, m: stu.length }) + '</b>' + (canW ? ' <button type="button" class="btn primary" id="ne-all">' + S.t('💾 Összes változás mentése') + '</button>' : '') +
        (canW && n && mvTargets().length ? ' <button type="button" class="btn" id="ne-mvall">' + S.t('📦 Az összes szöveg áthelyezése ebből: {s}…', { s: sid ? subName : S.t('Osztályfőnöki') }) + '</button>' : '') + '</p>' +
        '<ul class="nl-slist">' + stu.map(rowHtml).join('') + '</ul>';
      Object.keys(keep).forEach(function (k) {
        var li = w.querySelector('.ne-row[data-s="' + k + '"]'); if (!li) { delete dirty[k]; return; }
        var v = keep[k]; li.querySelector('.ne-b').value = v[1]; li.querySelector('.ne-lv').value = v[2]; li.querySelector('.ne-vis').checked = v[3];
        li.querySelector('.ne-cnt').textContent = v[1].length + ' / 4000';
      });
      /* ♻️ a gépen maradt piszkozatok visszatöltése (ami nem egyezik a mentettel) */
      var dn = 0, D = evDr();
      if (canW) [].forEach.call(w.querySelectorAll('.ne-row'), function (li) {
        var k = li.getAttribute('data-s'), x = D[evdK + k], e = evs[k] || {}; if (!x || keep[k] || !li.querySelector('.ne-b')) return;
        if (x.b === (e.body || '') && x.lv === (e.level || '') && x.vis === !!e.visible) { evDrDrop(k); return; }
        li.querySelector('.ne-b').value = x.b; li.querySelector('.ne-lv').value = x.lv || ''; li.querySelector('.ne-vis').checked = !!x.vis; li.querySelector('.ne-cnt').textContent = x.b.length + ' / 4000';
        li.classList.add('ne-draft'); dirty[k] = 1; dn++;
      });
      if (dn) setMsg(main, 'ne-m', S.t('♻️ {n} még nem mentett értékelést visszatöltöttem erről a gépről (sárga keret) – nézd át, és 💾 mentsd.', { n: dn }), true);
      [].forEach.call(w.querySelectorAll('.ne-grow'), function (t) { if (t.value) autoGrow(t); });
      main.querySelector('#ne-xl').disabled = false;
    }
    /* rub: a szempontsoros választások (naplo-12.sql: rubric oszlop); undefined: nem nyúlunk hozzá */
    var rubCol = true;
    function saveOne(s, body, level, vis, rub) {
      var e = evs[s], b = String(body || '').trim();
      if (!b) return e ? q(sb.from('naplo_evaluations').delete().eq('id', e.id)).then(function () { delete evs[s]; }) : Promise.resolve();
      function go(withRub) {
        var v = { body: b, level: level || null, visible: !!vis };
        if (withRub && rub !== undefined) v.rubric = rub;
        return e ? q(sb.from('naplo_evaluations').update(v).eq('id', e.id).select('*'))
          : q(sb.from('naplo_evaluations').insert(Object.assign({ class_id: c.id, student_id: s, subject_id: sid, school_year: sy, period: per }, v)).select('*'));
      }
      var p = go(rubCol).then(null, function (er) {
        var m = (er && (er.message || '')) + ' ' + (er && er.code || '');
        if (rub === undefined || !rubCol || !/rubric|PGRST204|42703/.test(m)) throw er;
        rubCol = false; return go(false); /* a naplo-12.sql még nincs futtatva: a választások csak a szövegben maradnak meg */
      });
      return p.then(function (r) { if (r && r[0]) evs[s] = r[0]; });
    }
    function rowVals(li) {
      var w = li.closest('#ne-w'); if (w && w.getAttribute('data-sub') !== sub) throw { message: 'ne_mas_tantargy' };
      return [li.getAttribute('data-s'), li.querySelector('.ne-b').value, clean(li.querySelector('.ne-lv').value, 60), li.querySelector('.ne-vis').checked]; }
    function saveRows(lis) {
      if (!lis.length) {
        setMsg(main, 'ne-m', S.t('Nincs mentetlen változás.') + (rub && rub.dirty() ? ' ' + S.t('A szempontsoros választásokat a „👀 Szöveg összeállítása – előnézet” gombbal, az előnézetből mentheted.') : ''), true);
        return Promise.resolve();
      }
      var vals = lis.map(rowVals), empt = vals.filter(function (v) { return !String(v[1] || '').trim() && evs[v[0]]; });
      /* kiürített szöveg = törlés: rákérdezünk (utána a 🕘 Műveleteim listából visszavonható) */
      return gate(empt.length > 0, S.t('Kitörölted {n} diák szöveges értékelését ({x}). Biztosan törölni szeretnéd?', { n: empt.length, x: empt.slice(0, 4).map(function (v) { return (ctx.stu[v[0]] || {}).full_name || '?'; }).join(', ') + (empt.length > 4 ? '…' : '') }), { danger: true, title: S.t('🗑 Értékelés törlése'), ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
      if (!ok) { setMsg(main, 'ne-m', S.t('Nem mentettem – a szöveg visszaírható, vagy mentsd újra.')); return; }
      setMsg(main, 'ne-m', S.t('Mentés…'), true);
      var chain = Promise.resolve(), n = 0;
      vals.forEach(function (v) { chain = chain.then(function () { return saveOne(v[0], v[1], v[2], v[3]); }).then(function () { delete dirty[v[0]]; evDrDrop(v[0]); n++; }); });
      return chain.then(function () { if (t0 !== tok) return; draw(); setMsg(main, 'ne-m', S.t('✔ Mentve ({n} diák).', { n: n }), true); }, function (e) { setMsg(main, 'ne-m', /tul_sok_ertekeles/.test((e && e.message) || '') ? S.t('Ebben az osztályban már túl sok értékelés van (legfeljebb 6000).') : errText(e)); });
      });
    }
    /* a <main> elem oldalváltáskor megmarad: a figyelők csak ennek az oldalnak szólnak, utána leválnak
     * (különben egy régebbi – pl. másik tantárgyas – oldal mentése / rajzolása is lefutna) */
    function off() { main.removeEventListener('input', onIn); main.removeEventListener('change', onCh); main.removeEventListener('click', onCl); }
    function onIn(ev) {
      if (t0 !== tok) { off(); return; }
      var li = ev.target.closest && ev.target.closest('.ne-row'); if (!li || !main.contains(li)) return;
      dirty[li.getAttribute('data-s')] = 1;
      var b = li.querySelector('.ne-b'), cn = li.querySelector('.ne-cnt'); if (b && cn) cn.textContent = b.value.length + ' / 4000';
      if (ev.target === b) autoGrow(b);
      if (b) evDrSet(li);
    }
    function onCh(ev) { if (t0 !== tok) { off(); return; } var li = ev.target.closest && ev.target.closest('.ne-row'); if (li) { dirty[li.getAttribute('data-s')] = 1; if (li.querySelector('.ne-b')) evDrSet(li); } }
    function onCl(ev) {
      if (t0 !== tok) { off(); return; }
      var b = ev.target.closest && ev.target.closest('button'); if (!b || !main.contains(b)) return;
      if (b.getAttribute('data-a') === 'save') saveRows([b.closest('.ne-row')]);
      else if (b.getAttribute('data-a') === 'mv' || b.getAttribute('data-a') === 'rmv') { var md = b.closest('details'); if (md) md.open = false; (b.getAttribute('data-a') === 'mv' ? moveOne : rmOne)(b.closest('.ne-row').getAttribute('data-s')); }
      else if (b.id === 'ne-mvall') moveAll();
      else if (b.id === 'ne-all') saveRows([].filter.call(main.querySelectorAll('.ne-row'), function (li) { return dirty[li.getAttribute('data-s')]; }));
      else if (b.id === 'ne-xl') showTable();
      else if (b.id === 'ne-split') doSplit();
      else if (b.id === 'ne-clr') { ask(S.t('Törlöd a felmondott szöveget?'), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (ok && t0 === tok) { main.querySelector('#ne-txt').value = ''; main.querySelector('#ne-prev').innerHTML = ''; delete dirty._d; } }); }
      else if (b.classList.contains('ne-ok')) applyPrev(b.closest('.ne-pbox'));
      else if (b.id === 'ne-rec') toggleRec(b);
    }
    main.addEventListener('input', onIn); main.addEventListener('change', onCh); main.addEventListener('click', onCl);
    /* 🎤 beszédfelismerés */
    var rec = null, recOn = false;
    function toggleRec(btn) {
      if (recOn) { recOn = false; if (rec) try { rec.stop(); } catch (e) {} return; }
      rec = new SR(); rec.lang = 'hu-HU'; rec.continuous = true; rec.interimResults = true;
      var ta = main.querySelector('#ne-txt'), it = main.querySelector('#ne-int');
      rec.onresult = function (e) {
        var interim = '';
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var r = e.results[i];
          if (r.isFinal) { ta.value = (ta.value ? ta.value.replace(/\s*$/, ' ') : '') + r[0].transcript.trim(); dirty._d = 1; } else interim += r[0].transcript;
        }
        it.textContent = interim;
      };
      var heard = false, errd = false, ores = rec.onresult;
      rec.onresult = function (e) { heard = true; if (errd) { errd = false; setMsg(main, 'ne-m', ''); } return ores.call(this, e); };
      rec.onerror = function (e) { if (SR_FATAL[e.error]) recOn = false; if (e.error !== 'aborted' && (SR_FATAL[e.error] || !heard)) { errd = true; setMsg(main, 'ne-m', srMsg(e.error)); } };
      rec.onend = function () {
        if (recOn && main.contains(btn)) { try { rec.start(); } catch (e) { recOn = false; } }
        if (!recOn) { btn.textContent = S.t('🎤 Felmondás indítása'); btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('szk-recording'); it.textContent = ''; if (!heard && !errd) setMsg(main, 'ne-m', srMsg('no-speech')); else if (!errd) setMsg(main, 'ne-m', ''); }
      };
      srMicCheck(function (c) { errd = true; setMsg(main, 'ne-m', srMsg(c)); });
      try { rec.start(); recOn = true; btn.textContent = S.t('⏹ Felmondás vége'); btn.setAttribute('aria-pressed', 'true'); btn.classList.add('szk-recording'); setMsg(main, 'ne-m', S.t('🎙 Hallgatlak… (mondd a nevet, utána az értékelést)'), true); } catch (e) { setMsg(main, 'ne-m', srMsg('start')); }
    }
    var prev = [];
    function doSplit() {
      var txt = main.querySelector('#ne-txt').value, box = main.querySelector('#ne-prev');
      var r = splitByNames(txt, stuFor(ctx, sid)); prev = r.list;
      if (!prev.length) { box.innerHTML = '<p class="nl-msg bad">' + S.t('Nem találtam diáknevet a szövegben. Kezdd minden értékelést a diák nevével (pl. „Kiss Anna …”).') + '</p>'; return; }
      box.__prev = prev;
      var unk = prev.filter(function (o) { return !o.s; }).length;
      box.innerHTML = '<h3>' + S.t('👀 Így gondoltad? – ellenőrizd, javíts bele, aztán mentsd') + '</h3>' +
        (r.rest ? '<div class="nl-dbadl" role="note"><b>' + S.t('❗ Ezt a részt egyik diákhoz sem tudtam kötni (nem kerül mentésre):') + '</b> <mark class="nl-dunk">' + esc(r.rest.slice(0, 300)) + '</mark></div>' : '') +
        (unk ? '<div class="nl-dbadl" role="note"><b>' + S.t('❗ {n} részt nem tudtam biztosan diákhoz kötni (piros keret) – válaszd ki, kié, vagy hagyd üresen (akkor nem mentem).', { n: unk }) + '</b></div>' : '') + prevList(prev);
    }
    /* az előnézet (felmondás és szempontsor közös): diákonként szerkeszthető szöveg + szint, mentés egy gombbal */
    function prevList(list, note) {
      return '<ul class="nl-slist">' + list.map(function (o, i) {
        if (!o.s) {
          /* ❓ becenév / ❗ ismeretlen név: diákválasztó, alapból üres (így nem kerül senkihez tévedésből) */
          var first = (o.cands || []).map(function (x) { return x.id; });
          return '<li class="card pad ne-pv ne-pvunk' + (o.unk ? ' nl-dunkr' : '') + '" data-i="' + i + '"><p class="ne-pvw">' + (o.unk ? S.t('❗ „{w}” – nincs ilyen diák az osztályban.', { w: esc(o.who) }) : S.t('❓ „{w}” – bizonytalan: becenév vagy rövidítés? Válaszd ki, ki az.', { w: esc(o.who) })) + '</p>' +
            '<label class="nl-f nl-sm"><span>' + S.t('Kié ez a szöveg?') + '</span><select class="ne-pstu"><option value="">' + S.t('– senkié, ne mentsd –') + '</option>' +
            (o.cands || []).concat(stu.filter(function (x) { return first.indexOf(x.id) < 0 && x.active; })).map(function (x, k) { return '<option value="' + x.id + '">' + (k < first.length ? '❓ ' : '') + esc(x.full_name) + '</option>'; }).join('') + '</select></label>' +
            '<label class="nl-f nl-sm"><span>' + S.t('Szint / haladás') + '</span><input class="ne-plv" maxlength="60" value="' + esc(o.level) + '"></label>' +
            '<textarea class="nl-edta ne-pb" rows="' + (o.rows || 3) + '" maxlength="4000">' + esc(o.body) + '</textarea></li>';
        }
        var had = evs[o.s.id];
        return '<li class="card pad ne-pv" data-i="' + i + '"><label class="nl-chk"><input type="checkbox" class="ne-pon" checked> <b>' + esc(o.s.full_name) + '</b></label>' + (o.note ? ' <small class="muted">' + esc(o.note) + '</small>' : '') +
          (had ? ' <small class="nl-msg">' + S.t('⚠ Már van értékelése – mentéskor felülírjuk (vagy pipáld ki a hozzáfűzést).') + '</small> <label class="nl-chk"><input type="checkbox" class="ne-pap"> ' + S.t('hozzáfűzés a meglévőhöz') + '</label>' : '') +
          '<label class="nl-f nl-sm"><span>' + S.t('Szint / haladás') + '</span><input class="ne-plv" maxlength="60" value="' + esc(o.level) + '"></label>' +
          '<textarea class="nl-edta ne-pb" rows="' + (o.rows || 3) + '" maxlength="4000">' + esc(o.body) + '</textarea></li>';
      }).join('') + '</ul>' + (note || '') + '<p><button type="button" class="btn primary nl-big ne-ok">' + S.t('✔ Így jó – mentés ({n} diák)', { n: list.filter(function (o) { return o.s; }).length }) + '</button></p>';
    }
    function applyPrev(box) {
      var list = box.__prev || [];
      /* a ❓ / ❗ részeknél a választott diák (üres: nem mentjük); ugyanaz a diák kétszer: a szövegek összefűzve */
      var pick = {}, lis = [].slice.call(box.querySelectorAll('.ne-pv')).filter(function (li) {
        var ps = li.querySelector('.ne-pstu'); if (ps) { var st = ps.value && ctx.stu[ps.value]; if (st) pick[li.getAttribute('data-i')] = st; return !!st; }
        return li.querySelector('.ne-pon').checked;
      });
      var seen = {};
      lis = lis.filter(function (li) {
        var o0 = list[+li.getAttribute('data-i')], st = o0.s || pick[li.getAttribute('data-i')];
        if (seen[st.id]) { var t1 = seen[st.id].querySelector('.ne-pb'); t1.value = (t1.value.trim() + '\n' + li.querySelector('.ne-pb').value.trim()).slice(0, 4000); return false; }
        seen[st.id] = li; return true;
      });
      if (!lis.length) { setMsg(main, 'ne-m', S.t('Nincs mit menteni – jelölj be legalább egy diákot.')); return; }
      setMsg(main, 'ne-m', S.t('Mentés…'), true);
      var chain = Promise.resolve(), done = [];
      lis.forEach(function (li) {
        var o = list[+li.getAttribute('data-i')]; if (!o.s) o = Object.assign({}, o, { s: pick[li.getAttribute('data-i')] });
        var ap = li.querySelector('.ne-pap'), e = evs[o.s.id], apd = (ap && ap.checked) || (!!li.querySelector('.ne-pstu') && !!e); /* a kiválasztott diák meglévő szövege nem íródik felül */
        var body = li.querySelector('.ne-pb').value.trim(), lv = clean(li.querySelector('.ne-plv').value, 60);
        if (apd && e) { body = (e.body + '\n' + body).slice(0, 4000); lv = lv || e.level || ''; }
        chain = chain.then(function () { return saveOne(o.s.id, body, lv, e ? e.visible : false, o.rubric); }).then(function () { done.push(o.s.id); delete dirty[o.s.id]; });
      });
      function after(err) { if (box.id !== 'ne-prev' && rub) rub.saved(done, err); }
      chain.then(function () {
        box.innerHTML = ''; box.__prev = null;
        if (box.id === 'ne-prev') { main.querySelector('#ne-txt').value = ''; delete dirty._d; }
        if (t0 !== tok) return;
        after(false); draw(); setMsg(main, 'ne-m', S.t('✔ {n} értékelés mentve.', { n: lis.length }), true);
      }, function (e) { if (t0 !== tok) return; after(true); draw(); setMsg(main, 'ne-m', (done.length ? S.t('{n} értékelés mentve, a többi nem:', { n: done.length }) + ' ' : '') + errText(e)); });
    }
    /* ---------- 📦 áthelyezés másik tantárgyhoz / 🗑 törlés visszavonással (a régi „átszivárgott” szövegek javítására) ---------- */
    function mvTargets() {
      return [['alt', ALT_LABEL]].concat(ctx.subjects.map(function (x) { return [x.id, subLabel(x)]; })).filter(function (x) {
        return x[0] !== sub && !c.archived && (x[0] === 'alt' ? ctx.owner : ctx.canWrite(x[0]));
      });
    }
    function tName(t) { return t === 'alt' ? S.t('Osztályfőnöki (tantárgy nélkül)') : (ctx.sub[t] || {}).name || '?'; }
    var EVF = ['class_id', 'student_id', 'subject_id', 'school_year', 'period', 'body', 'level', 'visible'];
    function evCopy(e) { var o = {}; EVF.forEach(function (k) { o[k] = e[k] === undefined ? null : e[k]; }); if (rubCol && e.rubric !== undefined && e.rubric !== null) o.rubric = e.rubric; return o; }
    function evIns(o) {
      return q(sb.from('naplo_evaluations').insert(o).select('*')).then(null, function (er) {
        if (o.rubric === undefined || !/rubric|PGRST204|42703/.test(String((er && er.message) || '') + ' ' + ((er && er.code) || ''))) throw er;
        delete o.rubric; return q(sb.from('naplo_evaluations').insert(o).select('*'));
      });
    }
    function tgtLoad(t, ids) {
      var qb = sb.from('naplo_evaluations').select('*').eq('class_id', c.id).eq('school_year', sy).eq('period', per).in('student_id', ids);
      qb = t === 'alt' ? qb.is('subject_id', null) : qb.eq('subject_id', t);
      return q(qb).then(function (r) { var m = {}; (r || []).forEach(function (x) { if ((x.subject_id || 'alt') === t) m[x.student_id] = x; }); return m; });
    }
    /* egy diák szövegének áthelyezése: a célban (ha van) hozzáfűzés vagy felülírás; visszavonáskor minden az eredeti */
    function mvDo(list, t, mode) {
      var undo = [], n = 0;
      return list.reduce(function (p, it) {
        return p.then(function () {
          var e = it.e, ex = it.ex, body = ex && ex.body ? (mode === 'app' ? (ex.body + '\n' + e.body).slice(0, 4000) : e.body) : e.body;
          var lv = ex && mode === 'app' ? (ex.level || e.level || null) : (e.level || null);
          var w = ex ? q(sb.from('naplo_evaluations').update({ body: body, level: lv, visible: ex.visible || e.visible }).eq('id', ex.id).select('id'))
            : evIns({ class_id: c.id, student_id: e.student_id, subject_id: t === 'alt' ? null : t, school_year: sy, period: per, body: body, level: lv, visible: !!e.visible });
          return w.then(function (r) {
            if (!r || !r[0]) throw { code: '42501' };
            var nid = r[0].id, back = evCopy(e);
            undo.push(function () {
              return (ex ? q(sb.from('naplo_evaluations').update({ body: ex.body, level: ex.level || null, visible: !!ex.visible }).eq('id', ex.id)) : q(sb.from('naplo_evaluations').delete().eq('id', nid)))
                .then(function () { return evIns(back); });
            });
            return q(sb.from('naplo_evaluations').delete().eq('id', e.id).select('id'));
          }).then(function () { delete evs[e.student_id]; evDrDrop(e.student_id); n++; });
        });
      }, Promise.resolve()).then(function () { return { n: n, undo: undo }; }, function (er) { er.__undo = undo; er.__n = n; throw er; });
    }
    function mvAfter(res, t, lbl) {
      if (t0 === tok) loadEv().then(draw);
      if (!res.undo.length) return;
      undoBar(lbl, function () { return res.undo.slice().reverse().reduce(function (p, f) { return p.then(f); }, Promise.resolve()); }, function () { if (t0 === tok) loadEv().then(draw); }, { cid: c.id });
    }
    function pickTarget(title, msg) {
      var tg = mvTargets(); if (!tg.length) return Promise.resolve(null);
      return askText(msg, tg[0][0], { title: title, label: S.t('Hová kerüljön?'), options: tg, ok: S.t('Tovább ›') });
    }
    function moveOne(stuId) {
      var e = evs[stuId], s = ctx.stu[stuId]; if (!e || !s) return;
      if (dirty[stuId]) { say(S.t('Ennél a diáknál nem mentett változás van – előbb mentsd vagy töltsd újra az oldalt, aztán helyezd át.')); return; }
      pickTarget(S.t('📦 Áthelyezés másik tantárgyhoz'), S.t('{n} értékelése ({c} karakter) most itt van: {s}. Melyik tantárgyhoz tartozik valójában? (Ugyanez a tanév és időszak.)', { n: s.full_name, c: (e.body || '').length, s: tName(sub) })).then(function (t) {
        if (!t) return;
        return tgtLoad(t, [stuId]).then(function (m) {
          var ex = m[stuId];
          return (ex && ex.body ? dlg({ kind: 'choice', title: S.t('Ott már van szöveg'), msg: S.t('{n} értékelése a(z) {t} alatt már létezik:\n„{b}”\n\nMit tegyek?', { n: s.full_name, t: tName(t), b: ex.body.slice(0, 300) + (ex.body.length > 300 ? '…' : '') }),
            buttons: [{ r: 'app', label: S.t('➕ Hozzáfűzés a meglévőhöz'), primary: true }, { r: 'over', label: S.t('♻️ Felülírás'), danger: true }] }) : Promise.resolve('new')).then(function (mode) {
            if (!mode) return;
            setMsg(main, 'ne-m', S.t('Áthelyezés…'), true);
            return mvDo([{ e: e, ex: ex }], t, mode).then(function (res) {
              setMsg(main, 'ne-m', S.t('✔ Áthelyezve: {n} → {t}.', { n: s.full_name, t: tName(t) }), true);
              mvAfter(res, t, S.t('📦 Áthelyezve: {n} → {t}.', { n: s.full_name, t: tName(t) }));
            });
          });
        });
      }).catch(function (er) { setMsg(main, 'ne-m', errText(er)); if (er && er.__undo) mvAfter({ undo: er.__undo }, '', S.t('📦 Részben áthelyezve.')); });
    }
    function moveAll() {
      var list = stu.map(function (s) { return evs[s.id]; }).filter(function (e) { return e && e.body; });
      if (!list.length) return;
      if (Object.keys(dirty).length) { say(S.t('Nem mentett változások vannak ezen az oldalon – előbb mentsd őket (💾 Összes változás mentése), aztán helyezd át.')); return; }
      pickTarget(S.t('📦 Az összes szöveg áthelyezése'), S.t('{k} diák értékelése van itt: {s} ({y}, {p}). Hová helyezzem át mindet?', { k: list.length, s: tName(sub), y: sy, p: (EVP.filter(function (x) { return x[0] === per; })[0] || ['', per])[1] })).then(function (t) {
        if (!t) return;
        return tgtLoad(t, list.map(function (e) { return e.student_id; })).then(function (m) {
          var conf = list.filter(function (e) { return m[e.student_id] && m[e.student_id].body; }).length;
          var html = '<p>' + esc(S.t('Előnézet – {s} → {t}:', { s: tName(sub), t: tName(t) })) + '</p><ul class="ne-mvl">' + list.map(function (e) {
            var ex = m[e.student_id], st = ctx.stu[e.student_id];
            return '<li><b>' + esc(st ? st.full_name : '?') + '</b> – <q>' + esc(e.body.slice(0, 80)) + (e.body.length > 80 ? '…' : '') + '</q>' + (ex && ex.body ? ' <span class="badge l2">' + esc(S.t('ott már van szöveg')) + '</span>' : '') + '</li>';
          }).join('') + '</ul>' + (conf ? '<p class="nl-msg">' + esc(S.t('{n} diáknál a célban már van szöveg: hozzáfűzzem az áthelyezettet, vagy felülírjam?', { n: conf })) + '</p>' : '') +
            '<p class="muted">' + esc(S.t('Utána bármikor visszavonható (a 30 mp-es sávból, vagy később a „🕘 Műveleteim” listából).')) + '</p>';
          return dlg({ kind: 'choice', title: S.t('📦 Áthelyezés – előnézet'), html: html, buttons: conf ? [{ r: 'app', label: S.t('➕ Áthelyezés, ahol van: hozzáfűzés'), primary: true }, { r: 'over', label: S.t('♻️ Áthelyezés, ahol van: felülírás'), danger: true }]
            : [{ r: 'new', label: S.t('📦 Áthelyezés ({n} diák)', { n: list.length }), primary: true }] }).then(function (mode) {
            if (!mode) return;
            setMsg(main, 'ne-m', S.t('Áthelyezés…'), true);
            return mvDo(list.map(function (e) { return { e: e, ex: m[e.student_id] }; }), t, mode).then(function (res) {
              setMsg(main, 'ne-m', S.t('✔ {n} értékelés áthelyezve → {t}.', { n: res.n, t: tName(t) }), true);
              mvAfter(res, t, S.t('📦 {n} értékelés áthelyezve → {t}.', { n: res.n, t: tName(t) }));
            });
          });
        });
      }).catch(function (er) { setMsg(main, 'ne-m', errText(er)); if (er && er.__undo) mvAfter({ undo: er.__undo }, '', S.t('📦 Részben áthelyezve ({n}).', { n: er.__n })); });
    }
    function rmOne(stuId) {
      var e = evs[stuId], s = ctx.stu[stuId]; if (!e || !s) return;
      ask(S.t('Törlöd {n} értékelését innen: {s}?\n„{b}”', { n: s.full_name, s: tName(sub), b: (e.body || '').slice(0, 200) + ((e.body || '').length > 200 ? '…' : '') }), { danger: true, ok: S.t('🗑 Igen, törlöm'), title: S.t('🗑 Szöveg törlése') }).then(function (ok) {
        if (!ok) return;
        var back = evCopy(e);
        return q(sb.from('naplo_evaluations').delete().eq('id', e.id).select('id')).then(function (r) {
          if (!r || !r.length) throw { code: '42501' };
          delete evs[stuId]; delete dirty[stuId]; evDrDrop(stuId); if (t0 === tok) draw();
          setMsg(main, 'ne-m', S.t('🗑 Törölve: {n} értékelése.', { n: s.full_name }), true);
          undoBar(S.t('🗑 Értékelés törölve: {n} ({s}).', { n: s.full_name, s: tName(sub) }), function () { return evIns(back); }, function () { if (t0 === tok) loadEv().then(draw); }, { cid: c.id });
        });
      }).catch(function (er) { setMsg(main, 'ne-m', errText(er)); });
    }
    /* 📊 táblázat: megjelenítés, másolás, .xlsx */
    function showTable() {
      var x = main.querySelector('#ne-x'); x.innerHTML = loading();
      var gf = per === 'felev' ? '1' : 'ev', term = per === 'felev' ? 'felevi' : per === 'evvege' ? 'evvegi' : '';
      fetchAll(function () { var b = sb.from('naplo_grades').select(GSEL).eq('class_id', c.id); return sid ? b.eq('subject_id', sid) : b; }).then(function (gs) {
        if (t0 !== tok) return;
        gs = gs.filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, gf, c); });
        var head, rows, kinds; /* oszlopfajták (szélességhez): n = név, g = jegyek, a = átlag / szám, t = félévi / év végi, l = szint, e = értékelés */
        if (sid) {
          head = [S.t('Név'), S.t('Jegyek'), S.t('Átlag')].concat(term ? [term === 'felevi' ? S.t('Félévi jegy') : S.t('Év végi jegy')] : []).concat([S.t('Szint'), S.t('Értékelés')]);
          kinds = ['n', 'g', 'a'].concat(term ? ['t'] : []).concat(['l', 'e']);
          rows = stu.map(function (s) {
            var mine = gs.filter(function (g) { return g.student_id === s.id; }), ev = mine.filter(function (g) { return g.kind === 'evkozi'; }).sort(byDate);
            var st = gStats(ev), tg = term ? mine.filter(function (g) { return g.kind === term; })[0] : null, e = evs[s.id] || {};
            return [s.full_name, ev.map(function (g) { return g.value ? String(g.value) : (TEXTGM[g.text_grade] || [0, 0, '?'])[2]; }).join(' '), st.avg == null ? '' : r2(st.avg)]
              .concat(term ? [tg ? (tg.value ? String(tg.value) : tgFull(tg.text_grade)) : ''] : []).concat([e.level || '', e.body || '']);
          });
        } else {
          var used = ctx.subjects.filter(function (su) { return gs.some(function (g) { return g.subject_id === su.id; }); });
          head = [S.t('Név')].concat(used.map(function (su) { return su.name + ' ' + S.t('átlag'); })).concat([S.t('Szint'), S.t('Értékelés')]);
          kinds = ['n'].concat(used.map(function () { return 'a'; })).concat(['l', 'e']);
          rows = stu.map(function (s) {
            var e = evs[s.id] || {};
            return [s.full_name].concat(used.map(function (su) { var a = gStats(gs.filter(function (g) { return g.kind === 'evkozi' && g.student_id === s.id && g.subject_id === su.id; })).avg; return a == null ? '' : r2(a); })).concat([e.level || '', e.body || '']);
          });
        }
        var all = [head].concat(rows), perN = (EVP.filter(function (p) { return p[0] === per; })[0] || ['', ''])[1];
        x.innerHTML = '<section class="card pad ne-tbl"><h2>' + S.t('📊 Excel-tábla') + ' <small class="muted">' + esc(c.name + ' · ' + subName + ' · ' + sy + ' · ' + perN) + '</small></h2>' +
          '<p class="row"><button type="button" class="btn primary" id="ne-copy">' + S.t('📋 Az egész tábla másolása') + '</button> <button type="button" class="btn" id="ne-copyb">' + S.t('📋 Csak az értékelések oszlopa') + '</button> <button type="button" class="btn" id="ne-dl">' + S.t('⬇ Letöltés (.xlsx)') + '</button> <button type="button" class="btn" id="ne-xc">' + S.t('✖ Bezárás') + '</button></p>' +
          '<p class="muted">' + S.t('Másolás után a KRÉTÁban vagy az Excelben kattints az első cellába, és illeszd be (Ctrl+V). Egy cellát is kijelölhetsz és másolhatsz a táblából.') + '</p>' +
          '<div class="ne-scroll"><table class="nl-tbl ne-xt"><thead><tr>' + head.map(function (h, i) { return '<th scope="col" class="ne-k' + kinds[i] + '">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (v, i) { return '<td class="ne-k' + kinds[i] + (kinds[i] === 'e' ? ' ne-wrap' : '') + '">' + (typeof v === 'number' ? esc(fmtAvg(v)) : esc(v).replace(/\n/g, '<br>')) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div><p class="nl-msg" id="ne-cm" role="status"></p></section>';
        function copy(txt) {
          var done = function () { setMsg(x, 'ne-cm', S.t('✔ Kimásolva – most illeszd be a KRÉTÁba / Excelbe (Ctrl+V).'), true); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fb); else fb();
          function fb() { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { setMsg(x, 'ne-cm', S.t('A másolás nem sikerült – jelöld ki a táblát egérrel, és másold ki.')); } document.body.removeChild(t); }
        }
        x.querySelector('#ne-copy').addEventListener('click', function () { copy(tsvOf(all.map(function (r) { return r.map(function (v) { return typeof v === 'number' ? fmtAvg(v) : v; }); }))); });
        x.querySelector('#ne-copyb').addEventListener('click', function () { copy(tsvOf(rows.map(function (r) { return [r[r.length - 1]]; }))); });
        x.querySelector('#ne-dl').addEventListener('click', function () {
          /* oszlopszélesség (karakterben) a fajta és a tartalom szerint, értelmes alsó és felső korláttal */
          var LIM = { n: [18, 40], g: [16, 40], a: [10, 18], t: [16, 26], l: [16, 30], e: [80, 80] };
          var w = head.map(function (h, i) {
            var k = LIM[kinds[i]] || [12, 30], mx = String(h).length;
            rows.forEach(function (r) { var v = r[i] == null ? '' : typeof r[i] === 'number' ? fmtAvg(r[i]) : String(r[i]); mx = Math.max(mx, v.split('\n')[0].length); });
            return Math.min(k[1], Math.max(k[0], mx + 2));
          });
          blobDownload('ertekeles-' + fileSafe(c.name) + '-' + fileSafe(subName) + '-' + sy.replace('/', '-') + '-' + per + '.xlsx', xlsxBlob(subName, all, w));
        });
        x.querySelector('#ne-xc').addEventListener('click', function () { x.innerHTML = ''; });
        x.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }).catch(function (e) { x.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    }
    /* 📋 szempontsoros (rubrikás) értékelés: sablon → diákonként kategóriánként egy szint → összeálló szöveg + összesítés */
    var rub = null;
    function rubricUI() {
      var box = main.querySelector('#ne-r'), RL = TEXTG.map(function (t) { return t[0]; }), RV = { kivalo: 4, jol: 3, megfelelt: 2, felzarkozas: 1 };
      var RC = { kivalo: 'g5', jol: 'g4', megfelelt: 'g3', felzarkozas: 'g1' };
      var own = [], tbl = null /* null: még nem tudjuk; false: nincs naplo_rubrics tábla (naplo-12.sql) */, sel = {}, edit = null;
      var skey = 'naplo.rub', st = S.store.get(skey, {}) || {}, my = st[c.id + '|' + sid] || {};
      /* 🎨 a sablonom szerinti alapértékek (forma, keresztnév), ha ennél a tantárgynál még nem választottam */
      var TR = tplMe(c.id).rub, sty = (my.s || TR.s) === 'folyo' ? 'folyo' : 'bek', withName = my.n != null ? !!my.n : !!TR.n, rt = '';
      var term = per === 'felev' ? 'felevi' : per === 'evvege' ? 'evvegi' : '', curYear = sy === sy0;
      var students = stuFor(ctx, sid), y = gradeYear(c);
      /* 🅼 kiv / jó / mgf / gyt / nfm skálájú tantárgy (naplo-14.sql): a sablon 4 szintje kiv / jó / mgf / nfm néven jelenik meg,
       * az összesítés 5 szintű (a kategóriák átlagából; a vegyes mgf / nfm eredmény „gyt”), és a tanár bármelyiket választhatja */
      var sc = scaleOf(sid), m5 = isMsc(sc), LV5 = { kivalo: 'm_kiv', jol: 'm_jo', megfelelt: 'm_mgf', felzarkozas: sc === TEXTG5_4 ? 'm_gyt' : 'm_nfm' };
      function lvShort(k) { return tgShort(m5 ? LV5[k] : k); }
      function lvName(k) { return tgFull(m5 ? LV5[k] : k); }
      function okO(o) { return !!o && sc.some(function (t) { return t[0] === o; }); }
      function all() { return RUBRICS.concat(own); }
      function tplOf(id) { return all().filter(function (t) { return t.id === id; })[0] || null; }
      function remember() { st = S.store.get(skey, {}) || {}; st[c.id + '|' + sid] = { t: rt, s: sty, n: withName ? 1 : 0 }; S.store.set(skey, st); }
      function fits(t) {
        var sn = nrmName(subName), ts = nrmName(t.subject || '');
        var subOk = t.builtin ? /enek/.test(sn) : !!ts && (sn.indexOf(ts) >= 0 || ts.indexOf(sn) >= 0);
        return subOk && (!t.grade || t.grade === y);
      }
      function pickDefault() {
        if (my.t && tplOf(my.t)) return my.t;
        var used = {}; Object.keys(evs).forEach(function (k) { var r = evs[k].rubric; if (r && r.t && tplOf(r.t)) used[r.t] = (used[r.t] || 0) + 1; });
        var u = Object.keys(used).sort(function (a, b) { return used[b] - used[a]; })[0]; if (u) return u;
        var sn = nrmName(subName), tm = TR.map.filter(function (x) { return sn.indexOf(nrmName(x.m)) >= 0 && tplOf(x.r); })[0];
        if (tm) return tm.r;
        var f = own.filter(fits)[0] || RUBRICS.filter(fits)[0];
        return f ? f.id : '';
      }
      /* a mentett választások (naplo_evaluations.rubric: { t: sablon, n: név, c: { kategóriaindex: szint }, o: felülírt összesítés,
       * k: [kategórianevek] – újabb mentéseknél }) leképezése egy sablonra: ugyanarra a sablonra (k nélkül) index szerint, másik
       * sablonra (vagy ha a kategóriák azóta átrendeződtek) kategórianév szerint – kis- és nagybetű, ékezet nem számít */
      function nk(x) { return nrmName(String(x || '').slice(0, 60)).replace(/\s+/g, ' ').trim(); }
      function mapSaved(r, t) {
        if (!r || !r.t || !r.c || typeof r.c !== 'object' || !t) return null;
        var keys = Object.keys(r.c).filter(function (i) { return /^\d{1,2}$/.test(i) && RV[r.c[i]]; }), cs = {}, miss = 0;
        var src = Array.isArray(r.k) ? r.k : r.t === t.id ? null : (tplOf(r.t) || { cats: null }).cats;
        if (src && !Array.isArray(r.k)) src = src.map(function (k) { return k.name; });
        var at = {}; t.cats.forEach(function (k, j) { var n = nk(k.name); if (!(n in at)) at[n] = j; });
        keys.forEach(function (i) {
          if (!src) { if (r.t === t.id && +i < t.cats.length) cs[i] = r.c[i]; else miss++; return; }
          var j = at[nk(src[+i])]; if (j != null && src[+i] != null) cs[j] = r.c[i]; else miss++;
        });
        var any = Object.keys(cs).length;
        return { c: cs, o: any && okO(r.o) ? r.o : '', lost: keys.length > 0 && !any, part: any > 0 && miss > 0 };
      }
      function savedOf(t, sId) { var e = evs[sId], m = e && mapSaved(e.rubric, t); return m && !m.lost ? m : { c: {}, o: '' }; }
      function cur(sId) {
        var m = sel[rt] = sel[rt] || {};
        if (!m[sId]) { var b = savedOf(tplOf(rt), sId); m[sId] = { c: JSON.parse(JSON.stringify(b.c)), o: b.o || '' }; }
        return m[sId];
      }
      function sameSel(a, b) {
        function n(x) { var c = (x && x.c) || {}, o = {}; Object.keys(c).sort().forEach(function (i) { if (c[i]) o[i] = c[i]; }); return JSON.stringify([o, (x && x.o) || '']); }
        return n(a) === n(b);
      }
      /* a mentetthez képest megváltozott választások: { sablon: { diák: választás } } */
      function changed() {
        var out = {};
        Object.keys(sel).forEach(function (tid) {
          var t = tplOf(tid); if (!t) return;
          Object.keys(sel[tid] || {}).forEach(function (sId) { if (!sameSel(sel[tid][sId], savedOf(t, sId))) (out[tid] = out[tid] || {})[sId] = sel[tid][sId]; });
        });
        return out;
      }
      function sug(x, t) {
        var n = 0, sum = 0; t.cats.forEach(function (k, i) { if (x.c[i]) { n++; sum += RV[x.c[i]]; } });
        if (!n) return '';
        if (m5) { var a = sum / n; return a >= 3.5 - 1e-9 ? 'm_kiv' : a >= 2.5 - 1e-9 ? 'm_jo' : a >= 1.75 - 1e-9 ? 'm_mgf' : a >= 1.25 - 1e-9 ? 'm_gyt' : 'm_nfm'; }
        var v = Math.floor(sum / n + 0.5 + 1e-9); /* kerekítés, döntetlennél a jobb szint */
        return RL[4 - v];
      }
      function overall(x, t) { return x.o || sug(x, t); }
      function filled(x, t) { return t.cats.filter(function (k, i) { return x.c[i]; }).length; }
      function given(s) { var p = String(s.full_name || '').trim().split(/\s+/); return p.length > 1 ? p.slice(1).join(' ') : p[0] || ''; }
      /* a szöveg: kategóriánként egy bekezdés („Kategória: mondatok”), vagy folyó szöveg; a mondatokat nem írjuk át */
      function compose(s, x, t) {
        var parts = [];
        t.cats.forEach(function (k, i) { var l = x.c[i], m = l && k.d[l] || []; if (m.length) parts.push([k.name, m.join(' ')]); });
        if (!parts.length) return '';
        var nm = withName ? given(s) : '';
        if (sty === 'folyo') return (nm ? nm + ': ' : '') + parts.map(function (p) { return p[1]; }).join(' ');
        return (nm ? nm + ':\n' : '') + parts.map(function (p) { return p[0] + ': ' + p[1]; }).join('\n');
      }
      function lvBtns(on, i) {
        return TEXTG.map(function (g, j) {
          var gs = gtSty(m5 ? LV5[g[0]] : g[0], sid ? tplSub(sid) : tplMe(c.id));
          return '<button type="button" class="nl-gb ne-lb ' + RC[g[0]] + (gs ? ' gtc' : '') + (on === g[0] ? ' on' : '') + '" data-lv="' + g[0] + '" aria-pressed="' + (on === g[0]) + '"' + gs + ' title="' + esc(lvName(g[0]) + ' (' + (j + 1) + ')') + '">' + esc(lvShort(g[0])) + '</button>';
        }).join('');
      }
      function rowHtml2(s, t) {
        var x = cur(s.id), ev = evs[s.id], r = ev && ev.rubric;
        return '<li class="card pad ne-rrow" data-s="' + s.id + '"><div class="ne-rhd"><b>' + esc(s.full_name) + '</b> <small class="muted ne-rinfo"></small>' +
          (r && r.t && r.t !== rt ? ' <small class="badge" title="' + esc(S.t('A mentett értékelés egy másik sablonnal készült.')) + '">' + esc(S.t('mentve: {n}', { n: r.n || '?' })) + '</small>' : '') +
          '<span class="ne-rfast"><small class="muted">' + S.t('minden kategória:') + '</small> ' + TEXTG.map(function (g) { return '<button type="button" class="btn sm" data-r="rowall" data-lv="' + g[0] + '" title="' + esc(S.t('{n}: minden kategória – {l}', { n: s.full_name, l: lvName(g[0]) })) + '">' + esc(lvShort(g[0])) + '</button>'; }).join('') + '</span></div>' +
          helpHtml(s.id) + '<div class="ne-rcs">' + t.cats.map(function (k, i) {
            return '<div class="ne-rc" role="group" data-i="' + i + '" aria-label="' + esc(s.full_name + ' – ' + k.name) + '"><span class="ne-rcn">' + esc(k.name) + '</span><div class="ne-rbs">' + lvBtns(x.c[i], i) + '</div></div>';
          }).join('') + '</div>' +
          '<div class="row ne-rov"><label class="nl-f nl-sm"><span>' + S.t('Összesített minősítés') + '</span><select class="ne-ro2" aria-label="' + esc(S.t('{n}: összesített minősítés', { n: s.full_name })) + '"></select></label>' +
          (term && curYear ? ' <button type="button" class="btn sm" data-r="term1" title="' + esc(term === 'felevi' ? S.t('A félévi minősítés oldalára visz, ezzel a javaslattal előtöltve') : S.t('Az év végi minősítés oldalára visz, ezzel a javaslattal előtöltve')) + '">' + (term === 'felevi' ? S.t('➡️ Félévi minősítésbe') : S.t('➡️ Év végi minősítésbe')) + '</button>' : '') + '</div></li>';
      }
      function paint(li, t) {
        var sId = li.getAttribute('data-s'), x = cur(sId), sg = sug(x, t), n = filled(x, t);
        [].forEach.call(li.querySelectorAll('.ne-rc'), function (g) {
          var v = x.c[g.getAttribute('data-i')] || '';
          [].forEach.call(g.querySelectorAll('.ne-lb'), function (b) { var on = b.getAttribute('data-lv') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        });
        var so = li.querySelector('.ne-ro2');
        so.innerHTML = '<option value="">' + esc(sg ? S.t('javasolt: {l}', { l: tgFull(sg) }) : S.t('– (még nincs választás)')) + '</option>' +
          sc.map(function (g) { return '<option value="' + g[0] + '"' + (x.o === g[0] ? ' selected' : '') + '>' + esc(g[3] || g[1]) + '</option>'; }).join('');
        li.querySelector('.ne-rinfo').textContent = S.t('{n} / {m} kategória', { n: n, m: t.cats.length }) + (overall(x, t) ? ' · ' + tgShort(overall(x, t)) + (x.o ? ' ' + S.t('(felülírva)') : '') : '');
        li.classList.toggle('has', n > 0); li.classList.toggle('full', n === t.cats.length);
        var tb = li.querySelector('[data-r="term1"]'); if (tb) tb.disabled = !overall(x, t);
        foot(t);
      }
      function foot(t) {
        var n = students.filter(function (s) { return filled(cur(s.id), t); }).length;
        var pv = box.querySelector('#ne-rpv'), tm = box.querySelector('#ne-rterm');
        if (pv) { pv.disabled = !n; pv.textContent = S.t('👀 Szöveg összeállítása – előnézet ({n} diák)', { n: n }); }
        if (tm) { tm.disabled = !n; tm.textContent = (term === 'felevi' ? S.t('➡️ Összesítések a félévi minősítésbe ({n})', { n: n }) : S.t('➡️ Összesítések az év végi minősítésbe ({n})', { n: n })); }
      }
      function tplOpts() {
        function o(t) { return '<option value="' + esc(t.id) + '"' + (t.id === rt ? ' selected' : '') + '>' + esc(t.name + (fits(t) ? ' ★' : '')) + '</option>'; }
        return '<option value="">' + esc(S.t('– válassz sablont –')) + '</option><optgroup label="' + esc(S.t('Beépített sablonok')) + '">' + RUBRICS.map(o).join('') + '</optgroup>' +
          (own.length ? '<optgroup label="' + esc(S.t('Saját sablonjaim')) + '">' + own.map(o).join('') + '</optgroup>' : '');
      }
      function render() {
        var w = box.querySelector('#ne-rw'); if (!w) return;
        if (edit) { renderEditor(w); return; }
        var t = tplOf(rt);
        w.innerHTML = '<div class="nl-bar ne-rbar"><label class="nl-f nl-sm"><span>' + S.t('Sablon (szempontsor)') + '</span><select id="ne-rt">' + tplOpts() + '</select></label>' +
          '<label class="nl-f nl-sm"><span>' + S.t('A szöveg formája') + '</span><select id="ne-rs"><option value="bek"' + (sty === 'bek' ? ' selected' : '') + '>' + S.t('kategóriánként bekezdés') + '</option><option value="folyo"' + (sty === 'folyo' ? ' selected' : '') + '>' + S.t('folyó szöveg (kategórianevek nélkül)') + '</option></select></label>' +
          '<label class="nl-chk"><input type="checkbox" id="ne-rn"' + (withName ? ' checked' : '') + '> ' + S.t('a diák keresztnevével kezdődjön') + '</label></div>' +
          '<p class="row ne-rtb">' + (t ? '<button type="button" class="btn sm" data-r="copy">' + S.t('📄 Másolat szerkesztéshez') + '</button>' + (t.own ? ' <button type="button" class="btn sm" data-r="edit">' + S.t('✏️ Sablon szerkesztése') + '</button> <button type="button" class="btn sm nl-danger" data-r="del">' + S.t('🗑 Sablon törlése') + '</button>' : '') : '') +
          ' <button type="button" class="btn sm" data-r="new">' + S.t('➕ Új saját sablon') + '</button></p>' + msgBox('ne-rm') + '<p class="nl-msg" id="ne-rlost" role="note" hidden></p>' +
          (rubCol ? '' : '<p class="nl-msg">' + S.t('ℹ️ A kattintásaidat (melyik kategóriában melyik szint) a szerver még nem tudja eltárolni – most csak a kész szöveg és az összesítés mentődik. A választások megőrzéséhez futtatni kell a supabase/naplo-12.sql fájlt (szólj a napló üzemeltetőjének).') + '</p>') +
          (!t ? '<p class="muted">' + S.t('Válassz egy sablont – vagy készíts sajátot (➕ Új saját sablon).') + '</p>' : !students.length ? '<p class="muted">' + S.t('Ennek a tantárgynak még nincs diákja.') + '</p>' :
            '<p class="muted nl-hint nl-kbd">' + (m5 ? S.t('Kattints a szintekre (kiv = kiválóan megfelelt, jó = jól megfelelt, mgf = megfelelt, nfm = nem felelt meg). Az összesítés a kategóriák átlagából készül; ha az eredmény az mgf és az nfm közé esik, a javaslat „gyt – Gyengén teljesített” – az összesített minősítést kézzel is választhatod. ⌨️ Egy kategóriába kattintva az 1–4 billentyű is választ, és a következő kategóriára ugrik; 0 vagy Delete: törlés.') :
              S.t('Kattints a szintekre (K = kiválóan, J = jól, M = megfelelően teljesített, F = felzárkóztatásra szorul). ⌨️ Egy kategóriába kattintva az 1–4 billentyű is választ, és a következő kategóriára ugrik; 0 vagy Delete: törlés.')) + '</p>' +
            '<p class="row ne-rall"><b>' + S.t('Mindenkinek, minden kategória:') + '</b> ' + TEXTG.map(function (g) { return '<button type="button" class="btn sm" data-r="all" data-lv="' + g[0] + '" title="' + esc(lvName(g[0])) + '">' + esc(lvShort(g[0])) + '</button>'; }).join('') +
            ' <button type="button" class="btn sm" data-r="clear">' + S.t('🧹 Választások törlése') + '</button></p>' +
            '<ul class="nl-slist ne-rlist">' + students.map(function (s) { return rowHtml2(s, t); }).join('') + '</ul>' +
            '<p class="row ne-rft"><button type="button" class="btn primary" id="ne-rpv"></button>' + (term && curYear ? ' <button type="button" class="btn" id="ne-rterm"></button>' : '') + '</p>' +
            '<div id="ne-rprev" class="ne-pbox"></div>');
        if (t) [].forEach.call(w.querySelectorAll('.ne-rrow'), function (li) { paint(li, t); });
        lostNote(t);
      }
      /* ha egy másik sablonnal mentett választás ebbe a sablonba nem (vagy csak részben) képezhető le, szólunk */
      function lostNote(t) {
        var nb = box.querySelector('#ne-rlost'); if (!nb) return;
        var lost = {}, part = {};
        if (t) students.forEach(function (s) {
          var r = evs[s.id] && evs[s.id].rubric; if (!r || !r.t || r.t === t.id && !Array.isArray(r.k)) return;
          var m = mapSaved(r, t), nm = r.n || (tplOf(r.t) || {}).name || '?'; if (!m) return;
          if (m.lost) lost[nm] = 1; else if (m.part) part[nm] = 1;
        });
        var tx = Object.keys(lost).map(function (n) { return S.t('A(z) „{n}” sablonnal mentett választások ebben a sablonban nem jeleníthetők meg – a mentett szöveg megmaradt.', { n: n }); })
          .concat(Object.keys(part).map(function (n) { return S.t('A(z) „{n}” sablonnal mentett választások közül azok a kategóriák, amelyek ebben a sablonban nincsenek meg, nem jelennek meg – a mentett szöveg megmaradt.', { n: n }); }));
        nb.hidden = !tx.length; nb.textContent = tx.length ? '⚠️ ' + tx.join(' ') : '';
      }
      /* a még nem mentett választások piszkozata a böngészőben (újratöltés, a félévi oldalra átlépés után is megmaradnak) */
      var dkey = c.id + '|' + sid + '|' + sy + '|' + per;
      function drafts() { var d = S.store.get('naplo.rubd', {}); return d && typeof d === 'object' ? d : {}; }
      /* csak a mentetthez képest megváltozott választások kerülnek a piszkozatba; ha nincs ilyen, a piszkozat törlődik */
      function draftSave() {
        var ch = changed();
        if (!Object.keys(ch).length) { draftDrop(); return; }
        var d = drafts(); d[dkey] = { at: Date.now(), sel: ch };
        Object.keys(d).sort(function (a, b) { return (d[b].at || 0) - (d[a].at || 0); }).slice(20).forEach(function (k) { delete d[k]; });
        S.store.set('naplo.rubd', d);
      }
      function draftDrop() { var d = drafts(); if (d[dkey]) { delete d[dkey]; S.store.set('naplo.rubd', d); } }
      function draftLoad() {
        var d = drafts()[dkey], n = 0; if (!d || !d.sel || typeof d.sel !== 'object') return 0;
        Object.keys(d.sel).forEach(function (t) {
          var m = d.sel[t]; if (!m || typeof m !== 'object') return;
          Object.keys(m).forEach(function (s) {
            var x = m[s]; if (!x || typeof x.c !== 'object') return;
            var cs = {}; Object.keys(x.c).forEach(function (i) { if (/^\d{1,2}$/.test(i) && RV[x.c[i]]) cs[i] = x.c[i]; });
            (sel[t] = sel[t] || {})[s] = { c: cs, o: okO(x.o) ? x.o : '' };
          });
        });
        /* ami azóta már mentve van (pl. más lapon, vagy a mentés után maradt régi piszkozat), az nem „mentetlen” */
        var ch = changed(); Object.keys(ch).forEach(function (t) { n += Object.keys(ch[t]).length; });
        if (!n) draftDrop(); else draftSave();
        return n;
      }
      function touch() { draftSave(); }
      function goTerm(list) {
        var t = tplOf(rt); if (!t) return;
        var v = list.map(function (s) { var o = overall(cur(s.id), t); return o ? s.id + '.' + o : ''; }).filter(Boolean);
        if (!v.length) return;
        draftSave(); guard = null;
        location.hash = base.replace(/\/ertekeles$/, '') + '/jegy/' + term + '?t=' + sid + '&jav=' + encodeURIComponent(v.join(','));
      }
      /* a mentendő választás; a kategórianevek is (k), hogy átrendezés / másik sablon után is jó helyre kerüljön – a 4000 bájtos korláton belül */
      function rubOf(t, cs, o) {
        var r = { t: t.id, n: t.name.slice(0, 120), c: cs, o: o || '', k: t.cats.map(function (k) { return k.name.slice(0, 60); }) };
        if (unescape(encodeURIComponent(JSON.stringify(r))).length > 3900) delete r.k;
        return r;
      }
      function preview() {
        var t = tplOf(rt), pb = box.querySelector('#ne-rprev'); if (!t || !pb) return;
        var list = students.filter(function (s) { return filled(cur(s.id), t); }).map(function (s) {
          var x = cur(s.id), n = filled(x, t), o = overall(x, t), cs = {};
          Object.keys(x.c).forEach(function (i) { if (+i < t.cats.length && x.c[i]) cs[i] = x.c[i]; });
          return { s: s, body: compose(s, x, t).slice(0, 4000), level: o ? tgFull(o).slice(0, 60) : '', rows: sty === 'folyo' ? 5 : t.cats.length + 2,
            note: n < t.cats.length ? S.t('⚠ {k} kategória kitöltetlen – kimarad a szövegből', { k: t.cats.length - n }) : '',
            rubric: rubOf(t, cs, x.o) };
        });
        pb.__prev = list;
        pb.innerHTML = '<h3>' + S.t('👀 Az összeállított szöveg – javíthatsz bele, aztán mentsd') + '</h3>' +
          '<p class="muted">' + S.t('A „Szint / haladás” mezőbe az összesített minősítés kerül (a kategóriák átlaga, kerekítve; döntetlennél a jobb) – ezt is átírhatod.') + '</p>' + prevList(list);
        pb.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      function setLv(li, i, lv) {
        var t = tplOf(rt), x = cur(li.getAttribute('data-s'));
        if (lv) x.c[i] = lv; else delete x.c[i];
        touch(); paint(li, t);
      }
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button'); if (!b || !box.contains(b)) return;
        var a = b.getAttribute('data-r'), t = tplOf(rt), li = b.closest('.ne-rrow');
        if (b.classList.contains('ne-lb')) {
          var g = b.closest('.ne-rc'), i = g.getAttribute('data-i'), x = cur(li.getAttribute('data-s')), lv = b.getAttribute('data-lv');
          setLv(li, i, x.c[i] === lv ? '' : lv);
        } else if (a === 'rowall' && t) { var xr = cur(li.getAttribute('data-s')); t.cats.forEach(function (k, j) { xr.c[j] = b.getAttribute('data-lv'); }); touch(); paint(li, t); }
        else if (a === 'all' && t) {
          var any = students.some(function (s) { return filled(cur(s.id), t); });
          gate(any, S.t('Mindenkinél minden kategória „{l}” lesz – a mostani választások felülíródnak. Folytatod?', { l: lvName(b.getAttribute('data-lv')) }), { ok: S.t('✔ Igen, mindenkinél') }).then(function (ok) {
            if (!ok) return;
            students.forEach(function (s) { var x2 = cur(s.id); t.cats.forEach(function (k, j) { x2.c[j] = b.getAttribute('data-lv'); }); });
            touch(); render();
          });
        } else if (a === 'clear' && t) {
          ask(S.t('Törlöd az összes választást ennél a sablonnál? (A már mentett értékeléseket nem törli.)'), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (!ok) return; sel[rt] = {}; touch(); render(); });
        } else if (a === 'term1' && li) goTerm(students.filter(function (s) { return s.id === li.getAttribute('data-s'); }));
        else if (b.id === 'ne-rterm') goTerm(students);
        else if (b.id === 'ne-rpv') preview();
        else if (a === 'copy' && t) { edit = { id: null, name: (t.name + ' ' + S.t('(saját)')).slice(0, 120), grade: t.grade || null, subject: t.subject || '', cats: JSON.parse(JSON.stringify(t.cats)) }; render(); }
        else if (a === 'edit' && t && t.own) { edit = { id: t.id, name: t.name, grade: t.grade || null, subject: t.subject || '', cats: JSON.parse(JSON.stringify(t.cats)) }; render(); }
        else if (a === 'new') { edit = { id: null, name: '', grade: y || null, subject: subName, cats: [{ name: '', d: { kivalo: [], jol: [], megfelelt: [], felzarkozas: [] } }] }; render(); }
        else if (a === 'del' && t && t.own) {
          ask(S.t('Biztosan törlöd a(z) „{n}” sablont? A vele már megírt értékelések szövege megmarad.', { n: t.name }), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
            if (!ok) return;
            busy(b, true);
            q(sb.from('naplo_rubrics').delete().eq('id', t.id).select('id')).then(function () {
              own = own.filter(function (o) { return o.id !== t.id; }); rt = ''; remember(); render(); setMsg(box, 'ne-rm', S.t('🗑 A sablon törölve.'), true);
            }, function (e) { busy(b, false); setMsg(box, 'ne-rm', errText(e)); });
          });
        } else if (edit) edClick(b, a);
      });
      box.addEventListener('change', function (ev) {
        var el = ev.target;
        if (el.id === 'ne-rt') { rt = el.value; remember(); render(); }
        else if (el.id === 'ne-rs') { sty = el.value === 'folyo' ? 'folyo' : 'bek'; remember(); }
        else if (el.id === 'ne-rn') { withName = el.checked; remember(); }
        else if (el.classList.contains('ne-ro2')) { var li = el.closest('.ne-rrow'); cur(li.getAttribute('data-s')).o = el.value; touch(); paint(li, tplOf(rt)); }
      });
      box.addEventListener('keydown', function (ev) {
        var g = ev.target.closest && ev.target.closest('.ne-rc'); if (!g || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var k = ev.key, li = g.closest('.ne-rrow'), i = g.getAttribute('data-i'), lv = /^[1-4]$/.test(k) ? RL[+k - 1] : k === '0' || k === 'Delete' || k === 'Backspace' ? '' : null;
        if (lv === null) return;
        ev.preventDefault(); setLv(li, i, lv);
        var gs = [].slice.call(box.querySelectorAll('.ne-rc')), nx = lv ? gs[gs.indexOf(g) + 1] : g;
        if (nx) { var fb = nx.querySelector('.ne-lb.on') || nx.querySelector('.ne-lb'); fb.focus(); }
      });
      /* ✏️ sablonszerkesztő: név, évfolyam, tantárgy; kategóriák (átnevezés, sorrend, törlés, új), szintenként a mondatok (egy sor = egy mondat) */
      function edRead() {
        var w = box.querySelector('.ne-red'); if (!w || !edit) return;
        edit.name = clean(w.querySelector('#ne-en').value, 120); edit.subject = clean(w.querySelector('#ne-es').value, 80);
        edit.grade = +w.querySelector('#ne-eg').value || null;
        edit.cats = [].map.call(w.querySelectorAll('.ne-ec'), function (li) {
          var d = {}; RL.forEach(function (l) { d[l] = li.querySelector('.ne-ecl[data-lv="' + l + '"]').value.split('\n').map(function (x) { return clean(x, 600); }).filter(Boolean); });
          return { name: clean(li.querySelector('.ne-ecn').value, 120), d: d };
        });
      }
      function renderEditor(w) {
        w.innerHTML = '<section class="ne-red"><h3>' + (edit.id ? S.t('✏️ Saját sablon szerkesztése') : S.t('➕ Új saját sablon')) + '</h3>' +
          '<div class="nl-bar"><label class="nl-f nl-wide"><span>' + S.t('A sablon neve') + '</span><input id="ne-en" maxlength="120" value="' + esc(edit.name) + '" placeholder="' + esc(S.t('pl. Ének-zene – 2. évfolyam')) + '"></label>' +
          '<label class="nl-f nl-sm"><span>' + S.t('Évfolyam') + '</span><select id="ne-eg"><option value="">' + S.t('bármelyik') + '</option>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(function (n) { return '<option value="' + n + '"' + (edit.grade === n ? ' selected' : '') + '>' + S.t('{n}. évfolyam', { n: n }) + '</option>'; }).join('') + '</select></label>' +
          '<label class="nl-f nl-sm"><span>' + S.t('Tantárgy') + '</span><input id="ne-es" maxlength="80" value="' + esc(edit.subject || '') + '"></label></div>' +
          '<p class="muted">' + S.t('Minden kategóriánál a négy szint mondatai: egy sor = egy mondat. Az értékelésben a kiválasztott szint mondatai kerülnek a szövegbe, változtatás nélkül.') + '</p>' +
          '<ol class="nl-slist ne-ecs">' + edit.cats.map(function (k, i) {
            return '<li class="card pad ne-ec" data-i="' + i + '"><div class="row ne-ech"><label class="nl-f nl-wide"><span>' + S.t('{n}. kategória neve', { n: i + 1 }) + '</span><input class="ne-ecn" maxlength="120" value="' + esc(k.name) + '" placeholder="' + esc(S.t('pl. Éneklés és hallásfejlesztés')) + '"></label>' +
              '<span class="ne-ecb"><button type="button" class="btn sm" data-r="eup"' + (i ? '' : ' disabled') + ' title="' + esc(S.t('feljebb')) + '">⬆</button><button type="button" class="btn sm" data-r="edn"' + (i < edit.cats.length - 1 ? '' : ' disabled') + ' title="' + esc(S.t('lejjebb')) + '">⬇</button>' +
              '<button type="button" class="btn sm nl-danger" data-r="edel"' + (edit.cats.length > 1 ? '' : ' disabled') + '>' + S.t('🗑 Kategória törlése') + '</button></span></div>' +
              '<div class="ne-ecg">' + TEXTG.map(function (g) {
                return '<label class="nl-f"><span>' + esc(g[2] + ' – ' + g[1]) + '</span><textarea class="nl-edta ne-ecl" data-lv="' + g[0] + '" rows="3" maxlength="3000">' + esc((k.d[g[0]] || []).join('\n')) + '</textarea></label>';
              }).join('') + '</div></li>';
          }).join('') + '</ol>' +
          '<p><button type="button" class="btn" data-r="eadd"' + (edit.cats.length >= 12 ? ' disabled' : '') + '>' + S.t('➕ Új kategória') + '</button></p>' +
          '<div class="nl-save"><button type="button" class="btn primary nl-big" data-r="esave">' + S.t('💾 Sablon mentése') + '</button> <button type="button" class="btn" data-r="ecancel">' + S.t('Mégse') + '</button>' + msgBox('ne-em') + '</div></section>';
        var f = w.querySelector('#ne-en'); if (f && !edit.name) f.focus();
      }
      function edClick(b, a) {
        var li = b.closest('.ne-ec'), i = li ? +li.getAttribute('data-i') : -1;
        if (a === 'ecancel') { ask(S.t('Elveted a sablon módosításait?'), { ok: S.t('🗑 Igen, elvetem') }).then(function (ok) { if (ok) { edit = null; render(); } }); return; }
        if (a === 'esave') { edSave(b); return; }
        edRead();
        if (a === 'eadd' && edit.cats.length < 12) edit.cats.push({ name: '', d: { kivalo: [], jol: [], megfelelt: [], felzarkozas: [] } });
        else if (a === 'edel' && edit.cats.length > 1) {
          ask(S.t('Törlöd a(z) „{n}” kategóriát?', { n: edit.cats[i].name || (i + 1) + '.' }), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (!ok || !edit) return; edit.cats.splice(i, 1); renderEditor(box.querySelector('#ne-rw')); });
          return;
        }
        else if (a === 'eup' && i > 0) edit.cats.splice(i - 1, 0, edit.cats.splice(i, 1)[0]);
        else if (a === 'edn' && i < edit.cats.length - 1) edit.cats.splice(i + 1, 0, edit.cats.splice(i, 1)[0]);
        else return;
        renderEditor(box.querySelector('#ne-rw'));
      }
      function edSave(btn) {
        edRead();
        var bad = !edit.name ? S.t('Adj nevet a sablonnak.') : edit.cats.some(function (k) { return !k.name; }) ? S.t('Minden kategóriának adj nevet.') :
          edit.cats.some(function (k) { return !RL.some(function (l) { return k.d[l].length; }); }) ? S.t('Minden kategóriában legalább egy szinthez írj mondatot.') : '';
        var data = { levels: RL, cats: edit.cats };
        if (!bad && JSON.stringify(data).length > 18000) bad = S.t('A sablon túl hosszú (legfeljebb kb. 18 000 karakter) – rövidítsd a mondatokat.');
        if (bad) { setMsg(box, 'ne-em', bad); return; }
        if (tbl === false) { setMsg(box, 'ne-em', S.t('A saját sablonok mentéséhez az adatbázist bővíteni kell (supabase/naplo-12.sql) – szólj a napló üzemeltetőjének. A beépített sablonnal addig is értékelhetsz.')); return; }
        var v = { name: edit.name, grade: edit.grade, subject: edit.subject || null, data: data };
        busy(btn, true); setMsg(box, 'ne-em', S.t('Mentés…'), true);
        q(edit.id ? sb.from('naplo_rubrics').update(v).eq('id', edit.id).select('*') : sb.from('naplo_rubrics').insert(v).select('*')).then(function (r) {
          var row = r && r[0]; if (!row) throw { code: '42501' };
          var tp = fromRow(row), old = edit.id, oldT = old && tplOf(old), oldSel = null;
          /* a szerkesztett sablon mentetlen választásai maradnak; a mentettek a (név szerinti) leképezéssel töltődnek újra */
          if (oldT && sel[old]) Object.keys(sel[old]).forEach(function (k) { if (!sameSel(sel[old][k], savedOf(oldT, k))) (oldSel = oldSel || {})[k] = sel[old][k]; });
          if (old) delete sel[old];
          own = own.filter(function (o) { return o.id !== tp.id; }).concat([tp]).sort(function (a, b) { return a.name.localeCompare(b.name, 'hu'); });
          var src0 = tplOf(rt), same = src0 && src0.cats.map(function (k) { return k.name; }).join('\n') === tp.cats.map(function (k) { return k.name; }).join('\n');
          if (!old && sel[rt] && same) sel[tp.id] = sel[tp.id] || JSON.parse(JSON.stringify(sel[rt])); /* másolatnál (ha a kategóriák ugyanazok) a választások átjönnek */
          if (oldSel) sel[tp.id] = oldSel;
          rt = tp.id; edit = null; tbl = true; remember(); render();
          setMsg(box, 'ne-rm', S.t('✔ A sablon elmentve: {n}', { n: tp.name }), true);
        }).catch(function (e) {
          busy(btn, false);
          var m = (e && (e.message || '')) + ' ' + (e && e.code || '');
          if (/naplo_rubrics|42P01|PGRST205|schema cache/.test(m)) { tbl = false; setMsg(box, 'ne-em', S.t('A saját sablonok mentéséhez az adatbázist bővíteni kell (supabase/naplo-12.sql) – szólj a napló üzemeltetőjének. A beépített sablonnal addig is értékelhetsz.')); }
          else setMsg(box, 'ne-em', /tul_sok_sablon/.test(m) ? S.t('Legfeljebb 50 saját sablonod lehet – törölj egy régit.') : errText(e));
        });
      }
      function fromRow(r) {
        var d = r.data || {}, cats = (Array.isArray(d.cats) ? d.cats : []).map(function (k) {
          var o = { name: String(k && k.name || ''), d: {} };
          RL.forEach(function (l) { o.d[l] = (k && k.d && Array.isArray(k.d[l]) ? k.d[l] : []).map(String); });
          return o;
        });
        return { id: r.id, own: true, name: r.name, grade: r.grade || null, subject: r.subject || '', cats: cats };
      }
      soft(q(sb.from('naplo_rubrics').select('*').order('name')).then(function (r) { tbl = true; return r; }, function (e) {
        var m = (e && (e.message || '')) + ' ' + (e && e.code || ''); if (/naplo_rubrics|42P01|PGRST205|schema cache/.test(m)) tbl = false; throw e;
      })).then(function (r) {
        if (t0 !== tok || !main.contains(box)) return;
        own = (r || []).filter(function (x) { return x && x.id && x.name; }).map(fromRow).filter(function (t) { return t.cats.length; });
        var nd = draftLoad(); rt = pickDefault();
        if (rt && (my.t || nd || fits(tplOf(rt)) || Object.keys(sel[rt] || {}).length)) box.open = true;
        render();
        if (nd) setMsg(box, 'ne-rm', S.t('♻️ A legutóbbi, még nem mentett választásaidat visszatöltöttem – az előnézetből mentheted őket.'), true);
      });
      return {
        dirty: function () { return Object.keys(changed()).length > 0; },
        /* mentés után: a mentett diákok választásai a mentett állapotból töltődnek újra; a piszkozatban csak a még mentetlen marad */
        saved: function (ids, err) {
          (ids || []).forEach(function (id) { Object.keys(sel).forEach(function (t) { if (sel[t]) delete sel[t][id]; }); });
          draftSave(); if (!edit && !err) render();
        }
      };
    }
    loadEv().then(function () { if (t0 === tok) { draw(); if (canW && sid && main.querySelector('#ne-r')) rub = rubricUI(); loadHelp(); } }).catch(function (e) {
      var w = main.querySelector('#ne-w'); if (!w) return;
      var m = (e && (e.message || '')) + ' ' + (e && e.code || '');
      w.innerHTML = '<p class="nl-msg bad">' + (/naplo_evaluations|42P01|PGRST205|schema cache/.test(m) ? S.t('Az értékelések adatbázisa még nincs beállítva a szerveren (supabase/naplo-9.sql) – szólj a napló üzemeltetőjének.') : esc(errText(e))) + '</p>';
    });
  }

  /* ---------- 🗓 Órák ---------- */
  function tabLessons(main, ctx, params) {
    var c = ctx.cls, ym = /^\d{4}-\d{2}$/.test(params.ho || '') ? params.ho : today().slice(0, 7), fs = UUID.test(params.t || '') ? params.t : '';
    var rg = monthRange(ym), lvl = c.archived ? [] : liveList([c], ctx.subjects);
    main.innerHTML = classHead(ctx, 'orak') +
      '<div class="nl-bar">' + (ctx.writable.length ? (lvl.length ? '<button type="button" class="btn primary nl-big" id="nl-lvopen" aria-expanded="false" aria-controls="nl-lvpanel">' + S.t('▶️ Óra indítása') + '</button>' : '') +
        '<a class="btn nl-big" href="#/naplo/o/' + c.id + '/ora/uj">' + S.t('➕ Új óra rögzítése') + '</a>' :
        '<p class="muted">' + (c.archived ? S.t('Az osztály archivált.') : ctx.subjects.length ? S.t('Nincs olyan tantárgyad ebben az osztályban, amelyet te tanítasz.') + ' <a href="#/naplo/o/' + c.id + '/tantargyak">' + S.t('📚 Tantárgy felvétele') + '</a>' : S.t('Először add meg fent, mit tanítasz ebben az osztályban.')) + '</p>') +
      '<label class="nl-f nl-sm"><span>' + S.t('Hónap') + '</span><input type="month" id="nl-ym" value="' + ym + '"></label>' +
      '<label class="nl-f nl-sm"' + subHid(ctx) + '><span>' + S.t('Tantárgy') + '</span><select id="nl-fs"><option value="">' + S.t('mind') + '</option>' + ctx.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === fs ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label></div>' +
      (lvl.length ? '<div id="nl-lvpanel"' + (params.indit ? '' : ' hidden') + '>' + startFormHtml(lvl, c.id) + '</div>' : '') +
      '<div id="nl-ll">' + loading() + '</div>';
    flash = '';
    if (lvl.length) {
      bindStartForm(main, lvl, c.id, function (cid, sid) { return { c: cid === c.id ? c.name : S.t('másik osztály'), s: (ctx.sub[sid] || {}).name || S.t('másik tantárgy') }; });
      var lvo = main.querySelector('#nl-lvopen'), lvp = main.querySelector('#nl-lvpanel');
      if (lvo) { lvo.setAttribute('aria-expanded', String(!lvp.hidden)); lvo.addEventListener('click', function () { lvp.hidden = !lvp.hidden; lvo.setAttribute('aria-expanded', String(!lvp.hidden)); if (!lvp.hidden) { var x = lvp.querySelector('select, button'); if (x) x.focus(); } }); }
    }
    function go() {
      var y = main.querySelector('#nl-ym').value, s = main.querySelector('#nl-fs').value;
      location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + encodeURIComponent(y || ym) + (s ? '&t=' + s : '');
    }
    main.querySelector('#nl-ym').addEventListener('change', go);
    main.querySelector('#nl-fs').addEventListener('change', go);
    var t0 = tok;
    lessonsQ(function (cols) {
      var lq = sb.from('naplo_lessons').select(cols).eq('class_id', c.id).gte('date', rg[0]).lte('date', rg[1]);
      if (fs) lq = lq.eq('subject_id', fs);
      return lq.order('date', { ascending: false }).order('period', { ascending: true });
    }, 'id,subject_id,date,period,topic,updated_at').then(function (ls) {
      ls = ls || [];
      var ids = ls.map(function (l) { return l.id; });
      return (ids.length ? Promise.all([
        q(sb.from('naplo_attendance').select('lesson_id,status').in('lesson_id', ids).neq('status', 'jelen')),
        q(sb.from('naplo_notes').select('lesson_id,kind').in('lesson_id', ids))
      ]) : Promise.resolve([[], []])).then(function (r) {
        if (t0 !== tok) return;
        var ab = {}, nt = {};
        r[0].forEach(function (a) { var o = ab[a.lesson_id] = ab[a.lesson_id] || { h: 0, k: 0 }; if (a.status === 'hianyzik') o.h++; else o.k++; });
        r[1].forEach(function (n) { nt[n.lesson_id] = (nt[n.lesson_id] || 0) + 1; });
        var box = main.querySelector('#nl-ll'); if (!box) return;
        if (!ls.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Ebben a hónapban még nincs rögzített óra.') + '</p>'; return; }
        var last = '';
        box.innerHTML = '<ul class="nl-lessons">' + ls.map(function (l) {
          var s = ctx.sub[l.subject_id], a = ab[l.id] || { h: 0, k: 0 }, d = l.date !== last; last = l.date;
          return (d ? '<li class="nl-day">' + huDate(l.date) + ' ' + esc(huDay(l.date)) + '</li>' : '') +
            '<li><a class="card nl-lesson' + (lRunning(l) ? ' nl-lrun' : '') + '" href="#/naplo/o/' + c.id + (lRunning(l) && ctx.canWrite(l.subject_id) ? '/elo/' : '/ora/') + l.id + '"><span class="nl-per">' + l.period + '.</span>' + (lStart(l) ? '<span class="nl-ltm">' + hmOf(lStart(l)) + (lEnd(l) ? '–' + hmOf(lEnd(l)) : '') + '</span>' : '') +
            '<span class="nl-lt"><b>' + esc(s ? s.name : '?') + '</b>' + (l.topic ? ' <span class="muted">– ' + esc(l.topic) + '</span>' : '') + '</span>' +
            '<span class="nl-cnt">' + (lRunning(l) ? '<span class="badge l3">' + S.t('🔴 folyamatban') + '</span> ' : '') + (a.h ? '<span class="badge l3">' + S.t('{n} hiányzó', { n: a.h }) + '</span> ' : '') + (a.k ? '<span class="badge l2">' + S.t('{n} késő', { n: a.k }) + '</span> ' : '') + (nt[l.id] ? '<span class="badge">' + S.t('{n} feljegyzés', { n: nt[l.id] }) + '</span>' : '') + '</span></a></li>';
        }).join('') + '</ul>';
      });
    }).catch(function (e) { var box = main.querySelector('#nl-ll'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- óra rögzítése / szerkesztése ---------- */
  function pageLesson(main, ctx, lid, params) {
    var c = ctx.cls, isNew = lid === 'uj', t0 = tok;
    main.innerHTML = classHead(ctx, '', [[S.t('Órák'), '#/naplo/o/' + c.id + '/orak'], [isNew ? S.t('Új óra') : S.t('Óra')]]) + loading();
    var pr = isNew ? Promise.resolve([null, [], []]) : Promise.all([
      q(sb.from('naplo_lessons').select('*').eq('id', lid).eq('class_id', c.id).maybeSingle()),
      q(sb.from('naplo_attendance').select('student_id,status,late_minutes,justification').eq('lesson_id', lid)),
      q(sb.from('naplo_notes').select('student_id,kind,body').eq('lesson_id', lid))
    ]).then(function (r) {
      /* ▶️ kezdés / befejezés (naplo-13.sql) és az órához kötött jegyek */
      if (!r[0]) return r;
      liveCol = Object.prototype.hasOwnProperty.call(r[0], 'started_at');
      return Promise.all([liveGrades(r[0]), soft(ptLoad({ class_id: c.id, lesson_id: r[0].id }))]).then(function (x) { r[3] = x[0] || []; r[4] = x[1] || []; return r; });
    });
    pr.then(function (r) {
      if (t0 !== tok) return;
      var L = r[0];
      if (!isNew && !L) { main.innerHTML = classHead(ctx, '', [[S.t('Órák'), '#/naplo/o/' + c.id + '/orak'], [S.t('Óra')]]) + '<p class="card pad">' + S.t('Ez az óra nem található (lehet, hogy törölték).') + '</p>'; return; }
      var ro = L ? !ctx.canWrite(L.subject_id) : !ctx.writable.length;
      var att = {}, nts = {};
      /* ↩ a betöltött állapot – ha mentéskor feljegyzés tűnik el (vagy az órát törlik), egy kattintással visszaállítható */
      var origAtt = (r[1] || []).map(function (a) { return { student_id: a.student_id, status: a.status, late_minutes: a.late_minutes, justification: a.justification }; });
      var origNts = (r[2] || []).map(function (n) { return { student_id: n.student_id, kind: n.kind, body: n.body || '' }; });
      (r[1] || []).forEach(function (a) { att[a.student_id] = { st: a.status, late: a.late_minutes, ju: a.justification }; });
      (r[2] || []).forEach(function (n) { (nts[n.student_id] = nts[n.student_id] || {})[n.kind] = n.body || ''; });
      var had = {}; Object.keys(att).concat(Object.keys(nts)).forEach(function (k) { had[k] = 1; });
      var last = S.store.get('naplo.last', {}) || {};
      var subs = ro ? ctx.subjects : ctx.writable;
      var subj = L ? L.subject_id : (UUID.test(params.t || '') && ctx.canWrite(params.t) ? params.t : (last.c === c.id && ctx.canWrite(last.s) ? last.s : (subs[0] || {}).id));
      /* a jelenlét a tantárgy csoportjára szól (👥); akinek már van bejegyzése ezen az órán, az is marad */
      var rows;
      function setRows(sj) {
        rows = stuRows(ctx, sj, function (id) { return !!had[id]; });
        rows.forEach(function (s) { if (!att[s.id]) att[s.id] = { st: 'jelen', late: null, ju: null }; if (!nts[s.id]) nts[s.id] = {}; });
      }
      setRows(subj);
      var date = L ? L.date : (/^\d{4}-\d{2}-\d{2}$/.test(params.nap || '') ? params.nap : today());
      var per = L ? L.period : Math.min(10, Math.max(1, +(params.ora || (last.c === c.id && last.d === date ? (+last.p || 0) + 1 : 1)) || 1));
      var dirty = false;
      function sumTxt() {
        var h = 0, k = 0, n = 0;
        rows.forEach(function (s) { var a = att[s.id]; if (a.st === 'hianyzik') h++; else if (a.st === 'keses') k++; n += Object.keys(nts[s.id]).length; });
        return S.t('{p} jelen (ebből {k} késett) · {h} hiányzik · {n} feljegyzés', { p: rows.length - h, h: h, k: k, n: n });
      }
      function rowHtml(s) {
        var a = att[s.id], nt = nts[s.id], dis = ro ? ' disabled' : '';
        return '<li class="nl-row st-' + a.st + (isOut(ctx, subj, s) ? ' nl-out' : '') + '" data-sid="' + s.id + '"><div class="nl-rn"><b>' + esc(s.full_name) + '</b>' + outNote(ctx, subj, s, S.t('(már nem jár az osztályba)')) + '</div>' +
          '<div class="nl-att" role="radiogroup" aria-label="' + esc(S.t('Jelenlét: {n}', { n: s.full_name })) + '">' +
          ['jelen', 'hianyzik', 'keses'].map(function (v) { return '<button type="button" class="nl-ab ab-' + v + (a.st === v ? ' on' : '') + '" data-st="' + v + '" role="radio" aria-checked="' + (a.st === v) + '"' + dis + '>' + (v === 'jelen' ? '✔ ' : v === 'hianyzik' ? '✖ ' : '⏱ ') + ST[v] + '</button>'; }).join('') +
          '</div><div class="nl-extra">' +
          '<label class="nl-late"' + (a.st === 'keses' ? '' : ' hidden') + '><span>' + S.t('perc') + '</span><input type="number" min="1" max="90" inputmode="numeric" data-f="late" value="' + (a.late || '') + '"' + dis + '></label>' +
          '<label class="nl-ju"' + (a.st === 'jelen' ? ' hidden' : '') + '><span class="nl-vh">' + S.t('Igazolás') + '</span><select data-f="ju"' + dis + '>' + ['varakozik', 'igazolt', 'igazolatlan'].map(function (j) { return '<option value="' + j + '"' + ((a.ju || 'varakozik') === j ? ' selected' : '') + '>' + JU[j] + '</option>'; }).join('') + '</select></label></div>' +
          '<div class="nl-kinds">' + KINDS.map(function (k) { var on = Object.prototype.hasOwnProperty.call(nt, k[0]); return '<button type="button" class="nl-kb k-' + k[0] + (on ? ' on' : '') + '" data-k="' + k[0] + '" aria-pressed="' + on + '"' + dis + '><span class="nl-kl">' + k[1] + '</span><span class="nl-ks" aria-hidden="true">' + k[3] + '</span></button>'; }).join('') + '</div>' +
          '<div class="nl-notes">' + KINDS.filter(function (k) { return Object.prototype.hasOwnProperty.call(nt, k[0]); }).map(function (k) { return noteInput(k, nt[k[0]], ro); }).join('') + '</div></li>';
      }
      function noteInput(k, v, dis) {
        return '<label class="nl-note" data-k="' + k[0] + '"><span>' + k[1] + '</span><input maxlength="500" data-f="note" data-k="' + k[0] + '" value="' + esc(v || '') + '" placeholder="' + esc(k[2]) + '"' + (dis ? ' disabled' : '') + '></label>';
      }
      var meta = L ? '<p class="muted nl-meta">' + S.t('Rögzítette: {a}, {t}', { a: esc(who(ctx, L.created_by)), t: huTime(L.created_at) }) +
        (L.updated_at && L.updated_at !== L.created_at ? ' · ' + S.t('utoljára módosította: {a}, {t}', { a: esc(who(ctx, L.updated_by)), t: huTime(L.updated_at) }) : '') + '</p>' : '';
      main.innerHTML = classHead(ctx, '', [[S.t('Órák'), '#/naplo/o/' + c.id + '/orak'], [isNew ? S.t('Új óra') : huDate(L.date) + ' ' + S.t('{p}. óra', { p: L.period })]]) +
        '<h2 class="nl-h2">' + (isNew ? S.t('➕ Új óra rögzítése') : ro ? S.t('🗓 Óra (csak olvasható)') : S.t('✏️ Óra szerkesztése')) + '</h2>' + meta +
        (L ? lessonSummary(ctx, L, rows, att, nts, r[3] || [], params.vege === '1', r[4] || []) + lessonTimeHtml(ctx, L, ro) : '') +
        (ro && L ? '<p class="nl-msg">' + S.t('Ezt az órát csak a tantárgy tanára és az osztályfőnök módosíthatja.') + '</p>' : '') +
        '<form id="nl-lf" class="card pad nl-lform" novalidate><div class="nl-lhead">' +
        '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-ld" value="' + date + '" required' + (ro ? ' disabled' : '') + '></label>' +
        '<label class="nl-f"><span>' + S.t('Óra') + '</span><select id="nl-lp"' + (ro ? ' disabled' : '') + '>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<option value="' + i + '"' + (i === per ? ' selected' : '') + '>' + i + '.</option>'; }).join('') + '</select></label>' +
        '<label class="nl-f"' + (subs.length <= 1 && (!L || subs.some(function (s) { return s.id === subj; })) ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select id="nl-ls"' + (ro ? ' disabled' : '') + '>' + subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === subj ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="nl-f nl-wide"><span>' + S.t('Az óra témája (nem kötelező)') + '</span><input id="nl-lt" maxlength="200" value="' + esc(L && L.topic || '') + '"' + (ro ? ' disabled' : '') + '></label></div>' +
        (rows.length ? '' : '<p class="nl-msg bad">' + S.t('Az osztályban még nincs diák. Vedd fel őket a Diákok fülön.') + '</p>') +
        '<div id="nl-lgrp">' + grpNote(ctx, subj) + '</div>' +
        '<div class="nl-lbar"><span class="muted" id="nl-sum">' + sumTxt() + '</span>' + (ro ? '' : '<button type="button" class="btn" id="nl-all">' + S.t('✔ Mindenki jelen') + '</button>') + '</div>' +
        '<ul class="nl-rows" id="nl-lrows">' + rows.map(rowHtml).join('') + '</ul>' +
        (ro ? '' : '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-sv">' + S.t('💾 Mentés') + '</button>' +
          (L ? '<button type="button" class="btn nl-danger" id="nl-del">' + S.t('🗑 Óra törlése') + '</button>' : '') + msgBox('nl-lm') + '</div>') +
        '</form>' + (L ? '<p><a class="chip" href="#/naplo/o/' + c.id + '/naplo?ora=' + L.id + '">' + S.t('🕘 Az óra módosításai') + '</a></p>' : '');
      flash = '';
      var form = main.querySelector('#nl-lf'), sum = main.querySelector('#nl-sum');
      if (L) bindLessonTime(main, ctx, L, function () { return dirty; });
      if (ro) return;
      /* másik tantárgy választásakor a diáklista a csoportjához igazodik (a beírt jelenlét megmarad) */
      main.querySelector('#nl-ls').addEventListener('change', function () {
        subj = this.value; setRows(subj);
        main.querySelector('#nl-lrows').innerHTML = rows.map(rowHtml).join('');
        main.querySelector('#nl-lgrp').innerHTML = grpNote(ctx, subj);
        sum.textContent = sumTxt(); dirty = true;
      });
      function upRow(li) {
        var sid = li.getAttribute('data-sid'), a = att[sid];
        li.className = 'nl-row st-' + a.st + (isOut(ctx, subj, ctx.stu[sid]) ? ' nl-out' : '');
        [].forEach.call(li.querySelectorAll('.nl-ab'), function (b) { var on = b.getAttribute('data-st') === a.st; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        li.querySelector('.nl-late').hidden = a.st !== 'keses';
        li.querySelector('.nl-ju').hidden = a.st === 'jelen';
        sum.textContent = sumTxt();
      }
      form.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button'); if (!b || b.disabled) return;
        var li = b.closest('.nl-row');
        if (b.id === 'nl-all') {
          rows.forEach(function (s) { att[s.id] = { st: 'jelen', late: null, ju: null }; });
          [].forEach.call(form.querySelectorAll('.nl-row'), upRow); dirty = true; return;
        }
        if (!li) return;
        var sid = li.getAttribute('data-sid');
        if (b.hasAttribute('data-st')) {
          var a = att[sid]; a.st = b.getAttribute('data-st');
          if (a.st === 'keses' && !a.late) { a.late = 5; li.querySelector('[data-f=late]').value = 5; }
          upRow(li); dirty = true;
          if (a.st === 'keses') { var inp = li.querySelector('[data-f=late]'); inp.focus(); inp.select(); }
        } else if (b.hasAttribute('data-k')) {
          var k = b.getAttribute('data-k'), nt = nts[sid], box = li.querySelector('.nl-notes'), on = !Object.prototype.hasOwnProperty.call(nt, k);
          if (on) {
            nt[k] = '';
            var tmp = document.createElement('div'); tmp.innerHTML = noteInput(KIND[k], '', false);
            box.appendChild(tmp.firstChild); box.lastChild.querySelector('input').focus();
          } else {
            gate(!!nt[k], S.t('Törlöd ezt a feljegyzést a megjegyzésével együtt?'), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
              if (!ok) return;
              delete nt[k]; var el = box.querySelector('.nl-note[data-k="' + k + '"]'); if (el) box.removeChild(el);
              b.classList.toggle('on', false); b.setAttribute('aria-pressed', 'false'); sum.textContent = sumTxt(); dirty = true;
            });
            return;
          }
          b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); sum.textContent = sumTxt(); dirty = true;
        }
      });
      form.addEventListener('input', function (ev) {
        var t = ev.target, li = t.closest && t.closest('.nl-row'); dirty = true;
        if (!li) return;
        var sid = li.getAttribute('data-sid'), f = t.getAttribute('data-f');
        if (f === 'late') att[sid].late = Math.max(1, Math.min(90, parseInt(t.value, 10) || 1));
        else if (f === 'note') nts[sid][t.getAttribute('data-k')] = t.value;
      });
      form.addEventListener('change', function (ev) {
        var t = ev.target, li = t.closest && t.closest('.nl-row');
        if (li && t.getAttribute('data-f') === 'ju') { att[li.getAttribute('data-sid')].ju = t.value; dirty = true; }
        if (li && t.getAttribute('data-f') === 'late') t.value = att[li.getAttribute('data-sid')].late || '';
      });
      var saved = false;
      /* nem mentett változás: az oldalon belüli linkre kattintás és az ablak bezárása előtt rákérdezünk */
      guard = function () { return dirty && !saved && main.contains(form); };
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var d = main.querySelector('#nl-ld').value, p = +main.querySelector('#nl-lp').value, s = main.querySelector('#nl-ls').value, btn = main.querySelector('#nl-sv');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(main, 'nl-lm', S.t('Add meg a dátumot.')); return; }
        if (!s) { setMsg(main, 'nl-lm', S.t('Válassz tantárgyat.')); return; }
        gate(d > isoDate(new Date(Date.now() + 7 * 864e5)), S.t('A dátum a jövőben van ({d}). Biztosan így mented?', { d: huDate(d) }), { ok: S.t('✔ Igen, így mentem') }).then(function (ok) { if (ok) saveLesson(d, p, s, btn); });
      });
      function saveLesson(d, p, s, btn) {
        var payload = { id: L ? L.id : null, class_id: c.id, subject_id: s, date: d, period: p, topic: clean(main.querySelector('#nl-lt').value, 200) || null, attendance: [], notes: [] };
        rows.forEach(function (st) {
          var a = att[st.id];
          payload.attendance.push({ student_id: st.id, status: a.st, late_minutes: a.st === 'keses' ? Math.max(1, Math.min(90, +a.late || 1)) : null, justification: a.st === 'jelen' ? null : (a.ju || 'varakozik') });
          Object.keys(nts[st.id]).forEach(function (k) { payload.notes.push({ student_id: st.id, kind: k, body: String(nts[st.id][k] || '').trim().slice(0, 500) }); });
        });
        busy(btn, true); setMsg(main, 'nl-lm', S.t('Mentés…'), true);
        var gone = L ? origNts.filter(function (n) { return !payload.notes.some(function (x) { return x.student_id === n.student_id && x.kind === n.kind; }); }) : [];
        q(sb.rpc('naplo_lesson_save', { p: payload })).then(function (id) {
          saved = true; dirty = false;
          if (gone.length) undoBar(S.t('🗑 {n} feljegyzés törölve ({d}).', { n: gone.length, d: huDate(d) }), function () {
            return q(sb.rpc('naplo_lesson_save', { p: Object.assign({}, payload, { id: id || L.id, notes: payload.notes.concat(gone.filter(function (n) { return rows.some(function (st) { return st.id === n.student_id; }); })) }) }));
          }, function () { if (lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params); });
          S.store.set('naplo.last', { c: c.id, s: s, d: d, p: p });
          flash = S.t('✔ Mentve: {d}, {p}. óra – {s}.', { d: huDate(d), p: p, s: (ctx.sub[s] || {}).name || '' });
          location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + d.slice(0, 7);
        }, function (e) { busy(btn, false); setMsg(main, 'nl-lm', errText(e, 'ora') + ' ' + S.t('(A beírt adatok megmaradtak – próbáld újra.)')); });
      }
      var del = main.querySelector('#nl-del');
      if (del) del.addEventListener('click', function () {
        ask(S.t('Biztosan törlöd ezt az órát a jelenléttel és a feljegyzésekkel együtt? (A módosítási naplóban nyoma marad, és utána még visszavonhatod.)'), { danger: true, ok: S.t('🗑 Igen, törlöm az órát') }).then(function (ok) { if (ok) delLesson(); });
      });
      function delLesson() {
        busy(del, true);
        q(sb.from('naplo_lessons').delete().eq('id', L.id).select('id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          saved = true; flash = S.t('🗑 Az óra törölve.'); location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + L.date.slice(0, 7);
          undoBar(S.t('🗑 Óra törölve: {d}, {p}. óra.', { d: huDate(L.date), p: L.period }), function () {
            return q(sb.rpc('naplo_lesson_save', { p: { id: null, class_id: c.id, subject_id: L.subject_id, date: L.date, period: L.period, topic: L.topic || null, attendance: origAtt, notes: origNts } }));
          }, function () { if (lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params); });
        }).catch(function (e) { busy(del, false); setMsg(main, 'nl-lm', errText(e)); });
      }
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '') + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ================= ▶️ élő óra – „Óra indítása” (13. kör, supabase/naplo-13.sql) =================
   * Nem kell előre órarendet felvinni: a tanár kiválasztja az osztályt és a tantárgyat, elindítja az órát, és óra közben
   * egy koppintással jelöl (hiányzik, késik, 🔴 / ⚫ pont vagy jegy az évfolyamszabály szerint, felszerelés, házi,
   * dicséret, rövid megjegyzés). Minden azonnal mentődik (ugyanazokba a táblákba, mint az óraszerkesztő: naplo_lessons,
   * naplo_attendance, naplo_notes, naplo_grades), az utolsó művelet visszavonható.
   * - Az óra a tényleges indítás idejét kapja (started_at), a befejezéskor ended_at-et; utólag módosítható (pótlás).
   * - A kötelező óraszámot (period) a tanár csengetési rendjéből becsüljük (⚙️, böngészőben tárolva; alapból 8:00,
   *   45 perces órák, 10 perces szünet, a 2. óra után 15 perces nagyszünet); ha foglalt, a nap következő szabad óraszáma.
   * - naplo-13.sql nélkül is működik: ilyenkor a kezdés idejét a böngésző jegyzi meg (naplo.livest), a naptárban az óra
   *   az óraszáma szerint jelenik meg, a jegy pedig csak a dátumához kötődik. */
  var liveCol = null;   /* megvan-e a naplo_lessons.started_at / ended_at (naplo-13.sql); null: még nem tudjuk */
  var gLidCol = null;   /* megvan-e a naplo_grades.lesson_id (naplo-13.sql) */
  var BELL0 = { s: '08:00', l: 45, b: 10, nb: 15, na: 2 };
  var NO13 = S.t('ℹ️ Az óra kezdési és befejezési idejét a szerver még nem tudja eltárolni (supabase/naplo-13.sql – szólj a napló üzemeltetőjének): most csak ez a böngésző jegyzi meg, és a naptárban az óra az óraszáma szerint jelenik meg. Minden más (jelenlét, pont, jegy, feljegyzés) rendesen mentődik.');
  function colMiss(e, re) { var m = (e && (e.message || '')) + ' ' + (e && e.code || '') + ' ' + (e && e.details || ''); return re.test(m) && /42703|PGRST204|does not exist|schema cache/i.test(m); }
  function liveMiss(e) { return colMiss(e, /started_at|ended_at/); }
  /* lekérdezés a kezdés / befejezés oszlopaival; ha még nincsenek meg (naplo-13.sql), nélkülük */
  function lessonsQ(mk, base) {
    if (liveCol === false) return q(mk(base));
    return q(mk(base + ',started_at,ended_at')).then(function (r) { liveCol = true; return r; }, function (e) { if (!liveMiss(e)) throw e; liveCol = false; return q(mk(base)); });
  }
  function toMin(t) { var p = String(t || '').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function minHm(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function clampI(v, a, b, d) { v = parseInt(v, 10); return isNaN(v) ? d : Math.max(a, Math.min(b, v)); }
  /* 🎨 ha a saját sablonomban van csengetési rend, az érvényes; különben amit a böngésző megjegyzett */
  function bell() {
    if (TPLME && TPLME.bell) return JSON.parse(JSON.stringify(TPLME.bell));
    var b = S.store.get('naplo.bell', null) || {};
    return { s: /^\d{2}:\d{2}$/.test(b.s || '') ? b.s : BELL0.s, l: clampI(b.l, 20, 120, BELL0.l), b: clampI(b.b, 0, 60, BELL0.b), nb: clampI(b.nb, 0, 90, BELL0.nb), na: clampI(b.na, 0, 9, BELL0.na) };
  }
  function bellStarts(b) { b = b || bell(); var m = toMin(b.s), out = []; for (var i = 1; i <= 10; i++) { out.push(m); m += b.l + (i === b.na ? b.nb : b.b); } return out; }
  /* az óraszám a csengetési rend szerint (aki legfeljebb 10 perccel előbb kezd, már a következő órát tartja) */
  function guessPeriod(d) { var t = d.getHours() * 60 + d.getMinutes(), st = bellStarts(), p = 1; for (var i = 0; i < 10; i++) if (st[i] <= t + 10) p = i + 1; return p; }
  function freePeriod(taken, want) { var p; for (p = want; p <= 10; p++) if (!taken[p]) return p; for (p = want - 1; p >= 1; p--) if (!taken[p]) return p; return 0; }
  function hmOf(ts) { var d = new Date(ts); return ts && !isNaN(d) ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : ''; }
  function localAt(d, t) { var p = String(d).split('-'), h = String(t || '').split(':'); return new Date(+p[0], +p[1] - 1, +p[2], +h[0] || 0, +h[1] || 0); }
  function todayStartIso() { var d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString(); }
  function localLive() { var m = S.store.get('naplo.livest', {}); return m && typeof m === 'object' ? m : {}; }
  function setLocalLive(id, v) {
    var m = localLive(); if (v) m[id] = v; else delete m[id];
    var k = Object.keys(m); if (k.length > 40) k.sort(function (a, b) { return m[a].at < m[b].at ? -1 : 1; }).slice(0, k.length - 40).forEach(function (x) { delete m[x]; });
    S.store.set('naplo.livest', m);
  }
  /* az óra kezdése / vége: a szerverről, vagy (naplo-13.sql nélkül) a böngészőből */
  function lStart(l) { return l.started_at || (liveCol === false && localLive()[l.id] ? localLive()[l.id].at : ''); }
  function lEnd(l) { return l.started_at ? l.ended_at || '' : liveCol === false && localLive()[l.id] ? localLive()[l.id].end || '' : ''; }
  function lRunning(l) { return !!lStart(l) && !lEnd(l); }
  function mins(a, b) { return Math.max(0, Math.round(((b ? new Date(b) : new Date()) - new Date(a)) / 6e4)); }
  /* befejezés: most (ha 3 órán belül van az indítás után), különben az indítás + egy óra hossza (pl. pótolt óránál) */
  function endAt(st) { var s = new Date(st).getTime(), n = Date.now(); return new Date(n >= s && n - s <= 3 * 36e5 ? n : s + bell().l * 6e4).toISOString(); }
  /* a tanár MA indított, még be nem fejezett órái */
  function runningMine() {
    var loc = localLive(), t0 = todayStartIso();
    function fromLoc() { return Object.keys(loc).filter(function (id) { var x = loc[id]; return x && !x.end && x.at >= t0; }).map(function (id) { return { id: id, class_id: loc[id].c, subject_id: loc[id].s, started_at: loc[id].at, local: true }; }); }
    if (liveCol === false) return Promise.resolve(fromLoc());
    return q(sb.from('naplo_lessons').select('id,class_id,subject_id,date,period,started_at').eq('created_by', me.id).is('ended_at', null).gte('started_at', t0).order('started_at', { ascending: false }).limit(5))
      .then(function (r) { liveCol = true; return r || []; }, function (e) { if (!liveMiss(e)) throw e; liveCol = false; return fromLoc(); });
  }
  /* új élő óra a becsült (vagy a nap következő szabad) óraszámmal; ütközésnél (23505) újrapróbálja */
  function createLive(cid, sid, at) {
    var date = isoDate(at), want = guessPeriod(at), tries = 0;
    function attempt() {
      return lessonsQ(function (cols) { return sb.from('naplo_lessons').select(cols).eq('class_id', cid).eq('subject_id', sid).eq('date', date); }, 'id,period').then(function (ls) {
        var taken = {}; (ls || []).forEach(function (l) { taken[l.period] = 1; });
        var p = freePeriod(taken, want);
        if (!p) throw { message: 'nincs_szabad_ora' };
        var v = { class_id: cid, subject_id: sid, date: date, period: p, topic: null };
        if (liveCol !== false) v.started_at = at.toISOString();
        return q(sb.from('naplo_lessons').insert(v).select('id')).then(function (r) {
          var id = r && r[0] && r[0].id; if (!id) throw { code: '42501' };
          if (liveCol === false) setLocalLive(id, { at: at.toISOString(), c: cid, s: sid });
          return { id: id, period: p };
        }, function (e) {
          if (liveCol !== false && liveMiss(e)) { liveCol = false; return attempt(); }
          if ((String(e && e.code) === '23505' || /duplicate key/i.test(String(e && e.message))) && ++tries < 3) return attempt();
          throw e;
        });
      });
    }
    return attempt();
  }
  function endLive(id, st) {
    var e = endAt(st);
    if (liveCol === false) { var m = localLive(); if (m[id]) { m[id].end = e; S.store.set('naplo.livest', m); } return Promise.resolve(e); }
    return q(sb.from('naplo_lessons').update({ ended_at: e }).eq('id', id).select('id')).then(function (r) { if (!r || !r.length) throw { code: '42501' }; return e; });
  }
  /* az indítóablak választéka: osztályonként a tanár által írható tantárgyak (a saját tantárgyai előre) */
  function liveList(classes, subjects) {
    return classes.filter(function (c) { return !c.archived; }).map(function (c) {
      var own = c.owner_id === me.id;
      return { c: c, all: subjects.filter(function (s) { return s.class_id === c.id; }), subs: subjects.filter(function (s) { return s.class_id === c.id && (own || s.teacher_id === me.id); }).sort(function (a, b) { return (a.teacher_id === me.id ? 0 : 1) - (b.teacher_id === me.id ? 0 : 1) || huSort(a.name, b.name); }) };
    }).filter(function (x) { return x.subs.length; }).sort(function (a, b) { return huSort(a.c.name, b.c.name); });
  }
  function bellPreview() { var st = bellStarts(); return st.map(function (m, i) { return (i + 1) + '. ' + minHm(m); }).join(' · '); }
  function startFormHtml(list, fixed) {
    var last = S.store.get('naplo.lastlive', {}) || {}, cur = list.filter(function (x) { return x.c.id === (fixed || last.c); })[0] || list[0], b = bell(), now = new Date();
    var sub = cur.subs.filter(function (s) { return s.id === last.s; })[0] || cur.subs[0];
    return '<form class="card pad nl-lvstart" id="nl-lvf" novalidate><h2>' + S.t('▶️ Óra indítása') + '</h2>' +
      '<p class="muted">' + (list.every(function (x) { return x.subs.length <= 1; }) ? S.t('Válaszd ki az osztályt, és indítsd el az órát.') : S.t('Válaszd ki az osztályt (és ha több tantárgyad van benne, a tantárgyat), és indítsd el az órát.')) + ' ' + S.t('Óra közben egy koppintással jelölheted a hiányzást, késést, pontot, jegyet, felszerelést, házit – minden azonnal mentődik, és az óra a naptárban az indítás időpontjával jelenik meg.') + '</p>' +
      '<div class="nl-lvsel">' + (fixed ? '' : '<label class="nl-f"><span>' + S.t('Osztály') + '</span><select id="nl-lvc">' + list.map(function (x) { return '<option value="' + x.c.id + '"' + (x === cur ? ' selected' : '') + '>' + esc(x.c.name + (x.all && x.all.length ? ' · ' + subNames(x.all) : '')) + '</option>'; }).join('') + '</select></label>') +
      '<label class="nl-f" id="nl-lvsl"' + (cur.subs.length <= 1 ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select id="nl-lvs">' + subOpts(cur, sub) + '</select></label></div>' +
      '<label class="nl-chk"><input type="checkbox" id="nl-lvo"> <span>' + S.t('🕒 Másik időpont (elmaradt óra pótlása)') + '</span></label>' +
      '<div class="nl-lvwhen" id="nl-lvw" hidden><label class="nl-f nl-sm"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-lvd" value="' + isoDate(now) + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Kezdés') + '</span><input type="time" id="nl-lvh" value="' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + '"></label></div>' +
      '<p class="muted nl-hint" id="nl-lvp"></p>' +
      '<p><button class="btn primary nl-big nl-lvgo" type="submit">' + S.t('▶️ Óra indítása') + '</button></p>' + msgBox('nl-lvm') +
      '<details class="nl-bell"><summary>' + S.t('⚙️ Csengetési rend (ebből becsüljük az óraszámot)') + '</summary><div class="nl-bellf">' +
      '<label class="nl-f nl-sm"><span>' + S.t('1. óra kezdete') + '</span><input type="time" data-b="s" value="' + b.s + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Óra hossza (perc)') + '</span><input type="number" min="20" max="120" inputmode="numeric" data-b="l" value="' + b.l + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Szünet (perc)') + '</span><input type="number" min="0" max="60" inputmode="numeric" data-b="b" value="' + b.b + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Nagyszünet (perc)') + '</span><input type="number" min="0" max="90" inputmode="numeric" data-b="nb" value="' + b.nb + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('…ennyiedik óra után (0: nincs)') + '</span><input type="number" min="0" max="9" inputmode="numeric" data-b="na" value="' + b.na + '"></label></div>' +
      '<p class="muted nl-bellp" id="nl-lvbp">' + esc(bellPreview()) + '</p><p class="muted">' + (TPLME && TPLME.bell ? S.t('🎨 A csengetési rendet a sablonod adja – a 🎨 Sablonjaim oldalon módosíthatod.') + ' ' : S.t('A csengetési rendet ez a böngésző jegyzi meg.') + ' ') + S.t('Ha egy óraszám aznap már foglalt, a következő szabadot kapja az óra.') + '</p></details></form>';
  }
  function subOpts(x, sel) {
    return x.subs.map(function (s) { return '<option value="' + s.id + '"' + (sel && s.id === sel.id ? ' selected' : '') + '>' + esc(s.name) + (s.teacher_id === me.id ? '' : ' ' + S.t('(osztályfőnökként)')) + '</option>'; }).join('');
  }
  function liveName(x) { return S.t('{c} {s}', { c: x.c, s: x.s }); }
  /* list: liveList(...); names(cid, sid) → { c, s } a megerősítő kérdéshez */
  function bindStartForm(root, list, fixed, names) {
    var f = root.querySelector('#nl-lvf'); if (!f) return;
    if (TPLME && TPLME.bell) [].forEach.call(f.querySelectorAll('[data-b]'), function (x) { x.disabled = true; });
    var cs = f.querySelector('#nl-lvc'), ss = f.querySelector('#nl-lvs'), ow = f.querySelector('#nl-lvo'), wb = f.querySelector('#nl-lvw');
    function curX() { var id = cs ? cs.value : fixed; return list.filter(function (x) { return x.c.id === id; })[0] || list[0]; }
    function when() { return ow.checked ? localAt(f.querySelector('#nl-lvd').value, f.querySelector('#nl-lvh').value) : new Date(); }
    function hint() {
      var d = when(), p = f.querySelector('#nl-lvp');
      p.textContent = isNaN(d) ? '' : S.t('Becsült óraszám: {p}. óra ({d}, {t}) – ha foglalt, a következő szabad.', { p: guessPeriod(d), d: huDate(isoDate(d)) + ' ' + huDay(isoDate(d)), t: pad(d.getHours()) + ':' + pad(d.getMinutes()) });
    }
    if (cs) cs.addEventListener('change', function () { var x = curX(); ss.innerHTML = subOpts(x, x.subs[0]); f.querySelector('#nl-lvsl').hidden = x.subs.length <= 1; });
    ow.addEventListener('change', function () { wb.hidden = !ow.checked; f.querySelector('.nl-lvgo').textContent = ow.checked ? S.t('▶️ Óra pótlása (indítás a megadott időponttal)') : S.t('▶️ Óra indítása'); hint(); });
    f.addEventListener('input', function (ev) {
      var t = ev.target, k = t.getAttribute && t.getAttribute('data-b');
      if (k) {
        if (TPLME && TPLME.bell) return;
        var o = bell(); o[k] = k === 's' ? t.value : t.value === '' ? o[k] : +t.value; S.store.set('naplo.bell', o);
        f.querySelector('#nl-lvbp').textContent = bellPreview();
      }
      hint();
    });
    hint();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var x = curX(), sid = ss.value, at = when(), btn = f.querySelector('.nl-lvgo'), other = ow.checked;
      if (!sid) { setMsg(f, 'nl-lvm', S.t('Válassz tantárgyat.')); return; }
      if (isNaN(at) || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate(at))) { setMsg(f, 'nl-lvm', S.t('Add meg a dátumot és a kezdés idejét.')); return; }
      gate(other && at.getTime() > Date.now() + 7 * 864e5, S.t('A dátum a jövőben van ({d}). Biztosan így indítod?', { d: huDate(isoDate(at)) }), { ok: S.t('▶️ Igen, így indítom') }).then(function (go) { if (go) startIt(); });
      function startIt() {
      busy(btn, true); setMsg(f, 'nl-lvm', S.t('Indítás…'), true);
      runningMine().then(function (rs) {
        var same = !other && rs.filter(function (r) { return r.class_id === x.c.id && r.subject_id === sid; })[0];
        if (same) return { id: same.id, cont: true };
        var others = other ? [] : rs;
        var endQ = !others.length ? Promise.resolve(false) : dlg({ kind: 'choice', title: S.t('▶️ Még fut egy órád'), msg: S.t('Még fut egy órád: {o}. Befejezzem, mielőtt az újat indítom? (Mégse: nyitva marad, később is befejezheted.)', { o: others.map(function (r) { var n = names(r.class_id, r.subject_id); return liveName(n) + ' – ' + S.t('{t} óta', { t: hmOf(r.started_at) }); }).join(', ') }),
          buttons: [{ r: 'end', label: S.t('⏹ Igen, befejezem'), primary: true }, { r: 'keep', label: S.t('Nyitva hagyom') }], cancel: S.t('Mégse – nem indítok') });
        return endQ.then(function (ans) {
          if (ans === null) throw { __cancel: true };
          return Promise.all(ans === 'end' ? others.map(function (r) { return endLive(r.id, r.started_at); }) : []).then(function () { return createLive(x.c.id, sid, at); });
        });
      }).then(function (r) {
        S.store.set('naplo.lastlive', { c: x.c.id, s: sid });
        flash = r.cont ? S.t('▶️ Ez az óra már fut – folytatod.') : '';
        location.hash = '#/naplo/o/' + x.c.id + '/elo/' + r.id;
      }).catch(function (e) { busy(btn, false); setMsg(f, 'nl-lvm', e && e.__cancel ? '' : errText(e, 'ora')); });
      }
    });
  }
  /* a kezdőlap „🔴 Folyamatban” kártyája */
  function runningCard(rs, names) {
    if (!rs || !rs.length) return '';
    return '<section class="card pad nl-lvrun" role="status">' + rs.map(function (r) {
      var n = names(r.class_id, r.subject_id);
      return '<p class="nl-lvrunl"><span><b>' + S.t('🔴 Folyamatban:') + '</b> ' + esc(liveName(n)) + ' – ' + esc(S.t('{t} óta ({m} perc)', { t: hmOf(r.started_at), m: mins(r.started_at) })) + '</span>' +
        '<a class="btn primary" href="#/naplo/o/' + r.class_id + '/elo/' + r.id + '">' + S.t('▶️ Folytatás') + '</a></p>';
    }).join('') + '</section>';
  }

  /* ---------- az élő óra képernyője ---------- */
  function liveGrades(L) {
    function mk(by) { var b = sb.from('naplo_grades').select(GSEL + (by ? ',lesson_id' : '')).eq('class_id', L.class_id).eq('subject_id', L.subject_id); return by ? b.eq('lesson_id', L.id) : b.eq('date', L.date).eq('kind', 'evkozi'); }
    function old() { return soft(q(mk(false))).then(function (x) { return (x || []).filter(function (g) { return !g.column_id; }); }); }
    if (gLidCol === false) return old();
    return q(mk(true)).then(function (x) { gLidCol = true; return x || []; }, function (e) { if (!colMiss(e, /lesson_id/)) return []; gLidCol = false; return old(); });
  }
  function pageLive(main, ctx, lid, params) {
    var c = ctx.cls, t0 = tok, base = '#/naplo/o/' + c.id;
    main.innerHTML = classHead(ctx, '', [[S.t('Órák'), base + '/orak'], [S.t('▶️ Élő óra')]]) + loading();
    Promise.all([
      q(sb.from('naplo_lessons').select('*').eq('id', lid).eq('class_id', c.id).maybeSingle()),
      q(sb.from('naplo_attendance').select('student_id,status,late_minutes').eq('lesson_id', lid)),
      q(sb.from('naplo_notes').select('student_id,kind,body').eq('lesson_id', lid))
    ]).then(function (r) {
      if (t0 !== tok) return;
      var L = r[0];
      if (!L) { setLocalLive(lid, null); main.innerHTML = classHead(ctx, '', [[S.t('Órák'), base + '/orak'], [S.t('▶️ Élő óra')]]) + '<p class="card pad">' + S.t('Ez az óra nem található (lehet, hogy törölték).') + ' <a href="' + base + '/orak">' + S.t('Vissza az órákhoz') + '</a></p>'; return; }
      if (!ctx.canWrite(L.subject_id)) { location.replace(base + '/ora/' + lid); return; }
      liveCol = Object.prototype.hasOwnProperty.call(L, 'started_at');
      return Promise.all([liveGrades(L), ptLoad({ class_id: c.id, lesson_id: lid })]).then(function (x) { if (t0 === tok) liveUI(main, ctx, L, r[1] || [], r[2] || [], x[0] || [], params, x[1] || []); });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '') + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }
  function liveUI(main, ctx, L, attRows, noteRows, gradeRows, params, ptRows) {
    var c = ctx.cls, sid = L.subject_id, base = '#/naplo/o/' + c.id, t0 = tok, subName = (ctx.sub[sid] || {}).name || '?';
    var textOnly = gRule(c, 'evkozi') === 'text', pts = gPonts(c, 'evkozi');
    var att = {}, nts = {}, grs = {}, has = {};
    attRows.forEach(function (a) { att[a.student_id] = { st: a.status, late: a.late_minutes }; has[a.student_id] = 1; });
    noteRows.forEach(function (n) { (nts[n.student_id] = nts[n.student_id] || {})[n.kind] = n.body || ''; has[n.student_id] = 1; });
    gradeRows.forEach(function (g) { (grs[g.student_id] = grs[g.student_id] || []).push(g); has[g.student_id] = 1; });
    var pls = {}; (ptRows || []).forEach(function (r) { (pls[r.student_id] = pls[r.student_id] || []).push(r); has[r.student_id] = 1; });
    var stus = stuRows(ctx, sid, function (id) { return !!has[id]; });
    var missing = stuFor(ctx, sid).filter(function (s) { return !att[s.id]; });
    stus.forEach(function (s) { if (!att[s.id]) att[s.id] = { st: 'jelen', late: null }; if (!nts[s.id]) nts[s.id] = {}; if (!grs[s.id]) grs[s.id] = []; if (!pls[s.id]) pls[s.id] = []; });
    var st = lStart(L), ended = lEnd(L), mode = 'menu', open = '', txtOn = !textOnly && gradeYear(c) >= 3 && gtxPref(c.id, sid), LV = tplMe(c.id).live, TDL = tplMe(c.id), LVW = LV.w || (TDL.cats[LV.cat] || {}).w || 100;
    var stack = [], chain = Promise.resolve(), pend = 0, toastT = 0;
    var MODES = [['menu', S.t('👆 Egyenként'), S.t('Koppints egy diákra: megnyílik a gyors menü (jelenlét, pont / jegy, feljegyzés).')],
      ['hiany', S.t('❌ Hiányzók'), S.t('Névsorolvasás: koppints azokra, akik hiányoznak (újra koppintva: mégis jelen).')],
      ['hazi', S.t('📓 Házi ellenőrzés'), S.t('Koppints azokra, akiknek hiányzik a házi feladata (újra koppintva: törlés).')],
      ['felsz', S.t('🎒 Felszerelés'), S.t('Koppints azokra, akiknek hiányzik a felszerelése (újra koppintva: törlés).')]];
    function nm(id) { return (ctx.stu[id] || {}).full_name || '?'; }
    function hasN(id, k) { return Object.prototype.hasOwnProperty.call(nts[id] || {}, k); }
    main.innerHTML = classHead(ctx, '', [[S.t('Órák'), base + '/orak'], [huDate(L.date) + ' ' + S.t('{p}. óra', { p: L.period }), base + '/ora/' + L.id], [S.t('▶️ Élő óra')]]) +
      '<section class="card pad nl-lvhead" id="nl-lv">' +
      '<div class="nl-lvtitle"><h2>' + (ended ? '⏹️ ' : '🔴 ') + esc(c.name) + ' · ' + esc(subName) + '</h2>' +
      '<span class="nl-lvclock" id="nl-lvck"></span></div>' +
      '<label class="nl-f nl-lvtopic"><span>' + S.t('Az óra témája (nem kötelező)') + '</span><input id="nl-lvtp" maxlength="200" value="' + esc(L.topic || '') + '" placeholder="' + esc(S.t('pl. Hull a pelyhes fehér hó')) + '"></label>' +
      '<div class="nl-lvbar"><button type="button" class="btn nl-lvub" id="nl-lvu" aria-expanded="false" aria-controls="nl-lvops">' + S.t('↩ Visszavonás') + '</button>' +
      '<button type="button" class="btn" id="nl-lvall">' + S.t('✔ Mindenki jelen') + '</button>' +
      (ended ? '<a class="btn" href="' + base + '/ora/' + L.id + '">' + S.t('📄 Óra részletei') + '</a>' : '<button type="button" class="btn primary nl-lvend" id="nl-lvend">' + S.t('⏹️ Óra befejezése') + '</button>') + '</div>' +
      '<div class="nl-lvmodes" role="radiogroup" aria-label="' + esc(S.t('Koppintás módja')) + '">' + MODES.map(function (m) { return '<button type="button" class="chip' + (m[0] === mode ? ' on' : '') + '" role="radio" aria-checked="' + (m[0] === mode) + '" data-m="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
      '<p class="nl-lvhint" id="nl-lvmh">' + MODES[0][2] + '</p><p class="muted nl-lvsum" id="nl-lvsm" aria-live="polite"></p></section>' +
      '<section class="card pad nl-lvops" id="nl-lvops" data-jlive="1" aria-label="' + esc(S.t('Ennek az órának a műveletei')) + '" hidden></section>' +
      (ended ? '<p class="nl-msg">' + esc(S.t('⏹️ Ez az óra már befejeződött ({t}). Amit itt módosítasz, az is azonnal mentődik.', { t: huTime(ended) })) + '</p>' : '') +
      (liveCol === false ? '<p class="nl-msg">' + esc(NO13) + '</p>' : '') +
      (!st && !ended ? '<p class="muted nl-hint">' + S.t('Ennek az órának nincs rögzített kezdési ideje (a régi módon vették fel) – az óra részleteinél megadhatod.') + '</p>' : '') +
      ruleNote(c) + grpNote(ctx, sid) +
      (stus.length ? '<ul class="nl-lvgrid" id="nl-lvg" aria-label="' + esc(S.t('Diákok')) + '">' + stus.map(function (s) { return '<li><button type="button" class="nl-lvt" data-sid="' + s.id + '"></button></li>'; }).join('') + '</ul>' :
        '<p class="nl-msg bad">' + S.t('Ehhez a tantárgyhoz még nincs diák. Vedd fel őket a Diákok fülön (és ha csoport, a Tantárgyak fülön).') + '</p>') +
      '<div class="nl-lvsheet" id="nl-lvsh" role="dialog" aria-modal="false" aria-labelledby="nl-lvshn" hidden></div>' +
      '<div class="nl-lvtoast" id="nl-lvto" role="status" aria-live="polite" hidden></div>';
    flash = '';
    var root = main.querySelector('#nl-lv'), grid = main.querySelector('#nl-lvg'), sheet = main.querySelector('#nl-lvsh'), tp = main.querySelector('#nl-lvtp');
    guard = function () { return pend > 0 && main.contains(root); };
    function clock() {
      var el = main.querySelector('#nl-lvck'); if (!el) return false;
      var per = S.t('{p}. óra', { p: L.period });
      var ago = Date.now() - new Date(st).getTime();
      el.textContent = !st ? per + ' · ' + huDate(L.date) : ended ? S.t('{d} · {a}–{b} ({m} perc) · {p}', { d: huDate(L.date), a: hmOf(st), b: hmOf(ended), m: mins(st, ended), p: per }) :
        ago >= 0 && ago < 12 * 36e5 ? S.t('▶️ {t} óta · {m} perce · {p}', { t: hmOf(st), m: mins(st), p: per }) + (isoDate(new Date(st)) !== today() ? ' · ' + huDate(L.date) : '') :
        S.t('🕒 Pótolt óra: {d} {t} · {p}', { d: huDate(L.date) + ' ' + huDay(L.date), t: hmOf(st), p: per });
      return true;
    }
    clock();
    if (st && !ended) liveTick(t0, function () { return !!main.querySelector('#nl-lvck'); }, function () { clock(); }, 20000);
    function toast(txt, bad) {
      var el = main.querySelector('#nl-lvto'); if (!el) return;
      el.textContent = txt; el.className = 'nl-lvtoast' + (bad ? ' bad' : ''); el.hidden = false;
      el.style.bottom = sheet.hidden ? '' : (sheet.offsetHeight + 10) + 'px';   /* a nyitott menü fölött */
      clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, bad ? 6000 : 2600);
    }
    /* 🎨 a jelvény is a jegyet adó tanár sablonja szerint (típusszín, szöveges minősítés színe) – mint a Jegyek fülön */
    function gFull(g) { return Object.assign({ subject_id: sid, class_id: c.id, created_by: me ? me.id : null }, g); }
    function gBadge(g) { return isPont(g.text_grade) ? '' : gChip(gFull(g), false, '', null, 'nl-lvgb' + (g.tmp ? ' nl-tmp' : '')); }
    function badges(id) {
      var a = att[id], h = '', pc = pontCnt(grs[id] || []);
      if (a.st === 'hianyzik') h += '<span class="nl-lvbd b-h">' + S.t('❌ hiányzik') + '</span>';
      else if (a.st === 'keses') h += '<span class="nl-lvbd b-k">⏰ ' + S.t('{m} perc', { m: a.late || '?' }) + '</span>';
      if (pc.p) h += '<span class="nl-lvbd" title="' + esc(S.t('piros pont')) + '">🔴' + (pc.p > 1 ? '×' + pc.p : '') + '</span>';
      if (pc.f) h += '<span class="nl-lvbd" title="' + esc(S.t('fekete pont')) + '">⚫' + (pc.f > 1 ? '×' + pc.f : '') + '</span>';
      h += (grs[id] || []).map(gBadge).join('');
      var pc2 = {}; (pls[id] || []).forEach(function (r) { pc2[r.point_key] = (pc2[r.point_key] || 0) + 1; });
      Object.keys(pc2).forEach(function (k) { var p = ptDefOf((pls[id].filter(function (r) { return r.point_key === k; })[0])); h += '<span class="nl-lvbd nl-lvpt"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + ' title="' + esc(p.l + ': ' + pc2[k]) + '">' + esc(p.i) + (pc2[k] > 1 ? '×' + pc2[k] : '') + '</span>'; });
      KINDS.forEach(function (k) { if (hasN(id, k[0])) h += '<span class="nl-lvbd" title="' + esc(k[1] + (nts[id][k[0]] ? ': ' + nts[id][k[0]] : '')) + '">' + k[3].split(' ')[0] + '</span>'; });
      return h;
    }
    function paintTile(id) {
      var b = grid && grid.querySelector('.nl-lvt[data-sid="' + id + '"]'); if (!b) return;
      var a = att[id], s = ctx.stu[id], sel = mode === 'hiany' ? a.st === 'hianyzik' : mode === 'hazi' ? hasN(id, 'hazi') : mode === 'felsz' ? hasN(id, 'felszereles') : false;
      b.className = 'nl-lvt st-' + a.st + (isOut(ctx, sid, s) ? ' nl-out' : '') + (sel ? ' sel' : '') + (open === id ? ' open' : '');
      b.setAttribute('aria-pressed', mode === 'menu' ? String(open === id) : String(sel));
      b.innerHTML = '<span class="nl-lvn">' + esc(s.full_name) + '</span>' + (isOut(ctx, sid, s) ? '<small class="muted">' + (s.active ? S.t('(nem jár erre az órára)') : S.t('(már nem jár ide)')) + '</small>' : '') + '<span class="nl-lvbs">' + badges(id) + '</span>';
    }
    function paintSum() {
      var h = 0, k = 0, p = 0, f = 0, g = 0, n = 0, sp = 0;
      stus.forEach(function (s) { var a = att[s.id]; if (a.st === 'hianyzik') h++; else if (a.st === 'keses') k++; var pc = pontCnt(grs[s.id]); p += pc.p; f += pc.f; g += grs[s.id].filter(function (x) { return !isPont(x.text_grade); }).length; n += Object.keys(nts[s.id]).length; sp += (pls[s.id] || []).length; });
      var el = main.querySelector('#nl-lvsm'); if (el) el.textContent = S.t('✔ {j} jelen (ebből ⏰ {k} késett) · ❌ {h} hiányzik', { j: stus.length - h, h: h, k: k }) + (pts ? ' · 🔴 ' + p + ' · ⚫ ' + f : '') + ' · ' + S.t('🔢 {g} értékelés · 📝 {n} feljegyzés', { g: g, n: n }) + (sp ? ' · ' + S.t('⭐ {n} saját pont', { n: sp }) : '') + (pend ? ' · ' + S.t('mentés…') : '');
    }
    /* ↩ az óra műveletei (a legújabb felül) – bármikor visszavonható, a 🕘 Műveleteim listából */
    function lvOps() { return me ? jLoad().ops.filter(function (op) { return op.lid === L.id && !jDone(op) && op.kind !== 'undo'; }).length : 0; }
    function paintUndo() {
      var u = main.querySelector('#nl-lvu'); if (!u) return;
      var n = lvOps(), op = me ? jLoad().ops.filter(function (o) { return o.lid === L.id && !jDone(o) && o.kind !== 'undo'; })[0] : null;
      u.innerHTML = S.t('↩ Visszavonás') + (n ? ' <b class="nl-lvun">' + n + '</b>' : '');
      u.title = op ? S.t('Utolsó: {l}', { l: op.label }) : S.t('Ennek az órának a műveletei');
    }
    var opsBox = main.querySelector('#nl-lvops');
    function opsPaint() {
      if (!opsBox || opsBox.hidden) { paintUndo(); return; }
      jPanel(opsBox, { lid: L.id }, { srv: !opsBox.__srv, max: 0, nolid: true, empty: S.t('Ezen az órán még nem csináltál semmit, amit vissza lehetne vonni.'),
        head: '<div class="nl-jch"><h2>' + S.t('↩ Ennek az órának a műveletei') + '</h2><button type="button" class="btn" data-a="lvopsx">' + S.t('✕ Bezárás') + '</button></div><p class="muted nl-hint">' + S.t('A legújabb felül. Bármelyik bármikor visszavonható – rákérdezünk előtte.') + ' <a href="#/naplo/muveletek?ora=' + L.id + '">' + S.t('Teljes lista') + '</a></p>',
        after: function (txt) {
          /* a jelölések a szerverről töltődnek újra (a futó mentések után) */
          jLiveOpen = L.id; flash = txt;
          chain.then(function () { if (t0 === tok) route(lastRoute.main, lastRoute.seg, lastRoute.params); });
        } });
      opsBox.__srv = true;
      paintUndo();
    }
    if (opsBox) { opsBox.__jp = opsPaint; opsBox.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-a="lvopsx"]'); if (b) toggleOps(false); }); }
    function toggleOps(on) {
      var u = main.querySelector('#nl-lvu'); if (!opsBox) return;
      opsBox.hidden = !on; if (u) u.setAttribute('aria-expanded', String(!!on));
      if (on) { opsBox.__srv = false; opsPaint(); try { opsBox.scrollIntoView({ block: 'nearest' }); } catch (e) { /* */ } } else if (u) u.focus();
    }
    function paint(ids) { (ids || stus.map(function (s) { return s.id; })).forEach(paintTile); if (open && (!ids || ids.indexOf(open) >= 0)) sheetPaint(); paintSum(); }
    stus.forEach(function (s) { paintTile(s.id); }); paintSum();

    /* ----- műveletek: azonnal a felületen, sorban a szerveren; hiba esetén visszaáll ----- */
    function send(fn) { pend++; paintSum(); var p = chain.then(fn); chain = p.then(function () { pend--; paintSum(); }, function () { pend--; paintSum(); }); return p; }
    function run(op) {
      op.go(); paint(op.sids); stack.push(op); if (stack.length > 60) stack.shift(); paintUndo();
      /* 🕘 minden jelölés külön művelet a Műveleteim listában (az órához kötve) */
      send(function () { return jWith({ lid: L.id, cid: c.id, sub: sid, label: op.jl || '' }, op.save); }).then(function (r) { op.res = r; paintUndo(); }, function (e) {
        var i = stack.indexOf(op); if (i >= 0) stack.splice(i, 1);
        op.failed = true; op.back(); paint(op.sids); paintUndo();
        toast(errText(e) + ' ' + S.t('(Nem mentettem – visszaállítottam.)'), true);
      });
    }
    /* törlés óra közben (pont / jegy / feljegyzés elvétele): egy kattintásos rákérdezés */
    function runDel(op, what) {
      ask(S.t('Biztosan törölni szeretnéd?\n– {w}', { w: what }), { title: S.t('🗑 Törlés'), ok: S.t('🗑 Igen, törlöm') }).then(function (yes) { if (yes) { run(op); toast(S.t('🗑 Törölve: {w}', { w: what }) + ' · ' + S.t('↩ visszavonható')); } });
    }
    function attTxt(a) { return a.st === 'keses' ? S.t('késik {m} percet', { m: a.late }) : a.st === 'hianyzik' ? S.t('hiányzik') : S.t('jelen'); }
    function attWrite(id, a) {
      var v = { status: a.st, late_minutes: a.st === 'keses' ? Math.max(1, Math.min(90, +a.late || 5)) : null };
      return q(sb.from('naplo_attendance').update(v).eq('lesson_id', L.id).eq('student_id', id).select('student_id')).then(function (r) {
        if (r && r.length) return;
        return q(sb.from('naplo_attendance').insert(Object.assign({ lesson_id: L.id, class_id: c.id, student_id: id }, v)).select('student_id'));
      });
    }
    function attOp(id, stv, late) {
      var prev = { st: att[id].st, late: att[id].late }, nx = { st: stv, late: stv === 'keses' ? late || 5 : null };
      return { label: nm(id) + ' – ' + attTxt(nx), sids: [id], go: function () { att[id] = { st: nx.st, late: nx.late }; }, back: function () { att[id] = { st: prev.st, late: prev.late }; },
        save: function () { return attWrite(id, nx); }, unsave: function () { return attWrite(id, prev); } };
    }
    function noteWrite(id, k, b) {
      var w = sb.from('naplo_notes');
      if (b == null) return q(w.delete().eq('lesson_id', L.id).eq('student_id', id).eq('kind', k).select('id'));
      return q(w.update({ body: b }).eq('lesson_id', L.id).eq('student_id', id).eq('kind', k).select('id')).then(function (r) {
        if (r && r.length) return;
        return q(sb.from('naplo_notes').insert({ lesson_id: L.id, class_id: c.id, student_id: id, kind: k, body: b }).select('id'));
      });
    }
    /* body: undefined = ki-be kapcsolás; szöveg = beállítás; null = törlés */
    function noteOp(id, k, body) {
      var had = hasN(id, k), prev = had ? nts[id][k] : null;
      var nx = body === undefined ? (had ? null : '') : body;
      function set(v) { if (v == null) delete nts[id][k]; else nts[id][k] = v; }
      var lb = KIND[k][3] + (nx == null ? ' ' + S.t('törölve') : nx ? ': „' + nx + '”' : '');
      return { label: nm(id) + ' – ' + lb, sids: [id], go: function () { set(nx); }, back: function () { set(prev); },
        save: function () { return noteWrite(id, k, nx); }, unsave: function () { return noteWrite(id, k, prev); } };
    }
    function gIns(g) {
      var v = { class_id: c.id, subject_id: sid, student_id: g.student_id, kind: 'evkozi', date: L.date, category: LV.cat, weight: LVW, value: g.value, text_grade: g.text_grade, topic: clean(tp.value, 200) || null };
      if (gLidCol !== false) v.lesson_id = L.id;
      return q(sb.from('naplo_grades').insert(v).select(GSEL)).then(function (r) {
        var row = r && r[0]; if (!row) throw { code: '42501' };
        Object.assign(g, row); delete g.tmp; return row;
      }, function (e) { if (gLidCol !== false && colMiss(e, /lesson_id/)) { gLidCol = false; return gIns(g); } throw e; });
    }
    function gDel(g) { return q(sb.from('naplo_grades').delete().eq('id', g.id).select('id')).then(function (x) { if (!x || !x.length) throw { code: '42501' }; }); }
    function gradeOp(id, v) {
      var num = /^[1-5]$/.test(v), g = { tmp: true, student_id: id, kind: 'evkozi', value: num ? +v : null, text_grade: num ? null : v, date: L.date, weight: LVW, category: LV.cat };
      return { label: nm(id) + ' – ' + gText(g), sids: [id], go: function () { grs[id].push(g); }, back: function () { grs[id] = grs[id].filter(function (x) { return x !== g; }); },
        save: function () { return gIns(g); }, unsave: function () { return gDel(g); } };
    }
    function gradeDelOp(id, g) {
      return { label: nm(id) + ' – ' + gText(g) + ' ' + S.t('törölve'), sids: [id], go: function () { grs[id] = grs[id].filter(function (x) { return x !== g; }); }, back: function () { grs[id].push(g); },
        save: function () { return gDel(g); }, unsave: function () { delete g.id; return gIns(g); } };
    }
    /* ⭐ saját pont: azonnal a felületen, a háttérben mentve; visszavonható */
    function ptOp(id, k) {
      var p = ptDefIn(TDL, k) || { l: k, i: '⭐', v: true }, r = { tmp: true, student_id: id, point_key: k, class_id: c.id, subject_id: sid, lesson_id: L.id, date: L.date, created_by: me ? me.id : null, created_at: new Date().toISOString() };
      return { label: nm(id) + ' – ' + p.i + ' ' + p.l, sids: [id], go: function () { pls[id].push(r); }, back: function () { pls[id] = pls[id].filter(function (x) { return x !== r; }); },
        save: function () { return ptAdd({ class_id: c.id, student_id: id, subject_id: sid, lesson_id: L.id, point_key: k, date: L.date, private: !p.v }).then(function (x) { Object.assign(r, x); delete r.tmp; return x; }); },
        unsave: function () { return ptDel(r); } };
    }
    function ptDelOp(id, r) {
      var p = ptDefOf(r);
      return { label: nm(id) + ' – ' + p.i + ' ' + p.l + ' ' + S.t('törölve'), sids: [id], go: function () { pls[id] = pls[id].filter(function (x) { return x !== r; }); }, back: function () { pls[id].push(r); },
        save: function () { return ptDel(r); }, unsave: function () { var o = { class_id: c.id, student_id: id, subject_id: sid, lesson_id: L.id, point_key: r.point_key, date: L.date, private: !p.v }; return ptAdd(o).then(function (x) { Object.assign(r, x); return x; }); } };
    }
    function multi(label, ops) {
      var ids = ops.map(function (o) { return o.sids[0]; });
      return { label: label, sids: ids, go: function () { ops.forEach(function (o) { o.go(); }); }, back: function () { ops.slice().reverse().forEach(function (o) { o.back(); }); },
        save: function () { return ops.reduce(function (p, o) { return p.then(o.save); }, Promise.resolve()); },
        unsave: function () { return ops.slice().reverse().reduce(function (p, o) { return p.then(o.unsave); }, Promise.resolve()); } };
    }
    /* akinek még nincs jelenléti sora (új óra, vagy később került a csoportba): „jelen” – így számít bele a kimutatásokba */
    if (missing.length) send(function () {
      return q(sb.from('naplo_attendance').insert(missing.map(function (s) { return { lesson_id: L.id, class_id: c.id, student_id: s.id, status: 'jelen', late_minutes: null, justification: null }; })).select('student_id'));
    }).catch(function (e) { toast(errText(e), true); });

    /* ----- gyors menü egy diákhoz ----- */
    function gBtn(v, label, title) { return '<button type="button" class="nl-lvq q-g" data-g="' + v + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + label + '</button>'; }
    function sheetPaint() {
      if (!open) { sheet.hidden = true; sheet.innerHTML = ''; if (grid) grid.style.marginBottom = ''; return; }
      var id = open, a = att[id], s = ctx.stu[id], gl = grs[id] || [];
      var txtRow = scaleOf(sid).map(function (t) { return gBtn(t[0], esc(tgShort(t[0], tplSub(sid))) + '<small>' + esc(t[1]) + '</small>', tgLong(t[0], tplSub(sid))); }).join('');
      /* 🎨 a gyors menü sorai a sablonom szerinti sorrendben (rejtett sor nem látszik) */
      var PARTS = { jelen: '<div class="nl-lvrow" role="group" aria-label="' + esc(S.t('Jelenlét')) + '">' + ['jelen', 'hianyzik', 'keses'].map(function (v) {
          return '<button type="button" class="nl-lvq q-' + v + (a.st === v ? ' on' : '') + '" data-st="' + v + '" aria-pressed="' + (a.st === v) + '">' + (v === 'jelen' ? '✔ ' + ST.jelen : v === 'hianyzik' ? '❌ ' + ST.hianyzik : '⏰ ' + ST.keses) + '</button>';
        }).join('') + '</div>' +
        (a.st === 'keses' ? '<div class="nl-lvrow nl-lvlate" role="group" aria-label="' + esc(S.t('Késés percben')) + '">' + [5, 10, 15, 20, 30].map(function (m) { return '<button type="button" class="nl-lvq sm' + (+a.late === m ? ' on' : '') + '" data-late="' + m + '">' + S.t('{m} perc', { m: m }) + '</button>'; }).join('') + '</div>' : ''),
        jegy: '<div class="nl-lvrow" role="group" aria-label="' + esc(S.t('Értékelés')) + '">' +
        (pts && LV.pp ? gBtn('piros_pont', S.t('🔴 Piros pont')) + gBtn('fekete_pont', S.t('⚫ Fekete pont')) : '') +
        (textOnly ? txtRow : [1, 2, 3, 4, 5].map(function (v) { return gBtn(String(v), String(v), v + ' (' + GNAME[v] + ')'); }).join('') +
          '<button type="button" class="nl-lvq sm' + (txtOn ? ' on' : '') + '" data-a="txt" aria-pressed="' + txtOn + '">' + S.t('💬 szöveges') + '</button>') + '</div>' +
        (!textOnly && txtOn ? '<div class="nl-lvrow" role="group" aria-label="' + esc(S.t('Szöveges értékelés')) + '">' + txtRow + '</div>' : '') +
        '<p class="nl-wnote nl-lvw">' + esc(S.t('A jegy típusa: {t}', { t: (TDL.cats[LV.cat] || {}).l || '' })) + ' · ' + esc(LV.w && LV.w !== (TDL.cats[LV.cat] || {}).w ? S.t('Súly: {w} – az élő óra beállítása szerint (sablon)', { w: wLab(LVW) }) : wNoteTxt((TDL.cats[LV.cat] || {}).l, LVW, LVW)) + '</p>',
        pont: TDL.pts.filter(function (p) { return p.lv; }).length ? '<div class="nl-lvrow nl-lvptr" role="group" aria-label="' + esc(S.t('Saját pontok')) + '">' + TDL.pts.filter(function (p) { return p.lv; }).map(function (p) {
          var n = (pls[id] || []).filter(function (r) { return r.point_key === p.id; }).length;
          return '<button type="button" class="nl-lvq q-pt' + (p.s === '-' ? ' neg' : p.s === '+' ? ' pos' : '') + '" data-pk="' + esc(p.id) + '"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + ' title="' + esc(p.l + (p.d ? ' – ' + p.d : '')) + '">' + esc(p.i + ' ' + p.l) + ' +1' + (n ? ' <small>(' + n + ')</small>' : '') + '</button>';
        }).join('') + '</div>' : '',
        felj: '<div class="nl-lvrow" role="group" aria-label="' + esc(S.t('Feljegyzés')) + '">' + LV.nk.map(function (k) {
          var on = hasN(id, k); return '<button type="button" class="nl-lvq q-n' + (on ? ' on' : '') + '" data-k="' + k + '" aria-pressed="' + on + '">' + esc(noteOf(k, tplMe(c.id)).i + ' ' + noteOf(k, tplMe(c.id)).l) + '</button>';
        }).join('') + '</div>',
        megj: '<form class="nl-lvnote" data-a="note"><input maxlength="500" id="nl-lvni" value="' + esc(hasN(id, 'egyeb') ? nts[id].egyeb : '') + '" placeholder="' + esc(S.t('💬 Rövid megjegyzés / szöveges értékelés')) + '" aria-label="' + esc(S.t('Megjegyzés')) + '">' +
        '<button type="submit" class="btn">' + S.t('💾') + '</button></form>' };
      sheet.innerHTML = '<div class="nl-lvshi"><div class="nl-lvshh"><b id="nl-lvshn">' + esc(s.full_name) + '</b>' +
        '<button type="button" class="nl-lvx" data-a="close" aria-label="' + esc(S.t('Bezárás')) + '">✕</button></div>' +
        LV.rows.filter(function (r) { return !LV.hide[r]; }).map(function (r) { return PARTS[r]; }).join('') +
        ((pls[id] || []).length || gl.length || Object.keys(nts[id]).length ? '<div class="nl-lvgot"><span class="muted">' + S.t('Ezen az órán:') + '</span> ' +
          (pls[id] || []).map(function (r, i) { var p = ptDefOf(r); return '<button type="button" class="chip" data-dp="' + i + '" title="' + esc(S.t('Törlés: {g}', { g: p.l })) + '">' + esc(p.i) + ' ✕</button>'; }).join('') +
          gl.map(function (g, i) { return '<button type="button" class="chip nl-lvgc" data-dg="' + i + '" title="' + esc(S.t('Törlés: {g}', { g: gText(g) })) + '">' + gChip(gFull(g), false, '', null, 'nl-lvgb') + ' ✕</button>'; }).join('') +
          KINDS.filter(function (k) { return hasN(id, k[0]); }).map(function (k) { return '<button type="button" class="chip" data-dn="' + k[0] + '" title="' + esc(S.t('Törlés: {k}', { k: k[1] })) + '">' + esc(k[3] + (nts[id][k[0]] ? ': ' + nts[id][k[0]].slice(0, 30) : '')) + ' ✕</button>'; }).join('') + '</div>' : '') +
        '</div>';
      sheet.hidden = false;
      if (grid) grid.style.marginBottom = (sheet.offsetHeight + 16) + 'px';   /* a menü ne takarja el az utolsó sort */
    }
    function openSheet(id) {
      var was = open; open = open === id ? '' : id;
      if (was) paintTile(was); if (open) paintTile(open);
      sheetPaint();
      if (open) { var f = sheet.querySelector('.nl-lvq.on') || sheet.querySelector('.nl-lvq'); if (f) f.focus({ preventScroll: true }); }
    }
    sheet.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('button'); if (!b || !open) return;
      var id = open;
      if (b.getAttribute('data-a') === 'close') { var was = open; open = ''; paintTile(was); sheetPaint(); var t = grid.querySelector('.nl-lvt[data-sid="' + was + '"]'); if (t) t.focus(); return; }
      if (b.getAttribute('data-a') === 'txt') { txtOn = !txtOn; sheetPaint(); return; }
      if (b.hasAttribute('data-st')) { var v = b.getAttribute('data-st'); if (att[id].st !== v) run(attOp(id, v, 5)); return; }
      if (b.hasAttribute('data-late')) { var m = +b.getAttribute('data-late'); if (+att[id].late !== m) run(attOp(id, 'keses', m)); return; }
      if (b.hasAttribute('data-g')) { run(gradeOp(id, b.getAttribute('data-g'))); toast(S.t('✔ {l}', { l: stack.length ? stack[stack.length - 1].label : '' })); return; }
      if (b.hasAttribute('data-k')) { var nk = b.getAttribute('data-k'); if (hasN(id, nk)) runDel(noteOp(id, nk), nm(id) + ' – ' + KIND[nk][1]); else run(noteOp(id, nk)); return; }
      if (b.hasAttribute('data-dg')) { var g = grs[id][+b.getAttribute('data-dg')]; if (g) runDel(gradeDelOp(id, g), nm(id) + ' – ' + (isPont(g.text_grade) ? (g.text_grade === 'piros_pont' ? S.t('🔴 Piros pont') : S.t('⚫ Fekete pont')) + ' −1' : gText(g))); return; }
      if (b.hasAttribute('data-pk')) { run(ptOp(id, b.getAttribute('data-pk'))); toast(S.t('✔ {l}', { l: stack.length ? stack[stack.length - 1].label : '' }) + (ptSrv === false ? ' · ' + S.t('(csak ezen a gépen)') : '')); return; }
      if (b.hasAttribute('data-dp')) { var pr = pls[id][+b.getAttribute('data-dp')]; if (pr) { var pd = ptDefOf(pr); runDel(ptDelOp(id, pr), nm(id) + ' – ' + pd.i + ' ' + pd.l + ' −1'); } return; }
      if (b.hasAttribute('data-dn')) { var dk = b.getAttribute('data-dn'); runDel(noteOp(id, dk, null), nm(id) + ' – ' + KIND[dk][1]); return; }
    });
    sheet.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (!open) return;
      var v = clean(sheet.querySelector('#nl-lvni').value, 500), had = hasN(open, 'egyeb');
      if (!v && !had) return;
      if (had && v === nts[open].egyeb) return;
      if (!v) { runDel(noteOp(open, 'egyeb', null), nm(open) + ' – ' + KIND.egyeb[1]); return; }
      run(noteOp(open, 'egyeb', v || null)); toast(v ? S.t('✔ Megjegyzés mentve: {n}', { n: nm(open) }) : S.t('Megjegyzés törölve: {n}', { n: nm(open) }));
    });
    function escKey(ev) { if (ev.key === 'Escape' && open) { var was = open; open = ''; paintTile(was); sheetPaint(); var t = grid && grid.querySelector('.nl-lvt[data-sid="' + was + '"]'); if (t) t.focus(); } }
    sheet.addEventListener('keydown', escKey); if (grid) grid.addEventListener('keydown', escKey);
    if (grid) grid.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('.nl-lvt'); if (!b) return;
      var id = b.getAttribute('data-sid');
      if (mode === 'menu') openSheet(id);
      else if (mode === 'hiany') run(attOp(id, att[id].st === 'hianyzik' ? 'jelen' : 'hianyzik'));
      else if (mode === 'hazi') { if (hasN(id, 'hazi')) runDel(noteOp(id, 'hazi'), nm(id) + ' – ' + KIND.hazi[1]); else run(noteOp(id, 'hazi')); }
      else if (mode === 'felsz') { if (hasN(id, 'felszereles')) runDel(noteOp(id, 'felszereles'), nm(id) + ' – ' + KIND.felszereles[1]); else run(noteOp(id, 'felszereles')); }
    });
    root.querySelector('.nl-lvmodes').addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-m]'); if (!b) return;
      mode = b.getAttribute('data-m');
      [].forEach.call(root.querySelectorAll('[data-m]'), function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
      MODES.forEach(function (m) { if (m[0] === mode) root.querySelector('#nl-lvmh').textContent = m[2]; });
      if (mode !== 'menu' && open) { var was = open; open = ''; paintTile(was); sheetPaint(); }
      paint();
    });
    root.querySelector('#nl-lvu').addEventListener('click', function () { toggleOps(opsBox && opsBox.hidden); });
    if (jLiveOpen === L.id) { jLiveOpen = ''; toggleOps(true); }
    paintUndo();
    root.querySelector('#nl-lvall').addEventListener('click', function () {
      var ops = stus.filter(function (s) { return att[s.id].st !== 'jelen'; }).map(function (s) { return attOp(s.id, 'jelen'); });
      if (!ops.length) { toast(S.t('Már mindenki jelen van.')); return; }
      var mo = multi(S.t('mindenki jelen ({n} diák)', { n: ops.length }), ops); mo.jl = S.t('✔ Mindenki jelen ({n} diák)', { n: ops.length });
      run(mo); toast(S.t('✔ Mindenki jelen.'));
    });
    /* téma: gépelés után kis késleltetéssel mentődik */
    var tpT = 0, tpSaved = L.topic || '';
    function tpSave() {
      clearTimeout(tpT); var v = clean(tp.value, 200);
      if (v === tpSaved) return;
      var old = tpSaved; tpSaved = v;
      send(function () { return q(sb.from('naplo_lessons').update({ topic: v || null }).eq('id', L.id).select('id')).then(function (r) { if (!r || !r.length) throw { code: '42501' }; L.topic = v; }); })
        .catch(function (e) { tpSaved = old; toast(errText(e) + ' ' + S.t('(A téma nem mentődött.)'), true); });
    }
    tp.addEventListener('input', function () { clearTimeout(tpT); tpT = setTimeout(tpSave, 900); });
    tp.addEventListener('change', tpSave);
    var endB = root.querySelector('#nl-lvend');
    if (endB) endB.addEventListener('click', function () {
      tpSave(); busy(endB, true);
      send(function () { return st ? endLive(L.id, st) : null; }).then(function () {
        var h = 0, k = 0, p = 0, f = 0, g = 0;
        stus.forEach(function (s) { var a = att[s.id]; if (a.st === 'hianyzik') h++; else if (a.st === 'keses') k++; var pc = pontCnt(grs[s.id]); p += pc.p; f += pc.f; g += grs[s.id].filter(function (x) { return !isPont(x.text_grade); }).length; });
        var spN = stus.reduce(function (a, s) { return a + (pls[s.id] || []).length; }, 0);
        flash = S.t('⏹️ Óra befejezve: {c} {s}. {j} jelen (ebből {k} késett), {h} hiányzott', { c: c.name, s: subName, j: stus.length - h, h: h, k: k }) + (pts ? ', 🔴 ' + p + ', ⚫ ' + f : '') + ', ' + S.t('értékelés: {g}', { g: g }) + (spN ? ', ' + S.t('⭐ saját pont: {n}', { n: spN }) : '') + '.';
        location.hash = base + '/ora/' + L.id + '?vege=1';
      }, function (e) { busy(endB, false); toast(errText(e), true); });
    });
    if (params && params.m && /^(hiany|hazi|felsz)$/.test(params.m)) { var mb = root.querySelector('[data-m="' + params.m + '"]'); if (mb) mb.click(); }
  }
  /* az óra részleteinél: időpont (kezdés–befejezés), élő nézet, időpont módosítása */
  function lessonTimeHtml(ctx, L, ro) {
    var st = lStart(L), en = lEnd(L), base = '#/naplo/o/' + ctx.cls.id;
    return '<div class="card pad nl-ltime"><p class="nl-ltimel">🕒 ' + (st ? '<b>' + hmOf(st) + (en ? '–' + hmOf(en) : '') + '</b> ' + (en ? S.t('({m} perc)', { m: mins(st, en) }) : '<span class="badge l3">' + S.t('🔴 folyamatban') + '</span>') :
      '<span class="muted">' + S.t('Nincs rögzített kezdési idő – a naptárban az óraszám ({p}.) szerint jelenik meg.', { p: L.period }) + '</span>') + '</p>' +
      (ro ? '' : '<p class="row nl-ltimeb"><a class="btn' + (st && !en ? ' primary' : '') + '" href="' + base + '/elo/' + L.id + '">' + (st && !en ? S.t('▶️ Folytatás (élő óra)') : S.t('▶️ Élő óra nézet (gyors jelölés)')) + '</a>' +
        '<button type="button" class="btn" id="nl-ltb">' + S.t('🕒 Időpont módosítása') + '</button></p>' +
        '<form id="nl-ltf" class="nl-ltf" hidden novalidate>' + (liveCol === false ? '<p class="nl-msg">' + esc(S.t('ℹ️ A kezdés és a befejezés idejét a szerver még nem tudja eltárolni (supabase/naplo-13.sql – szólj a napló üzemeltetőjének). A dátumot és az óraszámot lent, az óra adatainál módosíthatod.')) + '</p>' :
        '<div class="nl-lhead"><label class="nl-f nl-sm"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-ltd" value="' + L.date + '"></label>' +
        '<label class="nl-f nl-sm"><span>' + S.t('Kezdés') + '</span><input type="time" id="nl-lts" value="' + (st ? hmOf(st) : minHm(bellStarts()[L.period - 1])) + '"></label>' +
        '<label class="nl-f nl-sm"><span>' + S.t('Befejezés (üresen: nincs megadva)') + '</span><input type="time" id="nl-lte" value="' + (en ? hmOf(en) : st ? '' : minHm(bellStarts()[L.period - 1] + bell().l)) + '"></label></div>' +
        '<p class="muted nl-hint">' + S.t('Ha a dátum vagy a kezdés változik, az óraszámot a csengetési rend alapján újraszámoljuk (ha foglalt, a következő szabad).') + '</p>' +
        '<p class="row"><button type="submit" class="btn primary">' + S.t('💾 Időpont mentése') + '</button><button type="button" class="btn" id="nl-ltc">' + S.t('Mégse') + '</button></p>') + msgBox('nl-ltm') + '</form>') + '</div>';
  }
  function bindLessonTime(main, ctx, L, isDirty) {
    var f = main.querySelector('#nl-ltf'), b = main.querySelector('#nl-ltb'); if (!f || !b) return;
    var c = ctx.cls, st = lStart(L);
    b.addEventListener('click', function () { f.hidden = !f.hidden; var i = f.querySelector('input'); if (!f.hidden && i) i.focus(); });
    var cc = f.querySelector('#nl-ltc'); if (cc) cc.addEventListener('click', function () { f.hidden = true; });
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (liveCol === false) return;
      var d = f.querySelector('#nl-ltd').value, s = f.querySelector('#nl-lts').value, e = f.querySelector('#nl-lte').value, btn = f.querySelector('[type=submit]');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(f, 'nl-ltm', S.t('Add meg a dátumot.')); return; }
      if (!s && e) { setMsg(f, 'nl-ltm', S.t('A befejezéshez a kezdést is meg kell adni.')); return; }
      var sa = s ? localAt(d, s) : null, ea = e ? localAt(d, e) : null;
      if (ea && ea < sa) { setMsg(f, 'nl-ltm', S.t('A befejezés nem lehet a kezdés előtt.')); return; }
      if (ea && ea - sa > 12 * 36e5) { setMsg(f, 'nl-ltm', S.t('Egy óra legfeljebb 12 óráig tarthat.')); return; }
      gate(isDirty(), S.t('Az óra adatainál nem mentett változások vannak – az időpont mentése után elvesznek. Folytatod?'), { ok: S.t('✔ Igen, folytatom') }).then(function (ok) { if (ok) go(); });
      function go() {
      var moved = d !== L.date || (s || '') !== (st ? hmOf(st) : ''), tries = 0;
      busy(btn, true); setMsg(f, 'nl-ltm', S.t('Mentés…'), true);
      function attempt() {
        return (moved ? q(sb.from('naplo_lessons').select('id,period').eq('class_id', c.id).eq('subject_id', L.subject_id).eq('date', d)) : Promise.resolve([])).then(function (ls) {
          var taken = {}; (ls || []).forEach(function (x) { if (x.id !== L.id) taken[x.period] = 1; });
          var p = moved ? freePeriod(taken, sa ? guessPeriod(sa) : L.period) : L.period;
          if (!p) throw { message: 'nincs_szabad_ora' };
          return q(sb.from('naplo_lessons').update({ date: d, period: p, started_at: sa ? sa.toISOString() : null, ended_at: ea ? ea.toISOString() : null }).eq('id', L.id).select('id')).then(function (r) {
            if (!r || !r.length) throw { code: '42501' }; return p;
          }, function (er) { if ((String(er && er.code) === '23505' || /duplicate key/i.test(String(er && er.message))) && ++tries < 3) return attempt(); throw er; });
        });
      }
      attempt().then(function (p) {
        guard = null;
        flash = S.t('✔ Időpont módosítva: {d}{t}, {p}. óra.', { d: huDate(d) + ' ' + huDay(d), t: s ? ' ' + s + (e ? '–' + e : '') : '', p: p });
        route(main, ['o', c.id, 'ora', L.id], {});
      }, function (er) { busy(btn, false); setMsg(f, 'nl-ltm', errText(er, 'ora')); });
      }
    });
  }
  /* befejezés után (?vege=1) és ha az órán jegyet adtak: összegzés az óra részleteinél */
  function lessonSummary(ctx, L, rows, att, nts, gs, full, pls) {
    pls = pls || [];
    if (!full && !gs.length && !pls.length) return '';
    var pby = {}; pls.forEach(function (x) { (pby[x.student_id] = pby[x.student_id] || []).push(x); });
    var by = {}; gs.forEach(function (g) { (by[g.student_id] = by[g.student_id] || []).push(g); });
    function names(f) { var x = rows.filter(f); return x.length ? x.map(function (s) { return esc(s.full_name) + (att[s.id].st === 'keses' ? ' (' + S.t('{m} perc', { m: att[s.id].late }) + ')' : ''); }).join(', ') : '–'; }
    var gl = rows.filter(function (s) { return by[s.id]; }).map(function (s) {
      var pc = pontCnt(by[s.id]), o = by[s.id].filter(function (g) { return !isPont(g.text_grade); });
      return esc(s.full_name) + ': ' + (pc.p ? S.t('🔴 piros pont') + (pc.p > 1 ? ' ×' + pc.p : '') + ' ' : '') + (pc.f ? S.t('⚫ fekete pont') + (pc.f > 1 ? ' ×' + pc.f : '') + ' ' : '') + o.map(function (g) { return '<b>' + esc(g.value || (TEXTGM[g.text_grade] || [0, 0, '?'])[2]) + '</b>'; }).join(' ');
    });
    /* ⭐ saját pontok (pl. 🐌 Csiga) is az összegzésben */
    var pl = rows.filter(function (s) { return pby[s.id]; }).map(function (s) {
      var cnt = {}, one = {}; pby[s.id].forEach(function (x) { cnt[x.point_key] = (cnt[x.point_key] || 0) + 1; one[x.point_key] = x; });
      return esc(s.full_name) + ': ' + Object.keys(cnt).map(function (k) { var p = ptDefOf(one[k]); return esc(p.i + ' ' + p.l) + (cnt[k] > 1 ? ' ×' + cnt[k] : ''); }).join(', ');
    });
    var nH = rows.filter(function (s) { return att[s.id].st === 'hianyzik'; }).length, nK = rows.filter(function (s) { return att[s.id].st === 'keses'; }).length;
    var nl = []; KINDS.forEach(function (k) { var x = rows.filter(function (s) { return Object.prototype.hasOwnProperty.call(nts[s.id] || {}, k[0]); }); if (x.length) nl.push(esc(k[3]) + ': ' + x.map(function (s) { return esc(s.full_name); }).join(', ')); });
    return '<section class="card pad nl-lsum"><h3>' + (full ? S.t('📋 Az óra összegzése') : S.t('🔢 Az órán adott értékelések')) + '</h3><dl class="nl-lsuml">' +
      (full ? '<dt>' + S.t('👥 Jelenlét') + '</dt><dd>' + esc(S.t('{j} jelen (ebből {k} késett) · {h} hiányzik', { j: rows.length - nH, k: nK, h: nH })) + '</dd>' : '') +
      (full ? '<dt>' + S.t('❌ Hiányzott') + '</dt><dd>' + names(function (s) { return att[s.id].st === 'hianyzik'; }) + '</dd><dt>' + S.t('⏰ Késett') + '</dt><dd>' + names(function (s) { return att[s.id].st === 'keses'; }) + '</dd>' : '') +
      '<dt>' + S.t('🔢 Jegyek, piros / fekete pontok') + '</dt><dd>' + (gl.length ? gl.join('<br>') : '–') + '</dd>' +
      (full || pl.length ? '<dt>' + S.t('⭐ Saját pontok') + '</dt><dd>' + (pl.length ? pl.join('<br>') : '–') + '</dd>' : '') +
      (full ? '<dt>' + S.t('📝 Feljegyzések') + '</dt><dd>' + (nl.length ? nl.join('<br>') : '–') + '</dd>' : '') + '</dl></section>';
  }

  /* ---------- 👥 Diákok ---------- */
  function inviteBox(inv, what) {
    var link = baseUrl() + '#/naplo?kod=' + inv.code;
    var txt = S.t('Meghívó a MiTudi tanári naplójába ({w}). 1) Nyisd meg: {l} 2) Regisztrálj e-mail-címmel. 3) Írd be a kódot: {c} – érvényes eddig: {d}.', { w: what, l: link, c: fmtCode(inv.code), d: huTime(inv.expires_at) });
    return '<div class="nl-invite"><p class="nl-code" aria-label="' + esc(S.t('Meghívókód')) + '">' + fmtCode(inv.code) + '</p>' +
      '<p class="muted">' + S.t('Érvényes: {d}-ig, {n} alkalommal használható. Csak annak add oda, akinek szól!', { d: huTime(inv.expires_at), n: inv.max_uses }) + '</p>' +
      '<textarea class="nl-invtxt" readonly rows="4">' + esc(txt) + '</textarea>' +
      '<p class="row"><button type="button" class="btn nl-copy">' + S.t('📋 Szöveg másolása') + '</button></p></div>';
  }
  /* 🤝 tudja-e a szerver a meghívóval a SAJÁT tantárgyat átadni (supabase/naplo-18.sql)? */
  var hand18 = null;
  function handOk() {
    if (hand18 !== null) return Promise.resolve(hand18);
    return q(sb.rpc('naplo_invite_handover_ok')).then(function (r) { hand18 = r === true || (Array.isArray(r) && r[0] === true); return hand18; }, function (e) {
      if (/PGRST202|42883|naplo_invite_handover_ok|schema cache/.test(((e && e.message) || '') + ' ' + ((e && e.code) || ''))) hand18 = false;
      return false;
    });
  }
  function bindCopy(root) {
    [].forEach.call(root.querySelectorAll('.nl-copy'), function (b) {
      if (b._nl) return; b._nl = 1;
      b.addEventListener('click', function () {
        var ta = b.closest('.nl-invite').querySelector('textarea'), done = function () { b.textContent = S.t('✔ Másolva'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); });
        else { ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* kézzel */ } }
      });
    });
  }
  function tabStudents(main, ctx) {
    var c = ctx.cls, own = ctx.owner && !c.archived, t0 = tok;
    main.innerHTML = classHead(ctx, 'diakok') +
      (own ? '<details class="card pad nl-add"' + (ctx.students.length ? '' : ' open') + '><summary><b>' + S.t('➕ Diákok felvétele') + '</b></summary>' +
        '<p class="muted">' + S.t('Egy sorba egy nevet írj (pl. másold be egy táblázatból) – vesszővel, pontosvesszővel vagy tabulátorral elválasztva is jó. A diákoknak nem kell fiók.') + '</p>' +
        '<textarea id="nl-names" rows="6" placeholder="' + esc(S.t('Abai Bence\nBakos Csilla\n…')) + '"></textarea>' +
        '<div id="nl-npv" aria-live="polite"></div>' +
        '<p><button type="button" class="btn primary" id="nl-addb" disabled>' + S.t('➕ Felvétel') + '</button></p>' + msgBox('nl-addm') + '</details>' : '') +
      '<div id="nl-sl">' + loading() + '</div>';
    flash = '';
    var linksP = q(sb.from('naplo_links').select('id,student_id,kind,user_id').eq('class_id', c.id));
    var invP = ctx.owner ? q(sb.from('naplo_invites').select('*').eq('class_id', c.id).neq('kind', 'tanar').order('created_at', { ascending: false })) : Promise.resolve([]);
    Promise.all([linksP, invP]).then(function (r) {
      if (t0 !== tok) return;
      var lk = {}, inv = {};
      (r[0] || []).forEach(function (k) { (lk[k.student_id] = lk[k.student_id] || []).push(k); });
      var now = new Date().toISOString();
      (r[1] || []).forEach(function (v) { if (!v.revoked && v.uses < v.max_uses && v.expires_at > now) (inv[v.student_id] = inv[v.student_id] || []).push(v); });
      var box = main.querySelector('#nl-sl');
      if (!ctx.students.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Még nincs diák az osztályban.') + '</p>'; return; }
      box.innerHTML = '<ul class="nl-slist">' + ctx.students.map(function (s, i) {
        var ks = lk[s.id] || [], par = ks.filter(function (k) { return k.kind === 'szulo'; }).length, di = ks.some(function (k) { return k.kind === 'diak'; }), iv = inv[s.id] || [];
        return '<li class="card nl-stu' + (s.active ? '' : ' off') + '" data-sid="' + s.id + '"><div class="nl-stop"><span class="nl-no">' + (i + 1) + '.</span> <a href="#/naplo/o/' + c.id + '/diak/' + s.id + '"><b>' + esc(s.full_name) + '</b></a>' +
          (s.active ? '' : ' <span class="badge">' + S.t('már nem jár ide') + '</span>') +
          (own && gluedParts(s.full_name).length > 1 ? ' <button type="button" class="btn sm nl-splitb" data-a="split" title="' + esc(S.t('Ez több összeragadt névnek tűnik')) + '">' + esc(S.t('✂️ Szétbontás: {l}?', { l: gluedParts(s.full_name).join(' / ') })) + '</button>' : '') +
          ' <span class="badge' + (par ? ' l1' : '') + '">' + S.t('👪 {n} szülő', { n: par }) + '</span>' + (di ? ' <span class="badge l1">' + S.t('🎒 diákfiók') + '</span>' : '') +
          (iv.length ? ' <span class="badge l2">' + S.t('{n} aktív kód', { n: iv.length }) + '</span>' : '') + '</div>' +
          '<div class="row nl-sbtn"><a class="btn" href="#/naplo/o/' + c.id + '/diak/' + s.id + '">' + S.t('📄 Diáklap') + '</a>' +
          (own ? '<button type="button" class="btn" data-a="inv-szulo">' + S.t('👪 Szülői kód') + '</button><button type="button" class="btn" data-a="inv-diak">' + S.t('🎒 Diákkód') + '</button>' +
            '<details class="nl-more"><summary class="btn">' + S.t('⋯ Továbbiak') + '</summary><div class="nl-morebox">' +
            '<button type="button" class="btn" data-a="ren">' + S.t('✏️ Átnevezés') + '</button>' +
            '<button type="button" class="btn" data-a="act">' + (s.active ? S.t('🚪 Már nem jár ide') : S.t('↩ Újra az osztály tagja')) + '</button>' +
            (ks.length ? '<button type="button" class="btn" data-a="unl">' + S.t('🔗 Kapcsolatok bontása ({n})', { n: ks.length }) + '</button>' : '') +
            (iv.length ? '<button type="button" class="btn" data-a="rev">' + S.t('⛔ Aktív kódok visszavonása') + '</button>' : '') +
            (gluedParts(s.full_name).length > 1 ? '<button type="button" class="btn" data-a="split">' + S.t('✂️ Szétbontás több diákra') + '</button>' : '') +
            '<button type="button" class="btn nl-danger" data-a="del">' + S.t('🗑 Törlés minden adatával') + '</button></div></details>' : '') + '</div>' +
          '<div class="nl-invslot"></div></li>';
      }).join('') + '</ul>';
      if (!own) return;
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button[data-a]'); if (!b) return;
        var li = b.closest('.nl-stu'), sid = li.getAttribute('data-sid'), s = ctx.stu[sid], a = b.getAttribute('data-a'), slot = li.querySelector('.nl-invslot');
        function fail(e) { slot.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; busy(b, false); }
        function reload() { route(main, ['o', c.id, 'diakok'], {}); }
        if (a === 'inv-szulo' || a === 'inv-diak') {
          var kind = a.slice(4); busy(b, true);
          q(sb.rpc('naplo_invite_create', { p_class: c.id, p_kind: kind, p_student: sid, p_days: 14, p_uses: kind === 'szulo' ? 2 : 1 })).then(function (rows) {
            busy(b, false);
            slot.innerHTML = inviteBox(rows[0], kind === 'szulo' ? S.t('{n} szülőjének', { n: s.full_name }) : S.t('{n} diáknak', { n: s.full_name })) +
              '<p class="muted">' + (kind === 'szulo' ? S.t('Két szülő is használhatja (két külön fiókkal).') : S.t('Egy diákfiók kapcsolódhat a diákhoz.')) + '</p>';
            bindCopy(slot);
          }, fail);
        } else if (a === 'ren') {
          askText(S.t('{n} új neve:', { n: s.full_name }), s.full_name, { title: S.t('✏️ Diák átnevezése'), label: S.t('Új név'), max: 100, ok: S.t('✔ Átnevezés'),
            check: function (v) { return clean(v, 100).length < 2 ? S.t('Legalább 2 betű legyen.') : ''; } }).then(function (n) {
            if (n == null) return; n = clean(n, 100);
            q(sb.from('naplo_students').update({ full_name: n }).eq('id', sid)).then(reload, fail);
          });
        } else if (a === 'act') {
          q(sb.from('naplo_students').update({ active: !s.active }).eq('id', sid)).then(reload, fail);
        } else if (a === 'unl') {
          ask(S.t('Bontod {n} összes szülői / diák kapcsolatát? Ők ezután nem látják az adatait (új kóddal újra kapcsolódhatnak).', { n: s.full_name }), { danger: true, ok: S.t('🔗 Igen, bontom') }).then(function (ok) {
            if (ok) q(sb.from('naplo_links').delete().eq('student_id', sid)).then(reload, fail);
          });
        } else if (a === 'rev') {
          q(sb.from('naplo_invites').update({ revoked: true }).eq('student_id', sid).eq('revoked', false)).then(reload, fail);
        } else if (a === 'split') {
          splitStu(s, b, fail);
        } else if (a === 'del') {
          /* 2 lépés: biztosan? → a diák nevének beírása (elírásnál a párbeszédablak nyitva marad, és nem töröl) */
          ask(S.t('Biztosan törölni szeretnéd {n} diákot? Minden jelenléti adata, feljegyzése, jegye, pontja és kapcsolata törlődik. Utána a „🕘 Műveleteim” listából visszaállítható (a szülői / diák kapcsolatokhoz viszont új kód kell).\n\nHa csak elment az osztályból, inkább a „🚪 Már nem jár ide” gombot használd.', { n: s.full_name }),
            { danger: true, title: S.t('🗑 Diák végleges törlése (1/2)'), ok: S.t('Tovább a törléshez ›') }).then(function (ok) {
            if (!ok) return null;
            return askText(S.t('A megerősítéshez írd be a diák nevét pontosan így: {n}', { n: s.full_name }), '', { danger: true, title: S.t('🗑 Diák végleges törlése (2/2)'), label: S.t('A diák neve'), max: 100, ok: S.t('🗑 Végleges törlés'),
              check: function (v) { return clean(v, 100) !== s.full_name ? S.t('A név nem egyezik – így nem törlöm. (Pontosan: {n})', { n: s.full_name }) : ''; } });
          }).then(function (x) {
            if (x == null) return;
            q(sb.from('naplo_students').delete().eq('id', sid)).then(function () { flash = S.t('🗑 {n} törölve.', { n: s.full_name }); reload(); }, fail);
          });
        }
      });
    }).catch(function (e) { var box = main.querySelector('#nl-sl'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    var addb = main.querySelector('#nl-addb'), nta = main.querySelector('#nl-names');
    /* 👀 előnézet mentés előtt: „3 diák lesz felvéve: …” + gyanús nevek (összeragadt, túl hosszú, kétszer, már van, hasonló) */
    function stuPlan() {
      var have = {}; ctx.students.forEach(function (s) { have[s.full_name.toLowerCase()] = s.full_name; });
      var names = (nta ? nta.value : '').split(/\r?\n|;|,|\t/).map(function (x) { return clean(x.replace(/^\s*\d+[.)]\s*/, ''), 100); }).filter(function (x) { return x.length >= 2; });
      var uniq = [], seen = {}, dupL = [], haveL = [], warn = [];
      names.forEach(function (n) {
        var k = n.toLowerCase();
        if (have[k]) { haveL.push(n); return; } if (seen[k]) { dupL.push(n); return; } seen[k] = 1; uniq.push(n);
        var caps = (n.match(/[A-ZÁÉÍÓÖŐÚÜŰ]/g) || []).length, glued = /[a-záéíóöőúüű][A-ZÁÉÍÓÖŐÚÜŰ]/.test(n);
        if (glued && (caps >= 3 || !/\s/.test(n))) warn.push({ n: n, why: S.t('összeragadt neveknek tűnik'), split: n.replace(/([a-záéíóöőúüű])(?=[A-ZÁÉÍÓÖŐÚÜŰ])/g, '$1 ').split(' ') });
        else if (n.length > 40) warn.push({ n: n, why: S.t('nagyon hosszú (több név egy sorban?)') });
        else if (!/\s/.test(n)) warn.push({ n: n, why: S.t('csak egy szó (hiányzik a vezeték- vagy keresztnév?)') });
        else { var sim = ctx.students.filter(function (s) { return lev(nrmName(s.full_name), nrmName(n), 2) <= 1; })[0]; if (sim) warn.push({ n: n, why: S.t('nagyon hasonlít egy meglévőre: {m}', { m: sim.full_name }) }); }
      });
      return { uniq: uniq, dup: dupL.length + haveL.length, dupL: dupL, haveL: haveL, warn: warn };
    }
    function stuPv() {
      var P = stuPlan(), box = main.querySelector('#nl-npv'); if (!box) return P;
      addb.disabled = !P.uniq.length;
      addb.textContent = P.uniq.length ? S.t('➕ Felvétel ({n} diák)', { n: P.uniq.length }) : S.t('➕ Felvétel');
      box.innerHTML = !nta.value.trim() ? '' : '<div class="nl-npv"><p><b>' + (P.uniq.length ? S.t('👀 {n} diák lesz felvéve:', { n: P.uniq.length }) : S.t('Nincs új név.')) + '</b></p>' +
        (P.uniq.length ? '<ol class="nl-npvl">' + P.uniq.map(function (n) { return '<li' + (P.warn.some(function (w) { return w.n === n; }) ? ' class="nl-npvw"' : '') + '>' + esc(n) + '</li>'; }).join('') + '</ol>' : '') +
        (P.warn.length ? '<div class="nl-npvx" role="alert"><b>' + S.t('⚠️ Nézd meg ezeket a neveket:') + '</b><ul>' + P.warn.map(function (w, i) {
          return '<li><q>' + esc(w.n) + '</q> – ' + esc(w.why) + (w.split && w.split.length > 1 ? ' <button type="button" class="btn sm" data-split="' + i + '">' + esc(S.t('✂️ Szétbontás: {l}', { l: pairUp(w.split).join(' / ') })) + '</button>' : '') + '</li>';
        }).join('') + '</ul></div>' : '') +
        (P.haveL.length ? '<p class="muted">' + esc(S.t('Már szerepel az osztályban, kihagyom: {l}', { l: P.haveL.join(', ') })) + '</p>' : '') +
        (P.dupL.length ? '<p class="muted">' + esc(S.t('Kétszer szerepel a listában, egyszer veszem fel: {l}', { l: P.dupL.join(', ') })) + '</p>' : '') + '</div>';
      box.__warn = P.warn;
      return P;
    }
    /* „KissAnnaNagyBéla” → „Kiss Anna” + „Nagy Béla” (kettesével: vezetéknév + keresztnév) */
    function pairUp(w) { var o = []; for (var i = 0; i < w.length; i += 2) o.push(w.slice(i, i + 2).join(' ')); return o; }
    /* ✂️ meglévő összeragadt diák szétbontása: az első név marad ennél a diáknál (a jegyei, adatai vele maradnak),
     * a többi új diákként jön létre; előnézettel, a nevek javíthatók; utána visszavonható */
    function splitStu(s, btn, fail) {
      var parts = gluedParts(s.full_name), have = {};
      ctx.students.forEach(function (x) { if (x.id !== s.id) have[x.full_name.toLowerCase()] = 1; });
      function plan(v) { return String(v || '').split(/[;\n]+/).map(function (x) { return clean(x, 100); }).filter(function (x) { return x.length >= 2; }); }
      function pv(l) {
        return '<p>' + esc(S.t('„{n}” több összeragadt névnek tűnik.', { n: s.full_name })) + '</p><ul class="ne-mvl"><li>' + S.t('✔ Ennél a diáknál marad (a jegyei, órái, kapcsolatai vele maradnak): <b>{n}</b>', { n: esc(l[0] || '–') }) + '</li>' +
          l.slice(1).map(function (n) { return '<li>' + (have[n.toLowerCase()] ? esc(S.t('⏭ {n} – már szerepel az osztályban, kihagyom', { n: n })) : esc(S.t('➕ Új diák: {n}', { n: n }))) + '</li>'; }).join('') + '</ul>' +
          '<p class="muted">' + esc(S.t('A neveket lent javíthatod (pontosvesszővel elválasztva). Az első név az eredeti diáké.')) + '</p>';
      }
      dlg({ kind: 'prompt', title: S.t('✂️ Szétbontás több diákra'), html: pv(parts), value: parts.join('; '), label: S.t('Nevek (pontosvesszővel elválasztva)'), max: 2000, ok: S.t('✂️ Szétbontás'),
        check: function (v) { var l = plan(v); return l.length < 2 ? S.t('Legalább két név kell (pontosvesszővel elválasztva).') : ctx.students.length + l.length - 1 > 80 ? S.t('Egy osztályban legfeljebb 80 diák lehet.') : ''; } }).then(function (v) {
        if (v == null) return;
        var l = plan(v), first = l[0], rest = l.slice(1).filter(function (n, i, a) { return !have[n.toLowerCase()] && a.indexOf(n) === i && n !== first; });
        busy(btn, true);
        var old = s.full_name, made = [];
        q(sb.from('naplo_students').update({ full_name: first }).eq('id', s.id).select('id')).then(function (r) {
          if (!r || !r.length) throw { code: '42501' };
          return rest.length ? q(sb.from('naplo_students').insert(rest.map(function (n) { return { class_id: c.id, full_name: n }; })).select('id,full_name')) : [];
        }).then(function (x) {
          made = (x || []).map(function (y) { return y.id; });
          undoBar(S.t('✂️ Szétbontva: {n} + {k} új diák.', { n: first, k: made.length }), function () {
            return q(sb.from('naplo_students').update({ full_name: old }).eq('id', s.id)).then(function () { return made.length ? q(sb.from('naplo_students').delete().in('id', made)) : null; });
          }, function () { if (t0 === tok) route(main, ['o', c.id, 'diakok'], {}); }, { cid: c.id });
          flash = S.t('✔ Szétbontva: {n} maradt, {k} új diák felvéve.', { n: first, k: made.length }); route(main, ['o', c.id, 'diakok'], {});
        }).catch(fail);
      });
    }
    if (nta) {
      nta.addEventListener('input', stuPv);
      main.querySelector('#nl-npv').addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('[data-split]'); if (!b) return;
        var w = main.querySelector('#nl-npv').__warn[+b.getAttribute('data-split')];
        nta.value = nta.value.split(/\r?\n/).map(function (l) { return l.indexOf(w.n) >= 0 ? l.replace(w.n, pairUp(w.split).join('\n')) : l; }).join('\n');
        stuPv(); nta.focus();
      });
    }
    if (addb) addb.addEventListener('click', function () {
      var P = stuPv(), uniq = P.uniq, dup = P.dup;
      if (!uniq.length) { setMsg(main, 'nl-addm', dup ? S.t('Ezek a nevek már szerepelnek az osztályban.') : S.t('Írj be legalább egy nevet (legalább 2 betű).')); return; }
      if (ctx.students.length + uniq.length > 80) { setMsg(main, 'nl-addm', S.t('Egy osztályban legfeljebb 80 diák lehet.')); return; }
      gate(P.warn.length > 0, S.t('{n} név gyanús (lásd a ⚠️ jelzést). Biztosan így veszed fel?', { n: P.warn.length }) + '\n\n' + P.warn.map(function (w) { return '• ' + w.n; }).join('\n'), { title: S.t('⚠️ Gyanús nevek'), ok: S.t('✔ Igen, így veszem fel'), cancel: S.t('Mégse – javítom') }).then(function (ok) { if (ok) addIt(uniq, dup); });
    });
    function addIt(uniq, dup) {
      busy(addb, true);
      q(sb.from('naplo_students').insert(uniq.map(function (n) { return { class_id: c.id, full_name: n }; }))).then(function () {
        flash = S.t('✔ {n} diák felvéve.', { n: uniq.length }) + (dup ? ' ' + S.t('({d} név már szerepelt, azokat kihagytam.)', { d: dup }) : '');
        route(main, ['o', c.id, 'diakok'], {});
      }, function (e) { busy(addb, false); setMsg(main, 'nl-addm', errText(e)); });
    }
  }
  /* összeragadt diáknév („Kiss AnnaNagy Bence…”, „KissAnnaNagyBéla”) → a nevek; egy név esetén [név] */
  function gluedParts(n) {
    n = String(n || '');
    var caps = (n.match(/[A-ZÁÉÍÓÖŐÚÜŰ]/g) || []).length;
    if (!/[a-záéíóöőúüű][A-ZÁÉÍÓÖŐÚÜŰ]/.test(n) || !(caps >= 3 || !/\s/.test(n))) return [n];
    var p = n.replace(/([a-záéíóöőúüű])(?=[A-ZÁÉÍÓÖŐÚÜŰ])/g, '$1|').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
    if (p.every(function (x) { return !/\s/.test(x); })) { var o = []; for (var i = 0; i < p.length; i += 2) o.push(p.slice(i, i + 2).join(' ')); p = o; }
    return p.length > 1 ? p : [n];
  }

  /* 2️⃣ 2. évfolyamon a kiv / jó / mgf / gyt / nfm skála javasolt: ajánló sáv (Tantárgyak fül; Jegyek fülön egyszer, elrejthető).
   * Átállítás után a már beírt KT / JT / MT / FSZ jegyek megmaradnak és érvényesek; az átírásukat egyenként, jóváhagyással ajánljuk fel. */
  var N2M5 = { kivalo: 'm_kiv', jol: 'm_jo', megfelelt: 'm_mgf', felzarkozas: 'm_gyt' };
  function m5Subs(ctx) { var y = gradeYear(ctx.cls); return (y === 1 || y === 2) && !ctx.cls.archived ? ctx.subjects.filter(function (s) { return s.text_scale !== 'mf5' && (ctx.owner || s.teacher_id === me.id); }) : []; }
  function m5Offer(main, ctx, box, where, done) {
    if (!box) return;
    var list = m5Subs(ctx), hk = 'naplo.m5aj.' + ctx.cls.id;
    if (!list.length || (where === 'jegyek' && S.store.get(hk, 0))) { box.innerHTML = ''; return; }
    var y1 = gradeYear(ctx.cls) === 1;
    box.innerHTML = '<section class="card pad nl-m5of" role="note"><p><b>' + (y1 ? S.t('1️⃣ 1. évfolyamon a kiv / jó / mgf / gyt skála javasolt (4 szint: kiválóan megfelelt, jól megfelelt, megfelelt, gyengén teljesített – nfm nincs).') : S.t('2️⃣ 2. évfolyamon a kiv / jó / mgf / gyt / nfm skála javasolt (5 szint, a „nem felelt meg” – nfm – is).')) + '</b></p>' +
      '<p class="muted">' + esc(S.t('Még a négyszintű (K / J / M / F) skálán: {l}. A már beírt jegyek megmaradnak és érvényesek maradnak.', { l: list.map(function (x) { return x.name; }).join(', ') })) + '</p>' +
      '<p class="row"><button type="button" class="btn primary" data-m5="go">' + S.t('✔ Átállítás (mindegyik tantárgy)') + '</button> <button type="button" class="btn" data-m5="no">' + S.t('Most nem') + '</button></p><div class="nl-m5res"></div></section>';
    box.onclick = function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-m5]'); if (!b) return;
      var a = b.getAttribute('data-m5'), res = box.querySelector('.nl-m5res');
      if (a === 'no') { S.store.set(hk, 1); box.innerHTML = ''; return; }
      if (a === 'go') {
        busy(b, true);
        var ids = list.map(function (x) { return x.id; });
        q(sb.from('naplo_subjects').update({ text_scale: 'mf5' }).in('id', ids).select('id')).then(function (x) {
          (x || []).forEach(function (r) { if (ctx.sub[r.id]) ctx.sub[r.id].text_scale = 'mf5'; }); noteScale(ctx.subjects); S.store.set(hk, 1);
          return fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', ctx.cls.id).in('subject_id', ids).in('text_grade', Object.keys(N2M5)); }).then(function (gs) {
            var n = (x || []).length; gs = gs || [];
            box.querySelector('.nl-m5of').innerHTML = '<p class="nl-msg ok">' + esc(y1 ? S.t('✔ {n} tantárgy átállítva a kiv / jó / mgf / gyt skálára.', { n: n }) : S.t('✔ {n} tantárgy átállítva a kiv / jó / mgf / gyt / nfm skálára.', { n: n })) + '</p>' +
              (gs.length ? '<p>' + esc(S.t('{n} korábbi K / J / M / F minősítés megmaradt, és érvényes is marad. Ha szeretnéd, átírhatod őket – nézd át a javaslatot, és csak a bepipáltak változnak:', { n: gs.length })) + '</p>' +
                '<ul class="nl-m5l">' + gs.map(function (g) { var st = ctx.stu[g.student_id]; return '<li><label class="nl-chk"><input type="checkbox" data-g="' + g.id + '" checked> ' + esc((st ? st.full_name : '?') + ' · ' + (ctx.sub[g.subject_id] || {}).name + ' · ' + huDate(g.date)) + ': <b>' + esc(tgShort(g.text_grade)) + '</b> → <b>' + esc(tgShort(N2M5[g.text_grade])) + '</b></label></li>'; }).join('') + '</ul>' +
                '<p class="row"><button type="button" class="btn primary" data-m5="conv">' + S.t('✏️ A bepipáltak átírása') + '</button> <button type="button" class="btn" data-m5="keep">' + S.t('Maradjanak így') + '</button></p><div class="nl-m5res"></div>' : '');
            box.__gs = gs; if (done) done('scale');
          });
        }).catch(function (e) { busy(b, false); res.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
      } else if (a === 'keep') box.innerHTML = '';
      else if (a === 'conv') {
        var sel = [].map.call(box.querySelectorAll('[data-g]:checked'), function (x) { return x.getAttribute('data-g'); }), gs2 = (box.__gs || []).filter(function (g) { return sel.indexOf(g.id) >= 0; });
        busy(b, true); var okN = 0;
        gs2.reduce(function (p, g) { return p.then(function () { return q(sb.from('naplo_grades').update({ text_grade: N2M5[g.text_grade] }).eq('id', g.id).select('id')).then(function (x) { if (x && x.length) okN++; }, function () { /* a többit folytatjuk */ }); }); }, Promise.resolve()).then(function () {
          box.querySelector('.nl-m5of').innerHTML = '<p class="nl-msg ok">' + esc(S.t('✔ {n} minősítés átírva{x}.', { n: okN, x: okN < gs2.length ? ' – ' + S.t('{m} nem sikerült (pl. más tanár jegye)', { m: gs2.length - okN }) : '' })) + '</p>';
          if (done) done('conv');
        });
      }
    };
  }
  /* ---------- 📚 Tantárgyak ---------- */
  function tabSubjects(main, ctx) {
    var c = ctx.cls, ro = c.archived;
    function tsel(id, val) {
      return '<select id="' + id + '">' + (ctx.owner ? '<option value="">' + S.t('(nincs kiosztva)') + '</option>' : '') + ctx.teachers.filter(function (t) { return ctx.owner || t.user_id === me.id; }).map(function (t) {
        return '<option value="' + t.user_id + '"' + (t.user_id === val ? ' selected' : '') + '>' + esc(who(ctx, t.user_id)) + '</option>';
      }).join('') + '</select>';
    }
    main.innerHTML = classHead(ctx, 'tantargyak', oneSub(ctx) ? [[S.t('Beállítások'), '#/naplo/o/' + c.id + '/beallitas?ugras=nl-adv'], [S.t('Tantárgy és csoport')]] : null) +
      (oneSub(ctx) ? '<p class="nl-msg nl-adv1" role="note">' + S.t('🔧 Haladó beállítás: itt nevezheted át a tantárgyat, adhatod át másik tanárnak, állíthatod a szöveges skáláját, és itt bonthatod csoportra (👥 Diákok). Ha ennek az osztálynak mást is tanítasz, inkább hozz létre hozzá külön osztályt (pl. 1.A · Ének).') + '</p>' : '') +
      '<p class="muted">' + S.t('Egy tantárgy óráit a tanára és az osztályfőnök írhatja. A szaktanár csak a saját tantárgyait látja szerkeszthetőnek. A 👥 Diákok gombbal megadhatod, kik járnak az órára (pl. csoportbontásnál) – a jegyek, az órák jelenléte és az értékelés csak őket mutatja.') + '</p>' +
      (ctx.subjects.length ? '<ul class="nl-slist" id="nl-subl">' + ctx.subjects.map(function (s) {
        var mine = ctx.owner || s.teacher_id === me.id;
        var m5 = s.text_scale === 'mf5';
        return '<li class="card nl-stu" data-id="' + s.id + '"><div class="nl-stop"><b>' + esc(s.name) + '</b> <span class="nl-subt">' + (s.teacher_id ? S.t('👤 Tanár: {t}', { t: esc(who(ctx, s.teacher_id)) + (s.teacher_id === me.id ? ' ' + S.t('(te)') : '') }) : S.t('👤 nincs tanár kiosztva')) + '</span>' +
          (ctx.owner && !ro ? ' · <button type="button" class="btn sm" data-a="hand">' + S.t('🤝 Átadás…') + '</button>' : '') +
          (m5 && !(mine && !ro) ? ' <span class="badge" title="' + esc(S.t('Szöveges skála: {l}', { l: TEXTG5.map(function (k) { return k[3]; }).join(', ') })) + '">' + S.t('💬 kiv/jó/mgf/gyt/nfm') + '</span>' : '') + '</div>' +
          /* ⚠️ „Általános” nevű tantárgy: összekeverhető az osztályfőnöki értékeléssel */
          (isAltName(s.name) ? '<div class="nl-msg nl-altwarn" role="note">' + S.t('⚠️ Ez összekeverhető az osztályfőnöki „Általános” értékeléssel ({a}). Nevezd át, vagy ha tévedésből került ide szöveg, az 📝 Értékelés fülön a diák „⋯” menüjével helyezd át.', { a: esc(ALT_LABEL) }) +
            (mine && !ro ? ' <span class="row nl-altfix"><button type="button" class="btn sm primary" data-a="altren" data-n="' + esc(S.t('Általános tantárgy')) + '">' + S.t('✏️ Átnevezés: „Általános tantárgy”') + '</button> <button type="button" class="btn sm" data-a="ren">' + S.t('✏️ Más név…') + '</button>' +
              ' <a class="btn sm" href="#/naplo/o/' + c.id + '/ertekeles?t=' + s.id + '">' + S.t('📦 Tartalom áthelyezése (Értékelés)') + '</a></span>' : '') + '</div>' : '') +
          '<div class="row nl-sbtn"><button type="button" class="btn nl-grpb" data-a="grp" aria-expanded="false">' + grpLabel(s.id) + '</button>' +
          (hasGrp(ctx, s.id) && ctx.canWrite(s.id) && stuFor(ctx, s.id).length ? '<a class="btn" href="#/naplo/o/' + c.id + '/uzenet/uj?tipus=csoport&t=' + s.id + '">' + S.t('✉️ Üzenet a csoport szüleinek') + '</a>' : '') +
          (mine && !ro ? '<button type="button" class="btn" data-a="ren">' + S.t('✏️ Átnevezés') + '</button>' +
            (ctx.owner ? '<label class="nl-f nl-sm nl-inl"><span>' + S.t('Tanár') + '</span>' + tsel('nl-tt-' + s.id, s.teacher_id) + '</label>' : '') +
            /* 🅼 szöveges skála (supabase/naplo-14.sql) */
            '<label class="nl-f nl-sm nl-inl nl-tsc"><span>' + S.t('Szöveges skála') + '</span><select id="nl-tsc-' + s.id + '" title="' + esc(S.t('Melyik szöveges minősítést használja ez a tantárgy (jegybeírás, félév, év vége, élő óra, szempontsoros értékelés)?')) + '">' +
              '<option value="nkt4"' + (m5 ? '' : ' selected') + '>' + S.t('K/J/M/F (alap)') + '</option><option value="mf5"' + (m5 ? ' selected' : '') + '>' + (gradeYear(c) === 1 ? S.t('kiv/jó/mgf/gyt') : S.t('kiv/jó/mgf/gyt/nfm')) + '</option></select></label>' +
            '<button type="button" class="btn nl-danger" data-a="del">' + S.t('🗑 Törlés') + '</button>' : '') + '</div><div class="nl-grp" hidden></div></li>';
      }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Még nincs tantárgy.') + '</p>') +
      (ro ? '' : '<form class="card pad" id="nl-sf"><h2>' + S.t('➕ Új tantárgy') + '</h2><div class="nl-two"><label class="nl-f"><span>' + S.t('Név') + '</span><input id="nl-sn" maxlength="60" placeholder="' + esc(S.t('pl. Matematika')) + '"></label>' +
        '<label class="nl-f"><span>' + S.t('Tanítja') + '</span>' + tsel('nl-st', me.id) + '</label></div><p><button class="btn primary" type="submit">' + S.t('➕ Hozzáadás') + '</button></p></form>') +
      msgBox('nl-sm') + '<div id="nl-m5box"></div>';
    flash = '';
    function reload(m) { flash = m || ''; route(main, ['o', c.id, 'tantargyak'], {}); }
    /* 🤝 a tantárgy átadása: a már csatlakozott tanárok közül, vagy meghívókód közvetlenül ehhez a tantárgyhoz */
    function handOver(id, li) {
      var s = ctx.sub[id]; if (!s) return;
      var others = ctx.teachers.filter(function (t) { return t.user_id !== s.teacher_id; });
      var opts = others.map(function (t) { return [t.user_id, who(ctx, t.user_id) + (t.user_id === me.id ? ' ' + S.t('(te)') : '') + ' – ' + (t.role === 'of' ? S.t('osztályfőnök') : S.t('szaktanár'))]; })
        .concat([['__inv', S.t('✉️ Még nincs itt – meghívókód ehhez a tantárgyhoz')]]).concat(s.teacher_id ? [['__none', S.t('(senki – gazdátlan lesz)')]] : []);
      askText(S.t('Ki tanítsa ezentúl ezt a tantárgyat: {s}? (Most: {t}.) A már beírt jegyek, órák megmaradnak.', { s: s.name, t: s.teacher_id ? who(ctx, s.teacher_id) : S.t('nincs kiosztva') }), opts[0][0],
        { title: S.t('🤝 Tantárgy átadása'), label: S.t('Új tanár'), options: opts, ok: S.t('✔ Átadás') }).then(function (v) {
        if (v == null) return;
        if (v === '__inv') { subInvite(id, li); return; }
        var to = v === '__none' ? null : v;
        q(sb.from('naplo_subjects').update({ teacher_id: to }).eq('id', id).select('id,name,teacher_id')).then(function (x) {
          var r = rowOf(x); s.teacher_id = r.teacher_id;
          tplPrime(c.id, ctx.subjects, ctx.teachers.map(function (t) { return t.user_id; })).then(function () { refresh(to ? S.t('✔ {s} átadva: {t}.', { s: s.name, t: who(ctx, to) }) : S.t('✔ {s}: most nincs tanára.', { s: s.name }), id, '[data-a=hand]'); });
        }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
      });
    }
    function subInvite(id, li) {
      var s = ctx.sub[id], slot = li.querySelector('.nl-grp'), note = '';
      slot.hidden = false; slot.innerHTML = loading();
      q(sb.rpc('naplo_invite_create', { p_class: c.id, p_kind: 'tanar', p_student: null, p_days: 14, p_uses: 1 })).then(function (rows) {
        var inv = rows[0];
        return q(sb.rpc('naplo_invite_subjects', { p_invite: inv.id, p_subjects: [id] })).then(function () {
          return s.teacher_id === me.id ? handOk().then(function (ok) { note = ok ? S.t('📚 Beváltáskor átkerül hozzá: {s} (eddig nálad volt).', { s: s.name }) : S.t('ℹ️ A szerver még nem tudja a saját tantárgyadat átadni (supabase/naplo-18.sql) – csatlakozás után itt, a „🤝 Átadás…” gombbal add oda neki.'); })
            : (note = S.t('📚 Beváltáskor megkapja: {s}.', { s: s.name }));
        }, function (e) {
          note = /PGRST202|42883|naplo_invite_subjects|schema cache/.test(((e && e.message) || '') + ' ' + ((e && e.code) || '')) ? S.t('ℹ️ A tantárgyak előre kiosztását a szerver még nem ismeri (supabase/naplo-17.sql) – csatlakozás után itt, a „🤝 Átadás…” gombbal add oda neki.') : S.t('⚠️ A tantárgyat nem sikerült a kódhoz rendelni ({e}) – csatlakozás után itt add oda neki.', { e: errText(e) });
        }).then(function () { return inv; });
      }).then(function (inv) {
        slot.innerHTML = '<h3>' + esc(S.t('✉️ Meghívó ehhez a tantárgyhoz: {s}', { s: s.name })) + '</h3>' + inviteBox(inv, S.t('szaktanárként: {c} – {s}', { c: c.name, s: s.name })) + (note ? '<p class="nl-msg ok">' + esc(note) + '</p>' : ''); bindCopy(slot);
      }, function (e) { slot.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    }
    (function () { var bx = main.querySelector('#nl-m5box'), ul = main.querySelector('#nl-subl'); if (bx && ul) ul.parentNode.insertBefore(bx, ul); m5Offer(main, ctx, bx, 'tantargyak', function () {
      [].forEach.call(main.querySelectorAll('[id^="nl-tsc-"]'), function (x) { var sx = ctx.sub[x.id.slice(7)]; if (sx) x.value = sx.text_scale === 'mf5' ? 'mf5' : 'nkt4'; }); }); })();
    /* helyben frissítés (teljes újratöltés és „Betöltés…” nélkül): a ctx-et módosítjuk, és csak ezt a fület rajzoljuk újra,
     * a görgetési helyzet és a fókusz (ha lehet) megmarad */
    var t0 = tok;
    function refresh(m, focusId, focusSel) {
      if (t0 !== tok) return;
      ctx.subjects.sort(function (a, b) { return huSort(a.name, b.name); });
      ctx.sub = {}; ctx.subjects.forEach(function (s) { ctx.sub[s.id] = s; }); noteScale(ctx.subjects);
      Object.keys(ctx.grp || {}).forEach(function (k) { if (!ctx.sub[k]) delete ctx.grp[k]; });
      ctx.writable = ctx.subjects.filter(function (s) { return ctx.canWrite(s.id); });
      var y = window.pageYOffset || 0;
      flash = m || ''; tabSubjects(main, ctx);
      window.scrollTo(0, y);
      var f = focusId && main.querySelector('.nl-stu[data-id="' + focusId + '"] ' + (focusSel || '[data-a]'));
      if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
    }
    function rowOf(x) { var r = x && x[0]; if (!r) throw { code: '42501' }; return r; }
    /* 👥 ki jár az órára (supabase/naplo-10.sql) – pipálós lista; ha mindenki be van jelölve: az egész osztály */
    function grpLabel(id) { return hasGrp(ctx, id) ? S.t('👥 Diákok: {n} / {m}', { n: stuFor(ctx, id).length, m: stuFor(ctx, null).length }) : S.t('👥 Diákok: egész osztály'); }
    function grpOpen(li, btn) {
      var id = li.getAttribute('data-id'), box = li.querySelector('.nl-grp'), open = box.hidden;
      box.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (!open) { box.innerHTML = ''; return; }
      if (!ctx.grpOk) {
        box.innerHTML = '<p class="nl-msg bad">' + (grpMissing(ctx.grpErr) ? S.t('A tantárgyi csoportok még nincsenek beállítva a szerveren: futtasd le a supabase/naplo-10.sql fájlt (Supabase → SQL Editor), vagy szólj a napló üzemeltetőjének. Addig minden tantárgyra az egész osztály jár.') : esc(errText(ctx.grpErr))) + '</p>';
        return;
      }
      var act = stuFor(ctx, null), can = ctx.canWrite(id), dis = can ? '' : ' disabled';
      if (!act.length) { box.innerHTML = '<p class="muted">' + S.t('Még nincs diák az osztályban – vedd fel őket a 👥 Diákok fülön.') + '</p>'; return; }
      box.innerHTML = '<fieldset class="nl-grpf"><legend>' + S.t('Kik járnak erre az órára? – {s}', { s: esc(ctx.sub[id].name) }) + '</legend>' +
        (can ? '<p class="muted nl-hint">' + S.t('Ha mindenkit bejelölsz, az egész osztály jár rá (a később felvett diákok is).') + '</p>' +
          '<div class="row nl-grpt"><button type="button" class="btn sm" data-g="all">' + S.t('✔ Mind') + '</button><button type="button" class="btn sm" data-g="none">' + S.t('✖ Egyik sem') + '</button><span class="muted nl-grpc" aria-live="polite"></span></div>'
          : '<p class="muted nl-hint">' + S.t('👁 Ezt csak az osztályfőnök és a tantárgy tanára módosíthatja.') + '</p>') +
        '<ul class="nl-grpl">' + act.map(function (s) {
          return '<li><label class="nl-chk"><input type="checkbox" value="' + s.id + '"' + (inGrp(ctx, id, s.id) ? ' checked' : '') + dis + '> <span>' + esc(s.full_name) + '</span></label></li>';
        }).join('') + '</ul>' +
        (can ? '<div class="row"><button type="button" class="btn primary" data-g="save">' + S.t('💾 Mentés') + '</button><button type="button" class="btn" data-g="cancel">' + S.t('Mégse') + '</button></div>' : '') +
        msgBox('nl-grm-' + id) + '</fieldset>';
      function boxes() { return [].slice.call(box.querySelectorAll('.nl-grpl input')); }
      function cnt() { var c2 = box.querySelector('.nl-grpc'); if (c2) { var n = boxes().filter(function (b) { return b.checked; }).length; c2.textContent = n === act.length ? S.t('mind a {m} diák – egész osztály', { m: act.length }) : S.t('{n} / {m} diák kijelölve', { n: n, m: act.length }); } }
      cnt();
      if (!can) return;
      box.addEventListener('change', cnt);
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('[data-g]'); if (!b) return;
        var g = b.getAttribute('data-g');
        if (g === 'all' || g === 'none') { boxes().forEach(function (x) { x.checked = g === 'all'; }); cnt(); return; }
        if (g === 'cancel') { box.hidden = true; box.innerHTML = ''; btn.setAttribute('aria-expanded', 'false'); btn.focus(); return; }
        var want = boxes().filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
        if (!want.length) { setMsg(box, 'nl-grm-' + id, S.t('Jelölj ki legalább egy diákot. (Ha mindenki jár rá, jelöld be mindet.)')); return; }
        var cur = ctx.grp[id] || {}, had = hasGrp(ctx, id), p;
        if (want.length === act.length) {
          p = had ? q(sb.from('naplo_subject_students').delete().eq('class_id', c.id).eq('subject_id', id).select('student_id')).then(function (x) { if (!x || !x.length) throw { code: '42501' }; }) : Promise.resolve();
        } else {
          var ins = want.filter(function (k) { return !cur[k]; }), del = Object.keys(cur).filter(function (k) { return want.indexOf(k) < 0 && ctx.stu[k] && ctx.stu[k].active; });
          p = (ins.length ? q(sb.from('naplo_subject_students').insert(ins.map(function (k) { return { class_id: c.id, subject_id: id, student_id: k }; }))) : Promise.resolve()).then(function () {
            return del.length ? q(sb.from('naplo_subject_students').delete().eq('class_id', c.id).eq('subject_id', id).in('student_id', del).select('student_id')).then(function (x) { if (!x || !x.length) throw { code: '42501' }; }) : null;
          });
        }
        busy(b, true); setMsg(box, 'nl-grm-' + id, S.t('Mentés…'), true);
        p.then(function () {
          if (want.length === act.length) delete ctx.grp[id];
          else {
            var ng = {}; Object.keys(cur).forEach(function (k) { if (ctx.stu[k] && !ctx.stu[k].active) ng[k] = 1; }); /* a már nem aktív tagok maradnak */
            want.forEach(function (k) { ng[k] = 1; }); ctx.grp[id] = ng;
          }
          refresh(want.length === act.length ? S.t('✔ {s}: az egész osztály jár rá.', { s: ctx.sub[id].name }) : S.t('✔ {s}: {n} diák jár rá.', { s: ctx.sub[id].name, n: want.length }), id, '[data-a=grp]');
        }, function (e) { busy(b, false); setMsg(box, 'nl-grm-' + id, errText(e)); });
      });
    }
    var sf = main.querySelector('#nl-sf');
    if (sf) sf.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n0 = clean(main.querySelector('#nl-sn').value, 60), t = main.querySelector('#nl-st').value || null;
      if (!n0) { setMsg(main, 'nl-sm', S.t('Add meg a tantárgy nevét.')); return; }
      altNameFix(n0).then(function (n) {
        if (!n) return;
        q(sb.from('naplo_subjects').insert({ class_id: c.id, name: n, teacher_id: t }).select('id,name,teacher_id')).then(function (x) {
          var r = x && x[0]; if (!r) { reload(S.t('✔ {n} hozzáadva.', { n: n })); return; }
          (t === me.id || (ctx.owner && !t) ? subScaleDef([r], c.name) : Promise.resolve()).then(function () { ctx.subjects.push(r); refresh(S.t('✔ {n} hozzáadva.', { n: n }), r.id); });
        }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
      });
    });
    var subl = main.querySelector('#nl-subl');
    if (subl) subl.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.id && t.id.indexOf('nl-tsc-') === 0) { setScale(t); return; }
      if (!t.id || t.id.indexOf('nl-tt-') !== 0) return;
      var id = t.id.slice(6), old = ctx.sub[id] && ctx.sub[id].teacher_id;
      q(sb.from('naplo_subjects').update({ teacher_id: t.value || null }).eq('id', id).select('id,name,teacher_id')).then(function (x) {
        var r = rowOf(x); if (ctx.sub[id]) { ctx.sub[id].teacher_id = r.teacher_id; ctx.sub[id].name = r.name; }
        refresh(S.t('✔ Tanár módosítva.'), id, '#nl-tt-' + id);
      }, function (e) { t.value = old || ''; setMsg(main, 'nl-sm', errText(e)); });
    });
    /* 🅼 a tantárgy szöveges skálája; a már beírt jegyek nem változnak (a saját skálájuk szerint látszanak) */
    function setScale(t) {
      var id = t.id.slice(7), s = ctx.sub[id], old = s && s.text_scale === 'mf5' ? 'mf5' : 'nkt4', v = t.value === 'mf5' ? 'mf5' : 'nkt4';
      if (!s || v === old) return;
      t.disabled = true;
      q(sb.from('naplo_subjects').update({ text_scale: v }).eq('id', id).select('*')).then(function (x) {
        var r = rowOf(x); s.text_scale = r.text_scale; noteScale([s]);
        refresh(S.t('✔ {s}: szöveges skála – {l}. A már beírt szöveges jegyek nem változnak.', { s: s.name, l: v === 'mf5' ? TEXTG5.map(function (k) { return k[2]; }).join(' / ') : TEXTG.map(function (k) { return k[2]; }).join(' / ') }), id, '#nl-tsc-' + id);
      }, function (e) {
        t.disabled = false; t.value = old;
        var m = String((e && (e.message || '')) + ' ' + (e && e.code || ''));
        setMsg(main, 'nl-sm', /text_scale|PGRST204|42703/.test(m) ? S.t('A második szöveges skálához (kiv / jó / mgf / gyt / nfm) az adatbázist bővíteni kell (supabase/naplo-14.sql) – szólj a napló üzemeltetőjének. Addig a KT / JT / MT / FSZ skála használható.') : errText(e));
      });
    }
    [].forEach.call(main.querySelectorAll('.nl-stu [data-a]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.closest('.nl-stu').getAttribute('data-id'), s = ctx.sub[id];
        var a = b.getAttribute('data-a');
        if (a === 'grp') { grpOpen(b.closest('.nl-stu'), b); return; }
        if (a === 'hand') { handOver(id, b.closest('.nl-stu')); return; }
        function ren(n) {
          q(sb.from('naplo_subjects').update({ name: n }).eq('id', id).select('id,name,teacher_id')).then(function (x) {
            var r = rowOf(x); s.name = r.name; refresh(S.t('✔ Átnevezve: {n}.', { n: r.name }), id, '[data-a=ren]');
          }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
        }
        if (a === 'altren') { ren(b.getAttribute('data-n')); return; }
        if (a === 'ren') {
          askText(S.t('{n} új neve:', { n: s.name }), isAltName(s.name) ? S.t('Általános tantárgy') : s.name, { title: S.t('✏️ Tantárgy átnevezése'), label: S.t('Új név'), max: 60, ok: S.t('✔ Átnevezés'),
            check: function (v) { v = clean(v, 60); return !v ? S.t('Add meg a tantárgy nevét.') : isAltName(v) ? S.t('Ez összekeverhető az osztályfőnöki értékeléssel ({a}) – adj meg más nevet (pl. „Általános tantárgy”).', { a: ALT_LABEL }) : ''; } }).then(function (n) {
            if (n == null) return; n = clean(n, 60); if (n) ren(n);
          });
        } else {
          ask(S.t('Törlöd: {n}? (Csak akkor lehet, ha még nincs rögzített órája és jegye.)', { n: s.name }), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
            if (!ok) return;
            q(sb.from('naplo_subjects').delete().eq('id', id).select('id')).then(function (x) {
              rowOf(x); ctx.subjects = ctx.subjects.filter(function (y) { return y.id !== id; }); refresh(S.t('🗑 Törölve.'));
            }, function (e) { setMsg(main, 'nl-sm', errText(e, 'tantargy')); });
          });
        }
      });
    });
  }

  /* ---------- 👩‍🏫 Tanárok ---------- */
  function tabTeachers(main, ctx) {
    var c = ctx.cls, t0 = tok;
    main.innerHTML = classHead(ctx, 'tanarok') +
      '<ul class="nl-slist">' + ctx.teachers.map(function (t) {
        var subs = ctx.subjects.filter(function (s) { return s.teacher_id === t.user_id; }).map(function (s) { return s.name; });
        return '<li class="card nl-stu" data-u="' + t.user_id + '"><div class="nl-stop"><b>' + esc(who(ctx, t.user_id)) + '</b> <span class="badge ' + (t.role === 'of' ? 'l1' : '') + '">' + (t.role === 'of' ? S.t('osztályfőnök') : S.t('szaktanár')) + '</span>' +
          (subs.length ? ' <span class="muted">– ' + esc(subs.join(', ')) + '</span>' : '') + '</div>' +
          (t.role !== 'of' && (ctx.owner || t.user_id === me.id) ? '<div class="row nl-sbtn"><button type="button" class="btn nl-danger" data-a="rm">' + (t.user_id === me.id ? S.t('🚪 Kilépek az osztályból') : S.t('🚫 Eltávolítás')) + '</button></div>' : '') + '</li>';
      }).join('') + '</ul>' +
      (ctx.owner && !c.archived ? '<section class="card pad"><h2>' + S.t('✉️ Szaktanár meghívása') + '</h2><p class="muted">' + S.t('A kóddal a szaktanár (saját e-mailes fiókkal) csatlakozik az osztályhoz, és a saját tantárgyait írhatja. A kód 14 napig érvényes, és egyszer használható.') + '</p>' +
        /* 👩‍🏫 mit tehet a szaktanár / az osztályfőnök – és (nem kötelező) mely tantárgyakat kapja a meghívott tanár */
        '<details class="nl-trole"><summary>' + S.t('ℹ️ Mit tehet a szaktanár, és mit az osztályfőnök?') + '</summary><ul>' +
          '<li>' + S.t('<b>Szaktanár:</b> a saját tantárgyai óráit (jelenlét, feljegyzések), jegyeit és szöveges értékelését írhatja; a többi tantárgy adatait csak olvassa. Diákot, tantárgyat, tanárt nem vehet fel és nem törölhet.') + '</li>' +
          '<li>' + S.t('<b>Osztályfőnök (te):</b> mindent írhat – diákok, tantárgyak és tanárok kezelése, szülői kódok, igazolások, általános (osztályfőnöki) értékelés, és bármelyik tantárgy javítása.') + '</li></ul></details>' +
        /* a saját tantárgyaimat is átadhatom (épp ezeket akarja az osztályfőnök átadni); másik tanárét nem – előbb neki kell átadnia */
        (ctx.subjects.length ? '<fieldset class="nl-tisub"><legend>' + S.t('Melyik tantárgy(ak)at kapja? (nem kötelező)') + '</legend>' + ctx.subjects.map(function (sb2) {
          var oth = sb2.teacher_id && sb2.teacher_id !== me.id;
          return '<label class="nl-chk nl-inl' + (oth ? ' nl-dis' : '') + '"><input type="checkbox" value="' + sb2.id + '"' + (oth ? ' disabled' : '') + (sb2.teacher_id === me.id ? ' data-mine="1"' : '') + '> ' + esc(sb2.name) +
            (oth ? ' <small class="muted">' + esc(S.t('({n} tanítja – előbb ő adja át, vagy a 📚 Tantárgyak fülön te)', { n: who(ctx, sb2.teacher_id) })) + '</small>' : sb2.teacher_id === me.id ? ' <small class="muted">' + S.t('(most te tanítod – átadás)') + '</small>' : ' <small class="muted">' + S.t('(nincs tanára)') + '</small>') + '</label>';
        }).join(' ') + '<p class="muted nl-hint">' + S.t('A bejelöltek a kód beváltásakor magától az új tanárhoz kerülnek: a gazdátlanok és a te tantárgyaid (átadás). Más tanár tantárgyát nem veszi el. Ha nem jelölsz be semmit, csatlakozás után a 📚 Tantárgyak fülön, a „🤝 Átadás…” gombbal adhatod oda neki.') + '</p></fieldset>' : '') +
        '<p><button type="button" class="btn primary" id="nl-ti">' + S.t('✉️ Kód készítése') + '</button></p><div id="nl-tislot"></div><div id="nl-tinv"></div></section>' : '') + msgBox('nl-tm');
    flash = '';
    [].forEach.call(main.querySelectorAll('[data-a=rm]'), function (b) {
      b.addEventListener('click', function () {
        var u = b.closest('.nl-stu').getAttribute('data-u'), self = u === me.id;
        ask(self ? S.t('Biztosan kilépsz? Az általad rögzített órák megmaradnak, de többé nem látod az osztályt.') : S.t('Eltávolítod {n} tanárt? Az általa rögzített órák megmaradnak; a tantárgyait kioszthatod másnak.', { n: who(ctx, u) }), { danger: true, ok: self ? S.t('🚪 Igen, kilépek') : S.t('🚫 Igen, eltávolítom') }).then(function (ok) { if (ok) rmT(u, self); });
      });
    });
    function rmT(u, self) {
        q(sb.from('naplo_teachers').delete().eq('class_id', c.id).eq('user_id', u).select('user_id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          if (self) { flash = S.t('Kiléptél az osztályból.'); location.hash = '#/naplo'; } else route(main, ['o', c.id, 'tanarok'], {});
        }).catch(function (e) { setMsg(main, 'nl-tm', errText(e)); });
    }
    var ti = main.querySelector('#nl-ti');
    if (!ti) return;
    function listInv() {
      q(sb.from('naplo_invites').select('*').eq('class_id', c.id).eq('kind', 'tanar').eq('revoked', false).order('created_at', { ascending: false })).then(function (vs) {
        if (t0 !== tok) return;
        var now = new Date().toISOString(), act = (vs || []).filter(function (v) { return v.uses < v.max_uses && v.expires_at > now; });
        var box = main.querySelector('#nl-tinv'); if (!box) return;
        box.innerHTML = act.length ? '<h3>' + S.t('Aktív tanári kódok') + '</h3><ul class="nl-list">' + act.map(function (v) {
          var vs2 = (v.subjects || []).map(function (id) { return ctx.sub[id] ? ctx.sub[id].name : ''; }).filter(Boolean);
          return '<li><span class="nl-mono">' + fmtCode(v.code) + '</span> <small class="muted">' + S.t('érvényes: {d}', { d: huTime(v.expires_at) }) + (vs2.length ? ' · ' + esc(S.t('tantárgy: {l}', { l: vs2.join(', ') })) : '') + '</small> <button type="button" class="btn" data-rev="' + v.id + '">' + S.t('⛔ Visszavonás') + '</button></li>';
        }).join('') + '</ul>' : '';
        [].forEach.call(box.querySelectorAll('[data-rev]'), function (b) {
          b.addEventListener('click', function () { q(sb.from('naplo_invites').update({ revoked: true }).eq('id', b.getAttribute('data-rev'))).then(listInv, function (e) { setMsg(main, 'nl-tm', errText(e)); }); });
        });
      }, function () { /* a lista nem kötelező */ });
    }
    listInv();
    ti.addEventListener('click', function () {
      busy(ti, true);
      var subs = [].map.call(main.querySelectorAll('.nl-tisub input:checked'), function (x) { return x.value; }), note = '';
      q(sb.rpc('naplo_invite_create', { p_class: c.id, p_kind: 'tanar', p_student: null, p_days: 14, p_uses: 1 })).then(function (rows) {
        var inv = rows[0];
        if (!subs.length) return inv;
        /* supabase/naplo-17.sql nélkül a kód tantárgy nélkül készül (a mai működés) */
        var mineL = subs.filter(function (id) { return ctx.sub[id] && ctx.sub[id].teacher_id === me.id; });
        return q(sb.rpc('naplo_invite_subjects', { p_invite: inv.id, p_subjects: subs })).then(function () {
          note = S.t('📚 Beváltáskor megkapja: {l}.', { l: subs.map(function (id) { return ctx.sub[id].name; }).join(', ') });
          /* a saját tantárgy átadásához a szervernek is tudnia kell (naplo-18.sql) – ha még nem tudja, szólunk */
          if (mineL.length) return handOk().then(function (ok) { if (!ok) note += ' ' + S.t('ℹ️ A te tantárgyaidat ({l}) a szerver még nem tudja magától átadni (supabase/naplo-18.sql) – csatlakozás után a 📚 Tantárgyak fülön, a „🤝 Átadás…” gombbal add oda neki.', { l: mineL.map(function (id) { return ctx.sub[id].name; }).join(', ') }); });
        }, function (e) {
          note = /PGRST202|42883|naplo_invite_subjects|schema cache/.test(((e && e.message) || '') + ' ' + ((e && e.code) || '')) ? S.t('ℹ️ A tantárgyak előre kiosztását a szerver még nem ismeri (supabase/naplo-17.sql) – csatlakozás után a 📚 Tantárgyak fülön add oda neki.') : S.t('⚠️ A tantárgyakat nem sikerült a kódhoz rendelni ({e}) – csatlakozás után a 📚 Tantárgyak fülön add oda neki.', { e: errText(e) });
        }).then(function () { return inv; });
      }).then(function (inv) {
        busy(ti, false);
        var slot = main.querySelector('#nl-tislot'); slot.innerHTML = inviteBox(inv, S.t('szaktanárként: {c}', { c: c.name })) + (note ? '<p class="nl-msg ok">' + esc(note) + '</p>' : ''); bindCopy(slot); listInv();
      }, function (e) { busy(ti, false); setMsg(main, 'nl-tm', errText(e)); });
    });
  }

  /* ---------- 📊 Havi összesítő ---------- */
  function summarize(att, notes) {
    var o = { ora: 0, igazolt: 0, igazolatlan: 0, varakozik: 0, keses: 0, perc: 0, felszereles: 0, hazi: 0, felmentes: 0, dicseret: 0, figyelmeztetes: 0, egyeb: 0 };
    att.forEach(function (a) {
      if (a.status === 'hianyzik') { o.ora++; o[a.justification || 'varakozik']++; }
      else if (a.status === 'keses') { o.keses++; o.perc += +a.late_minutes || 0; }
    });
    notes.forEach(function (n) { if (o[n.kind] != null) o[n.kind]++; });
    return o;
  }
  var SUMCOLS = [['ora', S.t('Hiányzott óra')], ['igazolt', S.t('ebből igazolt')], ['igazolatlan', S.t('igazolatlan')], ['varakozik', S.t('igazolásra vár')],
    ['keses', S.t('Késés (db)')], ['perc', S.t('Késés (perc)')], ['felszereles', S.t('Felszerelés hiányzik')], ['hazi', S.t('Házi hiányzik')],
    ['felmentes', S.t('Felmentés')], ['dicseret', S.t('Dicséret')], ['figyelmeztetes', S.t('Figyelmeztetés')], ['egyeb', S.t('Egyéb')]];
  function tabMonthly(main, ctx, params) {
    var c = ctx.cls, ym = /^\d{4}-\d{2}$/.test(params.ho || '') ? params.ho : today().slice(0, 7), rg = monthRange(ym), t0 = tok;
    main.innerHTML = classHead(ctx, 'osszesito') +
      '<div class="nl-bar"><label class="nl-f nl-sm"><span>' + S.t('Hónap') + '</span><input type="month" id="nl-ym" value="' + ym + '"></label>' +
      '<button type="button" class="btn" id="nl-csv" disabled>' + S.t('⬇ CSV letöltése') + '</button></div><div id="nl-mt">' + loading() + '</div>';
    flash = '';
    main.querySelector('#nl-ym').addEventListener('change', function () { var v = this.value; if (v) location.hash = '#/naplo/o/' + c.id + '/osszesito?ho=' + v; });
    Promise.all([
      q(sb.from('naplo_attendance').select('student_id,status,late_minutes,justification').eq('class_id', c.id).gte('date', rg[0]).lte('date', rg[1]).neq('status', 'jelen')),
      q(sb.from('naplo_notes').select('student_id,kind').eq('class_id', c.id).gte('date', rg[0]).lte('date', rg[1])),
      /* ⭐ piros / fekete pont (jegyként) és a saját pontok – a havi összesítőben is */
      soft(q(sb.from('naplo_grades').select('student_id,subject_id,kind,text_grade,date,created_by').eq('class_id', c.id).in('text_grade', ['piros_pont', 'fekete_pont']).gte('date', rg[0]).lte('date', rg[1]))),
      ptLoad({ class_id: c.id, from: rg[0], to: rg[1] })
    ]).then(function (r) {
      if (t0 !== tok) return;
      var by = {}, fb = famBy(r[2] || [], [], r[3] || []);
      ctx.students.forEach(function (s) { by[s.id] = { a: [], n: [] }; });
      (r[0] || []).forEach(function (a) { if (by[a.student_id]) by[a.student_id].a.push(a); });
      (r[1] || []).forEach(function (n) { if (by[n.student_id]) by[n.student_id].n.push(n); });
      var list = ctx.students.map(function (s) { var z = fb[s.id] || {}; return { s: s, o: summarize(by[s.id].a, by[s.id].n), fam: famCount({ gs: z.gs, pts: z.pts, d: tplMe(c.id) }).filter(function (x) { return x.k === 'piros_pont' || x.k === 'fekete_pont' || x.own; }) }; });
      var fk = famKeys(list.map(function (x) { return x.fam; })).filter(function (x) { return x.own || list.some(function (y) { return famVals([x], y.fam)[0]; }); });
      var box = main.querySelector('#nl-mt');
      if (!list.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Még nincs diák az osztályban.') + '</p>'; return; }
      box.innerHTML = '<div class="nl-tblw"><table class="nl-tbl"><caption>' + S.t('{c} – mulasztások és feljegyzések, {m}', { c: esc(c.name), m: rg[0].slice(0, 4) + '. ' + rg[0].slice(5, 7) + '.' }) + '</caption><thead><tr><th scope="col">' + S.t('Diák') + '</th>' +
        SUMCOLS.map(function (k) { return '<th scope="col">' + k[1] + '</th>'; }).join('') + fk.map(function (k) { return '<th scope="col" title="' + esc(k.l + (k.d ? ' – ' + k.d : '')) + '"><span class="nl-famh2"' + (k.c ? ' style="--fc:' + k.c + '"' : '') + '>' + esc(k.i + ' ' + k.l) + '</span></th>'; }).join('') + '</tr></thead><tbody>' + list.map(function (x) {
          return '<tr><th scope="row"><a href="#/naplo/o/' + c.id + '/diak/' + x.s.id + '?tol=' + rg[0] + '&ig=' + rg[1] + '">' + esc(x.s.full_name) + '</a></th>' + SUMCOLS.map(function (k) { var v = x.o[k[0]]; return '<td' + (v ? ' class="nz"' : '') + '>' + (v || '·') + '</td>'; }).join('') +
            famVals(fk, x.fam).map(function (v) { return '<td' + (v ? ' class="nz"' : '') + '>' + (v || '·') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      var csv = main.querySelector('#nl-csv'); csv.disabled = false;
      csv.addEventListener('click', function () {
        csvDownload('mulasztasok-' + fileSafe(c.name) + '-' + ym + '.csv', [[S.t('Diák')].concat(SUMCOLS.map(function (k) { return k[1]; }), fk.map(function (k) { return k.l; }))].concat(list.map(function (x) {
          return [x.s.full_name].concat(SUMCOLS.map(function (k) { return x.o[k[0]]; }), famVals(fk, x.fam));
        })));
      });
    }).catch(function (e) { var box = main.querySelector('#nl-mt'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- 🕘 Módosítási napló ---------- */
  function auditLine(ctx, a) {
    var o = a.old_row || {}, n = a.new_row || {}, r = a.new_row || a.old_row || {}, stu = ctx.stu[r.student_id], sub = ctx.sub[r.subject_id];
    var where = (r.date ? huDate(r.date) + ' ' : '') + (sub ? sub.name : '');
    if (a.tbl === 'naplo_lessons') {
      if (a.op === 'INSERT') return S.t('Óra rögzítve: {w}, {p}. óra', { w: where, p: n.period }) + (n.started_at ? ' – ' + S.t('▶️ indítva: {t}', { t: huTime(n.started_at) }) : '');
      if (a.op === 'DELETE') return S.t('Óra törölve: {w}, {p}. óra', { w: where, p: o.period });
      var ch = [];
      if (o.date !== n.date) ch.push(S.t('dátum {a} → {b}', { a: huDate(o.date), b: huDate(n.date) }));
      if (o.period !== n.period) ch.push(S.t('óraszám {a} → {b}', { a: o.period, b: n.period }));
      if (o.subject_id !== n.subject_id) ch.push(S.t('tantárgy {a} → {b}', { a: (ctx.sub[o.subject_id] || {}).name || '?', b: (ctx.sub[n.subject_id] || {}).name || '?' }));
      if ((o.topic || '') !== (n.topic || '')) ch.push(S.t('téma: „{a}” → „{b}”', { a: o.topic || '', b: n.topic || '' }));
      if ((o.started_at || '') !== (n.started_at || '')) ch.push(S.t('kezdés {a} → {b}', { a: o.started_at ? huTime(o.started_at) : '–', b: n.started_at ? huTime(n.started_at) : '–' }));
      if ((o.ended_at || '') !== (n.ended_at || '')) ch.push(n.ended_at ? (o.ended_at ? S.t('befejezés {a} → {b}', { a: huTime(o.ended_at), b: huTime(n.ended_at) }) : S.t('⏹️ befejezve: {t}', { t: huTime(n.ended_at) })) : S.t('befejezés törölve'));
      return S.t('Óra módosítva: {w} – {c}', { w: where, c: ch.join(', ') });
    }
    if (a.tbl === 'naplo_events') {
      var ex = function (x) { return evLabel(x.kind) + ': „' + (x.title || '') + '” (' + (x.date_to ? dRange(x.date, x.date_to) : huDate(x.date)) + (x.start_time ? ' ' + evTime(x) : '') + (ctx.sub[x.subject_id] ? ', ' + ctx.sub[x.subject_id].name : '') + ', ' + visLabel(x.visibility) + ')'; };
      if (a.op === 'INSERT') return S.t('Esemény felvéve: {e}', { e: ex(n) });
      if (a.op === 'DELETE') return S.t('Esemény törölve: {e}', { e: ex(o) });
      return S.t('Esemény módosítva: {a} → {b}', { a: ex(o), b: ex(n) });
    }
    if (a.tbl === 'naplo_grade_columns') {
      var cw = function (x) { return catLabel(x.category, tplOf(x)) + ', ' + x.weight + '%' + (x.topic ? ' – „' + x.topic + '”' : ''); };
      if (a.op === 'INSERT') return S.t('Közös jegy (oszlop) létrehozva: {w} – {k}', { w: where, k: cw(n) });
      if (a.op === 'DELETE') return S.t('Közös jegy (oszlop) törölve: {w} – {k}', { w: where, k: cw(o) });
      return S.t('Közös jegy (oszlop) módosítva: {w} – {a} → {b}', { w: where, a: huDate(o.date) + ' ' + cw(o), b: huDate(n.date) + ' ' + cw(n) });
    }
    /* 23. kör (naplo-19.sql): pontok, értékelések, diákok, tantárgyak, csoportok */
    if (/^naplo_(points|evaluations|students|subjects|subject_students)$/.test(a.tbl)) {
      var it = { t: a.tbl, o: a.op === 'INSERT' ? 'i' : a.op === 'DELETE' ? 'd' : 'u', b: a.old_row || undefined, a: a.new_row || undefined };
      return jItemTxt(it) + (stu && a.tbl !== 'naplo_students' ? ' – ' + stu.full_name : '') + (where.trim() ? ' (' + where.trim() + ')' : '');
    }
    var nm = stu ? stu.full_name : S.t('(törölt diák)');
    if (a.tbl === 'naplo_grades') {
      var gx = function (x) { return gText(x) + (x.kind === 'evkozi' ? ' (' + catLabel(x.category, tplOf(x)) + ', ' + x.weight + '%)' : ' (' + TERM[x.kind] + ')'); };
      if (a.op === 'INSERT') return S.t('Jegy: {n} – {g} ({w})', { n: nm, g: gx(n), w: where });
      if (a.op === 'DELETE') return S.t('Jegy törölve: {n} – {g} ({w})', { n: nm, g: gx(o), w: where });
      return S.t('Jegy módosítva: {n} – {a} → {b} ({w})', { n: nm, a: (o.date !== n.date ? huDate(o.date) + ' ' : '') + gx(o), b: (o.date !== n.date ? huDate(n.date) + ' ' : '') + gx(n), w: where });
    }
    function stx(x) { return x.status ? ST[x.status] + (x.status === 'keses' ? ' ' + S.t('{m} perc', { m: x.late_minutes }) : '') + (x.justification ? ' (' + JU[x.justification] + ')' : '') : ''; }
    if (a.tbl === 'naplo_attendance') {
      if (a.op === 'INSERT') return S.t('Jelenlét: {n} – {s} ({w})', { n: nm, s: stx(n), w: where });
      if (a.op === 'DELETE') return S.t('Jelenlét törölve: {n} ({w})', { n: nm, w: where });
      return S.t('Jelenlét módosítva: {n} – {a} → {b} ({w})', { n: nm, a: stx(o), b: stx(n), w: where });
    }
    var k = (KIND[r.kind] || [0, r.kind])[1];
    if (a.op === 'INSERT') return S.t('Feljegyzés: {n} – {k}{b} ({w})', { n: nm, k: k, b: n.body ? ': „' + n.body + '”' : '', w: where });
    if (a.op === 'DELETE') return S.t('Feljegyzés törölve: {n} – {k}{b} ({w})', { n: nm, k: k, b: o.body ? ': „' + o.body + '”' : '', w: where });
    return S.t('Feljegyzés módosítva: {n} – {k}: „{a}” → „{b}” ({w})', { n: nm, k: k, a: o.body || '', b: n.body || '', w: where });
  }
  function tabAudit(main, ctx, params) {
    var c = ctx.cls, t0 = tok, lid = UUID.test(params.ora || '') ? params.ora : '';
    main.innerHTML = classHead(ctx, 'naplo') + '<p class="muted">' + (lid ? S.t('Egy óra módosításai.') + ' <a href="#/naplo/o/' + c.id + '/naplo">' + S.t('Mind') + '</a>' : S.t('Az utolsó 300 módosítás: ki, mikor, mit rögzített vagy változtatott. Csak az osztály tanárai látják.')) + '</p><div id="nl-al">' + loading() + '</div>';
    flash = '';
    var aq = sb.from('naplo_audit').select('*').eq('class_id', c.id);
    if (lid) aq = aq.eq('lesson_id', lid);
    q(aq.order('at', { ascending: false }).limit(300)).then(function (rows) {
      if (t0 !== tok) return;
      var box = main.querySelector('#nl-al');
      box.innerHTML = rows && rows.length ? '<ul class="nl-audit">' + rows.map(function (a) {
        return '<li><span class="nl-at">' + huTime(a.at) + '</span> <b>' + esc(who(ctx, a.actor)) + '</b><br>' + esc(auditLine(ctx, a)) + '</li>';
      }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Még nincs módosítás.') + '</p>';
    }).catch(function (e) { var box = main.querySelector('#nl-al'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- ⚙️ Beállítások ---------- */
  /* 🔧 Haladó: tantárgy és csoport (24. kör) – egy tantárgyas osztályban innen érhető el minden, ami a felső sávból kikerült:
   * a tantárgy átnevezése / átadása / szöveges skálája és a csoportbontás (📚 Tantárgy és csoport oldal), a tanárok, és ha van,
   * a régi osztályfőnöki („Általános”) bejegyzések. Semmi nem vész el, csak nem tolakszik elő. */
  function advBox(ctx, params) {
    var c = ctx.cls, b = '#/naplo/o/' + c.id, multi = !oneSub(ctx), open = !!(params && params.ugras === 'nl-adv');
    function scl(s) { return s.text_scale === 'mf5' ? (gradeYear(c) === 1 ? 'kiv / jó / mgf / gyt' : 'kiv / jó / mgf / gyt / nfm') : 'K / J / M / F'; }
    return '<div id="nl-advm5"></div><details class="card pad nl-adv" id="nl-adv"' + (open || multi ? ' open' : '') + '><summary><b>' + S.t('🔧 Haladó: tantárgy és csoport') + '</b></summary>' +
      (multi ? '<p class="nl-msg nl-advmulti" role="note">' + esc(S.t('Ebben az osztályban több tantárgy van: {l}. Mindegyik a régi módon működik – a fejlécben a 📚 tantárgyváltó gombbal (és a Jegyek, Értékelés oldalon a választóval) válthatsz köztük. Ha egy osztálynak csak egy dolgot tanítasz, új osztálynál már csak egy tantárgyat kérdezünk (pl. 1.A · Angol, 1.A · Ének külön osztály).', { l: subNames(ctx.subjects) })) + '</p>' : '') +
      (ctx.subjects.length ? '<ul class="nl-advl">' + ctx.subjects.map(function (s) {
        return '<li><b>' + esc(s.name) + '</b> · ' + esc(s.teacher_id ? S.t('tanár: {t}', { t: who(ctx, s.teacher_id) + (s.teacher_id === me.id ? ' ' + S.t('(te)') : '') }) : S.t('nincs tanár kiosztva')) + ' · ' + esc(S.t('szöveges skála: {l}', { l: scl(s) })) + ' · ' +
          (hasGrp(ctx, s.id) ? esc(S.t('👥 Diákok: {n} / {m}', { n: stuFor(ctx, s.id).length, m: stuFor(ctx, null).length })) : esc(S.t('👥 Diákok: egész osztály'))) + '</li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs tantárgy.') + '</p>') +
      '<p class="row"><a class="btn" href="' + b + '/tantargyak">' + S.t('📚 Tantárgy és csoport: átnevezés, átadás, skála, csoportbontás') + '</a> <a class="btn" href="' + b + '/tanarok">' + S.t('👩‍🏫 Tanárok, szaktanár meghívása') + '</a>' +
      ' <a class="btn" href="' + b + '/ertekeles?t=alt">' + S.t('👩‍🏫 Osztályfőnöki értékelés (tantárgy nélkül)') + '</a></p>' +
      '</details>';
  }
  function tabSettings(main, ctx, params) {
    var c = ctx.cls;
    main.innerHTML = classHead(ctx, 'beallitas') + '<section class="card pad nl-tplclsb" id="nl-tplcls">' + loading() + '</section>' + (ctx.owner ?
      '<form class="card pad" id="nl-ef"><h2>' + S.t('✏️ Az osztály adatai') + '</h2><label class="nl-f"><span>' + S.t('Név') + '</span><input id="nl-en" maxlength="60" value="' + esc(c.name) + '"></label>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('Tanév') + '</span><input id="nl-ey" maxlength="9" value="' + esc(c.school_year || '') + '"></label><label class="nl-f"><span>' + S.t('Iskola') + '</span><input id="nl-es" maxlength="120" value="' + esc(c.school || '') + '"></label></div>' +
      '<p><button class="btn primary" type="submit">' + S.t('✔ Mentés') + '</button></p></form>' +
      '<form class="card pad" id="nl-xf"><h2>' + S.t('📨 Szülői igazolás keret') + '</h2><p class="muted">' + S.t('Hány tanítási napot igazolhat a szülő egy tanévben? Ezt az iskola házirendje határozza meg (gyakori érték: 3 nap). A napló csak figyelmeztet, ha egy igazolással túllépnék – nem tiltja.') + '</p>' +
      '<div class="nl-inline"><label class="nl-f nl-sm"><span>' + S.t('Nap / tanév') + '</span><input type="number" id="nl-xd" min="0" max="30" inputmode="numeric" value="' + esc(c.excuse_days == null ? 3 : c.excuse_days) + '"></label>' +
      '<button class="btn" type="submit">' + S.t('✔ Mentés') + '</button></div>' + msgBox('nl-xm') + '</form>' + advBox(ctx, params) +
      '<section class="card pad"><h2>' + S.t('🗄 Archiválás') + '</h2><p class="muted">' + S.t('Az archivált osztály csak olvasható (pl. a tanév végén): nem rögzíthető bele óra, és nem lehet hozzá kódot beváltani. Bármikor visszaállítható.') + '</p>' +
      '<p><button type="button" class="btn" id="nl-arch">' + (c.archived ? S.t('↩ Visszaállítás') : S.t('🗄 Archiválás')) + '</button></p></section>' +
      '<section class="card pad nl-dz"><h2>' + S.t('🗑 Az osztály törlése') + '</h2><p>' + S.t('A törlés VÉGLEGES, és nem vonható vissza: az osztály összes diákja, órája, jelenléti adata, feljegyzése, jegye, a szülői / diák kapcsolatok, a meghívókódok és a módosítási napló is törlődik a szerverről. Előtte érdemes letölteni a havi összesítőket (CSV).') + '</p>' +
      '<p><button type="button" class="btn nl-danger" id="nl-delc">' + S.t('🗑 Osztály végleges törlése') + '</button></p></section>'
      : '<section class="card pad"><p>' + S.t('Az osztály beállításait az osztályfőnök módosíthatja. Ha már nem tanítasz itt, a Tanárok fülön kiléphetsz.') + '</p></section>' + advBox(ctx, params)) + msgBox('nl-em');
    flash = '';
    tplClassBox(main, ctx);
    m5Offer(main, ctx, main.querySelector('#nl-advm5'), 'beallitas');
    if (params && params.ugras === 'nl-adv' && S.scrollToPart) setTimeout(function () { if (main.querySelector('#nl-adv')) S.scrollToPart('#nl-adv'); }, 60);
    if (params && params.ugras === 'nl-tplcls' && S.scrollToPart) setTimeout(function () { if (main.querySelector('#nl-tplcls')) S.scrollToPart('#nl-tplcls'); }, 60);
    if (!ctx.owner) return;
    main.querySelector('#nl-ef').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-en').value, 60), y = main.querySelector('#nl-ey').value.trim(), s = clean(main.querySelector('#nl-es').value, 120);
      if (!n) { setMsg(main, 'nl-em', S.t('Add meg az osztály nevét.')); return; }
      if (y && !/^\d{4}\/\d{4}$/.test(y)) { setMsg(main, 'nl-em', S.t('A tanév formája: 2026/2027.')); return; }
      q(sb.from('naplo_classes').update({ name: n, school_year: y || null, school: s || null }).eq('id', c.id)).then(function () { flash = S.t('✔ Mentve.'); route(main, ['o', c.id, 'beallitas'], {}); }, function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
    main.querySelector('#nl-xf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = parseInt(main.querySelector('#nl-xd').value, 10);
      if (!(v >= 0 && v <= 30)) { setMsg(main, 'nl-xm', S.t('0 és 30 közötti számot adj meg.')); return; }
      q(sb.from('naplo_classes').update({ excuse_days: v }).eq('id', c.id)).then(function () { c.excuse_days = v; setMsg(main, 'nl-xm', S.t('✔ Mentve: {n} nap / tanév.', { n: v }), true); }, function (e) { setMsg(main, 'nl-xm', errText(e)); });
    });
    main.querySelector('#nl-arch').addEventListener('click', function () {
      q(sb.from('naplo_classes').update({ archived: !c.archived }).eq('id', c.id)).then(function () { flash = c.archived ? S.t('✔ Visszaállítva.') : S.t('✔ Archiválva.'); route(main, ['o', c.id, 'beallitas'], {}); }, function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
    main.querySelector('#nl-delc').addEventListener('click', function () {
      /* 3 lépéses megerősítés: 1) biztosan? 2) az osztály neve 3) a BIZTOS szó */
      /* elírásnál a lépés ablaka nyitva marad (piros üzenettel), és semmi nem törlődik; Mégse / Esc bármikor kilép */
      ask(S.t('Biztosan törölni szeretnéd a(z) „{n}” osztályt?\n\nMINDEN adata végleg törlődik (diákok, órák, jegyek, feljegyzések, üzenetek), és ez NEM vonható vissza.\nHa csak félre szeretnéd tenni, inkább archiváld (🗄 Archiválás).', { n: c.name }),
        { danger: true, title: S.t('🗑 Osztály törlése – 1/3'), ok: S.t('Tovább ›'), cancel: S.t('Mégse – megtartom') }).then(function (ok) {
        if (!ok) return null;
        return askText(S.t('Írd be az osztály nevét pontosan így: {n}', { n: c.name }), '', { danger: true, title: S.t('🗑 Osztály törlése – 2/3'), label: S.t('Az osztály neve'), max: 60, ok: S.t('Tovább ›'), cancel: S.t('Mégse – megtartom'),
          check: function (v) { return clean(v, 60) !== c.name ? S.t('A név nem egyezik – így nem törlöm. Pontosan így írd: {n}', { n: c.name }) : ''; } });
      }).then(function (x) {
        if (x == null) return null;
        return askText(S.t('Utolsó lépés. A(z) „{n}” osztály végleges törléséhez írd be ezt a szót: BIZTOS', { n: c.name }), '', { danger: true, title: S.t('🗑 Osztály törlése – 3/3'), label: S.t('A megerősítő szó'), max: 20, ok: S.t('🗑 Végleges törlés'), cancel: S.t('Mégse – megtartom'),
          check: function (v) { return String(v).trim().toUpperCase() !== 'BIZTOS' ? S.t('Nem a BIZTOS szót írtad be – így nem törlöm.') : ''; } });
      }).then(function (y) {
        if (y == null) return;
        return q(sb.from('naplo_classes').delete().eq('id', c.id).select('id')).then(function (r) {
          if (!r || !r.length) throw { code: '42501' };
          flash = S.t('🗑 Az osztály ({n}) és minden adata törölve.', { n: c.name }); location.hash = '#/naplo';
        });
      }).catch(function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
  }

  /* ================= 🔢 jegyek és átlagok (3. kör, supabase/naplo-2.sql) ================= */
  var GCAT = [['felelet', S.t('🗣 Szóbeli felelet')], ['dolgozat', S.t('📝 Röpdolgozat / dolgozat')], ['temazaro', S.t('📘 Témazáró')], ['hazi', S.t('🏠 Házi feladat')],
    ['orai', S.t('✋ Órai munka')], ['projekt', S.t('🧩 Projekt')], ['gyakorlati', S.t('🔧 Gyakorlati')], ['egyeb', S.t('✏️ Egyéb')]];
  var GCATM = {}; GCAT.forEach(function (k) { GCATM[k[0]] = k[1]; });
  /* 🎨 jegytípus színe (a csempe háttere; a kulcsok a naplo-2.sql check-je szerint) és alapértelmezett súlya.
     Színek: témazáró piros, röpdolgozat/dolgozat narancs, szóbeli felelet kék, órai munka zöld, gyakorlati fekete,
     projekt világoskék (sötét számmal), házi lila, egyéb szürke – a szám és a háttér kontrasztja ≥ 4,5:1 (css: .gc-…).
     Az alapsúly típusváltáskor magától beáll, amíg a tanár kézzel át nem írta. */
  var DEFW = { temazaro: 150, dolgozat: 100, felelet: 100, orai: 50, gyakorlati: 100, projekt: 100, hazi: 100, egyeb: 100 };
  var GCAT_ORDER = ['temazaro', 'dolgozat', 'felelet', 'orai', 'gyakorlati', 'projekt', 'hazi', 'egyeb'];
  /* ■ jegytípus SZÍNE (24. kör): minden jegy egyforma, lekerekített négyzet csempe – a kitöltés a típus színe (témazáró,
     röpdolgozat, szóbeli …), a felirat a jegy (szám vagy a szöveges minősítés rövid betűje). A 23. kör alakzatait a tanárok
     túl bonyolultnak találták: a sablonban tárolt „s” (alakzat) mezőt figyelmen kívül hagyjuk (import / export nem törik). */
  /* kis színes négyzet (jelmagyarázat, sablonlista, hiányzó dolgozatok): a típus színével */
  function shpMini(k, d, big) { var c = d && d.cats[k], cc = c && c.c && c.c !== TCOL[k] ? ' style="--tc:' + c.c + '"' : ''; return '<span class="nl-gsq gc-' + k + (big ? ' big' : '') + '"' + cc + ' aria-hidden="true"></span>'; }
  /* két szín hasonlósága (CIE76 ΔE a Lab térben): 20 alatt könnyen összetéveszthető */
  function hexLab(h) {
    var r = [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    var X = (r[0] * 0.4124 + r[1] * 0.3576 + r[2] * 0.1805) / 0.95047, Y = r[0] * 0.2126 + r[1] * 0.7152 + r[2] * 0.0722, Z = (r[0] * 0.0193 + r[1] * 0.1192 + r[2] * 0.9505) / 1.08883;
    function f(t) { return t > 0.008856 ? Math.pow(t, 1 / 3) : 7.787 * t + 16 / 116; }
    return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
  }
  function colDist(a, b) { var x = hexLab(a), y = hexLab(b); return Math.sqrt(Math.pow(x[0] - y[0], 2) + Math.pow(x[1] - y[1], 2) + Math.pow(x[2] - y[2], 2)); }
  /* a sablon típusai közül a túl hasonló színű párok (az elrejtettek nélkül): [[k1, k2, azonos?]] */
  function catSimilar(d) {
    var ks = GCAT_ORDER.filter(function (k) { return !d.cats[k].h; }), out = [];
    ks.forEach(function (a, i) { ks.slice(i + 1).forEach(function (b) { var x = colDist(d.cats[a].c, d.cats[b].c); if (x < 20) out.push([a, b, x < 3]); }); });
    return out;
  }
  function catName(k, d) { var c = catOf(k, d); return c ? c.l : ''; }
  /* 🎨 jelmagyarázat – list: [{ d: sablon, label, sc: a tantárgy szöveges skálája (scaleOf) }] (több tanár eltérő sablonnal:
     tanáronként); force: mindig nyitva (előnézet). Egyszerű színes négyzetek; alatta a rövid betűk jelentése. */
  function abbrLine(sc, d) { return sc.map(function (t) { return tgShort(t[0], d) + ' = ' + String(t[1]).toLowerCase(); }).join(', '); }
  function gLegend(list, force, edit) {
    list = list && list.length ? list : [{ d: tplBase() }];
    var hid = S.store.get('naplo.jlm', null), multi = list.length > 1;
    return list.map(function (x) {
      var d = x.d || tplBase(), open = force || (hid == null ? d.look.leg : !hid);
      var tsl = ['nkt4', 'mf5'].map(function (sc) {
        return (sc === 'mf5' ? TEXTG5 : TEXTG).filter(function (t) { var y = d.ts[sc][t[0]]; return y.d; }).map(function (t) {
          var y = d.ts[sc][t[0]]; return '<li><b>' + esc(tgShort(t[0], d)) + '</b> ' + esc(t[1]) + (y.d ? ' <small class="muted">– ' + esc(y.d) + '</small>' : '') + '</li>';
        }).join('');
      }).join('') + PONTG.filter(function (t) { return d.pont[t[0]].c || d.pont[t[0]].d; }).map(function (t) {
        var y = d.pont[t[0]]; return '<li>' + (y.c ? '<span class="nl-gdot" style="--tc:' + y.c + '" aria-hidden="true"></span>' : t[2] + ' ') + esc(t[1]) + (y.d ? ' <small class="muted">– ' + esc(y.d) + '</small>' : '') + '</li>';
      }).join('');
      var scs = x.sc ? [x.sc] : [TEXTG, TEXTG5];
      return '<details class="nl-glegend"' + (open ? ' open' : '') + '><summary>' + (multi && x.label ? S.t('🎨 Jelmagyarázat – {n}', { n: esc(x.label) }) : S.t('🎨 Jelmagyarázat: a jegy színe a típusát mutatja')) + (x.who ? ' <span class="nl-tplwho">· ' + x.who + '</span>' : '') + '</summary><ul>' +
        GCAT_ORDER.filter(function (k) { return !d.cats[k].h; }).map(function (k) { var c = d.cats[k]; return '<li>' + shpMini(k, d) + esc(c.l) + ' <small class="nl-legw' + (c.w !== 100 ? ' nz' : '') + '">' + S.t('súly {w}', { w: wLab(c.w) }) + (c.w !== 100 && WSHORT[c.w] ? ' · ' + WSHORT[c.w] : '') + '</small></li>'; }).join('') +
        '</ul>' + scs.map(function (sc) { return '<p class="nl-legab">' + esc(abbrLine(sc, d)) + '</p>'; }).join('') + (tsl ? '<ul class="nl-gleg2">' + tsl + '</ul>' : '') +
        (d.pts.filter(function (p) { return p.v; }).length ? '<ul class="nl-gleg2 nl-legpt">' + d.pts.filter(function (p) { return p.v; }).map(function (p) { return '<li><span class="nl-famc' + (p.s === '+' ? ' pos' : p.s === '-' ? ' neg' : '') + '"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + ' aria-hidden="true">' + esc(p.i) + '</span> <b>' + esc(p.l) + '</b>' + (p.d ? ' <small class="muted">– ' + esc(p.d) + '</small>' : '') + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="muted nl-hint nl-legtv">' + S.t('Az átlagban a szöveges minősítés így számít: {a}.', { a: scs.map(function (sc) { return sc.map(function (t) { return tgShort(t[0], d) + ' = ' + fmtNum(tvOf(t[0], d)); }).join(', '); }).join('; ') }) + ' ' + S.t('A pontok és a feljegyzések nem számítanak bele.') + '</p>' +
        '<p class="muted nl-hint nl-legts">' + S.t('Minden jegy egyforma négyzet: a színe mutatja, milyen fajta (pl. témazáró, röpdolgozat, szóbeli felelet, órai munka), a felirata a jegyet – szöveges minősítésnél a rövid betűt. A súlyt (ha nem normál) a jobb alsó sarokban lévő kis jel mutatja (pl. ×1½). A jegyre mutatva a típus, a teljes név és a pontos súly is látszik.') +
        (edit ? ' <a href="' + edit + '">' + S.t('🎨 Színek, feliratok módosítása') + '</a>' : '') + '</p></details>';
    }).join('');
  }
  if (typeof document !== 'undefined') {
    /* 🧭 sablon tartalomjegyzék: a hash-útválasztót nem zavarja, a részt kinyitja és odagörget */
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[data-toc]'); if (!a) return;
      var el = document.getElementById(a.getAttribute('data-toc')); if (!el) return;
      e.preventDefault();
      if (el.tagName === 'DETAILS') el.open = true;
      var tb = document.querySelector('.topbar'), nav = a.closest('.nl-tpltoc'), off = (tb ? tb.getBoundingClientRect().height : 0) + (nav ? nav.getBoundingClientRect().height : 0) + 8;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: 'auto' });
      var f = el.querySelector('summary, h2'); if (f) { if (!f.matches('summary') && !f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    });
    /* a jelmagyarázat nyitva / csukva állapota megmarad */
    document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.classList && d.classList.contains('nl-glegend')) S.store.set('naplo.jlm', !d.open); }, true);
    /* típusváltáskor az alapsúly (ha a súlyt még nem írták át kézzel) – egyéni jegy (data-f) és közös oszlop (#nl-gc) */
    document.addEventListener('change', function (e) {
      var t = e.target; if (!t || t.tagName !== 'SELECT') return;
      if (t.matches('select[data-f="weight"], #nl-gwt')) { t.setAttribute('data-wt', '1'); wNoteDom(t.closest('.nl-ged, .nl-ghead, form, .card')); return; }
      if (!t.matches('select[data-f="category"], #nl-gc')) return;
      var box = t.closest('.nl-ged, .nl-ghead, form, .card') || document;
      var w = box.querySelector(t.id === 'nl-gc' ? '#nl-gwt' : 'select[data-f="weight"]') || (t.id === 'nl-gc' ? document.getElementById('nl-gwt') : null);
      var op = t.options[t.selectedIndex], dw = op && op.getAttribute('data-w') ? +op.getAttribute('data-w') : DEFW[t.value];
      if (!w || w.disabled || w.getAttribute('data-wt') === '1' || !dw) { wNoteDom(box); return; }
      /* a sablon szerinti súly akkor is beáll, ha a „Választható súlyok” között ki van kapcsolva */
      if (![].some.call(w.options, function (o) { return +o.value === dw; })) {
        var no = document.createElement('option'); no.value = String(dw); no.textContent = wLab(dw);
        var at = [].filter.call(w.options, function (o) { return +o.value > dw; })[0]; w.insertBefore(no, at || null);
      }
      w.value = String(dw);
      w.dispatchEvent(new Event('input', { bubbles: true }));
      wNoteDom(box);
    });
  }
  var WEIGHTS = [[50, S.t('50% – fél jegy')], [100, S.t('100% – normál')], [150, S.t('150% – másfélszeres')], [200, S.t('200% – dupla')], [300, S.t('300% – tripla')]];
  /* a csempén minden 100%-tól eltérő súly látszik (egységes jellel), a tooltipben mindig */
  var WSHORT = { 50: '½', 150: '×1½', 200: '×2', 300: '×3' }; /* a csempe jobb alsó sarkában, kis jelvényként */
  var WNAME = { 50: S.t('fél jegy'), 100: S.t('normál'), 150: S.t('másfélszeres'), 200: S.t('dupla'), 300: S.t('tripla') };
  function wLab(w) { return w + '%' + (WNAME[w] ? ' (' + WNAME[w] + ')' : ''); }
  /* élő példa a sablonban: „3 db órai munka = 1,5 normál jegy” */
  function wEx(w, l) { return S.t('3 db {l} = {x} normál jegy', { l: String(l || '').toLowerCase(), x: fmtNum(Math.round(3 * w) / 100) }); }
  /* beíráskor a típus mellett: „Súly: 50% – a sablonod szerint (órai munka)”, ill. „kézzel átírva” */
  function wNoteTxt(l, cw, w) {
    return +w === +cw ? S.t('Súly: {w} – a sablonod szerint ({l})', { w: wLab(+w), l: String(l || '').toLowerCase() })
      : S.t('Súly: {w} – kézzel átírva (a sablonod szerint {l}: {c}%)', { w: wLab(+w), l: String(l || '').toLowerCase(), c: cw });
  }
  function wNoteHtml(d, cat, w) { var c = d.cats[cat]; return '<p class="nl-wnote' + (c && +w !== c.w ? ' man' : '') + '" aria-live="polite">' + (c ? esc(wNoteTxt(c.l, c.w, w)) : '') + '</p>'; }
  /* az osztály Jegyek fülén: „⚖️ Súlyozás (a sablonod szerint): Témazáró 150% · Órai munka 50% … – Módosítás” */
  function wSumHtml(d, href, who) {
    return '<p class="nl-wsum">' + (href ? S.t('⚖️ Súlyozás (a sablonod szerint):') : S.t('⚖️ Súlyozás (a tanár sablonja szerint):')) + ' ' +
      GCAT_ORDER.filter(function (k) { return !d.cats[k].h; }).map(function (k) { return '<span class="nl-wsi' + (d.cats[k].w !== 100 ? ' nz' : '') + '">' + esc(d.cats[k].l) + ' <b>' + d.cats[k].w + '%</b></span>'; }).join(' · ') +
      (href ? ' – <a href="' + href + '">' + S.t('✏️ Módosítás') + '</a>' : '') + (who ? '<br><span class="nl-tplwho">' + who + '</span>' : '') + '</p>';
  }
  /* 🎨 melyik sablon él ennél a tantárgynál: „🎨 Sablon: Név (alapértelmezett / ehhez az osztályhoz rendelve) · Csere” */
  function tplWho(ctx, sid) {
    var c = ctx.cls, s = ctx.sub[sid], tid = s && s.teacher_id ? s.teacher_id : me && me.id, by = TPLCLS[c.id] || {}, t = by[tid], mine = me && tid === me.id;
    var how = !t ? S.t('beépített alap – nincs saját sablon') : t.asg ? S.t('ehhez az osztályhoz rendelve') : t.def ? S.t('alapértelmezett') : t.local ? S.t('csak ezen a gépen') : '';
    return S.t('🎨 Sablon: {n}', { n: '<b>' + esc(t ? t.name : S.t('MiTudi alap')) + '</b>' }) + ' <small class="muted">(' + esc(how) + (mine ? '' : ' – ' + esc(S.t('{t} sablonja', { t: who(ctx, tid) }))) + ')</small>' +
      (mine && !c.archived ? ' · <a href="#/naplo/o/' + c.id + '/beallitas?ugras=nl-tplcls">' + S.t('🔁 Csere') + '</a>' : '');
  }
  /* a saját, ebben az osztályban érvényes sablonom szerkesztője (ha nincs: a Sablonjaim oldal) */
  function tplEditHref(cid) { var by = TPLCLS[cid], t = by && me && by[me.id]; return t && t.id && !t.local ? '#/naplo/sablonok/' + t.id + '?osztaly=' + cid : t && t.id ? '#/naplo/sablonok/' + t.id : '#/naplo/sablonok?osztaly=' + cid; }
  /* a dobozban (egyéni jegy / közös oszlop) a típus és a súly választója alapján frissíti a „Súly: …” sort */
  function wNoteDom(box) {
    var n = box && box.querySelector('.nl-wnote'); if (!n) return;
    var cs = box.querySelector('select[data-f="category"], #nl-gc'), ws = box.querySelector('select[data-f="weight"], #nl-gwt');
    if (!cs || !ws) return;
    var op = cs.options[cs.selectedIndex], cw = op ? +op.getAttribute('data-w') || DEFW[cs.value] : 100, l = op ? splitIco(op.textContent)[1] : '';
    n.textContent = wNoteTxt(l, cw, +ws.value); n.classList.toggle('man', +ws.value !== cw);
  }
  /* szöveges minősítés: a hivatalos (Nkt. 54. §) szöveg; az adatbázis kulcsai a régiek maradtak */
  var TEXTG = [['kivalo', S.t('Kiválóan teljesített'), S.t('KT')], ['jol', S.t('Jól teljesített'), S.t('JT')], ['megfelelt', S.t('Megfelelően teljesített'), S.t('MT')], ['felzarkozas', S.t('Felzárkóztatásra szorul'), S.t('FSZ')]];
  /* 🔴 piros pont / ⚫ fekete pont (supabase/naplo-10.sql): csak évközi jegy, az átlagba nem számít */
  var PONTG = [['piros_pont', S.t('Piros pont'), '🔴'], ['fekete_pont', S.t('Fekete pont'), '⚫']];
  var TEXTGM = {}; TEXTG.concat(PONTG).forEach(function (k) { TEXTGM[k[0]] = k; });
  function isPont(v) { return v === 'piros_pont' || v === 'fekete_pont'; }
  /* 🅼 második szöveges skála (supabase/naplo-14.sql: naplo_subjects.text_scale = 'mf5') – a KRÉTA minősítése, legjobbtól
   * lefelé. A rövidítés pontosan a KRÉTÁé (kisbetű), a teljes név „kiv – Kiválóan megfelelt” formában (4. elem).
   * A kulcsok (m_…) nem ütköznek a négyszintű skála kulcsaival; az átlagba egyik szöveges skála sem számít. */
  var TEXTG5 = [['m_kiv', S.t('Kiválóan megfelelt'), 'kiv'], ['m_jo', S.t('Jól megfelelt'), 'jó'], ['m_mgf', S.t('Megfelelt'), 'mgf'], ['m_gyt', S.t('Gyengén teljesített'), 'gyt'], ['m_nfm', S.t('Nem felelt meg'), 'nfm']];
  TEXTG5.forEach(function (k) { k.push(k[2] + ' – ' + k[1]); TEXTGM[k[0]] = k; });
  function isM5(v) { return /^m_/.test(v || ''); }
  /* a tantárgyak skálája (tantárgy id → 'mf5'); a naplo-14.sql nélkül minden tantárgy a négyszintűt használja */
  var SUBSCALE = {};
  function noteScale(list) { (list || []).forEach(function (s) { if (s && s.id) SUBSCALE[s.id] = s.text_scale === 'mf5' ? 'mf5' : ''; }); return list; }
  function scaleOf(sid) { return SUBSCALE[sid] === 'mf5' ? (SUBY[sid] === 1 ? TEXTG5_4 : TEXTG5) : TEXTG; }
  function scaleKeys(sc) { return sc.map(function (k) { return k[2]; }).join(', '); }
  /* ⌨️ a félévi / év végi gyorsbillentyűk súgója: a szintek száma szerint (1. évfolyamon 4: kiv / jó / mgf / gyt), a rövid betűkkel */
  function kbdHint(sc, pts, d) {
    var n = sc.length, l = sc.map(function (t) { return tgShort(t[0], d); }).join(', ');
    return pts ? S.t('⌨️ Gyors beírás: kattints egy diák sorába, és nyomd meg az 1–{n} billentyűt ({l}), a(z) {p}-t (🔴 piros pont) vagy a(z) {f}-t (⚫ fekete pont) – a következő diákra ugrik. A „–” = nincs értékelés.', { n: n, l: l, p: n + 1, f: n + 2 })
      : S.t('⌨️ Gyors beírás: kattints egy diák sorába, és nyomd meg az 1–{n} billentyűt ({l}) – a következő diákra ugrik. A „–” = nincs értékelés.', { n: n, l: l });
  }
  /* a teljes név (tooltip, lista, export): „Kiválóan teljesített”, ill. „kiv – Kiválóan megfelelt” */
  function tgFull(k) { var t = TEXTGM[k]; return t ? t[3] || t[1] : '?'; }
  /* ✂️ a csempén a szöveges minősítés legrövidebb alakja (24. kör): K / J / M / F, ill. kiv / jó / mgf / gyt / nfm – a sablonban
     szintenként átírható („rövidítés”, 1–3 karakter). A tooltipben és a gombokon a teljes név is: „K – Kiválóan teljesített”. */
  var TSHORT = { kivalo: 'K', jol: 'J', megfelelt: 'M', felzarkozas: 'F', m_kiv: 'kiv', m_jo: 'jó', m_mgf: 'mgf', m_gyt: 'gyt', m_nfm: 'nfm' };
  function tgShort(k, d) {
    var t = TEXTGM[k]; if (!t) return '?'; if (isPont(k)) return t[2];
    var sc = isM5(k) ? 'mf5' : 'nkt4', y = ((d || tplBase()).ts[sc] || {})[k];
    return (y && y.a) || TSHORT[k] || t[2];
  }
  function tgLong(k, d) { var t = TEXTGM[k]; return !t ? '?' : isPont(k) ? t[1] : tgShort(k, d) + ' – ' + t[1]; }
  /* 1️⃣ 1. évfolyamon a kiv / jó / mgf / gyt skála négyszintű – „nem felelt meg” (nfm) nincs; 2. évfolyamtól ötszintű */
  var TEXTG5_4 = TEXTG5.slice(0, 4);
  function isMsc(sc) { return sc === TEXTG5 || sc === TEXTG5_4; }
  var SUBY = {};
  /* 🔢 szöveges minősítés → szám („mit hányasnak számítok” – a sablonban szerkeszthető, 1–5, tizedes is lehet): így a
   * szöveges minősítés is beszámít a súlyozott átlagba. A 🔴 piros / ⚫ fekete pont, a saját pontok és a feljegyzések NEM. */
  /* a szöveges minősítés alapszíne (B változat): a szint színe tölti ki a csempét, a típust a sarokban lévő pötty mutatja */
  var TSDEF = { kivalo: '#1b5e20', jol: '#43a047', megfelelt: '#f9a825', felzarkozas: '#c75000', m_kiv: '#1b5e20', m_jo: '#43a047', m_mgf: '#f9a825', m_gyt: '#c75000', m_nfm: '#c62828' };
  var TV0 = { nkt4: { kivalo: 5, jol: 4, megfelelt: 3, felzarkozas: 2 }, mf5: { m_kiv: 5, m_jo: 4, m_mgf: 3, m_gyt: 2, m_nfm: 1 } };
  function tvOf(k, d) {
    var sc = isM5(k) ? 'mf5' : 'nkt4', t = (d || tplBase()).tv, v = t && t[sc] ? t[sc][k] : null;
    return typeof v === 'number' && v >= 1 && v <= 5 ? v : TV0[sc][k] != null ? TV0[sc][k] : null;
  }
  /* a jegy számértéke az átlaghoz: az osztályzat, vagy a szöveges minősítés a jegyet adó tanár sablonja szerint */
  function gNum(g, d) {
    if (!g || g.kind !== 'evkozi') return null;
    if (g.value >= 1 && g.value <= 5) return +g.value;
    return g.text_grade && !isPont(g.text_grade) && TEXTGM[g.text_grade] ? tvOf(g.text_grade, d || tplOf(g)) : null;
  }
  /* az átlaghoz legközelebbi szint (sc: TEXTG / TEXTG5) – döntetlennél a jobb */
  function lvNear(a, sc, d) {
    if (a == null) return null;
    var best = null, bd = 99;
    (sc || TEXTG).forEach(function (t) { var x = Math.abs(tvOf(t[0], d) - a); if (x < bd - 1e-9) { bd = x; best = t[0]; } });
    return best;
  }
  function lvShortOf(k, d) { return k && TEXTGM[k] ? tgShort(k, d) : ''; }
  /* 1. évfolyamon (és 2. évfolyamon, ha csak szöveges minősítése van) az átlag csak segédszám – osztályzat nincs (Nkt. 54. §) */
  function helperOnly(st, cls) { var y = gradeYear(cls); return st.k > 0 && (y === 1 || (y === 2 && !st.n)); }
  /* a szintet is mutatjuk („4,30 → JT”), ha főleg szöveges minősítése van, vagy ha segédszám */
  function showLv(st, cls) { return st.avg != null && (st.nt > st.n || helperOnly(st, cls)); }
  function avgLv(st, sid, d) { return st.avg == null ? null : lvNear(st.avg, scaleOf(sid), d || tplSub(sid)); }
  /* az átlag kiírása: „4,30”, „4,30 → JT · segédszám”, szülőnél / diáknál (1–2. évf.) csak „JT”, ha a tanár nem kérte a számot */
  function avgHtml(st, sid, cls, o) {
    o = o || {};
    if (st.avg == null) return '<b>–</b>';
    var d = o.d || tplSub(sid), hp = helperOnly(st, cls), lv = showLv(st, cls) ? avgLv(st, sid, d) : null;
    var lvH = lv ? '<span class="nl-lvto" title="' + esc(S.t('legközelebbi szint: {l}', { l: tgFull(lv) })) + '">' + (o.kid && hp && !d.tv.par ? '' : '→ ') + '<b>' + esc(lvShortOf(lv)) + '</b></span>' : '';
    if (o.kid && hp && !d.tv.par) return lvH || '<b>–</b>';
    return '<b>' + fmtAvg(st.avg, d) + '</b>' + (lv ? ' ' + lvH : '') +
      (hp ? ' <small class="nl-segh" title="' + esc(S.t('Az 1–2. évfolyamon nincs osztályzat: ez a szám csak segédszám a tanárnak (a sablonod szerinti megfeleltetésből), nem osztályzat.')) + '">' + (o.kid ? S.t('segédszám') : S.t('segédszám, nem osztályzat')) + '</small>' : '');
  }
  /* szövegesen (CSV, összegzés): „4,30 → JT” */
  function avgTxt(st, sid, cls, d) { if (st.avg == null) return ''; var lv = showLv(st, cls) ? avgLv(st, sid, d) : null; return fmtAvg(st.avg, d || tplSub(sid)) + (lv ? ' → ' + lvShortOf(lv) : ''); }
  /* 📋 beépített szempontsorok (rubrikák) a szöveges értékeléshez: kategóriánként a 4 szint (TEXTG kulcsai) mondatai.
     Az 1. évfolyamos ének-zene (angol nyelvi elemekkel) sablon a tanító szempontsora; a szöveget ne fordítsuk / írjuk át. */
  var RUBRICS = [{ id: "enek-1-angol", builtin: true, name: "Ének-zene (angol nyelvi elemekkel) – 1. évfolyam", grade: 1, subject: "Ének-zene", cats: [
    { name: "Éneklés és hallásfejlesztés", d: {
      kivalo: ["A tanult dalokat emlékezetből, bátran, szép és kiabálásmentes énekhangon énekli.", "Dallamvezetése többnyire tiszta (ha egyszer-kétszer el is csúszik, gyorsan visszatalál).", "A zenei ellentéteket (magas–mély, gyors–lassú, halk–hangos) azonnal felismeri, a szó–mi (–lá) hangokat és kézjeleket magabiztosan használja."],
      jol: ["A tanult dalok többségét emlékezetből, szívesen és kiabálásmentes hangon énekli, néha kis segítséggel.", "Dallamvezetése nagyrészt tiszta, kisebb pontatlanságokkal; tanári segítséggel visszatalál a dallamhoz.", "A zenei ellentéteket többnyire felismeri, a szó–mi (–lá) hangokat és kézjeleket kisebb bizonytalansággal használja."],
      megfelelt: ["A tanult dalokat főként társaival együtt vagy segítséggel énekli, hangja időnként bizonytalan vagy kiabálós.", "Dallamvezetése gyakran pontatlan, a dallamot segítséggel követi.", "A zenei ellentéteket segítséggel ismeri fel, a szó–mi hangokat és kézjeleket még bizonytalanul használja."],
      felzarkozas: ["A tanult dalokat még nem tudja emlékezetből, az éneklésbe ritkán kapcsolódik be.", "A dallamot még nem tudja követni, rendszeres egyéni segítséget igényel.", "A zenei ellentétek felismerése és a szó–mi hangok használata még nehézséget okoz számára."] } },
    { name: "Ritmusérzék és zenei mozgás", d: {
      kivalo: ["Az egyenletes lüktetést és a tanult ritmusképleteket (tá, ti-ti, szün) minden helyzetben pontosan tapsolja, játssza.", "Összehangoltan mozog a zenére, éneklés közben sem veszíti el a ritmust."],
      jol: ["Az egyenletes lüktetést és a tanult ritmusképleteket (tá, ti-ti, szün) többnyire pontosan tapsolja, játssza.", "Mozgása többnyire összhangban van a zenével, éneklés közben ritkán veszíti el a ritmust."],
      megfelelt: ["Az egyenletes lüktetést segítséggel tartja, a ritmusképleteket utánzással, kisebb hibákkal tapsolja.", "Zenére mozgása még bizonytalan, éneklés közben gyakran elveszíti a ritmust."],
      felzarkozas: ["Az egyenletes lüktetés tartása és a ritmusképletek tapsolása még segítséggel is nehézséget okoz számára.", "Mozgása és a zene még nincs összhangban, további gyakorlást igényel."] } },
    { name: "Angol nyelvi elemek", d: {
      kivalo: ["Az angol nyelvű játékos utasításokat (pl. Stand up, Touch…) azonnal megérti, gesztusok nélkül is.", "Bátran, szép kiejtéssel utánozza és önállóan is kimondja az angol dalrészleteket, szavakat, mondókákat."],
      jol: ["Az angol nyelvű játékos utasítások többségét megérti, néha gesztusok segítségével.", "Az angol dalrészleteket, szavakat, mondókákat szívesen utánozza, kiejtése többnyire érthető."],
      megfelelt: ["Az angol nyelvű utasításokat főként gesztusok és társai mintája alapján érti meg.", "Az angol dalrészleteket, szavakat utánzással, még bizonytalanul mondja."],
      felzarkozas: ["Az angol nyelvű utasításokat gesztusokkal is még nehezen érti meg.", "Az angol szavak, dalrészletek kimondása még nehézséget okoz számára, sok bátorítást igényel."] } },
    { name: "Órai attitűd, figyelem és együttműködés", d: {
      kivalo: ["Órákon végig lelkes, figyelmes, szabálykövető és példamutatóan aktív.", "Kiemelkedő érdeklődéssel és örömmel vesz részt minden zenei és nyelvi játékban."],
      jol: ["Órákon többnyire figyelmes, aktív, és betartja a szabályokat.", "Szívesen vesz részt a zenei és nyelvi játékokban."],
      megfelelt: ["Figyelme időnként elkalandozik, a szabályok betartásához gyakran emlékeztetésre van szüksége.", "A zenei és nyelvi játékokban változó kedvvel, biztatásra vesz részt."],
      felzarkozas: ["Figyelme gyakran elkalandozik, a szabályokat nehezen tartja be.", "A közös játékokba csak ritkán, sok biztatással kapcsolódik be."] } } ] }];
  /* évfolyam az osztály nevéből („1.A”, „1. b”, „10.B”, „9/A” → 1, 1, 10, 9); ha nem állapítható meg: 0 (nincs korlát) */
  function gradeYear(cls) { var m = /^\s*(\d{1,2})(?!\d)/.exec((cls && cls.name) || ''); var n = m ? +m[1] : 0; return n >= 1 && n <= 13 ? n : 0; }
  /* értékelési szabály (Nkt. 54. §): 'text' = csak szöveges minősítés; 'num' = osztályzat az alap (szöveges választható) */
  function gRule(cls, kind) { var y = gradeYear(cls); return y === 1 || (y === 2 && kind === 'felevi') ? 'text' : 'num'; }
  function gPonts(cls, kind) { return kind === 'evkozi' && gradeYear(cls) === 1; }
  function ruleNote(cls) {
    var y = gradeYear(cls);
    return y === 1 ? '<p class="nl-msg nl-rule">' + S.t('📘 1. évfolyam: félévkor és év végén szöveges minősítés; évközben szöveges értékelés vagy 🔴 piros / ⚫ fekete pont – osztályzat nincs (Nkt. 54. §).') + '</p>'
      : y === 2 ? '<p class="nl-msg nl-rule">' + S.t('📘 2. évfolyam: félévkor szöveges minősítés; évközben és év végén osztályzat (Nkt. 54. §).') + '</p>' : '';
  }
  /* 🔒 megfelel-e a jegy az évfolyamszabálynak (ugyanaz, mint a szerver naplo_grades_evf_trg függvénye, supabase/naplo-11.sql):
   * 1. évf.: nincs osztályzat; 2. évf.: félévkor nincs osztályzat; piros / fekete pont csak 1. évfolyamon. A régebben beírt,
   * nem megfelelő jegy megmarad, de jelöljük, és egy kattintással átírható. */
  function gBad(cls, g) {
    var y = gradeYear(cls); if (!y || !g) return false;
    var p = isPont(g.text_grade), v = g.value != null && g.value !== '';
    return (y === 1 ? v || (g.kind !== 'evkozi' && p) || g.text_grade === 'm_nfm' : y === 2 ? (g.kind === 'felevi' && v) || p : p) ||
      /* 🅼 1–2. évfolyam félévi / év végi: a kiv / jó / mgf / gyt / nfm skála csak az ezt használó tantárgynál (naplo-14.sql) */
      (y <= 2 && g.kind !== 'evkozi' && isM5(g.text_grade) && SUBSCALE[g.subject_id] !== 'mf5');
  }
  function gBadV(cls, kind, v, sid) { return !!v && gBad(cls, /^[1-5]$/.test(v) ? { kind: kind, value: +v, subject_id: sid } : { kind: kind, text_grade: v, subject_id: sid }); }
  function badTip(cls, g) {
    if (g && g.text_grade === 'm_nfm' && gradeYear(cls) === 1) return S.t('⚠️ 1. évfolyamon nincs nfm (nem felelt meg) – a skála: kiv / jó / mgf / gyt. Régebben került be: írd át (pl. gyt – gyengén teljesített).');
    return S.t('⚠️ Nem felel meg a(z) {y}. évfolyam értékelési szabályának (Nkt. 54. §) – régebben került be. Írd át.', { y: gradeYear(cls) });
  }
  /* javasolt átírás osztályzatról szöveges minősítésre (a tanár átnézi, és ő ment) */
  var G2T = { 5: 'kivalo', 4: 'jol', 3: 'megfelelt', 2: 'megfelelt', 1: 'felzarkozas' };
  var G2T5 = { 5: 'm_kiv', 4: 'm_jo', 3: 'm_mgf', 2: 'm_gyt', 1: 'm_nfm' };
  var G2T5_1 = { 5: 'm_kiv', 4: 'm_jo', 3: 'm_mgf', 2: 'm_gyt', 1: 'm_gyt', m_nfm: 'm_gyt' };
  /* pontok darabszáma (pl. 🔴3 ⚫1) */
  function pontCnt(list) { var o = { p: 0, f: 0 }; list.forEach(function (g) { if (g.kind === 'evkozi' && g.text_grade === 'piros_pont') o.p++; else if (g.kind === 'evkozi' && g.text_grade === 'fekete_pont') o.f++; }); return o; }
  function pontHtml(list) {
    var o = pontCnt(list); if (!o.p && !o.f) return '';
    return ' <span class="nl-pont" title="' + esc(S.t('{p} piros pont, {f} fekete pont', { p: o.p, f: o.f })) + '">' + (o.p ? '🔴' + o.p : '') + (o.p && o.f ? ' ' : '') + (o.f ? '⚫' + o.f : '') + '</span>';
  }
  var GNAME = { 1: S.t('elégtelen'), 2: S.t('elégséges'), 3: S.t('közepes'), 4: S.t('jó'), 5: S.t('jeles') };
  var TERM = { felevi: S.t('Félévi'), evvegi: S.t('Év végi') };
  var PERIODS = [['1', S.t('1. félév')], ['2', S.t('2. félév')], ['ev', S.t('egész tanév')]];
  var GSEL = 'id,student_id,subject_id,column_id,date,kind,category,value,text_grade,weight,topic,created_by,created_at,updated_by,updated_at';

  /* a PostgREST egyszerre legfeljebb 1000 sort ad: lapozva töltjük le (azonosító szerint rendezve) */
  function fetchAll(mk, ord) {
    var out = [];
    function page(i) {
      var b = mk(); (ord || ['id']).forEach(function (o) { b = b.order(o, { ascending: true }); });
      return q(b.range(i, i + 999)).then(function (r) {
        r = r || []; out = out.concat(r);
        return r.length === 1000 && i < 49000 ? page(i + 1000) : out;
      });
    }
    return page(0);
  }
  function defPeriod() { var m = new Date().getMonth(); return m >= 8 || m === 0 ? '1' : 'ev'; }
  function validPeriod(f) { return f === '1' || f === '2' || f === 'ev' ? f : defPeriod(); }
  /* félév határa: január 31. (a tanév az osztály tanévéből, pl. 2026/2027 → 2027. január 31.) */
  function semEnd(cls) {
    var m = /^(\d{4})\//.exec((cls && cls.school_year) || '');
    return (m ? +m[1] + 1 : +schoolYearStart().slice(0, 4) + 1) + '-01-31';
  }
  function inPeriod(g, f, cls) { var e = semEnd(cls); return f === '1' ? g.date <= e : f === '2' ? g.date > e : true; }
  function periodName(f) { for (var i = 0; i < PERIODS.length; i++) if (PERIODS[i][0] === f) return PERIODS[i][1]; return ''; }
  function isNum(g) { return g.kind === 'evkozi' && g.value >= 1 && g.value <= 5; }
  /* ↕️ a jegysor rendezése (23. kör, a tanár böngészője megjegyzi): d = dátum szerint (régebbi → újabb; azonos napon a beírás
     sorrendje), b = a beírás sorrendje, t = típus szerint csoportosítva (azon belül dátum szerint) */
  function gSortMode() { var m = S.store.get('naplo.gsort', 'd'); return m === 'b' || m === 't' ? m : 'd'; }
  function byIns(a, b) { return a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : byDate(a, b); }
  function byType(a, b) { var x = GCAT_ORDER.indexOf(a.category), y = GCAT_ORDER.indexOf(b.category); return x !== y ? x - y : byDate(a, b); }
  function gSorter(m) { m = m || gSortMode(); return m === 'b' ? byIns : m === 't' ? byType : byDate; }
  function gSortSel(id) {
    var m = gSortMode();
    return '<label class="nl-f nl-sm nl-gsortl"><span>' + S.t('↕️ Rendezés') + '</span><select id="' + id + '">' + [['d', S.t('dátum szerint')], ['b', S.t('a beírás sorrendjében')], ['t', S.t('típus szerint csoportosítva')]].map(function (x) {
      return '<option value="' + x[0] + '"' + (x[0] === m ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>';
  }
  /* a jegysor csempéi; típus szerinti rendezésnél a csoportok között kis elválasztó */
  function gChipRow(list, fn) {
    var m = gSortMode(), prev = null;
    return list.map(function (g) { var sep = m === 't' && prev != null && g.category !== prev ? '<span class="nl-gsep" aria-hidden="true"></span>' : ''; prev = g.category; return sep + fn(g); }).join('');
  }
  function byDate(a, b) { return a.date === b.date ? (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0) : a.date < b.date ? -1 : 1; }
  /* súlyozott átlag: Σ(jegy × súly) / Σ súly – csak az évközi osztályzatokból (a szöveges értékelés nem számít bele) */
  /* n: osztályzat, nt: szöveges minősítés (a sablon szerinti számértékkel), k: mindkettő; a dist csak az osztályzatoké */
  function gStats(list) {
    var o = { n: 0, nt: 0, k: 0, sum: 0, w: 0, avg: null, dist: [0, 0, 0, 0, 0, 0] };
    list.forEach(function (g) {
      var v = gNum(g); if (v == null) return;
      var w = +g.weight || 100; o.k++; o.sum += v * w; o.w += w;
      if (isNum(g)) { o.n++; o.dist[g.value]++; } else o.nt++;
    });
    if (o.w) o.avg = o.sum / o.w;
    return o;
  }
  function r2(a) { return Math.round(a * 100) / 100; }
  /* d: sablon (look.dec: 1 vagy 2 tizedes) – alapból a saját sablonom */
  function fmtAvg(a, d) { var n = ((d && d.look) || tplMe().look).dec === 1 ? 1 : 2; return a == null ? '–' : (n === 1 ? Math.round(a * 10) / 10 : r2(a)).toFixed(n).replace('.', ','); }
  function fmtNum(x) { return String(x).replace('.', ','); }
  /* javasolt jegy: a 2 tizedesre kerekített átlag x,50-től felfelé kerekítve; határeset: x,45 és x,55 között */
  function suggest(a) {
    if (a == null) return null;
    var r = r2(a), f = r - Math.floor(r);
    return { g: Math.min(5, Math.max(1, Math.floor(r + 0.5 + 1e-9))), edge: r < 5 && r >= 1 && f >= 0.45 - 1e-9 && f <= 0.55 + 1e-9 };
  }
  /* trend: az utolsó 3 jegy átlaga a korábbiakéhoz képest (legalább 2 korábbi jegy kell) */
  function trend(list) {
    var v = list.filter(function (g) { return gNum(g) != null; }).sort(byDate);
    if (v.length < 5) return 0;
    var d = gStats(v.slice(-3)).avg - gStats(v.slice(0, -3)).avg;
    return d >= 0.5 ? 1 : d <= -0.5 ? -1 : 0;
  }
  function trendHtml(t) {
    return t > 0 ? ' <span class="nl-tr up" title="' + esc(S.t('javul (az utolsó 3 jegy jobb a korábbiaknál)')) + '">↗</span>' :
      t < 0 ? ' <span class="nl-tr down" title="' + esc(S.t('romlik (az utolsó 3 jegy gyengébb a korábbiaknál)')) + '">↘</span>' : '';
  }
  /* bukásveszély: átlag 2,00 alatt, vagy sok elégtelen (legalább 3, vagy a jegyek harmada) */
  function atRisk(st) { return st.n > 0 && (r2(st.avg) < 2 || st.dist[1] >= 3 || (st.n >= 4 && st.dist[1] * 3 >= st.n)); }
  function gClass(a) { return a == null ? '' : ' g' + suggest(a).g; }
  function gText(g, d) { return g.value ? g.value + ' (' + GNAME[g.value] + ')' : tgLong(g.text_grade, d || tplOf(g)); }
  /* a típus és a súly szövegesen is (színvakoknak, képernyőolvasónak): „Témazáró · 150% · 2026. 12. 26. · 5 (jeles)” */
  function gTitle(g, d) {
    var ev = g.kind === 'evkozi';
    d = d || tplOf(g);
    var y = g.text_grade ? tsOf(g.text_grade, d) : null;
    var nv = ev && !isPont(g.text_grade) ? gNum(g, d) : null;
    return [ev ? catName(g.category, d) : TERM[g.kind], ev && !isPont(g.text_grade) ? S.t('súly: {w}', { w: wLab(+g.weight || 100) }) : '', huDate(g.date), gText(g, d),
      nv != null && !g.value ? S.t('az átlagban: {v}', { v: fmtNum(nv) }) : '', y && y.d ? y.d : '', g.topic || ''].filter(Boolean).join(' · ');
  }
  /* d: a sablon (alapból a jegy tantárgyának tanáráé) – a beépítettől eltérő szín inline CSS-változóként */
  function gChip(g, btn, bad, d, extra) {
    d = d || tplOf(g);
    var txt = g.value ? String(g.value) : TEXTGM[g.text_grade] ? tgShort(g.text_grade, d) : '?', ev = g.kind === 'evkozi', st = [];
    var cc = ev && DEFW[g.category] && !isPont(g.text_grade) ? d.cats[g.category] : null;
    /* évközi jegy: egyforma négyzet a típus színével (szám és szöveges minősítés is); a szintet a rövid betű mondja meg */
    var tc = cc ? ' gc gsq gc-' + g.category : '';
    if (cc && cc.c !== TCOL[g.category]) st.push('--tc:' + cc.c, '--tf:' + fgOn(cc.c));
    if (cc && lum(cc.c) < 0.02) tc += ' gdk';
    var y = g.text_grade ? tsOf(g.text_grade, d) : null, yc = cc ? '' : (y && y.c) || (!isPont(g.text_grade) && TSDEF[g.text_grade]) || '';
    if (yc) { st.push('--gc:' + yc, '--gf:' + fgOn(yc)); tc += ' gtc'; }
    var cls = 'nl-g' + (g.value ? ' g' + g.value : isPont(g.text_grade) ? ' gt gp ' + g.text_grade : isM5(g.text_grade) ? ' gt gm' : ' gt') + tc + (ev && g.weight >= 200 ? ' gw2' : ev && g.weight < 100 ? ' gw0' : '') + (ev ? '' : ' gk') + (bad ? ' nl-gbad' : '') + (extra ? ' ' + extra : '');
    var inner = esc(txt) + (ev && !isPont(g.text_grade) && +g.weight !== 100 ? '<sup class="nl-gw">' + (WSHORT[g.weight] || g.weight + '%') + '</sup>' : '');
    var tip = esc(gTitle(g, d) + (bad ? ' · ' + bad : '')), sty = st.length ? ' style="' + st.join(';') + '"' : '';
    return btn ? '<button type="button" class="' + cls + '"' + sty + ' data-g="' + g.id + '" title="' + tip + '" aria-label="' + tip + '">' + inner + '</button>'
      : '<span class="' + cls + '"' + sty + ' title="' + tip + '">' + inner + '</span>';
  }
  /* 🔁 új jegy beírásakor (23. kör): a diák eddigi jegyei kis csempékként, és figyelmeztetés, ha ugyanazon a napon azonos
     típusú jegyet már kapott (pl. ma már írt témazárót) */
  function oldChips(list, max) {
    var l = (list || []).filter(function (g) { return g.kind === 'evkozi'; }).slice().sort(byDate), n = max || 14, more = l.length > n ? l.length - n : 0;
    if (!l.length) return '<span class="nl-gold nl-gold0">' + S.t('még nincs jegye') + '</span>';
    return '<span class="nl-gold" title="' + esc(S.t('Eddigi jegyei ({n})', { n: l.length })) + '">' + (more ? '<small class="muted">+' + more + '</small>' : '') + l.slice(-n).map(function (g) { return gChip(g, false); }).join('') + '</span>';
  }
  function dupOf(list, stuId, date, cat, ex) {
    return (list || []).filter(function (g) { return g.student_id === stuId && g.kind === 'evkozi' && g.date === date && g.category === cat && !isPont(g.text_grade) && (!ex || ex.indexOf(g.id) < 0); });
  }
  function dupTxt(dups, date, name) {
    var g = dups[0], when = date === today() ? S.t('ma') : S.t('{d} napon', { d: huDate(date) });
    var what = catLabel(g.category, tplOf(g)) + ': ' + dups.map(function (x) { return x.value ? String(x.value) : (TEXTGM[x.text_grade] || [0, 0, '?'])[2]; }).join(', ');
    var t = S.t('{w} már kapott ilyen jegyet ({g})', { w: when, g: what });
    return name ? name + ' – ' + t : t.charAt(0).toUpperCase() + t.slice(1);
  }
  /* rákérdez, ha valamelyik diák ugyanazon a napon már kapott azonos típusú jegyet: list = [[név, dups]] */
  function dupAsk(list, date) {
    if (!list.length) return Promise.resolve(true);
    var one = list.length === 1;
    return ask((one ? '⚠️ ' + dupTxt(list[0][1], date, list[0][0]) : S.t('⚠️ {n} diák ugyanezen a napon már kapott ilyen típusú jegyet:', { n: list.length }) + '\n' + list.slice(0, 8).map(function (x) { return '– ' + dupTxt(x[1], date, x[0]); }).join('\n') + (list.length > 8 ? '\n…' : '')) +
      '\n\n' + (one ? S.t('Biztosan újat adsz?') : S.t('Biztosan újat adsz nekik is?')), { title: S.t('🔁 Már van ilyen jegye'), ok: S.t('✔ Igen, újat adok'), cancel: S.t('Mégse') });
  }
  /* ================= 🔍 hiányzó dolgozatok (23. kör, a „nem kell” jelölés szerveren: supabase/naplo-19.sql) =================
   * Egy nap gyakran mindent felvisz a tanár, ezért NEM dátum szerint, hanem DARABSZÁM szerint: tantárgyanként és időszakonként,
   * típusonként megszámolja diákonként a jegyeket. A „várt” darabszám az osztályban a leggyakoribb darabszám (egyenlőségnél a
   * nagyobb) – ezt ki is írjuk. Közös jegynél (naplo_grade_columns – megnevezett dolgozat) név szerint is: „hiányzik: 2. témazáró”.
   * Csak az aktív, a tantárgy csoportjába tartozó diákok számítanak; a később érkezett diáktól a korábbi oszlopot nem várjuk.
   * „Nem kell (felmentett / hiányzott)”: megjegyződik (helyben, és ha a naplo-19.sql fut, a szerveren – minden tanárnak). */
  var MISS_CATS = ['temazaro', 'dolgozat', 'felelet', 'gyakorlati', 'projekt'];
  var skSrv = null;
  function skLocal(cid) { var a = S.store.get('naplo.nemkell', {}) || {}; return a[cid] || {}; }
  function skLocalSet(cid, sid, stu, key, on) {
    var a = S.store.get('naplo.nemkell', {}) || {}, m = a[cid] = a[cid] || {}, k = sid + '|' + stu + '|' + key;
    if (on) m[k] = 1; else delete m[k];
    S.store.set('naplo.nemkell', a);
  }
  /* { 'tantárgy|diák|kulcs': true } – a helyi és a szerveren tárolt jelölések */
  function skLoad(cid) {
    var loc = skLocal(cid), out = {};
    Object.keys(loc).forEach(function (k) { out[k] = true; });
    if (skSrv === false) return Promise.resolve(out);
    return q(sb.from('naplo_grade_skips').select('subject_id,student_id,skey').eq('class_id', cid).limit(5000)).then(function (r) {
      skSrv = true; (r || []).forEach(function (x) { out[x.subject_id + '|' + x.student_id + '|' + x.skey] = true; }); return out;
    }, function () { skSrv = false; return out; });
  }
  function skSet(cid, sid, stu, keys, on) {
    keys.forEach(function (k) { skLocalSet(cid, sid, stu, k, on); });
    if (skSrv === false) return Promise.resolve();
    var pr = on ? q(sb.from('naplo_grade_skips').upsert(keys.map(function (k) { return { class_id: cid, subject_id: sid, student_id: stu, skey: k }; }), { onConflict: 'subject_id,student_id,skey', ignoreDuplicates: true }))
      : q(sb.from('naplo_grade_skips').delete().eq('subject_id', sid).eq('student_id', stu).in('skey', keys));
    return pr.then(function () { skSrv = true; }, function () { skSrv = false; });
  }
  function colName(k, d) { return (k.topic || catName(k.category, d)) + ' (' + huDate(k.date).replace(/^\d{4}\.\s*/, '') + ')'; }
  /* o: { ctx, sid, f, gs (a tantárgy jegyei), cols, sk (nem kell jelölések), all (minden típus) } */
  function missCalc(o) {
    var c = o.ctx.cls, TD = tplSub(o.sid), sk = o.sk || {};
    var stu = o.ctx.students.filter(function (s) { return s.active && inGrp(o.ctx, o.sid, s.id); });
    var ev = (o.gs || []).filter(function (g) { return g.kind === 'evkozi' && g.subject_id === o.sid && inPeriod(g, o.f, c) && !isPont(g.text_grade); });
    var cats = (o.all ? GCAT_ORDER : MISS_CATS).filter(function (k) { return ev.some(function (g) { return g.category === k; }); });
    var res = { cats: [], who: {}, skipped: [] };
    cats.forEach(function (k) {
      var cnt = {}, fr = {};
      stu.forEach(function (s) { cnt[s.id] = ev.filter(function (g) { return g.student_id === s.id && g.category === k; }).length; fr[cnt[s.id]] = (fr[cnt[s.id]] || 0) + 1; });
      var exp = 0, best = -1, tie = false; Object.keys(fr).forEach(function (n) { n = +n; if (fr[n] > best) { best = fr[n]; exp = n; tie = false; } else if (fr[n] === best) { tie = true; if (n > exp) exp = n; } });
      var mx = Math.max.apply(null, [0].concat(stu.map(function (s) { return cnt[s.id]; })));
      var cl = (o.cols || []).filter(function (x) { return x.category === k && x.subject_id === o.sid && inPeriod(x, o.f, c) && ev.some(function (g) { return g.column_id === x.id; }); }).sort(byDate);
      var items = [];
      stu.forEach(function (s) {
        var arr = String(s.created_at || '').slice(0, 10);
        var named = cl.filter(function (x) { return (!arr || arr <= x.date) && !ev.some(function (g) { return g.column_id === x.id && g.student_id === s.id; }); });
        var miss = Math.max(0, exp - cnt[s.id]);
        var keys = named.map(function (x) { return 'c:' + x.id; }), cntKey = 'n:' + o.f + ':' + k + ':' + exp;
        if (miss && !named.length) keys.push(cntKey);
        if (!keys.length) return;
        var open = keys.filter(function (x) { return !sk[o.sid + '|' + s.id + '|' + x]; });
        var it = { s: s, k: k, cnt: cnt[s.id], exp: exp, miss: Math.max(miss, named.length), named: named, keys: keys, skip: !open.length };
        if (it.skip) res.skipped.push(it); else { items.push(it); res.who[s.id] = 1; }
      });
      res.cats.push({ k: k, exp: exp, fr: best, tie: tie, n: stu.length, mx: mx, cols: cl, items: items, d: TD });
    });
    res.n = Object.keys(res.who).length;
    return res;
  }
  /* o.link: a „➕ Jegy pótlása” a Jegyek fülre visz (Kimutatások, félévi oldal); különben a helyben nyíló szerkesztő */
  function missHtml(res, o) {
    var base = '#/naplo/o/' + o.ctx.cls.id, ro = !o.ctx.canWrite(o.sid), sub = o.ctx.sub[o.sid] || {};
    var cats = res.cats.filter(function (x) { return x.items.length; });
    function lc(t) { return String(t || '').toLowerCase(); }
    return '<div class="nl-miss">' + (o.head === false ? '' : '<h3>' + S.t('🔍 Hiányzó dolgozatok – {s}, {p}', { s: esc(sub.name || ''), p: periodName(o.f) }) + '</h3>') +
      (o.head === false ? '' : '<p class="muted nl-hint">' + S.t('Típusonként megszámoltam, ki hány jegyet kapott (nem dátum szerint, mert sokszor egy nap kerül be minden). A „várt” darabszám az osztályban a leggyakoribb darabszám. Közös jegynél (megnevezett dolgozatnál) azt is látod, melyik hiányzik. Csak a tantárgy csoportjába tartozó, még ide járó diákok számítanak.') + '</p>') +
      (o.toggle ? '<label class="nl-chk nl-inl"><input type="checkbox" class="nl-missall"' + (o.all ? ' checked' : '') + '> ' + S.t('minden típus (órai munka, házi feladat, egyéb is)') + '</label>' : '') +
      (cats.length ? cats.map(function (x) {
        var c0 = x.d.cats[x.k];
        return '<section class="nl-missc"><h4>' + shpMini(x.k, x.d) + ' ' + esc(c0.l) + ' <small class="muted">' + (x.tie ? S.t('– várt: {e} db (nincs egyértelműen leggyakoribb darabszám, ezért a nagyobbat vettem; a legtöbb: {m})', { e: x.exp, m: x.mx }) : S.t('– várt: {e} db (a leggyakoribb darabszám: {f} / {n} diáknak van ennyi; a legtöbb: {m})', { e: x.exp, n: x.n, f: x.fr, m: x.mx })) + '</small></h4><ul class="nl-missl">' +
          x.items.map(function (it) {
            var potol = it.named.length ? base + '/jegy/' + it.named[0].id : base + '/jegyek?t=' + o.sid + '&f=' + o.f + '&potol=' + it.s.id + '.' + it.k;
            return '<li data-s="' + it.s.id + '"><div class="nl-missw"><b>' + esc(it.s.full_name) + '</b>: ' + esc(S.t('{n} {k} (a többieknek {e}) – hiányzik {m}', { n: it.cnt, k: lc(c0.l), e: x.exp, m: it.miss })) +
              (it.named.length ? '<br><small>' + esc(S.t('hiányzik: {l}', { l: it.named.map(function (k) { return colName(k, x.d); }).join(', ') })) + '</small>' : '') + '</div>' +
              (ro ? '' : '<span class="nl-missb2">' + (it.named.length || o.link ? '<a class="btn sm primary" href="' + potol + '">' + S.t('➕ Jegy pótlása') + '</a>'
                : '<button type="button" class="btn sm primary" data-mp="' + it.s.id + '" data-mk="' + it.k + '">' + S.t('➕ Jegy pótlása') + '</button>') +
                '<button type="button" class="btn sm" data-mn="' + it.s.id + '" data-mkeys="' + esc(it.keys.join(',')) + '">' + S.t('Nem kell (felmentett / hiányzott)') + '</button></span>') + '</li>';
          }).join('') + '</ul></section>';
      }).join('') : '<p class="nl-msg ok">' + S.t('✔ Nincs eltérés: mindenkinek ugyanannyi dolgozata van.') + '</p>') +
      (res.skipped.length ? '<details class="nl-misssk"><summary>' + S.t('✔ „Nem kell” jelölve: {n}', { n: res.skipped.length }) + '</summary><ul class="nl-missl">' + res.skipped.map(function (it) {
        return '<li><div class="nl-missw"><b>' + esc(it.s.full_name) + '</b> – ' + esc(catName(it.k, tplSub(o.sid))) + (it.named.length ? ': ' + esc(it.named.map(function (k) { return colName(k, tplSub(o.sid)); }).join(', ')) : '') + '</div>' +
          (ro ? '' : '<button type="button" class="btn sm" data-mu="' + it.s.id + '" data-mkeys="' + esc(it.keys.join(',')) + '">' + S.t('↺ Mégis kell') + '</button>') + '</li>';
      }).join('') + '</ul></details>' : '') + (skSrv === false ? '<p class="muted nl-hint">' + S.t('A „nem kell” jelölés most csak ezen a gépen marad meg (a szerveren még nincs beállítva: supabase/naplo-19.sql).') + '</p>' : '') + '</div>';
  }
  /* a doboz kezelése: „nem kell” / „mégis kell” (rákérdezéssel), minden típus kapcsoló; onPotol(diák, típus) a helyi pótláshoz */
  function missBind(box, o, redraw) {
    if (box.__mb) return; box.__mb = 1;
    box.addEventListener('change', function (ev) { if (ev.target.classList && ev.target.classList.contains('nl-missall')) { S.store.set('naplo.missall', ev.target.checked); redraw(); } });
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-mn],[data-mu],[data-mp]'); if (!b) return;
      if (b.hasAttribute('data-mp')) { if (o.onPotol) o.onPotol(b.getAttribute('data-mp'), b.getAttribute('data-mk')); return; }
      var on = b.hasAttribute('data-mn'), stu = b.getAttribute(on ? 'data-mn' : 'data-mu'), keys = b.getAttribute('data-mkeys').split(',').filter(Boolean), st = o.ctx.stu[stu] || {};
      (on ? ask(S.t('Megjelölöd, hogy {n} ezt nem kell pótolja (felmentett / hiányzott)? A kimutatásban ezután nem jelzem hiányként (később visszavonhatod: „↺ Mégis kell”).', { n: st.full_name || '' }), { ok: S.t('✔ Igen, nem kell') }) : Promise.resolve(true)).then(function (yes) {
        if (!yes) return;
        b.disabled = true;
        skSet(o.ctx.cls.id, o.sid, stu, keys, on).then(redraw);
      });
    });
  }
  function distHtml(dist, n) {
    var mx = Math.max(1, dist[1], dist[2], dist[3], dist[4], dist[5]);
    return '<div class="nl-dist" role="img" aria-label="' + esc(S.t('Jegyeloszlás: {a} db 1-es, {b} db 2-es, {c} db 3-as, {d} db 4-es, {e} db 5-ös', { a: dist[1], b: dist[2], c: dist[3], d: dist[4], e: dist[5] })) + '">' +
      [1, 2, 3, 4, 5].map(function (v) {
        return '<div class="nl-db"><span class="nl-dbn">' + dist[v] + '</span><span class="nl-dbt"><span class="nl-dbb g' + v + '" style="height:' + Math.round(dist[v] / mx * 100) + '%"></span></span><span class="nl-dbl">' + v + '</span></div>';
      }).join('') + '</div>' + (n ? '' : '<p class="muted">' + S.t('Még nincs osztályzat ebben az időszakban.') + '</p>');
  }
  function periodSel(id, f) {
    return '<label class="nl-f nl-sm"><span>' + S.t('Időszak') + '</span><select id="' + id + '">' + PERIODS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === f ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>';
  }
  function gradeSubject(ctx, params) {
    var s = UUID.test(params.t || '') && ctx.sub[params.t] ? params.t : '';
    if (!s) { var l = S.store.get('naplo.gsub', {}) || {}; if (l.c === ctx.cls.id && ctx.sub[l.s]) s = l.s; }
    /* alapból az első valódi (írható) tantárgy – egy „Általános” nevű csak akkor, ha nincs más */
    return s || firstRealSub(ctx) || (ctx.subjects[0] || {}).id || '';
  }
  function gradeRows(list) { /* diákonként: évközi jegyek, félévi, év végi */
    var by = {};
    list.forEach(function (g) {
      var o = by[g.student_id] = by[g.student_id] || { ev: [], felevi: null, evvegi: null };
      if (g.kind === 'evkozi') o.ev.push(g); else o[g.kind] = g;
    });
    return by;
  }
  /* a választható értékek sorrendben (a gyorsbillentyű az 1-től számozott sorszám): szöveges [+ pontok] vagy 1–5 */
  /* sc: a tantárgy szöveges skálája (scaleOf) – alapból a négyszintű */
  function gOpts(text, pts, sc) { return text ? (sc || TEXTG).concat(pts ? PONTG : []).map(function (t) { return t[0]; }) : ['1', '2', '3', '4', '5']; }
  /* 🎨 a szöveges minősítés / pont színe a sablon szerint (ennek híján a B változat alapszíne) */
  function gtColor(k, d) { var y = k ? tsOf(k, d || tplBase()) : null; return (y && y.c) || (!isPont(k) && TSDEF[k]) || ''; }
  function gtSty(k, d) { var c = gtColor(k, d); return c ? ' style="--gc:' + c + ';--gf:' + fgOn(c) + '"' : ''; }
  function gradeBtns(cur, text, pts, sc, d) {
    var opts = text ? (sc || TEXTG).concat(pts ? PONTG : []).map(function (t, i) { return [t[0], tgShort(t[0], d), tgLong(t[0], d), i + 1]; }) : [1, 2, 3, 4, 5].map(function (v) { return [String(v), String(v), GNAME[v], v]; });
    return '<button type="button" class="nl-gb g0' + (cur == null || cur === '' ? ' on' : '') + '" data-v="" aria-pressed="' + (cur == null || cur === '') + '" title="' + esc(S.t('nincs jegy')) + '">–</button>' +
      opts.map(function (o) {
        var on = String(cur) === o[0];
        var sty = text ? gtSty(o[0], d) : '';
        return '<button type="button" class="nl-gb ' + (text ? (isPont(o[0]) ? 'gt gp' : isM5(o[0]) ? 'gt gm' : 'gt') + (sty ? ' gtc' : '') : 'g' + o[0]) + (on ? ' on' : '') + '" data-v="' + o[0] + '" aria-pressed="' + on + '"' + sty + ' title="' + esc(o[2]) + '">' + esc(o[1]) + '<small>' + esc(TEXTGM[o[0]] ? TEXTGM[o[0]][1] : o[2]) + '</small></button>';
      }).join('');
  }

  /* ================= ⭐ saját pontok és a „számolt dolgok” (16. kör, supabase/naplo-16.sql) =================
   * A tanár a sablonjában legfeljebb 12 saját pontot ad meg (pl. 🐌 csiga): név, ikon, szín, „mit jelent nálam”, jelleg
   * (+ / − / semleges), látják-e a szülők és a diákok, és hogy az élő óra gyors menüjében ott legyen-e. Kiosztás: élő óra,
   * a Jegyek fül diáksora (±1) és a diák adatlapja. Tárolás: naplo_points – egy sor = egy pont (a −1 a tanár legutóbbi
   * ilyen pontját törli), a sablon stabil azonosítójával (p_…); ha a pontot a sablonból törlik, a bejegyzések megmaradnak
   * „(törölt pont)” felirattal. A „számolt dolgok” családjába tartozik a 🔴 piros / ⚫ fekete pont (jegyként tárolva) és a
   * 🎒 felszerelés- / 📓 házihiány (feljegyzésként) is – ezeket ugyanúgy darabra számoljuk. Az átlagba egyik sem számít.
   * A naplo-16.sql nélkül a saját pontok ezen a gépen (S.store) tárolódnak, és csak a tanárnál látszanak. */
  var PT_MAX = 12, PTSEL = 'id,class_id,student_id,subject_id,lesson_id,point_key,date,private,created_by,created_at', ptSrv = null;
  var PT_ICO = ['🐌', '⭐', '🌟', '🏅', '🍀', '🌈', '🦋', '🐝', '🐢', '🚀', '💎', '❤️', '👍', '😊', '🎈', '🧠', '📚', '✋', '🤫', '⏰', '⚡', '🔥', '❗', '👎', '😴', '🙈'];
  var PT_SIGN = [['+', S.t('➕ jó dolog (pl. dicséret)')], ['-', S.t('➖ rossz dolog (pl. figyelmeztetés)')], ['0', S.t('⚪ semleges (csak számolom)')]];
  var NO16 = S.t('ℹ️ A saját pontok szerveres tárolása még nincs bekapcsolva (supabase/naplo-16.sql) – addig ezen a gépen tárolódnak, és csak nálad látszanak.');
  function ptMissing(e) { var m = (e && (e.message || '')) + ' ' + (e && e.code || ''); return /naplo_points|42P01|PGRST205|schema cache/.test(m); }
  function ptLocal() { var l = S.store.get('naplo.pontok', []); return Array.isArray(l) ? l.filter(function (x) { return x && x.id && x.point_key; }) : []; }
  function ptLocalSet(l) { S.store.set('naplo.pontok', l.slice(-5000)); }
  function ptUse() { return !!(sb && me && ptSrv !== false); }
  function ptNewId() { return 'p_' + Date.now().toString(36).slice(-5) + Math.floor(Math.random() * 1e6).toString(36); }
  /* f: { class_id, student_id, subject_id, lesson_id, from, to } – a helyi tárolásban csak a saját (tanári) bejegyzések */
  function ptMatch(r, f) {
    return (!f.class_id || r.class_id === f.class_id) && (!f.student_id || r.student_id === f.student_id) && (!f.subject_id || r.subject_id === f.subject_id) &&
      (!f.lesson_id || r.lesson_id === f.lesson_id) && (!f.from || r.date >= f.from) && (!f.to || r.date <= f.to);
  }
  function ptLoad(f) {
    function local() { return ptLocal().filter(function (r) { return ptMatch(r, f) && !!me && r.created_by === me.id; }); }
    if (!ptUse()) return Promise.resolve(local());
    return fetchAll(function () {
      var b = sb.from('naplo_points').select(PTSEL);
      ['class_id', 'student_id', 'subject_id', 'lesson_id'].forEach(function (k) { if (f[k]) b = b.eq(k, f[k]); });
      if (f.from) b = b.gte('date', f.from); if (f.to) b = b.lte('date', f.to);
      return b;
    }).then(function (r) { ptSrv = true; return r || []; }, function (e) { if (ptMissing(e)) { ptSrv = false; return local(); } return []; });
  }
  /* v: { class_id, student_id, subject_id, lesson_id, point_key, date, private } */
  function ptAdd(v) {
    function local() {
      var r = Object.assign({ id: 'h' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), created_by: me ? me.id : null, created_at: new Date().toISOString(), date: today() }, v);
      var l = ptLocal(); l.push(r); ptLocalSet(l);
      try { jRec([{ t: 'naplo_points', o: 'i', a: r, loc: 1 }], jCur()); } catch (e) { /* */ }
      return r;
    }
    if (!ptUse()) return Promise.resolve(local());
    return q(sb.from('naplo_points').insert(v).select(PTSEL)).then(function (r) { ptSrv = true; var x = r && r[0]; if (!x) throw { code: '42501' }; return x; },
      function (e) { if (ptMissing(e)) { ptSrv = false; return local(); } throw e; });
  }
  function ptDel(row) {
    if (!row || !row.id) return Promise.resolve();
    if (/^h/.test(row.id)) {
      var gone = ptLocal().filter(function (x) { return x.id === row.id; })[0];
      ptLocalSet(ptLocal().filter(function (x) { return x.id !== row.id; }));
      if (gone) try { jRec([{ t: 'naplo_points', o: 'd', b: gone, loc: 1 }], jCur()); } catch (e) { /* */ }
      return Promise.resolve();
    }
    return q(sb.from('naplo_points').delete().eq('id', row.id).select('id')).then(function (x) { if (!x || !x.length) throw { code: '42501' }; });
  }
  /* ha a tanár a sablonban átállítja, látják-e a szülők: a már kiosztott pontjai is igazodnak (a szerver ez alapján szűr) */
  function ptPrivSync(old, d) {
    var was = {}; ((old && old.pts) || []).forEach(function (p) { was[p.id] = p.v; });
    var ch = d.pts.filter(function (p) { return was[p.id] !== undefined && was[p.id] !== p.v; });
    if (!ch.length || !ptUse()) return Promise.resolve();
    return ch.reduce(function (pr, p) { return pr.then(function () { return soft(q(sb.from('naplo_points').update({ private: !p.v }).eq('created_by', me.id).eq('point_key', p.id).select('id'))); }); }, Promise.resolve());
  }
  function ptErr(e) { return /tul_sok_pont/.test((e && (e.message || e.code)) || '') ? S.t('Túl sok pont rövid idő alatt – várj egy percet.') : errText(e); }
  /* a pont meghatározása: a kiosztó tanár sablonjából (ennek híján a tantárgy tanáráéból, a sajátomból) */
  function ptDefIn(d, k) { var l = (d && d.pts) || []; for (var i = 0; i < l.length; i++) if (l[i].id === k) return l[i]; return null; }
  function ptDefOf(r) {
    var ds = [r.class_id && r.created_by ? CTT[r.class_id + ':' + r.created_by] : null, r.subject_id ? SUBTPL[r.subject_id] : null, me && r.created_by === me.id ? tplMe(r.class_id) : null, me && r.created_by === me.id ? TPLME : null];
    for (var i = 0; i < ds.length; i++) { var p = ptDefIn(ds[i], r.point_key); if (p) return p; }
    return { id: r.point_key, l: S.t('(törölt pont)'), i: '⭐', c: '', d: '', s: '0', v: true, lv: false, gone: true };
  }
  /* ---------- számolás: { gs: jegyek, nts: feljegyzések, pts: saját pontok, d: sablon (a feliratokhoz), kid } ---------- */
  function famCount(o) {
    var d = o.d || tplBase(), out = [], by = {};
    var pc = pontCnt(o.gs || []), nc = { felszereles: 0, hazi: 0 };
    (o.nts || []).forEach(function (n) { if (nc[n.kind] != null) nc[n.kind]++; });
    out.push({ k: 'piros_pont', i: '🔴', l: S.t('Piros pont'), n: pc.p, s: '+', c: d.pont.piros_pont.c, d: d.pont.piros_pont.d, b: 1 });
    out.push({ k: 'fekete_pont', i: '⚫', l: S.t('Fekete pont'), n: pc.f, s: '-', c: d.pont.fekete_pont.c, d: d.pont.fekete_pont.d, b: 1 });
    ['felszereles', 'hazi'].forEach(function (k) { var x = noteOf(k, d); out.push({ k: k, i: x.i, l: x.l, n: nc[k], s: '-', c: x.c, d: '', b: 1 }); });
    (o.pts || []).forEach(function (r) {
      var p = ptDefOf(r);
      if (o.kid && p.v === false) return;
      var x = by[r.point_key];
      if (!x) { x = by[r.point_key] = { k: r.point_key, i: p.i, l: p.l, n: 0, s: p.s, c: p.c, d: p.d, gone: !!p.gone, own: 1 }; out.push(x); }
      x.n++;
    });
    /* a saját pontok a sablonbeli sorrendben, a törölt pontok a végén */
    var ord = {}; ((d && d.pts) || []).forEach(function (p, i) { ord[p.id] = i; });
    var b = out.filter(function (x) { return x.b; }), c = out.filter(function (x) { return !x.b; }).sort(function (a, z) { return (ord[a.k] != null ? ord[a.k] : 99) - (ord[z.k] != null ? ord[z.k] : 99) || (a.gone ? 1 : 0) - (z.gone ? 1 : 0); });
    return b.concat(c);
  }
  function famTip(x) { return x.l + ': ' + x.n + (x.d ? ' – ' + x.d : ''); }
  /* kompakt: ikon + szám (a nullák nélkül); hide: { kulcs: true } – a tanár elrejtett oszlopai */
  function famChips(items, hide, empty) {
    var l = items.filter(function (x) { return x.n && !(hide && hide[x.k]); });
    if (!l.length) return empty || '';
    return '<span class="nl-fam">' + l.map(function (x) {
      return '<span class="nl-famc' + (x.s === '+' ? ' pos' : x.s === '-' ? ' neg' : '') + (x.gone ? ' gone' : '') + '" data-fk="' + esc(x.k) + '"' + (x.c ? ' style="--fc:' + x.c + '"' : '') + ' title="' + esc(famTip(x)) + '" aria-label="' + esc(famTip(x)) + '">' + esc(x.i) + '<b>' + x.n + '</b></span>';
    }).join('') + '</span>';
  }
  /* bővebben (diák adatlap, szülő): ikon, név, darab, és a tanár leírása („mit jelent nálam”) */
  function famList(items, all) {
    var l = items.filter(function (x) { return x.n || (all && x.own && !x.gone); });
    if (!l.length) return '';
    return '<ul class="nl-famlist">' + l.map(function (x) {
      return '<li class="' + (x.s === '+' ? 'pos' : x.s === '-' ? 'neg' : '') + '"><span class="nl-famc' + (x.s === '+' ? ' pos' : x.s === '-' ? ' neg' : '') + (x.gone ? ' gone' : '') + '"' + (x.c ? ' style="--fc:' + x.c + '"' : '') + '>' + esc(x.i) + '<b>' + x.n + '</b></span> <b>' + esc(x.l) + '</b>' + (x.d ? ' <small class="muted">– ' + esc(x.d) + '</small>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  /* 👁 melyik számolt dolog látszódjon a diákok mellett (a tanár böngészője megjegyzi) */
  function famHide() { var h = S.store.get('naplo.famrejt', {}); return h && typeof h === 'object' ? h : {}; }
  function famToggles(items, id) {
    var l = items.filter(function (x, i, a) { return a.map(function (y) { return y.k; }).indexOf(x.k) === i; }), h = famHide();
    if (!l.length) return '';
    return '<details class="nl-famtg" id="' + id + '"><summary>' + S.t('👁 Mit mutasson a diákok mellett?') + '</summary><p class="nl-famtgl">' + l.map(function (x) {
      return '<label class="nl-chk nl-inl"><input type="checkbox" data-famk="' + esc(x.k) + '"' + (h[x.k] ? '' : ' checked') + '> ' + esc(x.i + ' ' + x.l) + '</label>';
    }).join(' ') + '</p></details>';
  }
  function famBindToggles(root, redraw) {
    root.addEventListener('change', function (ev) {
      var t = ev.target; if (!t || !t.hasAttribute || !t.hasAttribute('data-famk')) return;
      var h = famHide(); if (t.checked) delete h[t.getAttribute('data-famk')]; else h[t.getAttribute('data-famk')] = true; S.store.set('naplo.famrejt', h);
      redraw();
    });
  }
  /* a diákonkénti csoportosítás: { diák: { gs, nts, pts } } */
  function famBy(gs, nts, pts) {
    var by = {};
    function o(id) { return by[id] = by[id] || { gs: [], nts: [], pts: [] }; }
    (gs || []).forEach(function (g) { if (isPont(g.text_grade)) o(g.student_id).gs.push(g); });
    (nts || []).forEach(function (n) { o(n.student_id).nts.push(n); });
    (pts || []).forEach(function (p) { o(p.student_id).pts.push(p); });
    return by;
  }
  /* CSV / export: a számolt dolgok oszlopai (a beépítettek mindig, a saját pontok, ha valakinek van) */
  function famKeys(lists) {
    var out = [], seen = {};
    lists.forEach(function (l) { (l || []).forEach(function (x) { if (!seen[x.k] && (x.b || x.n)) { seen[x.k] = 1; out.push(x); } }); });
    return out;
  }
  function famVals(keys, items) { var m = {}; (items || []).forEach(function (x) { m[x.k] = x.n; }); return keys.map(function (x) { return m[x.k] || 0; }); }
  /* ±1 szerkesztő a saját pontokhoz (diák + tantárgy): list – a diák pontjai (ebben a tantárgyban); onChange(új lista) */
  function ptEditor(box, o) {
    /* o: { cid, sid (tantárgy), stu, d (a sablonom), list, date, onChange } */
    var defs = o.d.pts || [];
    function cnt(k) { return o.list.filter(function (r) { return r.point_key === k; }).length; }
    function paint() {
      box.innerHTML = defs.length ? '<ul class="nl-pted">' + defs.map(function (p) {
        var n = cnt(p.id);
        return '<li><span class="nl-famc' + (p.s === '+' ? ' pos' : p.s === '-' ? ' neg' : '') + '"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + '>' + esc(p.i) + '<b>' + n + '</b></span> <span class="nl-ptn"><b>' + esc(p.l) + '</b>' + (p.d ? '<small class="muted">' + esc(p.d) + '</small>' : '') + '</span>' +
          '<span class="nl-ptb"><button type="button" class="btn nl-ptm" data-pk="' + esc(p.id) + '" data-d="-1"' + (n ? '' : ' disabled') + ' aria-label="' + esc(S.t('{p}: egy elvétele – {n}', { p: p.l, n: o.stu.full_name })) + '">−1</button>' +
          '<button type="button" class="btn primary nl-ptp" data-pk="' + esc(p.id) + '" data-d="1" aria-label="' + esc(S.t('{p}: még egy – {n}', { p: p.l, n: o.stu.full_name })) + '">+1</button></span></li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs saját pontod. A 🎨 Sablonjaim → „⭐ Saját pontjaim” részben adhatsz hozzá (pl. 🐌 csiga), és megírhatod, mit jelent nálad.') + ' <a href="#/naplo/sablonok">' + S.t('🎨 Sablonjaim') + '</a></p>';
      box.insertAdjacentHTML('beforeend', '<p class="nl-msg" role="status" aria-live="polite"></p>' + (ptSrv === false ? '<p class="muted nl-hint">' + esc(NO16) + '</p>' : ''));
    }
    function say(t, bad) { var m = box.querySelector('.nl-msg'); if (m) { m.textContent = t; m.className = 'nl-msg ' + (bad ? 'bad' : 'ok'); } }
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-pk]'); if (!b || b.disabled) return;
      var k = b.getAttribute('data-pk'), p = ptDefIn(o.d, k), up = b.getAttribute('data-d') === '1';
      /* −1: rákérdez (egy kattintás: Igen) */
      (up ? Promise.resolve(true) : ask(S.t('Biztosan elveszel egy pontot?\n– {p} – {s}', { p: p.i + ' ' + p.l, s: o.stu.full_name }), { title: S.t('➖ Pont elvétele'), ok: S.t('➖ Igen, elveszem') })).then(function (yes) { if (yes) go(); });
      function go() {
      [].forEach.call(box.querySelectorAll('[data-pk]'), function (x) { x.disabled = true; });
      var pr;
      if (up) pr = ptAdd({ class_id: o.cid, student_id: o.stu.id, subject_id: o.sid || null, point_key: k, date: o.date || today(), private: !p.v }).then(function (r) { o.list = o.list.concat([r]); });
      else {
        var mine = o.list.filter(function (r) { return r.point_key === k && (!me || r.created_by === me.id); }).sort(function (a, z) { return a.created_at < z.created_at ? 1 : -1; })[0];
        pr = mine ? ptDel(mine).then(function () {
          o.list = o.list.filter(function (r) { return r !== mine; });
          undoBar(S.t('🗑 Pont elvéve: {p} – {s}.', { p: p.i + ' ' + p.l, s: o.stu.full_name }), function () {
            return ptAdd({ class_id: o.cid, student_id: o.stu.id, subject_id: mine.subject_id || null, lesson_id: mine.lesson_id || null, point_key: k, date: mine.date || today(), private: !!mine.private });
          }, function (r) { if (r) { o.list = o.list.concat([r]); if (box.isConnected) paint(); if (o.onChange) o.onChange(o.list); } });
        }) : Promise.reject({ message: S.t('Csak a saját magad által adott pontot veheted el.') });
      }
      pr.then(function () { paint(); say(S.t('✔ {p}: {n} – {s}', { p: p.i + ' ' + p.l, n: cnt(k), s: o.stu.full_name })); if (o.onChange) o.onChange(o.list); },
        function (e) { paint(); say(e && e.message && !e.code ? e.message : ptErr(e), true); });
      }
    });
    paint();
  }

  /* ---------- 🔢 Jegyek (tanári rács egy tantárgyra) ---------- */
  function tabGrades(main, ctx, params) {
    var c = ctx.cls, sid = gradeSubject(ctx, params), f = validPeriod(params.f), t0 = tok, base = '#/naplo/o/' + c.id;
    if (!sid) {
      /* még nincs tantárgy: itt helyben felvehető (enélkül nem lehetne jegyet adni) */
      main.innerHTML = classHead(ctx, 'jegyek') + (c.archived ? '<p class="muted card pad">' + S.t('Ebben az osztályban nincs tantárgy.') + '</p>' :
        '<form class="card pad" id="nl-gqs"><h2>' + S.t('🔢 Jegyadás – első lépés: tantárgy') + '</h2><p class="muted">' + S.t('Add meg, mit tanítasz ennek az osztálynak – a jegyek ehhez kerülnek a naplóba.') + '</p>' +
        '<label class="nl-f"><span>' + S.t('📚 Mit tanítasz ebben az osztályban?') + '</span><input id="nl-gqn" maxlength="60" placeholder="' + esc(S.t('pl. Angol')) + '" value="' + esc(newSubDef(null)) + '"></label><p><button class="btn primary nl-big" type="submit">' + S.t('➕ Tantárgy felvétele és jegyadás') + '</button></p>' + msgBox('nl-gqm') + '</form>');
      var qf = main.querySelector('#nl-gqs');
      if (qf) qf.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var n0 = clean(main.querySelector('#nl-gqn').value, 60);
        if (!n0) { setMsg(main, 'nl-gqm', S.t('Add meg a tantárgy nevét.')); return; }
        altNameFix(n0).then(function (n) {
          if (!n) return;
          q(sb.from('naplo_subjects').insert({ class_id: c.id, name: n, teacher_id: me.id }).select('id')).then(function (x) { return subScaleDef(x, c.name); }).then(function () { flash = S.t('✔ {n} felvéve – most már adhatsz jegyet.', { n: n }); route(main, ['o', c.id, 'jegyek'], {}); }, function (e) { setMsg(main, 'nl-gqm', errText(e, 'tantargy')); });
        });
      });
      return;
    }
    S.store.set('naplo.gsub', { c: c.id, s: sid });
    var ro = !ctx.canWrite(sid), subName = ctx.sub[sid].name;
    main.innerHTML = classHead(ctx, 'jegyek') +
      '<div class="nl-bar"><label class="nl-f nl-sm"' + subHid(ctx) + '><span>' + S.t('Tantárgy') + '</span><select id="nl-gsub">' + ctx.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(subLabel(s)) + (ctx.canWrite(s.id) ? '' : ' 👁') + '</option>'; }).join('') + '</select></label>' +
      periodSel('nl-gper', f) + '<button type="button" class="btn" id="nl-gcsv" disabled>' + S.t('⬇ CSV') + '</button></div>' +
      (ro ? '<p class="nl-msg">' + S.t('👁 Ezt a tantárgyat csak a tanára és az osztályfőnök írhatja – te csak olvasod.') + '</p>' :
        '<div class="nl-bar nl-gact"><button type="button" class="btn primary nl-big" id="nl-gquick" aria-expanded="false">' + S.t('📝 Több diák egyszerre') + '</button>' +
        '<button type="button" class="btn primary nl-big" id="nl-gdict" aria-expanded="false">' + S.t('🎤 Jegyek felmondása') + (((S.store.get('naplo.jfd', {}) || {})[c.id + '|' + sid] || {}).txt ? ' ♻️' : '') + '</button>' +
        '<a class="btn" href="' + base + '/jegy/uj?t=' + sid + '">' + S.t('➕ Közös jegy (oszlop) az egész osztálynak') + '</a>' +
        '<a class="btn" href="' + base + '/jegy/felevi?t=' + sid + '">' + S.t('🎓 Félévi jegyek') + '</a><a class="btn" href="' + base + '/jegy/evvegi?t=' + sid + '">' + S.t('🏁 Év végi jegyek') + '</a>' + denseTg('nl-gdense') + '</div>' +
        '<p class="muted nl-hint">' + S.t('Egy diáknak külön jegyet (pl. feleletet) a neve melletti ＋ gombbal adhatsz; egy jegyre kattintva módosíthatod vagy törölheted. Több diáknak egyszerre: 📝 (gépelve) vagy 🎤 (felmondva).') + '</p>') +
      (ro ? '<div class="nl-bar">' + denseTg('nl-gdense') + '</div>' : '') +
      ruleNote(c) + grpNote(ctx, sid) + gLegend([{ d: tplSub(sid), who: tplWho(ctx, sid), sc: scaleOf(sid) }], false, ctx.sub[sid] && ctx.sub[sid].teacher_id === me.id ? '#/naplo/o/' + c.id + '/beallitas?ugras=nl-tplcls' : '') + msgBox('nl-gtm') + histSlot(c.id) + '<div id="nl-m5box"></div><div id="nl-gtool"></div><div id="nl-gw">' + loading() + '</div>';
    flash = '';
    denseBind(main, 'nl-gdense');
    m5Offer(main, ctx, main.querySelector('#nl-m5box'), 'jegyek', function (k) { if (k === 'conv' && lastRoute && t0 === tok) route(main, lastRoute.seg, lastRoute.params); });
    function go() {
      var to = base + '/jegyek?t=' + main.querySelector('#nl-gsub').value + '&f=' + main.querySelector('#nl-gper').value;
      if (!guard || !guard()) { location.hash = to; return; }
      main.querySelector('#nl-gsub').value = sid; main.querySelector('#nl-gper').value = f;
      leaveOk().then(function (ok) { if (ok && t0 === tok) location.hash = to; });
    }
    main.querySelector('#nl-gsub').addEventListener('change', go);
    main.querySelector('#nl-gper').addEventListener('change', go);
    var cols = [], gs = [], ed = null, nts = [], pts = [], sk = {}, missOpen = params.hiany === '1';
    /* 🎤 / 📝 a táblázat fölötti eszközök – a mentett jegyek azonnal a táblázatba kerülnek */
    var gapi = { ctx: ctx, sid: sid, qguard: null, gs: function () { return gs; }, f: f,
      add: function (gr, pr) { gs = gs.concat((gr || []).filter(function (g) { return g.subject_id === sid; })); pts = pts.concat(pr || []); draw(); },
      remove: function (ids, pr) { gs = gs.filter(function (g) { return ids.indexOf(g.id) < 0; }); pts = pts.filter(function (x) { return (pr || []).indexOf(x) < 0; }); if (main.querySelector('#nl-gw')) draw(); },
      closed: function () { [].forEach.call(main.querySelectorAll('#nl-gquick, #nl-gdict'), function (b) { b.setAttribute('aria-expanded', 'false'); }); gapi.qguard = null; } };
    function tool(kind) {
      var box = main.querySelector('#nl-gtool'), b = main.querySelector(kind === 'q' ? '#nl-gquick' : '#nl-gdict'), open = b.getAttribute('aria-expanded') === 'true';
      gate(!!(gapi.qguard && gapi.qguard()), S.t('A beírt jegyeket nem mentetted. Elveted?'), { ok: S.t('🗑 Igen, elvetem') }).then(function (ok) { if (ok && t0 === tok) tool2(kind, box, b, open); });
    }
    function tool2(kind, box, b, open) {
      gapi.closed();
      if (open) { box.innerHTML = ''; return; }
      b.setAttribute('aria-expanded', 'true');
      if (kind === 'q') gQuick(box, gapi); else gDict(box, gapi);
      if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
    }
    [['#nl-gquick', 'q'], ['#nl-gdict', 'd']].forEach(function (x) { var b = main.querySelector(x[0]); if (b) b.addEventListener('click', function () { tool(x[1]); }); });
    guard = function () { return !!(ed && ed.dirty && main.contains(ed.row)) || !!(gapi.qguard && gapi.qguard() && main.contains(main.querySelector('#nl-gtool'))); };
    Promise.all([
      q(sb.from('naplo_grade_columns').select('*').eq('class_id', c.id).eq('subject_id', sid).order('date', { ascending: true })),
      fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('subject_id', sid); }),
      /* ⭐ számolt dolgok: felszerelés- / házihiány (feljegyzés) és a saját pontok (naplo-16.sql) */
      soft(q(sb.from('naplo_notes').select('student_id,subject_id,date,kind').eq('class_id', c.id).eq('subject_id', sid).in('kind', ['felszereles', 'hazi']))),
      ptLoad({ class_id: c.id, subject_id: sid }),
      skLoad(c.id)
    ]).then(function (r) {
      if (t0 !== tok) return;
      cols = r[0] || []; gs = r[1] || []; nts = r[2] || []; pts = r[3] || []; sk = r[4] || {};
      draw();
      /* ➕ pótlás a kimutatásból (?potol=diák.típus): a diák szerkesztője a megfelelő típussal */
      var pp = String(params.potol || '').split('.');
      if (!ro && UUID.test(pp[0] || '') && DEFW[pp[1]]) potol(pp[0], pp[1]);
      else if (missOpen) { var mb = main.querySelector('#nl-missbox'); if (mb && mb.scrollIntoView) mb.scrollIntoView({ block: 'start' }); }
      var csv = main.querySelector('#nl-gcsv'); csv.disabled = false;
      csv.addEventListener('click', function () { csvDownload('jegyek-' + fileSafe(c.name) + '-' + fileSafe(subName) + '-' + f + '.csv', csvRows()); });
    }).catch(function (e) { var box = main.querySelector('#nl-gw'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function calc() {
      var by = gradeRows(gs.filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, f, c); }));
      var fb = famBy([], nts.filter(function (n) { return inPeriod(n, f, c); }), pts.filter(function (x) { return inPeriod(x, f, c); })), TD = tplSub(sid);
      var rows = stuRows(ctx, sid, function (id) { return !!by[id]; }).map(function (s) {
        var o = by[s.id] || { ev: [], felevi: null, evvegi: null }, st = gStats(o.ev), z = fb[s.id] || { nts: [], pts: [] };
        o.ev.sort(gSorter());
        var lv = showLv(st, c) ? avgLv(st, sid, TD) : null;
        return { s: s, o: o, st: st, lv: lv, sug: lv ? null : suggest(st.avg), tr: trend(o.ev), risk: atRisk(st), fam: famCount({ gs: o.ev, nts: z.nts, pts: z.pts, d: TD }) };
      });
      var all = gStats(gs.filter(function (g) { return inPeriod(g, f, c); })), avgs = rows.filter(function (x) { return x.st.avg != null; });
      var cavg = avgs.length ? avgs.reduce(function (a, x) { return a + x.st.avg; }, 0) / avgs.length : null;
      return { rows: rows, all: all, cavg: cavg, risk: rows.filter(function (x) { return x.risk; }).length };
    }
    function missRes() { return missCalc({ ctx: ctx, sid: sid, f: f, gs: gs, cols: cols, sk: sk, all: !!S.store.get('naplo.missall', false) }); }
    function missPaint() {
      var mb = main.querySelector('#nl-missbox'); if (!mb) return;
      var r = missRes(), o = { ctx: ctx, sid: sid, f: f, toggle: true, all: !!S.store.get('naplo.missall', false), onPotol: potol };
      mb.innerHTML = missHtml(r, o);
      var bar = main.querySelector('#nl-missbar'); if (bar) { bar.hidden = !r.n && !missOpen; bar.querySelector('span').textContent = r.n ? S.t('⚠️ {n} diáknál hiányzik dolgozat (darabszám szerint).', { n: r.n }) : S.t('✔ Nincs hiányzó dolgozat.'); bar.classList.toggle('ok', !r.n); }
      missBind(mb, o, function () { skLoad(c.id).then(function (x) { if (t0 !== tok) return; sk = x; missPaint(); }); });
    }
    function potol(stuId, k) {
      edOk().then(function (ok) {
        if (!ok || t0 !== tok) return;
        openEd2(stuId, null);
        var sel = ed && ed.row.querySelector('[data-f=category]');
        if (sel) { sel.value = k; sel.dispatchEvent(new Event('change', { bubbles: true })); }
        if (ed) setMsg(ed.row, 'nl-gem', S.t('➕ Pótlás: {k} – válaszd ki a jegyet, majd 💾 Mentés.', { k: catLabel(k, tplSub(sid)) }), true);
      });
    }
    function draw() {
      var box = main.querySelector('#nl-gw'); if (!box) return;
      var d = calc(), pc = cols.filter(function (k) { return inPeriod(k, f, c); }), cnt = {};
      gs.forEach(function (g) { if (g.column_id) cnt[g.column_id] = (cnt[g.column_id] || 0) + 1; });
      var pe = gs.filter(function (g) { return g.kind === 'evkozi' && inPeriod(g, f, c); }), pcAll = pontCnt(pe);
      var bads = gs.filter(function (g) { return gBad(c, g); }), bt = badTip(c), bk = {};
      bads.forEach(function (g) { bk[g.kind] = 1; });
      box.innerHTML = (bads.length ? '<p class="nl-msg nl-badn" role="note">' + esc(S.t('⚠️ {n} régebben beírt jegy nem felel meg a(z) {y}. évfolyam értékelési szabályának (Nkt. 54. §) – „!” jelöli őket.', { n: bads.length, y: gradeYear(c) })) + ' ' +
          (ro ? esc(S.t('Átírni a tantárgy tanára vagy az osztályfőnök tudja.')) : esc(S.t('Kattints a jegyre az átíráshoz.')) +
            (bk.felevi ? ' <a class="chip" href="' + base + '/jegy/felevi?t=' + sid + '">' + S.t('🎓 Félévi jegyek átírása') + '</a>' : '') +
            (bk.evvegi ? ' <a class="chip" href="' + base + '/jegy/evvegi?t=' + sid + '">' + S.t('🏁 Év végi jegyek átírása') + '</a>' : '')) + '</p>' : '') +
        (gradeYear(c) === 1 && !d.all.n ? '<div class="nl-tiles">' +   /* 1. évfolyam: osztályzat helyett szöveges értékelés és pontok */
        tile(d.cavg == null ? '–' : fmtAvg(d.cavg) + (lvNear(d.cavg, scaleOf(sid), tplSub(sid)) ? ' → ' + esc(lvShortOf(lvNear(d.cavg, scaleOf(sid), tplSub(sid)))) : ''), S.t('osztályátlag – segédszám'), S.t('nem osztályzat: a szöveges minősítések a sablonod szerinti számértékkel'), '') +
        tile(pe.filter(function (g) { return g.text_grade && !isPont(g.text_grade); }).length, S.t('szöveges értékelés'), periodName(f), '') +
        tile('🔴 ' + pcAll.p, S.t('piros pont'), '', pcAll.p ? 'ok' : '') + tile('⚫ ' + pcAll.f, S.t('fekete pont'), '', pcAll.f ? 'warn' : '') + '</div>' :
        '<div class="nl-gstat"><div class="nl-tiles">' +
        tile(fmtAvg(d.cavg), S.t('osztályátlag'), S.t('a diákok átlagának átlaga'), '') +
        tile(d.all.n + (d.all.nt ? ' + ' + d.all.nt : ''), d.all.nt ? S.t('osztályzat + szöveges') : S.t('osztályzat'), periodName(f), '') +
        tile(d.risk, S.t('bukásveszély'), d.risk ? S.t('átlag 2,00 alatt vagy sok 1-es') : S.t('senki 🎉'), d.risk ? 'bad' : 'ok') + '</div>' +
        '<div class="card pad nl-distc"><h3>' + S.t('📊 Jegyeloszlás') + '</h3>' + distHtml(d.all.dist, d.all.n) + '</div></div>') +
        (pc.length ? '<details class="card pad nl-cols"' + (pc.length <= 6 ? ' open' : '') + '><summary><b>' + S.t('📋 Közös jegyek (oszlopok): {n}', { n: pc.length }) + '</b></summary><ul class="nl-collist">' + pc.slice().reverse().map(function (k) {
          var inner = '<b>' + huDate(k.date) + '</b> ' + esc(catLabel(k.category, tplSub(sid))) + (k.weight !== 100 ? ' <span class="badge' + (k.weight >= 200 ? ' l3' : '') + '">' + k.weight + '%</span>' : '') +
            (k.topic ? ' <span class="muted">– ' + esc(k.topic) + '</span>' : '') + ' <small class="muted">' + S.t('{n} jegy', { n: cnt[k.id] || 0 }) + '</small>';
          return '<li>' + (ro ? '<span class="nl-colk">' + inner + '</span>' : '<a class="nl-colk" href="' + base + '/jegy/' + k.id + '">' + inner + ' ✏️</a>') + '</li>';
        }).join('') + '</ul></details>' : '') +
        wSumHtml(tplSub(sid), ctx.sub[sid] && ctx.sub[sid].teacher_id === me.id ? tplEditHref(c.id) : '', tplWho(ctx, sid)) +
        famToggles([].concat.apply([], d.rows.map(function (x) { return x.fam.filter(function (y) { return y.n; }); })), 'nl-gfamtg') +
        (d.rows.length ? '<div class="nl-bar nl-gsortb">' + gSortSel('nl-gsort') + '</div>' : '') +
        (d.rows.length ? '<div class="nl-tblw"><table class="nl-tbl nl-gtbl"><caption>' + esc(subName) + ' – ' + periodName(f) + '</caption><thead><tr><th scope="col">' + S.t('Diák') + '</th><th scope="col">' + ({ d: S.t('Jegyek (dátum szerint)'), b: S.t('Jegyek (a beírás sorrendjében)'), t: S.t('Jegyek (típus szerint)') })[gSortMode()] + '</th><th scope="col">' + S.t('Átlag') + '</th><th scope="col">' + S.t('Javasolt') + '</th><th scope="col">' + S.t('⭐ Pontok, hiányok') + '</th><th scope="col">' + S.t('Félévi') + '</th><th scope="col">' + S.t('Év végi') + '</th></tr></thead><tbody>' +
          d.rows.map(function (x) {
            var cl = (x.risk ? ' nl-risk' : '') + (isOut(ctx, sid, x.s) ? ' nl-out' : '');
            return '<tr data-sid="' + x.s.id + '"' + (cl ? ' class="' + cl.slice(1) + '"' : '') + '><th scope="row"><a href="' + base + '/diak/' + x.s.id + '?nezet=jegyek&f=' + f + '">' + esc(x.s.full_name) + '</a>' + outNote(ctx, sid, x.s) + '</th>' +
              '<td class="nl-gcell" data-l="' + esc(S.t('Jegyek')) + '"><div class="nl-gchips">' + gChipRow(x.o.ev, function (g) { return gChip(g, !ro, gBad(c, g) && badTip(c, g)); }) +
              (ro || isOut(ctx, sid, x.s) ? (x.o.ev.length ? '' : '<span class="muted">·</span>') : '<button type="button" class="nl-gadd" data-add="1" title="' + esc(S.t('Új jegy: {n}', { n: x.s.full_name })) + '" aria-label="' + esc(S.t('Új jegy: {n}', { n: x.s.full_name })) + '">＋</button>') + '</div></td>' +
              '<td class="nl-gavg' + gClass(x.st.avg) + '" data-l="' + esc(S.t('Átlag')) + '">' + avgHtml(x.st, sid, c) + trendHtml(x.tr) + (x.risk ? ' <span class="nl-warnic" title="' + esc(S.t('bukásveszély')) + '">⚠️</span>' : '') + '</td>' +
              '<td data-l="' + esc(S.t('Javasolt')) + '">' + (x.lv ? '<b title="' + esc(tgFull(x.lv)) + '">' + esc(lvShortOf(x.lv)) + '</b>' : x.sug ? '<b>' + x.sug.g + '</b>' + (x.sug.edge ? ' <span class="badge l2" title="' + esc(S.t('Az átlag x,45 és x,55 között van: érdemes mérlegelni (pl. órai munka, fejlődés).')) + '">' + S.t('határeset') + '</span>' : '') : '–') + '</td>' +
              '<td class="nl-famcell" data-l="' + esc(S.t('Pontok')) + '">' + famCell(x) + '</td>' +
              '<td data-l="' + esc(S.t('Félévi')) + '">' + termCell(x.o.felevi, 'felevi') + '</td>' +
              '<td data-l="' + esc(S.t('Év végi')) + '">' + termCell(x.o.evvegi, 'evvegi') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted card pad">' + S.t('Még nincs diák az osztályban.') + '</p>');
      if (ed) ed = null;
      /* 🔍 hiányzó dolgozatok: figyelmeztető sáv a jegytábla fölött, egy kattintással kinyíló kimutatás */
      var mr = missRes();
      box.insertAdjacentHTML('afterbegin', '<p class="nl-msg nl-badn nl-missbar" id="nl-missbar"' + (mr.n || missOpen ? '' : ' hidden') + '><span></span> <button type="button" class="btn sm" id="nl-missgo" aria-expanded="' + missOpen + '" aria-controls="nl-missbox">' + (missOpen ? S.t('Bezárom') : S.t('🔍 Megnézem')) + '</button></p><section class="card pad" id="nl-missbox"' + (missOpen ? '' : ' hidden') + '></section>');
      missPaint();
      box.querySelector('#nl-missgo').addEventListener('click', function () { missOpen = !missOpen; var mb = main.querySelector('#nl-missbox'); mb.hidden = !missOpen; this.setAttribute('aria-expanded', missOpen); this.textContent = missOpen ? S.t('Bezárom') : S.t('🔍 Megnézem'); if (missOpen && mb.scrollIntoView) mb.scrollIntoView({ block: 'nearest' }); });
      if (!ro) { var tb = box.querySelector('.nl-gtbl tbody'); if (tb) tb.addEventListener('click', onClick); }
      if (!box.__famb) { box.__famb = 1; famBindToggles(box, draw); box.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'nl-gsort') { S.store.set('naplo.gsort', ev.target.value); draw(); var ns = main.querySelector('#nl-gsort'); if (ns) ns.focus(); } }); }
    }
    /* ⭐ a diák számolt dolgai (az elrejtett oszlopok nélkül) és a ± gomb a saját pontokhoz */
    function famCell(x) {
      var canPt = !ro && !isOut(ctx, sid, x.s) && ctx.sub[sid] && (tplSub(sid).pts.length || tplMe(c.id).pts.length);
      return famChips(x.fam, famHide(), '<span class="muted">·</span>') + (canPt ? ' <button type="button" class="nl-gadd nl-ptadd" data-pt="1" title="' + esc(S.t('Saját pont: {n}', { n: x.s.full_name })) + '" aria-label="' + esc(S.t('Saját pont: {n}', { n: x.s.full_name })) + '">⭐±</button>' : '');
    }
    /* a nyitott, mentetlen jegy: kérdés a saját ablakban → Promise<boolean> */
    function edOk() { return gate(!!(ed && ed.dirty), S.t('A nyitott jegyet nem mentetted. Elveted?'), { ok: S.t('🗑 Igen, elvetem'), cancel: S.t('Mégse – visszamegyek') }); }
    function openPt(stuId) { edOk().then(function (ok) { if (ok && t0 === tok) openPt2(stuId); }); }
    function openPt2(stuId) {
      closeEd();
      var tr = main.querySelector('.nl-gtbl tr[data-sid="' + stuId + '"]'); if (!tr) return;
      var s = ctx.stu[stuId], row = document.createElement('tr'); row.className = 'nl-edrow';
      row.innerHTML = '<td colspan="7"><div class="nl-ged" role="group" aria-label="' + esc(S.t('Saját pontok: {n}', { n: s.full_name })) + '"><p class="nl-gedh"><b>' + esc(s.full_name) + '</b> – ' + S.t('⭐ saját pontok ({p})', { p: periodName(f) }) + '</p><div class="nl-ptbox"></div>' +
        '<div class="row nl-gedb"><button type="button" class="btn" data-a="cancel">' + S.t('✔ Kész') + '</button></div></div></td>';
      tr.parentNode.insertBefore(row, tr.nextSibling);
      ed = { row: row, dirty: false };
      var mineAll = pts.filter(function (r) { return r.student_id === stuId && inPeriod(r, f, c); });
      ptEditor(row.querySelector('.nl-ptbox'), { cid: c.id, sid: sid, stu: s, d: tplMe(c.id).pts.length ? tplMe(c.id) : tplSub(sid), list: mineAll, onChange: function (l) {
        pts = pts.filter(function (r) { return !(r.student_id === stuId && inPeriod(r, f, c)); }).concat(l);
        var x = calc().rows.filter(function (y) { return y.s.id === stuId; })[0], cell = tr.querySelector('.nl-famcell'); if (x && cell) cell.innerHTML = famCell(x);
      } });
      row.querySelector('[data-a=cancel]').addEventListener('click', function () { closeEd(); var b = tr.querySelector('.nl-ptadd'); if (b) b.focus(); });
      var fb = row.querySelector('.nl-ptp'); if (fb) fb.focus();
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    }
    /* félévi / év végi jegy a rácsban; a szabálynak nem megfelelő régi jegy egy kattintással a félévi / év végi oldalra visz */
    function termCell(g, kind) {
      if (!g) return '–';
      var bad = gBad(c, g) && badTip(c, g);
      return bad && !ro ? '<a class="nl-gfix" href="' + base + '/jegy/' + kind + '?t=' + sid + '" title="' + esc(bad) + '">' + gChip(g, false, bad) + ' ✏️</a>' : gChip(g, false, bad);
    }
    function onClick(ev) {
      var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
      var tr = b.closest('tr[data-sid]'); if (!tr) return;
      if (b.hasAttribute('data-g')) openEd(tr.getAttribute('data-sid'), gs.filter(function (g) { return g.id === b.getAttribute('data-g'); })[0]);
      else if (b.hasAttribute('data-add')) openEd(tr.getAttribute('data-sid'), null);
      else if (b.hasAttribute('data-pt')) openPt(tr.getAttribute('data-sid'));
    }
    function closeEd() { if (ed && ed.row.parentNode) ed.row.parentNode.removeChild(ed.row); ed = null; }
    function openEd(stuId, g) { edOk().then(function (ok) { if (ok && t0 === tok) openEd2(stuId, g); }); }
    function openEd2(stuId, g) {
      closeEd();
      var tr = main.querySelector('.nl-gtbl tr[data-sid="' + stuId + '"]'); if (!tr) return;
      var s = ctx.stu[stuId], col = g && g.column_id ? cols.filter(function (k) { return k.id === g.column_id; })[0] : null;
      var forced = gRule(c, 'evkozi') === 'text', pts = gPonts(c, 'evkozi'), TD = tplSub(sid);
      var bad = !!g && gBad(c, g);
      var e = { sid: stuId, g: g, v: g && !bad ? (g.value ? String(g.value) : g.text_grade) : '', text: g && !bad ? !!g.text_grade : forced || (gradeYear(c) >= 3 && gtxPref(c.id, sid)), dirty: false };
      var row = document.createElement('tr'); row.className = 'nl-edrow';
      /* 📏 kompakt: a választógombok egy sorban, dátum / típus / súly és a gombok egy sorban, a ritkán használt mezők a „További” alatt
       * (100%-os nagyításon 1366×768-as laptopon görgetés nélkül elfér) */
      row.innerHTML = '<td colspan="7"><div class="nl-ged nl-gedc" role="group" aria-label="' + esc(S.t('Jegy: {n}', { n: s.full_name })) + '">' +
        '<p class="nl-gedh"><b>' + esc(s.full_name) + '</b> – ' + (g ? S.t('jegy módosítása') : S.t('új jegy')) + (forced ? '' : ' <label class="nl-chk nl-inl"><input type="checkbox" class="nl-gtxt"' + (e.text ? ' checked' : '') + '> <span>' + S.t('💬 szöveges') + '</span></label>') + '</p>' +
        (bad ? '<p class="nl-msg nl-badn">' + esc(S.t('⚠️ A régi érték ({g}) nem felel meg a(z) {y}. évfolyam értékelési szabályának. Válaszd ki az újat, majd ments.', { g: gText(g), y: gradeYear(c) })) + '</p>' : '') +
        (g ? '' : '<p class="nl-goldp"><small class="muted">' + S.t('Eddigi jegyei ({p}):', { p: periodName(f) }) + '</small> ' + oldChips(gs.filter(function (y) { return y.student_id === stuId && inPeriod(y, f, c); })) + '</p>' +
          '<p class="nl-gdupw" role="status" aria-live="polite"></p>') +
        (g && g.column_id ? '<p class="muted">' + S.t('Ez a jegy egy közös oszlop része ({d}, {k}). A dátumát, típusát és súlyát az oszlopnál módosíthatod.', { d: huDate(g.date), k: catLabel(g.category, TD) }) + (col ? ' <a href="' + base + '/jegy/' + col.id + '">' + S.t('✏️ Oszlop megnyitása') + '</a>' : '') + '</p>' : '') +
        '<div class="nl-gv" role="group" aria-label="' + esc(S.t('Jegy')) + '"></div>' +
        '<div class="nl-gedrow">' + (g && g.column_id ? '' :
          '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" data-f="date" value="' + (g ? g.date : today()) + '"></label>' +
          '<label class="nl-f"><span>' + S.t('Típus') + '</span><select data-f="category">' + catOpts(TD, g ? g.category : catFirst(TD, 'felelet')) + '</select></label>' +
          '<label class="nl-f"><span>' + S.t('Súly') + '</span><select data-f="weight"' + (g && g.weight !== TD.cats[g.category].w ? ' data-wt="1"' : '') + '>' + wtOpts(TD, g ? g.weight : TD.cats[catFirst(TD, 'felelet')].w) + '</select></label>') +
        '<div class="row nl-gedb"><button type="button" class="btn primary" data-a="save">' + S.t('💾 Mentés') + '</button><button type="button" class="btn" data-a="cancel">' + S.t('Mégse') + '</button>' +
        (g ? '<button type="button" class="btn nl-danger" data-a="del">' + S.t('🗑 Törlés') + '</button>' : '') + '</div></div>' +
        (g && g.column_id ? '' : '<details class="nl-gmore"' + (g && g.topic ? ' open' : '') + '><summary>' + S.t('További: téma, a súly magyarázata') + '</summary><div class="nl-ghead">' +
          '<label class="nl-f nl-wide"><span>' + S.t('Téma (nem kötelező)') + '</span><input maxlength="200" data-f="topic" value="' + esc(g && g.topic || '') + '" placeholder="' + esc(S.t('pl. törtek összeadása')) + '"></label>' +
          wNoteHtml(TD, g ? g.category : catFirst(TD, 'felelet'), g ? g.weight : TD.cats[catFirst(TD, 'felelet')].w) + '</div></details>') +
        msgBox('nl-gem') + '</div></td>';
      tr.parentNode.insertBefore(row, tr.nextSibling);
      e.row = row; ed = e;
      /* 🔁 azonos napi, azonos típusú jegy: azonnal látszik (és mentéskor rákérdez) */
      function dupNow() {
        var di = row.querySelector('[data-f=date]'), ci = row.querySelector('[data-f=category]');
        return di && ci ? dupOf(gs, stuId, di.value, ci.value, g ? [g.id] : null) : [];
      }
      function dupPaint() { var w = row.querySelector('.nl-gdupw'); if (!w) return; var l = dupNow(); w.textContent = l.length ? '⚠️ ' + dupTxt(l, row.querySelector('[data-f=date]').value) + '.' : ''; w.classList.toggle('on', !!l.length); }
      row.addEventListener('change', function (ev) { if (ev.target.matches && ev.target.matches('[data-f=date], [data-f=category]')) dupPaint(); });
      dupPaint();
      var gv = row.querySelector('.nl-gv');
      var sc = scaleOf(sid);
      function paint() { gv.innerHTML = gradeBtns(gOpts(e.text, pts, sc).indexOf(e.v) >= 0 ? e.v : '', e.text, pts, sc, TD); gv.querySelector('[data-v=""]').hidden = true; }
      paint();
      var gtx = row.querySelector('.nl-gtxt');
      if (gtx) gtx.addEventListener('change', function () { e.text = this.checked; e.v = ''; e.dirty = true; paint(); });
      row.addEventListener('input', function () { e.dirty = true; });
      row.addEventListener('keydown', function (ev) {
        var t = ev.target; if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') { if (ev.key === 'Enter') { ev.preventDefault(); save(); } return; }
        var k = ev.key, ops = gOpts(e.text, pts, sc);
        if (/^[1-9]$/.test(k) && +k <= ops.length) { ev.preventDefault(); e.v = ops[+k - 1]; e.dirty = true; paint(); var on = gv.querySelector('.on'); if (on) on.focus(); }
        else if (k === 'Escape') { ev.preventDefault(); if (document.querySelector('.nl-dlgov')) return; edOk().then(function (ok) { if (ok && ed === e) closeEd(); }); }
      });
      row.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-v')) { e.v = b.getAttribute('data-v'); e.dirty = true; paint(); var on = gv.querySelector('.on'); if (on) on.focus(); return; }
        var a = b.getAttribute('data-a');
        if (a === 'cancel') closeEd();
        else if (a === 'save') save();
        else if (a === 'del') {
          ask(S.t('Biztosan törlöd ezt a jegyet ({g})? (A módosítási naplóban nyoma marad, és utána még visszavonhatod.)', { g: gText(g) }), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (ok && ed === e) delG(b); });
        }
      });
      function delG(b) {
          busy(b, true);
          q(sb.from('naplo_grades').delete().eq('id', g.id).select('id')).then(function (x) {
            if (!x || !x.length) throw { code: '42501' };
            gs = gs.filter(function (y) { return y.id !== g.id; }); ed = null; draw();
            setMsg(main, 'nl-gtm', S.t('🗑 Jegy törölve: {n}.', { n: s.full_name }), true);
            var back = gRow(g, c.id);
            undoBar(S.t('🗑 Jegy törölve: {n} – {g}.', { n: s.full_name, g: gText(g) }), function () {
              return q(sb.from('naplo_grades').insert(back).select(GSEL)).then(null, function (er) { if (back.column_id) { back.column_id = null; return q(sb.from('naplo_grades').insert(back).select(GSEL)); } throw er; });
            }, function (x) { var nr = x && x[0]; if (nr && t0 === tok) { gs = gs.concat([nr]); draw(); setMsg(main, 'nl-gtm', S.t('↩ Visszaállítva: {n} – {g}.', { n: s.full_name, g: gText(nr) }), true); } }, { cid: c.id });
          }).catch(function (err) { busy(b, false); setMsg(row, 'nl-gem', errText(err)); });
      }
      function save() {
        var btn = row.querySelector('[data-a=save]');
        if (!e.v) { setMsg(row, 'nl-gem', e.text ? (pts ? S.t('Válassz szöveges értékelést vagy pontot.') : S.t('Válassz szöveges értékelést.')) : S.t('Válassz jegyet (1–5).')); return; }
        var data = { value: e.text ? null : +e.v, text_grade: e.text ? e.v : null };
        if (!(g && g.column_id)) {
          var dd = row.querySelector('[data-f=date]').value;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dd)) { setMsg(row, 'nl-gem', S.t('Add meg a dátumot.')); return; }
          data.date = dd; data.category = row.querySelector('[data-f=category]').value; data.weight = +row.querySelector('[data-f=weight]').value;
          data.topic = clean(row.querySelector('[data-f=topic]').value, 200) || null;
        }
        var dl = data.date && (!g || g.date !== data.date || g.category !== data.category) ? dupOf(gs, stuId, data.date, data.category, g ? [g.id] : null) : [];
        if (dl.length && !e.dupOk) { dupAsk([[s.full_name, dl]], data.date).then(function (ok) { if (ok && ed === e) { e.dupOk = true; save(); } }); return; }
        e.dupOk = false;
        busy(btn, true); setMsg(row, 'nl-gem', S.t('Mentés…'), true);
        var pr = g ? q(sb.from('naplo_grades').update(data).eq('id', g.id).select(GSEL)) :
          q(sb.from('naplo_grades').insert(Object.assign({ class_id: c.id, subject_id: sid, student_id: stuId, kind: 'evkozi' }, data)).select(GSEL));
        pr.then(function (x) {
          var nr = x && x[0]; if (!nr) throw { code: '42501' };
          gs = gs.filter(function (y) { return y.id !== nr.id; }).concat([nr]); ed = null; draw();
          setMsg(main, 'nl-gtm', S.t('✔ Mentve: {n} – {g}.', { n: s.full_name, g: gText(nr) }), true);
          var nb = main.querySelector('.nl-gtbl tr[data-sid="' + stuId + '"] .nl-gadd'); if (nb) nb.focus();
        }).catch(function (err) { busy(btn, false); setMsg(row, 'nl-gem', errText(err) + ' ' + S.t('(A beírt adatok megmaradtak – próbáld újra.)')); });
      }
      var first = gv.querySelector('.on:not([hidden])') || gv.querySelector('[data-v]:not([hidden])'); if (first) first.focus();
      if (row.scrollIntoView) row.scrollIntoView({ block: 'nearest' });
    }
    function csvRows() {
      var d = calc(), fk = famKeys(d.rows.map(function (x) { return x.fam; }));
      var rows = [[S.t('Diák'), S.t('Átlag'), S.t('Szint'), S.t('Javasolt'), S.t('Határeset'), S.t('Félévi'), S.t('Év végi'), S.t('Jegyek száma')].concat(fk.map(function (x) { return x.l; }), [S.t('Jegyek')])];
      d.rows.forEach(function (x) {
        rows.push([x.s.full_name, fmtAvg(x.st.avg), x.lv ? lvShortOf(x.lv) : '', x.lv ? lvShortOf(x.lv) : x.sug ? x.sug.g : '', x.sug && x.sug.edge ? S.t('igen') : '', x.o.felevi ? gText(x.o.felevi) : '', x.o.evvegi ? gText(x.o.evvegi) : '', x.o.ev.filter(function (g) { return !isPont(g.text_grade); }).length].concat(famVals(fk, x.fam), [
          x.o.ev.map(function (g) { return (g.value || (TEXTGM[g.text_grade] || [0, 0, '?'])[2]) + (g.weight !== 100 && !isPont(g.text_grade) ? ' (' + g.weight + '%)' : ''); }).join(' ')]));
      });
      rows.push([]); rows.push([S.t('Osztályátlag'), fmtAvg(d.cavg)]);
      rows.push([]); rows.push([S.t('Diák'), S.t('Dátum'), S.t('Fajta'), S.t('Típus'), S.t('Súly (%)'), S.t('Jegy'), S.t('Téma')]);
      d.rows.forEach(function (x) {
        x.o.ev.concat([x.o.felevi, x.o.evvegi].filter(Boolean)).forEach(function (g) {
          rows.push([x.s.full_name, g.date, g.kind === 'evkozi' ? S.t('évközi') : TERM[g.kind], g.kind === 'evkozi' ? catName(g.category, tplOf(g)) : '', g.kind === 'evkozi' ? g.weight : '', g.value || tgFull(g.text_grade), g.topic || '']);
        });
      });
      return rows;
    }
  }

  /* ---------- közös jegy (oszlop) az egész osztálynak, illetve félévi / év végi jegyek ---------- */
  function pageColumn(main, ctx, id, params) {
    var c = ctx.cls, t0 = tok, mode = id === 'felevi' || id === 'evvegi' ? id : 'evkozi', isNew = id === 'uj', base = '#/naplo/o/' + c.id;
    main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek']]) + loading();
    var colP = mode === 'evkozi' && !isNew ? q(sb.from('naplo_grade_columns').select('*').eq('id', id).eq('class_id', c.id).maybeSingle()) : Promise.resolve(null);
    colP.then(function (col) {
      if (t0 !== tok) return;
      if (mode === 'evkozi' && !isNew && !col) { main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek']]) + '<p class="card pad">' + S.t('Ez a jegyoszlop nem található (lehet, hogy törölték).') + '</p>'; return; }
      var sid = col ? col.subject_id : gradeSubject(ctx, params);
      if (!sid || !ctx.sub[sid]) { main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek']]) + '<p class="card pad">' + S.t('Először vegyél fel tantárgyat a Tantárgyak fülön.') + '</p>'; return; }
      return Promise.all([fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('subject_id', sid); }),
        mode !== 'evkozi' ? soft(q(sb.from('naplo_notes').select('student_id,subject_id,date,kind').eq('class_id', c.id).eq('subject_id', sid).in('kind', ['felszereles', 'hazi']))) : null,
        mode !== 'evkozi' ? ptLoad({ class_id: c.id, subject_id: sid }) : null,
        mode !== 'evkozi' ? soft(q(sb.from('naplo_grade_columns').select('*').eq('class_id', c.id).eq('subject_id', sid))) : null,
        mode !== 'evkozi' ? skLoad(c.id) : null]).then(function (r) {
        if (t0 !== tok) return;
        draw(col, sid, r[0] || [], r[1] || [], r[2] || [], r[3] || [], r[4] || {});
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek']]) + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function draw(col, sid, gs, nts, ptRows, cols2, sk) {
      var TD = tplSub(sid);
      var ro = !ctx.canWrite(sid), subName = ctx.sub[sid].name, term = mode !== 'evkozi';
      var pf = mode === 'felevi' ? '1' : mode === 'evvegi' ? 'ev' : defPeriod();
      var by = gradeRows(gs.filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, pf, c); }));
      var val = {}, isText = false;
      gs.forEach(function (g) {
        if ((col && g.column_id === col.id) || (term && g.kind === mode)) { val[g.student_id] = g.value ? String(g.value) : g.text_grade; if (g.text_grade) isText = true; }
      });
      var rows = stuRows(ctx, sid, function (id) { return !!val[id]; });
      /* korhű értékelés (Nkt. 54. §): 1. évfolyam: csak szöveges (évközben pont is), 2. évfolyam félévkor: csak szöveges */
      var forced = gRule(c, mode) === 'text', pts = gPonts(c, mode), sc = scaleOf(sid), m5 = isMsc(sc);
      /* ➡️ a szempontsoros értékelés összesítéséből érkező javaslat (?jav=diák.kivalo,diák.jol …): előtöltés, mentés a tanárra vár */
      var pre = 0, preOld = 0;
      if (term && !ro && params.jav) String(params.jav).split(',').slice(0, 200).forEach(function (kv) {
        var p = kv.split('.');
        if (!UUID.test(p[0] || '') || !sc.some(function (t) { return t[0] === p[1]; }) || !rows.some(function (s) { return s.id === p[0]; })) return;
        if (val[p[0]] && val[p[0]] !== p[1]) preOld++;
        if (val[p[0]] !== p[1]) { val[p[0]] = p[1]; pre++; }
      });
      /* 3. évfolyamtól az osztályzat az alap: a „💬 Szöveges értékelés” kapcsoló alapból ki van kapcsolva (a régebben beírt
       * szöveges értékelések így is látszanak és megmaradnak), kivéve, ha a tanár ennél a tantárgynál bekapcsolta (megjegyezzük) */
      var txKey = c.id + '|' + sid, txPref = (S.store.get('naplo.gtx', {}) || {})[txKey];
      if (gradeYear(c) >= 3) isText = gtxPref(c.id, sid);
      if (forced || pre) isText = true;
      var preMsg = pre ? S.t('✨ {n} minősítés előtöltve a szempontsoros értékelés összesítéséből', { n: pre }) + (preOld ? ' ' + S.t('({k} korábbi minősítést felülírt)', { k: preOld }) : '') + ' – ' + S.t('nézd át, majd 💾 Mentés.') : '';
      if (pre) flash = preMsg;
      var info = {}, fb = famBy([], (nts || []).filter(function (n) { return inPeriod(n, pf, c); }), (ptRows || []).filter(function (x) { return inPeriod(x, pf, c); }));
      rows.forEach(function (s) {
        var ev = (by[s.id] || { ev: [] }).ev, st = gStats(ev), z = fb[s.id] || {};
        /* szöveges értékelésnél a javaslat a legközelebbi szint (a sablon megfeleltetése szerint) */
        info[s.id] = { st: st, sug: suggest(st.avg), lv: avgLv(st, sid, TD), fam: famCount({ gs: ev, nts: z.nts, pts: z.pts, d: TD }) };
      });
      var famAll = [].concat.apply([], rows.map(function (s) { return info[s.id].fam.filter(function (y) { return y.n; }); }));
      var title = term ? (mode === 'felevi' ? S.t('🎓 Félévi jegyek') : S.t('🏁 Év végi jegyek')) : isNew ? S.t('➕ Új jegy az egész osztálynak') : S.t('✏️ Közös jegy (oszlop) szerkesztése');
      /* a diák sora: átlag (szöveges is, a sablon megfeleltetésével; 1–2. évf.: segédszám) és a javaslat */
      function ginfo(inf, ev) {
        var st = inf.st;
        if (st.avg == null) return ev.filter(function (g) { return !isPont(g.text_grade); }).length ? S.t('{n} értékelés', { n: ev.length }) : S.t('még nincs jegye');
        var lvOn = showLv(st, c) || (term && forced);
        return S.t('átlag: {a}', { a: fmtAvg(st.avg, TD) + (lvOn && inf.lv ? ' → ' + lvShortOf(inf.lv) : '') }) + (helperOnly(st, c) ? ' <span class="nl-segh">' + S.t('segédszám, nem osztályzat') + '</span>' : '') +
          (term ? ' · ' + (forced || (lvOn && !st.n) ? S.t('javasolt: {g}', { g: esc(lvShortOf(inf.lv)) }) : S.t('javasolt: {g}', { g: inf.sug.g }) + (inf.sug.edge ? ' <span class="badge l2">' + S.t('határeset') + '</span>' : '')) : '');
      }
      var dirty = false, saved = false;
      main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek?t=' + sid], [term ? TERM[mode] : isNew ? S.t('Új jegy') : huDate(col.date)]]) +
        '<h2 class="nl-h2">' + title + ' – ' + esc(subName) + '</h2>' +
        (col ? '<p class="muted nl-meta">' + S.t('Rögzítette: {a}, {t}', { a: esc(who(ctx, col.created_by)), t: huTime(col.created_at) }) + (col.updated_at && col.updated_at !== col.created_at ? ' · ' + S.t('utoljára módosította: {a}, {t}', { a: esc(who(ctx, col.updated_by)), t: huTime(col.updated_at) }) : '') + '</p>' : '') +
        (ro ? '<p class="nl-msg">' + S.t('👁 Ezt a tantárgyat csak a tanára és az osztályfőnök írhatja.') + '</p>' : '') +
        ruleNote(c) + grpNote(ctx, sid) +
        (term ? '<div id="nl-cmiss"></div>' : '') +
        '<form id="nl-gf" class="card pad nl-lform" novalidate>' +
        (term ? '<p class="muted">' + (forced ? (m5 ? S.t('Itt szöveges minősítést adsz: {l}.', { l: sc.map(function (k) { return k[3]; }).join(' · ') }) : S.t('Itt szöveges minősítést adsz: kiválóan, jól, megfelelően teljesített vagy felzárkóztatásra szorul.')) : (mode === 'felevi' ? S.t('A javaslat az 1. félév (január 31-ig) évközi jegyeinek súlyozott átlagából készül.') : S.t('A javaslat az egész tanév évközi jegyeinek súlyozott átlagából készül.')) + ' ' + S.t('A jegyet te döntöd el – a határeseteknél érdemes mérlegelni.')) + '</p>' +
          '<div class="nl-ghead"><label class="nl-f"><span>' + S.t('A beírás dátuma') + '</span><input type="date" id="nl-gd" value="' + today() + '"' + (ro ? ' disabled' : '') + '></label></div>'
          : '<div class="nl-ghead">' +
          '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-gd" value="' + (col ? col.date : today()) + '"' + (ro ? ' disabled' : '') + '></label>' +
          '<label class="nl-f"><span>' + S.t('Típus') + '</span><select id="nl-gc"' + (ro ? ' disabled' : '') + '>' + catOpts(TD, col ? col.category : catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'dolgozat')) + '</select></label>' +
          '<label class="nl-f"><span>' + S.t('Súly') + '</span><select id="nl-gwt"' + (ro ? ' disabled' : '') + (col && col.weight !== TD.cats[col.category].w ? ' data-wt="1"' : '') + '>' + wtOpts(TD, col ? col.weight : TD.cats[catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'dolgozat')].w) + '</select></label>' +
          '<label class="nl-f nl-wide"><span>' + S.t('Téma (nem kötelező)') + '</span><input id="nl-gt" maxlength="200" value="' + esc(col && col.topic || '') + '" placeholder="' + esc(S.t('pl. 2. témazáró – törtek')) + '"' + (ro ? ' disabled' : '') + '></label>' +
          wNoteHtml(TD, col ? col.category : catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'dolgozat'), col ? col.weight : TD.cats[catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'dolgozat')].w) + '</div>' +
          '<p class="muted nl-hint">' + S.t('A súly azt mutatja, mennyit ér a jegy az átlagban: a 200%-os jegy kétszer annyit számít, mint egy normál jegy.') + '</p>') +
        '<div class="nl-lbar"><span class="muted" id="nl-gsum"></span>' +
        (ro || forced ? '' : '<label class="nl-chk"><input type="checkbox" id="nl-gtx"' + (isText ? ' checked' : '') + '> <span>' + S.t('💬 Szöveges értékelés (alsó tagozat)') + '</span></label>') +
          (term && !ro ? '<button type="button" class="btn" id="nl-gsug">' + (forced ? S.t('✨ Javasolt minősítés az üres helyekre') : S.t('✨ Javasolt jegyek az üres helyekre')) + '</button>' : '') + denseTg('nl-cdense') + '</div>' +
        (term ? famToggles(famAll, 'nl-cfamtg') : '') +
        (ro ? '' : '<p class="muted nl-hint nl-kbd">' + (forced ? kbdHint(sc, pts, TD) : S.t('⌨️ Gyors beírás: kattints egy diák sorába, és nyomd meg az 1–5 billentyűt – a következő diákra ugrik. A „–” = nincs jegy.')) + '</p>') +
        (rows.length ? '' : '<p class="nl-msg bad">' + S.t('Az osztályban még nincs diák. Vedd fel őket a Diákok fülön.') + '</p>') +
        '<p class="nl-msg nl-badn" id="nl-gbad" role="note" hidden></p>' +
        '<ul class="nl-rows nl-grows">' + rows.map(function (s) {
          var inf = info[s.id];
          var ev = (by[s.id] || { ev: [] }).ev;
          return '<li class="nl-grow' + (isOut(ctx, sid, s) ? ' nl-out' : '') + '" data-sid="' + s.id + '"><div class="nl-rn"><b>' + esc(s.full_name) + '</b>' + outNote(ctx, sid, s) +
            '<small class="nl-ginfo">' + ginfo(inf, ev) + '</small>' + (term ? '<span class="nl-gfam">' + famChips(inf.fam, famHide()) + '</span>' : '<span class="nl-gcold">' + oldChips(ev.filter(function (g) { return !col || g.column_id !== col.id; }), 10) + '</span><small class="nl-qdup nl-gcdup"></small>') + '</div>' +
            '<div class="nl-gv" role="group" aria-label="' + esc(S.t('Jegy: {n}', { n: s.full_name })) + '"></div><span class="nl-gother"></span></li>';
        }).join('') + '</ul>' +
        (ro ? '' : '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-gsv">' + S.t('💾 Mentés') + '</button>' +
          (col ? '<button type="button" class="btn nl-danger" id="nl-gdel">' + S.t('🗑 Oszlop törlése a jegyeivel') + '</button>' : '') + msgBox('nl-gm') + '</div>') +
        '</form>' + (col ? '<p><a class="chip" href="' + base + '/jegyek?t=' + sid + '">' + S.t('↩ Vissza a jegyekhez') + '</a></p>' : '');
      flash = '';
      var form = main.querySelector('#nl-gf'), tx = main.querySelector('#nl-gtx');
      /* 🔍 félévi / év végi jegy előtt: kinek hiányzik dolgozata ebben az időszakban (darabszám szerint) */
      var cm = main.querySelector('#nl-cmiss');
      function cmPaint() {
        if (!cm) return;
        var res = missCalc({ ctx: ctx, sid: sid, f: pf, gs: gs, cols: cols2 || [], sk: sk || {} });
        cm.innerHTML = res.n || res.skipped.length ? '<details class="card pad nl-cmissd"' + (res.n ? ' open' : '') + '><summary><b>' + (res.n ? S.t('⚠️ {n} diáknál hiányzik dolgozat ({p}) – nézd meg, mielőtt lezárod', { n: res.n, p: periodName(pf) }) : S.t('🔍 Hiányzó dolgozatok: nincs eltérés')) + '</b></summary>' +
          missHtml(res, { ctx: ctx, sid: sid, f: pf, link: true, head: false }) + '</details>' : '';
        missBind(cm, { ctx: ctx, sid: sid }, function () { skLoad(c.id).then(function (x) { if (t0 !== tok) return; sk = x; cmPaint(); }); });
      }
      cmPaint();
      denseBind(main, 'nl-cdense');
      function textMode() { return tx ? tx.checked : isText; }
      function paintRow(li) {
        var sId = li.getAttribute('data-sid'), v = val[sId] || '', t = textMode(), mine = gOpts(t, pts, sc).indexOf(v) >= 0;
        li.querySelector('.nl-gv').innerHTML = gradeBtns(mine ? v : '', t, pts, sc, TD);
        if (ro) [].forEach.call(li.querySelectorAll('.nl-gb'), function (b) { b.disabled = true; });
        var bad = gBadV(c, mode, v, sid);
        li.querySelector('.nl-gother').innerHTML = v && (!mine || bad) ? (bad ? '<span class="badge nl-badb" title="' + esc(badTip(c, { text_grade: v })) + '">' + esc(v === 'm_nfm' && gradeYear(c) === 1 ? S.t('⚠️ régi: nfm – 1. évfolyamon nincs nfm') : S.t('⚠️ régi: {g} – nem felel meg az évfolyamszabálynak', { g: TEXTGM[v] ? TEXTGM[v][2] : v })) + '</span>' :
          '<span class="badge" title="' + esc(S.t('a másik fajta értékelés') + (TEXTGM[v] ? ': ' + tgFull(v) : '')) + '">' + esc(TEXTGM[v] ? tgShort(v) : v) + '</span>') : '';
        li.classList.toggle('has', !!v); li.classList.toggle('nl-gbadrow', bad);
        badBar();
      }
      function sum() {
        var list = [];
        rows.forEach(function (s) { var v = val[s.id]; if (v) list.push(/^[1-5]$/.test(v) ? { kind: 'evkozi', value: +v, weight: 100, subject_id: sid } : { kind: 'evkozi', text_grade: v, weight: 100, subject_id: sid }); });
        var st = gStats(list), pc = pontCnt(list);
        var noNum = gBadV(c, mode, '5', sid), td = {}; list.forEach(function (g) { if (g.text_grade && TEXTGM[g.text_grade]) td[g.text_grade] = (td[g.text_grade] || 0) + 1; });
        var tdx = sc.concat(sc === TEXTG ? TEXTG5 : TEXTG).filter(function (k, i, a) { return a.indexOf(k) === i; }).filter(function (k) { return td[k[0]]; }).map(function (k) { return k[2] + ': ' + td[k[0]]; }).join(', ');
        main.querySelector('#nl-gsum').textContent = S.t('{n} / {m} diáknak van jegye', { n: list.length, m: rows.length }) + (tdx ? ' · ' + tdx : '') +
          (st.n && !noNum ? ' · ' + S.t('átlag: {a}', { a: avgTxt(st, sid, c, TD) }) + ' · ' + [1, 2, 3, 4, 5].map(function (v) { return v + ': ' + st.dist[v]; }).join(', ') : st.nt ? ' · ' + S.t('átlag: {a}', { a: avgTxt(st, sid, c, TD) }) + (helperOnly(st, c) ? ' (' + S.t('segédszám') + ')' : '') : '') +
          (pc.p || pc.f ? ' · 🔴 ' + pc.p + ' · ⚫ ' + pc.f : '');
      }
      /* 🔒 a szabálynak nem megfelelő régi jegyek: jelzés, és (szöveges minősítésre) egy kattintásos javasolt átírás */
      function badBar() {
        var bb = main.querySelector('#nl-gbad'); if (!bb) return;
        var n = rows.filter(function (s) { return gBadV(c, mode, val[s.id], sid); });
        var map = forced && !ro && n.some(function (s) { return /^[1-5]$/.test(val[s.id]) || val[s.id] === 'm_nfm'; });
        bb.hidden = !n.length;
        bb.innerHTML = n.length ? esc(S.t('⚠️ {n} diák régebben beírt jegye nem felel meg a(z) {y}. évfolyam értékelési szabályának (Nkt. 54. §): {l}.', { n: n.length, y: gradeYear(c), l: n.map(function (s) { return s.full_name; }).join(', ') })) + ' ' +
          (ro ? '' : esc(S.t('Kattints a sorában a helyes értékelésre, majd 💾 Mentés.'))) +
          (map ? ' <button type="button" class="btn sm" id="nl-gfixall">' + (m5 ? (gradeYear(c) === 1 ? S.t('✨ Átírás javaslattal (5 → kiv, 4 → jó, 3 → mgf, 2 és 1 → gyt, nfm → gyt)') : S.t('✨ Átírás javaslattal (5 → kiv, 4 → jó, 3 → mgf, 2 → gyt, 1 → nfm)')) : S.t('✨ Átírás javaslattal (5 → KT, 4 → JT, 3–2 → MT, 1 → FSZ)')) + '</button>' : '') : '';
      }
      [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); sum();
      /* 🔁 közös oszlop: ki kapott már ugyanazon a napon ilyen típusú jegyet (az oszlopon kívül) */
      function colDups(sId) { var gd = main.querySelector('#nl-gd'), gc = main.querySelector('#nl-gc'); return term || !gd || !gc ? [] : dupOf(gs.filter(function (g) { return !col || g.column_id !== col.id; }), sId, gd.value, gc.value); }
      function colDupPaint() {
        var n = 0;
        [].forEach.call(form.querySelectorAll('.nl-grow'), function (li) { var l = colDups(li.getAttribute('data-sid')), x = li.querySelector('.nl-gcdup'); if (!x) return; x.textContent = l.length ? '⚠️ ' + dupTxt(l, main.querySelector('#nl-gd').value) : ''; li.classList.toggle('nl-qdupr', !!l.length); if (l.length) n++; });
        var b = main.querySelector('#nl-gcdupn'); if (b) { b.hidden = !n; b.textContent = S.t('⚠️ {n} diák ugyanezen a napon már kapott ilyen típusú jegyet – a soruknál jelölve.', { n: n }); }
      }
      if (!term) { form.insertAdjacentHTML('afterbegin', '<p class="nl-msg nl-badn" id="nl-gcdupn" role="status" hidden></p>'); form.addEventListener('change', function (ev) { if (ev.target.id === 'nl-gd' || ev.target.id === 'nl-gc') colDupPaint(); }); colDupPaint(); }
      if (term) famBindToggles(form, function () { [].forEach.call(form.querySelectorAll('.nl-grow'), function (li) { var x = info[li.getAttribute('data-sid')], b = li.querySelector('.nl-gfam'); if (x && b) b.innerHTML = famChips(x.fam, famHide()); }); });
      if (ro) return;
      if (pre) { dirty = true; setMsg(main, 'nl-gm', preMsg, true); }
      form.addEventListener('click', function (ev) {
        if (!(ev.target.closest && ev.target.closest('#nl-gfixall'))) return;
        var n = 0;
        var g2 = m5 ? (gradeYear(c) === 1 ? G2T5_1 : G2T5) : G2T;
        rows.forEach(function (s) { var v = val[s.id]; if (gBadV(c, mode, v, sid) && g2[v]) { val[s.id] = g2[v]; n++; } });
        [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); sum(); if (n) dirty = true;
        setMsg(main, 'nl-gm', S.t('✨ {n} régi jegy átírva szöveges minősítésre – nézd át, majd ments.', { n: n }), true);
      });
      function setVal(li, v, next) {
        val[li.getAttribute('data-sid')] = v; paintRow(li); sum(); dirty = true;
        var target = next ? li.nextElementSibling : li;
        if (target) { var b = target.querySelector('.nl-gb.on') || target.querySelector('.nl-gb'); if (b) b.focus(); }
      }
      form.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('.nl-gb'); if (!b || b.disabled) return;
        setVal(b.closest('.nl-grow'), b.getAttribute('data-v'), false);
      });
      form.addEventListener('keydown', function (ev) {
        var li = ev.target.closest && ev.target.closest('.nl-grow'); if (!li || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        var k = ev.key, ops = gOpts(textMode(), pts, sc);
        if (/^[1-9]$/.test(k) && +k <= ops.length) { ev.preventDefault(); setVal(li, ops[+k - 1], true); }
        else if (k === '0' || k === '-' || k === 'Delete' || k === 'Backspace') { ev.preventDefault(); setVal(li, '', false); }
        else if (k === 'ArrowDown' || k === 'ArrowUp') { var n = k === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling; if (n) { ev.preventDefault(); (n.querySelector('.nl-gb.on') || n.querySelector('.nl-gb')).focus(); } }
      });
      form.addEventListener('input', function (ev) { if (!ev.target.closest('.nl-grow') && !ev.target.closest('.nl-famtg') && !ev.target.closest('.nl-densetg')) dirty = true; });
      function txRemember() { var o = S.store.get('naplo.gtx', {}) || {}; o[txKey] = tx.checked ? 1 : 0; S.store.set('naplo.gtx', o); }
      form.addEventListener('change', function (ev) { if (ev.target === tx) { txRemember(); [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); } else if (!ev.target.closest('.nl-famtg') && !ev.target.closest('.nl-densetg')) dirty = true; });
      var sg = main.querySelector('#nl-gsug');
      if (sg) sg.addEventListener('click', function () {
        var n = 0;
        /* szöveges módban a legközelebbi szint (a sablon megfeleltetése szerint), különben a kerekített átlag */
        var tm = textMode();
        rows.forEach(function (s) {
          var x = info[s.id]; if (val[s.id] || x.st.avg == null) return;
          var v = tm ? x.lv : x.sug ? String(x.sug.g) : ''; if (!v || gBadV(c, mode, v, sid)) return;
          val[s.id] = v; n++;
        });
        [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); sum(); if (n) dirty = true;
        setMsg(main, 'nl-gm', n ? (tm ? S.t('✨ {n} javasolt minősítés beírva (az átlaghoz legközelebbi szint) – nézd át, majd ments.', { n: n }) : S.t('✨ {n} javasolt jegy beírva – nézd át (főleg a határeseteket), majd ments.', { n: n })) : S.t('Nincs üres hely, ahová javaslat kerülhetne.'), true);
      });
      guard = function () { return dirty && !saved && main.contains(form); };
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var d = main.querySelector('#nl-gd').value, btn = main.querySelector('#nl-gsv');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(main, 'nl-gm', S.t('Add meg a dátumot.')); return; }
        var grades = [];
        rows.forEach(function (s) { var v = val[s.id]; if (v) grades.push(/^[1-5]$/.test(v) ? { student_id: s.id, value: +v } : { student_id: s.id, text_grade: v }); });
        var p = { class_id: c.id, subject_id: sid, kind: mode, grades: grades };
        if (term) p.date = d;
        else p.column = { id: col ? col.id : null, date: d, category: main.querySelector('#nl-gc').value, weight: +main.querySelector('#nl-gwt').value, topic: clean(main.querySelector('#nl-gt').value, 200) || null };
        if (term && !grades.length && !Object.keys(val).length) { setMsg(main, 'nl-gm', S.t('Még senkinek nem adtál jegyet.')); return; }
        var had = {}; gs.forEach(function (g) { if (col && g.column_id === col.id) had[g.student_id] = 1; });
        var dups = term ? [] : grades.filter(function (x) { return !had[x.student_id] && !isPont(x.text_grade); }).map(function (x) { return [ctx.stu[x.student_id] ? ctx.stu[x.student_id].full_name : '?', colDups(x.student_id)]; }).filter(function (x) { return x[1].length; });
        dupAsk(dups, d).then(function (ok0) { return ok0 && gate(d > isoDate(new Date(Date.now() + 7 * 864e5)), S.t('A dátum a jövőben van ({d}). Biztosan így mented?', { d: huDate(d) }), { ok: S.t('✔ Igen, így mentem') }).then(function (ok) {
          return ok && gate(!term && !grades.length, isNew ? S.t('Még senkinek nincs jegye. Így is létrehozod az üres oszlopot (pl. később írod be a jegyeket)?') : S.t('Minden jegyet kitöröltél ebből az oszlopból. Így mented?'), { ok: S.t('✔ Igen, így mentem') });
        }).then(function (ok) { if (ok) saveCol(p, grades, btn); });
        });
      });
      function saveCol(p, grades, btn) {
        busy(btn, true); setMsg(main, 'nl-gm', S.t('Mentés…'), true);
        q(sb.rpc('naplo_grades_save', { p: p })).then(function () {
          saved = true; dirty = false;
          flash = S.t('✔ Mentve: {s}, {n} jegy.', { s: subName, n: grades.length });
          location.hash = base + '/jegyek?t=' + sid + (term ? '&f=' + pf : '');
        }, function (e) { busy(btn, false); setMsg(main, 'nl-gm', errText(e) + ' ' + S.t('(A beírt jegyek megmaradtak – próbáld újra.)')); });
      }
      var del = main.querySelector('#nl-gdel');
      if (del) del.addEventListener('click', function () {
        ask(S.t('Biztosan törlöd ezt a közös jegyet az összes diák jegyével együtt? (A módosítási naplóban nyoma marad, és utána még visszavonhatod.)'), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (ok) delCol(); });
      });
      function delCol() {
        busy(del, true);
        var colG = gs.filter(function (g) { return g.column_id === col.id; });
        q(sb.from('naplo_grade_columns').delete().eq('id', col.id).select('id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          saved = true; flash = S.t('🗑 Az oszlop és a jegyei törölve.'); location.hash = base + '/jegyek?t=' + sid;
          /* ↩ visszavonás: az oszlop újra létrejön ugyanazokkal a jegyekkel */
          undoBar(S.t('🗑 Közös jegy törölve: {d}, {n} jegy.', { d: huDate(col.date), n: colG.length }), function () {
            return q(sb.rpc('naplo_grades_save', { p: { class_id: c.id, subject_id: sid, kind: 'evkozi', grades: colG.map(function (g) { return g.value ? { student_id: g.student_id, value: g.value } : { student_id: g.student_id, text_grade: g.text_grade }; }),
              column: { id: null, date: col.date, category: col.category, weight: col.weight, topic: col.topic || null } } }));
          }, function () { if (/\/jegyek/.test(location.hash) && lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params); }, { cid: c.id });
        }).catch(function (e) { busy(del, false); setMsg(main, 'nl-gm', errText(e)); });
      }
    }
  }

  /* ---------- 📈 Átlagok (osztály-áttekintés: diák × tantárgy) ---------- */
  function tabAverages(main, ctx, params) {
    var c = ctx.cls, f = validPeriod(params.f), t0 = tok, base = '#/naplo/o/' + c.id;
    main.innerHTML = classHead(ctx, 'atlagok') + '<div class="nl-bar">' + periodSel('nl-aper', f) + '<button type="button" class="btn" id="nl-acsv" disabled>' + S.t('⬇ CSV') + '</button></div>' +
      '<div id="nl-aw">' + loading() + '</div>';
    flash = '';
    main.querySelector('#nl-aper').addEventListener('change', function () { location.hash = base + '/atlagok?f=' + this.value; });
    fetchAll(function () { return sb.from('naplo_grades').select('id,student_id,subject_id,date,kind,value,text_grade,weight,created_at').eq('class_id', c.id); }).then(function (gs) {
      if (t0 !== tok) return;
      var box = main.querySelector('#nl-aw');
      gs = (gs || []).filter(function (g) { return g.kind === 'evkozi' && inPeriod(g, f, c); });
      var subs = ctx.subjects.filter(function (s) { return gs.some(function (g) { return g.subject_id === s.id && (gNum(g) != null || isPont(g.text_grade)); }); });
      if (!subs.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Ebben az időszakban még nincs osztályzat. A jegyeket a Jegyek fülön írhatod be.') + '</p>'; return; }
      var M = {};
      gs.forEach(function (g) { var k = g.student_id + '|' + g.subject_id; (M[k] = M[k] || []).push(g); });
      var rows = ctx.students.filter(function (s) { return s.active || gs.some(function (g) { return g.student_id === s.id; }); }).map(function (s) {
        var cells = subs.map(function (sb2) { var l = M[s.id + '|' + sb2.id] || [], st = gStats(l); return { st: st, tr: trend(l), risk: atRisk(st), l: l, na: !l.length && !inGrp(ctx, sb2.id, s.id) }; });
        var av = cells.filter(function (x) { return x.st.avg != null; });
        return { s: s, cells: cells, avg: av.length ? av.reduce(function (a, x) { return a + r2(x.st.avg); }, 0) / av.length : null, risks: subs.filter(function (sb2, i) { return cells[i].risk; }) };
      }).filter(function (r) { return !r.cells.every(function (x) { return x.na; }); }); /* 👥 aki egyik látható tantárgy csoportjába sem jár (és nincs jegye), annak nincs sora */
      var colAvg = subs.map(function (sb2, i) { var l = rows.filter(function (r) { return r.cells[i].st.avg != null; }); return l.length ? l.reduce(function (a, r) { return a + r.cells[i].st.avg; }, 0) / l.length : null; });
      var risky = rows.filter(function (r) { return r.risks.length; });
      box.innerHTML = (risky.length ? '<div class="card pad nl-riskbox"><h3>' + S.t('⚠️ Figyelj rájuk ({n} diák)', { n: risky.length }) + '</h3><ul>' + risky.map(function (r) {
          return '<li><a href="' + base + '/diak/' + r.s.id + '?nezet=jegyek&f=' + f + '"><b>' + esc(r.s.full_name) + '</b></a>: ' + r.risks.map(function (sb2) { var i = subs.indexOf(sb2); return esc(sb2.name) + ' (' + fmtAvg(r.cells[i].st.avg) + (r.cells[i].st.dist[1] ? ', ' + S.t('{n} db 1-es', { n: r.cells[i].st.dist[1] }) : '') + ')'; }).join(', ') + '</li>';
        }).join('') + '</ul><p class="muted">' + S.t('Bukásveszély: a tantárgyi átlag 2,00 alatt van, vagy sok az elégtelen (legalább 3, vagy a jegyek harmada).') + '</p></div>'
        : '<p class="nl-flash card pad">' + S.t('✔ Ebben az időszakban senki sincs bukásveszélyben.') + '</p>') +
        '<div class="nl-tblw"><table class="nl-tbl nl-atbl"><caption>' + S.t('{c} – tantárgyi átlagok, {p}', { c: esc(c.name), p: periodName(f) }) + '</caption><thead><tr><th scope="col">' + S.t('Diák') + '</th>' +
        subs.map(function (sb2) { return '<th scope="col"><a href="' + base + '/jegyek?t=' + sb2.id + '&f=' + f + '">' + esc(sb2.name) + '</a></th>'; }).join('') + '<th scope="col">' + S.t('Összesített') + '</th></tr></thead><tbody>' +
        rows.map(function (r) {
          return '<tr><th scope="row"><a href="' + base + '/diak/' + r.s.id + '?nezet=jegyek&f=' + f + '">' + esc(r.s.full_name) + '</a>' + (r.risks.length ? ' <span class="nl-warnic" title="' + esc(S.t('bukásveszély')) + '">⚠️</span>' : '') + '</th>' +
            r.cells.map(function (x, i) {
              if (x.na) return '<td class="nl-ac nl-na" title="' + esc(subs[i].name + ': ' + S.t('nem jár erre az órára')) + '">–</td>';
              var lv = showLv(x.st, c) ? avgLv(x.st, subs[i].id) : null;
              return '<td class="nl-ac' + gClass(x.st.avg) + (x.risk ? ' nl-acr' : '') + '" title="' + esc(subs[i].name + ': ' + S.t('{n} jegy', { n: x.st.k }) + (helperOnly(x.st, c) ? ' · ' + S.t('segédszám, nem osztályzat') : '')) + '">' + (x.st.avg == null ? (pontHtml(x.l) || '·') : fmtAvg(x.st.avg) + (lv ? ' <span class="nl-lvto">→ <b>' + esc(lvShortOf(lv)) + '</b></span>' : '') + trendHtml(x.tr) + pontHtml(x.l)) + '</td>';
            }).join('') +
            '<td class="nl-ac nl-acall' + gClass(r.avg) + '"><b>' + fmtAvg(r.avg) + '</b></td></tr>';
        }).join('') + '</tbody><tfoot><tr><th scope="row">' + S.t('Osztályátlag') + '</th>' + colAvg.map(function (a) { return '<td class="nl-ac' + gClass(a) + '"><b>' + fmtAvg(a) + '</b></td>'; }).join('') + '<td></td></tr></tfoot></table></div>' +
        '<p class="muted nl-hint">' + S.t('Az „Összesített” oszlop a diák tantárgyi átlagainak átlaga. Az általános (osztályfőnöki) szöveges értékelés nem tantárgy: itt nem szerepel, és egyik átlagba sem számít bele.') + '</p>' +
        '<p class="muted nl-legend">' + S.t('Színek: a kerekített átlag (5 zöld … 1 piros). ↗ javul, ↘ romlik: az utolsó 3 jegy átlaga legalább fél jeggyel jobb / rosszabb a korábbiakénál. Az átlag súlyozott (a 200%-os jegy kétszer számít); a szöveges minősítés a tanár sablonja szerinti számértékkel számít bele (alapból KT = 5, JT = 4, MT = 3, FSZ = 2), a 🔴 piros / ⚫ fekete pont és a saját pontok nem. 1–2. évfolyamon a szám csak segédszám, nem osztályzat. „–”: nem jár erre az órára (👥 csoport).') + '</p>';
      var csv = main.querySelector('#nl-acsv'); csv.disabled = false;
      csv.addEventListener('click', function () {
        csvDownload('atlagok-' + fileSafe(c.name) + '-' + f + '.csv', [[S.t('Diák')].concat(subs.map(function (s) { return s.name; }), [S.t('Összesített'), S.t('Bukásveszély')])].concat(rows.map(function (r) {
          return [r.s.full_name].concat(r.cells.map(function (x, i) { return x.st.avg == null ? '' : avgTxt(x.st, subs[i].id, c); }), [fmtAvg(r.avg), r.risks.map(function (s) { return s.name; }).join(', ')]);
        })).concat([[S.t('Osztályátlag')].concat(colAvg.map(fmtAvg))]));
      });
    }).catch(function (e) { var box = main.querySelector('#nl-aw'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- diáklap / szülői nézet: jegyek és átlagok ---------- */
  function viewSwitch(opt, on) {
    /* szülő / diák: a nézetek a felső ikonsávba kerülnek (kidNav); a tanári diáklapon helyben marad a kis nézetváltó */
    if (opt.kid && S.setSectionNav) { kidNav(opt.kid, on); return ''; }
    return '<nav class="nl-tabs nl-vsw" aria-label="' + esc(S.t('Nézet')) + '"><a class="chip' + (on === 'm' ? ' on' : '') + '" href="' + opt.self + '"' + (on === 'm' ? ' aria-current="page"' : '') + '>' + S.t('📅 Mulasztások, feljegyzések') + '</a>' +
      '<a class="chip' + (on === 'j' ? ' on' : '') + '" href="' + opt.self + '?nezet=jegyek"' + (on === 'j' ? ' aria-current="page"' : '') + '>' + S.t('🔢 Jegyek és átlagok') + '</a>' +
      (opt.tabs || []).map(function (t) { return '<a class="chip' + (on === t[2] ? ' on' : '') + '" href="' + t[0] + '"' + (on === t[2] ? ' aria-current="page"' : '') + '>' + t[1] + '</a>'; }).join('') + '</nav>';
  }
  var VWORD = { 5: [S.t('ötösök'), S.t('ötös')], 4: [S.t('négyesek'), S.t('négyes')], 3: [S.t('hármasok'), S.t('hármas')] };
  function needText(st, g, v, w) {
    var target = g - 0.5;
    if (!st.n) return S.t('Ebből a tárgyból még nincs jegyed – az első jegyed lesz az átlagod. Hajrá! 💪');
    if (r2(st.avg) >= target) return S.t('🎉 Már most megvan! Az átlagod {a}, ez {n} ({g}). Tartsd meg!', { a: fmtAvg(st.avg), g: g, n: GNAME[g] });
    if (v <= target) return S.t('Csupa {v} jegyekkel ezt nem lehet elérni – ehhez jobb jegyek kellenek. Válassz nagyobb jegyet!', { v: VWORD[v][1] });
    var n = Math.max(1, Math.ceil((target * st.w - st.sum) / (w * (v - target)) - 1e-9));
    var after = (st.sum + n * v * w) / (st.w + n * w);
    var t = S.t('Ha a következő jegyeid {v} lesznek ({w}% súllyal), akkor {n} darab kell belőlük, hogy az átlagod elérje ezt: {t}. Utána az átlagod {a} lesz – ez már {m} ({g})! 💪', { v: VWORD[v][0], w: w, n: n, t: fmtNum(target.toFixed(2)), a: fmtAvg(after), m: GNAME[g], g: g });
    if (n > 15) t += ' ' + S.t('Ez elég sok – beszéld meg a tanároddal, hogyan javíthatnál (pl. szorgalmi feladattal).');
    return t;
  }
  function gradeSheet(main, opt) {
    var p = opt.params || {}, f = validPeriod(p.f), t0 = tok;
    /* 🎨 a jelmagyarázat és „A tanár értékelési rendje” tanáronként (a jegyet adó tanár sablonja szerint) */
    var allSubs = Object.keys(opt.sub).map(function (k) { return opt.sub[k]; }).sort(function (a, b) { return huSort(a.name, b.name); }), grpsT = tplGroups(allSubs, (opt.kid && opt.kid.tnames) || opt.names);
    main.innerHTML = opt.head + viewSwitch(opt, 'j') + (opt.kid ? tplInfoHtml(grpsT, false) : '') + '<div id="nl-gleg">' + gLegend(grpsT.length > 1 ? grpsT : [{ d: grpsT[0] ? grpsT[0].d : tplBase() }]) + '</div>' +
      '<div class="nl-bar">' + periodSel('nl-sper', f) + (opt.cid ? '<button type="button" class="btn" id="nl-sgcsv" disabled>' + S.t('⬇ CSV') + '</button>' : '') + '</div>' +
      '<div id="nl-gs">' + loading() + '</div>';
    flash = '';
    main.querySelector('#nl-sper').addEventListener('change', function () { location.hash = opt.self + '?nezet=jegyek&f=' + this.value; });
    var cid0 = opt.cid || (opt.cls && opt.cls.id);
    Promise.all([fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('student_id', opt.sid); }),
      soft(q(sb.from('naplo_notes').select('student_id,subject_id,date,kind').eq('student_id', opt.sid).in('kind', ['felszereles', 'hazi']))),
      ptLoad({ student_id: opt.sid })]).then(function (r0) {
      /* ⭐ a saját pontok a kiosztó tanár sablonja szerint: ha annak sablonja még nincs betöltve, betöltjük */
      var miss = {}; (r0[2] || []).forEach(function (x) { if (x.created_by && cid0 && !CTT[cid0 + ':' + x.created_by]) miss[x.created_by] = 1; });
      return Object.keys(miss).length ? tplPrime(cid0, Object.keys(opt.sub).map(function (k) { return opt.sub[k]; }), Object.keys(miss)).then(function () { return r0; }, function () { return r0; }) : r0;
    }).then(function (r0) {
      if (t0 !== tok) return;
      var gs = r0[0], ntsA = (r0[1] || []).filter(function (n) { return inPeriod(n, f, opt.cls); }), ptsA = (r0[2] || []).filter(function (x) { return inPeriod(x, f, opt.cls); });
      var box = main.querySelector('#nl-gs');
      gs = (gs || []).filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, f, opt.cls); });
      var by = {};
      gs.forEach(function (g) { (by[g.subject_id] = by[g.subject_id] || []).push(g); });
      var subs = Object.keys(by).map(function (k) { return opt.sub[k] || { id: k, name: '?' }; }).sort(function (a, b) { return huSort(a.name, b.name); });
      /* a jelmagyarázat csak a ténylegesen látott tantárgyak tanárai szerint */
      var lg = main.querySelector('#nl-gleg'), gq = tplGroups(subs, (opt.kid && opt.kid.tnames) || opt.names); var sc1 = subs.map(function (x) { return scaleOf(x.id); }).filter(function (x, i, a) { return a.indexOf(x) === i; }); if (lg && subs.length) lg.innerHTML = gLegend(gq.length > 1 ? gq.map(function (x) { return Object.assign({}, x, { sc: sc1.length === 1 ? sc1[0] : null }); }) : [{ d: gq[0].d, sc: sc1.length === 1 ? sc1[0] : null }]);
      if (!subs.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Ebben az időszakban még nincs jegy. 🙂') + '</p>'; return; }
      var info = subs.map(function (s) {
        var l = by[s.id], ev = l.filter(function (g) { return g.kind === 'evkozi'; }).sort(byDate), st = gStats(ev), TD = tplSub(s.id), lv = showLv(st, opt.cls) ? avgLv(st, s.id, TD) : null;
        var fam = famCount({ gs: ev, nts: ntsA.filter(function (n) { return n.subject_id === s.id; }), pts: ptsA.filter(function (x) { return x.subject_id === s.id; }), d: TD, kid: !!opt.kid });
        return { s: s, ev: ev, st: st, lv: lv, sug: lv ? null : suggest(st.avg), tr: trend(ev), fam: fam, felevi: l.filter(function (g) { return g.kind === 'felevi'; })[0], evvegi: l.filter(function (g) { return g.kind === 'evvegi'; })[0] };
      });
      var av = info.filter(function (x) { return x.st.avg != null; }), all = gStats(gs);
      var tot = av.length ? av.reduce(function (a, x) { return a + r2(x.st.avg); }, 0) / av.length : null;
      function bigAvg(x, TD) {
        var hp = helperOnly(x.st, opt.cls), lvOnly = opt.kid && hp && !TD.tv.par && x.lv;
        return '<div class="nl-bigavg' + gClass(x.st.avg) + '"><b>' + (lvOnly ? esc(lvShortOf(x.lv)) : fmtAvg(x.st.avg, TD)) + '</b><small>' + (lvOnly ? S.t('szint') : S.t('átlag')) + trendHtml(x.tr) +
          (!lvOnly && x.lv ? ' → <b>' + esc(lvShortOf(x.lv)) + '</b>' : '') + (hp && !lvOnly ? '<br>' + (opt.kid ? S.t('segédszám') : S.t('segédszám, nem osztályzat')) : '') + '</small></div>';
      }
      /* 1–2. évfolyamon (osztályzat nélkül) a szülő / diák a szintet látja; a számot csak akkor, ha a tanár bekapcsolta */
      var hideTot = opt.kid && !all.n && gradeYear(opt.cls) <= 2 && gradeYear(opt.cls) > 0 && !info.some(function (x) { return tplSub(x.s.id).tv.par; });
      var famAll = famCount({ gs: gs.filter(function (g) { return g.kind === 'evkozi'; }), nts: ntsA, pts: ptsA, d: info[0] ? tplSub(info[0].s.id) : tplBase(), kid: !!opt.kid });
      box.innerHTML = '<div class="nl-tiles">' + (hideTot ? tile(all.nt, S.t('szöveges minősítés'), periodName(f), '') : tile(fmtAvg(tot), all.n ? S.t('átlag (az összes tantárgy)') : S.t('átlag – segédszám'), periodName(f), '')) +
        tile(all.dist[5], S.t('ötös 🌟'), '', all.dist[5] ? 'ok' : '') + tile(all.n, S.t('osztályzat összesen'), '', '') + '</div>' +
        (famAll.some(function (x) { return x.n; }) ? '<section class="card pad nl-famsum"><h3>' + S.t('⭐ Pontok és hiányok ({p})', { p: periodName(f) }) + '</h3>' + famList(famAll) + '</section>' : '') +
        '<div class="nl-gsubs">' + info.map(function (x) {
          var nextG = x.sug ? Math.min(5, x.sug.g + (x.sug.g < 5 ? 1 : 0)) : 5, TD = tplSub(x.s.id), showSug = !opt.kid || TD.look.sug;
          return '<section class="card pad nl-gsub" data-sub="' + x.s.id + '"><div class="nl-gsh"><h3>' + esc(x.s.name) + '</h3>' +
            (opt.canWrite && opt.canWrite(x.s.id) ? '<a class="chip" href="#/naplo/o/' + opt.cid + '/jegyek?t=' + x.s.id + '&f=' + f + '">' + S.t('✏️ Jegyek') + '</a>' : '') + '</div>' +
            '<div class="nl-gsrow">' + bigAvg(x, TD) +
            '<div class="nl-gsmeta">' + (x.lv && showSug ? '<p>' + S.t('Ha most zárnánk: {g}', { g: '<b>' + esc(lvShortOf(x.lv)) + '</b> (' + esc(tgFull(x.lv)) + ')' }) + '</p>' : x.sug && showSug ? '<p>' + S.t('Ha most zárnánk: {g} ({n})', { g: '<b>' + x.sug.g + '</b>', n: GNAME[x.sug.g] }) + (x.sug.edge ? ' <span class="badge l2">' + S.t('határeset') + '</span>' : '') + '</p>' : x.sug || x.lv ? '' : '<p class="muted">' + S.t('Még nincs osztályzat.') + '</p>') +
            (x.felevi || x.evvegi ? '<p>' + (x.felevi ? S.t('Félévi: ') + gChip(x.felevi, false) + ' ' : '') + (x.evvegi ? S.t('Év végi: ') + gChip(x.evvegi, false) : '') + '</p>' : '') +
            (x.st.n ? '<p class="muted">' + S.t('{n} osztályzat · ötös: {a}, négyes: {b}, hármas: {c}, kettes: {d}, egyes: {e}', { n: x.st.n, a: x.st.dist[5], b: x.st.dist[4], c: x.st.dist[3], d: x.st.dist[2], e: x.st.dist[1] }) + '</p>' : '') +
            (x.st.nt ? '<p class="muted">' + S.t('{n} szöveges minősítés (az átlagban a tanár megfeleltetése szerint)', { n: x.st.nt }) + '</p>' : '') +
            (famList(x.fam) ? '<div class="nl-gsfam"><b>' + S.t('⭐ Pontok, hiányok:') + '</b>' + famList(x.fam) + '</div>' : '') + '</div></div>' +
            '<div class="nl-gchips nl-gline" aria-label="' + esc(S.t('Jegyek időrendben')) + '">' + x.ev.map(function (g) { return gChip(g, false); }).join('') + '</div>' +
            (x.ev.length ? '<details class="nl-gdet"><summary>' + S.t('🕘 Idővonal ({n} jegy)', { n: x.ev.length }) + '</summary><ul class="nl-gtline">' + x.ev.slice().reverse().map(function (g) {
              return '<li>' + gChip(g, false) + '<span class="nl-gtl"><b>' + esc(catLabel(g.category, tplOf(g))) + '</b>' + (g.kind === 'evkozi' && g.value && g.weight !== 100 ? ' <span class="badge' + (g.weight >= 200 ? ' l3' : '') + '">' + S.t('{w}% súly', { w: g.weight }) + '</span>' : '') +
                ' <small class="muted">' + huDate(g.date) + '</small>' + (g.topic ? '<br><span class="nl-nb">' + esc(g.topic) + '</span>' : '') + '</span></li>';
            }).join('') + '</ul></details>' : '') +
            (x.st.n ? '<details class="nl-calc"><summary>' + S.t('🎯 Mi kell a jobb jegyhez?') + '</summary><div class="nl-calcf">' +
              '<label class="nl-f nl-sm"><span>' + S.t('Ezt szeretném') + '</span><select data-c="g">' + [2, 3, 4, 5].map(function (v) { return '<option value="' + v + '"' + (v === nextG ? ' selected' : '') + '>' + S.t('{g} ({n}) – átlag {t}', { g: v, n: GNAME[v], t: fmtNum((v - 0.5).toFixed(2)) }) + '</option>'; }).join('') + '</select></label>' +
              '<label class="nl-f nl-sm"><span>' + S.t('A következő jegyeim') + '</span><select data-c="v">' + [5, 4, 3].map(function (v) { return '<option value="' + v + '">' + VWORD[v][0] + '</option>'; }).join('') + '</select></label>' +
              '<label class="nl-f nl-sm"><span>' + S.t('Súly') + '</span><select data-c="w">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === 100 ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select></label></div>' +
              '<p class="nl-calcr" aria-live="polite"></p></details>' : '') + '</section>';
        }).join('') + '</div>' +
        '<p class="muted nl-legend">' + S.t('Az átlag súlyozott: a 200%-os (dupla) jegy kétszer annyit számít. A szöveges minősítés a tanár megfeleltetése szerint számít bele (pl. K = 5, J = 4), a pontok nem. A „Ha most zárnánk” csak becslés – a félévi és az év végi jegyet a tanár adja.') + '</p>';
      [].forEach.call(box.querySelectorAll('.nl-calc'), function (d) {
        var x = info.filter(function (i) { return i.s.id === d.closest('.nl-gsub').getAttribute('data-sub'); })[0];
        function upd() { d.querySelector('.nl-calcr').textContent = needText(x.st, +d.querySelector('[data-c=g]').value, +d.querySelector('[data-c=v]').value, +d.querySelector('[data-c=w]').value); }
        d.addEventListener('change', upd); upd();
      });
      var csv = main.querySelector('#nl-sgcsv');
      if (csv) {
        csv.disabled = false;
        csv.addEventListener('click', function () {
          var rows = [[S.t('Tantárgy'), S.t('Dátum'), S.t('Fajta'), S.t('Típus'), S.t('Súly (%)'), S.t('Jegy'), S.t('Téma')]];
          info.forEach(function (x) {
            x.ev.concat([x.felevi, x.evvegi].filter(Boolean)).forEach(function (g) {
              rows.push([x.s.name, g.date, g.kind === 'evkozi' ? S.t('évközi') : TERM[g.kind], g.kind === 'evkozi' ? catName(g.category, tplOf(g)) : '', g.kind === 'evkozi' ? g.weight : '', g.value || tgFull(g.text_grade), g.topic || '']);
            });
          });
          rows.push([]); rows.push([S.t('Tantárgy'), S.t('Átlag'), S.t('Javasolt'), S.t('Félévi'), S.t('Év végi')]);
          var fk = famKeys(info.map(function (x) { return x.fam; }));
          rows[rows.length - 1] = rows[rows.length - 1].concat(fk.map(function (x) { return x.l; }));
          info.forEach(function (x) { rows.push([x.s.name, avgTxt(x.st, x.s.id, opt.cls), x.lv ? lvShortOf(x.lv) : x.sug ? x.sug.g : '', x.felevi ? gText(x.felevi) : '', x.evvegi ? gText(x.evvegi) : ''].concat(famVals(fk, x.fam))); });
          csvDownload('jegyek-' + fileSafe(opt.name) + '-' + f + '.csv', rows);
        });
      }
    }).catch(function (e) { var b = main.querySelector('#nl-gs'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ================= diáklap (tanárnak) és szülői / diák nézet ================= */
  function pageSheet(main, opt) {
    /* opt: { sid, head (html), names, sub (map), canJu(subject_id), canWrite(subject_id), cid (tanárnál), params, crumbBase, cls } */
    var p = opt.params || {}, t0 = tok;
    if (p.nezet === 'jegyek') { gradeSheet(main, opt); return; }
    var per = p.idoszak || (p.tol || p.ig ? 'egyedi' : 'tanev');
    var from = /^\d{4}-\d{2}-\d{2}$/.test(p.tol || '') ? p.tol : '', to = /^\d{4}-\d{2}-\d{2}$/.test(p.ig || '') ? p.ig : '';
    var td = today();
    if (per === 'ho') { from = td.slice(0, 8) + '01'; to = td; }
    else if (per === '30') { from = isoDate(new Date(Date.now() - 30 * 864e5)); to = td; }
    else if (per === 'tanev') { from = schoolYearStart(); to = ''; }
    var fs = UUID.test(p.t || '') ? p.t : '';
    var subs = Object.keys(opt.sub).map(function (k) { return opt.sub[k]; }).sort(function (a, b) { return huSort(a.name, b.name); });
    main.innerHTML = opt.head + viewSwitch(opt, 'm') +
      '<form class="nl-bar nl-filter" id="nl-ff"><label class="nl-f nl-sm"><span>' + S.t('Időszak') + '</span><select id="nl-per">' +
      [['tanev', S.t('ez a tanév')], ['ho', S.t('ez a hónap')], ['30', S.t('utolsó 30 nap')], ['mind', S.t('minden')], ['egyedi', S.t('egyedi…')]].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === per ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="nl-f nl-sm nl-cust"' + (per === 'egyedi' ? '' : ' hidden') + '><span>' + S.t('ettől') + '</span><input type="date" id="nl-from" value="' + from + '"></label>' +
      '<label class="nl-f nl-sm nl-cust"' + (per === 'egyedi' ? '' : ' hidden') + '><span>' + S.t('eddig') + '</span><input type="date" id="nl-to" value="' + to + '"></label>' +
      '<label class="nl-f nl-sm"' + (subs.length <= 1 ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select id="nl-fsub"><option value="">' + S.t('mind') + '</option>' + subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === fs ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
      (opt.cid ? '<button type="button" class="btn" id="nl-scsv" disabled>' + S.t('⬇ CSV') + '</button>' : '') + '</form>' +
      '<div id="nl-sum2">' + loading() + '</div><div id="nl-pts2"></div><div id="nl-tl"></div>';
    flash = '';
    var ff = main.querySelector('#nl-ff');
    function apply() {
      var pv = ff.querySelector('#nl-per').value, base = opt.self + '?idoszak=' + pv;
      if (pv === 'egyedi') {
        [].forEach.call(ff.querySelectorAll('.nl-cust'), function (l) { l.hidden = false; });
        var a = ff.querySelector('#nl-from').value, b = ff.querySelector('#nl-to').value;
        if (a) base += '&tol=' + a; if (b) base += '&ig=' + b;
      }
      var s = ff.querySelector('#nl-fsub').value; if (s) base += '&t=' + s;
      if (pv === 'egyedi' && !ff.querySelector('#nl-from').value && !ff.querySelector('#nl-to').value) return;
      location.hash = base;
    }
    ff.addEventListener('change', apply);
    ff.addEventListener('submit', function (ev) { ev.preventDefault(); apply(); });
    function filt(x) { if (from) x = x.gte('date', from); if (to) x = x.lte('date', to); if (fs) x = x.eq('subject_id', fs); return x; }
    function ptsBox(gs, nts, pts) {
      function redraw(np, open) { redraw.open = !!open; pts = np; ptsBoxFor(main, opt, gs, nts, pts, redraw); }
      redraw(pts, false);
    }
    Promise.all([
      q(filt(sb.from('naplo_attendance').select('lesson_id,subject_id,date,status,late_minutes,justification,updated_at').eq('student_id', opt.sid).neq('status', 'jelen'))),
      q(filt(sb.from('naplo_notes').select('id,lesson_id,class_id,subject_id,date,kind,body,created_by,created_at').eq('student_id', opt.sid))),
      /* ⭐ számolt dolgok: piros / fekete pont (jegyként) és a saját pontok */
      soft(q(filt(sb.from('naplo_grades').select('id,student_id,subject_id,date,kind,text_grade,created_by').eq('student_id', opt.sid).in('text_grade', ['piros_pont', 'fekete_pont'])))),
      ptLoad({ student_id: opt.sid, from: from, to: to, subject_id: fs })
    ]).then(function (r) {
      var att = r[0] || [], nts = r[1] || [], ids = {};
      ptsBox(r[2] || [], nts, r[3] || []);
      att.concat(nts).forEach(function (x) { ids[x.lesson_id] = 1; });
      var lids = Object.keys(ids);
      return (lids.length ? q(sb.from('naplo_lessons').select('id,period,topic').in('id', lids)) : Promise.resolve([])).then(function (ls) {
        if (t0 !== tok) return;
        var L = {}; (ls || []).forEach(function (l) { L[l.id] = l; });
        var o = summarize(att, nts);
        main.querySelector('#nl-sum2').innerHTML = '<div class="nl-tiles">' +
          tile(o.ora, S.t('hiányzott óra'), o.ora ? S.t('{a} igazolt · {b} igazolatlan · {c} vár', { a: o.igazolt, b: o.igazolatlan, c: o.varakozik }) : '', o.igazolatlan ? 'bad' : '') +
          tile(o.keses, S.t('késés'), o.keses ? S.t('összesen {m} perc', { m: o.perc }) : '', '') +
          tile(o.felszereles, S.t('felszerelés hiányzott'), '', o.felszereles ? 'warn' : '') +
          tile(o.hazi, S.t('házi feladat hiányzott'), '', o.hazi ? 'warn' : '') +
          tile(o.dicseret, S.t('dicséret'), '', o.dicseret ? 'ok' : '') +
          tile(o.figyelmeztetes, S.t('figyelmeztetés'), '', o.figyelmeztetes ? 'bad' : '') +
          (o.felmentes || o.egyeb ? tile(o.felmentes + o.egyeb, S.t('egyéb / felmentés'), '', '') : '') + '</div>';
        var items = [];
        att.forEach(function (a) { items.push({ d: a.date, p: (L[a.lesson_id] || {}).period || 0, t: 0, a: a, l: L[a.lesson_id] }); });
        nts.forEach(function (n) { items.push({ d: n.date, p: (L[n.lesson_id] || {}).period || 0, t: 1, n: n, l: L[n.lesson_id] }); });
        items.sort(function (x, y) { return x.d === y.d ? (x.p === y.p ? x.t - y.t : y.p - x.p) : x.d < y.d ? 1 : -1; });
        var tl = main.querySelector('#nl-tl'), last = '';
        tl.innerHTML = items.length ? '<h2 class="nl-h2">' + S.t('🕘 Idővonal') + '</h2><ul class="nl-tline">' + items.map(function (it) {
          var head = it.d !== last; last = it.d;
          var sub = opt.sub[(it.a || it.n).subject_id], lbl = (it.p ? it.p + '. ' + S.t('óra') + ' · ' : '') + (sub ? esc(sub.name) : '');
          var body;
          if (it.a) {
            var a = it.a, ju = a.justification || 'varakozik';
            body = '<span class="nl-ev ' + (a.status === 'hianyzik' ? 'ev-h' : 'ev-k') + '">' + (a.status === 'hianyzik' ? '✖ ' + S.t('Hiányzott') : '⏱ ' + S.t('Késett {m} percet', { m: a.late_minutes })) + '</span> ' +
              (opt.canJu && opt.canJu(a.subject_id) ? '<select class="nl-jusel" data-l="' + a.lesson_id + '" aria-label="' + esc(S.t('Igazolás')) + '">' + ['varakozik', 'igazolt', 'igazolatlan'].map(function (j) { return '<option value="' + j + '"' + (j === ju ? ' selected' : '') + '>' + JU[j] + '</option>'; }).join('') + '</select>'
                : '<span class="badge ' + (ju === 'igazolt' ? 'l1' : ju === 'igazolatlan' ? 'l3' : 'l2') + '">' + JU[ju] + '</span>');
          } else {
            body = noteSpan(it.n) + (it.n.body ? ' <span class="nl-nb">' + esc(it.n.body) + '</span>' : '');
          }
          return (head ? '<li class="nl-day">' + huDate(it.d) + ' ' + esc(huDay(it.d)) + '</li>' : '') +
            '<li class="nl-ti"><span class="nl-tl-l">' + lbl + (it.l && it.l.topic ? ' <small class="muted">– ' + esc(it.l.topic) + '</small>' : '') + '</span><span class="nl-tl-b">' + body + '</span></li>';
        }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Ebben az időszakban nincs mulasztás vagy feljegyzés. 🎉') + '</p>';
        [].forEach.call(tl.querySelectorAll('.nl-jusel'), function (sel) {
          sel.addEventListener('change', function () {
            sel.disabled = true;
            q(sb.from('naplo_attendance').update({ justification: sel.value }).eq('lesson_id', sel.getAttribute('data-l')).eq('student_id', opt.sid).select('lesson_id')).then(function (x) {
              if (!x || !x.length) throw { code: '42501' };
              sel.disabled = false; flash = S.t('✔ Igazolás mentve.'); route(main, opt.seg, opt.params);
            }).catch(function (e) { sel.disabled = false; say(errText(e)); });
          });
        });
        var csv = main.querySelector('#nl-scsv');
        if (csv) {
          csv.disabled = false;
          csv.addEventListener('click', function () {
            var rows = [[S.t('Dátum'), S.t('Óra'), S.t('Tantárgy'), S.t('Téma'), S.t('Típus'), S.t('Részlet'), S.t('Igazolás')]];
            items.slice().reverse().forEach(function (it) {
              var sub = opt.sub[(it.a || it.n).subject_id];
              if (it.a) rows.push([it.d, it.p || '', sub ? sub.name : '', it.l && it.l.topic || '', ST[it.a.status], it.a.status === 'keses' ? S.t('{m} perc', { m: it.a.late_minutes }) : '', JU[it.a.justification || 'varakozik']]);
              else rows.push([it.d, it.p || '', sub ? sub.name : '', it.l && it.l.topic || '', noteLabel(it.n).replace(/^\S+\s/, ''), it.n.body || '', '']);
            });
            rows.push([]);
            rows.push([S.t('Összesítő')]);
            SUMCOLS.forEach(function (k) { rows.push([k[1], o[k[0]]]); });
            csvDownload('diaklap-' + fileSafe(opt.name) + '-' + (from || 'kezdettol') + '-' + (to || td) + '.csv', rows);
          });
        }
      });
    }).catch(function (e) { var b = main.querySelector('#nl-sum2'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }
  /* a diák adatlapján: ⭐ pontok és hiányok (a tanár leírásával), tanárnál ±1 a saját pontokhoz */
  function ptsBoxFor(main, opt, gs, nts, pts, redraw) {
    var box = main.querySelector('#nl-pts2'); if (!box) return;
    var cid = opt.cid || (opt.cls && opt.cls.id), mineD = opt.cid ? tplMe(cid) : null;
    var fam = famCount({ gs: gs, nts: nts, pts: pts, d: mineD || (Object.keys(opt.sub)[0] ? tplSub(Object.keys(opt.sub)[0]) : tplBase()), kid: !!opt.kid });
    var subs = opt.cid && opt.canWrite ? Object.keys(opt.sub).map(function (k) { return opt.sub[k]; }).filter(function (x) { return opt.canWrite(x.id); }).sort(function (a, b) { return huSort(a.name, b.name); }) : [];
    var canEd = !!(mineD && subs.length && (mineD.pts.length || true));
    var has = fam.some(function (x) { return x.n; });
    if (!has && !canEd) { box.innerHTML = ''; return; }
    var ps = S.store.get('naplo.ptsub', '') || '', cur = subs.some(function (x) { return x.id === ps; }) ? ps : subs[0] ? subs[0].id : '';
    box.innerHTML = '<section class="card pad nl-famsum"><h3>' + S.t('⭐ Pontok és hiányok') + '</h3>' + (has ? famList(fam) : '<p class="muted">' + S.t('Ebben az időszakban nincs pont vagy hiány.') + '</p>') +
      (canEd ? '<details class="nl-pted2"' + (has ? '' : ' open') + '><summary>' + S.t('⭐ Saját pont adása / elvétele') + '</summary><label class="nl-f nl-sm"' + (subs.length <= 1 ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select class="nl-ptsub">' + subs.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label><div class="nl-ptbox"></div></details>' : '') + '</section>';
    if (!canEd) return;
    var det = box.querySelector('.nl-pted2'), sel = box.querySelector('.nl-ptsub');
    function ed() {
      var pb = box.querySelector('.nl-ptbox'), nb = pb.cloneNode(false); pb.parentNode.replaceChild(nb, pb);
      ptEditor(nb, { cid: cid, sid: sel.value, stu: { id: opt.sid, full_name: opt.name }, d: mineD, list: pts.filter(function (x) { return x.subject_id === sel.value; }), onChange: function (l) {
        var keep = pts.filter(function (x) { return x.subject_id !== sel.value; }); redraw(keep.concat(l), true);
      } });
    }
    sel.addEventListener('change', function () { S.store.set('naplo.ptsub', sel.value); ed(); });
    ed();
    if (det && redraw.open) det.open = true;
  }
  function tile(n, l, sub, cls) { return '<div class="card nl-tile' + (cls ? ' t-' + cls : '') + '"><b>' + n + '</b><span>' + l + '</span>' + (sub ? '<small class="muted">' + sub + '</small>' : '') + '</div>'; }

  function pageStudentT(main, ctx, sid, params, seg) {
    var s = ctx.stu[sid];
    if (!s) { main.innerHTML = classHead(ctx, '') + '<p class="card pad">' + S.t('Ez a diák nincs az osztályban.') + '</p>'; return; }
    pageSheet(main, {
      sid: sid, name: s.full_name, cid: ctx.cls.id, cls: ctx.cls, sub: ctx.sub, params: params, seg: seg, canWrite: ctx.canWrite, names: ctx.names,
      self: '#/naplo/o/' + ctx.cls.id + '/diak/' + sid,
      canJu: function (subId) { return ctx.canWrite(subId); },
      head: classHead(ctx, '', [[S.t('Diákok'), '#/naplo/o/' + ctx.cls.id + '/diakok'], [s.full_name]]) + '<div class="nl-top"><h2 class="nl-h2">📄 ' + esc(s.full_name) + (s.active ? '' : ' <small class="muted">' + S.t('(már nem jár az osztályba)') + '</small>') + '</h2>' +
        (ctx.cls.archived ? '' : '<a class="btn" href="#/naplo/o/' + ctx.cls.id + '/uzenet/uj?diak=' + sid + '">' + S.t('✉️ Üzenet a szülőknek') + '</a>') + '</div>'
    });
  }
  function pageParent(main, sid, params, seg) {
    kidPage(main, sid, '', function (k, head) {
      pageSheet(main, {
        sid: sid, name: k.s.full_name, sub: k.sub, cls: k.c, params: params, seg: seg, self: k.self, tabs: kidTabs(k), kid: k,
        head: head + '<p class="muted">' + (k.parent ? S.t('Csak olvasható nézet: a mulasztások, a tanári feljegyzések és a jegyek. Hiányzást a „📨 Igazolások” fülön igazolhatsz, a tanárnak az „✉️ Üzenetek” fülön írhatsz.') : S.t('Csak olvasható nézet: a mulasztásaid, a tanári feljegyzések és a jegyeid.')) + '</p>' +
          '<details class="nl-more2"><summary class="muted">' + S.t('🔗 Kapcsolat bontása') + '</summary><p class="muted">' + S.t('Ha bontod, többé nem látod ezt a diákot (új kóddal újra kapcsolódhatsz).') + '</p><p><button type="button" class="btn nl-danger" id="nl-unl">' + S.t('🔗 Kapcsolat bontása') + '</button></p></details>'
      });
      var u = main.querySelector('#nl-unl');
      if (u) u.addEventListener('click', function () {
        ask(S.t('Biztosan bontod a kapcsolatot?'), { danger: true, ok: S.t('🔗 Igen, bontom') }).then(function (ok) {
          if (ok) q(sb.from('naplo_links').delete().eq('student_id', sid).eq('user_id', me.id)).then(function () { flash = S.t('A kapcsolat bontva.'); location.hash = '#/naplo'; }, function (e) { say(errText(e)); });
        });
      });
    });
  }

  /* ================= ✉️ üzenetek és 📨 szülői igazolások (4. kör, supabase/naplo-3.sql) ================= */
  var MSG_MAX = 2000;
  var EXR = [['betegseg', S.t('🤒 Betegség')], ['orvosi', S.t('🩺 Orvosi vizsgálat')], ['csaladi', S.t('👪 Családi ok')], ['egyeb', S.t('✏️ Egyéb')]];
  var EXRM = {}; EXR.forEach(function (x) { EXRM[x[0]] = x[1]; });
  var EXS = { bekuldve: S.t('⏳ Elbírálásra vár'), elfogadva: S.t('✔ Elfogadva'), elutasitva: S.t('✖ Elutasítva'), visszavonva: S.t('↩ Visszavonva') };
  var EXSC = { bekuldve: 'l2', elfogadva: 'l1', elutasitva: 'l3', visszavonva: '' };
  var TICON = { diak: '👪', osztaly: '📢', csoport: '👥', tanari: '👩‍🏫' };
  function isBc(t) { return t.kind === 'osztaly' || t.kind === 'csoport'; }   /* kör- vagy csoportüzenet (egy tanár → sok szülő) */
  function soft(p) { return p ? p.then(null, function () { return null; }) : Promise.resolve(null); }
  function nlBody(t) { return esc(t || '').replace(/\n/g, '<br>'); }
  function ms(ts) { var d = new Date(ts).getTime(); return isNaN(d) ? 0 : d; }
  function ago(ts) {
    var d = new Date(ts); if (isNaN(d)) return '';
    return isoDate(d) === today() ? S.t('ma {t}', { t: pad(d.getHours()) + ':' + pad(d.getMinutes()) }) : huTime(ts);
  }
  function weekStart() { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoDate(d); }
  function shortDay(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? p[1] + '. ' + p[2] + '. ' + huDay(iso) : ''; }
  function dRange(a, b) { return a === b ? huDate(a) : huDate(a) + ' – ' + huDate(b); }
  function unreadIdx(rows) {
    var m = { th: {}, stu: {}, bc: {}, n: 0 };
    (rows || []).forEach(function (r) {
      m.th[r.thread_id] = r.unread; m.n += r.unread;
      if (r.kind === 'osztaly' || (r.kind === 'csoport' && !r.student_id)) m.bc[r.class_id] = (m.bc[r.class_id] || 0) + r.unread;
      else if (r.student_id) m.stu[r.student_id] = (m.stu[r.student_id] || 0) + r.unread;
    });
    return m;
  }
  function threadLi(t, n, href, label) {
    return '<li><a class="card nl-thr' + (n ? ' unread' : '') + '" href="' + href + '"><span class="nl-thi" aria-hidden="true">' + (t.reply_to ? '↩' : TICON[t.kind] || '✉️') + '</span>' +
      '<span class="nl-tht"><b>' + esc(t.subject) + '</b><small class="muted">' + esc(label) + ' · ' + ago(t.last_at) + (t.msg_count > 1 ? ' · ' + S.t('{n} üzenet', { n: t.msg_count }) : '') + '</small></span>' +
      (n ? '<span class="nl-unb" aria-label="' + esc(S.t('{n} olvasatlan', { n: n })) + '">' + n + '</span>' : '') + '</a></li>';
  }
  function counter(root) {
    var ta = root.querySelector('#nl-cb'), out = root.querySelector('#nl-cc'); if (!ta || !out) return;
    function u() { out.textContent = S.t('{a} / {b} karakter', { a: ta.value.length, b: MSG_MAX }); out.classList.toggle('nl-near', ta.value.length > MSG_MAX - 150); }
    ta.addEventListener('input', u); u();
  }
  function ctrlEnter(form) {
    form.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey) && ev.target.tagName === 'TEXTAREA') { ev.preventDefault(); if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true })); }
    });
  }
  function msgField(label, rows, ph) {
    return '<label class="nl-f"><span>' + label + '</span><textarea id="nl-cb" rows="' + rows + '" maxlength="' + MSG_MAX + '" placeholder="' + esc(ph || '') + '"></textarea></label>' +
      '<div class="nl-cbar"><small class="muted nl-cc" id="nl-cc" aria-live="polite"></small><small class="muted nl-kbh">' + S.t('Ctrl+Enter: küldés') + '</small></div>';
  }
  function whoOpt(name, val, on, icon, title, sub) {
    return '<label class="nl-wo"><input type="radio" name="' + name + '" value="' + esc(val) + '"' + (on ? ' checked' : '') + '><span class="nl-woi" aria-hidden="true">' + icon + '</span><span class="nl-wot"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></label>';
  }
  function radioVal(root, name) { var r = root.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }

  /* ---------- 📷 kép az üzenetekben (14. kör, supabase/naplo-14.sql) ----------
   * Csatolás: Ctrl+V (képernyőkép, másolt kép), húzás, vagy 📎 fájlválasztó (telefonon kamera is); üzenetenként
   * legfeljebb 4 kép. A böngésző kicsinyít (hosszabb oldal ≤ 1600 px) és tömörít (WebP, ennek híján JPEG, ≈ 350 KB),
   * a képet base64 szövegként a naplo_message_images táblába írjuk (az üzenet elküldése után, a saját üzenethez).
   * Megjelenítés: bélyegkép (a kép adata csak akkor töltődik le, amikor a képernyőre ér), kattintásra nagy nézet.
   * A naplo-14.sql nélkül az üzenet ugyanúgy elmegy, csak kép nélkül (a 📎 ezt jelzi). */
  var IMSEL = 'id,message_id,mime,bytes,width,height,created_at';
  var IMG_MAX = 4, IMG_SIDE = 1600, IMG_GOAL = 350 * 1024, IMG_HARD = 490 * 1024, IMG_BODY = '📷';
  var imgOk = null;   /* null: még nem tudjuk; false: nincs naplo_message_images tábla (naplo-14.sql) */
  var IMGC = {};      /* letöltött képek: id → data: URL */
  var NO14IMG = S.t('📷 A képküldéshez az adatbázist bővíteni kell (supabase/naplo-14.sql) – szólj a napló üzemeltetőjének. A szöveges üzenet addig is rendben elmegy.');
  function imgMissing(e) { var m = (e && (e.message || '')) + ' ' + (e && e.code || ''); return /naplo_message_images|42P01|PGRST205|schema cache/.test(m); }
  function kb(n) { return n >= 1048576 ? fmtNum((n / 1048576).toFixed(1)) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
  function b64Bytes(b) { return Math.floor(b.length * 3 / 4) - (/==$/.test(b) ? 2 : /=$/.test(b) ? 1 : 0); }
  /* a kép betöltése (createImageBitmap, ennek híján <img>) */
  function imgDecode(file) {
    if (window.createImageBitmap) return createImageBitmap(file).then(null, function () { return viaTag(); });
    return viaTag();
    function viaTag() {
      return new Promise(function (res, rej) {
        var u = URL.createObjectURL(file), im = new Image();
        im.onload = function () { res(im); setTimeout(function () { URL.revokeObjectURL(u); }, 0); };
        im.onerror = function () { URL.revokeObjectURL(u); rej(new Error('kep_nem_olvashato')); };
        im.src = u;
      });
    }
  }
  /* kicsinyítés és tömörítés: { mime, data (base64), url (data: URL), w, h, bytes } */
  function imgShrink(file) {
    return imgDecode(file).then(function (src) {
      var w0 = src.width || src.naturalWidth, h0 = src.height || src.naturalHeight;
      if (!w0 || !h0) throw new Error('kep_nem_olvashato');
      var cv = document.createElement('canvas'), cx = cv.getContext('2d'), side = IMG_SIDE, out = null;
      var webp = (function () { try { var t = document.createElement('canvas'); t.width = t.height = 2; return t.toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (e) { return false; } })();
      var mime = webp ? 'image/webp' : 'image/jpeg', qs = [0.82, 0.72, 0.62, 0.52, 0.42];
      for (var round = 0; round < 4 && !out; round++) {
        var sc = Math.min(1, side / Math.max(w0, h0)), w = Math.max(1, Math.round(w0 * sc)), h = Math.max(1, Math.round(h0 * sc));
        cv.width = w; cv.height = h;
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h);   /* az átlátszó rész fehér (a JPEG-nek nincs átlátszósága) */
        cx.imageSmoothingQuality = 'high'; cx.drawImage(src, 0, 0, w, h);
        var best = null;
        for (var i = 0; i < qs.length; i++) {
          var url = cv.toDataURL(mime, qs[i]), b = url.slice(url.indexOf(',') + 1), n = b64Bytes(b);
          if (url.indexOf('data:' + mime) !== 0) { mime = 'image/jpeg'; url = cv.toDataURL(mime, qs[i]); b = url.slice(url.indexOf(',') + 1); n = b64Bytes(b); }
          best = { mime: mime, data: b, url: url, w: w, h: h, bytes: n };
          if (n <= IMG_GOAL) break;
        }
        if (best.bytes <= IMG_HARD) out = best; else side = Math.round(Math.max(w, h) * 0.75);
      }
      if (src.close) try { src.close(); } catch (e) { /* */ }
      if (!out) throw new Error('kep_tul_nagy');
      return out;
    });
  }
  /* 📎 csatoló a beíró mezőhöz: a form #nl-cb mezője alá kerül; { list(), busy(), clear(), count() } */
  function imgPicker(form, onChange) {
    var ta = form.querySelector('#nl-cb'); if (!ta) return null;
    var bar = ta.closest('label') || ta, items = [], seq = 0;
    var box = document.createElement('div'); box.className = 'nl-imgatt';
    box.innerHTML = '<div class="nl-attbar"><button type="button" class="btn sm nl-attb" aria-describedby="nl-atth">' + S.t('📎 Kép csatolása') + '</button>' +
      '<input type="file" accept="image/*" multiple hidden class="nl-attf" aria-label="' + esc(S.t('Kép kiválasztása')) + '">' +
      '<small class="muted" id="nl-atth">' + S.t('vagy Ctrl+V a vágólapról (képernyőkép), vagy húzd ide · legfeljebb 4 kép') + '</small></div>' +
      '<ul class="nl-attl" aria-label="' + esc(S.t('Csatolt képek')) + '"></ul><p class="nl-msg" role="status" aria-live="polite"></p>';
    var cbar = form.querySelector('.nl-cbar');
    (cbar && cbar.parentNode === bar.parentNode ? cbar : bar).insertAdjacentElement('afterend', box);
    var list = box.querySelector('.nl-attl'), inp = box.querySelector('.nl-attf'), msg = box.querySelector('.nl-msg');
    function say(t, ok) { msg.textContent = t || ''; msg.className = 'nl-msg' + (t ? ok ? ' ok' : ' bad' : ''); }
    function paint() {
      list.innerHTML = items.map(function (it) {
        return '<li class="nl-atti' + (it.st === 'busy' ? ' busy' : '') + '" data-k="' + it.k + '">' + (it.r ? '<img src="' + it.r.url + '" alt="">' : '<span class="spin" aria-hidden="true"></span>') +
          '<small>' + (it.r ? esc(kb(it.r.bytes)) : esc(S.t('tömörítés…'))) + '</small>' +
          '<button type="button" class="nl-attx" data-x="' + it.k + '" aria-label="' + esc(S.t('Kép eltávolítása')) + '" title="' + esc(S.t('Kép eltávolítása')) + '">✕</button></li>';
      }).join('');
      list.hidden = !items.length;
      if (onChange) onChange();
    }
    function probe() {
      if (imgOk !== null) return Promise.resolve(imgOk);
      return q(sb.from('naplo_message_images').select('id').limit(1)).then(function () { imgOk = true; return true; }, function (e) { if (imgMissing(e)) imgOk = false; return imgOk !== false; });
    }
    function add(files) {
      files = [].filter.call(files || [], function (f) { return f && /^image\//.test(f.type || ''); });
      if (!files.length) return false;
      probe().then(function (ok) {
        if (!ok) { say(NO14IMG); return; }
        var room = IMG_MAX - items.length;
        if (room <= 0) { say(S.t('Egy üzenethez legfeljebb 4 kép csatolható.')); return; }
        if (files.length > room) say(S.t('Egy üzenethez legfeljebb 4 kép csatolható – az első {n} került be.', { n: room })); else say('');
        files.slice(0, room).forEach(function (f) {
          var it = { k: ++seq, st: 'busy', r: null }; items.push(it);
          imgShrink(f).then(function (r) { it.r = r; it.st = 'ok'; paint(); }, function (e) {
            items = items.filter(function (x) { return x !== it; }); paint();
            say(/kep_tul_nagy/.test(String(e && e.message)) ? S.t('Ezt a képet nem sikerült 500 KB alá tömöríteni.') : S.t('Ezt a fájlt nem tudom képként megnyitni (pl. HEIC vagy sérült fájl). Próbáld képernyőképpel vagy JPEG / PNG fájllal.'));
          });
        });
        paint();
      });
      return true;
    }
    box.querySelector('.nl-attb').addEventListener('click', function () { inp.click(); });
    inp.addEventListener('change', function () { add(inp.files); inp.value = ''; });
    list.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-x]'); if (!b) return;
      var k = +b.getAttribute('data-x'); items = items.filter(function (x) { return x.k !== k; }); say(''); paint(); ta.focus();
    });
    /* Ctrl+V: ha a vágólapon kép van (és nincs mellette szöveg – pl. Excelből másolt cellák képe), csatoljuk */
    form.addEventListener('paste', function (ev) {
      var cd = ev.clipboardData; if (!cd) return;
      var txt = cd.getData && cd.getData('text/plain'), fs = [];
      [].forEach.call(cd.items || [], function (x) { if (x.kind === 'file' && /^image\//.test(x.type)) { var f = x.getAsFile(); if (f) fs.push(f); } });
      if (!fs.length && cd.files) fs = [].slice.call(cd.files);
      if (fs.length && !(txt && txt.trim()) && add(fs)) ev.preventDefault();
    });
    var dz = 0;
    form.addEventListener('dragenter', function (ev) { if (hasFiles(ev)) { dz++; form.classList.add('nl-drop'); } });
    form.addEventListener('dragleave', function () { if (dz && !--dz) form.classList.remove('nl-drop'); });
    form.addEventListener('dragover', function (ev) { if (hasFiles(ev)) { ev.preventDefault(); if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy'; } });
    form.addEventListener('drop', function (ev) {
      dz = 0; form.classList.remove('nl-drop');
      if (!hasFiles(ev)) return;
      ev.preventDefault(); if (!add(ev.dataTransfer.files)) say(S.t('Csak képet lehet csatolni.'));
    });
    function hasFiles(ev) { var t = ev.dataTransfer && ev.dataTransfer.types; return !!t && [].indexOf.call(t, 'Files') >= 0; }
    paint();
    return {
      list: function () { return items.filter(function (x) { return x.r; }).map(function (x) { return x.r; }); },
      busy: function () { return items.some(function (x) { return x.st === 'busy'; }); },
      count: function () { return items.length; },
      clear: function () { items = []; say(''); paint(); },
      say: say
    };
  }
  /* a kész képek feltöltése egy (saját, most küldött) üzenethez; { n: feltöltött, err: hiba | null } */
  function imgUpload(mid, list) {
    var n = 0;
    return list.reduce(function (p, r) {
      return p.then(function () {
        return q(sb.from('naplo_message_images').insert({ message_id: mid, mime: r.mime, data: r.data, width: r.w, height: r.h }).select('id')).then(function () { n++; });
      });
    }, Promise.resolve()).then(function () { return { n: n, err: null }; }, function (e) { if (imgMissing(e)) imgOk = false; return { n: n, err: e }; });
  }
  function imgErrText(e) {
    var m = String((e && e.message) || '');
    return imgMissing(e) ? NO14IMG : /tul_sok_kep/.test(m) ? S.t('Egy üzenethez legfeljebb 4 kép csatolható.') : /tul_nagy_kep/.test(m) ? S.t('A kép túl nagy (legfeljebb 500 KB).') :
      /lejart_kep/.test(m) ? S.t('Képet csak az elküldés utáni 10 percben lehet csatolni.') : /hibas_kep/.test(m) ? S.t('A kép formátuma nem megfelelő (WebP, JPEG vagy PNG).') : errText(e);
  }
  /* az új beszélgetés első (saját) üzenete, a képek csatolásához */
  function firstMsgId(tid) {
    return q(sb.from('naplo_messages').select('id,created_at').eq('thread_id', tid).eq('author_id', me.id).order('created_at', { ascending: true }).limit(1)).then(function (r) { return r && r[0] ? r[0].id : null; });
  }
  /* küldés utáni lépés: képek feltöltése, és a visszajelzés szövege */
  function imgAfterSend(mid, pk, okTxt) {
    var list = pk ? pk.list() : [];
    if (!list.length || !mid) return Promise.resolve(okTxt);
    return imgUpload(mid, list).then(function (r) {
      return r.err ? okTxt + ' ' + S.t('⚠️ A szöveg elment, de {k} kép nem ({h})', { k: list.length - r.n, h: imgErrText(r.err) }) + (r.n ? ' ' + S.t('({n} kép rendben)', { n: r.n }) : '')
        : okTxt + ' ' + S.t('📷 {n} kép csatolva.', { n: r.n });
    });
  }
  /* bélyegképek egy üzenet alatt (a kép adata lustán: imgLazy) */
  function imgThumbs(list) {
    if (!list || !list.length) return '';
    return '<div class="nl-mimgs">' + list.map(function (x) {
      var u = IMGC[x.id];
      return '<button type="button" class="nl-mimg' + (u ? ' ok' : '') + '" data-img="' + x.id + '" style="aspect-ratio:' + (+x.width || 4) + ' / ' + (+x.height || 3) + '" title="' + esc(S.t('Kép – kattints a nagy nézethez')) + '" aria-label="' + esc(S.t('Kép megnyitása ({w}×{h}, {s})', { w: x.width, h: x.height, s: kb(+x.bytes || 0) })) + '">' +
        (u ? '<img src="' + u + '" alt="">' : '<span class="nl-mimgph" aria-hidden="true">📷<small>' + esc(kb(+x.bytes || 0)) + '</small></span>') + '</button>';
    }).join('') + '</div>';
  }
  /* a látható bélyegképek adatának letöltése (csoportosan, egy kérésben) */
  function imgLazy(root) {
    var want = {}, timer = null, io = null;
    function fill(id) {
      [].forEach.call(root.querySelectorAll('.nl-mimg[data-img="' + id + '"]:not(.ok)'), function (b) {
        if (!IMGC[id]) return; b.classList.add('ok'); b.innerHTML = '<img src="' + IMGC[id] + '" alt="">';
      });
    }
    function flush() {
      timer = null;
      var ids = Object.keys(want).filter(function (id) { return !IMGC[id]; }); want = {};
      if (!ids.length) return;
      soft(q(sb.from('naplo_message_images').select('id,mime,data').in('id', ids))).then(function (rows) {
        (rows || []).forEach(function (r) { IMGC[r.id] = 'data:' + r.mime + ';base64,' + r.data; fill(r.id); });
      });
    }
    function need(id) { if (IMGC[id]) { fill(id); return; } want[id] = 1; if (!timer) timer = setTimeout(flush, 60); }
    function scan() {
      [].forEach.call(root.querySelectorAll('.nl-mimg:not(.ok):not([data-w])'), function (b) {
        b.setAttribute('data-w', '1');
        if (io) io.observe(b); else need(b.getAttribute('data-img'));
      });
    }
    if (window.IntersectionObserver) io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); need(e.target.getAttribute('data-img')); } });
    }, { rootMargin: '200px' });
    scan();
    return { scan: scan, need: need };
  }
  /* 🔍 nagy nézet: lapozás (← →), Esc / ✕ bezárás, 💾 letöltés */
  function lightbox(ids, at, meta) {
    var back = document.activeElement, i = Math.max(0, ids.indexOf(at));
    var lb = document.createElement('div'); lb.className = 'nl-lbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', S.t('Kép nagy nézetben'));
    lb.innerHTML = '<div class="nl-lbbar"><span class="nl-lbn" aria-live="polite"></span><a class="btn sm nl-lbdl" download>' + S.t('💾 Letöltés') + '</a>' +
      '<button type="button" class="nl-lbx" aria-label="' + esc(S.t('Bezárás (Esc)')) + '" title="' + esc(S.t('Bezárás (Esc)')) + '">✕</button></div>' +
      '<div class="nl-lbimg"><span class="spin" aria-hidden="true"></span><img alt=""></div>' +
      (ids.length > 1 ? '<button type="button" class="nl-lbp" aria-label="' + esc(S.t('Előző kép')) + '">‹</button><button type="button" class="nl-lbnx" aria-label="' + esc(S.t('Következő kép')) + '">›</button>' : '');
    document.body.appendChild(lb); document.documentElement.classList.add('nl-lbopen');
    var im = lb.querySelector('img'), dl = lb.querySelector('.nl-lbdl');
    function show() {
      var id = ids[i], m = meta[id] || {};
      lb.querySelector('.nl-lbn').textContent = (ids.length > 1 ? (i + 1) + ' / ' + ids.length + ' · ' : '') + (m.width ? m.width + '×' + m.height + ' · ' : '') + kb(+m.bytes || 0);
      function put() {
        if (ids[i] !== id || !lb.parentNode) return;
        im.src = IMGC[id]; lb.classList.add('ok');
        dl.href = IMGC[id]; dl.setAttribute('download', 'mitudi-kep-' + String(m.created_at || today()).slice(0, 10) + '-' + (i + 1) + '.' + (/png/.test(m.mime) ? 'png' : /jpeg/.test(m.mime) ? 'jpg' : 'webp'));
      }
      lb.classList.remove('ok'); im.removeAttribute('src'); dl.removeAttribute('href');
      if (IMGC[id]) put();
      else soft(q(sb.from('naplo_message_images').select('id,mime,data').eq('id', id))).then(function (r) { if (r && r[0]) { IMGC[id] = 'data:' + r[0].mime + ';base64,' + r[0].data; put(); } });
    }
    function go(d) { if (ids.length < 2) return; i = (i + d + ids.length) % ids.length; show(); }
    function close() { document.removeEventListener('keydown', key, true); if (lb.parentNode) lb.parentNode.removeChild(lb); document.documentElement.classList.remove('nl-lbopen'); if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); } }
    function key(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); close(); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(-1); } else if (ev.key === 'ArrowRight') { ev.preventDefault(); go(1); }
      else if (ev.key === 'Tab') {   /* a fókusz az ablakban marad */
        var f = [].slice.call(lb.querySelectorAll('a[href],button')), a = f.indexOf(document.activeElement);
        if (f.length) { ev.preventDefault(); f[(a + (ev.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
      }
    }
    document.addEventListener('keydown', key, true);
    lb.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t.closest('.nl-lbx')) close(); else if (t.closest('.nl-lbp')) go(-1); else if (t.closest('.nl-lbnx')) go(1);
      else if (t === lb || t.classList.contains('nl-lbimg')) close();
    });
    show(); lb.querySelector('.nl-lbx').focus();
    return { close: close };
  }

  /* ---------- ✉️ tanár: beszélgetések listája ---------- */
  function thrWho(ctx, t) {
    if (t.kind === 'diak') {
      var s = ctx.stu[t.student_id];
      return S.t('{n} szülei', { n: s ? s.full_name : '?' }) + (t.to_student ? ' ' + S.t('és a diák') : '') + (t.created_by && t.created_by !== t.teacher_id ? ' · ' + S.t('a szülő írt') : '');
    }
    if (t.kind === 'osztaly') return (t.teacher_id === me.id ? '' : who(ctx, t.teacher_id) + ' → ') + S.t('az egész osztály szülei') + (t.replies ? '' : ' · ' + S.t('hirdetmény'));
    if (t.kind === 'csoport') return (t.teacher_id === me.id ? '' : who(ctx, t.teacher_id) + ' → ') + S.t('{s} csoport szülei', { s: grpName(ctx, t) }) + (t.replies ? '' : ' · ' + S.t('hirdetmény'));
    return S.t('Kolléga: {n}', { n: who(ctx, t.teacher_id === me.id ? t.peer_id : t.teacher_id) });
  }
  var TSEL0 = 'id,class_id,kind,student_id,teacher_id,peer_id,subject,to_student,replies,reply_to,created_by,created_at,last_at,last_by,msg_count', TSEL = TSEL0 + ',subject_id';
  /* beszélgetések lekérdezése; a subject_id (👥 csoportüzenet, supabase/naplo-11.sql) nélküli szerveren a régi oszlopokkal */
  function thrQ(mk) {
    return q(mk(TSEL)).then(null, function (e) {
      if (TSEL !== TSEL0 && /subject_id/.test(String((e && e.message) || ''))) { TSEL = TSEL0; return q(mk(TSEL)); }
      throw e;
    });
  }
  /* csoportüzenet tantárgya (ha időközben törölték: „törölt tantárgy”) */
  function grpName(ctx, t) { var s = ctx && t.subject_id && ctx.sub[t.subject_id]; return s ? s.name : S.t('(törölt tantárgy)'); }
  /* csoportüzenet: a szülő / diák gyermekei közül kik a címzettek (a naplo_thread_students soraiból – a szülő csak a sajátját látja) */
  function thrStu(ids) {
    if (!ids.length) return Promise.resolve({});
    return soft(q(sb.from('naplo_thread_students').select('thread_id,student_id').in('student_id', ids))).then(function (rows) {
      var m = {}; (rows || []).forEach(function (r) { (m[r.thread_id] = m[r.thread_id] || {})[r.student_id] = 1; }); return m;
    });
  }
  function kidThrLabel(k, t, pn) {
    return t.kind === 'osztaly' ? S.t('📢 Körüzenet – {n}', { n: pn[t.teacher_id] || S.t('tanár') }) : t.kind === 'csoport' ? S.t('👥 {s} csoport – {n}', { s: grpName(k, t), n: pn[t.teacher_id] || S.t('tanár') }) : S.t('Tanár: {n}', { n: pn[t.teacher_id] || '?' });
  }
  function kidSees(t, sid, ts) { return t.kind === 'osztaly' || t.student_id === sid || (t.kind === 'csoport' && !!(ts[t.id] && ts[t.id][sid])); }
  function tabMessages(main, ctx, params) {
    var c = ctx.cls, t0 = tok, base = '#/naplo/o/' + c.id, f = /^(olvasatlan|szulok|kor|kollegak)$/.test(params.szuro || '') ? params.szuro : 'mind';
    var F = [['mind', S.t('Mind')], ['olvasatlan', S.t('🔵 Olvasatlan')], ['szulok', S.t('👪 Szülőkkel')], ['kor', S.t('📢 Kör- és csoportüzenetek')], ['kollegak', S.t('👩‍🏫 Kollégákkal')]];
    main.innerHTML = classHead(ctx, 'uzenetek') +
      '<div class="nl-bar">' + (c.archived ? '<p class="muted">' + S.t('Az osztály archivált: új üzenet nem küldhető.') + '</p>' : '<a class="btn primary nl-big" href="' + base + '/uzenet/uj">' + S.t('✉️ Új üzenet') + '</a>') +
      '<button type="button" class="btn" id="nl-rfm">' + S.t('↻ Frissítés') + '</button></div>' +
      '<nav class="nl-tabs nl-filt" aria-label="' + esc(S.t('Szűrés')) + '">' + F.map(function (x) {
        return '<a class="chip' + (x[0] === f ? ' on' : '') + '" href="' + base + '/uzenetek' + (x[0] === 'mind' ? '' : '?szuro=' + x[0]) + '"' + (x[0] === f ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
      }).join('') + '</nav><div id="nl-thl">' + loading() + '</div>' +
      '<p class="muted nl-legend">' + S.t('🔒 A szülőkkel folytatott beszélgetést csak te és az adott diák szülei látják (a diák csak akkor, ha így küldted). A kör- és csoportüzenetet az osztály minden tanára látja. A szülő a kör- vagy csoportüzenetre csak neked válaszolhat.') + '</p>';
    flash = '';
    main.querySelector('#nl-rfm').addEventListener('click', function () { route(main, ['o', c.id, 'uzenetek'], params); });
    var shown = null;
    function load() {
      return Promise.all([thrQ(function (sel) { return sb.from('naplo_threads').select(sel).eq('class_id', c.id).order('last_at', { ascending: false }).limit(300); }), soft(q(sb.rpc('naplo_unread')))]).then(function (r) {
        if (t0 !== tok) return;
        var ths = r[0] || [], un = unreadIdx(r[1]), box = main.querySelector('#nl-thl'); if (!box) return;
        var list = ths.filter(function (t) { return f === 'mind' || (f === 'olvasatlan' ? un.th[t.id] : f === 'szulok' ? t.kind === 'diak' : f === 'kor' ? isBc(t) : t.kind === 'tanari'); });
        var h = list.length ? '<ul class="nl-thl">' + list.map(function (t) { return threadLi(t, un.th[t.id] || 0, base + '/uzenet/' + t.id, thrWho(ctx, t)); }).join('') + '</ul>' :
          '<p class="muted card pad">' + (f === 'mind' ? S.t('Még nincs üzenet. Írj a szülőknek vagy egy kollégának az „Új üzenet” gombbal.') : S.t('Nincs ilyen beszélgetés.')) + '</p>';
        if (h !== shown) { shown = h; box.innerHTML = h; } /* csak változáskor rajzoljuk újra (a fókusz megmarad) */
      });
    }
    load().catch(function (e) { var b = main.querySelector('#nl-thl'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    liveTick(t0, function () { return !!main.querySelector('#nl-thl .nl-thl, #nl-thl > p.card'); }, load, 15000);
  }

  /* ---------- ✉️ tanár: új üzenet ---------- */
  function pageComposeT(main, ctx, params) {
    var c = ctx.cls, base = '#/naplo/o/' + c.id, t0 = tok;
    var head = classHead(ctx, '', [[S.t('Üzenetek'), base + '/uzenetek'], [S.t('Új üzenet')]]);
    flash = '';
    if (c.archived) { main.innerHTML = head + '<p class="card pad">' + S.t('Az osztály archivált: új üzenet nem küldhető.') + '</p>'; return; }
    var peers = ctx.teachers.filter(function (t) { return t.user_id !== me.id; }), stuA = ctx.students.filter(function (s) { return s.active; });
    /* 👥 csoportüzenet: a saját (osztályfőnöknél: bármelyik) tantárgy csoportjának – csak ha a tantárgynak van csoportja */
    var grps = ctx.grpOk ? ctx.subjects.filter(function (s) { return ctx.canWrite(s.id) && hasGrp(ctx, s.id) && stuFor(ctx, s.id).length; }) : [];
    var mode = params.tipus === 'osztaly' || (params.tipus === 'tanari' && peers.length) ? params.tipus : 'diak';
    if (params.tipus === 'csoport' && grps.some(function (s) { return s.id === params.t; })) mode = 'g:' + params.t;
    var pre = UUID.test(params.diak || '') && ctx.stu[params.diak] ? params.diak : '', preP = UUID.test(params.kollega || '') ? params.kollega : '', MT = tplMe(c.id).msgs;
    main.innerHTML = head + '<h2 class="nl-h2">' + S.t('✉️ Új üzenet') + '</h2><form id="nl-nf2" class="card pad nl-lform" novalidate>' +
      '<fieldset class="nl-who"><legend>' + S.t('Kinek írsz?') + '</legend>' +
      whoOpt('nl-w', 'diak', mode === 'diak', '👪', S.t('Egy diák szüleinek'), S.t('csak ők látják (ha kéred, a diák is)')) +
      whoOpt('nl-w', 'osztaly', mode === 'osztaly', '📢', S.t('Az egész osztály szüleinek'), S.t('körüzenet – látod, ki olvasta')) +
      grps.map(function (s) { return whoOpt('nl-w', 'g:' + s.id, mode === 'g:' + s.id, '👥', S.t('{s} csoport szülei ({n} diák)', { s: s.name, n: stuFor(ctx, s.id).length }), S.t('csoportüzenet – csak a csoport diákjainak szülei kapják meg')); }).join('') +
      (peers.length ? whoOpt('nl-w', 'tanari', mode === 'tanari', '👩‍🏫', S.t('Kollégának'), S.t('csak ti ketten látjátok')) : '') + '</fieldset>' +
      '<div class="nl-wbox" data-for="diak"><label class="nl-f"><span>' + S.t('Diák') + '</span><select id="nl-ns"><option value="">' + S.t('– válassz diákot –') + '</option>' +
        stuA.map(function (s) { return '<option value="' + s.id + '"' + (s.id === pre ? ' selected' : '') + '>' + esc(s.full_name) + '</option>'; }).join('') + '</select></label>' +
        '<p class="muted" id="nl-npc"></p><label class="nl-chk"><input type="checkbox" id="nl-nts"> <span>' + S.t('🎒 A diák is lássa (ha van diákfiókja). Ha nincs bejelölve, csak a szülők látják.') + '</span></label></div>' +
      '<div class="nl-wbox" data-for="osztaly"><p class="muted" id="nl-npc2"></p>' +
        '<label class="nl-chk"><input type="checkbox" id="nl-nrep" checked> <span>' + S.t('↩ A szülők válaszolhatnak (a válasz csak hozzád jut el, a többi szülő nem látja). Ha kikapcsolod: hirdetmény.') + '</span></label>' +
        '<label class="nl-chk"><input type="checkbox" id="nl-nts2"> <span>' + S.t('🎒 A diákok is lássák (akiknek van diákfiókjuk)') + '</span></label></div>' +
      (peers.length ? '<div class="nl-wbox" data-for="tanari"><label class="nl-f"><span>' + S.t('Kolléga') + '</span><select id="nl-np">' + peers.map(function (t) {
        var subs = ctx.subjects.filter(function (s) { return s.teacher_id === t.user_id; }).map(function (s) { return s.name; }).join(', ');
        return '<option value="' + t.user_id + '"' + (t.user_id === preP ? ' selected' : '') + '>' + esc(who(ctx, t.user_id) + (t.role === 'of' ? ' – ' + S.t('osztályfőnök') : subs ? ' – ' + subs : '')) + '</option>';
      }).join('') + '</select></label></div>' : '') +
      (MT.length ? '<label class="nl-f"><span>' + S.t('📄 Sablonból') + '</span><select id="nl-nmt"><option value="">' + S.t('– üres üzenet –') + '</option>' + MT.map(function (m, i) { return '<option value="' + i + '">' + esc(m.t) + '</option>'; }).join('') + '</select></label>' : '') +
      '<label class="nl-f"><span>' + S.t('Tárgy') + '</span><input id="nl-nsub" maxlength="120" placeholder="' + esc(S.t('pl. Szülői értekezlet csütörtökön')) + '"></label>' +
      msgField(S.t('Üzenet'), 7, '') +
      '<p class="muted nl-hint">' + S.t('💡 Rövid, udvarias, lényegre törő üzenet. Egy diák egészségéről vagy magánügyéről körüzenetben ne írj.') + '</p>' +
      '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-nsv">' + S.t('📤 Küldés') + '</button>' + msgBox('nl-nm2') + '</div></form>';
    var form = main.querySelector('#nl-nf2'), links = null, dirty = false, sent = false, pk = imgPicker(form, function () { dirty = true; });
    /* ✉️ üzenetsablon (a sablonomból): kitölti a tárgyat és a szöveget */
    var mts = form.querySelector('#nl-nmt');
    if (mts) mts.addEventListener('change', function () {
      var m = MT[+mts.value]; if (!m) return;
      var sb2 = form.querySelector('#nl-nsub'), cb = form.querySelector('#nl-cb');
      gate(!!(sb2.value || cb.value), S.t('Felülírjam a már beírt tárgyat és szöveget?'), { ok: S.t('✔ Igen, felülírom') }).then(function (ok) {
        if (!ok) { mts.value = ''; return; }
        sb2.value = m.t; cb.value = m.b; cb.dispatchEvent(new Event('input', { bubbles: true })); dirty = true;
      });
    });
    counter(form); ctrlEnter(form);
    function paint() {
      var w = radioVal(form, 'nl-w');
      var gsid = w.indexOf('g:') === 0 ? w.slice(2) : '';
      [].forEach.call(form.querySelectorAll('.nl-wbox'), function (b) { b.hidden = b.getAttribute('data-for') !== (gsid ? 'osztaly' : w); });
      if (!links) return;
      var sid = form.querySelector('#nl-ns').value, n = links.filter(function (k) { return k.student_id === sid && k.kind === 'szulo'; }).length;
      var dk = links.some(function (k) { return k.student_id === sid && k.kind === 'diak'; });
      form.querySelector('#nl-npc').innerHTML = !sid ? '' : n ? esc(S.t('👪 {n} kapcsolódó szülő kapja meg.', { n: n })) + (dk ? '' : ' ' + esc(S.t('(A diáknak nincs diákfiókja.)'))) :
        '<span class="nl-warnt">' + esc(S.t('⚠️ Ennek a diáknak még nincs kapcsolódó szülője – az üzenetet addig senki nem látja. Szülői kódot a Diákok fülön adhatsz.')) + '</span>';
      var par = {}, noP = 0, rcp = gsid ? stuFor(ctx, gsid) : stuA, rin = {};
      rcp.forEach(function (s) { rin[s.id] = 1; });
      links.forEach(function (k) { if (k.kind === 'szulo' && rin[k.student_id]) par[k.user_id] = 1; });
      rcp.forEach(function (s) { if (!links.some(function (k) { return k.student_id === s.id && k.kind === 'szulo'; })) noP++; });
      form.querySelector('#nl-npc2').textContent = (gsid ? S.t('👥 {n} szülő kapja meg ({d} diák: {l}).', { n: Object.keys(par).length, d: rcp.length, l: rcp.map(function (s) { return s.full_name; }).join(', ') }) : S.t('📢 {n} szülő kapja meg.', { n: Object.keys(par).length })) +
        (noP ? ' ' + S.t('{m} diáknak még nincs kapcsolódó szülője.', { m: noP }) : '');
    }
    form.addEventListener('change', function () { dirty = true; paint(); });
    form.addEventListener('input', function () { dirty = true; });
    paint();
    q(sb.from('naplo_links').select('student_id,user_id,kind').eq('class_id', c.id)).then(function (l) { if (t0 === tok) { links = l || []; paint(); } }, function () { /* a jelzés nem kötelező */ });
    guard = function () { return dirty && !sent && main.contains(form) && !!(form.querySelector('#nl-cb').value.trim() || form.querySelector('#nl-nsub').value.trim() || pk.count()); };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var w = radioVal(form, 'nl-w'), subj = clean(form.querySelector('#nl-nsub').value, 120), body = form.querySelector('#nl-cb').value.trim(), btn = form.querySelector('#nl-nsv');
      if (pk.busy()) { setMsg(main, 'nl-nm2', S.t('Várj egy pillanatot: a kép még készül.')); return; }
      if (!body && pk.list().length) body = IMG_BODY;
      var gsid = w.indexOf('g:') === 0 ? w.slice(2) : '';
      var p = { class_id: c.id, kind: gsid ? 'csoport' : w, subject: subj, body: body };
      if (gsid) p.subject_id = gsid;
      if (w === 'diak') { p.student_id = form.querySelector('#nl-ns').value; p.to_student = form.querySelector('#nl-nts').checked; if (!p.student_id) { setMsg(main, 'nl-nm2', S.t('Válaszd ki a diákot.')); return; } }
      else if (w === 'osztaly' || gsid) { p.replies = form.querySelector('#nl-nrep').checked; p.to_student = form.querySelector('#nl-nts2').checked; }
      else p.peer_id = form.querySelector('#nl-np').value;
      if (!subj || !body) { setMsg(main, 'nl-nm2', S.t('Írd be a tárgyat és az üzenetet.')); return; }
      if (body.length > MSG_MAX) { setMsg(main, 'nl-nm2', S.t('Túl hosszú szöveg (üzenet: legfeljebb 2000, tárgy: 120, indoklás: 500 karakter).')); return; }
      gate(w === 'osztaly' || !!gsid, gsid ? S.t('Elküldöd az üzenetet a(z) {s} csoport ({n} diák) szüleinek?', { s: (ctx.sub[gsid] || {}).name || '', n: stuFor(ctx, gsid).length }) : S.t('Elküldöd az üzenetet az osztály összes szülőjének?'), { ok: S.t('✉️ Igen, elküldöm') }).then(function (ok) { if (ok) send(p, btn); });
    });
    function send(p, btn) {
      var gsid = p.kind === 'csoport' ? p.subject_id : '';
      busy(btn, true); setMsg(main, 'nl-nm2', S.t('Küldés…'), true);
      q(sb.rpc('naplo_thread_create', { p: p })).then(function (id) {
        sent = true;
        return (pk.list().length ? firstMsgId(id) : Promise.resolve(null)).then(function (mid) { return imgAfterSend(mid, pk, S.t('✔ Elküldve.')); }, function () { return S.t('✔ Elküldve.'); })
          .then(function (t) { flash = t; location.hash = base + '/uzenet/' + id; });
      }, function (e) {
        busy(btn, false);
        /* a naplo-11.sql előtti szerver a 'csoport' fajtát nem ismeri (hibas_adat) */
        var old = gsid && /hibas_adat|subject_id|naplo_thread_students|naplo_threads_kind_check/.test(String((e && e.message) || ''));
        setMsg(main, 'nl-nm2', (old ? S.t('A csoportüzenet még nincs beállítva a szerveren: futtasd le a supabase/naplo-11.sql fájlt (Supabase → SQL Editor), vagy szólj a napló üzemeltetőjének. Addig körüzenetet küldhetsz.') : errText(e)) + ' ' + S.t('(A beírt szöveg megmaradt.)'));
      });
    }
  }

  /* ---------- ✉️ egy beszélgetés (tanár és szülő / diák közös nézete) ---------- */
  function readStats(th, ctx) {
    var lq = sb.from('naplo_links').select('student_id,user_id,kind').eq('class_id', th.class_id).eq('kind', 'szulo');
    if (th.kind === 'diak') lq = lq.eq('student_id', th.student_id);
    var grp = th.kind === 'csoport';
    return Promise.all([q(lq), q(sb.from('naplo_thread_reads').select('user_id,read_at').eq('thread_id', th.id)),
      grp ? q(sb.from('naplo_thread_students').select('student_id').eq('thread_id', th.id)) : null]).then(function (r) {
      var rin = null; if (grp) { rin = {}; (r[2] || []).forEach(function (x) { rin[x.student_id] = 1; }); }   /* 👥 a küldéskor rögzített címzettek */
      var links = (r[0] || []).filter(function (k) { var s = ctx.stu[k.student_id]; return s && (th.kind === 'diak' || s.active) && (!rin || rin[k.student_id]); });
      var rd = {}; (r[1] || []).forEach(function (x) { rd[x.user_id] = x.read_at; });
      var uids = {}; links.forEach(function (k) { uids[k.user_id] = 1; });
      return q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(uids).concat([me.id]))).then(function (ps) {
        var pn = {}; (ps || []).forEach(function (p) { pn[p.user_id] = p.display_name; });
        function isRead(u) { return !!rd[u] && ms(rd[u]) >= ms(th.last_at); }
        var users = Object.keys(uids);
        var bys = ctx.students.filter(function (s) { return links.some(function (k) { return k.student_id === s.id; }); }).map(function (s) {
          var ps2 = links.filter(function (k) { return k.student_id === s.id; }).map(function (k) { return { u: k.user_id, n: pn[k.user_id] || S.t('szülő'), r: isRead(k.user_id), at: rd[k.user_id] }; });
          return { s: s, ps: ps2, any: ps2.some(function (x) { return x.r; }) };
        });
        return { total: users.length, read: users.filter(isRead).length, bys: bys, names: pn,
          noParent: isBc(th) ? ctx.students.filter(function (s) { return s.active && (!rin || rin[s.id]) && !links.some(function (k) { return k.student_id === s.id; }); }) : [],
          grp: rin ? ctx.students.filter(function (s) { return rin[s.id]; }) : null };
      });
    });
  }
  function statsHtml(th, st) {
    if (!st) return '';
    if (th.kind === 'diak') {
      if (!st.bys.length) return '<p class="nl-warnt">' + S.t('⚠️ Ennek a diáknak nincs kapcsolódó szülője – az üzenetet senki nem látja.') + '</p>';
      return '<p class="nl-reads1">' + st.bys[0].ps.map(function (x) {
        return '<span class="badge' + (x.r ? ' l1' : '') + '">' + (x.r ? '✔ ' : '○ ') + esc(x.n) + ': ' + (x.r ? S.t('olvasta') : x.at ? S.t('a legutóbbit még nem') : S.t('még nem olvasta')) + '</span>';
      }).join(' ') + '</p>';
    }
    var pct = st.total ? Math.round(st.read / st.total * 100) : 0, notRead = st.bys.filter(function (b) { return !b.any; });
    return '<div class="nl-reads"><p><b>' + S.t('👀 Olvasta: {a} / {b} szülő', { a: st.read, b: st.total }) + '</b> <small class="muted">' + S.t('(a legutóbbi üzenetet)') + '</small></p>' +
      '<div class="nl-bar2" role="img" aria-label="' + esc(S.t('{p}% olvasta', { p: pct })) + '"><span style="width:' + pct + '%"></span></div>' +
      (st.bys.length ? '<details class="nl-rdet"><summary>' + (notRead.length ? S.t('Kiknél nem olvasta még egyik szülő sem? ({n} diák)', { n: notRead.length }) : S.t('Részletek – minden családnál olvasta legalább egy szülő 🎉')) + '</summary><ul class="nl-rlist">' +
        st.bys.map(function (b) {
          return '<li class="' + (b.any ? 'r' : 'n') + '"><b>' + esc(b.s.full_name) + '</b>: ' + b.ps.map(function (x) { return (x.r ? '✔ ' : '✖ ') + esc(x.n); }).join(', ') + '</li>';
        }).join('') + '</ul></details>' : '') +
      (st.noParent.length ? '<p class="muted">' + esc(S.t('Nincs kapcsolódó szülő (ők nem kapják meg): {l}', { l: st.noParent.map(function (s) { return s.full_name; }).join(', ') })) + '</p>' : '') +
      (st.grp ? '<p class="muted">' + esc(S.t('👥 Címzett diákok (a küldéskor a csoportban): {l}', { l: st.grp.map(function (s) { return s.full_name; }).join(', ') || '–' })) + '</p>' : '') + '</div>';
  }
  function threadView(main, o) {
    /* o: { tid, head, back, seg, params, ctx (tanárnál), cls, parent (szülőként), kid, describe(th), replyHref(th) } */
    var t0 = tok, T = o.ctx;
    main.innerHTML = o.head + loading();
    flash = '';
    Promise.all([
      thrQ(function (sel) { return sb.from('naplo_threads').select(sel).eq('id', o.tid).maybeSingle(); }),
      q(sb.from('naplo_messages').select('id,author_id,body,created_at,edited_at,retracted').eq('thread_id', o.tid).order('created_at', { ascending: true })),
      /* 📷 a képek adatai (a kép maga nélkül – az lustán jön); a naplo-14.sql nélkül: nincs kép */
      imgOk === false ? null : q(sb.from('naplo_message_images').select(IMSEL).eq('thread_id', o.tid).order('created_at', { ascending: true })).then(function (x) { imgOk = true; return x || []; }, function (e) { if (imgMissing(e)) imgOk = false; return null; })
    ]).then(function (r) {
      if (t0 !== tok) return;
      var th = r[0], msgs = r[1] || [], imgs = r[2] || [];
      if (!th || (o.cls && th.class_id !== o.cls.id) || (o.kid && th.kind === 'diak' && th.student_id !== o.kid.s.id)) {
        main.innerHTML = o.head + '<p class="card pad">' + S.t('Ez a beszélgetés nem található, vagy nem láthatod.') + ' <a href="' + o.back + '">' + S.t('Vissza') + '</a></p>'; return;
      }
      var ids = {}; msgs.forEach(function (m) { if (m.author_id) ids[m.author_id] = 1; });
      [th.teacher_id, th.peer_id].forEach(function (u) { if (u) ids[u] = 1; });
      var stP = T && th.kind !== 'tanari' ? soft(readStats(th, T)) : Promise.resolve(null);
      return Promise.all([q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(ids).concat([me.id]))), stP]).then(function (x) {
        if (t0 !== tok) return;
        var names = {}; (x[0] || []).forEach(function (p) { names[p.user_id] = p.display_name; });
        draw(th, msgs, names, x[1], imgs);
        soft(q(sb.rpc('naplo_thread_mark_read', { p_thread: th.id }))).then(function () { inboxKick(200); });
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = o.head + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function draw(th, msgs, names, st, imgs) {
      var arch = !!(o.cls && o.cls.archived), byMsg = {}, imeta = {};
      function addImg(x) { if (imeta[x.id]) return false; imeta[x.id] = x; (byMsg[x.message_id] = byMsg[x.message_id] || []).push(x); return true; }
      imgs.forEach(addImg);
      var canPost = !arch && (th.kind === 'diak' ? (!!T && th.teacher_id === me.id) || !!o.parent :
        isBc(th) ? !!T && th.teacher_id === me.id : !!T && (th.teacher_id === me.id || th.peer_id === me.id));
      function nm(u) { return u === me.id ? S.t('Te') : names[u] || (T && T.names[u]) || S.t('(volt résztvevő)'); }
      function role(u) { return u === th.teacher_id || u === th.peer_id || th.kind === 'tanari' ? S.t('tanár') : S.t('szülő'); }
      function msgLi(m) {
        var mine = m.author_id === me.id, age = Date.now() - ms(m.created_at), acts = '';
        if (mine && canPost && !m.retracted) acts = (age < 10 * 6e4 ? '<button type="button" class="btn nl-mbtn" data-a="edit">' + S.t('✏️ Szerkesztés') + '</button>' : '') +
          (age < 864e5 ? '<button type="button" class="btn nl-mbtn" data-a="ret">' + S.t('↩ Visszavonás') + '</button>' : '');
        return '<li class="nl-msgi' + (mine ? ' me' : '') + (m.retracted ? ' ret' : '') + '" data-id="' + m.id + '"><div class="nl-mh"><b>' + esc(nm(m.author_id)) + '</b> <small class="muted">' + (mine ? '' : esc(role(m.author_id)) + ' · ') + ago(m.created_at) +
          (m.edited_at && !m.retracted ? ' · ' + S.t('szerkesztve') : '') + '</small></div>' +
          '<div class="nl-mb">' + (m.retracted ? '<i class="muted">' + S.t('↩ Ezt az üzenetet a küldője visszavonta.') + '</i>' : m.body === IMG_BODY && byMsg[m.id] ? '' : nlBody(m.body)) + '</div>' +
          (m.retracted ? '' : imgThumbs(byMsg[m.id])) + (acts ? '<div class="nl-mact">' + acts + '</div>' : '') + '</li>';
      }
      var tags = [];
      if (th.kind === 'diak') tags.push(th.to_student ? S.t('🎒 a diák is látja') : S.t('🔒 csak a szülők és a tanár látja'));
      if (th.kind === 'csoport') tags.push(S.t('👥 csoportüzenet: {s}', { s: grpName(T || o.kid, th) }));
      if (isBc(th)) tags.push(th.replies ? S.t('↩ a szülők válaszolhatnak (csak a tanárnak)') : S.t('📌 hirdetmény – nem lehet rá válaszolni'));
      if (isBc(th) && th.to_student) tags.push(S.t('🎒 a diákok is látják'));
      if (th.kind === 'tanari') tags.push(S.t('🔒 csak ti ketten látjátok'));
      var replyBtn = o.parent && isBc(th) && th.replies && !arch && o.replyHref ? '<p><a class="btn primary nl-big" href="' + o.replyHref(th) + '">' + S.t('↩ Válasz a tanárnak (csak ő látja)') + '</a></p>' : '';
      main.innerHTML = o.head + '<div class="card pad nl-thh"><h2 class="nl-h2"><span aria-hidden="true">' + (th.reply_to ? '↩' : TICON[th.kind]) + '</span> ' + esc(th.subject) + '</h2>' +
        '<p class="muted">' + esc(o.describe(th, nm)) + '</p><p class="nl-thtags">' + tags.map(function (x) { return '<span class="badge">' + esc(x) + '</span>'; }).join(' ') +
        (th.reply_to && T ? ' <a class="chip" href="#/naplo/o/' + th.class_id + '/uzenet/' + th.reply_to + '">' + S.t('📢 Az eredeti körüzenet') + '</a>' : '') + '</p>' + statsHtml(th, st) + '</div>' +
        '<ol class="nl-msgs" aria-label="' + esc(S.t('Üzenetek')) + '">' + msgs.map(msgLi).join('') + '</ol>' +
        (canPost ? '<form class="card pad nl-compose" id="nl-cmp" novalidate>' + msgField(S.t('✍️ Válasz'), 4, isBc(th) ? S.t('Kiegészítés a körüzenethez (minden címzett látja)') : '') +
          '<div class="nl-cbar2"><button type="submit" class="btn primary nl-big" id="nl-csend">' + S.t('📤 Küldés') + '</button>' + msgBox('nl-cm') + '</div></form>'
          : replyBtn || (arch ? '<p class="muted card pad">' + S.t('Az osztály archivált: csak olvasható.') + '</p>' : !T && !o.parent ? '<p class="muted card pad">' + S.t('🎒 Ezt az üzenetet elolvashatod; válaszolni a szüleid tudnak.') + '</p>' : '')) +
        '<p class="row nl-thnav"><a class="chip" href="' + o.back + '">' + S.t('↩ Vissza az üzenetekhez') + '</a> <button type="button" class="btn" id="nl-rft">' + S.t('↻ Frissítés') + '</button></p>';
      function reload(m) { flash = m || ''; route(main, o.seg, o.params); }
      main.querySelector('#nl-rft').addEventListener('click', function () { leaveOk().then(function (ok) { if (ok) { guard = null; reload(); } }); });
      var last = main.querySelector('.nl-msgi:last-child'); if (last && last.scrollIntoView && msgs.length > 3) last.scrollIntoView({ block: 'nearest' });
      var list = main.querySelector('.nl-msgs'), editing = null, lazy = imgLazy(list);
      list.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-img')) {   /* 🔍 a szál összes képe lapozható, időrendben */
          var all = [].map.call(list.querySelectorAll('.nl-mimg'), function (x) { return x.getAttribute('data-img'); });
          lightbox(all, b.getAttribute('data-img'), imeta); return;
        }
        var li = b.closest('.nl-msgi'), id = li.getAttribute('data-id'), m = msgs.filter(function (x) { return x.id === id; })[0], a = b.getAttribute('data-a');
        if (a === 'ret') {
          ask(S.t('Visszavonod ezt az üzenetet? A szövege törlődik, a helyén „visszavonva” jelölés marad.'), { danger: true, ok: S.t('↩ Igen, visszavonom') }).then(function (ok) {
            if (!ok) return;
            busy(b, true);
            q(sb.rpc('naplo_message_retract', { p_id: id })).then(function () { reload(S.t('↩ Az üzenet visszavonva.')); }, function (e) { busy(b, false); say(errText(e)); });
          });
        } else if (a === 'edit') {
          if (editing) return;
          editing = li;
          var mb = li.querySelector('.nl-mb'), act = li.querySelector('.nl-mact');
          mb.innerHTML = '<textarea class="nl-edta" rows="4" maxlength="' + MSG_MAX + '" aria-label="' + esc(S.t('Üzenet szerkesztése')) + '"></textarea><div class="row nl-gedb"><button type="button" class="btn primary" data-a="esave">' + S.t('💾 Mentés') + '</button><button type="button" class="btn" data-a="ecancel">' + S.t('Mégse') + '</button></div>';
          mb.querySelector('textarea').value = m.body; mb.querySelector('textarea').focus(); if (act) act.hidden = true;
        } else if (a === 'ecancel') { reload(); }
        else if (a === 'esave') {
          var v = li.querySelector('.nl-edta').value.trim(); if (!v) { say(S.t('Az üzenet nem lehet üres – ha törölnéd, vond vissza.')); return; }
          busy(b, true);
          q(sb.rpc('naplo_message_edit', { p_id: id, p_body: v })).then(function () { editing = null; reload(S.t('✔ Módosítva.')); }, function (e) { busy(b, false); say(errText(e)); });
        }
      });
      liveMsgs(th, msgs, names, list, msgLi, { add: addImg, by: byMsg, lazy: lazy, last: imgs.length ? imgs[imgs.length - 1].created_at : null });
      var form = main.querySelector('#nl-cmp'), pk = form ? imgPicker(form) : null;
      guard = function () { return !!((form && main.contains(form) && (form.querySelector('#nl-cb').value.trim() || (pk && pk.count()))) || (editing && main.contains(editing))); };
      if (!form) return;
      counter(form); ctrlEnter(form);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var v = form.querySelector('#nl-cb').value.trim(), btn = form.querySelector('#nl-csend'), n = pk ? pk.list().length : 0;
        if (pk && pk.busy()) { setMsg(main, 'nl-cm', S.t('Várj egy pillanatot: a kép még készül.')); return; }
        if (!v && !n) { setMsg(main, 'nl-cm', S.t('Írd be az üzenetet.')); return; }
        if (!v) v = IMG_BODY;   /* csak kép: a szöveg helyén 📷 (a szerver nem fogad üres üzenetet) */
        busy(btn, true); setMsg(main, 'nl-cm', S.t('Küldés…'), true);
        q(sb.rpc('naplo_message_send', { p_thread: th.id, p_body: v })).then(function (mid) {
          form.querySelector('#nl-cb').value = '';
          return imgAfterSend(mid, pk, S.t('✔ Elküldve.')).then(function (t) { if (pk) pk.clear(); reload(t); });
        }, function (e) { busy(btn, false); setMsg(main, 'nl-cm', errText(e) + ' ' + S.t('(A beírt szöveg megmaradt.)')); });
      });
    }
  }
  /* élő szál: 4,5 mp-enként (csak látható lapon) az utolsó ismert üzenet utáni sorok; a beíró mezőhöz nem nyúl.
   * Ha a felhasználó a lap alján volt, ott marad; különben „⬇ Új üzenet” gomb jelenik meg. Az új (másoktól jött)
   * üzenet után a szál olvasottnak jelölődik (hiszen látja), és a csengő is frissül. */
  function liveMsgs(th, msgs, names, list, msgLi, im) {
    var t0 = tok, known = {}, lastAt = msgs.length ? msgs[msgs.length - 1].created_at : th.created_at, nb = null;
    msgs.forEach(function (m) { known[m.id] = 1; });
    var live = document.createElement('p'); live.className = 'sr-only'; live.setAttribute('aria-live', 'polite'); live.id = 'nl-live';
    list.parentNode.insertBefore(live, list.nextSibling);
    function atBottom() { var de = document.documentElement; return window.innerHeight + window.pageYOffset >= de.scrollHeight - 160; }
    function toBottom() { window.scrollTo(0, document.documentElement.scrollHeight); }
    function hideNb() { if (nb && nb.parentNode) nb.parentNode.removeChild(nb); nb = null; window.removeEventListener('scroll', onScroll); }
    function onScroll() { if (atBottom()) hideNb(); }
    function showNb() {
      if (nb) return;
      nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn primary nl-newmsg'; nb.textContent = S.t('⬇ Új üzenet');
      nb.addEventListener('click', function () { var l = list.lastElementChild; if (l && l.scrollIntoView) l.scrollIntoView({ block: 'center' }); hideNb(); });
      list.parentNode.insertBefore(nb, live);
      window.addEventListener('scroll', onScroll);
    }
    /* 📷 a közben érkezett képek (a kép az üzenet után pár másodperccel kerül fel): a bélyegkép a helyére kerül */
    function newImgs() {
      if (!im || imgOk !== true) return null;
      var b = sb.from('naplo_message_images').select(IMSEL).eq('thread_id', th.id);
      if (im.last) b = b.gt('created_at', im.last);
      return soft(q(b.order('created_at', { ascending: true }))).then(function (rows) {
        if (t0 !== tok || !document.body.contains(list)) return;
        var touched = {};
        (rows || []).forEach(function (x) { im.last = x.created_at; if (im.add(x)) touched[x.message_id] = 1; });
        Object.keys(touched).forEach(function (mid) {
          var m = msgs.filter(function (y) { return y.id === mid; })[0], li = list.querySelector('.nl-msgi[data-id="' + mid + '"]');
          if (m && li && !li.querySelector('textarea')) li.outerHTML = msgLi(m);
        });
        if (Object.keys(touched).length) im.lazy.scan();
      });
    }
    liveTick(t0, function () { return document.body.contains(list); }, function () {
      return Promise.all([newImgs(), q(sb.from('naplo_messages').select('id,author_id,body,created_at,edited_at,retracted').eq('thread_id', th.id).gt('created_at', lastAt).order('created_at', { ascending: true })).then(function (rows) {
        rows = (rows || []).filter(function (m) { return !known[m.id]; });
        if (!rows.length || t0 !== tok) return;
        var miss = rows.map(function (m) { return m.author_id; }).filter(function (u, i, a) { return u && u !== me.id && !names[u] && a.indexOf(u) === i; });
        return (miss.length ? soft(q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', miss))) : Promise.resolve(null)).then(function (ps) {
          (ps || []).forEach(function (p) { names[p.user_id] = p.display_name; });
          if (t0 !== tok || !document.body.contains(list)) return;
          var bottom = atBottom();
          rows.forEach(function (m) { known[m.id] = 1; msgs.push(m); lastAt = m.created_at; list.insertAdjacentHTML('beforeend', msgLi(m)); });
          var inc = rows.filter(function (m) { return m.author_id !== me.id; });
          if (inc.length) {
            live.textContent = S.t('Új üzenet érkezett ({n}).', { n: inc.length });
            soft(q(sb.rpc('naplo_thread_mark_read', { p_thread: th.id }))).then(function () { inboxKick(200); });
          }
          if (bottom) toBottom(); else if (inc.length) showNb();
          if (im) im.lazy.scan();
        });
      })]);
    }, 4500);
  }
  function pageThreadT(main, ctx, tid, params, seg) {
    var base = '#/naplo/o/' + ctx.cls.id;
    threadView(main, { tid: tid, seg: seg, params: params, ctx: ctx, cls: ctx.cls, back: base + '/uzenetek',
      head: classHead(ctx, '', [[S.t('Üzenetek'), base + '/uzenetek'], [S.t('Beszélgetés')]]),
      describe: function (t) { return thrWho(ctx, t); } });
  }

  /* ---------- 📨 tanár (osztályfőnök): szülői igazolások elbírálása ---------- */
  function exMatch(e, a) { return e.student_id === a.student_id && (e.lesson_ids ? e.lesson_ids.indexOf(a.lesson_id) >= 0 : a.date >= e.date_from && a.date <= e.date_to); }
  function exUsed(list, sid) { /* az idei tanévben elfogadott szülői igazolások napjai */
    var y0 = schoolYearStart();
    return list.filter(function (e) { return e.student_id === sid && e.status === 'elfogadva' && e.date_from >= y0; }).reduce(function (a, e) { return a + (+e.days || 0); }, 0);
  }
  function quotaHtml(used, add, lim, pend) {
    var over = used + add > lim;
    return '<p class="nl-quota' + (over ? ' over' : '') + '">' + (over ? '⚠️ ' : '📊 ') +
      esc(S.t('Szülői igazolás az idei tanévben: {u} nap elfogadva{p}, ez az igazolás {d} nap → összesen {t} / {l} nap.', { u: used, p: pend ? ' ' + S.t('(+{n} nap elbírálásra vár)', { n: pend }) : '', d: add, t: used + add, l: lim })) +
      (over ? ' <b>' + esc(S.t('Ez túllépi a keretet.')) + '</b>' : '') + '</p>';
  }
  function absLine(a, L, sub) {
    var l = L[a.lesson_id] || {}, s = sub[a.subject_id];
    return '<b>' + shortDay(a.date) + '</b> ' + (l.period ? l.period + '. ' + S.t('óra') + ' ' : '') + esc(s ? s.name : '') + ' – ' +
      (a.status === 'hianyzik' ? S.t('hiányzás') : S.t('késés ({m} perc)', { m: a.late_minutes })) + ' <span class="badge ' + (a.justification === 'igazolt' ? 'l1' : a.justification === 'igazolatlan' ? 'l3' : 'l2') + '">' + JU[a.justification || 'varakozik'] + '</span>';
  }
  function tabExcuses(main, ctx, params) {
    var c = ctx.cls, t0 = tok, base = '#/naplo/o/' + c.id, all = params.szuro === 'mind', lim = c.excuse_days == null ? 3 : +c.excuse_days;
    if (!ctx.owner) {
      main.innerHTML = classHead(ctx, 'igazolasok') + '<div class="card pad"><p>' + S.t('📨 A szülői igazolásokat az osztályfőnök bírálja el. A hiányzások igazolt / igazolatlan állapotát az óráknál és a diáklapon látod.') + '</p></div>';
      flash = ''; return;
    }
    main.innerHTML = classHead(ctx, 'igazolasok') + '<div class="nl-bar"><nav class="nl-tabs nl-filt" aria-label="' + esc(S.t('Szűrés')) + '">' +
      '<a class="chip' + (all ? '' : ' on') + '" href="' + base + '/igazolasok">' + S.t('⏳ Elbírálandó') + '</a><a class="chip' + (all ? ' on' : '') + '" href="' + base + '/igazolasok?szuro=mind">' + S.t('📋 Mind') + '</a></nav>' +
      '<button type="button" class="btn" id="nl-rfx">' + S.t('↻ Frissítés') + '</button><button type="button" class="btn" id="nl-xcsv" disabled>' + S.t('⬇ CSV') + '</button></div>' +
      '<p class="muted nl-hint">' + S.t('A szülő a hiányzás(ok)ra igazolást küld. Ha elfogadod, az érintett órák egy lépésben „igazolt”-ak lesznek; ha elutasítod, írd meg röviden, miért (pl. orvosi igazolás kell). Keret: {l} nap / tanév (Beállítások).', { l: lim }) + '</p>' +
      '<div id="nl-xl">' + loading() + '</div>';
    flash = '';
    main.querySelector('#nl-rfx').addEventListener('click', function () { route(main, ['o', c.id, 'igazolasok'], params); });
    q(sb.from('naplo_excuses').select('*').eq('class_id', c.id).order('created_at', { ascending: false }).limit(500)).then(function (xs) {
      xs = xs || [];
      var show = xs.filter(function (e) { return all ? true : e.status === 'bekuldve'; });
      if (!all) show.sort(function (a, b) { return a.created_at < b.created_at ? -1 : 1; });
      var lo = '9999', hi = '0000', pids = {};
      show.forEach(function (e) { if (e.date_from < lo) lo = e.date_from; if (e.date_to > hi) hi = e.date_to; if (e.created_by) pids[e.created_by] = 1; });
      return Promise.all([
        /* lapozva: egy tanévnyi hiányzás az 1000 soros szerverkorlátot is meghaladhatja */
        show.length ? fetchAll(function () { return sb.from('naplo_attendance').select('lesson_id,student_id,subject_id,date,status,late_minutes,justification').eq('class_id', c.id).neq('status', 'jelen').gte('date', lo).lte('date', hi); }, ['lesson_id', 'student_id']) : Promise.resolve([]),
        Object.keys(pids).length ? q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(pids))) : Promise.resolve([])
      ]).then(function (r) {
        var att = r[0] || [], lids = {}; att.forEach(function (a) { lids[a.lesson_id] = 1; });
        return (Object.keys(lids).length ? q(sb.from('naplo_lessons').select('id,period').in('id', Object.keys(lids))) : Promise.resolve([])).then(function (ls) {
          if (t0 !== tok) return;
          var L = {}; (ls || []).forEach(function (l) { L[l.id] = l; });
          var pn = {}; (r[1] || []).forEach(function (p) { pn[p.user_id] = p.display_name; });
          draw(xs, show, att, L, pn);
        });
      });
    }).catch(function (e) { var b = main.querySelector('#nl-xl'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    function draw(xs, show, att, L, pn) {
      var box = main.querySelector('#nl-xl');
      box.innerHTML = show.length ? '<ul class="nl-xlist">' + show.map(function (e) {
        var s = ctx.stu[e.student_id], rows = att.filter(function (a) { return exMatch(e, a); }).sort(function (a, b) { return a.date === b.date ? ((L[a.lesson_id] || {}).period || 0) - ((L[b.lesson_id] || {}).period || 0) : a.date < b.date ? -1 : 1; });
        var open = e.status === 'bekuldve', used = exUsed(xs, e.student_id), pend = xs.filter(function (x) { return x.student_id === e.student_id && x.status === 'bekuldve' && x.id !== e.id; }).reduce(function (a, x) { return a + (+x.days || 0); }, 0);
        var todo = rows.filter(function (a) { return a.justification !== 'igazolt'; }).length;
        return '<li class="card pad nl-exc st-' + e.status + '" data-id="' + e.id + '"><div class="nl-exh"><b><a href="' + base + '/diak/' + e.student_id + '">' + esc(s ? s.full_name : S.t('(törölt diák)')) + '</a></b> <span class="badge ' + EXSC[e.status] + '">' + EXS[e.status] + '</span></div>' +
          '<p class="nl-exd"><b>' + dRange(e.date_from, e.date_to) + '</b> · ' + EXRM[e.reason] + ' · ' + S.t('{n} nap', { n: e.days }) + (e.lesson_ids ? ' · ' + S.t('{n} kiválasztott óra', { n: e.lesson_ids.length }) : ' · ' + S.t('teljes időszak')) + '</p>' +
          (e.note ? '<blockquote class="nl-exn">' + nlBody(e.note) + '</blockquote>' : '') +
          '<p class="muted nl-exm">' + esc(S.t('Beküldte: {p}, {t}', { p: pn[e.created_by] || S.t('szülő'), t: ago(e.created_at) })) + '</p>' +
          (rows.length ? '<details class="nl-exa"' + (open ? ' open' : '') + '><summary>' + S.t('Érintett órák ({n})', { n: rows.length }) + '</summary><ul class="nl-plist">' + rows.map(function (a) { return '<li>' + absLine(a, L, ctx.sub) + '</li>'; }).join('') + '</ul></details>'
            : '<p class="muted">' + (e.lesson_ids ? S.t('A kiválasztott órák időközben törlődtek vagy módosultak.') : S.t('Ebben az időszakban még nincs rögzített hiányzás (előre jelzett távollét). Elfogadás után a később rögzített hiányzás magától igazolt lesz.')) + '</p>') +
          (open ? quotaHtml(used, +e.days || 0, lim, pend) +
            '<label class="nl-f"><span>' + S.t('Üzenet a szülőnek (elutasításnál kötelező)') + '</span><textarea class="nl-dn" rows="2" maxlength="300" placeholder="' + esc(S.t('pl. Kérem az orvosi igazolást is.')) + '"></textarea></label>' +
            '<div class="row nl-exb"><button type="button" class="btn primary nl-big" data-a="ok">' + (todo ? S.t('✔ Elfogadom ({n} óra igazolt lesz)', { n: todo }) : S.t('✔ Elfogadom')) + '</button>' +
            '<button type="button" class="btn nl-danger nl-big" data-a="no">' + S.t('✖ Elutasítom') + '</button></div><p class="nl-msg" role="alert"></p>'
            : (e.decided_at ? '<p class="nl-exdec">' + esc(S.t('Elbírálta: {p}, {t}', { p: who(ctx, e.decided_by), t: ago(e.decided_at) })) + (e.decision_note ? ' – „' + esc(e.decision_note) + '”' : '') + '</p>' : '')) + '</li>';
      }).join('') + '</ul>' : '<p class="muted card pad">' + (all ? S.t('Még nem érkezett szülői igazolás.') : S.t('🎉 Nincs elbírálandó igazolás.')) + '</p>';
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button[data-a]'); if (!b) return;
        var li = b.closest('.nl-exc'), id = li.getAttribute('data-id'), ok = b.getAttribute('data-a') === 'ok', note = li.querySelector('.nl-dn').value.trim(), m = li.querySelector('.nl-msg');
        if (!ok && !note) { m.textContent = S.t('Írd meg röviden az elutasítás okát (a szülő látja).'); m.className = 'nl-msg bad'; li.querySelector('.nl-dn').focus(); return; }
        gate(!ok, S.t('Biztosan elutasítod ezt az igazolást?'), { ok: S.t('✖ Igen, elutasítom') }).then(function (go) {
          if (!go) return;
          busy(b, true);
          q(sb.rpc('naplo_excuse_decide', { p_id: id, p_accept: ok, p_note: note || null })).then(function (n) {
            flash = ok ? S.t('✔ Elfogadva: {n} óra lett igazolt.', { n: n || 0 }) : S.t('✖ Elutasítva – a szülő látja az indoklást.');
            route(main, ['o', c.id, 'igazolasok'], params);
          }, function (e) { busy(b, false); m.textContent = errText(e); m.className = 'nl-msg bad'; });
        });
      });
      var csv = main.querySelector('#nl-xcsv'); csv.disabled = false;
      csv.addEventListener('click', function () {
        csvDownload('igazolasok-' + fileSafe(c.name) + '.csv', [[S.t('Diák'), S.t('Beküldve'), S.t('Ettől'), S.t('Eddig'), S.t('Nap'), S.t('Ok'), S.t('Szöveg'), S.t('Állapot'), S.t('Elbírálva'), S.t('Indoklás')]].concat(xs.map(function (e) {
          return [(ctx.stu[e.student_id] || {}).full_name || '', huTime(e.created_at), e.date_from, e.date_to, e.days, EXRM[e.reason].replace(/^\S+\s/, ''), e.note || '', EXS[e.status].replace(/^\S+\s/, ''), e.decided_at ? huTime(e.decided_at) : '', e.decision_note || ''];
        })));
      });
    }
  }

  /* ================= szülő / diák: gyermekenként ================= */
  function loadKid(sid) {
    return Promise.all([
      q(sb.from('naplo_students').select('id,full_name,class_id,active').eq('id', sid).maybeSingle()),
      q(sb.from('naplo_links').select('kind').eq('student_id', sid).eq('user_id', me.id).maybeSingle())
    ]).then(function (r) {
      var s = r[0];
      if (!s || !r[1]) return null;
      return Promise.all([
        q(sb.from('naplo_classes').select('*').eq('id', s.class_id).maybeSingle()),
        q(sb.from('naplo_subjects').select('id,name,teacher_id').eq('class_id', s.class_id))
      ]).then(function (x) {
        var sub = {}, tids = {}; (x[1] || []).forEach(function (t) { sub[t.id] = t; if (t.teacher_id) tids[t.teacher_id] = 1; });
        var k = { s: s, parent: r[1].kind === 'szulo', c: x[0] || { id: s.class_id, name: '' }, sub: sub, self: '#/naplo/d/' + sid, tnames: {} };
        /* 🎨 a tanárok sablonjai (naplo-15.sql) és nevük (a jelmagyarázathoz, az értékelési rendhez) */
        return Promise.all([tplPrime(s.class_id, x[1] || []), Object.keys(tids).length ? soft(q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(tids)))) : null]).then(function (y) {
          (y[1] || []).forEach(function (p) { k.tnames[p.user_id] = p.display_name; });
          return k;
        });
      });
    });
  }
  function kidHead(k, extra) {
    return crumbs(extra ? [[k.s.full_name, k.self]].concat(extra) : [[k.s.full_name]]) + '<div class="nl-top"><h1>' + (k.parent ? '👪 ' : '🎒 ') + esc(k.s.full_name) + ' <small class="muted">' + esc([k.c.name, k.c.school_year, k.c.school].filter(Boolean).join(' · ')) + '</small></h1></div>' +
      notice() + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '');
  }
  function kidTabs(k) { return [[k.self + '/naptar', S.t('🗓 Naptár'), 'n'], [k.self + '/uzenetek', S.t('✉️ Üzenetek'), 'u']].concat(k.parent ? [[k.self + '/igazolasok', S.t('📨 Igazolások'), 'i']] : []); }
  function kidPage(main, sid, title, fn) {
    var t0 = tok;
    main.innerHTML = crumbs([[S.t('Gyermekem')]]) + loading();
    loadKid(sid).then(function (k) {
      if (t0 !== tok) return;
      if (!k) { main.innerHTML = crumbs([[S.t('Gyermekem')]]) + '<p class="card pad">' + S.t('Ehhez a diákhoz nem kapcsolódsz (vagy az osztályfőnök bontotta a kapcsolatot). Kérj új meghívókódot.') + '</p>'; return; }
      var h = location.hash;
      kidNav(k, /\/uzenet/.test(h) ? 'u' : /\/igazolasok/.test(h) ? 'i' : /\/naptar/.test(h) ? 'n' : /nezet=jegyek/.test(h) ? 'j' : 'm');
      fn(k, kidHead(k, title ? [[title]] : null));
      flash = '';
    }).catch(function (e) { if (t0 === tok) main.innerHTML = crumbs([[S.t('Gyermekem')]]) + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }
  function contactsP(cid) { return q(sb.rpc('naplo_class_contacts', { p_class: cid })); }
  function pageKidMsgs(main, sid, params, seg) {
    kidPage(main, sid, S.t('Üzenetek'), function (k, head) {
      var t0 = tok, arch = !!k.c.archived;
      main.innerHTML = head + viewSwitch({ self: k.self, tabs: kidTabs(k), kid: k }, 'u') +
        '<div class="nl-bar">' + (k.parent && !arch ? '<a class="btn primary nl-big" href="' + k.self + '/uzenet/uj">' + S.t('✉️ Üzenet a tanárnak') + '</a>' : '') +
        '<button type="button" class="btn" id="nl-rfk">' + S.t('↻ Frissítés') + '</button></div><div id="nl-thl">' + loading() + '</div>' +
        '<p class="muted nl-legend">' + (k.parent ? S.t('🔒 A tanárral folytatott beszélgetést csak ti (a szülők) és az adott tanár látjátok – a gyermek csak azt, amit a tanár neki is küldött. A körüzenetre adott válaszod is csak a tanárhoz jut el.') : S.t('🎒 Itt a neked (is) szóló üzeneteket látod. A szüleidnek szóló üzeneteket csak ők látják.')) + '</p>';
      flash = '';
      main.querySelector('#nl-rfk').addEventListener('click', function () { route(main, seg, params); });
      var shown = null;
      function load() { return Promise.all([thrQ(function (sel) { return sb.from('naplo_threads').select(sel).eq('class_id', k.c.id).order('last_at', { ascending: false }).limit(200); }), soft(q(sb.rpc('naplo_unread'))), thrStu([sid])]).then(function (r) {
        var ths = (r[0] || []).filter(function (t) { return kidSees(t, sid, r[2]); }), un = unreadIdx(r[1]), ids = {};
        ths.forEach(function (t) { if (t.teacher_id) ids[t.teacher_id] = 1; });
        return (Object.keys(ids).length ? q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(ids))) : Promise.resolve([])).then(function (ps) {
          if (t0 !== tok) return;
          var pn = {}; (ps || []).forEach(function (p) { pn[p.user_id] = p.display_name; });
          var box = main.querySelector('#nl-thl'); if (!box) return;
          var h = ths.length ? '<ul class="nl-thl">' + ths.map(function (t) {
            return threadLi(t, un.th[t.id] || 0, k.self + '/uzenet/' + t.id, kidThrLabel(k, t, pn));
          }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Még nincs üzenet. 📭') + '</p>';
          if (h !== shown) { shown = h; box.innerHTML = h; }
        });
      }); }
      load().catch(function (e) { var b = main.querySelector('#nl-thl'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
      liveTick(t0, function () { return !!main.querySelector('#nl-thl .nl-thl, #nl-thl > p.card'); }, load, 15000);
    });
  }
  function pageKidThread(main, sid, tid, params, seg) {
    kidPage(main, sid, S.t('Üzenetek'), function (k) {
      threadView(main, { tid: tid, seg: seg, params: params, cls: k.c, kid: k, parent: k.parent, back: k.self + '/uzenetek',
        head: kidHead(k, [[S.t('Üzenetek'), k.self + '/uzenetek'], [S.t('Beszélgetés')]]),
        replyHref: function (th) { return k.self + '/uzenet/uj?valasz=' + th.id; },
        describe: function (t, nm) {
          /* a láthatóságot a címkék (🔒 / 🎒) mondják el – itt azt írjuk ki, kivel folyik a beszélgetés */
          return t.kind === 'osztaly' ? S.t('Körüzenet az osztály szüleinek') : t.kind === 'csoport' ? S.t('Csoportüzenet – {s} csoport szüleinek', { s: grpName(k, t) }) : t.reply_to ? S.t('Válasz egy körüzenetre – csak a tanár látja') :
            nm ? S.t('Tanár: {n}', { n: nm(t.teacher_id) }) : t.to_student ? S.t('A tanár, a szülők és {n} látja', { n: k.s.full_name }) : S.t('Csak a tanár és a szülők látják');
        } });
    });
  }
  function pageKidCompose(main, sid, params) {
    kidPage(main, sid, S.t('Új üzenet'), function (k, head) {
      var t0 = tok, rt = UUID.test(params.valasz || '') ? params.valasz : '';
      if (!k.parent || k.c.archived) { main.innerHTML = head + '<p class="card pad">' + (k.c.archived ? S.t('Az osztály archivált: új üzenet nem küldhető.') : S.t('Üzenetet a szülő küldhet.')) + '</p>'; return; }
      main.innerHTML = head + loading();
      Promise.all([contactsP(k.c.id), rt ? thrQ(function (sel) { return sb.from('naplo_threads').select(sel).eq('id', rt).maybeSingle(); }) : Promise.resolve(null)]).then(function (r) {
        if (t0 !== tok) return;
        var cs = r[0] || [], orig = r[1];
        if (rt && (!orig || !isBc(orig) || !orig.replies)) { main.innerHTML = head + '<p class="card pad">' + S.t('Erre a körüzenetre nem lehet válaszolni. Ha kérdésed van, írj új üzenetet a tanárnak.') + ' <a href="' + k.self + '/uzenet/uj">' + S.t('✉️ Új üzenet') + '</a></p>'; return; }
        var pre = orig ? orig.teacher_id : UUID.test(params.tanar || '') ? params.tanar : (cs[0] || {}).user_id;
        var tname = orig ? ((cs.filter(function (x) { return x.user_id === orig.teacher_id; })[0] || {}).display_name || S.t('tanár')) : '';
        main.innerHTML = head + '<h2 class="nl-h2">' + (orig ? (orig.kind === 'csoport' ? S.t('↩ Válasz a csoportüzenetre') : S.t('↩ Válasz a körüzenetre')) : S.t('✉️ Üzenet a tanárnak')) + '</h2><form id="nl-pf2" class="card pad nl-lform" novalidate>' +
          (orig ? '<p class="nl-quote">' + esc(S.t('„{s}” – {n}. A válaszodat csak ő látja, a többi szülő nem.', { s: orig.subject, n: tname })) + '</p>' :
            (cs.length ? '<fieldset class="nl-who"><legend>' + S.t('Kinek írsz?') + '</legend>' + cs.map(function (x) {
              return whoOpt('nl-pt', x.user_id, x.user_id === pre, x.role === 'of' ? '⭐' : '👩‍🏫', x.display_name || S.t('tanár'), x.role === 'of' ? S.t('osztályfőnök') + (x.subjects ? ' · ' + x.subjects : '') : x.subjects || S.t('szaktanár'));
            }).join('') + '</fieldset>' : '<p class="nl-msg bad">' + S.t('Az osztálynak még nincs tanára, akinek írhatnál.') + '</p>')) +
          '<label class="nl-f"><span>' + S.t('Tárgy') + '</span><input id="nl-nsub" maxlength="120" value="' + esc(orig ? S.t('Válasz: {s}', { s: orig.subject }).slice(0, 120) : '') + '" placeholder="' + esc(S.t('pl. Hiányzás jövő héten')) + '"></label>' +
          msgField(S.t('Üzenet'), 6, S.t('Írd le röviden, miben segíthet a tanár.')) +
          '<p class="muted nl-hint">' + S.t('🔒 Az üzenetet csak a kiválasztott tanár és a gyermek szülei látják. Hiányzás igazolására a „📨 Igazolások” részt használd.') + '</p>' +
          '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-psv">' + S.t('📤 Küldés') + '</button>' + msgBox('nl-pm2') + '</div></form>';
        var form = main.querySelector('#nl-pf2'), sent = false, dirty = false, pk = imgPicker(form, function () { dirty = true; });
        counter(form); ctrlEnter(form);
        form.addEventListener('input', function () { dirty = true; });
        guard = function () { return dirty && !sent && main.contains(form) && !!(form.querySelector('#nl-cb').value.trim() || pk.count()); };
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var subj = clean(form.querySelector('#nl-nsub').value, 120), body = form.querySelector('#nl-cb').value.trim(), btn = form.querySelector('#nl-psv');
          if (pk.busy()) { setMsg(main, 'nl-pm2', S.t('Várj egy pillanatot: a kép még készül.')); return; }
          if (!body && pk.list().length) body = IMG_BODY;
          var p = { class_id: k.c.id, kind: 'diak', student_id: sid, subject: subj, body: body };
          if (orig) p.reply_to = orig.id; else { p.peer_id = radioVal(form, 'nl-pt'); if (!p.peer_id) { setMsg(main, 'nl-pm2', S.t('Válaszd ki, melyik tanárnak írsz.')); return; } }
          if (!subj || !body) { setMsg(main, 'nl-pm2', S.t('Írd be a tárgyat és az üzenetet.')); return; }
          busy(btn, true); setMsg(main, 'nl-pm2', S.t('Küldés…'), true);
          q(sb.rpc('naplo_thread_create', { p: p })).then(function (id) {
            sent = true;
            return (pk.list().length ? firstMsgId(id) : Promise.resolve(null)).then(function (mid) { return imgAfterSend(mid, pk, S.t('✔ Elküldve.')); }, function () { return S.t('✔ Elküldve.'); })
              .then(function (t) { flash = t; location.hash = k.self + '/uzenet/' + id; });
          },
            function (e) { busy(btn, false); setMsg(main, 'nl-pm2', errText(e) + ' ' + S.t('(A beírt szöveg megmaradt.)')); });
        });
      }).catch(function (e) { if (t0 === tok) main.innerHTML = head + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    });
  }

  /* ---------- 📨 szülő: igazolás beküldése, beküldött igazolások ---------- */
  function weekdays(a, b) { var n = 0, d = parseIso(a), e = parseIso(b); for (var i = 0; d <= e && i < 40; i++) { if (d.getDay() % 6) n++; d.setDate(d.getDate() + 1); } return n; }
  function pageKidExc(main, sid, params, seg) {
    kidPage(main, sid, S.t('Igazolások'), function (k, head) {
      var t0 = tok, arch = !!k.c.archived, lim = k.c.excuse_days == null ? 3 : +k.c.excuse_days;
      if (!k.parent) { main.innerHTML = head + '<p class="card pad">' + S.t('Igazolást a szülő küldhet.') + '</p>'; return; }
      main.innerHTML = head + viewSwitch({ self: k.self, tabs: kidTabs(k), kid: k }, 'i') + '<div id="nl-xw">' + loading() + '</div>';
      flash = '';
      Promise.all([
        q(sb.from('naplo_attendance').select('lesson_id,subject_id,date,status,late_minutes,justification').eq('student_id', sid).neq('status', 'jelen').gte('date', schoolYearStart())),
        q(sb.from('naplo_excuses').select('*').eq('student_id', sid).order('created_at', { ascending: false }).limit(200))
      ]).then(function (r) {
        var att = r[0] || [], lids = {}; att.forEach(function (a) { lids[a.lesson_id] = 1; });
        return (Object.keys(lids).length ? q(sb.from('naplo_lessons').select('id,period').in('id', Object.keys(lids))) : Promise.resolve([])).then(function (ls) {
          if (t0 !== tok) return;
          var L = {}; (ls || []).forEach(function (l) { L[l.id] = l; });
          draw(att, r[1] || [], L);
        });
      }).catch(function (e) { var b = main.querySelector('#nl-xw'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
      function draw(att, xs, L) {
        var open = xs.filter(function (e) { return e.status === 'bekuldve'; });
        var pend = att.filter(function (a) { return a.justification === 'varakozik' && !open.some(function (e) { return exMatch(e, a); }); })
          .sort(function (a, b) { return a.date === b.date ? ((L[a.lesson_id] || {}).period || 0) - ((L[b.lesson_id] || {}).period || 0) : a.date < b.date ? -1 : 1; });
        var preset = String(params.orak || '').split(',').filter(function (x) { return UUID.test(x); });
        var used = exUsed(xs, sid), pendD = open.reduce(function (a, e) { return a + (+e.days || 0); }, 0);
        var mode = pend.length ? 'orak' : 'idoszak';
        var box = main.querySelector('#nl-xw');
        box.innerHTML = (arch ? '<p class="card pad muted">' + S.t('Az osztály archivált: új igazolás nem küldhető.') + '</p>' :
          '<form id="nl-xf2" class="card pad nl-lform" novalidate><h2 class="nl-h2">' + S.t('📨 Új igazolás') + '</h2>' +
          '<fieldset class="nl-who nl-who2"><legend>' + S.t('Mit igazolsz?') + '</legend>' +
          whoOpt('nl-xm', 'orak', mode === 'orak', '🗓', S.t('Hiányzásokat, amelyek igazolásra várnak'), pend.length ? S.t('{n} óra vár igazolásra', { n: pend.length }) : S.t('most nincs ilyen 🎉')) +
          whoOpt('nl-xm', 'idoszak', mode === 'idoszak', '📆', S.t('Egy időszakot'), S.t('pl. ha előre tudod, hogy hiányozni fog')) + '</fieldset>' +
          '<div class="nl-wbox" data-for="orak">' + (pend.length ? '<p class="row nl-selall"><button type="button" class="btn" data-a="all">' + S.t('☑ Mind') + '</button><button type="button" class="btn" data-a="none">' + S.t('☐ Egyik sem') + '</button></p><ul class="nl-plist nl-pick">' + pend.map(function (a) {
            return '<li><label class="nl-chk"><input type="checkbox" data-l="' + a.lesson_id + '"' + (!preset.length || preset.indexOf(a.lesson_id) >= 0 ? ' checked' : '') + '> <span>' + absLine(a, L, k.sub) + '</span></label></li>';
          }).join('') + '</ul>' : '<p class="muted">' + S.t('Nincs igazolásra váró hiányzás. 🎉') + '</p>') + '</div>' +
          '<div class="nl-wbox" data-for="idoszak"><div class="nl-two"><label class="nl-f"><span>' + S.t('Ettől') + '</span><input type="date" id="nl-xd1" value="' + today() + '"></label>' +
          '<label class="nl-f"><span>' + S.t('Eddig') + '</span><input type="date" id="nl-xd2" value="' + today() + '"></label></div>' +
          '<p class="muted nl-hint">' + S.t('Legfeljebb 32 nap, és legfeljebb 30 nappal előre. Ha elfogadják, a később beírt hiányzás is magától igazolt lesz ezekre a napokra.') + '</p></div>' +
          '<fieldset class="nl-who nl-reasons"><legend>' + S.t('Mi volt az oka?') + '</legend>' + EXR.map(function (x, i) { return whoOpt('nl-xr', x[0], i === 0, x[1].split(' ')[0], x[1].replace(/^\S+\s/, ''), ''); }).join('') + '</fieldset>' +
          '<label class="nl-f"><span>' + S.t('Rövid indoklás (az „egyéb” oknál kötelező)') + '</span><textarea id="nl-xn" rows="3" maxlength="500" placeholder="' + esc(S.t('pl. Lázas volt, otthon maradt.')) + '"></textarea></label>' +
          '<p class="muted nl-hint">' + S.t('🔒 Az igazolást csak az osztályfőnök és a gyermek szülei látják. Részletes egészségügyi adatot nem kell leírni.') + '</p>' +
          '<div id="nl-xq"></div>' +
          '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-xsv">' + S.t('📨 Beküldés az osztályfőnöknek') + '</button>' + msgBox('nl-xm2') + '</div></form>') +
          '<h2 class="nl-h2">' + S.t('📋 Beküldött igazolások') + '</h2>' +
          (xs.length ? '<ul class="nl-xlist">' + xs.map(function (e) {
            return '<li class="card pad nl-exc st-' + e.status + '" data-id="' + e.id + '"><div class="nl-exh"><b>' + dRange(e.date_from, e.date_to) + '</b> <span class="badge ' + EXSC[e.status] + '">' + EXS[e.status] + '</span></div>' +
              '<p class="nl-exd">' + EXRM[e.reason] + ' · ' + S.t('{n} nap', { n: e.days }) + (e.lesson_ids ? ' · ' + S.t('{n} óra', { n: e.lesson_ids.length }) : '') + ' · <small class="muted">' + esc(S.t('beküldve: {t}', { t: ago(e.created_at) })) + '</small></p>' +
              (e.note ? '<blockquote class="nl-exn">' + nlBody(e.note) + '</blockquote>' : '') +
              (e.decided_at ? '<p class="nl-exdec">' + esc(S.t('Az osztályfőnök döntése ({t})', { t: ago(e.decided_at) })) + (e.decision_note ? ': „' + esc(e.decision_note) + '”' : '') + '</p>' : '') +
              (e.status === 'bekuldve' && !arch ? '<p><button type="button" class="btn" data-w="1">' + S.t('↩ Visszavonom') + '</button></p>' : '') + '</li>';
          }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Még nem küldtél igazolást.') + '</p>');
        box.addEventListener('click', function (ev) {
          var b = ev.target.closest && ev.target.closest('button[data-w]'); if (!b) return;
          ask(S.t('Visszavonod ezt az igazolást?'), { ok: S.t('↩ Igen, visszavonom') }).then(function (ok) {
            if (!ok) return;
            busy(b, true);
            q(sb.rpc('naplo_excuse_withdraw', { p_id: b.closest('.nl-exc').getAttribute('data-id') })).then(function () { flash = S.t('↩ Az igazolás visszavonva.'); route(main, seg, {}); }, function (e) { busy(b, false); say(errText(e)); });
          });
        });
        var form = main.querySelector('#nl-xf2'); if (!form) return;
        var dirty = false, sent = false;
        function sel() { return [].map.call(form.querySelectorAll('.nl-pick input:checked'), function (i) { return i.getAttribute('data-l'); }); }
        function days() {
          if (radioVal(form, 'nl-xm') === 'idoszak') { var a = form.querySelector('#nl-xd1').value, b = form.querySelector('#nl-xd2').value; return a && b && b >= a ? weekdays(a, b) : 0; }
          var ds = {}; sel().forEach(function (l) { var a = pend.filter(function (x) { return x.lesson_id === l; })[0]; if (a) ds[a.date] = 1; }); return Object.keys(ds).length;
        }
        function paint() {
          var m = radioVal(form, 'nl-xm');
          [].forEach.call(form.querySelectorAll('.nl-wbox'), function (b) { b.hidden = b.getAttribute('data-for') !== m; });
          form.querySelector('#nl-xq').innerHTML = quotaHtml(used, days(), lim, pendD) + (used + days() > lim ? '<p class="muted nl-hint">' + S.t('Beküldheted, de az osztályfőnök dönt – lehet, hogy orvosi igazolást is kér.') + '</p>' : '');
          var n = m === 'orak' ? sel().length : days();
          form.querySelector('#nl-xsv').textContent = m === 'orak' ? S.t('📨 Beküldés az osztályfőnöknek ({n} óra)', { n: n }) : S.t('📨 Beküldés az osztályfőnöknek ({n} nap)', { n: n });
        }
        form.addEventListener('change', function () { dirty = true; paint(); });
        form.addEventListener('input', function (ev) { if (ev.target.id === 'nl-xn') dirty = true; });
        form.addEventListener('click', function (ev) {
          var b = ev.target.closest && ev.target.closest('button[data-a]'); if (!b) return;
          [].forEach.call(form.querySelectorAll('.nl-pick input'), function (i) { i.checked = b.getAttribute('data-a') === 'all'; }); dirty = true; paint();
        });
        paint();
        guard = function () { return dirty && !sent && main.contains(form); };
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var m = radioVal(form, 'nl-xm'), rs = radioVal(form, 'nl-xr'), note = form.querySelector('#nl-xn').value.trim(), btn = form.querySelector('#nl-xsv');
          var p = { student_id: sid, reason: rs, note: note };
          if (m === 'orak') { p.lesson_ids = sel(); if (!p.lesson_ids.length) { setMsg(main, 'nl-xm2', S.t('Jelöld be, melyik órákat igazolod.')); return; } }
          else {
            p.date_from = form.querySelector('#nl-xd1').value; p.date_to = form.querySelector('#nl-xd2').value;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date_from) || !/^\d{4}-\d{2}-\d{2}$/.test(p.date_to) || p.date_to < p.date_from) { setMsg(main, 'nl-xm2', S.t('Add meg az időszakot (az „eddig” nem lehet korábbi az „ettől”-nél).')); return; }
          }
          if (rs === 'egyeb' && !note) { setMsg(main, 'nl-xm2', S.t('Az „egyéb” oknál írj rövid indoklást.')); form.querySelector('#nl-xn').focus(); return; }
          busy(btn, true); setMsg(main, 'nl-xm2', S.t('Küldés…'), true);
          q(sb.rpc('naplo_excuse_submit', { p: p })).then(function () {
            sent = true; flash = S.t('✔ Igazolás beküldve. Az osztályfőnök elbírálja – az eredményt itt látod.'); route(main, seg, {});
          }, function (e) { busy(btn, false); setMsg(main, 'nl-xm2', errText(e) + ' ' + S.t('(A beírt adatok megmaradtak.)')); });
        });
      }
    });
  }

  /* ---------- 👪 szülői / 🎒 diák kezdőlap: gyermekenként kártya ---------- */
  function family(box, my, cmap, smap) {
    var t0 = tok, links = my.links.slice().sort(function (a, b) { return huSort((smap[a.student_id] || {}).full_name || '', (smap[b.student_id] || {}).full_name || ''); });
    var ids = links.map(function (k) { return k.student_id; }), cids = {};
    links.forEach(function (k) { cids[k.class_id] = 1; }); cids = Object.keys(cids);
    var key = 'naplo.seen.' + me.id, seen = S.store.get(key, {}) || {}, now = Date.now();
    if (!seen.t || now - seen.t > 30 * 6e4) seen.p = seen.t || 0;
    seen.t = now; S.store.set(key, seen);
    var prev = seen.p || now - 7 * 864e5, wk = weekStart(), td = today();
    var since = new Date(Math.min(prev, now - 14 * 864e5)).toISOString();
    Promise.all([
      q(sb.from('naplo_attendance').select('lesson_id,student_id,subject_id,date,status,late_minutes,justification,updated_at').in('student_id', ids).neq('status', 'jelen').gte('date', schoolYearStart())),
      q(sb.from('naplo_notes').select('student_id,subject_id,date,kind,body,created_at').in('student_id', ids).gte('date', wk)),
      soft(q(sb.from('naplo_grades').select('id,class_id,student_id,subject_id,date,kind,category,value,text_grade,weight,topic,created_by,created_at').in('student_id', ids).gte('created_at', since).order('created_at', { ascending: false }).limit(100))),
      q(sb.from('naplo_subjects').select('id,name,class_id,teacher_id').in('class_id', cids)),
      soft(thrQ(function (sel) { return sb.from('naplo_threads').select(sel).in('class_id', cids).order('last_at', { ascending: false }).limit(200); })),
      soft(q(sb.rpc('naplo_unread'))),
      soft(q(sb.from('naplo_excuses').select('*').in('student_id', ids).order('created_at', { ascending: false }).limit(100))),
      soft(q(sb.from('naplo_classes').select('id,excuse_days').in('id', cids))),
      soft(q(sb.from('naplo_events').select(EVSEL).in('class_id', cids).gte('date', addDays(td, -62)).lte('date', addDays(td, 14)).order('date', { ascending: true }).limit(300))),
      thrStu(ids)
    ]).then(function (r) {
      var att = r[0] || [], lids = {}, tids = {};
      att.forEach(function (a) { if (a.justification === 'varakozik' || a.date >= wk) lids[a.lesson_id] = 1; });
      (r[4] || []).forEach(function (t) { if (t.teacher_id) tids[t.teacher_id] = 1; });
      return Promise.all([
        Object.keys(lids).length ? q(sb.from('naplo_lessons').select('id,period').in('id', Object.keys(lids).slice(0, 300))) : Promise.resolve([]),
        Object.keys(tids).length ? q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(tids))) : Promise.resolve([]),
        /* 🎨 a gyermek osztályaiban a tanárok sablonjai – a „ÚJ jegyek” csempéi is a jegyet adó tanár színeivel */
        Promise.all(cids.map(function (cid) { return tplPrime(cid, (r[3] || []).filter(function (s) { return s.class_id === cid; })).catch(function () { return null; }); }))
      ]).then(function (x) {
        if (t0 !== tok || !box.parentNode) return;
        var D = { att: att, notes: r[1] || [], grades: r[2] || [], sub: {}, thr: r[4], un: unreadIdx(r[5]), ex: r[6], lim: {}, L: {}, pn: {}, ev: r[8], ts: r[9] || {} };
        (r[3] || []).forEach(function (s) { D.sub[s.id] = s; });
        (r[7] || []).forEach(function (c) { D.lim[c.id] = c.excuse_days; });
        (x[0] || []).forEach(function (l) { D.L[l.id] = l; });
        (x[1] || []).forEach(function (p) { D.pn[p.user_id] = p.display_name; });
        var cur = S.store.get('naplo.kid', '');
        if (ids.indexOf(cur) < 0) cur = ids[0];
        function render() {
          box.innerHTML = '<div class="nl-famh"><h2>' + (links.some(function (k) { return k.kind === 'szulo'; }) ? S.t('👪 Gyermekeim') : S.t('🎒 Saját naplóm')) + '</h2><button type="button" class="btn" id="nl-rfh">' + S.t('↻ Frissítés') + '</button></div>' +
            (links.length > 1 ? '<div class="nl-kids" role="tablist" aria-label="' + esc(S.t('Gyermek választása')) + '">' + links.map(function (k) {
              var s = smap[k.student_id] || {}, n = (D.un.stu[k.student_id] || 0) + (D.un.bc[k.class_id] || 0);
              return '<button type="button" role="tab" class="nl-kidb' + (k.student_id === cur ? ' on' : '') + '" aria-selected="' + (k.student_id === cur) + '" data-k="' + k.student_id + '">' + esc((s.full_name || '?').split(' ').slice(-1)[0]) + (n ? ' <span class="nl-unb">' + n + '</span>' : '') + '</button>';
            }).join('') + '</div>' : '') + kidCard(links.filter(function (k) { return k.student_id === cur; })[0]);
          box.querySelector('#nl-rfh').addEventListener('click', function () { var nb = box.cloneNode(false); nb.innerHTML = loading(); box.parentNode.replaceChild(nb, box); family(nb, my, cmap, smap); });
          /* 🖼️ a tanár által ehhez az osztályhoz rendelt szókártya-gyűjtemények (js/szokartya.js, szokartya-2.sql) */
          var kc = links.filter(function (k) { return k.student_id === cur; })[0], szb = document.createElement('div');
          szb.className = 'nl-szkbox'; box.appendChild(szb);
          if (kc) (S.afterLazy || function (f) { f(); })(function () { if (S.szkClassCards && szb.isConnected) S.szkClassCards(szb, [kc.class_id], function () {}); });
        }
        function kidCard(k) {
          var sid = k.student_id, s = smap[sid] || { full_name: '?' }, c = cmap[k.class_id] || {}, par = k.kind === 'szulo', self = '#/naplo/d/' + sid;
          var A = D.att.filter(function (a) { return a.student_id === sid; }), N = D.notes.filter(function (n) { return n.student_id === sid; }), G = D.grades.filter(function (g) { return g.student_id === sid; });
          var X = (D.ex || []).filter(function (e) { return e.student_id === sid; }), open = X.filter(function (e) { return e.status === 'bekuldve'; });
          var tA = A.filter(function (a) { return a.date === td; }), wA = A.filter(function (a) { return a.date >= wk; });
          var pend = par ? A.filter(function (a) { return a.justification === 'varakozik' && !open.some(function (e) { return exMatch(e, a); }); }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }) : [];
          var newG = G.filter(function (g) { return ms(g.created_at) > prev; });
          var thr = (D.thr || []).filter(function (t) { return t.class_id === k.class_id && kidSees(t, sid, D.ts); });
          var unT = thr.filter(function (t) { return D.un.th[t.id]; }), unN = unT.reduce(function (a, t) { return a + D.un.th[t.id]; }, 0);
          var wh = wA.filter(function (a) { return a.status === 'hianyzik'; }).length, wk2 = wA.filter(function (a) { return a.status === 'keses'; }).length;
          var isNew = function (ts) { return ms(ts) > prev ? ' <span class="nl-new">' + S.t('ÚJ') + '</span>' : ''; };
          var todayTxt = tA.length ? S.t('Ma: {h} hiányzott óra, {k} késés.', { h: tA.filter(function (a) { return a.status === 'hianyzik'; }).length, k: tA.filter(function (a) { return a.status === 'keses'; }).length }) :
            S.t('Ma nincs rögzített hiányzás vagy késés. 🙂');
          var nw = function (g) { return (D.sub[g.subject_id] || {}).name || ''; };
          var td14 = addDays(td, 14), EV = (D.ev || []).filter(function (e) { return e.class_id === k.class_id && evEnd(e) >= td && e.date <= td14; });
          return '<section class="card pad nl-kid" aria-label="' + esc(s.full_name) + '"><div class="nl-kidh"><h3>' + (par ? '🧒 ' : '🎒 ') + esc(s.full_name) + ' <small class="muted">' + esc(c.name || '') + '</small></h3>' +
            (unN ? '<a class="nl-unb" href="' + self + '/uzenetek">' + S.t('✉️ {n} új üzenet', { n: unN }) + '</a>' : '') + '</div>' +
            '<p class="nl-today ' + (tA.length ? 'w' : 'ok') + '">' + esc(todayTxt) + '</p>' +
            '<div class="nl-tiles nl-wtiles">' + tile(wh, S.t('hiányzott óra a héten'), '', wh ? 'bad' : 'ok') + tile(wk2, S.t('késés a héten'), '', wk2 ? 'warn' : '') +
              tile(N.length, S.t('feljegyzés a héten'), N.filter(function (n) { return n.kind === 'dicseret'; }).length ? S.t('⭐ ebből dicséret: {n}', { n: N.filter(function (n) { return n.kind === 'dicseret'; }).length }) : '', '') +
              tile(newG.length, S.t('új jegy'), S.t('a legutóbbi belépés óta'), newG.length ? 'ok' : '') + '</div>' +
            (unT.length ? '<div class="nl-kblk"><h4>' + S.t('✉️ Olvasatlan üzenetek') + '</h4><ul class="nl-thl">' + unT.slice(0, 5).map(function (t) {
              return threadLi(t, D.un.th[t.id], self + '/uzenet/' + t.id, kidThrLabel({ sub: D.sub }, t, D.pn));
            }).join('') + '</ul></div>' : '') +
            (pend.length && !c.archived ? '<div class="nl-kblk nl-pend"><h4>' + S.t('📨 Igazolásra vár ({n} óra)', { n: pend.length }) + '</h4><ul class="nl-plist nl-pick">' + pend.slice(0, 12).map(function (a) {
              return '<li><label class="nl-chk"><input type="checkbox" data-l="' + a.lesson_id + '" checked> <span>' + absLine(a, D.L, D.sub) + isNew(a.updated_at) + '</span></label></li>';
            }).join('') + '</ul>' + (pend.length > 12 ? '<p class="muted">' + S.t('… és még {n}. Az összeset az Igazolások oldalon látod.', { n: pend.length - 12 }) + '</p>' : '') +
              '<p><button type="button" class="btn primary nl-big nl-xgo" data-s="' + sid + '">' + S.t('📨 Igazolás beküldése') + '</button></p></div>' : '') +
            (D.ev != null ? '<div class="nl-kblk nl-upc"><h4>' + S.t('🗓 Közelgő események (14 nap)') + '</h4>' + (EV.length ? '<ul class="nl-glist">' + EV.slice(0, 6).map(function (e) {
              return '<li>' + evChip(e, D.sub, '') + ' <small class="muted">' + esc(e.date <= td && evEnd(e) >= td ? S.t('most / ma') : shortDay(e.date)) + (e.start_time ? ' ' + evTime(e) : '') + '</small>' + isNew(e.created_at) + '</li>';
            }).join('') + '</ul>' + (EV.length > 6 ? '<p class="muted">' + S.t('… és még {n}.', { n: EV.length - 6 }) + '</p>' : '') : '<p class="muted">' + S.t('A következő két hétben nincs kiírt esemény.') + '</p>') +
              '<p><a class="chip" href="' + self + '/naptar">' + S.t('🗓 Teljes naptár') + '</a></p></div>' : '') +
            (G.length ? '<div class="nl-kblk"><h4>' + S.t('🔢 Legutóbbi jegyek') + '</h4><ul class="nl-glist">' + G.slice(0, 8).map(function (g) {
              return '<li>' + gChip(g, false) + ' <span><b>' + esc(nw(g)) + '</b> <small class="muted">' + (g.kind === 'evkozi' ? esc(catName(g.category, tplOf(g))) : TERM[g.kind]) + ' · ' + shortDay(g.date) + '</small>' + isNew(g.created_at) + '</span></li>';
            }).join('') + '</ul></div>' : '') +
            (N.length ? '<div class="nl-kblk"><h4>' + S.t('📝 Feljegyzések a héten') + '</h4><ul class="nl-glist">' + N.map(function (n) {
              return '<li>' + noteSpan(n) + ' <span><small class="muted">' + shortDay(n.date) + ' · ' + esc(nw(n)) + '</small>' + (n.body ? ' – ' + esc(n.body) : '') + isNew(n.created_at) + '</span></li>';
            }).join('') + '</ul></div>' : '') +
            (par && X.length ? '<div class="nl-kblk"><h4>' + S.t('📋 Beküldött igazolások') + '</h4><ul class="nl-glist">' + X.slice(0, 3).map(function (e) {
              return '<li><span class="badge ' + EXSC[e.status] + '">' + EXS[e.status] + '</span> <span>' + dRange(e.date_from, e.date_to) + ' · ' + EXRM[e.reason] + (e.decision_note ? ' – „' + esc(e.decision_note) + '”' : '') + '</span></li>';
            }).join('') + '</ul></div>' : '') +
            (D.thr == null ? '<p class="muted nl-hint">' + S.t('ℹ️ Az üzenetek és az igazolások a szerver frissítése után lesznek elérhetők.') + '</p>' : '') +
            '<div class="nl-kbtns">' + (par && !c.archived && D.thr != null ? '<a class="btn primary nl-big" href="' + self + '/uzenet/uj">' + S.t('✉️ Üzenet a tanárnak') + '</a>' : '') +
            '<a class="btn nl-big" href="' + self + '">' + S.t('📅 Mulasztások') + '</a><a class="btn nl-big" href="' + self + '?nezet=jegyek">' + S.t('🔢 Jegyek') + '</a>' +
            (D.thr != null ? '<a class="btn nl-big" href="' + self + '/uzenetek">' + S.t('✉️ Üzenetek') + '</a>' : '') +
            (par && D.ex != null ? '<a class="btn nl-big" href="' + self + '/igazolasok">' + S.t('📨 Igazolások') + (open.length ? ' (' + open.length + ')' : '') + '</a>' : '') + '</div></section>';
        }
        render();
        box.addEventListener('click', function (ev) {
          var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
          if (b.hasAttribute('data-k')) { cur = b.getAttribute('data-k'); S.store.set('naplo.kid', cur); render(); var nb = box.querySelector('.nl-kidb.on'); if (nb) nb.focus(); }
          else if (b.classList.contains('nl-xgo')) {
            var l = [].map.call(box.querySelectorAll('.nl-pend input:checked'), function (i) { return i.getAttribute('data-l'); });
            if (!l.length) { say(S.t('Jelöld be, melyik órákat igazolod.')); return; }
            location.hash = '#/naplo/d/' + b.getAttribute('data-s') + '/igazolasok?orak=' + l.join(',');
          }
        });
      });
    }).catch(function (e) { if (box.parentNode) box.innerHTML = '<p class="nl-msg bad card pad">' + esc(errText(e)) + '</p>'; });
  }

  /* ================= 🗓 naptár és 📊 kimutatások (5. kör, supabase/naplo-4.sql) ================= */
  var EVK = [['dolgozat', '📝', S.t('Dolgozat')], ['temazaro', '📘', S.t('Témazáró')], ['szobeli', '🗣', S.t('Szóbeli felelés')], ['hazi', '🏠', S.t('Házi feladat határidő')],
    ['kirandulas', '🚌', S.t('Kirándulás')], ['szuloi', '👪', S.t('Szülői értekezlet')], ['fogadoora', '🤝', S.t('Fogadóóra')], ['unnepseg', '🎉', S.t('Ünnepség')],
    ['szunet', '🏖', S.t('Tanítási szünet')], ['egyeb', '📌', S.t('Egyéb')]];
  var EVKM = {}; EVK.forEach(function (k) { EVKM[k[0]] = k; });
  var EV_SZ = ['dolgozat', 'temazaro', 'szobeli', 'hazi'];   /* a szaktanár csak ezeket veheti fel, a saját tantárgyához */
  var EV_TEST = ['dolgozat', 'temazaro'];
  var VIS = [['mindenki', '🎒', S.t('Mindenki (a diákok is)')], ['szulok', '👪', S.t('Tanárok és szülők')], ['tanarok', '👩‍🏫', S.t('Csak a tanárok')]];
  var VISM = {}; VIS.forEach(function (v) { VISM[v[0]] = v; });
  var EVSEL = 'id,class_id,subject_id,date,date_to,start_time,end_time,kind,title,description,visibility,created_by,created_at,updated_by,updated_at';
  var HUMON = [S.t('január'), S.t('február'), S.t('március'), S.t('április'), S.t('május'), S.t('június'), S.t('július'), S.t('augusztus'), S.t('szeptember'), S.t('október'), S.t('november'), S.t('december')];
  var WD = [S.t('H'), S.t('K'), S.t('Sze'), S.t('Cs'), S.t('P'), S.t('Szo'), S.t('V')];

  function evLabel(k) { return (EVKM[k] || [0, '', k])[2]; }
  function visLabel(v) { return (VISM[v] || [0, '', v])[2]; }
  function addDays(iso, n) { var d = parseIso(iso); d.setDate(d.getDate() + n); return isoDate(d); }
  function mondayOf(iso) { var d = parseIso(iso); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoDate(d); }
  function dayDiff(a, b) { return Math.round((parseIso(b) - parseIso(a)) / 864e5); }
  function hm(t) { return t ? String(t).slice(0, 5) : ''; }
  function evEnd(e) { return e.date_to || e.date; }
  function evOn(e, d) { return e.date <= d && evEnd(e) >= d; }
  function evTime(e) { return e.start_time ? hm(e.start_time) + (e.end_time ? '–' + hm(e.end_time) : '') : ''; }
  function evWhen(e) { return (e.date_to ? dRange(e.date, e.date_to) : huDate(e.date) + ' ' + huDay(e.date)) + (e.start_time ? ', ' + evTime(e) : ''); }
  function evSort(a, b) { return a.date !== b.date ? (a.date < b.date ? -1 : 1) : (a.start_time || '99') < (b.start_time || '99') ? -1 : (a.start_time || '99') > (b.start_time || '99') ? 1 : huSort(a.title, b.title); }
  function monthName(ym) { var p = String(ym).split('-'); return p[0] + '. ' + HUMON[+p[1] - 1]; }
  function isPhone() { return !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches); }
  function canEditEv(ctx, e) {
    if (ctx.cls.archived) return false;
    if (ctx.owner) return true;
    return EV_SZ.indexOf(e.kind) >= 0 && !!e.subject_id && ctx.canWrite(e.subject_id) && ctx.sub[e.subject_id].teacher_id === me.id;
  }
  function evChip(e, sub, href, compact) {
    var k = EVKM[e.kind] || EVKM.egyeb, s = sub && sub[e.subject_id];
    var tip = evLabel(e.kind) + ': ' + e.title + (s ? ' – ' + s.name : '') + ' · ' + evWhen(e) + (e.visibility !== 'mindenki' ? ' · ' + visLabel(e.visibility) : '');
    var inner = '<span class="nl-evi" aria-hidden="true">' + k[1] + '</span><span class="nl-evt">' + (e.start_time && !compact ? '<b>' + hm(e.start_time) + '</b> ' : '') + esc(e.title) + (s && !compact ? ' <small>· ' + esc(s.name) + '</small>' : '') + '</span>' +
      (e.visibility === 'tanarok' ? '<span class="nl-evv" title="' + esc(visLabel('tanarok')) + '">🔒</span>' : '');
    return href ? '<a class="nl-evc ek-' + e.kind + '" href="' + href + '" title="' + esc(tip) + '">' + inner + '</a>' : '<span class="nl-evc ek-' + e.kind + '" title="' + esc(tip) + '">' + inner + '</span>';
  }
  function loadEvents(cids, from, to) {
    return q(sb.from('naplo_events').select(EVSEL).in('class_id', cids).gte('date', addDays(from, -62)).lte('date', to).order('date', { ascending: true }).limit(1000)).then(function (r) {
      return (r || []).filter(function (e) { return evEnd(e) >= from; }).sort(evSort);
    });
  }

  /* ---------- .ics (RFC 5545): egész napos esemény DATE értékkel, időpontos esemény UTC-ben (VTIMEZONE nélkül, helyesen) ---------- */
  function icsEsc(v) { return String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n'); }
  function icsFold(line) { /* legfeljebb 75 bájt soronként (UTF-8), több bájtos jelet nem vág ketté */
    var out = [], cur = '', n = 0, lim = 75;
    for (var i = 0; i < line.length; i++) {
      var c = line.charCodeAt(i), ch = line.charAt(i), b = c < 0x80 ? 1 : c < 0x800 ? 2 : 3;
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < line.length) { ch += line.charAt(++i); b = 4; }
      if (n + b > lim) { out.push(cur); cur = ''; n = 0; lim = 74; }
      cur += ch; n += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  function utcStamp(ms) { var d = new Date(ms); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z'; }
  function lastSunUtc(y, m) { var d = new Date(Date.UTC(y, m + 1, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d.getTime(); }
  /* budapesti helyi idő → UTC: nyári idő (UTC+2) március utolsó vasárnapján 01:00 UTC-től október utolsó vasárnapján 01:00 UTC-ig, egyébként UTC+1 */
  function budUtc(iso, t) {
    var p = iso.split('-'), h = String(t).split(':'), y = +p[0], loc = Date.UTC(y, +p[1] - 1, +p[2], +h[0], +h[1] || 0);
    var a = lastSunUtc(y, 2) + 36e5, b = lastSunUtc(y, 9) + 36e5, u = loc - 72e5;
    return utcStamp(u >= a && u < b ? u : loc - 36e5);
  }
  function icsBuild(name, evs, sub) {
    var now = utcStamp(Date.now()), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MiTudi//Tanari naplo//HU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + icsEsc(name)];
    evs.forEach(function (e) {
      var s = sub && sub[e.subject_id], d = function (x) { return x.replace(/-/g, ''); };
      L.push('BEGIN:VEVENT', 'UID:' + e.id + '@naplo.mitudi.hu', 'DTSTAMP:' + now);
      if (e.start_time && !e.date_to) {
        L.push('DTSTART:' + budUtc(e.date, e.start_time));
        if (e.end_time) L.push('DTEND:' + budUtc(e.date, e.end_time));
      } else {
        L.push('DTSTART;VALUE=DATE:' + d(e.date), 'DTEND;VALUE=DATE:' + d(addDays(evEnd(e), 1)));
      }
      L.push('SUMMARY:' + icsEsc(evLabel(e.kind) + ': ' + e.title + (s ? ' (' + s.name + ')' : '')));
      if (e.description) L.push('DESCRIPTION:' + icsEsc(e.description));
      L.push('CATEGORIES:' + icsEsc(evLabel(e.kind)));
      if (e.updated_at && !isNaN(Date.parse(e.updated_at))) L.push('LAST-MODIFIED:' + utcStamp(Date.parse(e.updated_at)));
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(icsFold).join('\r\n') + '\r\n';
  }
  function syStart(cls) { var m = /^(\d{4})\//.exec((cls && cls.school_year) || ''); return m ? m[1] + '-09-01' : schoolYearStart(); }
  function icsExport(btn, o) {
    var from = syStart(o.cls), to = (+from.slice(0, 4) + 1) + '-08-31';
    busy(btn, true);
    loadEvents(o.cids, from, to).then(function (evs) {
      busy(btn, false);
      if (!evs.length) { say(S.t('Ebben a tanévben még nincs esemény – nincs mit exportálni.')); return; }
      fileDownload('naptar-' + fileSafe(o.name) + '-' + from.slice(0, 4) + '.ics', icsBuild(o.name, evs, o.sub), 'text/calendar;charset=utf-8');
    }, function (e) { busy(btn, false); say(errText(e)); });
  }

  /* ---------- naptár nézet (tanár: szerkeszthető; szülő / diák: csak olvasás) ---------- */
  function calView(main, o) {
    /* o: { head, self, cids, cls, sub, extras (órák, jegyek kapcsoló), canAdd, evHref(e), newHref(nap), name, note, params } */
    var p = o.params || {}, t0 = tok, td = today();
    var view = /^(honap|het|lista)$/.test(p.nezet || '') ? p.nezet : (isPhone() ? 'lista' : 'honap');
    var nap = /^\d{4}-\d{2}-\d{2}$/.test(p.nap || '') ? p.nap : '';
    var ym = /^\d{4}-\d{2}$/.test(p.ho || '') ? p.ho : (nap || td).slice(0, 7);
    var wk = mondayOf(nap || (p.ho ? ym + '-01' : td));
    var opt = S.store.get('naplo.calopt', {}) || {}, from, to, title, prevQ, nextQ;
    if (view === 'het') {
      from = wk; to = addDays(wk, 6); title = dRange(from, to);
      prevQ = { nap: addDays(wk, -7) }; nextQ = { nap: addDays(wk, 7) };
    } else {
      var rg = monthRange(ym), pm = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 2, 1), nm = new Date(+ym.slice(0, 4), +ym.slice(5, 7), 1);
      from = view === 'honap' ? mondayOf(rg[0]) : rg[0]; to = view === 'honap' ? addDays(mondayOf(rg[1]), 6) : rg[1]; title = monthName(ym);
      prevQ = { ho: isoDate(pm).slice(0, 7) }; nextQ = { ho: isoDate(nm).slice(0, 7) };
    }
    function href(x) {
      var a = [], v = x.nezet || (p.nezet ? view : '');
      if (v) a.push('nezet=' + v);
      if (x.ho) a.push('ho=' + x.ho);
      if (x.nap) a.push('nap=' + x.nap);
      return o.self + (a.length ? '?' + a.join('&') : '');
    }
    var V = [['honap', S.t('Hónap')], ['het', S.t('Hét')], ['lista', S.t('Lista')]];
    main.innerHTML = o.head +
      '<div class="nl-calbar"><div class="nl-calnav"><a class="btn" href="' + href(prevQ) + '" aria-label="' + esc(view === 'het' ? S.t('Előző hét') : S.t('Előző hónap')) + '">‹</a>' +
      '<a class="btn" href="' + href(view === 'het' ? { nap: td } : { ho: td.slice(0, 7) }) + '">' + S.t('Ma') + '</a>' +
      '<a class="btn" href="' + href(nextQ) + '" aria-label="' + esc(view === 'het' ? S.t('Következő hét') : S.t('Következő hónap')) + '">›</a>' +
      '<h2 class="nl-calt">' + esc(title) + '</h2></div>' +
      '<nav class="nl-tabs nl-vsw2" aria-label="' + esc(S.t('Nézet')) + '">' + V.map(function (x) {
        return '<a class="chip' + (x[0] === view ? ' on' : '') + '" href="' + href(x[0] === 'het' ? { nezet: x[0], nap: view === 'het' ? wk : (ym === td.slice(0, 7) ? td : ym + '-01') } : { nezet: x[0], ho: view === 'het' ? wk.slice(0, 7) : ym }) + '"' + (x[0] === view ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
      }).join('') + '</nav></div>' +
      '<div class="nl-bar nl-calopts">' + (o.canAdd ? '<a class="btn primary" href="' + o.newHref(nap || (td >= from && td <= to ? td : from)) + '">' + S.t('➕ Új esemény') + '</a>' : '') +
      (o.extras ? '<label class="nl-chk nl-sm2"><input type="checkbox" id="nl-col"' + (opt.l !== false ? ' checked' : '') + '> <span>' + S.t('tanítási órák') + '</span></label>' +
        '<label class="nl-chk nl-sm2"><input type="checkbox" id="nl-cog"' + (opt.g ? ' checked' : '') + '> <span>' + S.t('beírt jegyek') + '</span></label>' : '') +
      '<button type="button" class="btn" id="nl-ics">' + S.t('📆 Exportálás (.ics)') + '</button><button type="button" class="btn" id="nl-rfc">' + S.t('↻ Frissítés') + '</button></div>' +
      '<div id="nl-cal" aria-live="polite">' + loading() + '</div><div id="nl-cday"></div>' +
      '<p class="muted nl-legend nl-evleg">' + EVK.map(function (k) { return '<span class="nl-evc ek-' + k[0] + '"><span class="nl-evi" aria-hidden="true">' + k[1] + '</span><span class="nl-evt">' + k[2] + '</span></span>'; }).join(' ') + '</p>' +
      (o.note ? '<p class="muted nl-legend">' + o.note + '</p>' : '');
    flash = '';
    main.querySelector('#nl-rfc').addEventListener('click', function () { route(main, o.seg, o.params); });
    main.querySelector('#nl-ics').addEventListener('click', function () { icsExport(this, o); });
    [['#nl-col', 'l'], ['#nl-cog', 'g']].forEach(function (x) {
      var el = main.querySelector(x[0]);
      if (el) el.addEventListener('change', function () { opt[x[1]] = el.checked; S.store.set('naplo.calopt', opt); route(main, o.seg, o.params); });
    });
    Promise.all([
      loadEvents(o.cids, from, to),
      /* tanítási órák: az indítás időpontjával (▶️ élő óra, naplo-13.sql), ennek híján az óraszámmal */
      o.extras && opt.l !== false ? lessonsQ(function (cols) { return sb.from('naplo_lessons').select(cols).in('class_id', o.cids).gte('date', from).lte('date', to).order('date', { ascending: true }).limit(1000); }, 'id,class_id,subject_id,date,period,topic') : Promise.resolve([]),
      o.extras && opt.g ? soft(q(sb.from('naplo_grade_columns').select('id,subject_id,date,category,topic').in('class_id', o.cids).gte('date', from).lte('date', to).limit(1000))) : Promise.resolve([])
    ]).then(function (r) {
      if (t0 !== tok) return;
      var evs = r[0], les = r[1] || [], gcs = r[2] || [], box = main.querySelector('#nl-cal'), dayBox = main.querySelector('#nl-cday');
      var sel = nap && nap >= from && nap <= to ? nap : (td >= from && td <= to ? td : '');
      function on(d) { return evs.filter(function (e) { return evOn(e, d); }); }
      /* időrend: az indítás ideje, ennek híján a csengetési rend szerinti kezdés */
      var bst = bellStarts();
      function lMin(l) { var s = lStart(l), d = s && new Date(s); return d && !isNaN(d) ? d.getHours() * 60 + d.getMinutes() : bst[l.period - 1] || 0; }
      function lOn(d) { return les.filter(function (l) { return l.date === d; }).sort(function (a, b) { return lMin(a) - lMin(b) || a.period - b.period; }); }
      function lTxt(x, short) { var s = lStart(x); return (s ? hmOf(s) + ' ' : x.period + '. ') + subN(x.subject_id) + (short ? '' : ' ' + (o.name || '')); }
      function lItem(x, full) {
        var inner = '🕐 ' + (lStart(x) ? '<b>' + hmOf(lStart(x)) + '</b> ' : x.period + '. ') + esc(subN(x.subject_id)) + (full ? ' ' + esc(o.name || '') + (x.topic ? ' – ' + esc(x.topic) : '') : '') + (lRunning(x) ? ' 🔴' : '');
        var h = o.lessonHref ? o.lessonHref(x) : '', tip = esc(lTxt(x) + (lEnd(x) ? '–' + hmOf(lEnd(x)) : '') + (lRunning(x) ? ' (' + S.t('folyamatban') + ')' : ''));
        return h ? '<a class="nl-cx nl-cxl" href="' + h + '" title="' + tip + '">' + inner + '</a>' : '<span class="nl-cx" title="' + tip + '">' + inner + '</span>';
      }
      function gOn(d) { return gcs.filter(function (g) { return g.date === d; }); }
      function tests(d) { return on(d).filter(function (e) { return EV_TEST.indexOf(e.kind) >= 0; }).length; }
      function subN(id) { return (o.sub[id] || {}).name || '?'; }
      function extrasHtml(d, full) {
        var l = lOn(d), g = gOn(d), h = '';
        if (l.length) h += full || l.length <= 2 ? l.map(function (x) { return lItem(x, full); }).join('') :
          '<span class="nl-cx" title="' + esc(l.map(function (x) { return lTxt(x, true); }).join(', ')) + '">🕐 ' + S.t('{n} óra', { n: l.length }) + '</span>';
        if (g.length) h += g.map(function (x) { return '<span class="nl-cx">🔢 ' + esc(subN(x.subject_id)) + (full ? ' – ' + esc(catName(x.category, tplOf(x))) + (x.topic ? ': ' + esc(x.topic) : '') : '') + '</span>'; }).join('');
        return h;
      }
      function warnHtml(d) { var n = tests(d); return n > 2 ? '<span class="nl-cwarn" title="' + esc(S.t('{n} dolgozat / témazáró egy napon', { n: n })) + '">⚠️ ' + n + '</span>' : ''; }
      function evItem(e) {
        var h = o.evHref ? o.evHref(e) : '';
        return '<li class="nl-evli">' + evChip(e, o.sub, h) + '<span class="nl-evmeta muted">' + esc(evWhen(e)) + (o.extras ? ' · ' + esc(visLabel(e.visibility)) : '') + '</span>' +
          (e.description ? '<span class="nl-evdesc">' + nlBody(e.description) + '</span>' : '') + '</li>';
      }
      function dayPanel(d) {
        if (!d) { dayBox.innerHTML = ''; return; }
        var E = on(d), x = o.extras ? extrasHtml(d, true) : '', n = tests(d);
        dayBox.innerHTML = '<section class="card pad nl-cdp"><div class="nl-cdph"><h3>' + huDate(d) + ' ' + esc(huDay(d)) + (d === td ? ' <span class="badge l1">' + S.t('ma') + '</span>' : '') + '</h3>' +
          (o.canAdd ? '<a class="btn sm" href="' + o.newHref(d) + '">' + S.t('➕ Új esemény erre a napra') + '</a>' : '') + '</div>' +
          (n >= 2 && o.extras ? '<p class="nl-evwarn">' + S.t('⚠️ Ezen a napon {n} dolgozat / témazáró van kiírva.', { n: n }) + '</p>' : '') +
          (E.length ? '<ul class="nl-evlist">' + E.map(evItem).join('') + '</ul>' : '<p class="muted">' + S.t('Nincs esemény ezen a napon.') + '</p>') +
          (x ? '<div class="nl-cxs">' + x + '</div>' : '') + '</section>';
      }
      if (view === 'honap') {
        var rows = [], d = from;
        while (d <= to) { var w = []; for (var i = 0; i < 7; i++) { w.push(d); d = addDays(d, 1); } rows.push(w); }
        box.innerHTML = '<div class="nl-monw"><table class="nl-month"><caption class="nl-vh">' + esc(title) + '</caption><thead><tr>' + WD.map(function (x, i) { return '<th scope="col"' + (i > 4 ? ' class="we"' : '') + '>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (w) {
            return '<tr>' + w.map(function (dd, i) {
              var E = on(dd), cls = 'nl-cd' + (dd.slice(0, 7) !== ym ? ' out' : '') + (dd === td ? ' today' : '') + (i > 4 ? ' we' : '') + (dd === sel ? ' sel' : '') + (E.some(function (e) { return e.kind === 'szunet'; }) ? ' off' : '');
              return '<td class="' + cls + '" data-d="' + dd + '"><button type="button" class="nl-cdn" data-d="' + dd + '" aria-label="' + esc(huDate(dd) + ' ' + huDay(dd) + (E.length ? ', ' + S.t('{n} esemény', { n: E.length }) : '')) + '"' + (dd === sel ? ' aria-pressed="true"' : '') + '>' + (+dd.slice(8)) + '</button>' + warnHtml(dd) +
                '<div class="nl-cdev">' + E.slice(0, 3).map(function (e) { return evChip(e, o.sub, o.evHref ? o.evHref(e) : '', true); }).join('') + (E.length > 3 ? '<span class="nl-cmore">' + S.t('+{n} további', { n: E.length - 3 }) + '</span>' : '') + '</div>' +
                (o.extras ? '<div class="nl-cxs">' + extrasHtml(dd, false) + '</div>' : '') + '</td>';
            }).join('') + '</tr>';
          }).join('') + '</tbody></table></div><p class="muted nl-hint">' + S.t('Kattints egy napra a részletekért.') + '</p>';
        box.addEventListener('click', function (ev) {
          var t = ev.target, a = t.closest && t.closest('a'); if (a) return;
          var td2 = t.closest && t.closest('td[data-d]'); if (!td2) return;
          sel = td2.getAttribute('data-d');
          [].forEach.call(box.querySelectorAll('td.sel'), function (x) { x.classList.remove('sel'); var b = x.querySelector('.nl-cdn'); if (b) b.removeAttribute('aria-pressed'); });
          td2.classList.add('sel'); var nb = td2.querySelector('.nl-cdn'); if (nb) nb.setAttribute('aria-pressed', 'true');
          dayPanel(sel);
        });
        dayPanel(sel);
      } else if (view === 'het') {
        var days = []; for (var j = 0; j < 7; j++) days.push(addDays(wk, j));
        box.innerHTML = '<div class="nl-week">' + days.map(function (dd, i) {
          var E = on(dd), x = o.extras ? extrasHtml(dd, true) : '';
          return '<section class="card nl-wd' + (dd === td ? ' today' : '') + (i > 4 ? ' we' : '') + '"><h3>' + esc(huDay(dd)) + ' <small class="muted">' + dd.slice(5).replace('-', '. ') + '.</small>' + warnHtml(dd) +
            (o.canAdd ? ' <a class="nl-wadd" href="' + o.newHref(dd) + '" title="' + esc(S.t('Új esemény erre a napra')) + '" aria-label="' + esc(S.t('Új esemény: {d}', { d: huDate(dd) })) + '">＋</a>' : '') + '</h3>' +
            (E.length ? '<ul class="nl-evlist">' + E.map(evItem).join('') + '</ul>' : (x ? '' : '<p class="muted nl-wempty">–</p>')) + (x ? '<div class="nl-cxs">' + x + '</div>' : '') + '</section>';
        }).join('') + '</div>';
      } else {
        var out = [], dd2 = from;
        while (dd2 <= to) {
          var E2 = evs.filter(function (e) { return e.date === dd2 || (dd2 === from && e.date < from); }), x2 = o.extras ? extrasHtml(dd2, false) : '';
          if (E2.length || x2) out.push('<li class="nl-day' + (dd2 === td ? ' today' : '') + '">' + huDate(dd2) + ' ' + esc(huDay(dd2)) + (dd2 === td ? ' <span class="badge l1">' + S.t('ma') + '</span>' : '') + warnHtml(dd2) + '</li>' +
            (E2.length ? E2.map(evItem).join('') : '') + (x2 ? '<li class="nl-cxs">' + x2 + '</li>' : ''));
          dd2 = addDays(dd2, 1);
        }
        box.innerHTML = out.length ? '<ul class="nl-evlist nl-agenda">' + out.join('') + '</ul>' : '<p class="muted card pad">' + S.t('Ebben a hónapban nincs esemény. 🗓') + '</p>';
      }
    }).catch(function (e) { var b = main.querySelector('#nl-cal'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }
  function tabCalendar(main, ctx, params) {
    var c = ctx.cls, base = '#/naplo/o/' + c.id;
    calView(main, {
      head: classHead(ctx, 'naptar'), self: base + '/naptar', seg: ['o', c.id, 'naptar'], params: params, cids: [c.id], cls: c, sub: ctx.sub, extras: true, name: c.name,
      lessonHref: function (l) { return base + (lRunning(l) && ctx.canWrite(l.subject_id) ? '/elo/' : '/ora/') + l.id; },
      canAdd: !c.archived && (ctx.owner || ctx.writable.length > 0),
      evHref: function (e) { return base + '/esemeny/' + e.id; },
      newHref: function (d) { return base + '/esemeny/uj?nap=' + d; },
      note: (ctx.owner ? S.t('Osztályfőnökként bármilyen eseményt felvehetsz.') : S.t('Szaktanárként a saját tantárgyaidhoz vehetsz fel dolgozatot, témazárót, szóbeli felelést és házi feladat határidőt; a többi eseményt az osztályfőnök kezeli.')) + ' ' +
        S.t('🔒 = csak a tanárok látják. Az .ics fájl az egész tanév eseményeit tartalmazza (Google Naptár, Outlook, iPhone Naptár be tudja olvasni).')
    });
  }
  function pageKidCal(main, sid, params, seg) {
    kidPage(main, sid, S.t('Naptár'), function (k, head) {
      calView(main, {
        head: head + viewSwitch({ self: k.self, tabs: kidTabs(k), kid: k }, 'n'), self: k.self + '/naptar', seg: seg, params: params, cids: [k.c.id], cls: k.c, sub: k.sub, extras: false,
        name: k.s.full_name + ' – ' + (k.c.name || ''),
        note: k.parent ? S.t('Itt az osztály szülőknek és mindenkinek szóló eseményei látszanak (dolgozatok, kirándulás, szülői értekezlet …). Az .ics fájlt a telefonod naptárába is betöltheted.') : S.t('Itt az osztályod neked is szóló eseményei látszanak (dolgozatok, kirándulás …).')
      });
    });
  }

  /* ---------- esemény felvétele / szerkesztése ---------- */
  function pageEvent(main, ctx, id, params) {
    var c = ctx.cls, isNew = id === 'uj', t0 = tok, base = '#/naplo/o/' + c.id;
    main.innerHTML = classHead(ctx, '', [[S.t('Naptár'), base + '/naptar'], [isNew ? S.t('Új esemény') : S.t('Esemény')]]) + loading();
    (isNew ? Promise.resolve(null) : q(sb.from('naplo_events').select(EVSEL).eq('id', id).eq('class_id', c.id).maybeSingle())).then(function (E) {
      if (t0 !== tok) return;
      if (!isNew && !E) { main.innerHTML = classHead(ctx, '', [[S.t('Naptár'), base + '/naptar'], [S.t('Esemény')]]) + '<p class="card pad">' + S.t('Ez az esemény nem található (lehet, hogy törölték).') + '</p>'; return; }
      var ro = E ? !canEditEv(ctx, E) : (c.archived || !(ctx.owner || ctx.writable.length));
      var kinds = ctx.owner || ro ? EVK : EVK.filter(function (k) { return EV_SZ.indexOf(k[0]) >= 0; });
      var subs = ctx.owner || ro ? ctx.subjects : ctx.writable.filter(function (s) { return s.teacher_id === me.id; });
      var d0 = /^\d{4}-\d{2}-\d{2}$/.test(params.nap || '') ? params.nap : today();
      var v = E ? JSON.parse(JSON.stringify(E)) : { kind: ctx.owner ? 'egyeb' : 'dolgozat', title: '', date: d0, date_to: null, start_time: null, end_time: null, subject_id: ctx.owner ? (UUID.test(params.t || '') && ctx.sub[params.t] ? params.t : null) : (subs[0] || {}).id || null, visibility: 'mindenki', description: '' };
      var visTouched = !!E, dirty = false, dis = ro ? ' disabled' : '';
      var meta = E ? '<p class="muted nl-meta">' + S.t('Felvette: {a}, {t}', { a: esc(who(ctx, E.created_by)), t: huTime(E.created_at) }) +
        (E.updated_at && E.updated_at !== E.created_at ? ' · ' + S.t('utoljára módosította: {a}, {t}', { a: esc(who(ctx, E.updated_by)), t: huTime(E.updated_at) }) : '') + '</p>' : '';
      main.innerHTML = classHead(ctx, '', [[S.t('Naptár'), base + '/naptar'], [isNew ? S.t('Új esemény') : E.title]]) +
        '<h2 class="nl-h2">' + (isNew ? S.t('➕ Új esemény') : ro ? S.t('🗓 Esemény (csak olvasható)') : S.t('✏️ Esemény szerkesztése')) + '</h2>' + meta +
        (ro && E ? '<p class="nl-msg">' + (c.archived ? S.t('Az osztály archivált.') : S.t('Ezt az eseményt az osztályfőnök (számonkérést a tantárgy tanára is) módosíthatja.')) + '</p>' : '') +
        (!ctx.owner && !ro ? '<p class="muted nl-hint">' + S.t('Szaktanárként a saját tantárgyadhoz vehetsz fel dolgozatot, témazárót, szóbeli felelést vagy házi feladat határidőt.') + '</p>' : '') +
        '<form id="nl-evf" class="card pad nl-evform" novalidate>' +
        '<fieldset class="nl-evkinds"><legend>' + S.t('Típus') + '</legend>' + kinds.map(function (k) {
          return '<label class="nl-evk ek-' + k[0] + '"><input type="radio" name="nl-evk" value="' + k[0] + '"' + (k[0] === v.kind ? ' checked' : '') + dis + '><span>' + k[1] + ' ' + k[2] + '</span></label>';
        }).join('') + '</fieldset>' +
        '<label class="nl-f"><span>' + S.t('Cím') + '</span><input id="nl-evt" maxlength="120" required value="' + esc(v.title) + '" placeholder="' + esc(S.t('pl. Másodfokú egyenletek')) + '"' + dis + '></label>' +
        '<div class="nl-evdates"><label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-evd" value="' + v.date + '" required' + dis + '></label>' +
        '<label class="nl-chk nl-evmulti"><input type="checkbox" id="nl-evm"' + (v.date_to ? ' checked' : '') + dis + '> <span>' + S.t('több napos') + '</span></label>' +
        '<label class="nl-f" id="nl-evtol"' + (v.date_to ? '' : ' hidden') + '><span>' + S.t('Utolsó nap') + '</span><input type="date" id="nl-evd2" value="' + (v.date_to || '') + '"' + dis + '></label>' +
        '<label class="nl-f nl-evtm"' + (v.date_to ? ' hidden' : '') + '><span>' + S.t('Kezdés (nem kötelező)') + '</span><input type="time" id="nl-evs" value="' + hm(v.start_time) + '"' + dis + '></label>' +
        '<label class="nl-f nl-evtm"' + (v.date_to ? ' hidden' : '') + '><span>' + S.t('Befejezés (nem kötelező)') + '</span><input type="time" id="nl-eve" value="' + hm(v.end_time) + '"' + dis + '></label></div>' +
        '<label class="nl-f"' + (subs.length <= 1 && !ctx.owner && (!E || !E.subject_id || subs.some(function (s) { return s.id === E.subject_id; })) ? ' hidden' : '') + '><span>' + S.t('Tantárgy') + '</span><select id="nl-evsub"' + dis + '>' + (ctx.owner || ro ? '<option value="">' + S.t('– nincs –') + '</option>' : '') +
          subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === v.subject_id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
        '<fieldset class="nl-evvis"><legend>' + S.t('Ki látja?') + '</legend>' + VIS.map(function (x) {
          return '<label class="nl-chk"><input type="radio" name="nl-evv" value="' + x[0] + '"' + (x[0] === v.visibility ? ' checked' : '') + dis + '> <span>' + x[1] + ' ' + x[2] + '</span></label>';
        }).join('') + '</fieldset>' +
        '<label class="nl-f"><span>' + S.t('Leírás (nem kötelező)') + '</span><textarea id="nl-evdesc" rows="3" maxlength="1000" placeholder="' + esc(S.t('pl. tananyag, mit hozzanak, hol találkozunk')) + '"' + dis + '>' + esc(v.description || '') + '</textarea></label>' +
        '<div id="nl-evw" aria-live="polite"></div>' +
        (ro ? '' : '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-evsv">' + S.t('💾 Mentés') + '</button>' +
          (E ? '<button type="button" class="btn nl-danger" id="nl-evdel">' + S.t('🗑 Törlés') + '</button>' : '') + msgBox('nl-evm2') + '</div>') +
        '</form><p><a class="chip" href="' + base + '/naptar?ho=' + v.date.slice(0, 7) + '&nap=' + v.date + '">' + S.t('↩ Vissza a naptárhoz') + '</a></p>';
      flash = '';
      if (ro) return;
      var form = main.querySelector('#nl-evf'), wbox = main.querySelector('#nl-evw'), wN = 0, wTok = 0;
      function val(sel) { return main.querySelector(sel).value; }
      function kind() { var r = form.querySelector('input[name=nl-evk]:checked'); return r ? r.value : ''; }
      function checkDay() { /* dupla dolgozat figyelmeztetés: hány dolgozat / témazáró van már ezen a napon */
        var d = val('#nl-evd'), k = kind(), my = ++wTok;
        if (EV_TEST.indexOf(k) < 0 || !/^\d{4}-\d{2}-\d{2}$/.test(d)) { wN = 0; wbox.innerHTML = ''; return; }
        var qq = sb.from('naplo_events').select('id,kind,title,subject_id').eq('class_id', c.id).eq('date', d).in('kind', EV_TEST);
        q(qq).then(function (rows) {
          if (my !== wTok) return;
          rows = (rows || []).filter(function (x) { return !E || x.id !== E.id; });
          wN = rows.length;
          wbox.innerHTML = wN >= 2 ? '<p class="nl-evwarn">' + S.t('⚠️ Erre a napra már {n} dolgozat / témazáró van kiírva: {l}. Sok iskola házirendje szerint egy napon legfeljebb két témazáró íratható – egyeztess a kollégáiddal. (A napló csak figyelmeztet, a mentést nem tiltja.)', { n: wN, l: rows.map(function (x) { return x.title + (ctx.sub[x.subject_id] ? ' (' + ctx.sub[x.subject_id].name + ')' : ''); }).join(', ') }) + '</p>'
            : wN === 1 ? '<p class="muted nl-hint">' + S.t('ℹ️ Ezen a napon már van egy dolgozat / témazáró: {l}.', { l: rows[0].title + (ctx.sub[rows[0].subject_id] ? ' (' + ctx.sub[rows[0].subject_id].name + ')' : '') }) + '</p>' : '';
        }, function () { /* a figyelmeztetés nem kötelező */ });
      }
      form.addEventListener('input', function () { dirty = true; });
      form.addEventListener('change', function (ev) {
        var t = ev.target; dirty = true;
        if (t.name === 'nl-evv') visTouched = true;
        if (t.name === 'nl-evk' && !visTouched) {
          var dv = t.value === 'szuloi' || t.value === 'fogadoora' ? 'szulok' : 'mindenki', r = form.querySelector('input[name=nl-evv][value=' + dv + ']'); if (r) r.checked = true;
        }
        if (t.id === 'nl-evm') {
          main.querySelector('#nl-evtol').hidden = !t.checked;
          [].forEach.call(form.querySelectorAll('.nl-evtm'), function (x) { x.hidden = t.checked; });
          if (t.checked && !val('#nl-evd2')) main.querySelector('#nl-evd2').value = addDays(val('#nl-evd') || today(), 1);
        }
        if (t.name === 'nl-evk' || t.id === 'nl-evd') checkDay();
      });
      checkDay();
      var saved = false;
      guard = function () { return dirty && !saved && main.contains(form); };
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var multi = main.querySelector('#nl-evm').checked, btn = main.querySelector('#nl-evsv');
        var x = { kind: kind(), title: clean(val('#nl-evt'), 120), date: val('#nl-evd'), date_to: multi ? val('#nl-evd2') || null : null,
          start_time: multi ? null : val('#nl-evs') || null, end_time: multi ? null : val('#nl-eve') || null, subject_id: val('#nl-evsub') || null,
          visibility: (form.querySelector('input[name=nl-evv]:checked') || {}).value || 'mindenki', description: String(val('#nl-evdesc') || '').trim().slice(0, 1000) };
        if (!x.kind) { setMsg(main, 'nl-evm2', S.t('Válaszd ki az esemény típusát.')); return; }
        if (!x.title) { setMsg(main, 'nl-evm2', S.t('Add meg az esemény címét.')); main.querySelector('#nl-evt').focus(); return; }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(x.date)) { setMsg(main, 'nl-evm2', S.t('Add meg a dátumot.')); return; }
        if (multi && (!/^\d{4}-\d{2}-\d{2}$/.test(x.date_to || '') || x.date_to <= x.date || dayDiff(x.date, x.date_to) > 62)) { setMsg(main, 'nl-evm2', S.t('Az utolsó nap a kezdőnap után legyen, legfeljebb 62 nappal.')); return; }
        if (x.end_time && !x.start_time) { setMsg(main, 'nl-evm2', S.t('Befejezést csak kezdési időponttal adhatsz meg.')); return; }
        if (x.end_time && x.end_time <= x.start_time) { setMsg(main, 'nl-evm2', S.t('A befejezés a kezdés után legyen.')); return; }
        if (!ctx.owner && !x.subject_id) { setMsg(main, 'nl-evm2', S.t('Válaszd ki a tantárgyat.')); return; }
        gate(wN >= 2 && EV_TEST.indexOf(x.kind) >= 0, S.t('Erre a napra már {n} dolgozat / témazáró van kiírva. Mégis mented?', { n: wN }), { ok: S.t('✔ Igen, mentem') }).then(function (ok) { if (ok) saveEv(x, btn); });
      });
      function saveEv(x, btn) {
        busy(btn, true); setMsg(main, 'nl-evm2', S.t('Mentés…'), true);
        var pr = E ? q(sb.from('naplo_events').update(x).eq('id', E.id).select('id')) : q(sb.from('naplo_events').insert(Object.assign({ class_id: c.id }, x)).select('id'));
        pr.then(function (rows) {
          if (!rows || !rows.length) throw { code: '42501' };
          saved = true; dirty = false;
          flash = E ? S.t('✔ Esemény mentve: {t}.', { t: x.title }) : S.t('✔ Esemény felvéve: {t} ({d}).', { t: x.title, d: huDate(x.date) });
          location.hash = base + '/naptar?ho=' + x.date.slice(0, 7) + '&nap=' + x.date;
        }).catch(function (e) { busy(btn, false); setMsg(main, 'nl-evm2', errText(e) + ' ' + S.t('(A beírt adatok megmaradtak – próbáld újra.)')); });
      }
      var del = main.querySelector('#nl-evdel');
      if (del) del.addEventListener('click', function () {
        ask(S.t('Biztosan törlöd ezt az eseményt: „{t}”? (A módosítási naplóban nyoma marad.)', { t: E.title }), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
          if (!ok) return;
          busy(del, true);
          q(sb.from('naplo_events').delete().eq('id', E.id).select('id')).then(function (r) {
            if (!r || !r.length) throw { code: '42501' };
            saved = true; flash = S.t('🗑 Az esemény törölve.'); location.hash = base + '/naptar?ho=' + E.date.slice(0, 7);
          }).catch(function (e) { busy(del, false); setMsg(main, 'nl-evm2', errText(e)); });
        });
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '') + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- 📊 Kimutatások ---------- */
  var STP = [['ho', S.t('ez a hónap')], ['elozo', S.t('előző hónap')], ['felev', S.t('ez a félév')], ['tanev', S.t('ez a tanév')], ['egyedi', S.t('egyéni…')]];
  /* jelzési szintek az igazolatlan órákra (tanévenként) – csak tájékoztató, a hivatalos teendő az iskoláé */
  var UNEX = [50, 30, 10, 1];
  function statRange(per, p, cls) {
    var td = today(), sy = syStart(cls), syEnd = (+sy.slice(0, 4) + 1) + '-08-31', se = semEnd(cls), cap = function (x) { return x > syEnd ? syEnd : x; };
    var last = td < sy ? syEnd : cap(td);
    if (per === 'ho') return [td.slice(0, 8) + '01', td];
    if (per === 'elozo') { var pm = new Date(+td.slice(0, 4), +td.slice(5, 7) - 2, 1); return monthRange(isoDate(pm).slice(0, 7)); }
    if (per === 'felev') return last <= se ? [sy, last] : [addDays(se, 1), last];
    if (per === 'egyedi') {
      var a = /^\d{4}-\d{2}-\d{2}$/.test(p.tol || '') ? p.tol : td.slice(0, 8) + '01', b = /^\d{4}-\d{2}-\d{2}$/.test(p.ig || '') ? p.ig : td;
      if (b < a) { var t = a; a = b; b = t; }
      if (dayDiff(a, b) > 400) b = addDays(a, 400);
      return [a, b];
    }
    return [sy, last];
  }
  function pct(a, b) { return b ? Math.round(a / b * 1000) / 10 : null; }
  function fmtPct(x) { return x == null ? '–' : fmtNum(x) + '%'; }
  function hbar(x, cls) { return '<span class="nl-hbar' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><span style="width:' + Math.max(0, Math.min(100, x || 0)) + '%"></span></span>'; }
  function colChart(items, label) { /* egyszerű CSS-oszlopdiagram: [{ l: felirat, v: érték, t: kiírt szöveg, c: osztály }] */
    var mx = Math.max.apply(null, [1].concat(items.map(function (x) { return +x.v || 0; })));
    return '<div class="nl-cch" role="img" aria-label="' + esc(label + ': ' + items.map(function (x) { return x.l + ' ' + (x.t != null ? x.t : x.v); }).join(', ')) + '">' + items.map(function (x) {
      return '<div class="nl-ccb"><span class="nl-ccn">' + esc(String(x.t != null ? x.t : x.v)) + '</span><span class="nl-cct"><span class="nl-ccbar ' + (x.c || '') + '" style="height:' + Math.round((+x.v || 0) / mx * 100) + '%"></span></span><span class="nl-ccl" title="' + esc(x.l) + '">' + esc(x.l) + '</span></div>';
    }).join('') + '</div>';
  }
  function tabStats(main, ctx, params) {
    var c = ctx.cls, t0 = tok, base = '#/naplo/o/' + c.id, per = /^(ho|elozo|felev|tanev|egyedi)$/.test(params.idoszak || '') ? params.idoszak : 'ho';
    var rg = statRange(per, params, c), yr = statRange('tanev', {}, c), own = ctx.owner;
    var mySubs = ctx.subjects.filter(function (s) { return own || s.teacher_id === me.id; });
    main.innerHTML = classHead(ctx, 'kimutatas') +
      '<form class="nl-bar nl-filter" id="nl-stf"><label class="nl-f nl-sm"><span>' + S.t('Időszak') + '</span><select id="nl-stp">' + STP.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === per ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label class="nl-f nl-sm nl-cust"' + (per === 'egyedi' ? '' : ' hidden') + '><span>' + S.t('ettől') + '</span><input type="date" id="nl-stfrom" value="' + rg[0] + '"></label>' +
      '<label class="nl-f nl-sm nl-cust"' + (per === 'egyedi' ? '' : ' hidden') + '><span>' + S.t('eddig') + '</span><input type="date" id="nl-stto" value="' + rg[1] + '"></label>' +
      '<button type="button" class="btn" id="nl-strf">' + S.t('↻ Frissítés') + '</button><button type="button" class="btn" id="nl-stpr">' + S.t('🖨 Nyomtatás') + '</button></form>' +
      '<div class="nl-stats" id="nl-st">' + loading() + '</div>' +
      (mySubs.length ? '<section class="card pad nl-stmiss" id="nl-stmiss" aria-labelledby="nl-stmh"><h2 id="nl-stmh">' + S.t('🔍 Hiányzó dolgozatok ({p})', { p: periodName(defPeriod()) }) + '</h2>' + loading() + '</section>' : '');
    flash = '';
    var ff = main.querySelector('#nl-stf');
    /* 🔍 hiányzó dolgozatok tantárgyanként (darabszám szerint) – a pótlás a Jegyek fülön */
    if (mySubs.length) Promise.all([
      fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('kind', 'evkozi'); }),
      soft(q(sb.from('naplo_grade_columns').select('*').eq('class_id', c.id))),
      skLoad(c.id)
    ]).then(function (r) {
      var box = main.querySelector('#nl-stmiss'); if (!box || t0 !== tok) return;
      var f0 = defPeriod(), any = 0;
      var parts = mySubs.map(function (su) {
        var res = missCalc({ ctx: ctx, sid: su.id, f: f0, gs: r[0] || [], cols: r[1] || [], sk: r[2] || {} });
        if (!res.n && !res.skipped.length) return '';
        any += res.n;
        return '<div class="nl-stmsub"><h3>' + esc(su.name) + (res.n ? ' <span class="badge l2">' + S.t('{n} diák', { n: res.n }) + '</span>' : '') + ' <a class="chip" href="' + base + '/jegyek?t=' + su.id + '&f=' + f0 + '&hiany=1">' + S.t('Megnyitás a Jegyek fülön ›') + '</a></h3>' +
          missHtml(res, { ctx: ctx, sid: su.id, f: f0, link: true, head: false }) + '</div>';
      }).join('');
      box.innerHTML = '<h2 id="nl-stmh">' + S.t('🔍 Hiányzó dolgozatok ({p})', { p: periodName(f0) }) + '</h2><p class="muted nl-hint">' + S.t('Típusonként (témazáró, röpdolgozat, szóbeli felelet, gyakorlati, projekt) megszámoltam, ki hány jegyet kapott; a „várt” darabszám az osztályban a leggyakoribb darabszám. Közös jegynél név szerint is látszik, melyik hiányzik.') + '</p>' +
        (parts || '<p class="nl-msg ok">' + S.t('✔ Nincs eltérés: minden tantárgyban mindenkinek ugyanannyi dolgozata van.') + '</p>');
      [].forEach.call(box.querySelectorAll('.nl-stmsub'), function (el, i) {
        var su = mySubs.filter(function (x) { return el.querySelector('a.chip').getAttribute('href').indexOf('t=' + x.id) >= 0; })[0]; if (!su) return;
        missBind(el, { ctx: ctx, sid: su.id }, function () { route(main, ['o', c.id, 'kimutatas'], params); });
      });
    }, function (e) { var box = main.querySelector('#nl-stmiss'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    function apply() {
      var pv = ff.querySelector('#nl-stp').value, h = base + '/kimutatas?idoszak=' + pv;
      [].forEach.call(ff.querySelectorAll('.nl-cust'), function (l) { l.hidden = pv !== 'egyedi'; });
      if (pv === 'egyedi') {
        var a = ff.querySelector('#nl-stfrom').value, b = ff.querySelector('#nl-stto').value;
        if (!a || !b) return;
        h += '&tol=' + a + '&ig=' + b;
      }
      location.hash = h;
    }
    ff.addEventListener('change', apply);
    ff.addEventListener('submit', function (ev) { ev.preventDefault(); apply(); });
    main.querySelector('#nl-strf').addEventListener('click', function () { route(main, ['o', c.id, 'kimutatas'], params); });
    main.querySelector('#nl-stpr').addEventListener('click', function () { window.print(); });
    function rpc(n, a, b) { return q(sb.rpc(n, { p_class: c.id, p_from: a, p_to: b })); }
    var sameYr = rg[0] === yr[0] && rg[1] === yr[1];
    Promise.all([
      rpc('naplo_stats_attendance', rg[0], rg[1]),
      own && !sameYr ? rpc('naplo_stats_attendance', yr[0], yr[1]) : Promise.resolve(null),
      rpc('naplo_stats_notes', rg[0], rg[1]),
      rpc('naplo_stats_grades', rg[0], rg[1]),
      own ? soft(q(sb.from('naplo_excuses').select('id,status,created_at,decided_at,days').eq('class_id', c.id).gte('created_at', rg[0] + 'T00:00:00').lte('created_at', rg[1] + 'T23:59:59').limit(1000))) : Promise.resolve(null),
      soft(q(sb.from('naplo_grades').select('student_id,subject_id,kind,text_grade,date,created_by').eq('class_id', c.id).in('text_grade', ['piros_pont', 'fekete_pont']).gte('date', rg[0]).lte('date', rg[1]))),
      ptLoad({ class_id: c.id, from: rg[0], to: rg[1] })
    ]).then(function (r) {
      if (t0 !== tok) return;
      draw(r[0] || { rows: [], lessons: [] }, r[1] || r[0] || { rows: [] }, r[2] || [], r[3] || [], r[4], famBy(r[5] || [], [], r[6] || []));
    }).catch(function (e) { var b = main.querySelector('#nl-st'); if (b) b.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function draw(A, AY, N, G, X, FB) {
      var box = main.querySelector('#nl-st'), csv = {}, perName = (STP.filter(function (x) { return x[0] === per; })[0] || [0, ''])[1].replace('…', '');
      var stuIds = {}; A.rows.concat(N, G).forEach(function (x) { stuIds[x.s] = 1; });
      var studs = ctx.students.filter(function (s) { return s.active || stuIds[s.id]; });
      var subIds = {}; A.rows.concat(N, G).forEach(function (x) { if (x.t) subIds[x.t] = 1; });
      var subs = ctx.subjects.filter(function (s) { return subIds[s.id] || mySubs.indexOf(s) >= 0; });
      var Z = function () { return { n: 0, h: 0, ig: 0, il: 0, va: 0, k: 0, km: 0 }; }, addA = function (o, x) { ['n', 'h', 'ig', 'il', 'va', 'k', 'km'].forEach(function (f) { o[f] += +x[f] || 0; }); return o; };
      var byS = {}, byT = {}, tot = Z(), yS = {};
      A.rows.forEach(function (x) { addA(byS[x.s] = byS[x.s] || Z(), x); addA(byT[x.t] = byT[x.t] || Z(), x); addA(tot, x); });
      (AY.rows || []).forEach(function (x) { addA(yS[x.s] = yS[x.s] || Z(), x); });
      var lessN = {}, lessTot = 0; (A.lessons || []).forEach(function (x) { lessN[x.t] = x.n; lessTot += x.n; });
      var nTot = 0, nByK = {}, nBySK = {}; N.forEach(function (x) { nTot += x.n; nByK[x.k] = (nByK[x.k] || 0) + x.n; var o = nBySK[x.s] = nBySK[x.s] || {}; o[x.k] = (o[x.k] || 0) + x.n; });
      var gT = {}, gAll = { n: 0, ws: 0, w: 0, d: [0, 0, 0, 0, 0] }, gST = {};
      G.forEach(function (x) {
        var o = gT[x.t] = gT[x.t] || { n: 0, ws: 0, w: 0, d: [0, 0, 0, 0, 0], st: [] };
        [o, gAll].forEach(function (y) { y.n += x.n; y.ws += x.ws; y.w += x.w; for (var i = 0; i < 5; i++) y.d[i] += x.d[i]; });
        o.st.push(x.w ? x.ws / x.w : null); gST[x.s + '|' + x.t] = x;
      });
      var presence = tot.n ? pct(tot.n - tot.h, tot.n) : null;
      function sec(key, title, body, extra) {
        return '<section class="card pad nl-ss" data-sec="' + key + '"><div class="nl-ssh"><h3>' + title + '</h3>' + (csv[key] ? '<button type="button" class="btn sm nl-scsv" data-csv="' + key + '">' + S.t('⬇ CSV') + '</button>' : '') + '</div>' + body + (extra || '') + '</section>';
      }
      function level(il) { for (var i = 0; i < UNEX.length; i++) if (il >= UNEX[i]) return UNEX[i]; return 0; }
      var h = '<h2 class="nl-h2 nl-sth">' + S.t('📊 Kimutatás – {c}, {p} ({a} – {b})', { c: esc(c.name), p: esc(perName), a: huDate(rg[0]), b: huDate(rg[1]) }) + '</h2>' +
        (own ? '' : '<p class="muted nl-hint">' + S.t('Szaktanárként csak a saját tantárgyaid adatait látod: {s}.', { s: esc(mySubs.map(function (s) { return s.name; }).join(', ') || S.t('még nincs saját tantárgyad')) }) + '</p>') +
        '<div class="nl-tiles">' + tile(lessTot, S.t('megtartott óra'), S.t('a naplóban rögzítve'), '') +
          tile(fmtPct(presence), S.t('jelenlét'), tot.n ? S.t('{n} diák-óra alapján', { n: tot.n }) : '', presence != null && presence < 90 ? 'warn' : presence != null ? 'ok' : '') +
          tile(tot.h, S.t('hiányzott óra'), tot.h ? S.t('{a} igazolt · {b} igazolatlan · {c} vár', { a: tot.ig, b: tot.il, c: tot.va }) : '', tot.il ? 'bad' : '') +
          tile(tot.k, S.t('késés'), tot.k ? S.t('összesen {m} perc', { m: tot.km }) : '', tot.k ? 'warn' : '') +
          tile(nTot, S.t('feljegyzés'), nByK.dicseret ? S.t('⭐ ebből dicséret: {n}', { n: nByK.dicseret }) : '', '') +
          tile(fmtAvg(gAll.w ? gAll.ws / gAll.w : null), S.t('jegyek átlaga'), gAll.n ? S.t('{n} osztályzat', { n: gAll.n }) : '', '') + '</div>';

      /* mulasztás diákonként */
      csv.mul = [[S.t('Diák'), S.t('Órák'), S.t('Hiányzott óra'), S.t('ebből igazolt'), S.t('igazolatlan'), S.t('igazolásra vár'), S.t('Késés (db)'), S.t('Késés (perc)'), S.t('Jelenlét (%)')].concat(own ? [S.t('Igazolatlan a tanévben'), S.t('Összes hiányzás a tanévben'), S.t('Jelzés')] : [])];
      var mrows = studs.map(function (s) {
        var o = byS[s.id] || Z(), y = yS[s.id] || Z(), pr = o.n ? pct(o.n - o.h, o.n) : null, lv = level(y.il);
        var flags = [];
        if (own && lv) flags.push(S.t('{n}+ igazolatlan óra', { n: lv }));
        if (own && y.h >= 250) flags.push(S.t('250+ hiányzott óra'));
        csv.mul.push([s.full_name, o.n, o.h, o.ig, o.il, o.va, o.k, o.km, pr == null ? '' : fmtNum(pr)].concat(own ? [y.il, y.h, flags.join(', ')] : []));
        return '<tr' + (flags.length ? ' class="nl-flag"' : '') + '><th scope="row"><a href="' + base + '/diak/' + s.id + '?tol=' + rg[0] + '&ig=' + rg[1] + '&idoszak=egyedi">' + esc(s.full_name) + '</a></th>' +
          [o.n, o.h, o.ig, o.il, o.va, o.k, o.km].map(function (v2, i) { return '<td class="' + (v2 ? 'nz' : '') + (i === 3 && v2 ? ' nl-bad' : '') + '">' + (v2 || '·') + '</td>'; }).join('') +
          '<td class="nl-pc">' + (pr == null ? '·' : hbar(pr, pr < 90 ? 'w' : '') + ' ' + fmtPct(pr)) + '</td>' +
          (own ? '<td class="' + (y.il ? 'nz' : '') + '">' + (y.il || '·') + '</td><td>' + (flags.length ? flags.map(function (f) { return '<span class="badge ' + (lv >= 30 || y.h >= 250 ? 'l3' : 'l2') + '">' + esc(f) + '</span>'; }).join(' ') : '<span class="muted">–</span>') + '</td>' : '') + '</tr>';
      });
      h += sec('mul', S.t('🧾 Mulasztások diákonként'), studs.length ? '<div class="nl-tblw"><table class="nl-tbl nl-sttbl"><thead><tr><th scope="col">' + S.t('Diák') + '</th><th scope="col">' + S.t('Órák') + '</th><th scope="col">' + S.t('Hiányzás') + '</th><th scope="col">' + S.t('Igazolt') + '</th><th scope="col">' + S.t('Igazolatlan') + '</th><th scope="col">' + S.t('Vár') + '</th><th scope="col">' + S.t('Késés') + '</th><th scope="col">' + S.t('Késés (perc)') + '</th><th scope="col">' + S.t('Jelenlét') + '</th>' +
        (own ? '<th scope="col">' + S.t('Igazolatlan (tanév)') + '</th><th scope="col">' + S.t('Jelzés') + '</th>' : '') + '</tr></thead><tbody>' + mrows.join('') + '</tbody></table></div>' : '<p class="muted">' + S.t('Még nincs diák az osztályban.') + '</p>',
        own ? '<details class="nl-stinfo"><summary>' + S.t('ℹ️ Mit jelentenek a jelzések?') + '</summary><p>' + S.t('A „Jelzés” oszlop a tanév igazolatlan óráit figyeli (1, 10, 30 és 50 óra), mert a magyar köznevelési szabályozás ezekhez a szintekhez értesítési lépéseket köt (a szülő, illetve az illetékes szervek értesítése). A 250 óra feletti összes mulasztásnál a tanuló év végi minősítéséről – osztályozó vizsgáról – a nevelőtestület dönthet.') + '</p><p><b>' + S.t('Ez csak tájékoztató jelzés a napló saját adataiból. A hivatalos teendő (értesítés, nyilvántartás a KRÉTA-ban) az iskola dolga; a pontos szabályt mindig a hatályos jogszabály és az iskola házirendje határozza meg.') + '</b></p></details>'
          : '<p class="muted nl-hint">' + S.t('A tanévi igazolatlan órák jelzése az osztályfőnöknél látszik (ő látja az összes tantárgyat).') + '</p>');

      /* tantárgyanként */
      var tsubs = subs.filter(function (s) { return byT[s.id] || lessN[s.id]; });
      csv.tar = [[S.t('Tantárgy'), S.t('Megtartott órák'), S.t('Diák-órák'), S.t('Hiányzott óra'), S.t('ebből igazolatlan'), S.t('Késés (db)'), S.t('Hiányzási arány (%)')]];
      var trows = tsubs.map(function (s) {
        var o = byT[s.id] || Z(), ar = o.n ? pct(o.h, o.n) : null;
        csv.tar.push([s.name, lessN[s.id] || 0, o.n, o.h, o.il, o.k, ar == null ? '' : fmtNum(ar)]);
        return '<tr><th scope="row">' + esc(s.name) + '</th><td class="nz">' + (lessN[s.id] || 0) + '</td><td class="' + (o.h ? 'nz' : '') + '">' + (o.h || '·') + '</td><td class="' + (o.il ? 'nz nl-bad' : '') + '">' + (o.il || '·') + '</td><td class="' + (o.k ? 'nz' : '') + '">' + (o.k || '·') + '</td><td class="nl-pc">' + (ar == null ? '·' : hbar(ar * 4, 'b') + ' ' + fmtPct(ar)) + '</td></tr>';
      });
      h += sec('tar', S.t('📚 Hiányzás tantárgyanként'), tsubs.length ? colChart(tsubs.map(function (s) { return { l: s.name, v: (byT[s.id] || Z()).h, c: 'b' }; }), S.t('Hiányzott órák tantárgyanként')) +
        '<div class="nl-tblw"><table class="nl-tbl nl-sttbl"><thead><tr><th scope="col">' + S.t('Tantárgy') + '</th><th scope="col">' + S.t('Megtartott órák') + '</th><th scope="col">' + S.t('Hiányzott óra') + '</th><th scope="col">' + S.t('ebből igazolatlan') + '</th><th scope="col">' + S.t('Késés') + '</th><th scope="col">' + S.t('Hiányzási arány') + '</th></tr></thead><tbody>' + trows.join('') + '</tbody></table></div>'
        : '<p class="muted">' + S.t('Ebben az időszakban nincs rögzített óra.') + '</p>');

      /* feljegyzések */
      var nstud = studs.filter(function (s) { return nBySK[s.id]; });
      csv.felj = [[S.t('Diák')].concat(KINDS.map(function (k) { return k[3].replace(/^\S+\s/, ''); }), [S.t('Összesen')])];
      nstud.forEach(function (s) { var o = nBySK[s.id], sum = 0; csv.felj.push([s.full_name].concat(KINDS.map(function (k) { sum += o[k[0]] || 0; return o[k[0]] || 0; }), [sum])); });
      h += sec('felj', S.t('📝 Feljegyzések kategóriánként'), nTot ? colChart(KINDS.map(function (k) { return { l: k[3], v: nByK[k[0]] || 0, c: 'k-' + k[0] }; }), S.t('Feljegyzések kategóriánként')) +
        '<div class="nl-tblw"><table class="nl-tbl nl-sttbl"><thead><tr><th scope="col">' + S.t('Diák') + '</th>' + KINDS.map(function (k) { return '<th scope="col">' + k[3] + '</th>'; }).join('') + '</tr></thead><tbody>' +
        nstud.map(function (s) { var o = nBySK[s.id]; return '<tr><th scope="row">' + esc(s.full_name) + '</th>' + KINDS.map(function (k) { var v2 = o[k[0]] || 0; return '<td class="' + (v2 ? 'nz' : '') + '">' + (v2 || '·') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'
        : '<p class="muted">' + S.t('Ebben az időszakban nincs feljegyzés.') + '</p>');

      /* ⭐ pontok diákonként (piros / fekete pont és a saját pontok) */
      var pst = ctx.students.filter(function (s) { return FB && FB[s.id]; }).map(function (s) { return { s: s, fam: famCount({ gs: FB[s.id].gs, pts: FB[s.id].pts, d: tplMe(c.id) }).filter(function (x) { return x.k === 'piros_pont' || x.k === 'fekete_pont' || x.own; }) }; });
      var pk = famKeys(pst.map(function (x) { return x.fam; })).filter(function (x) { return pst.some(function (y) { return famVals([x], y.fam)[0]; }); });
      if (pk.length) {
        csv.pont = [[S.t('Diák')].concat(pk.map(function (k) { return k.l; }))].concat(pst.map(function (x) { return [x.s.full_name].concat(famVals(pk, x.fam)); }));
        h += sec('pont', S.t('⭐ Pontok diákonként'), '<div class="nl-tblw"><table class="nl-tbl nl-sttbl"><thead><tr><th scope="col">' + S.t('Diák') + '</th>' + pk.map(function (k) { return '<th scope="col" title="' + esc(k.l + (k.d ? ' – ' + k.d : '')) + '"><span class="nl-famh2"' + (k.c ? ' style="--fc:' + k.c + '"' : '') + '>' + esc(k.i + ' ' + k.l) + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
          pst.map(function (x) { return '<tr><th scope="row">' + esc(x.s.full_name) + '</th>' + famVals(pk, x.fam).map(function (v) { return '<td class="' + (v ? 'nz' : '') + '">' + (v || '·') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>');
      }

      /* igazolások (osztályfőnök) */
      if (own && X) {
        var xs = { all: X.length, elfogadva: 0, elutasitva: 0, visszavonva: 0, bekuldve: 0 }, dsum = 0, dn = 0, days = 0;
        X.forEach(function (e) { xs[e.status] = (xs[e.status] || 0) + 1; if (e.decided_at && (e.status === 'elfogadva' || e.status === 'elutasitva')) { dsum += ms(e.decided_at) - ms(e.created_at); dn++; } if (e.status === 'elfogadva') days += +e.days || 0; });
        var avgH = dn ? dsum / dn / 36e5 : null, avgT = avgH == null ? '–' : avgH < 48 ? S.t('{n} óra', { n: fmtNum(Math.round(avgH * 10) / 10) }) : S.t('{n} nap', { n: fmtNum(Math.round(avgH / 24 * 10) / 10) });
        csv.ig = [[S.t('Beküldött'), S.t('Elfogadott'), S.t('Elutasított'), S.t('Visszavont'), S.t('Elbírálásra vár'), S.t('Átlagos elbírálási idő (óra)'), S.t('Elfogadott napok')], [xs.all, xs.elfogadva, xs.elutasitva, xs.visszavonva, xs.bekuldve, avgH == null ? '' : fmtNum(Math.round(avgH * 10) / 10), days]];
        h += sec('ig', S.t('📨 Szülői igazolások'), '<div class="nl-tiles">' + tile(xs.all, S.t('beküldött'), '', '') + tile(xs.elfogadva, S.t('elfogadott'), days ? S.t('{n} nap', { n: days }) : '', xs.elfogadva ? 'ok' : '') +
          tile(xs.elutasitva, S.t('elutasított'), '', xs.elutasitva ? 'bad' : '') + tile(xs.visszavonva, S.t('visszavont'), '', '') + tile(xs.bekuldve, S.t('elbírálásra vár'), '', xs.bekuldve ? 'warn' : '') + tile(avgT, S.t('átlagos elbírálási idő'), dn ? S.t('{n} elbírált igazolás alapján', { n: dn }) : '', '') + '</div>' +
          (xs.all ? '' : '<p class="muted">' + S.t('Ebben az időszakban nem érkezett szülői igazolás.') + '</p>'));
      }

      /* jegyek */
      var gsubs = subs.filter(function (s) { return gT[s.id]; });
      csv.jegy = [[S.t('Tantárgy'), S.t('Jegyek száma'), S.t('Súlyozott átlag'), S.t('Diákok átlagának átlaga'), '1', '2', '3', '4', '5', S.t('2,00 alatti diák')]];
      var grows = gsubs.map(function (s) {
        var o = gT[s.id], av = o.w ? o.ws / o.w : null, sa = o.st.filter(function (x) { return x != null; }), sav = sa.length ? sa.reduce(function (a, x) { return a + x; }, 0) / sa.length : null, low = sa.filter(function (x) { return r2(x) < 2; }).length;
        csv.jegy.push([s.name, o.n, fmtAvg(av), fmtAvg(sav)].concat(o.d, [low]));
        return '<tr><th scope="row">' + esc(s.name) + '</th><td class="nz">' + o.n + '</td><td class="nl-ac' + gClass(av) + '"><b>' + fmtAvg(av) + '</b></td><td class="nl-ac' + gClass(sav) + '">' + fmtAvg(sav) + '</td>' +
          '<td><div class="nl-gdist">' + [0, 1, 2, 3, 4].map(function (i) { return '<span class="nl-gd g' + (i + 1) + '" style="flex-grow:' + (o.d[i] || 0) + '" title="' + esc(S.t('{g}-es: {n} db', { g: i + 1, n: o.d[i] })) + '">' + (o.d[i] ? (i + 1) : '') + '</span>'; }).join('') + (o.n ? '' : '<span class="muted">–</span>') + '</div></td>' +
          '<td class="' + (low ? 'nz nl-bad' : '') + '">' + (low || '·') + '</td></tr>';
      });
      h += sec('jegy', S.t('🔢 Jegystatisztika'), gsubs.length ? '<div class="nl-gstrow"><div class="nl-gstc"><h4>' + S.t('Tantárgyi átlagok') + '</h4>' + colChart(gsubs.map(function (s) { var o = gT[s.id], av = o.w ? o.ws / o.w : 0; return { l: s.name, v: av, t: fmtAvg(av), c: 'g' + suggest(av).g }; }), S.t('Tantárgyi átlagok')) + '</div>' +
          '<div class="nl-gstc"><h4>' + S.t('Jegyeloszlás (összes)') + '</h4>' + distHtml([0].concat(gAll.d), gAll.n) + '</div></div>' +
        '<div class="nl-tblw"><table class="nl-tbl nl-sttbl"><thead><tr><th scope="col">' + S.t('Tantárgy') + '</th><th scope="col">' + S.t('Jegyek') + '</th><th scope="col">' + S.t('Súlyozott átlag') + '</th><th scope="col">' + S.t('Diákátlagok átlaga') + '</th><th scope="col">' + S.t('Eloszlás (1–5)') + '</th><th scope="col">' + S.t('2,00 alatt') + '</th></tr></thead><tbody>' + grows.join('') + '</tbody></table></div>' +
        '<p class="muted nl-legend">' + S.t('Csak az évközi osztályzatok számítanak (a szöveges értékelés, a félévi és az év végi jegy nem). A súlyozott átlag az összes jegyből számol (a 200%-os jegy kétszer számít); a „diákátlagok átlaga” minden diákot egyformán számít.') + '</p>'
        : '<p class="muted">' + S.t('Ebben az időszakban nincs évközi osztályzat.') + '</p>');
      h += '<p class="muted nl-legend nl-stfoot">' + S.t('Készült: {t} · A napló saját, nem hivatalos adataiból.', { t: huTime(new Date().toISOString()) }) + '</p>';
      box.innerHTML = h;
      box.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('.nl-scsv'); if (!b) return;
        var k = b.getAttribute('data-csv');
        csvDownload('kimutatas-' + k + '-' + fileSafe(c.name) + '-' + rg[0] + '-' + rg[1] + '.csv', csv[k]);
      });
    }
  }

  /* ================= 🔔 értesítési központ – a fejléc csengője (supabase/naplo-6.sql) =================
   * A tételeket a szerver számolja (naplo_inbox: az utolsó 30 nap, legfeljebb 50 tétel, ugyanazzal a láthatósággal,
   * mint a napló és az e-mail-értesítő); az olvasottság is a szerveren van (naplo_inbox_mark), így kilépés, másik eszköz
   * vagy böngészőtörlés után is megmarad. A gombot a js/app.js teszi láthatóvá (ha van napló-munkamenet a helyi
   * tárolóban), és csak ekkor tölti be ezt a fájlt; a Supabase-könyvtár is csak ekkor töltődik be.
   * Frissítés: betöltéskor, 2 percenként (csak látható lapon), és a napló oldalain végzett műveletek után. */
  var IB = { btn: null, pop: null, items: [], st: '', timer: 0, at: 0, busy: false, wait: [], kick: 0 };
  var IB_POLL = 120000;
  function ibAgo(ts) {
    var t = ms(ts), d = Math.max(0, Date.now() - t), m = Math.floor(d / 6e4);
    if (m < 1) return S.t('most');
    if (m < 60) return S.t('{n} perce', { n: m });
    if (m < 360 || isoDate(new Date(t)) === today()) return S.t('{n} órája', { n: Math.max(1, Math.floor(m / 60)) });
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (isoDate(new Date(t)) === isoDate(y)) return S.t('tegnap');
    var days = Math.round((parseIso(today()) - parseIso(isoDate(new Date(t)))) / 864e5);
    return days < 7 ? S.t('{n} napja', { n: days }) : huDate(isoDate(new Date(t)));
  }
  function ibHref(x) {
    var d = x.r_student ? '#/naplo/d/' + x.r_student : '#/naplo', o = '#/naplo/o/' + x.r_class;
    switch (x.r_kind) {
      case 'uz': return x.r_view === 't' ? o + '/uzenet/' + x.r_ref : x.r_student ? d + '/uzenet/' + x.r_ref : '#/naplo';
      case 'ie': case 'ir': return d + '/igazolasok';
      case 'ib': return o + '/igazolasok';
      case 'es': case 'em': return x.r_view === 't' ? o + '/esemeny/' + x.r_ref : d + '/naptar?nezet=lista&nap=' + encodeURIComponent(x.r_extra || '');
      case 'je': return d + '?nezet=jegyek';
      default: return d;
    }
  }
  function ibRange(s) { var p = String(s || '').split('/'); return p.length === 2 ? dRange(p[0], p[1]) : ''; }
  /* [ikon, főszöveg, kiegészítés] – csak a szerver által adott, minimális adatokból */
  function ibText(x) {
    var who = x.r_view === 'k' ? x.r_student_name : '', cl = x.r_class_name || '';
    var place = [who, x.r_view === 't' || !who ? cl : ''].filter(Boolean).join(' · ');
    switch (x.r_kind) {
      case 'uz': return [x.r_extra === 'osztaly' ? '📢' : x.r_extra === 'csoport' ? '👥' : x.r_extra === 'tanari' ? '👩‍🏫' : '✉️', x.r_title || S.t('Üzenet'),
        [x.r_n > 1 ? S.t('{n} új üzenet', { n: x.r_n }) : S.t('Új üzenet'), x.r_info ? S.t('tőle: {n}', { n: x.r_info }) : '', place]];
      case 'ie': return ['✅', S.t('Igazolás elfogadva'), [ibRange(x.r_info), place]];
      case 'ir': return ['❌', S.t('Igazolás elutasítva'), [ibRange(x.r_info), place, S.t('nézd meg az indoklást')]];
      case 'ib': return ['📨', S.t('Új igazolás: {n}', { n: x.r_student_name || '' }), [ibRange(x.r_info), cl, S.t('elbírálásra vár')]];
      case 'es': case 'em': return [(EVKM[x.r_info] || [0, '🗓'])[1], x.r_title || S.t('Esemény'),
        [x.r_kind === 'em' ? S.t('Módosult esemény') : S.t('Új esemény'), x.r_extra ? shortDay(x.r_extra) : '', place]];
      case 'je': return ['🔢', x.r_info === 'felevi' ? S.t('Félévi jegy: {t}', { t: x.r_title || '' }) : x.r_info === 'evvegi' ? S.t('Év végi jegy: {t}', { t: x.r_title || '' }) : S.t('Új jegy: {t}', { t: x.r_title || '' }), [place]];
      case 'fe': return [(KIND[x.r_info] || [0, '📝'])[1].split(' ')[0], S.t('Új feljegyzés: {k}', { k: ((KIND[x.r_info] || [0, 0, 0, S.t('feljegyzés')])[3]).replace(/^\S+\s/, '') }),
        [x.r_title || '', x.r_extra ? shortDay(x.r_extra) : '', place]];
      case 'hi': return ['🕐', x.r_info === 'keses' ? S.t('Késés rögzítve') : S.t('Hiányzás rögzítve'), [x.r_title || '', x.r_extra ? shortDay(x.r_extra) : '', place]];
    }
    return ['🔔', S.t('Értesítés'), [place]];
  }
  function ibUnread() { return IB.items.filter(function (x) { return !x.r_read; }).length; }
  function ibBadge() {
    var b = IB.btn; if (!b) return;
    var n = IB.st === 'ok' ? ibUnread() : 0, el = b.querySelector('.cs-n');
    if (el) { el.textContent = n > 9 ? '9+' : String(n); el.hidden = !n; }
    b.classList.toggle('cs-off', IB.st === 'offline');
    b.setAttribute('aria-label', n ? S.t('Értesítések: {n} olvasatlan', { n: n }) : IB.st === 'offline' ? S.t('Értesítések (nincs internet)') : S.t('Értesítések'));
    b.title = b.getAttribute('aria-label');
  }
  function ibShow(on) { if (IB.btn) IB.btn.hidden = !on; if (!on) ibClose(false); }
  /* lekérés; cb(állapot) – 'ok' | 'nosql' | 'offline' | 'nouser' | 'hiba' */
  function ibFetch(cb) {
    if (cb) IB.wait.push(cb);
    if (IB.busy) return;
    if (!online()) { IB.st = 'offline'; ibDone(); return; }
    IB.busy = true;
    loadLib(function (err) {
      if (err) { IB.st = 'offline'; ibDone(); return; }
      start().then(function () {
        if (!me) { IB.st = 'nouser'; IB.items = []; ibDone(); return; }
        return q(sb.rpc('naplo_inbox', { p_limit: 50 })).then(function (rows) {
          IB.items = rows || []; IB.st = 'ok'; IB.at = Date.now(); ibDone();
        });
      }).catch(function (e) {
        var m = String((e && (e.message || e.code)) || e || '');
        IB.st = /PGRST202|42883|naplo_inbox|could not find the function|schema cache/i.test(m + ' ' + (e && e.code)) ? 'nosql'
          : /failed to fetch|network|load failed/i.test(m) || navigator.onLine === false ? 'offline' : 'hiba';
        IB.err = e; ibDone();
      });
    });
  }
  function ibDone() {
    IB.busy = false;
    ibShow(IB.st !== 'nouser');
    ibBadge();
    if (IB.pop) ibRender();
    var w = IB.wait; IB.wait = []; w.forEach(function (f) { try { f(IB.st); } catch (e) { /* */ } });
  }
  function ibSchedule() {
    clearTimeout(IB.timer);
    IB.timer = setTimeout(function () {
      if (document.visibilityState !== 'hidden' && IB.btn && !IB.btn.hidden) ibFetch();
      ibSchedule();
    }, IB_POLL);
  }
  /* a napló oldalain végzett műveletek után (és belépéskor / kilépéskor) – rövid késleltetéssel, összevonva */
  function inboxKick(delay) {
    if (!IB.btn) { if (me) ibInit(document.getElementById('csengo')); return; }
    if (!me) { IB.items = []; IB.st = 'nouser'; ibShow(false); return; }
    ibShow(true);
    clearTimeout(IB.kick);
    IB.kick = setTimeout(function () { if (delay != null || Date.now() - IB.at > 4000) ibFetch(); }, delay == null ? 1200 : delay);
  }
  function ibMark(keys, all) {
    var p = all ? { p_keys: null, p_all: true } : { p_keys: keys, p_all: false };
    return loadLib(function (err) { if (!err && me) soft(q(sb.rpc('naplo_inbox_mark', p))); });
  }
  function ibListHtml() {
    if (IB.st === 'offline') return '<p class="cs-empty">' + S.t('📡 Nincs internetkapcsolat – az értesítéseket akkor frissítjük, ha újra lesz.') + '</p>';
    if (IB.st === 'nosql') return '<p class="cs-empty">' + S.t('🛠 Az értesítési központ a szerveren még nincs bekapcsolva (a napló üzemeltetőjének le kell futtatnia a supabase/naplo-6.sql fájlt). A napló többi része addig is működik.') + '</p>';
    if (IB.st === 'hiba') return '<p class="cs-empty">' + esc(errText(IB.err)) + ' <button type="button" class="btn sm" data-cs="retry">' + S.t('↻ Újra') + '</button></p>';
    if (IB.st !== 'ok') return loading();
    if (!IB.items.length) return '<p class="cs-empty">' + S.t('🌤 Nincs új értesítés az elmúlt 30 napból. Ha üzenet, jegy, igazolás vagy új esemény érkezik, itt látod.') + '</p>';
    return '<ul class="cs-list">' + IB.items.map(function (x, i) {
      var t = ibText(x), sub = t[2].filter(Boolean).concat([ibAgo(x.r_at)]).join(' · ');
      return '<li><a class="cs-it' + (x.r_read ? '' : ' unread') + '" href="' + ibHref(x) + '" data-i="' + i + '"><span class="cs-ico" aria-hidden="true">' + t[0] + '</span>' +
        '<span class="cs-tx"><b>' + esc(t[1]) + '</b><small>' + esc(sub) + '</small></span>' +
        (x.r_read ? '' : '<span class="cs-dot"><span class="sr-only">' + S.t('olvasatlan') + '</span></span>') + '</a></li>';
    }).join('') + '</ul>';
  }
  function ibRender() {
    var p = IB.pop; if (!p) return;
    var n = IB.st === 'ok' ? ibUnread() : 0, foc = document.activeElement && p.contains(document.activeElement) ? document.activeElement.getAttribute('data-cs') || document.activeElement.getAttribute('data-i') : null;
    p.innerHTML = '<div class="cs-head"><h2 class="fk-h" id="cs-h">' + S.t('🔔 Értesítések') + '</h2>' +
      (n ? '<button type="button" class="btn sm" data-cs="all">' + S.t('✔ Mind olvasott') + '</button>' : '') + '</div>' +
      (IB.st === 'ok' && IB.items.length ? '<p class="muted cs-sum" aria-live="polite">' + (n ? S.t('{n} olvasatlan', { n: n }) : S.t('Minden olvasott.')) + '</p>' : '') +
      '<div class="cs-body">' + ibListHtml() + '</div>' +
      '<p class="fk-links"><a href="#/naplo?ertesites=1">' + S.t('🔔 E-mail-értesítések beállítása') + '</a><a href="#/naplo">' + S.t('📒 Naplóm') + '</a><a href="#/naplosugo">' + S.t('📘 Súgó') + '</a></p>';
    var f = foc && (p.querySelector('[data-cs="' + foc + '"]') || p.querySelector('[data-i="' + foc + '"]'));
    if (f) f.focus();
  }
  function ibOutside(e) { if (IB.pop && !IB.pop.contains(e.target) && !(IB.btn && IB.btn.contains(e.target))) ibClose(false); }
  function ibKey(e) { if (e.key === 'Escape') ibClose(true); }
  function ibClose(focus) {
    if (!IB.pop) return;
    if (IB.pop.parentNode) IB.pop.parentNode.removeChild(IB.pop);
    IB.pop = null;
    if (IB.btn) IB.btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', ibOutside, true);
    document.removeEventListener('keydown', ibKey, true);
    if (focus && IB.btn) IB.btn.focus();
  }
  function ibOpen() {
    var p = IB.pop = document.createElement('div');
    p.className = 'fk-pop card cs-pop'; p.id = 'csengo-pop';
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'cs-h');
    document.body.appendChild(p);
    IB.btn.setAttribute('aria-expanded', 'true');
    ibRender();
    p.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-cs]');
      if (b) {
        var a = b.getAttribute('data-cs');
        if (a === 'all') {
          IB.items.forEach(function (x) { x.r_read = true; });
          ibMark(null, true); ibBadge(); ibRender();
          var h = p.querySelector('#cs-h'); if (h) { h.tabIndex = -1; h.focus(); }
        } else if (a === 'retry') { IB.st = ''; ibRender(); ibFetch(); }
        return;
      }
      var it = e.target.closest && e.target.closest('a.cs-it');
      if (it) {
        var x = IB.items[+it.getAttribute('data-i')];
        if (x && !x.r_read) { x.r_read = true; ibMark([x.r_key], false); ibBadge(); }
      }
      if (e.target.closest && e.target.closest('a')) ibClose(false);
    });
    document.addEventListener('click', ibOutside, true);
    document.addEventListener('keydown', ibKey, true);
    var f = p.querySelector('a,button'); if (f) f.focus();
    /* megnyitáskor friss adat, ha a legutóbbi lekérés 20 mp-nél régebbi */
    if (Date.now() - IB.at > 20000) ibFetch();
  }
  function ibInit(btn) {
    if (!btn || IB.btn) return;
    IB.btn = btn;
    if (location.protocol === 'file:') { ibShow(false); return; } /* a napló file://-ról nem működik */
    ibFetch();
    ibSchedule();
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && IB.btn && !IB.btn.hidden && Date.now() - IB.at > 60000) ibFetch();
    });
    window.addEventListener('online', function () { if (IB.btn && !IB.btn.hidden) ibFetch(); });
    window.addEventListener('hashchange', function () { ibClose(false); });
  }
  S.naploInbox = {
    init: ibInit,
    toggle: function () { if (!IB.btn) return; if (IB.pop) ibClose(true); else ibOpen(); },
    refresh: function (cb) { ibFetch(cb); },
    state: function () { return { st: IB.st, unread: ibUnread(), items: IB.items.length }; }
  };
  /* 🛡 főadmin-e a belépett felhasználó (supabase/naplo-7.sql: naplo_is_admin) – a csak főadminnak szóló oldalakhoz
   * (pl. #/ujdonsagok). cb(true|false); belépés / internet nélkül false. */
  S.naploIsAdmin = function (cb) {
    loadLib(function (err) {
      if (err || !sb) { cb(false); return; }
      sb.auth.getSession().then(function (r) {
        var ses = r && r.data && r.data.session;
        if (!ses) { cb(false); return; }
        return sb.rpc('naplo_is_admin').then(function (x) { cb(!x.error && x.data === true); });
      }).catch(function () { cb(false); });
    });
  };
  /* 🖼️ a belépett (fiókos) felhasználó kliense más moduloknak (pl. js/szokartya.js: tanári gyűjtemények).
   * cb(sb, session) – internet / belépés nélkül cb(null, null), belépve, de munkamenet nélkül cb(sb, null). */
  S.naploClient = function (cb) {
    loadLib(function (err) {
      if (err || !sb) { cb(null, null); return; }
      sb.auth.getSession().then(function (r) { cb(sb, (r && r.data && r.data.session) || null); }, function () { cb(sb, null); });
    });
  };
  /* kijelentkezés a fejléc 👤 menüjéből: a napló kliensét betöltjük, kilépünk; hiba esetén a helyi munkamenetet töröljük */
  /* 🔒 az Újdonságok feloldó kulcsa (supabase/naplo-8.sql) – csak a főadmin kapja meg, mindenki más null-t */
  S.naploNewsKey = function (cb) {
    loadLib(function (err) {
      if (err || !sb) { cb(null); return; }
      sb.rpc('mitudi_hirek_kulcs').then(function (x) { cb(!x.error && typeof x.data === 'string' ? x.data : null); }, function () { cb(null); });
    });
  };
  S.naploSignOut = function (cb) {
    function fin() { me = null; prof = null; try { localStorage.removeItem(AUTH_KEY); } catch (e) { /* */ } if (cb) cb(); }
    loadLib(function (err) {
      if (err || !sb) { fin(); return; }
      sb.auth.signOut().then(fin, fin);
    });
  };

  /* ================= élő frissítés (üzenetek) =================
   * Lekérdezéssel (polling), a meglévő RLS-es táblákon: csak látható lapon, csak amíg az oldal nyitva van (tok),
   * rejtett lapon szünetel, és a lap láthatóvá válásakor azonnal frissít. Realtime-csatorna nem kell. */
  function liveTick(t0, alive, fn, every) {
    var timer = 0;
    function plan(d) { clearTimeout(timer); timer = setTimeout(run, d); }
    function run() {
      if (t0 !== tok || !alive()) { document.removeEventListener('visibilitychange', vis); return; }
      if (document.visibilityState === 'hidden') { plan(every); return; }
      Promise.resolve().then(fn).then(function () { plan(every); }, function () { plan(every * 2); });
    }
    function vis() {
      if (t0 !== tok || !alive()) { document.removeEventListener('visibilitychange', vis); return; }
      if (document.visibilityState === 'visible') plan(300);
    }
    document.addEventListener('visibilitychange', vis);
    plan(every);
  }
  /* az osztály fül-jelvényei (Üzenetek) – 15 mp-enként */
  function liveTabBadge(main, cid) {
    var t0 = tok, sel = '#ibar-sec a[data-k="uzenetek"][href="#/naplo/o/' + cid + '/uzenetek"]';
    liveTick(t0, function () { return !!document.querySelector(sel); }, function () {
      return soft(q(sb.rpc('naplo_unread'))).then(function (rows) {
        if (!rows || t0 !== tok) return;
        var n = rows.filter(function (x) { return x.class_id === cid; }).reduce(function (a, x) { return a + x.unread; }, 0);
        /* a jelvény a felső ikonsávban (és ha a „⋯ Több” alá került, ott is) */
        var as = document.querySelectorAll('#ibar-sec a[data-k="uzenetek"]'); if (!as.length) return;
        var chg = false;
        [].forEach.call(as, function (a) {
          var b = a.querySelector('.ib-badge'), ic = a.querySelector('.ib-i') || a;
          if (!n) { if (b) b.parentNode.removeChild(b); return; }
          if (!b) { ic.insertAdjacentHTML('beforeend', '<span class="ib-badge"></span>'); b = a.querySelector('.ib-badge'); }
          if (b.textContent !== String(n)) { b.textContent = n; b.title = S.t('{n} olvasatlan üzenet', { n: n }); chg = true; }
        });
        if (chg) inboxKick(300);
      });
    }, 15000);
  }

  /* ================= 🎨 saját beállítások / sablonok (15. kör, supabase/naplo-15.sql) =================
   * Egy sablon a tanár saját rendszere: a jegytípusok neve, ikonja, színe, alapsúlya (elrejthető), a két szöveges skála
   * szintjeinek színe és „mit jelent nálam” leírása (a hivatalos név marad), a piros / fekete pont színe és leírása, a
   * feljegyzéstípusok felirata / ikonja / színe, az „Így értékelek” szöveg, és a munkát segítő saját beállítások (súlyok,
   * csengetési rend, élő óra gyors menüje, szempontsorok, szöveges értékelés mondatai, üzenetsablonok, új osztály
   * tantárgyai, megjelenés). A DB kulcsai NEM változnak – a sablon csak a megjelenést és az alapértékeket adja.
   * A sablon önállóan elkészíthető, és tanár + osztály szinten rendelhető hozzá (naplo_template_assign); ha nincs
   * hozzárendelés: a tanár alapértelmezett sablonja, ha az sincs: a beépített „🏫 Alap (MiTudi)”. A jegy / feljegyzés a
   * tantárgy tanárának (ennek híján a beírójának) sablonja szerint jelenik meg – a szülői nézetben is.
   * A naplo-15.sql nélkül (vagy belépés nélkül) a sablonok helyben (S.store) tárolódnak, és csak a tanárnál látszanak. */
  var TCOL = { temazaro: '#d32f2f', dolgozat: '#c75000', felelet: '#1565c0', orai: '#2e7d32', gyakorlati: '#212121', projekt: '#4fc3f7', hazi: '#6a1b9a', egyeb: '#616161' };
  var TPL_PAL = [['#d32f2f', S.t('piros')], ['#c75000', S.t('narancs')], ['#fbc02d', S.t('sárga')], ['#2e7d32', S.t('zöld')], ['#00796b', S.t('türkiz')], ['#4fc3f7', S.t('világoskék')],
    ['#1565c0', S.t('kék')], ['#3949ab', S.t('indigó')], ['#6a1b9a', S.t('lila')], ['#ad1457', S.t('rózsaszín')], ['#6d4c41', S.t('barna')], ['#616161', S.t('szürke')], ['#212121', S.t('fekete')]];
  var TPL_ICO = ['🗣', '📝', '📘', '📗', '📕', '🏠', '✋', '🧩', '🔧', '✏️', '🎯', '📐', '🧪', '🔬', '🎨', '🎵', '⚽', '💻', '📖', '✅', '⭐', '🌟', '🏆', '💡', '🧠', '🎤', '📊', '🤝', '👀', '🎒', '📓', '🩺', '⚠️', '❗', '🔔', '👍', '🌱', '🔥'];
  var LIVE_ROWS = [['jelen', S.t('✔ Jelenlét, késés')], ['jegy', S.t('🔢 Pontok, jegyek')], ['pont', S.t('⭐ Saját pontjaim')], ['felj', S.t('📒 Feljegyzés-gombok')], ['megj', S.t('💬 Rövid megjegyzés')]];
  var LIVE_NK = ['felszereles', 'hazi', 'dicseret', 'figyelmeztetes'];
  var TPL_MAX = 30, TPL_TXT = 'MITUDI-SABLON-', TPL_FILE = 'mitudi-naplo-sablon';
  var TPL_B = null, SUBTPL = {}, SUBCID = {}, CTT = {}, TPLCLS = {}, TPLME = null, tplSrv = null;
  function tplBase() {
    if (TPL_B) return TPL_B;
    var d = { v: 1, cats: {}, ts: { nkt4: {}, mf5: {} }, def: 'nkt4', pont: {}, notes: {}, info: { on: false, t: '' }, wts: {},
      bell: null, live: { rows: ['jelen', 'jegy', 'pont', 'felj', 'megj'], hide: {}, nk: LIVE_NK.slice(), cat: 'orai', w: 0, pp: true },
      tv: { nkt4: JSON.parse(JSON.stringify(TV0.nkt4)), mf5: JSON.parse(JSON.stringify(TV0.mf5)), par: false }, pts: [],
      rub: { map: [], s: '', n: null }, ev: { gtx: false, ph: [] }, msgs: [], newc: { subs: '' }, look: { leg: true, dec: 2, sug: true }, defy: { y1: 'mf5', y2: 'mf5' } };
    GCAT.forEach(function (k) { var p = splitIco(k[1]); d.cats[k[0]] = { l: p[1], i: p[0], c: TCOL[k[0]], w: DEFW[k[0]], h: false }; });
    TEXTG.forEach(function (k) { d.ts.nkt4[k[0]] = { c: '', d: '', a: '' }; });
    TEXTG5.forEach(function (k) { d.ts.mf5[k[0]] = { c: '', d: '', a: '' }; });
    PONTG.forEach(function (k) { d.pont[k[0]] = { c: '', d: '' }; });
    KINDS.forEach(function (k) { var p = splitIco(k[1]); d.notes[k[0]] = { l: p[1], i: p[0], c: '' }; });
    WEIGHTS.forEach(function (w) { d.wts[w[0]] = { on: true, l: w[1] }; });
    return (TPL_B = d);
  }
  /* a szöveges minősítés saját rövidítése a csempén: 1–3 látható karakter (betű, szám, ékezet), különben a beépített */
  function abbrOk(a) { a = clean(a, 3).replace(/[<>&"'=;:\s]/g, ''); return a.slice(0, 3); }
  function hexOk(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? String(c).toLowerCase() : ''; }
  function icoOk(s) { s = clean(s, 8); return s && !/[A-Za-z0-9<>&"'=;:]/.test(s) ? s : ''; }
  function o2(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  /* a tárolt (vagy importált) adatból teljes, ellenőrzött sablon: ami hiányzik vagy hibás, az a beépített érték */
  function tplNorm(raw) {
    var b = tplBase(), r = o2(raw), d = { v: 1, cats: {}, ts: { nkt4: {}, mf5: {} }, pont: {}, notes: {}, wts: {} };
    GCAT_ORDER.forEach(function (k) {
      var x = o2(o2(r.cats)[k]), y = b.cats[k], w = +x.w;
      d.cats[k] = { l: clean(x.l, 30) || y.l, i: icoOk(x.i) || y.i, c: hexOk(x.c) || y.c, w: DEFW[k] && WEIGHTS.some(function (z) { return z[0] === w; }) ? w : y.w, h: !!x.h };
    });
    if (GCAT_ORDER.every(function (k) { return d.cats[k].h; })) GCAT_ORDER.forEach(function (k) { d.cats[k].h = false; });
    ['nkt4', 'mf5'].forEach(function (sc) { Object.keys(b.ts[sc]).forEach(function (k) { var x = o2(o2(o2(r.ts)[sc])[k]); d.ts[sc][k] = { c: hexOk(x.c), d: cleanBody(x.d, 300), a: abbrOk(x.a) }; }); });
    d.def = r.def === 'mf5' ? 'mf5' : 'nkt4';
    /* évfolyamonkénti alapskála (24. kör): 1. évf. kiv / jó / mgf / gyt (négy szint, nfm nélkül), 2. évf. kiv / jó / mgf / gyt / nfm,
     * 3. évf.-tól a „def”. A 23. körig minden sablon „y1: nkt4”-et tárolt (az akkori alap) – ezt (g jel nélkül) az új alapra
     * cseréljük; a 24. körtől tárolt választás (g: 1) megmarad. Ez csak az ÚJ tantárgyakra hat. */
    var dy = o2(r.defy); d.defy = { y1: dy.g && dy.y1 === 'nkt4' ? 'nkt4' : 'mf5', y2: dy.y2 === 'nkt4' ? 'nkt4' : 'mf5' };
    Object.keys(b.pont).forEach(function (k) { var x = o2(o2(r.pont)[k]); d.pont[k] = { c: hexOk(x.c), d: cleanBody(x.d, 300) }; });
    Object.keys(b.notes).forEach(function (k) { var x = o2(o2(r.notes)[k]), y = b.notes[k]; d.notes[k] = { l: clean(x.l, 30) || y.l, i: icoOk(x.i) || y.i, c: hexOk(x.c) }; });
    var inf = o2(r.info); d.info = { on: !!inf.on, t: cleanBody(inf.t, 2000) };
    WEIGHTS.forEach(function (w) { var x = o2(o2(r.wts)[w[0]]); d.wts[w[0]] = { on: x.on !== false, l: clean(x.l, 40) || w[1] }; });
    if (!d.wts[100].on && !WEIGHTS.some(function (w) { return d.wts[w[0]].on; })) d.wts[100].on = true;
    var bl = r.bell && typeof r.bell === 'object' ? r.bell : null;
    d.bell = bl ? { s: /^\d{2}:\d{2}$/.test(bl.s || '') ? bl.s : BELL0.s, l: clampI(bl.l, 20, 120, BELL0.l), b: clampI(bl.b, 0, 60, BELL0.b), nb: clampI(bl.nb, 0, 90, BELL0.nb), na: clampI(bl.na, 0, 9, BELL0.na) } : null;
    var lv = o2(r.live), rows = Array.isArray(lv.rows) ? lv.rows.filter(function (k, i, a) { return LIVE_ROWS.some(function (x) { return x[0] === k; }) && a.indexOf(k) === i; }) : [];
    LIVE_ROWS.forEach(function (x) { if (rows.indexOf(x[0]) < 0) rows.push(x[0]); });
    var hide = {}; Object.keys(o2(lv.hide)).forEach(function (k) { if (lv.hide[k] && rows.indexOf(k) >= 0) hide[k] = true; });
    var nk = Array.isArray(lv.nk) ? lv.nk.filter(function (k, i, a) { return !!KIND[k] && k !== 'egyeb' && a.indexOf(k) === i; }).slice(0, 5) : LIVE_NK.slice();
    /* live.w: 0 = a jegytípus sablon szerinti súlya (alap); a régi sablonok kézzel választott súlya megmarad */
    d.live = { rows: rows, hide: hide, nk: nk, cat: DEFW[lv.cat] ? lv.cat : 'orai', w: WEIGHTS.some(function (z) { return z[0] === +lv.w; }) ? +lv.w : 0, pp: lv.pp !== false };
    /* 🔢 szöveges → szám megfeleltetés (1–5, két tizedesig) és hogy a szülők is lássák-e a segédszámot (1–2. évf.) */
    var tv = o2(r.tv); d.tv = { nkt4: {}, mf5: {}, par: tv.par === true };
    ['nkt4', 'mf5'].forEach(function (sc) { Object.keys(TV0[sc]).forEach(function (k) { var v = +o2(tv[sc])[k]; d.tv[sc][k] = isFinite(v) && v >= 1 && v <= 5 && o2(tv[sc])[k] !== '' && o2(tv[sc])[k] != null ? Math.round(v * 100) / 100 : TV0[sc][k]; }); });
    /* ⭐ saját pontok (legfeljebb 12): stabil azonosító (p_…), név, ikon, szín, leírás, jelleg, látják-e a szülők, élő órán */
    var seen = {};
    d.pts = (Array.isArray(r.pts) ? r.pts : []).map(function (x) {
      x = o2(x); var id = /^p_[a-z0-9]{2,16}$/.test(x.id || '') ? x.id : '';
      return { id: id, l: clean(x.l, 30) || S.t('Pont'), i: icoOk(x.i) || '⭐', c: hexOk(x.c), d: cleanBody(x.d, 200), s: x.s === '+' || x.s === '-' ? x.s : '0', v: x.v !== false, lv: x.lv !== false };
    }).filter(function (x) { if (!x.id || seen[x.id]) return false; seen[x.id] = 1; return true; }).slice(0, PT_MAX);
    var rb = o2(r.rub);
    d.rub = { map: (Array.isArray(rb.map) ? rb.map : []).map(function (x) { x = o2(x); return { m: clean(x.m, 40), r: clean(x.r, 60) }; }).filter(function (x) { return x.m && x.r; }).slice(0, 12),
      s: rb.s === 'folyo' || rb.s === 'bek' ? rb.s : '', n: typeof rb.n === 'boolean' ? rb.n : null };
    var ev = o2(r.ev);
    d.ev = { gtx: !!ev.gtx, ph: (Array.isArray(ev.ph) ? ev.ph : []).map(function (x) { return clean(x, 200); }).filter(Boolean).slice(0, 40) };
    d.msgs = (Array.isArray(r.msgs) ? r.msgs : []).map(function (x) { x = o2(x); return { t: clean(x.t, 120), b: cleanBody(x.b, MSG_MAX) }; }).filter(function (x) { return x.t && x.b; }).slice(0, 15);
    d.newc = { subs: clean(o2(r.newc).subs, 200) };
    var lk = o2(r.look);
    /* a régi „A jegyek alakja” (kerek / szögletes) beállítás kikerült: minden jegy egyforma négyzet */
    d.look = { leg: lk.leg !== false, dec: +lk.dec === 1 ? 1 : 2, sug: lk.sug !== false };
    return d;
  }
  /* tömör tárolás: csak ami eltér a beépítettől (így a szöveges kód is rövid) */
  function tplPack(d) {
    function df(a, b) {
      if (Array.isArray(a) || Array.isArray(b) || !a || !b || typeof a !== 'object' || typeof b !== 'object') return JSON.stringify(a) === JSON.stringify(b) ? undefined : a;
      var o = {}, n = 0;
      Object.keys(a).forEach(function (k) { var v = df(a[k], b[k]); if (v !== undefined) { o[k] = v; n++; } });
      return n ? o : undefined;
    }
    var p = df(tplNorm(d), tplBase()) || {}; p.v = 1;
    if (p.defy) p.defy.g = 1; /* a 24. körtől tárolt évfolyamonkénti skála-választás jele (lásd tplNorm) */
    return p;
  }
  function tplClone(d) { return tplNorm(JSON.parse(JSON.stringify(d))); }
  /* kontraszt (WCAG): a szám színe fehér, ha legalább 4,5:1, különben fekete */
  function lum(h) { return [1, 3, 5].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function cratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function fgOn(h) { return cratio(h, '#ffffff') >= 4.5 ? '#ffffff' : '#000000'; }
  /* melyik sablon szerint jelenjen meg egy jegy / feljegyzés: a tantárgy tanáráé, ennek híján a beíróé (osztályon belül) */
  function tplOf(x) { return (x && x.subject_id && SUBTPL[x.subject_id]) || (x && x.class_id && x.created_by && CTT[x.class_id + ':' + x.created_by]) || tplBase(); }
  function tplSub(sid) { return SUBTPL[sid] || (SUBCID[sid] && me && CTT[SUBCID[sid] + ':' + me.id]) || tplBase(); }
  /* a SAJÁT beállításaim: az osztályhoz rendelt sablonom, különben az alapértelmezett, különben a beépített */
  function tplMe(cid) { return (cid && me && CTT[cid + ':' + me.id]) || TPLME || tplBase(); }
  function catOf(k, d) { return (d || tplBase()).cats[k] || null; }
  function catLabel(k, d) { var c = catOf(k, d); return c ? c.i + ' ' + c.l : ''; }
  function noteOf(k, d) { return (d || tplBase()).notes[k] || { l: k, i: '📝', c: '' }; }
  function noteLabel(n, short) { var x = noteOf(n.kind, tplOf(n)); return x.i + ' ' + (short && x.l === noteOf(n.kind).l && KIND[n.kind] ? KIND[n.kind][3].replace(/^\S+\s/, '') : x.l); }
  function noteSpan(n) { var x = noteOf(n.kind, tplOf(n)); return '<span class="nl-ev ev-' + esc(n.kind) + (x.c ? ' nl-evx" style="--nc:' + x.c : '') + '">' + esc(x.i + ' ' + x.l) + '</span>'; }
  function catOpts(d, sel) {
    return GCAT.filter(function (k) { return !d.cats[k[0]].h || k[0] === sel; }).map(function (k) { var x = d.cats[k[0]]; return '<option value="' + k[0] + '" data-w="' + x.w + '"' + (k[0] === sel ? ' selected' : '') + '>' + esc(x.i + ' ' + x.l) + '</option>'; }).join('');
  }
  function catFirst(d, want) { return d.cats[want] && !d.cats[want].h ? want : GCAT.filter(function (k) { return !d.cats[k[0]].h; }).map(function (k) { return k[0]; })[0] || want; }
  function wtOpts(d, cur) {
    /* a választhatók, a jelenlegi, és a jegytípusok sablon szerinti súlyai (így típusváltáskor mindig beállhat) */
    var used = {}; GCAT_ORDER.forEach(function (k) { if (!d.cats[k].h) used[d.cats[k].w] = 1; });
    return WEIGHTS.filter(function (w) { return d.wts[w[0]].on || w[0] === cur || used[w[0]]; }).map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === cur ? ' selected' : '') + '>' + esc(d.wts[w[0]].l) + '</option>'; }).join('');
  }
  function tsOf(k, d) { var sc = isM5(k) ? 'mf5' : 'nkt4'; return ((d || tplBase()).ts[sc] || {})[k] || (d || tplBase()).pont[k] || null; }
  function tplMissing(e) { var m = (e && (e.message || '')) + ' ' + (e && e.code || ''); return /naplo_template|42P01|PGRST205|PGRST202|42883|schema cache/.test(m); }
  function tplErr(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (/tul_sok_sablon/.test(m)) return S.t('Legfeljebb {n} saját sablonod lehet. Törölj egy régit.', { n: TPL_MAX });
    if (/tul_sok_kod/.test(m)) return S.t('Túl sok érvényes megosztó kódod van – vonj vissza néhányat.');
    if (/tul_sok_proba/.test(m)) return S.t('Túl sok kódpróba rövid idő alatt – próbáld újra egy óra múlva.');
    if (tplMissing(e)) return S.t('A sablonok szerveres tárolása még nincs bekapcsolva (supabase/naplo-15.sql) – szólj a napló üzemeltetőjének. Addig a sablonjaid ezen a gépen tárolódnak.');
    return errText(e);
  }
  /* ---------- helyi tárolás (naplo-15.sql nélkül, vagy belépés nélkül) ---------- */
  function tplLocal() { var l = S.store.get('naplo.sablonok', []); return Array.isArray(l) ? l.filter(function (x) { return x && typeof x.id === 'string' && x.name; }) : []; }
  function tplLocalSet(l) { S.store.set('naplo.sablonok', l); }
  function tplLocalAsg() { var m = S.store.get('naplo.sablon.rend', {}); return m && typeof m === 'object' ? m : {}; }
  function tplLocalId() { return 'h' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function tplUseServer() { return !!(sb && me && tplSrv !== false); }
  /* a saját sablonok listája: { srv, list: [{ id, name, data (nyers), is_default, local }], asg: { osztály → sablon } } */
  function tplMine() {
    function local() {
      var l = tplLocal(), df = l.filter(function (x) { return x.is_default; })[0];
      TPLME = df ? tplNorm(df.data) : null;
      return { srv: false, list: l.map(function (x) { return { id: x.id, name: x.name, data: x.data, is_default: !!x.is_default, local: true }; }), asg: tplLocalAsg() };
    }
    if (!tplUseServer()) return Promise.resolve(local());
    return Promise.all([q(sb.from('naplo_templates').select('id,name,data,is_default,updated_at').eq('owner_id', me.id).order('name')), q(sb.from('naplo_template_assign').select('class_id,template_id').eq('teacher_id', me.id))]).then(function (r) {
      tplSrv = true;
      var asg = {}; (r[1] || []).forEach(function (a) { asg[a.class_id] = a.template_id; });
      var list = (r[0] || []).sort(function (a, b) { return huSort(a.name, b.name); }), df = list.filter(function (x) { return x.is_default; })[0];
      TPLME = df ? tplNorm(df.data) : null;
      return { srv: true, list: list, asg: asg };
    }, function (e) { if (tplMissing(e)) { tplSrv = false; return local(); } throw e; });
  }
  /* osztály betöltésekor: ki milyen sablon szerint jelenik meg (tantárgy → sablon, osztály:tanár → sablon) */
  function tplPrime(cid, subjects, teacherIds) {
    subjects = subjects || [];
    var tids = {}; subjects.forEach(function (s) { if (s.teacher_id) tids[s.teacher_id] = 1; }); (teacherIds || []).forEach(function (t) { tids[t] = 1; }); if (me) tids[me.id] = 1;
    var tl = Object.keys(tids);
    function apply(by) {
      tl.forEach(function (t) { CTT[cid + ':' + t] = by[t] ? by[t].data : tplBase(); });
      /* tanár nélküli tantárgy: nincs tantárgyi sablon – a jegy a beírója szerint jelenik meg, beíráskor a sajátom érvényes */
      subjects.forEach(function (s) { SUBCID[s.id] = cid; if (s.teacher_id) SUBTPL[s.id] = by[s.teacher_id] ? by[s.teacher_id].data : tplBase(); else delete SUBTPL[s.id]; });
      TPLCLS[cid] = by;
      return by;
    }
    function localBy() {
      var by = {}; if (!me) return by;
      var l = tplLocal(), a = tplLocalAsg()[cid], t = l.filter(function (x) { return x.id === a; })[0] || l.filter(function (x) { return x.is_default; })[0];
      if (t) by[me.id] = { id: t.id, name: t.name, data: tplNorm(t.data), local: true };
      return by;
    }
    if (!tplUseServer()) return Promise.resolve(apply(localBy()));
    var SEL = 'id,owner_id,name,data,is_default';
    return q(sb.from('naplo_template_assign').select('teacher_id,template_id').eq('class_id', cid)).then(function (as) {
      tplSrv = true; as = as || [];
      var ids = as.map(function (a) { return a.template_id; });
      return Promise.all([ids.length ? q(sb.from('naplo_templates').select(SEL).in('id', ids)) : [], tl.length ? q(sb.from('naplo_templates').select(SEL).eq('is_default', true).in('owner_id', tl)) : []]).then(function (r) {
        var T = {}, by = {}; (r[0] || []).concat(r[1] || []).forEach(function (t) { T[t.id] = t; });
        as.forEach(function (a) { var t = T[a.template_id]; if (t) by[a.teacher_id] = { id: t.id, name: t.name, data: tplNorm(t.data), asg: true }; });
        (r[1] || []).forEach(function (t) { if (!by[t.owner_id]) by[t.owner_id] = { id: t.id, name: t.name, data: tplNorm(t.data), def: true }; });
        if (me && by[me.id] && by[me.id].def) TPLME = by[me.id].data;
        return apply(by);
      });
    }).catch(function (e) { if (tplMissing(e)) tplSrv = false; return apply(localBy()); });
  }
  /* 🔄 sablon mentése / hozzárendelése után: a többi nyitott lap (storage esemény) és a saját gyorsítótár frissül */
  function tplBump(x) {
    Object.keys(TPLCLS).forEach(function (k) { delete TPLCLS[k]; });
    S.store.set('naplo.tplrev', Date.now());
    if (tplUseServer() || !sb) soft(tplMine());
    return x;
  }
  function tplCreate(name, data, isDef) {
    name = clean(name, 60) || S.t('Saját sablon');
    var pk = tplPack(data);
    if (tplUseServer()) return q(sb.from('naplo_templates').insert({ name: name, data: pk, is_default: !!isDef }).select('id,name,data,is_default')).then(function (r) { return tplBump((r || [])[0]); });
    var l = tplLocal();
    if (l.length >= TPL_MAX) return Promise.reject({ message: 'tul_sok_sablon' });
    var t = { id: tplLocalId(), name: name, data: pk, is_default: !!isDef, updated_at: new Date().toISOString() };
    if (isDef) l.forEach(function (x) { x.is_default = false; });
    l.push(t); tplLocalSet(l); return Promise.resolve(tplBump(t));
  }
  function tplSave(t, name, data, isDef) {
    var row = { name: clean(name, 60) || t.name, data: tplPack(data), is_default: !!isDef };
    if (!t.local) return q(sb.from('naplo_templates').update(row).eq('id', t.id).select('id')).then(function (r) { if (!r || !r.length) throw { code: '42501' }; return tplBump(row); });
    var l = tplLocal(); l.forEach(function (x) { if (x.id === t.id) { x.name = row.name; x.data = row.data; x.is_default = row.is_default; x.updated_at = new Date().toISOString(); } else if (row.is_default) x.is_default = false; });
    tplLocalSet(l); return Promise.resolve(tplBump(row));
  }
  function tplDel(t) {
    if (!t.local) return q(sb.from('naplo_templates').delete().eq('id', t.id).select('id')).then(tplBump);
    tplLocalSet(tplLocal().filter(function (x) { return x.id !== t.id; }));
    var a = tplLocalAsg(); Object.keys(a).forEach(function (k) { if (a[k] === t.id) delete a[k]; }); S.store.set('naplo.sablon.rend', a);
    return Promise.resolve(tplBump());
  }
  function tplAssign(srv, cid, tid) {
    if (!srv) { var a = tplLocalAsg(); if (tid) a[cid] = tid; else delete a[cid]; S.store.set('naplo.sablon.rend', a); return Promise.resolve(tplBump()); }
    return q(sb.from('naplo_template_assign').delete().eq('teacher_id', me.id).eq('class_id', cid)).then(function () {
      return tid ? q(sb.from('naplo_template_assign').insert({ teacher_id: me.id, class_id: cid, template_id: tid })) : null;
    }).then(tplBump);
  }
  /* ---------- 📋 szöveges és fájl formátum (szerver nélkül is) ---------- */
  function b64u(u8) { var s = ''; for (var i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var s = atob(t), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function streamBytes(u8, ts) { return new Response(new Blob([u8]).stream().pipeThrough(ts)).arrayBuffer().then(function (b) { return new Uint8Array(b); }); }
  function tplEncode(name, d) {
    var u8 = new TextEncoder().encode(JSON.stringify({ n: name, d: tplPack(d) })), plain = TPL_TXT + 'J.' + b64u(u8), cs = null;
    try { if (typeof CompressionStream === 'function') cs = new CompressionStream('deflate-raw'); } catch (e) { cs = null; }
    if (!cs) return Promise.resolve(plain);
    return streamBytes(u8, cs).then(function (z) { return TPL_TXT + 'Z.' + b64u(z); }, function () { return plain; });
  }
  function tplObj(o) {
    o = o2(o);
    if (o.format === TPL_FILE || o.data) return { name: clean(o.name, 60), data: tplNorm(o.data) };
    if (o.d) return { name: clean(o.n, 60), data: tplNorm(o.d) };
    throw new Error('hibas');
  }
  function tplDecode(txt) {
    var raw = String(txt || '').trim(), m = /MITUDI-SABLON-([ZJ])\.([A-Za-z0-9_-]+)/.exec(raw.replace(/\s+/g, ''));
    if (!m) { try { return Promise.resolve(tplObj(JSON.parse(raw))); } catch (e) { return Promise.reject(new Error('hibas')); } }
    var u8; try { u8 = unb64u(m[2]); } catch (e) { return Promise.reject(new Error('hibas')); }
    var p;
    if (m[1] === 'J') p = Promise.resolve(u8);
    else {
      var ds = null; try { ds = new DecompressionStream('deflate-raw'); } catch (e) { ds = null; }
      if (!ds) return Promise.reject(new Error('regi_bongeszo'));
      p = streamBytes(u8, ds);
    }
    return p.then(function (b) { return tplObj(JSON.parse(new TextDecoder().decode(b))); }).catch(function (e) { throw e && e.message === 'regi_bongeszo' ? e : new Error('hibas'); });
  }
  function tplDecErr(e) {
    return e && e.message === 'regi_bongeszo' ? S.t('Ez a böngésző nem tudja kibontani a tömörített szöveget. Kérd fájlként (💾 Mentés fájlba), vagy nyisd meg egy frissebb böngészőben.')
      : S.t('Ezt nem tudom sablonként beolvasni. Ellenőrizd, hogy a teljes szöveget bemásoltad-e (MITUDI-SABLON-… kezdetű), vagy a megosztó kódot (pl. KX7M-2QPA).');
  }
  function shareUrl(code) { return baseUrl().replace(/#.*$/, '') + '#/naplo/sablonok?kod=' + code.slice(0, 4) + '-' + code.slice(4); }
  /* ---------- megjelenítés: minta-jegysor, jelmagyarázat, értékelési rend ---------- */
  function tplDots(d) { return '<span class="nl-tpldots" aria-hidden="true">' + GCAT_ORDER.filter(function (k) { return !d.cats[k].h; }).map(function (k) { return shpMini(k, d, true); }).join('') + '</span>'; }
  function tplPreview(d) {
    var vals = [5, 4, 3, 5, 2, 4, 5, 3], i = 0;
    var cats = GCAT_ORDER.filter(function (k) { return !d.cats[k].h; });
    var sg = cats.map(function (k) { return { kind: 'evkozi', category: k, value: vals[i++ % vals.length], weight: d.cats[k].w, date: today() }; });
    var sample = sg.map(function (g) { return gChip(g, false, '', d); }).join('');
    /* a minta-jegysor valódi súlyozott átlaga a sablon súlyaival (Σ jegy × súly ÷ Σ súly) */
    var sw = sg.reduce(function (a, g) { return a + g.weight; }, 0), sa = sw ? sg.reduce(function (a, g) { return a + g.value * g.weight; }, 0) / sw : null;
    var sExp = sg.map(function (g) { return g.value + (g.weight !== 100 ? '×' + fmtNum(g.weight / 100) : ''); }).join(' + ');
    var sc = d.def === 'mf5' ? TEXTG5 : TEXTG, sc2 = d.def === 'mf5' ? TEXTG : TEXTG5;
    var txt = sc.map(function (t) { return gChip({ kind: 'evkozi', category: catFirst(d, 'orai'), text_grade: t[0], weight: 100, date: today() }, false, '', d); }).join('') +
      PONTG.map(function (t) { return gChip({ kind: 'evkozi', category: 'orai', text_grade: t[0], weight: 100, date: today() }, false, '', d); }).join('');
    var txt2 = sc2.map(function (t) { return gChip({ kind: 'evkozi', category: catFirst(d, 'orai'), text_grade: t[0], weight: 100, date: today() }, false, '', d); }).join('');
    var nts = KINDS.map(function (k) { var x = d.notes[k[0]]; return '<span class="nl-ev ev-' + k[0] + (x.c ? ' nl-evx" style="--nc:' + x.c : '') + '">' + esc(x.i + ' ' + x.l) + '</span>'; }).join(' ');
    return '<div class="nl-tplpv"><p class="nl-tplpvh">' + S.t('👀 Így látja a diák és a szülő') + '</p>' +
      '<div class="nl-gchips nl-gline" aria-label="' + esc(S.t('Minta jegysor')) + '">' + sample + '</div>' +
      '<p class="muted nl-hint nl-tplavg">' + S.t('A fenti minta-jegysor átlaga: {a}', { a: '<b>' + fmtAvg(sa, d) + '</b>' }) + ' <small>' + esc(S.t('(súlyozott: ({x}) ÷ {w} = {a}; a súlyok a sablonod szerint, a szöveges minősítések nélkül)', { x: sExp, w: fmtNum(sw / 100), a: fmtAvg(sa, d) })) + '</small></p>' +
      '<div class="nl-gchips">' + txt + '</div><div class="nl-gchips nl-tplpv2">' + txt2 + '</div>' +
      '<p class="nl-tplnts">' + nts + '</p>' +
      (d.pts.length ? '<p class="nl-tplnts nl-tplpts">' + d.pts.map(function (p) { return '<span class="nl-famc' + (p.s === '+' ? ' pos' : p.s === '-' ? ' neg' : '') + '"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + ' title="' + esc(p.l + (p.d ? ' – ' + p.d : '') + (p.v ? '' : ' · ' + S.t('csak a tanár látja'))) + '">' + esc(p.i) + '<b>2</b></span> ' + esc(p.l) + (p.v ? '' : ' 🔒'); }).join(' · ') + '</p>' : '') +
      '<p class="muted nl-hint">' + esc(tvExample(d)) + '</p>' +
      gLegend([{ d: d }], true) + tplInfoHtml([{ d: d, label: '' }], true) + '</div>';
  }
  /* „ℹ️ A tanár értékelési rendje” – list: [{ d, label }] */
  function tplInfoHtml(list, open) {
    var xs = (list || []).filter(function (x) { return x.d && x.d.info.on && x.d.info.t; });
    return xs.map(function (x) {
      return '<details class="card pad nl-tinfo"' + (open ? ' open' : '') + '><summary><b>' + S.t('ℹ️ A tanár értékelési rendje') + '</b>' + (x.label ? ' <span class="muted">– ' + esc(x.label) + '</span>' : '') + '</summary><div class="nl-tinfot">' + nlBody(x.d.info.t) + '</div></details>';
    }).join('');
  }
  /* a jelenleg látott tantárgyak sablonjai, tanáronként (a jelmagyarázathoz és az értékelési rendhez) */
  function tplGroups(subs, names) {
    var g = {}, out = [];
    subs.forEach(function (s) {
      var d = tplSub(s.id), k = JSON.stringify(tplPack(d)) + '|' + (d.info.on ? s.teacher_id : '');
      if (!g[k]) { g[k] = { d: d, subs: [], who: {} }; out.push(g[k]); }
      g[k].subs.push(s.name); if (s.teacher_id && names && names[s.teacher_id]) g[k].who[names[s.teacher_id]] = 1;
    });
    out.forEach(function (x) { var w = Object.keys(x.who); x.label = (w.length ? w.join(', ') + ' – ' : '') + x.subs.join(', '); });
    return out;
  }

  /* ---------- 🎨 Sablonjaim oldal ---------- */
  function tplHead(extra) { return crumbs([[S.t('🎨 Sablonjaim'), extra ? '#/naplo/sablonok' : '']].concat(extra || []).filter(function (x) { return x[0]; }).map(function (x, i, a) { return i === a.length - 1 ? [x[0]] : x; })); }
  function tplModeNote(srv) {
    if (!me) return '<p class="card pad nl-warn">' + S.t('🔒 Nem vagy bejelentkezve: a sablonjaid csak ezen a gépen tárolódnak, és csak nálad látszanak. Belépés után egy gombnyomással feltöltheted őket a fiókodba – akkor a szülők és a diákok is ezek szerint látják a jegyeidet.') + ' <a href="#/naplo?mod=login">' + S.t('🔑 Belépés') + '</a></p>';
    if (!srv) return '<p class="card pad nl-warn">' + S.t('ℹ️ A sablonok szerveres tárolása még nincs bekapcsolva (supabase/naplo-15.sql – szólj a napló üzemeltetőjének). Addig a sablonjaid ezen a gépen tárolódnak, és csak nálad látszanak; a szöveges másolás és a fájlba mentés így is működik.') + '</p>';
    return '';
  }
  function pageTpl(main, seg, params) {
    var t0 = tok;
    main.innerHTML = tplHead() + loading();
    var classesP = me && sb ? Promise.all([q(sb.from('naplo_teachers').select('class_id,role').eq('user_id', me.id)), q(sb.from('naplo_classes').select('id,name,school_year,archived'))]).then(function (r) {
      var mine = {}; (r[0] || []).forEach(function (t) { mine[t.class_id] = 1; });
      return (r[1] || []).filter(function (c) { return mine[c.id]; }).sort(function (a, b) { return huSort(a.name, b.name); });
    }).catch(function () { return []; }) : Promise.resolve([]);
    Promise.all([tplMine(), classesP]).then(function (r) {
      if (t0 !== tok) return;
      var st = r[0], classes = r[1];
      homeNav('sablon', { cls: !!me, tpl: true });
      if (seg[1] && seg[1] !== 'uj') {
        var t = st.list.filter(function (x) { return x.id === seg[1]; })[0];
        if (!t) { main.innerHTML = tplHead([[S.t('Sablon')]]) + '<p class="card pad">' + S.t('Ez a sablon nem található (lehet, hogy törölted, vagy másik gépen / fiókban van).') + ' <a href="#/naplo/sablonok">' + S.t('Vissza') + '</a></p>'; return; }
        tplEditor(main, st, t, classes, params);
        return;
      }
      tplListPage(main, st, classes, params);
    }).catch(function (e) { if (t0 === tok) main.innerHTML = tplHead() + '<p class="nl-msg bad">' + esc(tplErr(e)) + '</p>'; });
  }
  function tplListPage(main, st, classes, params) {
    var loc = tplLocal(), byId = {}; st.list.forEach(function (t) { byId[t.id] = t; });
    var cname = {}; classes.forEach(function (c) { cname[c.id] = c.name; });
    var up = st.srv && loc.length;
    function card(t) {
      var d = tplNorm(t.data), used = Object.keys(st.asg).filter(function (k) { return st.asg[k] === t.id && cname[k]; }).map(function (k) { return cname[k]; });
      return '<li class="card pad nl-tplc"><div class="nl-tplch"><b>' + esc(t.name) + '</b>' + (t.is_default ? ' <span class="badge l1">' + S.t('⭐ alapértelmezett') + '</span>' : '') + (t.local ? ' <span class="badge">' + S.t('💻 csak ezen a gépen') + '</span>' : '') + '</div>' +
        tplDots(d) + '<p class="muted nl-hint">' + (used.length ? S.t('Hozzárendelve: {c}', { c: esc(used.join(', ')) }) : t.is_default ? S.t('Minden osztályodban ez érvényes, ahol nem választasz mást.') : S.t('Még nincs osztályhoz rendelve.')) + '</p>' +
        '<p class="nl-tplcb"><a class="btn primary" href="#/naplo/sablonok/' + esc(t.id) + '">' + S.t('✏️ Szerkesztés') + '</a> <button type="button" class="btn" data-copy="' + esc(t.id) + '">' + S.t('📄 Másolat') + '</button></p></li>';
    }
    main.innerHTML = tplHead() + '<div class="nl-top"><h1>' + S.t('🎨 Saját beállításaim – sablonok') + '</h1></div>' +
      '<p class="lead">' + S.t('Itt a saját rendszered szerint állíthatod be a naplót: a jegytípusok nevét és színét (pl. a témazáró lehet fekete, zöld – amilyet szeretnél), a szöveges minősítés színeit és azt, hogy nálad mit jelentenek, a feljegyzéseket, és a munkádat segítő beállításokat. Egy sablont egyszer készítesz el, és annyi osztályhoz rendeled, ahányhoz szeretnéd – osztályonként más is lehet.') + '</p>' +
      tplModeNote(st.srv) + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
      (up ? '<section class="card pad nl-tplup"><p>' + S.t('☁️ {n} sablonod csak ezen a gépen van. Töltsd fel a fiókodba, hogy a szülők is ezek szerint lássák a jegyeket, és más gépen is elérd.', { n: loc.length }) + '</p><p><button type="button" class="btn primary" id="nl-tplup">' + S.t('⬆ Feltöltés a fiókomba') + '</button></p>' + msgBox('nl-tplupm') + '</section>' : '') +
      '<ul class="nl-tplgrid">' +
      '<li class="card pad nl-tplc nl-tplb"><div class="nl-tplch"><b>' + S.t('🏫 Alap (MiTudi)') + '</b> <span class="badge">' + S.t('beépített') + '</span></div>' + tplDots(tplBase()) +
      '<p class="muted nl-hint">' + S.t('Ezt látja mindenki, akinek nincs saját sablonja. Nem módosítható – készíts belőle másolatot, és azt írd át.') + '</p>' +
      '<p class="nl-tplcb"><button type="button" class="btn primary" id="nl-tplnew">' + S.t('➕ Új sablon (az alapból)') + '</button></p></li>' +
      st.list.map(card).join('') + '</ul>' + msgBox('nl-tplm') +
      (classes.length ? '<section class="card pad" id="nl-tplasg"><h2>' + S.t('🏫 Melyik osztályban melyik sablon?') + '</h2><p class="muted">' + S.t('A saját tantárgyaidnál (jegyek, feljegyzések) ez a sablon érvényes – a szülők és a diákok is így látják. Ha egy osztályban több tanár tanít, mindenki jegyei a saját sablonja szerint jelennek meg.') + '</p>' +
        '<ul class="nl-tplasl">' + classes.map(function (c) {
          return '<li><span><b>' + esc(c.name) + '</b> <small class="muted">' + esc(c.school_year || '') + '</small></span>' + tplSelect('nl-tpa-' + c.id, st, st.asg[c.id] || '') + '</li>';
        }).join('') + '</ul>' + msgBox('nl-tpam') + '</section>' : '') +
      '<section class="card pad" id="nl-tplimp"><h2>' + S.t('📥 Sablon átvétele (másik profilból vagy kollégától)') + '</h2>' +
      '<p class="muted">' + S.t('Írd be a megosztó kódot (pl. KX7M-2QPA), vagy másold be a kapott szöveget (MITUDI-SABLON-…), vagy tölts be egy sablonfájlt. Előbb megmutatjuk, hogyan néz ki, és csak utána mented.') + '</p>' +
      '<form id="nl-tplif"><label class="nl-f"><span>' + S.t('Kód vagy szöveg') + '</span><textarea id="nl-tpli" rows="2" spellcheck="false" autocapitalize="characters" placeholder="KX7M-2QPA">' + esc(params.kod || '') + '</textarea></label>' +
      '<p class="nl-tplcb"><button type="submit" class="btn primary">' + S.t('👀 Megnézem') + '</button> <label class="btn nl-file">' + S.t('📂 Fájl betöltése') + '<input type="file" id="nl-tplfile" accept=".json,application/json,text/plain" hidden></label></p></form>' + msgBox('nl-tplim') +
      '<div id="nl-tplipv"></div></section>';
    flash = '';
    var root = main;
    root.querySelector('#nl-tplnew').addEventListener('click', function () { tplNewFrom(main, tplBase(), S.t('Saját sablonom'), false); });
    [].forEach.call(root.querySelectorAll('[data-copy]'), function (b) {
      b.addEventListener('click', function () { var t = st.list.filter(function (x) { return x.id === b.getAttribute('data-copy'); })[0]; if (t) tplNewFrom(main, tplNorm(t.data), S.t('{n} (másolat)', { n: t.name }).slice(0, 60), false); });
    });
    var upb = root.querySelector('#nl-tplup');
    if (upb) upb.addEventListener('click', function () {
      busy(upb, true);
      tplUploadLocal(cname).then(function (n) {
        flash = S.t('✔ Feltöltve: {n} sablon.', { n: n }); route(main, ['sablonok'], {});
      }).catch(function (e) { busy(upb, false); setMsg(main, 'nl-tplupm', tplErr(e)); });
    });
    [].forEach.call(root.querySelectorAll('select[id^="nl-tpa-"]'), function (sel) {
      sel.addEventListener('change', function () {
        var cid = sel.id.slice(7); sel.disabled = true;
        tplAssign(st.srv, cid, sel.value).then(function () { sel.disabled = false; st.asg[cid] = sel.value; delete TPLCLS[cid]; setMsg(main, 'nl-tpam', S.t('✔ Mentve: {c}.', { c: cname[cid] || '' }), true); },
          function (e) { sel.disabled = false; setMsg(main, 'nl-tpam', tplErr(e)); });
      });
    });
    bindTplImport(main, st);
    if (params.kod) setTimeout(function () { var f = main.querySelector('#nl-tplif'); if (f) f.dispatchEvent(new Event('submit', { cancelable: true })); }, 0);
    if (params.osztaly && S.scrollToPart && main.querySelector('#nl-tplasg')) setTimeout(function () { S.scrollToPart('#nl-tplasg'); }, 60);
  }
  function tplSelect(id, st, cur) {
    var df = st.list.filter(function (x) { return x.is_default; })[0];
    return '<select id="' + id + '" aria-label="' + esc(S.t('Sablon')) + '"><option value="">' + esc(df ? S.t('⭐ Az alapértelmezettem ({n})', { n: df.name }) : S.t('🏫 Alap (MiTudi)')) + '</option>' +
      st.list.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === cur ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>';
  }
  function tplNewFrom(main, d, name, isDef) {
    tplCreate(name, d, isDef).then(function (t) { flash = S.t('✔ Elkészült: {n}. Írd át a saját rendszered szerint – minden változás azonnal látszik az előnézetben.', { n: t.name }); location.hash = '#/naplo/sablonok/' + t.id; },
      function (e) { setMsg(main, 'nl-tplm', tplErr(e)); setMsg(main, 'nl-tplim', tplErr(e)); });
  }
  function bindTplImport(main, st) {
    var f = main.querySelector('#nl-tplif'), pv = main.querySelector('#nl-tplipv');
    function show(o) {
      pv.innerHTML = '<div class="card pad nl-tplimpv"><h3>' + S.t('👀 Előnézet') + '</h3><label class="nl-f"><span>' + S.t('A sablon neve') + '</span><input id="nl-tpln2" maxlength="60" value="' + esc(o.name || S.t('Átvett sablon')) + '"></label>' +
        tplPreview(o.data) + '<p class="nl-tplcb"><button type="button" class="btn primary nl-big" id="nl-tplsv2">' + S.t('💾 Mentés új sablonként') + '</button> <button type="button" class="btn" id="nl-tplx2">' + S.t('Mégse') + '</button></p></div>';
      pv.querySelector('#nl-tplsv2').addEventListener('click', function () { tplNewFrom(main, o.data, pv.querySelector('#nl-tpln2').value, false); });
      pv.querySelector('#nl-tplx2').addEventListener('click', function () { pv.innerHTML = ''; });
      if (pv.scrollIntoView) pv.scrollIntoView({ block: 'nearest' });
    }
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = f.querySelector('#nl-tpli').value.trim(); pv.innerHTML = ''; setMsg(main, 'nl-tplim', '');
      if (!v) { setMsg(main, 'nl-tplim', S.t('Írd be a kódot, vagy másold be a szöveget.')); return; }
      var code = v.toUpperCase().replace(/[\s-]/g, '');
      if (/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
        if (!me) { setMsg(main, 'nl-tplim', S.t('A megosztó kód beváltásához lépj be. (A kapott szöveget vagy fájlt belépés nélkül is betöltheted.)')); return; }
        if (!tplUseServer()) { setMsg(main, 'nl-tplim', S.t('A megosztó kód a szerveren még nincs bekapcsolva (supabase/naplo-15.sql). Kérd a sablont szövegként (📋 Másolás szövegként) vagy fájlként.')); return; }
        q(sb.rpc('naplo_template_redeem', { p_code: code })).then(function (r) {
          r = o2(r);
          if (r.status === 'ok') { show({ name: clean(r.name, 60), data: tplNorm(r.data) }); return; }
          setMsg(main, 'nl-tplim', r.status === 'lejart' ? S.t('Ez a kód lejárt (a megosztó kód 30 napig érvényes). Kérj újat attól, aki küldte.') : r.status === 'nem_tanar' ? S.t('Sablont átvenni jóváhagyott tanári fiókkal lehet.') : S.t('Ilyen kód nincs. Ellenőrizd a betűket (a kódban nincs 0, O, 1 és I).'));
        }, function (e) { setMsg(main, 'nl-tplim', tplErr(e)); });
        return;
      }
      tplDecode(v).then(show, function (e) { setMsg(main, 'nl-tplim', tplDecErr(e)); });
    });
    main.querySelector('#nl-tplfile').addEventListener('change', function () {
      var file = this.files && this.files[0]; this.value = ''; if (!file) return;
      if (file.size > 200000) { setMsg(main, 'nl-tplim', S.t('Ez a fájl túl nagy egy sablonhoz.')); return; }
      var rd = new FileReader();
      rd.onload = function () { tplDecode(String(rd.result || '')).then(function (o) { if (!o.name) o.name = file.name.replace(/\.[a-z]+$/i, '').replace(/\.mitudi-sablon$/i, ''); show(o); }, function (e) { setMsg(main, 'nl-tplim', tplDecErr(e)); }); };
      rd.readAsText(file);
    });
  }

  /* ---------- ✏️ a sablon szerkesztője ---------- */
  function swatches(path, cur, allowDef) {
    var custom = cur && !TPL_PAL.some(function (p) { return p[0] === cur; });
    return '<div class="nl-cpk" data-p="' + path + '" role="group" aria-label="' + esc(S.t('Szín')) + '">' +
      (allowDef ? '<button type="button" class="nl-sw nl-sw0' + (!cur ? ' on' : '') + '" data-c="" aria-pressed="' + !cur + '" title="' + esc(S.t('alap (a téma színe)')) + '">' + S.t('alap') + '</button>' : '') +
      TPL_PAL.map(function (p) { var on = p[0] === cur; return '<button type="button" class="nl-sw' + (on ? ' on' : '') + '" data-c="' + p[0] + '" style="--sw:' + p[0] + '" aria-pressed="' + on + '" title="' + esc(p[1]) + '" aria-label="' + esc(p[1]) + '"></button>'; }).join('') +
      '<label class="nl-swc' + (custom ? ' on' : '') + '" title="' + esc(S.t('egyéni szín')) + '"><span aria-hidden="true">🎨</span><span class="nl-vh">' + S.t('egyéni szín') + '</span><input type="color" data-cc="' + path + '" value="' + (cur || '#888888') + '"></label></div>';
  }
  function icoSel(path, cur, list) {
    var L0 = list || TPL_ICO, l = L0.indexOf(cur) >= 0 ? L0 : [cur].concat(L0);
    return '<select class="nl-icos" data-p="' + path + '" aria-label="' + esc(S.t('Ikon')) + '">' + l.map(function (i) { return '<option' + (i === cur ? ' selected' : '') + '>' + i + '</option>'; }).join('') + '</select>';
  }
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'), x = o; for (var i = 0; i < ks.length - 1; i++) { if (x[ks[i]] == null || typeof x[ks[i]] !== 'object') x[ks[i]] = {}; x = x[ks[i]]; } x[ks[ks.length - 1]] = v; }
  function rstBtn(sec) { return '<button type="button" class="btn sm nl-tplrst" data-reset="' + sec + '">' + S.t('↺ Visszaállítás az alapra') + '</button>'; }
  /* 🔢 élő példa a megfeleltetésre: „KT, JT, JT (mind 100%) → átlag 4,33 → JT” */
  function tvExample(d) {
    var a = (tvOf('kivalo', d) + 2 * tvOf('jol', d)) / 3, b = (tvOf('m_jo', d) + tvOf('m_mgf', d)) / 2;
    return S.t('Példa: {k1}, {k2}, {k2} → átlag {a} → {l}; {m1}, {m2} → átlag {b} → {l2}', { k1: tgShort('kivalo', d), k2: tgShort('jol', d), a: fmtAvg(a, d), l: lvShortOf(lvNear(a, TEXTG, d), d), m1: tgShort('m_jo', d), m2: tgShort('m_mgf', d), b: fmtAvg(b, d), l2: lvShortOf(lvNear(b, TEXTG5, d), d) });
  }
  /* ⭐ saját pontok a sablonban */
  var PT_IDEAS = [['🐌', S.t('Csiga'), S.t('lassan, de kitartóan dolgozott'), '0'], ['⭐', S.t('Csillag'), S.t('kiemelkedő órai munka'), '+'], ['🤫', S.t('Csendes munka'), S.t('végig csendben, figyelmesen dolgozott'), '+'], ['⏰', S.t('Késve kezdte'), S.t('nem kezdte el időben a feladatot'), '-'],
    ['🔴', S.t('Piros pont'), S.t('dicséret – 2. évfolyamtól saját pontként (az átlagba nem számít)'), '+'], ['⚫', S.t('Fekete pont'), S.t('figyelmeztetés – 2. évfolyamtól saját pontként (az átlagba nem számít)'), '-']];
  function ptChip(p, n) { return '<span class="nl-famc' + (p.s === '+' ? ' pos' : p.s === '-' ? ' neg' : '') + '"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + '>' + esc(p.i) + '<b>' + (n == null ? 3 : n) + '</b></span> <b>' + esc(p.l) + '</b>'; }
  function ptSecHtml(d) {
    function row(p, i) {
      var P = 'pts.' + i + '.';
      return '<li class="nl-tplrow nl-ptrow" data-row="pts.' + i + '"><span class="nl-tplchip">' + ptChip(p) + '</span>' +
        '<div class="nl-tplname nl-tplni">' + icoSel(P + 'i', p.i, PT_ICO) + '<label class="nl-f"><span>' + S.t('A pont neve') + '</span><input data-p="' + P + 'l" maxlength="30" value="' + esc(p.l) + '"></label>' +
        '<label class="nl-f nl-sm nl-emo"><span>' + S.t('…vagy saját emoji') + '</span><input data-p="' + P + 'i" data-emo="1" maxlength="8" value="' + esc(p.i) + '" aria-label="' + esc(S.t('Saját emoji')) + '"></label></div>' +
        swatches(P + 'c', p.c, true) +
        '<label class="nl-f nl-tplw"><span>' + S.t('Mit jelent nálam? (a szülők és a diákok is ezt látják)') + '</span><textarea rows="2" maxlength="200" data-p="' + P + 'd" placeholder="' + esc(S.t('pl. lassan, de kitartóan dolgozott')) + '">' + esc(p.d) + '</textarea></label>' +
        '<div class="nl-ptopt"><label class="nl-f nl-sm"><span>' + S.t('Jellege') + '</span><select data-p="' + P + 's">' + PT_SIGN.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === p.s ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>' +
        '<label class="nl-chk"><input type="checkbox" data-p="' + P + 'v"' + (p.v ? ' checked' : '') + '> ' + S.t('👪 a szülők és a diákok is látják') + '</label>' +
        '<label class="nl-chk"><input type="checkbox" data-p="' + P + 'lv"' + (p.lv ? ' checked' : '') + '> ' + S.t('▶️ gyorsgomb az élő órán') + '</label>' +
        '<span class="nl-ptord"><button type="button" class="btn sm" data-ptup="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="' + esc(S.t('Feljebb')) + '">▲</button> <button type="button" class="btn sm" data-ptdown="' + i + '"' + (i < d.pts.length - 1 ? '' : ' disabled') + ' aria-label="' + esc(S.t('Lejjebb')) + '">▼</button> ' +
        '<button type="button" class="btn sm nl-danger" data-ptdel="' + i + '">' + S.t('🗑 Törlés') + '</button></span></div></li>';
    }
    return '<section class="card pad nl-tplsec" id="nl-tplpts"><div class="nl-tplsh"><h2>' + S.t('⭐ Saját pontjaim') + '</h2></div>' +
      '<p class="muted nl-hint">' + S.t('A saját pontozási rendszered (pl. 🐌 csiga, amit a gyerekekkel találtatok ki). Te írod meg, mit jelent nálad. Órán egy koppintással kioszthatod, a napló megszámolja, és a félévi / év végi összesítőben, a diák adatlapján és az értékelésnél is látod. Az átlagba nem számít bele.') + '</p>' +
      (d.pts.length ? '<ul class="nl-tplrows nl-ptrows">' + d.pts.map(row).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs saját pontod.') + '</p>') +
      (d.pts.length < PT_MAX ? '<p class="nl-tplcb"><button type="button" class="btn primary nl-big" data-ptadd="1">' + S.t('➕ Új saját pont') + '</button> <span class="muted">' + S.t('Ötletek:') + '</span> ' +
        PT_IDEAS.filter(function (x) { return !d.pts.some(function (p) { return p.l === x[1]; }); }).map(function (x) { return '<button type="button" class="chip" data-ptq="' + esc(x[1]) + '">' + esc(x[0] + ' ' + x[1]) + '</button>'; }).join(' ') + '</p>'
        : '<p class="muted">' + S.t('Legfeljebb {n} saját pontod lehet.', { n: PT_MAX }) + '</p>') +
      '<p class="muted nl-hint">' + S.t('A 🔴 piros pont, a ⚫ fekete pont, a 🎒 felszerelés- és a 📓 házihiány ugyanígy számolódik (ezek színét, feliratát lejjebb állíthatod). Az élő óra gyors menüjében a „⭐ Saját pontjaim” sor helyét a „🧰 A munkámat segítő beállítások” részben állíthatod.') + '</p></section>';
  }
  var LAW = '<p class="muted nl-hint">' + S.t('⚖️ A minősítések hivatalos neve, az évfolyamszabály (Nkt. 54. §) és a jogosultságok nem írhatók át – ezt a jogszabály és az iskola rendje szabja meg. A sablon csak a színt, a feliratot és a saját leírást adja.') + '</p>';
  /* ⚠️ túl hasonló (vagy azonos) színű jegytípusok a sablonban */
  function simHtml(d) {
    var l = catSimilar(d);
    if (!l.length) return '';
    return '<p class="nl-msg nl-badn nl-tplsimw">' + l.map(function (x) {
      return esc(S.t(x[2] ? '⚠️ A(z) „{a}” és a(z) „{b}” színe azonos – sok jegynél nem lehet megkülönböztetni őket. Válassz az egyiknek másik színt.' : '⚠️ A(z) „{a}” és a(z) „{b}” színe nagyon hasonló – sok jegynél könnyen összetéveszthető. Válassz jobban eltérő színt.', { a: d.cats[x[0]].l, b: d.cats[x[1]].l }));
    }).join('<br>') + '</p>';
  }
  function tplEdHtml(t, d, nm, isDef, st, classes) {
    var b = tplBase();
    function catRow(k) {
      var x = d.cats[k];
      return '<li class="nl-tplrow" data-row="cats.' + k + '"><span class="nl-tplchip">' + gChip({ kind: 'evkozi', category: k, value: 5, weight: x.w, date: today() }, false, '', d) + '</span>' +
        '<label class="nl-f nl-tplname"><span>' + esc(S.t('Neve (eredetileg: {n})', { n: b.cats[k].l })) + '</span><input data-p="cats.' + k + '.l" maxlength="30" value="' + esc(x.l) + '"></label>' + swatches('cats.' + k + '.c', x.c, false) +
        /* ⚖️ a súly jól láthatóan, típusonként külön, élő példával */
        '<div class="nl-tplw2">' +
        '<label class="nl-f nl-sm"><span>' + esc(S.t('⚖️ Súly az átlagban – {l}', { l: x.l })) + '</span><select data-p="cats.' + k + '.w" data-num="1" class="nl-wsel">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === x.w ? ' selected' : '') + '>' + esc(wLab(w[0])) + '</option>'; }).join('') + '</select></label>' +
        '<p class="nl-wex" data-wex="' + k + '"><b>' + esc(x.l) + ': ' + esc(wLab(x.w)) + '</b> – ' + esc(wEx(x.w, x.l)) + (x.w !== b.cats[k].w ? ' <small class="muted">' + esc(S.t('(alap: {w}%)', { w: b.cats[k].w })) + '</small>' : '') + '</p></div></li>';
    }
    function catMore(k) {
      var x = d.cats[k];
      return '<li class="nl-tplmore"><b>' + esc(x.l) + '</b>' + icoSel('cats.' + k + '.i', x.i) +
        '<label class="nl-chk"><input type="checkbox" data-p="cats.' + k + '.h"' + (x.h ? ' checked' : '') + '> ' + S.t('elrejtés (ne legyen a választóban)') + '</label></li>';
    }
    function tsRows(sc, list) {
      return list.map(function (t) {
        var x = d.ts[sc][t[0]];
        return '<li class="nl-tplrow" data-row="ts.' + sc + '.' + t[0] + '"><span class="nl-tplchip">' + gChip({ kind: 'evkozi', category: 'orai', text_grade: t[0], weight: 100, date: today() }, false, '', d) + gChip({ kind: 'felevi', text_grade: t[0], weight: 100, date: today() }, false, '', d) + '</span><span class="nl-tplname"><b>' + esc(t[1]) + '</b></span>' +
          '<label class="nl-f nl-sm nl-tplab"><span>' + esc(S.t('Rövidítés a jegyen (alap: {a})', { a: TSHORT[t[0]] })) + '</span><input data-p="ts.' + sc + '.' + t[0] + '.a" maxlength="3" value="' + esc(x.a) + '" placeholder="' + esc(TSHORT[t[0]]) + '" aria-label="' + esc(S.t('{n} rövidítése', { n: t[1] })) + '"></label>' +
          swatches('ts.' + sc + '.' + t[0] + '.c', x.c, true) + '</li>';
      }).join('');
    }
    function tsDesc(sc, list) {
      return list.map(function (t) { return '<label class="nl-f"><span>' + esc(S.t('„{n}” – mit jelent nálam?', { n: t[2] + ' · ' + t[1] })) + '</span><textarea rows="2" maxlength="300" data-p="ts.' + sc + '.' + t[0] + '.d" placeholder="' + esc(S.t('pl. hibátlan, önálló munka')) + '">' + esc(d.ts[sc][t[0]].d) + '</textarea></label>'; }).join('');
    }
    var bl = d.bell || bell();
    var rubOpts = '<option value="">' + S.t('– válassz –') + '</option>' + RUBRICS.map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>'; }).join('') + (TPLRUB || []).map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(r.name) + '</option>'; }).join('');
    return '<div class="nl-top"><h1>🎨 ' + esc(nm) + '</h1>' + (t.local ? '<span class="badge">' + S.t('💻 csak ezen a gépen') + '</span>' : '') + '</div>' + tplModeNote(st.srv) + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
      /* 🧭 ragadós tartalomjegyzék: egy kattintással a részhez ugrik (és kinyitja) */
      '<nav class="nl-tpltoc" aria-label="' + esc(S.t('A sablon részei')) + '">' + [['nl-tsec-cats', S.t('🔢 Jegytípusok')], ['nl-tsec-ts', S.t('📝 Szöveges minősítés')], ['nl-tplpts', S.t('⭐ Pontok')], ['nl-tsec-notes', S.t('📒 Feljegyzések')],
        ['nl-tsec-info', S.t('ℹ️ Így értékelek')], ['nl-tsec-work', S.t('🧰 Munkabeállítások')], ['nl-tplshare', S.t('📤 Megosztás')]].map(function (x) { return '<a href="#' + x[0] + '" data-toc="' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="nl-tpled"><div class="nl-tplmain">' +
      '<section class="card pad"><label class="nl-f"><span>' + S.t('A sablon neve') + '</span><input id="nl-tpln" data-p="_name" maxlength="60" value="' + esc(nm) + '"></label>' +
      '<label class="nl-chk nl-big2"><input type="checkbox" id="nl-tpld" data-p="_def"' + (isDef ? ' checked' : '') + '> ' + S.t('⭐ Ez az alapértelmezett sablonom') + '</label>' +
      '<p class="muted nl-hint">' + S.t('Ha bepipálod, minden olyan osztályodra hat, ahol nem választottál mást (az osztályhoz rendelést lent, az „Osztályaim” résznél teheted meg). Ha nem pipálod be, csak azokban az osztályokban érvényes, amelyekhez hozzárendeled.') + '</p>' +
      (classes.length ? '<details class="nl-tplasgd"' + (st.asgOpen ? ' open' : '') + '><summary>' + S.t('🏫 Melyik osztályaimhoz rendelem?') + '</summary><ul class="nl-tplasl">' + classes.map(function (c) {
        var on = st.asg[c.id] === t.id;
        return '<li><label class="nl-chk"><input type="checkbox" data-asg="' + c.id + '"' + (on ? ' checked' : '') + '> <b>' + esc(c.name) + '</b></label>' + (!on && st.asg[c.id] ? ' <small class="muted">' + S.t('(most: {n})', { n: esc((st.list.filter(function (x) { return x.id === st.asg[c.id]; })[0] || {}).name || '?') }) + '</small>' : '') + '</li>';
      }).join('') + '</ul>' + msgBox('nl-tpam') + '</details>' : '') + '</section>' +
      '<section class="card pad nl-tplsec" id="nl-tsec-cats"><div class="nl-tplsh"><h2>' + S.t('🔢 Jegytípusok: név és szín') + '</h2>' + rstBtn('cats') + '</div>' +
      '<p class="muted nl-hint">' + S.t('Minden jegy egyforma négyzet: a színe a típusát mutatja – a szöveges minősítésnél is. A szám színe magától fehér vagy fekete lesz, hogy jól olvasható legyen. Válassz minden típusnak jól eltérő színt. Ha itt módosítasz, a már beírt jegyek is azonnal az új színnel jelennek meg.') + '</p>' +
      '<div id="nl-tplsim" role="status" aria-live="polite">' + simHtml(d) + '</div>' +
      '<ul class="nl-tplrows">' + GCAT_ORDER.map(catRow).join('') + '</ul>' +
      '<details class="nl-tpldet"><summary>' + S.t('⚙️ További beállítások: ikon, elrejtés') + '</summary><ul class="nl-tplrows">' + GCAT_ORDER.map(catMore).join('') + '</ul></details>' +
      '<p class="muted nl-hint">' + S.t('A súly azt mutatja, mennyit ér a jegy az átlagban: a 100% egy normál jegy, az 50% fél jegy, a 200% kettő. Jegybeíráskor a típus kiválasztásakor ez a súly áll be (egy-egy jegynél kézzel átírhatod).') + '</p></section>' +
      '<section class="card pad nl-tplsec" id="nl-tsec-ts"><div class="nl-tplsh"><h2>' + S.t('📝 Szöveges minősítés: színek') + '</h2>' + rstBtn('ts') + '</div>' + LAW +
      '<p class="muted nl-hint">' + S.t('Évközben a szöveges minősítés a jegytípus színét kapja; a csempén a rövidítés látszik (alapból K, J, M, F, ill. kiv, jó, mgf, gyt, nfm – itt átírhatod, 1–3 betű). A teljes név a jegyre mutatva látszik. Az itt választott szintszín a félévi és az év végi minősítésnél látszik.') + '</p>' +
      '<h3>' + S.t('Négyszintű (K / J / M / F)') + '</h3><ul class="nl-tplrows">' + tsRows('nkt4', TEXTG) + '</ul>' +
      '<h3>' + S.t('Ötszintű (kiv / jó / mgf / gyt / nfm)') + '</h3><ul class="nl-tplrows">' + tsRows('mf5', TEXTG5) + '</ul>' +
      '<div class="nl-tpltv" id="nl-tpltv"><div class="nl-tplsh"><h3>' + S.t('🔢 Az átlagban: mit hányasnak számítok?') + '</h3>' + rstBtn('tv') + '</div>' +
      '<p class="muted nl-hint">' + S.t('A szöveges minősítés is beszámít az átlagba (a súlyával együtt) – itt adod meg, melyik szint hány pontot ér (1–5, tizedes is lehet, pl. 4,5). A piros / fekete pont, a saját pontok és a feljegyzések nem számítanak bele.') + '</p>' +
      [['nkt4', TEXTG], ['mf5', TEXTG5]].map(function (z) {
        return '<div class="nl-tvrow" role="group" aria-label="' + esc(z[0] === 'mf5' ? S.t('Ötszintű skála') : S.t('Négyszintű skála')) + '">' + z[1].map(function (t) {
          return '<label class="nl-f nl-tvf"><span><b>' + esc(t[2]) + '</b> <small class="muted">' + esc(t[1]) + '</small></span><input type="number" inputmode="decimal" min="1" max="5" step="0.1" data-p="tv.' + z[0] + '.' + t[0] + '" data-num="1" value="' + d.tv[z[0]][t[0]] + '" aria-label="' + esc(S.t('{l} = hányas?', { l: t[2] })) + '"></label>';
        }).join('') + '</div>';
      }).join('') +
      '<p class="nl-wex" id="nl-tvex">' + esc(tvExample(d)) + '</p>' +
      '<label class="nl-chk nl-big2"><input type="checkbox" data-p="tv.par"' + (d.tv.par ? ' checked' : '') + '> ' + S.t('1–2. évfolyamon a szülők és a diákok is lássák a segédszámot (alapból csak a szintet látják, pl. „JT”)') + '</label></div>' +
      '<details class="nl-tpldet"><summary>' + S.t('⚙️ További beállítások: mit jelent nálam, alapértelmezett skála') + '</summary>' +
      '<fieldset class="nl-defy"><legend>' + S.t('Alapértelmezett skála évfolyamonként (új tantárgynál)') + '</legend>' + [['defy.y1', d.defy.y1, S.t('1. évfolyam')], ['defy.y2', d.defy.y2, S.t('2. évfolyam')], ['def', d.def, S.t('3. évfolyamtól')]].map(function (x) {
        return '<label class="nl-f nl-sm"><span>' + esc(x[2]) + '</span><select data-p="' + x[0] + '"><option value="nkt4"' + (x[1] === 'nkt4' ? ' selected' : '') + '>' + S.t('K / J / M / F (négyszintű)') + '</option><option value="mf5"' + (x[1] === 'mf5' ? ' selected' : '') + '>' + (x[0] === 'defy.y1' ? S.t('kiv / jó / mgf / gyt (1. évfolyamon nfm nélkül)') : S.t('kiv / jó / mgf / gyt / nfm (ötszintű)')) + '</option></select></label>';
      }).join('') + '<p class="muted nl-hint">' + S.t('1. évfolyamon alapból a kiv / jó / mgf / gyt skála (a „nem felelt meg” – nfm – nélkül), 2. évfolyamon a kiv / jó / mgf / gyt / nfm. Ez csak az új tantárgyakra hat; a meglévőket a ⚙️ Beállítások › 🔧 Haladó részben (vagy a 📚 Tantárgyak fülön) állíthatod át.') + '</p></fieldset>' +
      '<p class="muted nl-hint">' + S.t('A leírás a jegyre mutatva és a jelmagyarázatban látszik a szülőknek és a diákoknak.') + '</p>' + tsDesc('nkt4', TEXTG) + tsDesc('mf5', TEXTG5) + '</details></section>' +
      ptSecHtml(d) +
      '<details class="card pad nl-tplsec" id="nl-tsec-pont"><summary><h2>' + S.t('🔴 Piros pont, ⚫ fekete pont') + '</h2></summary><div class="nl-tplsh">' + rstBtn('pont') + '</div>' +
      '<ul class="nl-tplrows">' + PONTG.map(function (p) {
        return '<li class="nl-tplrow" data-row="pont.' + p[0] + '"><span class="nl-tplchip">' + gChip({ kind: 'evkozi', category: 'orai', text_grade: p[0], weight: 100, date: today() }, false, '', d) + '</span><span class="nl-tplname"><b>' + esc(p[1]) + '</b></span>' + swatches('pont.' + p[0] + '.c', d.pont[p[0]].c, true) +
          '<label class="nl-f nl-tplw"><span>' + S.t('Mit ér nálam? (csak leírás, pl. „5 piros pont = egy ötös”)') + '</span><textarea rows="2" maxlength="300" data-p="pont.' + p[0] + '.d">' + esc(d.pont[p[0]].d) + '</textarea></label></li>';
      }).join('') + '</ul><p class="muted nl-hint">' + S.t('A napló nem számol a pontokból jegyet – ez csak tájékoztató szöveg a szülőknek és a diákoknak.') + '</p></details>' +
      '<details class="card pad nl-tplsec" id="nl-tsec-notes"><summary><h2>' + S.t('📒 Feljegyzések: felirat, ikon, szín') + '</h2></summary><div class="nl-tplsh">' + rstBtn('notes') + '</div><ul class="nl-tplrows">' + KINDS.map(function (k) {
        var x = d.notes[k[0]];
        return '<li class="nl-tplrow" data-row="notes.' + k[0] + '"><span class="nl-tplchip"><span class="nl-ev ev-' + k[0] + (x.c ? ' nl-evx" style="--nc:' + x.c : '') + '">' + esc(x.i + ' ' + x.l) + '</span></span>' +
          '<div class="nl-tplname nl-tplni">' + icoSel('notes.' + k[0] + '.i', x.i) + '<label class="nl-f"><span>' + esc(S.t('Felirat (eredetileg: {n})', { n: b.notes[k[0]].l })) + '</span><input data-p="notes.' + k[0] + '.l" maxlength="30" value="' + esc(x.l) + '"></label></div>' + swatches('notes.' + k[0] + '.c', x.c, true) + '</li>';
      }).join('') + '</ul></details>' +
      '<details class="card pad nl-tplsec" id="nl-tsec-info"><summary><h2>' + S.t('ℹ️ Így értékelek (a szülőknek és a diákoknak)') + '</h2></summary><div class="nl-tplsh">' + rstBtn('info') + '</div>' +
      '<label class="nl-chk nl-big2"><input type="checkbox" data-p="info.on"' + (d.info.on ? ' checked' : '') + '> ' + S.t('Mutassa a szülőknek és a diákoknak („ℹ️ A tanár értékelési rendje” doboz a jegyeknél)') + '</label>' +
      '<label class="nl-f"><span>' + S.t('Szöveg (legfeljebb 2000 karakter)') + '</span><textarea rows="6" maxlength="2000" data-p="info.t" placeholder="' + esc(S.t('pl. A témazáró másfélszeres súlyú. Órai munkára fél jegyet adok. 5 piros pont egy ötöst ér. Javítani a következő órán lehet.')) + '">' + esc(d.info.t) + '</textarea></label></details>' +
      '<details class="card pad nl-tplsec" id="nl-tsec-work"><summary><h2>' + S.t('🧰 A munkámat segítő beállítások') + '</h2></summary><div class="nl-tplsh">' + rstBtn('work') + '</div>' +
      '<p class="muted nl-hint">' + S.t('Ezek csak nálad (a tanárnál) számítanak: mit kínáljon fel a napló alapból. Ha valamit nem állítasz, a megszokott módon működik.') + '</p>' +
      '<h3>' + S.t('⚖️ Választható súlyok') + '</h3><ul class="nl-tplrows">' + WEIGHTS.map(function (w) {
        var x = d.wts[w[0]];
        return '<li class="nl-tplmore"><label class="nl-chk"><input type="checkbox" data-p="wts.' + w[0] + '.on"' + (x.on ? ' checked' : '') + '> <b>' + w[0] + '%</b></label><label class="nl-f nl-sm"><span>' + S.t('Felirat') + '</span><input data-p="wts.' + w[0] + '.l" maxlength="40" value="' + esc(x.l) + '"></label></li>';
      }).join('') + '</ul>' +
      '<h3>' + S.t('🔔 Csengetési rend (az élő óra óraszámához)') + '</h3><label class="nl-chk"><input type="checkbox" data-bellon="1"' + (d.bell ? ' checked' : '') + '> ' + S.t('A sablonból vegye (különben amit a böngésző megjegyzett)') + '</label>' +
      '<div class="nl-bellf"' + (d.bell ? '' : ' hidden') + ' id="nl-tplbell"><label class="nl-f nl-sm"><span>' + S.t('1. óra kezdete') + '</span><input type="time" data-p="bell.s" value="' + bl.s + '"></label>' +
      [['l', S.t('Óra hossza (perc)'), 20, 120], ['b', S.t('Szünet (perc)'), 0, 60], ['nb', S.t('Nagyszünet (perc)'), 0, 90], ['na', S.t('…ennyiedik óra után (0: nincs)'), 0, 9]].map(function (x) {
        return '<label class="nl-f nl-sm"><span>' + x[1] + '</span><input type="number" inputmode="numeric" min="' + x[2] + '" max="' + x[3] + '" data-p="bell.' + x[0] + '" data-num="1" value="' + bl[x[0]] + '"></label>';
      }).join('') + '</div>' +
      '<h3>' + S.t('▶️ Élő óra: a gyors menü') + '</h3><ol class="nl-tplord">' + d.live.rows.map(function (k, i) {
        var lb = LIVE_ROWS.filter(function (x) { return x[0] === k; })[0][1];
        return '<li><label class="nl-chk"><input type="checkbox" data-live="' + k + '"' + (d.live.hide[k] ? '' : ' checked') + '> ' + lb + '</label> <button type="button" class="btn sm" data-up="' + i + '"' + (i ? '' : ' disabled') + ' aria-label="' + esc(S.t('Feljebb')) + '">▲</button> <button type="button" class="btn sm" data-down="' + i + '"' + (i < d.live.rows.length - 1 ? '' : ' disabled') + ' aria-label="' + esc(S.t('Lejjebb')) + '">▼</button></li>';
      }).join('') + '</ol>' +
      '<label class="nl-chk"><input type="checkbox" data-p="live.pp"' + (d.live.pp ? ' checked' : '') + '> ' + S.t('🔴 Piros pont / ⚫ Fekete pont gyorsgomb a diák menüjében') + '</label>' +
      '<p class="muted nl-hint">' + S.t('A jogszabály szerint jegyként csak 1. évfolyamon adható. 2. évfolyamtól a lenti „⭐ Saját pontok” résznél vedd fel a 🔴 Piros pont / ⚫ Fekete pont ötletet – az élő órán gyorsgombként megjelenik (az átlagba nem számít).') + '</p>' +
      '<p>' + S.t('Feljegyzés-gombok:') + ' ' + KINDS.filter(function (k) { return k[0] !== 'egyeb'; }).map(function (k) { return '<label class="nl-chk nl-inl"><input type="checkbox" data-nk="' + k[0] + '"' + (d.live.nk.indexOf(k[0]) >= 0 ? ' checked' : '') + '> ' + esc(d.notes[k[0]].i + ' ' + d.notes[k[0]].l) + '</label>'; }).join(' ') + '</p>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('Az élő órán adott jegy típusa') + '</span><select data-p="live.cat">' + GCAT.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === d.live.cat ? ' selected' : '') + '>' + esc(d.cats[k[0]].i + ' ' + d.cats[k[0]].l) + '</option>'; }).join('') + '</select></label>' +
      '<label class="nl-f"><span>' + S.t('…és súlya') + '</span><select data-p="live.w" data-num="1"><option value="0"' + (!d.live.w ? ' selected' : '') + '>' + esc(S.t('a jegytípus súlya ({w})', { w: wLab(d.cats[d.live.cat].w) })) + '</option>' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === d.live.w ? ' selected' : '') + '>' + esc(wLab(w[0])) + '</option>'; }).join('') + '</select></label></div>' +
      '<h3>' + S.t('📝 Szöveges értékelés') + '</h3><label class="nl-chk"><input type="checkbox" data-p="ev.gtx"' + (d.ev.gtx ? ' checked' : '') + '> ' + S.t('3. évfolyamtól is alapból a szöveges minősítést kínálja (osztályzat helyett) – 1–2. évfolyamon a jogszabály dönt') + '</label>' +
      '<label class="nl-f"><span>' + S.t('Gyakori mondataim (soronként egy – az Értékelés fülön egy koppintással beszúrhatók)') + '</span><textarea rows="4" data-lines="ev.ph" placeholder="' + esc(S.t('Szépen dolgozott.\nFigyelmesebb munkát várok.')) + '">' + esc(d.ev.ph.join('\n')) + '</textarea></label>' +
      '<p class="muted nl-hint">' + S.t('Szempontsor (rubrika) a tantárgy neve szerint – pl. „ének” → Ének-zene sablon:') + '</p><ul class="nl-tplrows" id="nl-tplrub">' + d.rub.map.concat([{ m: '', r: '' }]).map(function (x, i) {
        return '<li class="nl-tplmore"><label class="nl-f nl-sm"><span>' + S.t('Ha a tantárgy neve tartalmazza') + '</span><input data-rubm="' + i + '" maxlength="40" value="' + esc(x.m) + '" placeholder="' + esc(S.t('pl. ének')) + '"></label><label class="nl-f nl-sm"><span>' + S.t('…ez a szempontsor legyen') + '</span><select data-rubr="' + i + '">' + rubOpts.replace('value="' + esc(x.r) + '"', 'value="' + esc(x.r) + '" selected') + '</select></label></li>';
      }).join('') + '</ul>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('A szempontsoros szöveg formája') + '</span><select data-p="rub.s"><option value="">' + S.t('ahogy legutóbb választottam') + '</option><option value="bek"' + (d.rub.s === 'bek' ? ' selected' : '') + '>' + S.t('kategóriánként bekezdés') + '</option><option value="folyo"' + (d.rub.s === 'folyo' ? ' selected' : '') + '>' + S.t('folyó szöveg') + '</option></select></label>' +
      '<label class="nl-f"><span>' + S.t('Kezdődjön a diák keresztnevével?') + '</span><select data-p="rub.n" data-bool="1"><option value="">' + S.t('ahogy legutóbb választottam') + '</option><option value="1"' + (d.rub.n === true ? ' selected' : '') + '>' + S.t('igen') + '</option><option value="0"' + (d.rub.n === false ? ' selected' : '') + '>' + S.t('nem') + '</option></select></label></div>' +
      '<h3>' + S.t('✉️ Üzenetsablonok (az „Új üzenet” űrlapon „📄 Sablonból”)') + '</h3><ul class="nl-tplrows" id="nl-tplmsg">' + d.msgs.concat([{ t: '', b: '' }]).map(function (x, i) {
        return '<li class="nl-tplmsg"><label class="nl-f"><span>' + S.t('Tárgy') + '</span><input data-msgt="' + i + '" maxlength="120" value="' + esc(x.t) + '" placeholder="' + esc(S.t('pl. Szülői értekezlet')) + '"></label><label class="nl-f"><span>' + S.t('Szöveg') + '</span><textarea rows="3" data-msgb="' + i + '" maxlength="' + MSG_MAX + '">' + esc(x.b) + '</textarea></label></li>';
      }).join('') + '</ul>' +
      '<h3>' + S.t('➕ Új osztály') + '</h3><label class="nl-f"><span>' + S.t('Amit tanítok (az új osztály űrlapján előre kitöltve)') + '</span><input data-p="newc.subs" maxlength="60" value="' + esc(d.newc.subs) + '" placeholder="' + esc(S.t('pl. Angol')) + '"></label>' +
      '<h3>' + S.t('👁 Megjelenés') + '</h3><div class="nl-two">' +
      '<label class="nl-f"><span>' + S.t('Az átlag') + '</span><select data-p="look.dec" data-num="1"><option value="2"' + (d.look.dec === 2 ? ' selected' : '') + '>' + S.t('két tizedesjeggyel (4,29)') + '</option><option value="1"' + (d.look.dec === 1 ? ' selected' : '') + '>' + S.t('egy tizedesjeggyel (4,3)') + '</option></select></label></div>' +
      '<label class="nl-chk"><input type="checkbox" data-p="look.leg"' + (d.look.leg ? ' checked' : '') + '> ' + S.t('A jelmagyarázat alapból nyitva legyen') + '</label>' +
      '<label class="nl-chk"><input type="checkbox" data-p="look.sug"' + (d.look.sug ? ' checked' : '') + '> ' + S.t('A szülők és a diákok lássák a „Ha most zárnánk” javasolt jegyet') + '</label></details>' +
      '<details class="card pad nl-tplsec" id="nl-tplshare"><summary><h2>' + S.t('📤 Megosztás / áthelyezés másik profilba') + '</h2></summary>' +
      '<p class="muted">' + S.t('Csak egyszer kell elkészítened: a másik profilban (vagy egy kollégánál) a 🎨 Sablonjaim oldalon a „📥 Sablon átvétele” részbe írd be a kódot, olvasd be a QR-kódot telefonnal, vagy másold be a szöveget.') + '</p>' +
      '<p class="nl-tplcb"><button type="button" class="btn primary" id="nl-tplcode">' + S.t('🔗 Megosztó kód és QR-kód') + '</button> <button type="button" class="btn" id="nl-tpltxt">' + S.t('📋 Másolás szövegként') + '</button> <button type="button" class="btn" id="nl-tplfil">' + S.t('💾 Mentés fájlba') + '</button></p>' + msgBox('nl-tplsm') + '<div id="nl-tplsout"></div></details>' +
      '<section class="card pad nl-dz"><h2>' + S.t('🗑 Sablon törlése') + '</h2><p class="muted">' + S.t('Ahol ez a sablon volt hozzárendelve, ott ismét az alapértelmezett (vagy az alap) színek jelennek meg. A jegyek nem változnak.') + '</p><p><button type="button" class="btn nl-danger" id="nl-tpldel">' + S.t('🗑 Törlés') + '</button></p></section>' +
      '</div><aside class="nl-tplside"><div class="card pad nl-tplpvbox" id="nl-tplpv" aria-live="polite">' + tplPreview(d) + '</div></aside></div>' +
      '<div class="nl-save nl-tplbar"><button type="button" class="btn primary nl-big" id="nl-tplsave">' + S.t('✔ Mentés') + '</button> <a class="btn" href="#/naplo/sablonok">' + S.t('← Sablonjaim') + '</a>' + msgBox('nl-tplem') + '</div>';
  }
  var TPLRUB = null;
  function tplEditor(main, st, t, classes, params) {
    var d = tplNorm(t.data), nm = t.name, isDef = !!t.is_default, dirty = false, t0 = tok;
    st.asgOpen = !!params.osztaly;
    if (TPLRUB === null && tplUseServer()) soft(q(sb.from('naplo_rubrics').select('id,name').eq('owner_id', me.id))).then(function (r) { TPLRUB = r || []; if (t0 === tok && r && r.length && !dirty) paint(); });
    guard = function () { return dirty; };
    function paint() {
      var y = window.scrollY, op = [].map.call(main.querySelectorAll('details.nl-tplsec, details.nl-tpldet, details.nl-tplasgd'), function (x) { return x.open; });
      main.innerHTML = tplHead([[nm]]) + tplEdHtml(t, d, nm, isDef, st, classes);
      [].forEach.call(main.querySelectorAll('details.nl-tplsec, details.nl-tpldet, details.nl-tplasgd'), function (x, i) { if (op[i]) x.open = true; });
      flash = '';
      window.scrollTo(0, y);
      bind();
    }
    function upd(rowPath) {
      main.querySelector('#nl-tplpv').innerHTML = tplPreview(d);
      var sim = main.querySelector('#nl-tplsim'); if (sim) sim.innerHTML = simHtml(d);
      [].forEach.call(main.querySelectorAll('.nl-tplrow'), function (li) {
        var p = li.getAttribute('data-row'), ks = p.split('.'), ch = li.querySelector('.nl-tplchip');
        if (ks[0] === 'cats') ch.innerHTML = gChip({ kind: 'evkozi', category: ks[1], value: 5, weight: d.cats[ks[1]].w, date: today() }, false, '', d);
        else if (ks[0] === 'ts') { var dn = tplNorm(JSON.parse(JSON.stringify(d))); ch.innerHTML = gChip({ kind: 'evkozi', category: 'orai', text_grade: ks[2], weight: 100, date: today() }, false, '', dn) + gChip({ kind: 'felevi', text_grade: ks[2], weight: 100, date: today() }, false, '', dn); }
        else if (ks[0] === 'pont') ch.innerHTML = gChip({ kind: 'evkozi', category: 'orai', text_grade: ks[1], weight: 100, date: today() }, false, '', d);
        else if (ks[0] === 'notes') { var x = d.notes[ks[1]]; ch.innerHTML = '<span class="nl-ev ev-' + ks[1] + (x.c ? ' nl-evx" style="--nc:' + x.c : '') + '">' + esc(x.i + ' ' + x.l) + '</span>'; }
        else if (ks[0] === 'pts' && d.pts[ks[1]]) ch.innerHTML = ptChip(d.pts[ks[1]]);
      });
      [].forEach.call(main.querySelectorAll('[data-wex]'), function (el) { var k = el.getAttribute('data-wex'), x = d.cats[k], bw = tplBase().cats[k].w; el.innerHTML = '<b>' + esc(x.l) + ': ' + esc(wLab(+x.w)) + '</b> – ' + esc(wEx(+x.w, x.l)) + (+x.w !== bw ? ' <small class="muted">' + esc(S.t('(alap: {w}%)', { w: bw })) + '</small>' : ''); });
      var tve = main.querySelector('#nl-tvex'); if (tve) tve.textContent = tvExample(tplNorm(JSON.parse(JSON.stringify(d))));
      [].forEach.call(main.querySelectorAll('.nl-cpk'), function (g) {
        var cur = getPath(d, g.getAttribute('data-p')) || '', any = false;
        [].forEach.call(g.querySelectorAll('.nl-sw'), function (b) { var on = b.getAttribute('data-c') === cur; if (on) any = true; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        var c = g.querySelector('.nl-swc'); c.classList.toggle('on', !any && !!cur);
      });
      dirty = true; setMsg(main, 'nl-tplem', S.t('Nem mentett változás – ne felejtsd el: ✔ Mentés.'));
    }
    function norm() { d = tplNorm(JSON.parse(JSON.stringify(d))); }
    function bind() {
      var root = main.querySelector('.nl-tpled');
      root.addEventListener('click', function (ev) {
        var sw = ev.target.closest('.nl-sw');
        if (sw) { setPath(d, sw.closest('.nl-cpk').getAttribute('data-p'), sw.getAttribute('data-c')); upd(); return; }
        var rs = ev.target.closest('[data-reset]');
        if (rs) {
          var sec = rs.getAttribute('data-reset'), b = JSON.parse(JSON.stringify(tplBase()));
          if (sec === 'cats') d.cats = b.cats; else if (sec === 'ts') { d.ts = b.ts; d.def = b.def; d.defy = b.defy; } else if (sec === 'tv') d.tv = b.tv; else if (sec === 'pont') d.pont = b.pont; else if (sec === 'notes') d.notes = b.notes; else if (sec === 'info') d.info = b.info;
          else if (sec === 'work') ['wts', 'bell', 'live', 'rub', 'ev', 'msgs', 'newc', 'look'].forEach(function (k) { d[k] = b[k]; });
          dirty = true; paint(); setMsg(main, 'nl-tplem', S.t('↺ Visszaállítva az alapra – ✔ Mentés után marad így.')); return;
        }
        var pa = ev.target.closest('[data-ptadd],[data-ptq],[data-ptdel],[data-ptup],[data-ptdown]');
        if (pa) {
          var L2 = d.pts;
          if (pa.hasAttribute('data-ptadd') || pa.hasAttribute('data-ptq')) {
            if (L2.length >= PT_MAX) return;
            var idea = PT_IDEAS.filter(function (x) { return x[1] === pa.getAttribute('data-ptq'); })[0];
            L2.push({ id: ptNewId(), l: idea ? idea[1] : S.t('Új pont'), i: idea ? idea[0] : '⭐', c: '', d: idea ? idea[2] : '', s: idea ? idea[3] : '+', v: true, lv: true });
            dirty = true; paint();
            var ins = main.querySelectorAll('.nl-ptrow input[data-p$=".l"]'), last = ins[ins.length - 1]; if (last) { last.focus(); if (!idea) last.select(); }
            setMsg(main, 'nl-tplem', S.t('⭐ Új pont – írd át a nevét és azt, mit jelent nálad, majd ✔ Mentés.')); return;
          }
          if (pa.hasAttribute('data-ptdel')) {
            var di = +pa.getAttribute('data-ptdel'), dp = L2[di];
            if (!dp) return;
            ask(S.t('Törlöd ezt a pontot: {p}? A már kiosztott pontok megmaradnak „(törölt pont)” felirattal.', { p: dp.i + ' ' + dp.l }), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { var k2 = L2.indexOf(dp); if (ok && k2 >= 0) { L2.splice(k2, 1); dirty = true; paint(); } });
            return;
          }
          var pi = +(pa.getAttribute('data-ptup') || pa.getAttribute('data-ptdown')), pj = pa.hasAttribute('data-ptup') ? pi - 1 : pi + 1;
          if (pj < 0 || pj >= L2.length) return;
          var tp2 = L2[pi]; L2[pi] = L2[pj]; L2[pj] = tp2; dirty = true; paint();
          var f2 = main.querySelector('.nl-ptrows [data-' + (pa.hasAttribute('data-ptup') ? 'ptup' : 'ptdown') + '="' + pj + '"]'); if (f2 && !f2.disabled) f2.focus(); return;
        }
        var up = ev.target.closest('[data-up],[data-down]');
        if (up) {
          var i = +(up.getAttribute('data-up') || up.getAttribute('data-down')), j = up.hasAttribute('data-up') ? i - 1 : i + 1, r = d.live.rows, tmp = r[i]; r[i] = r[j]; r[j] = tmp;
          dirty = true; paint(); var f = main.querySelector('.nl-tplord [data-' + (up.hasAttribute('data-up') ? 'up' : 'down') + '="' + j + '"]'); if (f && !f.disabled) f.focus(); return;
        }
      });
      root.addEventListener('input', onIn);
      root.addEventListener('change', onIn);
      function onIn(ev) {
        var el = ev.target, p = el.getAttribute('data-p');
        if (el.hasAttribute('data-cc')) { setPath(d, el.getAttribute('data-cc'), hexOk(el.value)); upd(); return; }
        if (el.hasAttribute('data-asg')) { if (ev.type === 'change') asgToggle(el); return; }
        if (el.hasAttribute('data-bellon')) { d.bell = el.checked ? JSON.parse(JSON.stringify(bell())) : null; main.querySelector('#nl-tplbell').hidden = !el.checked; upd(); return; }
        if (el.hasAttribute('data-live')) { if (el.checked) delete d.live.hide[el.getAttribute('data-live')]; else d.live.hide[el.getAttribute('data-live')] = true; upd(); return; }
        if (el.hasAttribute('data-nk')) { d.live.nk = [].filter.call(main.querySelectorAll('[data-nk]'), function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-nk'); }); upd(); return; }
        if (el.hasAttribute('data-lines')) { setPath(d, el.getAttribute('data-lines'), el.value.split('\n').map(function (x) { return clean(x, 200); }).filter(Boolean).slice(0, 40)); upd(); return; }
        if (el.hasAttribute('data-rubm') || el.hasAttribute('data-rubr')) {
          d.rub.map = [].map.call(main.querySelectorAll('[data-rubm]'), function (x) { return { m: clean(x.value, 40), r: (main.querySelector('[data-rubr="' + x.getAttribute('data-rubm') + '"]') || {}).value || '' }; }).filter(function (x) { return x.m && x.r; });
          upd(); if (ev.type === 'change' && el.hasAttribute('data-rubr') && main.querySelectorAll('[data-rubm]').length <= d.rub.map.length) paint(); return;
        }
        if (el.hasAttribute('data-msgt') || el.hasAttribute('data-msgb')) {
          d.msgs = [].map.call(main.querySelectorAll('[data-msgt]'), function (x) { return { t: clean(x.value, 120), b: cleanBody((main.querySelector('[data-msgb="' + x.getAttribute('data-msgt') + '"]') || {}).value, MSG_MAX) }; }).filter(function (x) { return x.t && x.b; });
          upd(); if (ev.type === 'change' && main.querySelectorAll('[data-msgt]').length <= d.msgs.length) paint(); return;
        }
        if (!p) return;
        if (p === '_name') { nm = el.value; dirty = true; setMsg(main, 'nl-tplem', S.t('Nem mentett változás – ne felejtsd el: ✔ Mentés.')); return; }
        if (p === '_def') { isDef = el.checked; dirty = true; setMsg(main, 'nl-tplem', S.t('Nem mentett változás – ne felejtsd el: ✔ Mentés.')); return; }
        var v = el.type === 'checkbox' ? el.checked : el.getAttribute('data-num') ? +el.value : el.getAttribute('data-bool') ? (el.value === '' ? null : el.value === '1') : el.value;
        if (el.tagName === 'TEXTAREA' && ev.type === 'input') { setPath(d, p, v); dirty = true; main.querySelector('#nl-tplpv').innerHTML = tplPreview(d); return; }
        setPath(d, p, v);
        if (ev.type === 'change' || el.type === 'text' || el.tagName === 'INPUT') { if (ev.type === 'change') norm(); upd(); }
        if (ev.type === 'change' && /^pts\.\d+\.i$/.test(p)) { var fo = el.hasAttribute('data-emo'); paint(); if (fo) { var e2 = main.querySelector('[data-p="' + p + '"][data-emo]'); if (e2) e2.focus(); } return; }
        if (ev.type === 'change' && /^cats\.[a-z]+\.w$/.test(p)) { var lw = main.querySelector('select[data-p="live.w"] option[value="0"]'); if (lw) lw.textContent = S.t('a jegytípus súlya ({w})', { w: wLab(d.cats[d.live.cat].w) }); }
        if (ev.type === 'change' && (/^cats\.[a-z]+\.h$/.test(p) || /^cats\.[a-z]+\.[li]$/.test(p))) {
          var more = main.querySelectorAll('.nl-tplmore b'); /* a felirat a „További” sorokban */
          GCAT_ORDER.forEach(function (k, i) { if (more[i]) more[i].textContent = d.cats[k].l; });
        }
      }
      function asgToggle(el) {
        var cid = el.getAttribute('data-asg'); el.disabled = true;
        if (t.local && st.srv) { el.disabled = false; el.checked = !el.checked; setMsg(main, 'nl-tpam', S.t('Ez a sablon még csak ezen a gépen van – előbb töltsd fel a fiókodba (🎨 Sablonjaim oldal).')); return; }
        tplAssign(st.srv, cid, el.checked ? t.id : '').then(function () {
          el.disabled = false; if (el.checked) st.asg[cid] = t.id; else delete st.asg[cid]; delete TPLCLS[cid];
          setMsg(main, 'nl-tpam', el.checked ? S.t('✔ Hozzárendelve.') : S.t('✔ Levéve – ott az alapértelmezett sablonod érvényes.'), true);
        }, function (e) { el.disabled = false; el.checked = !el.checked; setMsg(main, 'nl-tpam', tplErr(e)); });
      }
      main.querySelector('#nl-tplsave').addEventListener('click', save);
      main.querySelector('#nl-tpldel').addEventListener('click', function () {
        ask(S.t('Biztosan törlöd ezt a sablont: {n}?', { n: t.name }), { danger: true, ok: S.t('🗑 Igen, törlöm') }).then(function (ok) {
          if (ok) tplDel(t).then(function () { dirty = false; guard = null; flash = S.t('🗑 Törölve: {n}.', { n: t.name }); location.hash = '#/naplo/sablonok'; }, function (e) { setMsg(main, 'nl-tplem', tplErr(e)); });
        });
      });
      main.querySelector('#nl-tpltxt').addEventListener('click', function () {
        tplEncode(clean(nm, 60) || t.name, d).then(function (txt) {
          var out = main.querySelector('#nl-tplsout');
          out.innerHTML = '<div class="nl-invite"><p>' + S.t('📋 Ez a teljes sablon egyetlen szövegben ({n} karakter). Küldd el e-mailben vagy üzenetben, és a másik profilban a „📥 Sablon átvétele” mezőbe másold be. Szerver nélkül is működik.', { n: txt.length }) + '</p>' +
            '<textarea class="nl-invtxt" readonly rows="4">' + esc(txt) + '</textarea><p><button type="button" class="btn primary nl-copy">' + S.t('📋 Másolás') + '</button></p></div>';
          bindCopy(out); var b = out.querySelector('.nl-copy'); if (b) b.click();
        });
      });
      main.querySelector('#nl-tplfil').addEventListener('click', function () {
        var name = clean(nm, 60) || t.name;
        fileDownload(fileSafe(name) + '.mitudi-sablon.json', JSON.stringify({ format: TPL_FILE, v: 1, name: name, data: tplPack(d) }, null, 1), 'application/json');
        setMsg(main, 'nl-tplsm', S.t('✔ Letöltve. A másik profilban: 🎨 Sablonjaim → 📥 Sablon átvétele → 📂 Fájl betöltése.'), true);
      });
      main.querySelector('#nl-tplcode').addEventListener('click', function () {
        var btn = this;
        if (t.local || !st.srv) { setMsg(main, 'nl-tplsm', me ? S.t('A megosztó kód és a QR-kód a szerveren még nincs bekapcsolva (supabase/naplo-15.sql) – addig használd a „📋 Másolás szövegként” vagy a „💾 Mentés fájlba” gombot.') : S.t('A megosztó kódhoz lépj be (és töltsd fel a sablont a fiókodba). Addig használd a „📋 Másolás szövegként” vagy a „💾 Mentés fájlba” gombot.')); return; }
        if (dirty) { setMsg(main, 'nl-tplsm', S.t('Előbb mentsd a változásokat (✔ Mentés), utána készítsünk kódot.')); return; }
        busy(btn, true);
        q(sb.rpc('naplo_template_share', { p_template: t.id })).then(function (r) {
          busy(btn, false);
          var x = Array.isArray(r) ? r[0] : r; if (!x || !x.code) throw { message: 'hibas' };
          var code = x.code, nice = code.slice(0, 4) + '-' + code.slice(4), url = shareUrl(code);
          var out = main.querySelector('#nl-tplsout');
          function draw() {
            var svg = S.qrSvg ? S.qrSvg(url) : null;
            out.innerHTML = '<div class="nl-tplshare"><p>' + S.t('A megosztó kód (30 napig érvényes, {d}-ig):', { d: huDate(String(x.expires_at || '').slice(0, 10)) }) + '</p><p class="nl-tplcodebig" aria-label="' + esc(S.t('Megosztó kód')) + '">' + nice + '</p>' +
              (svg ? '<div class="nl-tplqr">' + svg + '</div>' : '') + '<p class="muted nl-hint">' + esc(url) + '</p>' +
              '<p class="nl-tplcb">' + (svg ? '<button type="button" class="btn primary" id="nl-tplqrbig">' + S.t('🔍 QR-kód nagyban (telefonnal lefotózni)') + '</button> ' : '') + '<button type="button" class="btn" id="nl-tplurl">' + S.t('📋 Link másolása') + '</button></p></div>';
            var big = out.querySelector('#nl-tplqrbig');
            if (big) big.addEventListener('click', function () { qrBig(svg, nice); });
            out.querySelector('#nl-tplurl').addEventListener('click', function () { var b = this; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { b.textContent = S.t('✔ Másolva'); }); });
          }
          if (S.qrSvg || !S.need) draw(); else { out.innerHTML = loading(); S.need(draw); }
        }).catch(function (e) { busy(btn, false); setMsg(main, 'nl-tplsm', tplErr(e)); });
      });
    }
    function save() {
      var btn = main.querySelector('#nl-tplsave');
      /* egy sablon első mentésekor rákérdezünk, legyen-e alapértelmezett (magától nem lesz az) – akkor is, ha már van
       * másik alapértelmezett (különben az új osztályok meglepő módon a régit kapják) */
      var curDef = (st.list || []).filter(function (x) { return x.is_default && x.id !== t.id; })[0];
      var q8 = !isDef && !t.is_default && !S.store.get('naplo.tpldefq.' + t.id, 0);
      (!q8 ? Promise.resolve(null) : dlg({ kind: 'choice', title: S.t('⭐ Alapértelmezett sablon?'),
        msg: curDef ? S.t('Legyen ez az alapértelmezett sablonod? (Most: {x})\n\nAz új osztályaid és azok, ahol nem választottál mást, ezt kapják. Ahol egy osztályhoz külön sablont rendeltél, ott az marad.', { x: curDef.name })
          : S.t('Még nincs alapértelmezett sablonod. Legyen ez az?\n\nIgen: minden olyan osztályodra hat (az újakra is), ahol nem választottál mást.\nNem: csak azokban az osztályokban érvényes, amelyekhez hozzárendeled.'),
        buttons: [{ r: 'yes', label: S.t('⭐ Igen, ez legyen az alapértelmezett'), primary: true }, { r: 'no', label: curDef ? S.t('Nem, maradjon: {x}', { x: curDef.name }) : S.t('Nem, csak ahová hozzárendelem') }], cancel: S.t('Mégse – még nem mentem') })).then(function (r) {
        if (q8 && r === null) return;
        if (q8) S.store.set('naplo.tpldefq.' + t.id, 1);
        if (r === 'yes') { isDef = true; var cb = main.querySelector('#nl-tpld'); if (cb) cb.checked = true; }
        save2(btn);
      });
    }
    function save2(btn) {
      busy(btn, true);
      norm();
      var oldD = tplNorm(t.data);
      tplSave(t, nm, d, isDef).then(function (row) { return ptPrivSync(oldD, d).then(function () { return row; }); }).then(function (row) {
        busy(btn, false); dirty = false; t.name = row.name; t.data = row.data; t.is_default = row.is_default; nm = row.name;
        Object.keys(TPLCLS).forEach(function (k) { delete TPLCLS[k]; });
        if (isDef) TPLME = tplNorm(row.data);
        st.list.forEach(function (x) { if (x.id !== t.id && isDef) x.is_default = false; });
        var h = main.querySelector('.nl-top h1'); if (h) h.textContent = '🎨 ' + nm;
        setMsg(main, 'nl-tplem', S.t('✔ Mentve. Mostantól így jelennek meg a jegyeid ott, ahol ez a sablon érvényes.'), true);
      }, function (e) { busy(btn, false); setMsg(main, 'nl-tplem', tplErr(e)); });
    }
    paint();
  }
  function qrBig(svg, code) {
    var ov = document.createElement('div');
    ov.className = 'nl-qrov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', S.t('QR-kód'));
    ov.innerHTML = '<div class="nl-qrovi">' + svg + '<p class="nl-tplcodebig">' + esc(code) + '</p><button type="button" class="btn primary nl-big">' + S.t('✕ Bezárás') + '</button></div>';
    function close() { document.removeEventListener('keydown', key); if (ov.parentNode) ov.parentNode.removeChild(ov); }
    function key(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('button')) close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(ov); ov.querySelector('button').focus();
  }
  /* az osztály Beállítások fülén: melyik sablonom érvényes itt */
  function tplClassBox(main, ctx) {
    var box = main.querySelector('#nl-tplcls'); if (!box) return;
    tplMine().then(function (st) {
      var cur = st.asg[ctx.cls.id] || '';
      box.innerHTML = '<h2>' + S.t('🎨 Az én jegyeim megjelenése ebben az osztályban') + '</h2><p class="muted">' + S.t('A saját tantárgyaid jegyei és feljegyzései ennek a sablonnak a színeivel és felirataival jelennek meg – a szülőknél és a diákoknál is.') + '</p>' +
        (st.srv ? '' : '<p class="muted nl-hint">' + S.t('ℹ️ A sablonok szerveres tárolása még nincs bekapcsolva (supabase/naplo-15.sql): a választás csak ezen a gépen, nálad látszik.') + '</p>') +
        '<div class="nl-inline"><label class="nl-f"><span>' + S.t('Ennek az osztálynak a sablonja') + '</span>' + tplSelect('nl-tplcsel', st, cur) + '</label> <a class="btn" id="nl-tplced" href="#/naplo/sablonok' + (cur ? '/' + esc(cur) : '') + '?osztaly=' + ctx.cls.id + '">' + S.t('✏️ Szerkesztés') + '</a> <a class="btn" href="#/naplo/sablonok?osztaly=' + ctx.cls.id + '">' + S.t('➕ Új sablon') + '</a></div>' + msgBox('nl-tplcm');
      var sel = box.querySelector('#nl-tplcsel');
      sel.addEventListener('change', function () {
        sel.disabled = true;
        tplAssign(st.srv, ctx.cls.id, sel.value).then(function () {
          sel.disabled = false; box.querySelector('#nl-tplced').href = '#/naplo/sablonok' + (sel.value ? '/' + sel.value : '') + '?osztaly=' + ctx.cls.id;
          return tplPrime(ctx.cls.id, ctx.subjects, ctx.teachers.map(function (x) { return x.user_id; }));
        }).then(function () { setMsg(main, 'nl-tplcm', S.t('✔ Mentve.'), true); }, function (e) { sel.disabled = false; setMsg(main, 'nl-tplcm', tplErr(e)); });
      });
    }, function (e) { box.innerHTML = '<p class="nl-msg bad">' + esc(tplErr(e)) + '</p>'; });
  }
  /* 3. évfolyamtól: kérje-e alapból a szöveges értékelést – a tantárgynál megjegyzett választás, különben a sablonom */
  function gtxPref(cid, sid) { var v = (S.store.get('naplo.gtx', {}) || {})[cid + '|' + sid]; return v === 1 ? true : v === 0 ? false : !!tplMe(cid).ev.gtx; }
  /* új tantárgy: a sablonom alapértelmezett szöveges skálája (naplo-14.sql nélkül csendben marad a négyszintű) */
  /* az új tantárgy skálája az osztály évfolyama és a sablonom szerint (2. évf.: alapból kiv / jó / mgf / gyt / nfm) */
  function scaleDefFor(y, d) { d = d || tplMe(); return y === 1 ? d.defy.y1 : y === 2 ? d.defy.y2 : d.def; }
  function subScaleDef(rows, cname) {
    var ids = (rows || []).map(function (r) { return r && r.id; }).filter(Boolean);
    if (!ids.length || !sb) return Promise.resolve(rows);
    var cid = rows[0] && rows[0].class_id;
    var pn = cname != null ? Promise.resolve(cname) : cid ? soft(q(sb.from('naplo_classes').select('name').eq('id', cid).maybeSingle())).then(function (r) { return (r && r.name) || ''; }) : Promise.resolve('');
    return pn.then(function (n) {
      if (scaleDefFor(gradeYear({ name: n }), cid ? tplMe(cid) : tplMe()) !== 'mf5') return rows;
      return soft(q(sb.from('naplo_subjects').update({ text_scale: 'mf5' }).in('id', ids).select('id'))).then(function (x) {
      if (x) (rows || []).forEach(function (r) { if (r) { r.text_scale = 'mf5'; noteScale([r]); } });
      return rows;
    }); });
  }
  /* ✍️ gyors mondatok (Értékelés fül): a legutóbb használt szövegmezőbe szúr be */
  var lastTa = null;
  if (typeof document !== 'undefined') {
    document.addEventListener('focusin', function (e) { if (e.target && e.target.matches && e.target.matches('textarea.nl-edta')) lastTa = e.target; });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.nl-phr'); if (!b) return;
      var ta = lastTa && document.body.contains(lastTa) ? lastTa : document.querySelector('textarea.nl-edta:not([readonly])');
      if (!ta) return;
      var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length, en = ta.selectionEnd != null ? ta.selectionEnd : s, txt = b.getAttribute('data-t') || '';
      var pre = ta.value.slice(0, s), sp = pre && !/\s$/.test(pre) ? ' ' : '';
      ta.value = pre + sp + txt + ta.value.slice(en); ta.focus(); var p = (pre + sp + txt).length; try { ta.setSelectionRange(p, p); } catch (x) { /* */ }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  function phraseBar(cid) {
    var ph = tplMe(cid).ev.ph; if (!ph.length) return '';
    return '<div class="nl-phrs" role="group" aria-label="' + esc(S.t('Gyakori mondataim')) + '"><span class="muted">' + S.t('✍️ Gyakori mondataim:') + '</span> ' + ph.map(function (x) { return '<button type="button" class="chip nl-phr" data-t="' + esc(x) + '">' + esc(x.length > 40 ? x.slice(0, 38) + '…' : x) + '</button>'; }).join(' ') + '</div>';
  }

  /* ================= útválasztás ================= */
  /* ================= 23. kör: 🕘 Műveleteim – a tanár MINDEN saját művelete BÁRMIKOR visszavonható =================
   * „Ne csak 30 másodpercig lehessen visszavonni”: minden írás (jegy, közös jegy, pont, jelenlét, feljegyzés, szöveges
   * értékelés, óra, diák, tantárgy) a napló táblái felé egy vékony burkolón (jWrap) megy át, ami feljegyzi a régi és az új
   * értéket. Így minden művelet adatként (nem függvényként) kerül a „🕘 Műveleteim” listába, ami
   *  - ezen a gépen tartósan megmarad (S.store, felhasználónként az utolsó ~500 művelet; SQL nélkül is működik),
   *  - más gépen a szerver módosítási naplójából (naplo_audit, saját sorok) egészül ki (naplo-19.sql: a pontok, az
   *    értékelések, a diákok és a tantárgyak is naplózódnak),
   *  - visszavonáskor az ELLENKEZŐ műveletet végzi (törölt sor → visszaszúrás az eredeti adatokkal; új sor → törlés;
   *    módosítás → az előző érték), és maga a visszavonás is bekerül a listába („↪ Újra”).
   * Egy kattintás = egy művelet (a tanár egy gombnyomására induló írások egy sorba kerülnek; az élő óra minden jelölése
   * külön sor). A tömeges művelet egy sor, kibontva egyenként is visszavonható. Visszavonás előtt mindig rákérdez, és ha
   * azóta valaki (más tanár, vagy a tanár egy későbbi lépése) módosította ugyanazt a tételt, figyelmeztet. */
  var JT = {
    naplo_grades: { ins: ['class_id', 'subject_id', 'student_id', 'column_id', 'date', 'kind', 'category', 'value', 'text_grade', 'weight', 'topic', 'lesson_id'], upd: ['date', 'category', 'value', 'text_grade', 'weight', 'topic'] },
    naplo_grade_columns: { par: 1, ins: ['class_id', 'subject_id', 'date', 'category', 'weight', 'topic'], upd: ['date', 'category', 'weight', 'topic'], casc: [['naplo_grades', 'column_id']] },
    naplo_points: { ins: ['class_id', 'student_id', 'subject_id', 'lesson_id', 'point_key', 'date', 'private'], upd: ['private'] },
    naplo_attendance: { key: ['lesson_id', 'student_id'], ins: ['lesson_id', 'class_id', 'student_id', 'status', 'late_minutes', 'justification'], upd: ['status', 'late_minutes', 'justification'] },
    naplo_notes: { nat: ['lesson_id', 'student_id', 'kind'], ins: ['lesson_id', 'class_id', 'student_id', 'kind', 'body'], upd: ['body'] },
    naplo_evaluations: { nat: ['student_id', 'school_year', 'period', 'subject_id'], ins: ['class_id', 'student_id', 'subject_id', 'school_year', 'period', 'level', 'body', 'visible'], upd: ['level', 'body', 'visible'] },
    naplo_lessons: { par: 1, ins: ['class_id', 'subject_id', 'date', 'period', 'topic', 'started_at', 'ended_at'], upd: ['subject_id', 'date', 'period', 'topic', 'started_at', 'ended_at'], casc: [['naplo_attendance', 'lesson_id'], ['naplo_notes', 'lesson_id']] },
    naplo_students: { par: 1, ins: ['class_id', 'full_name'], upd: ['full_name', 'active'], casc: [['naplo_grades', 'student_id'], ['naplo_attendance', 'student_id'], ['naplo_notes', 'student_id'], ['naplo_points', 'student_id'], ['naplo_evaluations', 'student_id'], ['naplo_subject_students', 'student_id']] },
    naplo_subjects: { ins: ['class_id', 'name', 'teacher_id'], upd: ['name', 'teacher_id', 'text_scale'] },
    naplo_subject_students: { key: ['subject_id', 'student_id'], ins: ['class_id', 'subject_id', 'student_id'], upd: [] },
    naplo_grade_skips: { key: ['subject_id', 'student_id', 'skey'], ins: ['class_id', 'subject_id', 'student_id', 'skey'], upd: [] }
  };
  var JFK = ['lesson_id', 'column_id', 'student_id', 'subject_id'];
  var JM = ['select', 'insert', 'update', 'delete', 'upsert', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'is', 'in', 'contains', 'containedBy', 'match', 'not', 'or', 'filter', 'order', 'limit', 'range', 'single', 'maybeSingle', 'csv', 'abortSignal', 'returns', 'throwOnError', 'textSearch', 'overlaps'];
  var JF = { eq: 1, neq: 1, gt: 1, gte: 1, lt: 1, lte: 1, like: 1, ilike: 1, is: 1, 'in': 1, contains: 1, containedBy: 1, match: 1, not: 1, or: 1, filter: 1, textSearch: 1, overlaps: 1 };
  var J = null, JUID = '', JG = null, jGest = 0, jwN = 0, JTAB = Math.random().toString(36).slice(2, 8), JMAX = 500, jLiveOpen = '';
  var JN = { c: {}, st: {}, sb: {}, u: {} };
  if (typeof document !== 'undefined' && document.addEventListener) {
    /* egy kattintás / billentyű = egy új művelet (az utána induló írások egy sorba kerülnek) */
    document.addEventListener('pointerdown', function () { jGest++; }, true);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') jGest++; }, true);
  }
  function jKey(t) { return (JT[t] && JT[t].key) || ['id']; }
  function jKeep(t) { var C = JT[t]; return C.ins.concat(C.upd, jKey(t), C.nat || [], ['id', 'created_by', 'updated_by', 'class_id']); }
  function jSlimRow(t, r) { if (!r) return r; var o = {}; jKeep(t).forEach(function (k) { if (r[k] !== undefined) o[k] = r[k]; }); return o; }
  function jEq(a, b) { return (a == null ? null : String(a)) === (b == null ? null : String(b)); }
  function jDiff(t, b, a) { return JT[t].upd.some(function (k) { return a[k] !== undefined && b[k] !== undefined && !jEq(a[k], b[k]); }); }
  function jAl(v) { var n = 0; while (v && J && J.al[v] && n++ < 30) v = J.al[v]; return v; }
  function jFk(k, v) { return k === 'id' || JFK.indexOf(k) >= 0 ? jAl(v) : v; }
  function jFiltBy(b, keys, row) { keys.forEach(function (k) { var v = jFk(k, row[k]); b = v == null ? b.is(k, null) : b.eq(k, v); }); return b; }
  function jFilt(b, t, row) { return jFiltBy(b, jKey(t), row); }
  function jSameKey(t, a, b) { return jKey(t).every(function (k) { return jEq(jFk(k, a[k]), b[k]); }); }
  /* a visszaadott sor ugyanaz-e, mint az előtte lekérdezett (a kulcs szerint; ha az nincs a válaszban, a nem módosított mezők szerint) */
  function jRowMatch(t, b, o, val) {
    var ks = jKey(t).filter(function (k) { return k in o; });
    if (!ks.length) ks = Object.keys(o).filter(function (k) { return !(val && k in val) && !/^(updated_at|updated_by|created_at)$/.test(k) && b[k] !== undefined; });
    return ks.every(function (k) { return jEq(b[k], o[k]); });
  }
  function jArr(d) { return d == null ? [] : Array.isArray(d) ? d : [d]; }
  function jRun(b) { return new Promise(function (ok, bad) { b.then(ok, bad); }); }
  function jPlay(b, calls) { for (var i = 0; i < calls.length; i++) b = b[calls[i][0]].apply(b, calls[i][1]); return b; }
  /* ---------- tárolás (felhasználónként) ---------- */
  function jLoad() {
    var uid = me ? me.id : '';
    if (J && JUID === uid) return J;
    JUID = uid;
    var s = uid ? S.store.get('naplo.jr.' + uid, null) : null;
    J = s && Array.isArray(s.ops) ? { ops: s.ops, al: s.al || {} } : { ops: [], al: {} };
    var n = S.store.get('naplo.jrn', null); if (n && n.c) { ['c', 'st', 'sb', 'u'].forEach(function (k) { JN[k] = Object.assign(n[k] || {}, JN[k]); }); }
    return J;
  }
  function jSave() {
    if (!J || !JUID) return;
    /* legfeljebb JMAX művelet és kb. 6000 tétel (a legrégebbiek esnek ki) */
    var n = 0, keep = [];
    for (var i = 0; i < J.ops.length && keep.length < JMAX; i++) { n += J.ops[i].it.length; if (n > 6000 && keep.length) break; keep.push(J.ops[i]); }
    J.ops = keep;
    var al = J.al, ak = Object.keys(al); if (ak.length > 3000) ak.slice(0, ak.length - 3000).forEach(function (k) { delete al[k]; });
    try { S.store.set('naplo.jr.' + JUID, { v: 1, ops: J.ops, al: al }); } catch (e) { /* tele a tároló: a lista a memóriában él */ }
  }
  function jNameSave() {
    ['c', 'st', 'sb', 'u'].forEach(function (k) { var o = JN[k], ks = Object.keys(o); if (ks.length > 4000) ks.slice(0, ks.length - 4000).forEach(function (x) { delete o[x]; }); });
    try { S.store.set('naplo.jrn', JN); } catch (e) { /* */ }
  }
  /* a nevek (osztály, diák, tantárgy, tanár) – a lista emberi nyelvű soraihoz */
  function jNames(ctx) {
    if (!ctx || !ctx.cls) return;
    JN.c[ctx.cls.id] = ctx.cls.name;
    (ctx.students || []).forEach(function (s) { JN.st[s.id] = s.full_name; });
    (ctx.subjects || []).forEach(function (s) { JN.sb[s.id] = s.name; });
    Object.keys(ctx.names || {}).forEach(function (u) { JN.u[u] = ctx.names[u]; });
    jNameSave();
  }
  /* ---------- a burkoló: from(t) → rögzítő lekérdezés, rpc → előtte / utána pillanatkép ---------- */
  function jWrap(raw) {
    if (!raw || raw.__jr) return raw;
    var w = Object.create(raw);
    w.__jr = raw;
    w.from = function (t) { return JT[t] ? jProxy(raw, t) : raw.from(t); };
    w.rpc = function (n, a) { return JRPC[n] ? jRpc(raw, n, a) : raw.rpc.apply(raw, arguments); };
    return w;
  }
  function jProxy(raw, t) {
    var calls = [], P = {};
    JM.forEach(function (m) { P[m] = function () { calls.push([m, [].slice.call(arguments)]); return P; }; });
    P.then = function (ok, bad) { return jExec(raw, t, calls).then(ok, bad); };
    P['catch'] = function (bad) { return P.then(null, bad); };
    return P;
  }
  function jCur() { return JG || { g: 'u' + jGest }; }
  function jExec(raw, t, calls) {
    var mi = -1;
    for (var i = 0; i < calls.length; i++) if (/^(insert|update|delete|upsert)$/.test(calls[i][0])) { mi = i; break; }
    if (mi < 0 || calls[mi][0] === 'upsert' || !me) return Promise.resolve().then(function () { return jRun(jPlay(raw.from(t), calls)); });
    var op = calls[mi][0], val = calls[mi][1][0], g = jCur();
    var filt = calls.filter(function (c, k) { return k > mi && JF[c[0]]; });
    var sel = calls.some(function (c, k) { return k > mi && c[0] === 'select'; });
    var pre = op === 'insert' ? Promise.resolve(null) : jRun(jPlay(raw.from(t).select('*'), filt)).then(function (r) {
      var rows = r && !r.error && Array.isArray(r.data) ? r.data : null;
      if (!rows) return null;
      var cc = op === 'delete' && JT[t].casc, ids = rows.map(function (x) { return x.id; }).filter(Boolean);
      if (!cc || !ids.length) return { rows: rows, kids: [] };
      return Promise.all(cc.map(function (c) {
        return jRun(raw.from(c[0]).select('*').in(c[1], ids)).then(function (x) { return (x && !x.error && x.data || []).map(function (row) { return { t: c[0], fk: c[1], row: row }; }); }, function () { return []; });
      })).then(function (ks) { return { rows: rows, kids: [].concat.apply([], ks) }; });
    }, function () { return null; });
    return pre.then(function (pr) {
      var c2 = calls.slice(); if (op === 'insert' && !sel) c2.push(['select', []]);
      return jRun(jPlay(raw.from(t), c2)).then(function (r) {
        if (r && !r.error) { try { jAfter(t, op, val, pr, r.data, sel, g); } catch (e) { /* a napló hibája ne rontsa el a mentést */ } }
        if (op === 'insert' && !sel && r && !r.error) r = Object.assign({}, r, { data: null });
        return r;
      });
    });
  }
  function jAfter(t, op, val, pr, data, sel, g) {
    var out = jArr(data), items = [];
    if (op === 'insert') {
      jArr(val).forEach(function (v, i) {
        var a = Object.assign({}, v, out[i] || {});
        if (t === 'naplo_attendance' && a.status === 'jelen') return;   /* az automatikus „jelen” nem művelet */
        items.push({ t: t, o: 'i', a: a });
      });
    } else {
      if (!pr) return;
      var rows = pr.rows;
      if (sel) rows = rows.filter(function (b) { return out.some(function (o) { return jRowMatch(t, b, o, val); }); });
      if (op === 'update') rows.forEach(function (b) {
        var o2 = out.filter(function (o) { return jRowMatch(t, b, o, val); })[0];
        var a = Object.assign({}, b, val, o2 || {}); if (jDiff(t, b, a)) items.push({ t: t, o: 'u', b: b, a: a });
      });
      else {
        pr.kids.forEach(function (k) { if (rows.some(function (r) { return r.id === k.row[k.fk]; })) items.push({ t: k.t, o: 'd', b: k.row, c: 1, pk: k.row[k.fk] }); });
        rows.forEach(function (b) { items.push({ t: t, o: 'd', b: b }); });
      }
    }
    if (items.length) jRec(items, g);
  }
  /* RPC-k (óra mentése a jelenléttel és a feljegyzésekkel; közös jegy / félévi jegy): előtte és utána pillanatkép, a különbség a művelet */
  var JRPC = {
    naplo_lesson_save: function (a, ret) { var id = ret === undefined ? (a && a.p && a.p.id) : (typeof ret === 'string' ? ret : a && a.p && a.p.id); return id ? [{ t: 'naplo_lessons', f: { id: id } }, { t: 'naplo_attendance', f: { lesson_id: id } }, { t: 'naplo_notes', f: { lesson_id: id } }] : []; },
    naplo_grades_save: function (a, ret) {
      var p = (a && a.p) || {};
      if (p.kind && p.kind !== 'evkozi') return [{ t: 'naplo_grades', f: { class_id: p.class_id, subject_id: p.subject_id, kind: p.kind } }];
      var id = ret === undefined ? (p.column && p.column.id) : (typeof ret === 'string' ? ret : p.column && p.column.id);
      return id ? [{ t: 'naplo_grade_columns', f: { id: id } }, { t: 'naplo_grades', f: { column_id: id } }] : [];
    }
  };
  function jSnap(raw, spec) {
    return Promise.all(spec.map(function (s) {
      var b = raw.from(s.t).select('*'); Object.keys(s.f).forEach(function (k) { b = b.eq(k, s.f[k]); });
      return jRun(b).then(function (r) { return { t: s.t, rows: r && !r.error && Array.isArray(r.data) ? r.data : null }; }, function () { return { t: s.t, rows: null }; });
    }));
  }
  function jRpc(raw, n, a) {
    var g = jCur();
    return (me ? jSnap(raw, JRPC[n](a)) : Promise.resolve([])).then(function (before) {
      return jRun(raw.rpc(n, a)).then(function (r) {
        if (!r || r.error || !me) return r;
        return jSnap(raw, JRPC[n](a, r.data === undefined ? null : r.data)).then(function (after) {
          try {
            var items = [];
            after.forEach(function (sa) {
              var sbf = before.filter(function (x) { return x.t === sa.t; })[0], br = (sbf && sbf.rows) || [];
              if (!sa.rows || (sbf && !sbf.rows)) return;
              br.forEach(function (b) { var a2 = sa.rows.filter(function (x) { return jSameKey(sa.t, b, x); })[0]; if (!a2) items.push({ t: sa.t, o: 'd', b: b }); else if (jDiff(sa.t, b, a2)) items.push({ t: sa.t, o: 'u', b: b, a: a2 }); });
              sa.rows.forEach(function (a2) { if (!br.some(function (b) { return jSameKey(sa.t, b, a2); }) && !(sa.t === 'naplo_attendance' && a2.status === 'jelen')) items.push({ t: sa.t, o: 'i', a: a2 }); });
            });
            if (items.length) jRec(items, g);
          } catch (e) { /* */ }
          return r;
        });
      });
    });
  }
  /* explicit csoport: minden írás, ami fn alatt indul, egy műveletbe kerül (meta: címke, óra, osztály, tantárgy) */
  function jWith(m, fn) {
    var prev = JG, my = Object.assign({ g: 'w' + (++jwN) + JTAB }, m); JG = my;
    var p; try { p = Promise.resolve(fn()); } catch (e) { JG = prev; return Promise.reject(e); }
    return p.then(function (r) { if (JG === my) JG = prev; return r; }, function (e) { if (JG === my) JG = prev; throw e; });
  }
  /* sorrend: törlésnél a gyerek-sorok elöl (visszavonáskor – fordított sorrendben – a szülő kerül vissza először), beszúrásnál fordítva */
  function jOrder(items) {
    var par = function (it) { return JT[it.t] && JT[it.t].par ? 0 : 1; };
    var pid = {}; items.forEach(function (it) { if (it.o === 'd' && par(it) === 0 && it.b && it.b.id) pid[it.b.id] = 1; });
    items.forEach(function (it) { if (it.o === 'd' && par(it) && it.b && !it.c) JFK.forEach(function (k) { if (pid[it.b[k]]) { it.c = 1; it.pk = it.b[k]; } }); });
    function grp(o, p) { return items.filter(function (it) { return it.o === o && par(it) === p; }); }
    return grp('d', 1).concat(grp('d', 0), items.filter(function (it) { return it.o === 'u'; }), grp('i', 0), grp('i', 1));
  }
  function jRec(items, g) {
    if (!me) return null;
    jLoad();
    items = items.map(function (it) { var x = { t: it.t, o: it.o }; if (it.b) x.b = jSlimRow(it.t, it.b); if (it.a) x.a = jSlimRow(it.t, it.a); if (it.c) { x.c = 1; x.pk = it.pk; } if (it.loc) x.loc = 1; return x; });
    var now = Date.now(), last = J.ops[0];
    if (last && last.g === g.g && last.tab === JTAB && now - last.at < 90000 && !last.claimed) {
      last.it = jOrder(last.it.concat(items)); jMeta(last); jSave(); jPaint(); return last;
    }
    var op = { id: 'j' + now.toString(36) + Math.floor(Math.random() * 1e6).toString(36), at: now, g: g.g, tab: JTAB, it: jOrder(items), kind: g.kind || '', rev: g.rev || '', base: g.base || '', label: g.label || '', auto: !g.label, lid: g.lid || '', cid: g.cid || '', sub: g.sub || '' };
    jMeta(op); J.ops.unshift(op); jSave(); jPaint(); return op;
  }
  function jMain(op) { return op.it.filter(function (x) { return !x.c; }); }
  function jRow(it) { return it.a || it.b || {}; }
  function jMeta(op) {
    var m = jMain(op), r0 = m.length ? jRow(m[0]) : jRow(op.it[0] || {});
    if (!op.cid) op.cid = r0.class_id || '';
    if (!op.sub) op.sub = op.it.map(function (it) { return it.t === 'naplo_subjects' ? jRow(it).id : jRow(it).subject_id; }).filter(Boolean)[0] || '';
    if (!op.lid) op.lid = op.it.map(function (it) { return it.t === 'naplo_lessons' ? jRow(it).id : jRow(it).lesson_id; }).filter(Boolean)[0] || '';
    var st = []; m.forEach(function (it) { var s = it.t === 'naplo_students' ? jRow(it).id : jRow(it).student_id; if (s && st.indexOf(s) < 0) st.push(s); });
    op.st = st;
    m.concat(op.it).forEach(function (it) { if (it.t === 'naplo_students') { var r = jRow(it); if (r.id && r.full_name) JN.st[r.id] = (it.b || r).full_name; } });
    if (op.auto) op.label = jAutoLabel(op);
  }
  function jDone(op) { var m = jMain(op); return m.length ? m.every(function (x) { return !!x.u; }) : op.it.every(function (x) { return !!x.u; }); }
  function jPart(op) { return !jDone(op) && jMain(op).some(function (x) { return !!x.u; }); }
  /* az utolsó (30 mp-en belüli, ezen a lapon született) művelet a ↩ sávhoz – a sáv a felirattal együtt átveszi */
  function jClaim(label) {
    if (!me) return null;
    jLoad();
    var now = Date.now();
    for (var i = 0; i < J.ops.length; i++) {
      var o = J.ops[i]; if (now - o.at > 30000) break;
      if (o.tab === JTAB && !o.claimed && !o.kind) { o.claimed = 1; if (label) { o.label = String(label).replace(/\.$/, ''); o.auto = false; } jSave(); jPaint(); return o; }
    }
    return null;
  }
  /* ---------- emberi nyelvű sorok ---------- */
  function jStuName(id) { return JN.st[id] || S.t('(diák)'); }
  function jGrTxt(r) { return r.value ? String(r.value) + ' (' + GNAME[r.value] + ')' : r.text_grade ? tgFull(r.text_grade) : '?'; }
  function jAttTxt(r) { return r.status === 'hianyzik' ? S.t('❌ Hiányzik') : r.status === 'keses' ? S.t('⏰ Késik {m} percet', { m: r.late_minutes || '?' }) : S.t('✔ Jelen'); }
  function jItemTxt(it) {
    var r = jRow(it), b = it.b || {}, a = it.a || {}, t = it.t, o = it.o;
    if (t === 'naplo_grades') {
      if (isPont(r.text_grade)) { var pp = r.text_grade === 'piros_pont' ? S.t('🔴 Piros pont') : S.t('⚫ Fekete pont'); return o === 'i' ? pp + ' +1' : o === 'd' ? pp + ' −1' : pp + ' ' + S.t('módosítva'); }
      var term = r.kind && r.kind !== 'evkozi' ? (TERM[r.kind] || '') + ' ' + S.t('jegy') : S.t('Jegy');
      if (o === 'i') return '🔢 ' + term + ': ' + jGrTxt(a);
      if (o === 'd') return '🗑 ' + term + ' ' + S.t('törölve') + ': ' + jGrTxt(b);
      return '✏️ ' + term + ' ' + S.t('módosítva') + ': ' + (jEq(b.value, a.value) && jEq(b.text_grade, a.text_grade) ? jGrTxt(a) + ' (' + S.t('dátum / típus / súly') + ')' : jGrTxt(b) + ' → ' + jGrTxt(a));
    }
    if (t === 'naplo_grade_columns') return (o === 'i' ? S.t('📋 Közös jegy (oszlop) létrehozva') : o === 'd' ? S.t('🗑 Közös jegy (oszlop) törölve') : S.t('✏️ Közös jegy (oszlop) módosítva')) + ': ' + huDate(r.date);
    if (t === 'naplo_points') { var p = ptDefOf(r); return p.i + ' ' + p.l + (o === 'i' ? ' +1' : o === 'd' ? ' −1' : ' ' + S.t('(láthatóság)')); }
    if (t === 'naplo_attendance') return o === 'd' ? S.t('🗑 Jelenlét törölve') : o === 'i' ? jAttTxt(a) : (b.status !== a.status || !jEq(b.late_minutes, a.late_minutes) ? jAttTxt(a) + ' ' + S.t('(előtte: {x})', { x: jAttTxt(b).replace(/^\S+\s/, '').toLowerCase() }) : S.t('📨 Igazolás: {x}', { x: JU[a.justification] || S.t('nincs') }));
    if (t === 'naplo_notes') { var k = KIND[r.kind] || [r.kind, '✏️ ' + r.kind, '', '✏️']; return (o === 'd' ? '🗑 ' + k[3] + ' ' + S.t('törölve') : o === 'u' ? '✏️ ' + k[3] : k[1]) + (r.body ? ': „' + String(r.body).slice(0, 60) + '”' : ''); }
    if (t === 'naplo_evaluations') return (o === 'i' ? S.t('📝 Szöveges értékelés mentve') : o === 'd' ? S.t('🗑 Szöveges értékelés törölve') : S.t('📝 Szöveges értékelés módosítva')) + (r.body ? ': „' + String(r.body).slice(0, 50) + (String(r.body).length > 50 ? '…' : '') + '”' : '');
    if (t === 'naplo_lessons') {
      var w = huDate(r.date) + ', ' + S.t('{p}. óra', { p: r.period });
      if (o === 'i') return (a.started_at ? S.t('▶️ Óra indítva') : S.t('🕐 Óra rögzítve')) + ' (' + w + ')';
      if (o === 'd') return S.t('🗑 Óra törölve') + ' (' + w + ')';
      if (!b.ended_at && a.ended_at) return S.t('⏹️ Óra befejezve') + ' (' + w + ')';
      if (b.ended_at && !a.ended_at) return S.t('▶️ Óra folytatva') + ' (' + w + ')';
      if (!jEq(b.started_at, a.started_at) || !jEq(b.ended_at, a.ended_at) || !jEq(b.date, a.date) || !jEq(b.period, a.period)) return S.t('🕒 Óra időpontja módosítva') + ' (' + w + ')';
      if (!jEq(b.topic, a.topic)) return S.t('✏️ Óra témája: „{t}”', { t: a.topic || '' });
      return S.t('✏️ Óra módosítva') + ' (' + w + ')';
    }
    if (t === 'naplo_students') {
      if (o === 'i') return S.t('👤 Új diák: {n}', { n: a.full_name || '' });
      if (o === 'd') return S.t('🗑 Diák törölve: {n}', { n: b.full_name || '' });
      if (!jEq(b.full_name, a.full_name)) return S.t('✏️ Diák neve: {a} → {b}', { a: b.full_name || '', b: a.full_name || '' });
      return a.active === false ? S.t('🚪 Már nem jár ide: {n}', { n: a.full_name || '' }) : S.t('↩ Újra az osztályba jár: {n}', { n: a.full_name || '' });
    }
    if (t === 'naplo_subjects') {
      if (o === 'i') return S.t('📚 Új tantárgy: {n}', { n: a.name || '' });
      if (o === 'd') return S.t('🗑 Tantárgy törölve: {n}', { n: b.name || '' });
      if (!jEq(b.teacher_id, a.teacher_id)) return S.t('🤝 Tantárgy átadva: {n} → {t}', { n: a.name || '', t: a.teacher_id ? (JN.u[a.teacher_id] || S.t('másik tanár')) : S.t('gazdátlan') });
      return jEq(b.name, a.name) ? S.t('✏️ Tantárgy beállítása módosítva: {n}', { n: a.name || '' }) : S.t('✏️ Tantárgy átnevezve: {a} → {b}', { a: b.name || '', b: a.name || '' });
    }
    if (t === 'naplo_subject_students') return o === 'i' ? S.t('👥 Csoportba felvéve') : S.t('👥 Csoportból kivéve');
    if (t === 'naplo_grade_skips') return o === 'i' ? S.t('🔍 Dolgozat: „nem kell” jelölés') : S.t('🔍 Dolgozat: „mégis kell”');
    return t;
  }
  var JCNT = { naplo_grades: S.t('{n} jegy'), naplo_grade_columns: S.t('{n} közös jegy'), naplo_points: S.t('{n} pont'), naplo_attendance: S.t('{n} jelenlét'), naplo_notes: S.t('{n} feljegyzés'),
    naplo_evaluations: S.t('{n} szöveges értékelés'), naplo_lessons: S.t('{n} óra'), naplo_students: S.t('{n} diák'), naplo_subjects: S.t('{n} tantárgy'), naplo_subject_students: S.t('{n} csoporttagság'), naplo_grade_skips: S.t('{n} „nem kell” jelölés') };
  function jStuTxt(op) { var s = (op.st || []).map(jStuName); return s.length > 3 ? s.slice(0, 3).join(', ') + ' ' + S.t('+{n} diák', { n: s.length - 3 }) : s.join(', '); }
  function jAutoLabel(op) {
    var m = jMain(op);
    if (!m.length) return S.t('Művelet');
    var one = m.length === 1 || m.every(function (x) { return jItemTxt(x) === jItemTxt(m[0]); }) && (op.st || []).length <= 1;
    if (m.length === 1 || (one && m.length < 3)) return jItemTxt(m[0]) + ((op.st || []).length === 1 && !/^naplo_(students|subjects|lessons|grade_columns)$/.test(m[0].t) ? ' – ' + jStuName(op.st[0]) : '');
    /* tömeges: „12 jegy – felmondás”, „3 jelenlét, 2 feljegyzés” */
    var by = {}, ord = [];
    m.forEach(function (x) { var k = x.t + ':' + x.o; if (!by[k]) { by[k] = 0; ord.push(k); } by[k]++; });
    var verb = { i: S.t('beírva'), u: S.t('módosítva'), d: S.t('törölve') };
    return ord.map(function (k) { var p = k.split(':'); return (JCNT[p[0]] || '{n}').replace('{n}', by[k]) + ' ' + verb[p[1]]; }).join(', ');
  }
  function jWhen(at) { var d = new Date(at); return isoDate(d) === today() ? pad(d.getHours()) + ':' + pad(d.getMinutes()) : huTime(at); }
  /* ---------- a szerver módosítási naplója (más gépről is) ---------- */
  var jSrvOk = null;
  function jSrv(f) {
    if (!sb || !me || jSrvOk === false) return Promise.resolve([]);
    var b = sb.from('naplo_audit').select('*').eq('actor', me.id);
    if (f.cid) b = b.eq('class_id', f.cid);
    if (f.lid) b = b.eq('lesson_id', f.lid);
    if (f.day) b = b.gte('at', todayStartIso());
    return q(b.order('at', { ascending: false }).limit(600)).then(function (rows) {
      jSrvOk = true;
      var G = {}, ord = [];
      (rows || []).forEach(function (a) {
        if (!JT[a.tbl]) return;
        var k = a.at + '|' + a.class_id;
        if (!G[k]) { G[k] = { id: 's' + a.id, at: Date.parse(a.at), src: 's', it: [], kind: '', auto: true, cid: a.class_id, lid: '', sub: '', g: 's' + a.id }; ord.push(k); }
        var o = a.op === 'INSERT' ? 'i' : a.op === 'DELETE' ? 'd' : 'u', it = { t: a.tbl, o: o, aid: a.id };
        if (a.old_row) it.b = jSlimRow(a.tbl, a.old_row); if (a.new_row) it.a = jSlimRow(a.tbl, a.new_row);
        if (a.tbl === 'naplo_attendance' && o === 'i' && it.a && it.a.status === 'jelen') return;
        if (o === 'u' && it.b && it.a && !jDiff(a.tbl, it.b, it.a)) return;
        G[k].it.push(it);
      });
      return ord.map(function (k) { var op = G[k]; op.it.sort(function (x, y) { return x.aid - y.aid; }); op.it = jOrder(op.it); jMeta(op); return op; }).filter(function (op) { return op.it.length; });
    }, function () { jSrvOk = false; return []; });
  }
  function jItemKey(it) { var r = jRow(it); return it.t + '|' + it.o + '|' + jKey(it.t).map(function (k) { return r[k]; }).join(':'); }
  function jMatch(f, op) {
    if (f.cid && op.cid !== f.cid) return false;
    if (f.lid && op.lid !== f.lid) return false;
    if (f.live && !op.lid) return false;
    if (f.day && op.at < new Date(todayStartIso()).getTime()) return false;
    return true;
  }
  /* a lista: a helyi műveletek + a szerver naplójából az, ami ezen a gépen nincs meg */
  function jOps(f, withSrv) {
    jLoad();
    var loc = J.ops.filter(function (op) { return jMatch(f, op); });
    if (!withSrv) return Promise.resolve(loc);
    var seen = {}; J.ops.forEach(function (op) { op.it.forEach(function (it) { (seen[jItemKey(it)] = seen[jItemKey(it)] || []).push(op.at); }); (op.sids || []).forEach(function (s) { seen['#' + s] = 1; }); });
    return jSrv(f).then(function (srv) {
      srv = srv.filter(function (op) { return !seen['#' + op.id] && !op.it.some(function (it) { return (seen[jItemKey(it)] || []).some(function (t) { return Math.abs(t - op.at) < 180000; }); }) && jMatch(f, op); });
      return jNeed(loc.concat(srv)).then(function (all) { return all.sort(function (a, b) { return b.at - a.at; }); });
    });
  }
  /* hiányzó nevek (más gépen végzett művelethez) – egyszer lekérdezve */
  function jNeed(ops) {
    var need = { st: {}, sb: {}, c: {} };
    ops.forEach(function (op) {
      (op.st || []).forEach(function (s) { if (!JN.st[s]) need.st[s] = 1; });
      if (op.sub && !JN.sb[op.sub]) need.sb[op.sub] = 1;
      if (op.cid && !JN.c[op.cid]) need.c[op.cid] = 1;
    });
    var jobs = [];
    function get(t, cols, map, nk, ids) { if (ids.length) jobs.push(soft(q(sb.from(t).select(cols).in('id', ids.slice(0, 200)))).then(function (r) { (r || []).forEach(function (x) { JN[map][x.id] = x[nk]; }); })); }
    get('naplo_students', 'id,full_name', 'st', 'full_name', Object.keys(need.st));
    get('naplo_subjects', 'id,name', 'sb', 'name', Object.keys(need.sb));
    get('naplo_classes', 'id,name', 'c', 'name', Object.keys(need.c));
    if (!jobs.length) return Promise.resolve(ops);
    return Promise.all(jobs).then(function () { jNameSave(); ops.forEach(function (op) { if (op.auto) op.label = jAutoLabel(op); }); return ops; });
  }
  /* ---------- visszavonás ---------- */
  function jDup(e) { return String(e && e.code) === '23505' || /duplicate key/i.test(String(e && e.message)); }
  function jColGone(e) { var m = String((e && e.message) || '') + ' ' + String((e && e.code) || ''); if (!/PGRST204|42703|schema cache|does not exist/i.test(m)) return ''; var x = m.match(/'([a-z_]+)' column|column [a-z_]+\.([a-z_]+)|column "?([a-z_]+)"? /i); return x ? x[1] || x[2] || x[3] : ''; }
  function jTry(fn, v, n) {
    return fn(v).then(null, function (e) { var c = jColGone(e); if (c && v[c] !== undefined && (n || 0) < 4) { var v2 = Object.assign({}, v); delete v2[c]; return jTry(fn, v2, (n || 0) + 1); } throw e; });
  }
  function jInvLocalPt(it) {
    if (it.o === 'i') return ptDel({ id: jAl(jRow(it).id) }).then(function () { return true; });
    var b = it.b || {}, v = {}; JT.naplo_points.ins.forEach(function (k) { if (b[k] !== undefined) v[k] = b[k]; });
    return ptAdd(v).then(function (r) { if (r && r.id && b.id && r.id !== b.id) { J.al[b.id] = r.id; jSave(); } return true; });
  }
  function jInv(it) {
    var t = it.t, C = JT[t];
    if (t === 'naplo_points' && (it.loc || /^h/.test(String(jRow(it).id || '')))) return jInvLocalPt(it);
    if (it.o === 'i') return q(jFilt(sb.from(t).delete(), t, it.a).select()).then(function (r) { return !!(r && r.length); });
    if (it.o === 'u') {
      var v = {}; C.upd.forEach(function (k) { if (it.b[k] !== undefined && !jEq(it.b[k], it.a[k])) v[k] = jFk(k, it.b[k]); });
      if (!Object.keys(v).length) return Promise.resolve(false);
      return jTry(function (v2) { return q(jFilt(sb.from(t).update(v2), t, it.a).select()); }, v).then(function (r) { return !!(r && r.length); });
    }
    var row = {}; C.ins.forEach(function (k) { if (it.b[k] !== undefined) row[k] = jFk(k, it.b[k]); });
    return jTry(function (v2) { return q(sb.from(t).insert(v2).select()); }, row).then(function (r) {
      var nr = r && r[0]; if (nr && it.b.id && nr.id && nr.id !== it.b.id) { J.al[it.b.id] = nr.id; jSave(); }
      return true;
    }, function (e) {
      if (!jDup(e)) throw e;
      /* már van ilyen sor (pl. a jelenlét, a feljegyzés, az értékelés): az eredeti értékre állítjuk */
      var nk = C.key ? C.key : C.nat;
      if (!nk || !C.upd.length) { if (C.key) return false; throw e; }
      var v = {}; C.upd.forEach(function (k) { if (it.b[k] !== undefined) v[k] = jFk(k, it.b[k]); });
      return q(jFiltBy(sb.from(t).update(v), nk, row).select()).then(function (r) { return !!(r && r.length); });
    });
  }
  /* a kijelölt tételek (és a gyerek-soraik) indexei; null: mind, ami még nincs visszavonva */
  function jSel(op, ii) {
    if (ii == null) return op.it.map(function (x, i) { return i; }).filter(function (i) { return !op.it[i].u; });
    var it = op.it[ii], id = jRow(it).id, out = [ii];
    op.it.forEach(function (x, i) { if (x.c && id && x.pk === id) out.push(i); });
    return out.filter(function (i) { return !op.it[i].u; });
  }
  /* ütközés: azóta módosította-e valaki (más tanár, vagy én egy későbbi lépésben) */
  function jCheck(op, list) {
    var by = {}, who = {}, gone = 0, mine = 0;
    list.forEach(function (i) { var it = op.it[i]; if (it.o === 'd' || it.loc) return; (by[it.t] = by[it.t] || []).push(it); });
    return Promise.all(Object.keys(by).map(function (t) {
      var its = by[t].slice(0, 150), k = jKey(t);
      var pr = k.length === 1 ? q(sb.from(t).select('*').in(k[0], its.map(function (it) { return jFk(k[0], it.a[k[0]]); })))
        : Promise.all(its.slice(0, 40).map(function (it) { return q(jFilt(sb.from(t).select('*'), t, it.a)); })).then(function (rs) { return [].concat.apply([], rs); });
      return soft(pr).then(function (rows) {
        if (!rows) return;
        its.forEach(function (it) {
          var cur = rows.filter(function (r) { return jSameKey(t, it.a, r); })[0];
          if (!cur) { gone++; return; }
          if (jDiff(t, cur, it.a)) { var u = cur.updated_by || cur.created_by || ''; if (u && u !== me.id) who[u] = (who[u] || 0) + 1; else mine++; }
        });
      });
    })).then(function () {
      var ids = Object.keys(who).filter(function (u) { return !JN.u[u]; });
      return (ids.length ? soft(q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', ids))).then(function (ps) { (ps || []).forEach(function (p) { JN.u[p.user_id] = p.display_name; }); }) : Promise.resolve()).then(function () {
        var w = [];
        Object.keys(who).forEach(function (u) { w.push(S.t('⚠️ Azóta {n} módosította ({k} tétel). Ha visszavonod, az ő módosítása is elvész.', { n: JN.u[u] || S.t('egy másik tanár'), k: who[u] })); });
        if (mine) w.push(S.t('ℹ️ Azóta te is módosítottad ({k} tétel) – a visszavonás az akkori állapotot állítja vissza.', { k: mine }));
        if (gone) w.push(S.t('ℹ️ {k} tétel azóta már nincs meg (törölték vagy már visszavontad) – azt kihagyom.', { k: gone }));
        if (list.some(function (i) { return op.it[i].t === 'naplo_lessons' && op.it[i].o === 'i'; })) w.push(S.t('ℹ️ Az óra a jelenléttel és a feljegyzéseivel együtt törlődik (ez is visszacsinálható: ↪ Újra).'));
        if (list.some(function (i) { return op.it[i].t === 'naplo_students' && op.it[i].o === 'd'; })) w.push(S.t('ℹ️ A diák adatai (jegyek, jelenlét, feljegyzések, pontok, értékelések) visszakerülnek; a szülői / diák kapcsolatokhoz viszont új kód kell.'));
        return { w: w, other: Object.keys(who).length > 0 };
      });
    });
  }
  function jExecUndo(op, list) {
    var kind = op.kind === 'undo' ? 'redo' : 'undo', base = op.base || op.label, part = list.length < op.it.filter(function (x) { return !x.u; }).length;
    var meta = { kind: kind, rev: op.id, base: base, cid: op.cid, sub: op.sub, lid: op.lid,
      label: (kind === 'undo' ? S.t('↩ Visszavonva: {l}', { l: base }) : S.t('↪ Újra: {l}', { l: base })) + (part ? ' ' + S.t('(egy tétel)') : '') };
    var ok = {}, errs = [];
    return jWith(meta, function () {
      return list.slice().sort(function (a, b) { return b - a; }).reduce(function (p, i) {
        return p.then(function () { return jInv(op.it[i]).then(function () { ok[i] = 1; }, function (e) { errs.push(e); }); });
      }, Promise.resolve());
    }).then(function () {
      jLoad();
      var nop = J.ops.filter(function (o) { return o.g === meta.g; })[0];
      if (op.src === 's' && J.ops.indexOf(op) < 0) {
        /* a szerver naplójából jött művelet: ezentúl itt is megvan (visszavontként) */
        op.sids = [op.id]; op.id = 'j' + op.id; J.ops.push(op); J.ops.sort(function (a, b) { return b.at - a.at; });
      }
      list.forEach(function (i) { if (ok[i]) op.it[i].u = nop ? nop.id : 'x'; });
      if (jDone(op)) op.ud = Date.now();
      jSave(); jPaint();
      if (errs.length) { var e = errs[0]; e.__part = Object.keys(ok).length; throw e; }
      return { op: nop, n: Object.keys(ok).length };
    });
  }
  /* rákérdez (ütközés-figyelmeztetéssel), majd visszavon → { ok: true } | null (Mégse) */
  function jAsk(op, ii) {
    var list = jSel(op, ii);
    if (!list.length) return say(S.t('Ezt a műveletet már visszavontad.')).then(function () { return null; });
    var redo = op.kind === 'undo', lbl = ii == null ? op.label : jItemTxt(op.it[ii]) + (jRow(op.it[ii]).student_id ? ' – ' + jStuName(jRow(op.it[ii]).student_id) : '');
    return jCheck(op, list).then(function (ck) {
      var msg = (redo ? S.t('Biztosan újra végrehajtod?') : S.t('Biztosan visszavonod?')) + '\n– ' + lbl + ' (' + jWhen(op.at) + ')' +
        (jMain(op).length > 1 && ii == null ? '\n' + S.t('({n} tétel egyszerre)', { n: list.filter(function (i) { return !op.it[i].c; }).length }) : '') + (ck.w.length ? '\n\n' + ck.w.join('\n') : '');
      return ask(msg, { title: redo ? S.t('↪ Újra végrehajtás') : S.t('↩ Visszavonás'), ok: redo ? S.t('↪ Igen, újra') : S.t('↩ Igen, visszavonom'), danger: ck.other });
    }).then(function (yes) {
      if (!yes) return null;
      return jExecUndo(op, list).then(function (r) { return { ok: true, r: r }; });
    });
  }
  /* ---------- megjelenítés ---------- */
  function jOpHtml(op, o) {
    o = o || {};
    var done = jDone(op), m = jMain(op), part = jPart(op), redo = op.kind === 'undo';
    var sub = [JN.c[op.cid], JN.sb[op.sub], m.length > 1 || /^naplo_(lessons|grade_columns|subjects)$/.test((m[0] || {}).t) || !(op.st || []).length ? jStuTxt(op) : ''].filter(Boolean).join(' · ');
    var kids = op.it.filter(function (x) { return x.c; }), kc = {};
    kids.forEach(function (x) { kc[x.t] = (kc[x.t] || 0) + 1; });
    var kidTxt = Object.keys(kc).map(function (t) { return (JCNT[t] || '{n}').replace('{n}', kc[t]); }).join(', ');
    return '<li class="nl-jop' + (done ? ' done' : '') + (op.kind ? ' k-' + op.kind : '') + '" data-jo="' + esc(op.id) + '">' +
      '<span class="nl-jt">' + esc(jWhen(op.at)) + '</span>' +
      '<div class="nl-jm"><b class="nl-jl">' + esc(op.label) + '</b>' + (sub ? '<small class="muted">' + esc(sub) + '</small>' : '') +
      (op.lid && !op.kind && !o.nolid ? '<small class="muted">' + esc(S.t('▶️ óra közben / órához kötve')) + '</small>' : '') +
      (kidTxt ? '<small class="muted">' + esc(S.t('vele együtt: {x}', { x: kidTxt })) + '</small>' : '') +
      (op.src === 's' ? '<small class="muted">' + esc(S.t('🌐 másik gépen / böngészőben')) + '</small>' : '') +
      (done ? '<small class="nl-jst">' + esc(redo ? S.t('↪ újra végrehajtva {t}', { t: jWhen(op.ud || op.at) }) : S.t('↩ visszavonva {t}', { t: jWhen(op.ud || op.at) })) + '</small>' : part ? '<small class="nl-jst">' + esc(S.t('részben visszavonva')) + '</small>' : '') +
      (m.length > 1 ? '<details class="nl-jdet"><summary>' + esc(S.t('{n} tétel – kibontás, egyenként visszavonás', { n: m.length })) + '</summary><ul>' + op.it.map(function (it, i) {
        if (it.c) return '';
        var s = jRow(it).student_id;
        return '<li' + (it.u ? ' class="done"' : '') + '><span>' + esc(jItemTxt(it) + (s ? ' – ' + jStuName(s) : '')) + '</span>' + (it.u ? '<small class="nl-jst">' + esc(redo ? S.t('↪ újra') : S.t('↩ visszavonva')) + '</small>' : '<button type="button" class="btn sm" data-jop="' + esc(op.id) + '" data-ji="' + i + '" aria-label="' + esc((redo ? S.t('Újra: ') : S.t('Visszavonás: ')) + jItemTxt(it)) + '">' + (redo ? '↪' : '↩') + '</button>') + '</li>';
      }).join('') + '</ul></details>' : '') + '</div>' +
      (done ? '' : '<button type="button" class="btn nl-big nl-jbtn' + (redo ? '' : ' primary') + '" data-jop="' + esc(op.id) + '">' + (redo ? S.t('↪ Újra') : S.t('↩ Visszavonás')) + '</button>') + '</li>';
  }
  function jListHtml(ops, empty, o) {
    if (!ops.length) return '<p class="muted nl-jempty">' + esc(empty || S.t('Még nincs műveleted.')) + '</p>';
    var out = '', day = '';
    ops.forEach(function (op) {
      var d = isoDate(new Date(op.at));
      if (d !== day) { if (day) out += '</ul>'; day = d; out += '<h3 class="nl-jday">' + esc(d === today() ? S.t('Ma') : d === isoDate(new Date(Date.now() - 864e5)) ? S.t('Tegnap') : huDate(d) + ' ' + huDay(d)) + '</h3><ul class="nl-jlst">'; }
      out += jOpHtml(op, o);
    });
    return out + '</ul>';
  }
  var JSHOWN = {};
  function jFind(id) { jLoad(); return J.ops.filter(function (o) { return o.id === id || (o.sids || []).indexOf(id) >= 0; })[0] || JSHOWN[id] || null; }
  /* kattintás bármelyik listában (oldal, élő óra, kis kártya) */
  if (typeof document !== 'undefined') document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-jop]'); if (!b || b.disabled) return;
    var op = jFind(b.getAttribute('data-jop')); if (!op) return;
    var ii = b.hasAttribute('data-ji') ? +b.getAttribute('data-ji') : null, box = b.closest('[data-jbox]');
    b.disabled = true;
    jAsk(op, ii).then(function (r) {
      b.disabled = false;
      if (!r) return;
      var txt = (op.kind === 'undo' ? S.t('↪ Újra végrehajtva: {l}', { l: op.base || op.label }) : S.t('↩ Visszavonva: {l}', { l: op.label })) + '.';
      if (r.r && !r.r.n) txt = S.t('ℹ️ Nem volt mit visszavonni: „{l}” – azóta már törölték vagy visszavontad.', { l: op.label });
      if (box && box.__after) { box.__after(txt); return; }
      flash = txt; if (lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params);
    }, function (e) {
      b.disabled = false;
      var m = errText(e) + ' ' + (e && e.__part ? S.t('(A visszavonás csak részben sikerült: {n} tétel.)', { n: e.__part }) : S.t('(A visszavonás nem sikerült.)'));
      say(m);
      if (e && e.__part && lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params);
    });
  });
  /* panel egy dobozban (élő óra, kis kártya): f – szűrő, o: { srv, max, empty, after(txt), more } */
  function jPanel(box, f, o) {
    o = o || {};
    box.setAttribute('data-jbox', '1'); if (o.after) box.__after = o.after;
    function draw(ops) {
      ops.forEach(function (op) { if (op.src === 's') JSHOWN[op.id] = op; });
      var l = o.max ? ops.slice(0, o.max) : ops;
      box.innerHTML = (o.head || '') + jListHtml(l, o.empty, o) + (o.more ? o.more(ops.length) : '');
    }
    draw(me ? jLoad().ops.filter(function (op) { return jMatch(f, op); }) : []);
    if (o.srv) jOps(f, true).then(function (ops) { if (box.isConnected) draw(ops); });
  }
  /* a kis kártya a kezdőlapon / a Jegyek fülön: az utolsó 3 saját művelet + link a teljes listához */
  function histHtml(cid) {
    if (!me) return '';
    jLoad();
    var l = J.ops.filter(function (op) { return !cid || op.cid === cid; }), open = l.filter(function (op) { return !jDone(op); }).length;
    var href = '#/naplo/muveletek' + (cid ? '?o=' + cid : '');
    return '<section class="card pad nl-jcard" data-jbox="1"><div class="nl-jch"><h2>' + S.t('🕘 Műveleteim') + '</h2><a class="btn nl-big" href="' + href + '">' + S.t('Mind – bármikor visszavonható ›') + '</a></div>' +
      (l.length ? jListHtml(l.slice(0, 3)) : '<p class="muted">' + S.t('Itt jelennek meg a műveleteid (jegy, pont, jelenlét, feljegyzés, óra …). Bármelyik bármikor visszavonható – nem csak 30 másodpercig.') + '</p>') +
      (open > 3 ? '<p class="muted nl-hint">' + S.t('További {n} visszavonható művelet a teljes listában.', { n: open - 3 }) + '</p>' : '') + '</section>';
  }
  function jPaint() {
    if (typeof document === 'undefined') return;
    [].forEach.call(document.querySelectorAll('.nl-histslot'), function (x) { var d = x.querySelector('details[open]'); x.innerHTML = histHtml(x.getAttribute('data-cid') || ''); if (d) { var d2 = x.querySelector('details'); if (d2) d2.open = true; } });
    [].forEach.call(document.querySelectorAll('[data-jlive]'), function (x) { if (x.__jp) x.__jp(); });
  }
  function histSlot(cid) { return '<div class="nl-histslot" data-cid="' + esc(cid || '') + '">' + histHtml(cid || '') + '</div>'; }
  /* ---------- a teljes oldal: #/naplo/muveletek[?o=osztály&nap=ma&ora=óra|elo=1] ---------- */
  function pageOps(main, params) {
    var t0 = tok, cid = UUID.test(params.o || '') ? params.o : '', lid = UUID.test(params.ora || '') ? params.ora : '';
    var f = { cid: cid, lid: lid, day: params.nap === 'ma', live: params.elo === '1' };
    homeNav('muv', { cls: true, tpl: true });
    jLoad();
    function href(x) { var p = Object.assign({ o: cid, nap: f.day ? 'ma' : '', elo: f.live ? '1' : '', ora: lid }, x), s = Object.keys(p).filter(function (k) { return p[k]; }).map(function (k) { return k + '=' + p[k]; }).join('&'); return '#/naplo/muveletek' + (s ? '?' + s : ''); }
    var cls = {}; J.ops.forEach(function (op) { if (op.cid) cls[op.cid] = JN.c[op.cid] || '?'; });
    if (cid && !cls[cid]) cls[cid] = JN.c[cid] || '?';
    main.innerHTML = crumbs([[S.t('🕘 Műveleteim')]]) + '<h1>' + S.t('🕘 Műveleteim – visszavonás bármikor') + '</h1>' +
      (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
      '<p class="muted nl-jintro">' + S.t('Itt minden saját műveleted megvan időrendben (a legújabb felül): jegy, pont, jelenlét, késés, feljegyzés, szöveges értékelés, óra, diák, tantárgy. Bármelyiket bármikor visszavonhatod – a visszavonás előtt mindig megkérdezzük, és a visszavonás is visszacsinálható („↪ Újra”).') + '</p>' +
      '<div class="nl-jfil" role="group" aria-label="' + esc(S.t('Szűrés')) + '">' +
      '<a class="chip' + (!f.day && !f.live && !lid ? ' on' : '') + '" href="' + href({ nap: '', elo: '', ora: '' }) + '">' + S.t('Mind') + '</a>' +
      '<a class="chip' + (f.day ? ' on' : '') + '" href="' + href({ nap: f.day ? '' : 'ma' }) + '">' + S.t('📅 Ma') + '</a>' +
      '<a class="chip' + (f.live ? ' on' : '') + '" href="' + href({ elo: f.live ? '' : '1', ora: '' }) + '">' + S.t('▶️ Óra közben') + '</a>' +
      (lid ? '<a class="chip on" href="' + href({ ora: '' }) + '">' + S.t('Egy óra ✕') + '</a>' : '') +
      '<label class="nl-f nl-sm"><span>' + S.t('Osztály') + '</span><select id="nl-jcls"><option value="">' + S.t('Minden osztály') + '</option>' + Object.keys(cls).sort(function (a, b) { return huSort(cls[a], cls[b]); }).map(function (k) { return '<option value="' + k + '"' + (k === cid ? ' selected' : '') + '>' + esc(cls[k]) + '</option>'; }).join('') + '</select></label>' +
      (cid ? '<a class="btn" href="#/naplo/o/' + cid + '">' + S.t('📒 Az osztályhoz') + '</a>' : '') + '</div>' +
      '<section class="card pad nl-jpage" id="nl-jlist">' + loading() + '</section>' +
      '<p class="muted nl-hint">' + S.t('A lista ezen a gépen tartósan megmarad (az utolsó {n} művelet); ha a szerveren be van kapcsolva a módosítási napló, a más gépen végzett műveleteid is itt vannak. Csak a saját műveleteidet vonhatod vissza.', { n: JMAX }) + '</p>';
    flash = '';
    main.querySelector('#nl-jcls').addEventListener('change', function () { cid = this.value; location.hash = href({ o: this.value }); });
    /* a saját pontok feliratához a sablonom kell (más gépen / közvetlen megnyitáskor még nincs betöltve) */
    (TPLME ? Promise.resolve() : soft(tplMine())).then(function () {
      if (t0 !== tok) return;
      jPanel(main.querySelector('#nl-jlist'), f, { srv: true, empty: S.t('Ezzel a szűréssel nincs műveleted.') });
    });
  }

  /* ================= 21. kör: ↩ visszavonás, 💾 biztonsági mentés, ⚠️ helyben tárolt tételek, 🎤 jegyfelmondás, 📝 többes beírás =================
   * „Az adatok sose vesszenek el”: (1) törlés után 10 mp-es ↩ Visszavonás sáv (oldalváltás után is látszik); (2) 💾 teljes
   * biztonsági mentés Excelbe (munkalaponként) és visszaállításhoz JSON-ba, a méret előre kiírva; emlékeztető ablak, ha sok
   * új adat gyűlt össze a legutóbbi mentés óta (naponta legfeljebb egyszer, élő óra közben soha); 📥 visszaállítás: CSAK a
   * hiányzó sorok, előnézettel; (3) a csak ezen a gépen tárolt tételek (sablon, saját pont, élő óra ideje, piszkozat) jól
   * látható sávban, egy gombbal feltölthetők. */
  /* ↩ visszavonás: 30 mp-es KÉNYELMI sáv látható visszaszámlálással (egérrel fölé állva / billentyűzettel benne állva megáll).
   * A lejárta után sem vész el semmi: a művelet a „🕘 Műveleteim” listában marad, és onnan BÁRMIKOR visszavonható (23. kör).
   * A sáv gombja is rákérdez. Visszavonás után az aktuális oldal töltődik újra (a régi oldal frissítője csak a tartalékúton fut). */
  var UNDO_S = 30, undoTm = 0;
  function agoTxt(t) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? S.t('az imént') : m < 60 ? S.t('{n} perce', { n: m }) : S.t('{n} órája', { n: Math.floor(m / 60) }); }
  function undoBar(label, fn, onDone, opt) {
    var old = document.getElementById('nl-undo'); if (old && old.parentNode) old.parentNode.removeChild(old);
    clearInterval(undoTm);
    var op = jClaim(label), myTok = tok, at = Date.now(), done = false;
    var el = document.createElement('div'), left = UNDO_S, paused = 0;
    el.id = 'nl-undo'; el.className = 'nl-undo'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); el.__op = op;
    el.innerHTML = '<span class="nl-undot"></span><button type="button" class="btn primary nl-undob">' + S.t('↩ Visszavonás') + ' (<span class="nl-undon">' + UNDO_S + '</span> ' + S.t('mp') + ')</button><button type="button" class="nl-undox" aria-label="' + esc(S.t('Bezárás')) + '">✕</button>' +
      '<span class="nl-undop" aria-hidden="true"><i style="width:100%"></i></span><small class="nl-undoh">' + (op ? S.t('Később is bármikor visszavonhatod:') + ' <a href="#/naplo/muveletek' + (op.cid ? '?o=' + op.cid : '') + '">' + S.t('🕘 Műveleteim') + '</a>' : S.t('⏸ Amíg az egér rajta van, a visszaszámlálás áll.')) + '</small>';
    el.querySelector('.nl-undot').textContent = label;
    document.body.appendChild(el);
    function close() { clearInterval(undoTm); if (el.parentNode) el.parentNode.removeChild(el); }
    el.__close = close;
    function tick() { if (paused) return; left--; var n = el.querySelector('.nl-undon'); if (n) n.textContent = left; var i = el.querySelector('.nl-undop i'); if (i) i.style.width = Math.max(0, left / UNDO_S * 100) + '%'; if (left <= 0) close(); }
    undoTm = setInterval(tick, 1000);
    /* ⏸ egér fölötte / fókusz benne: megáll */
    function pz(on) { paused = Math.max(0, paused + (on ? 1 : -1)); el.classList.toggle('nl-undopz', paused > 0); }
    el.addEventListener('mouseenter', function () { pz(true); }); el.addEventListener('mouseleave', function () { pz(false); });
    el.addEventListener('focusin', function () { pz(true); }); el.addEventListener('focusout', function () { pz(false); });
    el.querySelector('.nl-undox').addEventListener('click', close);
    el.querySelector('.nl-undob').addEventListener('click', function () {
      var b = this; if (done) return;
      pz(true); b.disabled = true;
      /* rákérdezés: a naplóból (ütközés-figyelmeztetéssel), vagy – ha a művelet nem került a naplóba – egyszerűen */
      var go = op ? jAsk(op, null) : ask(S.t('Biztosan visszavonod?\n– {l} ({t})', { l: label, t: agoTxt(at) }), { title: S.t('↩ Visszavonás'), ok: S.t('↩ Igen, visszavonom') }).then(function (ok) { return ok ? Promise.resolve().then(fn).then(function (r) { return { ok: true, r: r, old: true }; }) : null; });
      go.then(function (r) {
        pz(false);
        if (!r) { b.disabled = false; return; }
        done = true; clearInterval(undoTm);
        el.querySelector('.nl-undot').textContent = S.t('↩ Visszaállítva: {l}', { l: label.replace(/^\S+\s/, '') }); b.hidden = true;
        setTimeout(close, 2500);
        if (r.old && myTok === tok) { if (onDone) onDone(r.r); }
        else if (lastRoute) route(lastRoute.main, lastRoute.seg, lastRoute.params);
      }, function (e) { pz(false); b.disabled = false; b.textContent = S.t('↻ Újra'); el.querySelector('.nl-undot').textContent = errText(e) + ' ' + S.t('(A visszavonás nem sikerült.)'); });
    });
    return el;
  }
  var GREST = ['class_id', 'subject_id', 'student_id', 'column_id', 'date', 'kind', 'category', 'value', 'text_grade', 'weight', 'topic'];
  function gRow(g, cid) { var o = {}; GREST.forEach(function (k) { if (g[k] !== undefined) o[k] = g[k]; }); if (!o.class_id) o.class_id = cid; return o; }

  /* ---------- 💾 tömörített .xlsx (több munkalap; CompressionStream-mel deflate, ennek híján tömörítetlen) ---------- */
  function deflRaw(u8) {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') return Promise.resolve(null);
    try { var cs = new CompressionStream('deflate-raw'); return new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer().then(function (b) { return new Uint8Array(b); }, function () { return null; }); }
    catch (e) { return Promise.resolve(null); }
  }
  function zipAsync(files, type) {
    var enc = new TextEncoder(), items = files.map(function (f) { return { nm: enc.encode(f[0]), d: enc.encode(f[1]) }; });
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    return Promise.all(items.map(function (it) { return deflRaw(it.d); })).then(function (zs) {
      var parts = [], cent = [], off = 0;
      items.forEach(function (it, i) {
        var z = zs[i], m = z && z.length < it.d.length ? 8 : 0, body = m ? z : it.d, crc = crc32(it.d);
        var head = [].concat([0x50, 0x4b, 3, 4], u16(20), u16(0x0800), u16(m), u16(0), u16(0x21), u32(crc), u32(body.length), u32(it.d.length), u16(it.nm.length), u16(0));
        parts.push(new Uint8Array(head), it.nm, body);
        cent.push(new Uint8Array([].concat([0x50, 0x4b, 1, 2], u16(20), u16(20), u16(0x0800), u16(m), u16(0), u16(0x21), u32(crc), u32(body.length), u32(it.d.length), u16(it.nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), it.nm);
        off += head.length + it.nm.length + body.length;
      });
      var csz = cent.reduce(function (a, x) { return a + x.length; }, 0);
      return new Blob(parts.concat(cent, [new Uint8Array([].concat([0x50, 0x4b, 5, 6], u16(0), u16(0), u16(items.length), u16(items.length), u32(csz), u32(off), u16(0)))]), { type: type });
    });
  }
  /* sheets: [{ name, rows (az 1. sor a fejléc), widths }] */
  function xlsxBook(sheets) {
    function x(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, ''); }
    function col(i) { var s = ''; i++; while (i) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
    var NS = 'http://schemas.openxmlformats.org/', R = NS + 'officeDocument/2006/relationships', SM = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', used = {};
    var names = sheets.map(function (sh, i) { var n = String(sh.name).replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31) || 'Lap' + (i + 1); while (used[n.toLowerCase()]) n = n.slice(0, 28) + ' ' + (i + 1); used[n.toLowerCase()] = 1; return n; });
    var files = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="' + SM + 'sheet.main+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="' + SM + 'worksheet+xml"/>'; }).join('') + '<Override PartName="/xl/styles.xml" ContentType="' + SM + 'styles+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + R + '"><sheets>' + names.map(function (n, i) { return '<sheet name="' + x(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="' + NS + 'package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="' + NS + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ];
    sheets.forEach(function (sh, si) {
      var sd = sh.rows.map(function (r, ri) {
        return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) {
          if (v == null || v === '') return '';
          var ref = col(ci) + (ri + 1), st = ri === 0 ? ' s="1"' : '';
          return typeof v === 'number' && isFinite(v) ? '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>' : '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + x(String(v).slice(0, 32000)) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      var w = sh.widths || sh.rows[0].map(function () { return 16; });
      files.push(['xl/worksheets/sheet' + (si + 1) + '.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
        w.map(function (v, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + v + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + sd + '</sheetData></worksheet>']);
    });
    return zipAsync(files, SM + 'sheet');
  }
  function fmtSize(b) { return b < 1048576 ? S.t('{n} KB', { n: Math.max(1, Math.round(b / 1024)) }) : S.t('{n} MB', { n: (b / 1048576).toFixed(1).replace('.', ',') }); }
  function appVer() { var v = typeof document !== 'undefined' && document.querySelector('.brand-ver'); return v ? v.textContent.trim() : ''; }

  /* ---------- 💾 az adatok összegyűjtése (csak amit a tanár lát – az RLS úgyis szűr) ---------- */
  var BK_TABLES = ['naplo_classes', 'naplo_teachers', 'naplo_students', 'naplo_subjects', 'naplo_lessons', 'naplo_attendance', 'naplo_grade_columns', 'naplo_grades', 'naplo_notes', 'naplo_points',
    'naplo_evaluations', 'naplo_threads', 'naplo_messages', 'naplo_excuses', 'naplo_events', 'naplo_templates', 'naplo_template_assign', 'naplo_rubrics'];
  function bkCollect(say) {
    function step(t) { if (say) say(t); }
    return q(sb.from('naplo_teachers').select('class_id,role').eq('user_id', me.id)).then(function (mt) {
      var role = {}; (mt || []).forEach(function (t) { role[t.class_id] = t.role; });
      var cids = Object.keys(role), T = { naplo_classes: [] };
      if (!cids.length) return { role: role, cids: cids, T: T };
      function all(t, sel, ord, f) { return fetchAll(function () { var b = sb.from(t).select(sel || '*').in('class_id', cids); return f ? f(b) : b; }, ord); }
      function opt(p) { return p.then(function (x) { return x || []; }, function () { return null; }); }
      step(S.t('Osztályok, diákok…'));
      return Promise.all([q(sb.from('naplo_classes').select('*').in('id', cids)), all('naplo_teachers', 'class_id,user_id,role,joined_at', ['class_id', 'user_id']), all('naplo_students'), all('naplo_subjects')]).then(function (a) {
        T.naplo_classes = a[0] || []; T.naplo_teachers = a[1] || []; T.naplo_students = a[2] || []; T.naplo_subjects = a[3] || [];
        step(S.t('Órák, jelenlét, jegyek…'));
        return Promise.all([all('naplo_lessons'), all('naplo_attendance', '*', ['lesson_id', 'student_id']), all('naplo_grade_columns'), all('naplo_grades'), all('naplo_notes'),
          opt(all('naplo_points')), opt(all('naplo_evaluations'))]);
      }).then(function (a) {
        T.naplo_lessons = a[0] || []; T.naplo_attendance = a[1] || []; T.naplo_grade_columns = a[2] || []; T.naplo_grades = a[3] || []; T.naplo_notes = a[4] || [];
        T.naplo_points = a[5] === null ? ptLocal().filter(function (r) { return cids.indexOf(r.class_id) >= 0; }) : a[5]; T.naplo_evaluations = a[6] || [];
        step(S.t('Üzenetek, igazolások, naptár…'));
        return Promise.all([opt(all('naplo_threads', 'id,class_id,kind,student_id,teacher_id,peer_id,subject,created_by,created_at')), opt(all('naplo_messages', 'id,thread_id,class_id,author_id,body,created_at,retracted')),
          opt(all('naplo_excuses')), opt(all('naplo_events')),
          opt(q(sb.from('naplo_templates').select('id,name,data,is_default,updated_at').eq('owner_id', me.id))), opt(q(sb.from('naplo_template_assign').select('class_id,template_id').eq('teacher_id', me.id))),
          opt(q(sb.from('naplo_rubrics').select('*').eq('owner_id', me.id)))]);
      }).then(function (a) {
        T.naplo_threads = a[0] || []; T.naplo_messages = a[1] || []; T.naplo_excuses = a[2] || []; T.naplo_events = a[3] || [];
        T.naplo_templates = a[4] || tplLocal().map(function (x) { return { id: x.id, name: x.name, data: x.data, is_default: !!x.is_default, local: true }; });
        T.naplo_template_assign = a[5] || Object.keys(tplLocalAsg()).map(function (k) { return { class_id: k, template_id: tplLocalAsg()[k] }; });
        T.naplo_rubrics = a[6] || [];
        var uids = {}; T.naplo_teachers.forEach(function (t) { uids[t.user_id] = 1; }); uids[me.id] = 1;
        step(S.t('Nevek, sablonok…'));
        return Promise.all([soft(q(sb.from('naplo_profiles').select('user_id,display_name').in('user_id', Object.keys(uids))))].concat(cids.map(function (cid) {
          return tplPrime(cid, T.naplo_subjects.filter(function (s) { return s.class_id === cid; }), T.naplo_teachers.filter(function (t) { return t.class_id === cid; }).map(function (t) { return t.user_id; })).catch(function () { return null; });
        }))).then(function (b) { T.naplo_profiles = b[0] || []; return { role: role, cids: cids, T: T }; });
      });
    });
  }
  function bkCount(T) { var n = 0; BK_TABLES.forEach(function (k) { n += (T[k] || []).length; }); return n; }
  /* a munkalapok (magyar fejléc, olvasható nevek) */
  function bkSheets(D) {
    var T = D.T, C = {}, ST = {}, SU = {}, PN = {}, L = {}, TH = {};
    T.naplo_classes.forEach(function (c) { C[c.id] = c; }); T.naplo_students.forEach(function (s) { ST[s.id] = s; }); T.naplo_subjects.forEach(function (s) { SU[s.id] = s; });
    (T.naplo_profiles || []).forEach(function (p) { PN[p.user_id] = p.display_name; }); T.naplo_lessons.forEach(function (l) { L[l.id] = l; }); T.naplo_threads.forEach(function (t) { TH[t.id] = t; });
    function cn(id) { return (C[id] || {}).name || ''; } function sn(id) { return (ST[id] || {}).full_name || ''; } function sub(id) { return id ? (SU[id] || {}).name || '' : ''; } function pn(id) { return id ? PN[id] || S.t('(volt tanár)') : ''; }
    function d10(v) { return v ? String(v).slice(0, 10) : ''; } function ts(v) { return v ? huTime(v) : ''; }
    function srt(l, f) { return l.slice().sort(function (a, b) { var x = f(a), y = f(b); return x < y ? -1 : x > y ? 1 : 0; }); }
    var KR = { felev: S.t('félév'), evvege: S.t('év vége'), egyeb: S.t('egyéb') }, EXR = { betegseg: S.t('betegség'), csaladi: S.t('családi ok'), orvosi: S.t('orvosi'), egyeb: S.t('egyéb') };
    var GK = { evkozi: S.t('évközi'), felevi: S.t('félévi'), evvegi: S.t('év végi') };
    var sh = [];
    sh.push({ name: S.t('Osztályok'), widths: [12, 12, 28, 10, 14, 38], rows: [[S.t('Osztály'), S.t('Tanév'), S.t('Iskola'), S.t('Archivált'), S.t('Szerepem'), S.t('Azonosító')]].concat(srt(T.naplo_classes, function (c) { return c.name; }).map(function (c) {
      return [c.name, c.school_year || '', c.school || '', c.archived ? S.t('igen') : '', D.role[c.id] === 'of' ? S.t('osztályfőnök') : S.t('szaktanár'), c.id]; })) });
    sh.push({ name: S.t('Diákok'), widths: [10, 28, 8, 12, 38], rows: [[S.t('Osztály'), S.t('Név'), S.t('Aktív'), S.t('Felvéve'), S.t('Azonosító')]].concat(srt(T.naplo_students, function (s) { return cn(s.class_id) + '|' + s.full_name; }).map(function (s) {
      return [cn(s.class_id), s.full_name, s.active === false ? S.t('nem') : S.t('igen'), d10(s.created_at), s.id]; })) });
    sh.push({ name: S.t('Tantárgyak'), widths: [10, 24, 24, 10, 38], rows: [[S.t('Osztály'), S.t('Tantárgy'), S.t('Tanár'), S.t('Skála'), S.t('Azonosító')]].concat(srt(T.naplo_subjects, function (s) { return cn(s.class_id) + '|' + s.name; }).map(function (s) {
      return [cn(s.class_id), s.name, pn(s.teacher_id), s.text_scale === 'mf5' ? 'kiv/jó/mgf/gyt/nfm' : 'K/J/M/F', s.id]; })) });
    sh.push({ name: S.t('Órák'), widths: [11, 10, 20, 6, 30, 18, 18, 20], rows: [[S.t('Dátum'), S.t('Osztály'), S.t('Tantárgy'), S.t('Óra'), S.t('Téma'), S.t('Kezdés'), S.t('Befejezés'), S.t('Rögzítette')]].concat(srt(T.naplo_lessons, function (l) { return l.date + '|' + l.period; }).map(function (l) {
      return [l.date, cn(l.class_id), sub(l.subject_id), l.period, l.topic || '', ts(l.started_at), ts(l.ended_at), pn(l.created_by)]; })) });
    sh.push({ name: S.t('Jelenlét'), widths: [11, 10, 20, 6, 26, 10, 10, 12], rows: [[S.t('Dátum'), S.t('Osztály'), S.t('Tantárgy'), S.t('Óra'), S.t('Diák'), S.t('Állapot'), S.t('Késés (perc)'), S.t('Igazolás')]].concat(srt(T.naplo_attendance, function (a) { var l = L[a.lesson_id] || {}; return (a.date || l.date || '') + '|' + (l.period || 0) + '|' + sn(a.student_id); }).map(function (a) {
      var l = L[a.lesson_id] || {}; return [a.date || l.date || '', cn(a.class_id), sub(a.subject_id || l.subject_id), l.period || '', sn(a.student_id), ST[a.student_id] ? (TSTAT[a.status] || a.status) : a.status, a.late_minutes || '', a.justification ? JU[a.justification] || a.justification : '']; })) });
    sh.push({ name: S.t('Jegyek'), widths: [11, 10, 20, 26, 10, 20, 22, 10, 8, 30, 22, 18], rows: [[S.t('Dátum'), S.t('Osztály'), S.t('Tantárgy'), S.t('Diák'), S.t('Fajta'), S.t('Típus'), S.t('Érték / minősítés'), S.t('Az átlagban'), S.t('Súly (%)'), S.t('Megjegyzés / téma'), S.t('Tanár'), S.t('Rögzítve')]].concat(srt(T.naplo_grades, function (g) { return g.date + '|' + cn(g.class_id) + '|' + sub(g.subject_id) + '|' + sn(g.student_id); }).map(function (g) {
      var ev = g.kind === 'evkozi', nv = gNum(g); return [g.date, cn(g.class_id), sub(g.subject_id), sn(g.student_id), GK[g.kind] || g.kind, ev ? catName(g.category, tplOf(g)) : '', g.value ? g.value : tgFull(g.text_grade), nv != null ? nv : '', ev && !isPont(g.text_grade) ? +g.weight || 100 : '', g.topic || '', pn(g.created_by), ts(g.created_at)]; })) });
    sh.push({ name: S.t('Feljegyzések'), widths: [11, 10, 20, 26, 22, 40, 22], rows: [[S.t('Dátum'), S.t('Osztály'), S.t('Tantárgy'), S.t('Diák'), S.t('Fajta'), S.t('Szöveg'), S.t('Tanár')]].concat(srt(T.naplo_notes, function (n) { return (n.date || '') + '|' + sn(n.student_id); }).map(function (n) {
      var x = noteOf(n.kind, tplOf(n)); return [n.date || (L[n.lesson_id] || {}).date || '', cn(n.class_id), sub(n.subject_id), sn(n.student_id), x.i + ' ' + x.l, n.body || '', pn(n.created_by)]; })) });
    sh.push({ name: S.t('Saját pontok'), widths: [11, 10, 20, 26, 22, 10, 22], rows: [[S.t('Dátum'), S.t('Osztály'), S.t('Tantárgy'), S.t('Diák'), S.t('Pont'), S.t('Csak a tanár látja'), S.t('Tanár')]].concat(srt(T.naplo_points || [], function (r) { return r.date + '|' + sn(r.student_id); }).map(function (r) {
      var p = ptDefOf(r); return [r.date, cn(r.class_id), sub(r.subject_id), sn(r.student_id), p.i + ' ' + p.l, r.private ? S.t('igen') : '', pn(r.created_by)]; })) });
    sh.push({ name: S.t('Szöveges értékelések'), widths: [11, 10, 10, 20, 26, 18, 60, 9, 22, 18], rows: [[S.t('Tanév'), S.t('Időszak'), S.t('Osztály'), S.t('Tantárgy'), S.t('Diák'), S.t('Szint'), S.t('Értékelés'), S.t('Látható'), S.t('Tanár'), S.t('Módosítva')]].concat(srt(T.naplo_evaluations, function (e) { return e.school_year + '|' + e.period + '|' + sn(e.student_id); }).map(function (e) {
      return [e.school_year, KR[e.period] || e.period, cn(e.class_id), e.subject_id ? sub(e.subject_id) : S.t('Általános'), sn(e.student_id), e.level || '', e.body || '', e.visible ? S.t('igen') : S.t('nem'), pn(e.created_by || e.updated_by), ts(e.updated_at || e.created_at)]; })) });
    sh.push({ name: S.t('Üzenetek'), widths: [18, 10, 30, 12, 22, 70], rows: [[S.t('Időpont'), S.t('Osztály'), S.t('Tárgy'), S.t('Fajta'), S.t('Írta'), S.t('Szöveg')]].concat(srt(T.naplo_messages, function (m) { return m.created_at; }).map(function (m) {
      var t = TH[m.thread_id] || {}; return [ts(m.created_at), cn(m.class_id), t.subject || '', t.kind === 'diak' ? S.t('diák / szülő') + (t.student_id ? ': ' + sn(t.student_id) : '') : t.kind === 'osztaly' ? S.t('körüzenet') : t.kind === 'tanari' ? S.t('tanári') : '', PN[m.author_id] || S.t('(szülő / diák)'), m.retracted ? S.t('(visszavonva)') : m.body || '']; })) });
    sh.push({ name: S.t('Igazolások'), widths: [10, 26, 11, 11, 12, 40, 14, 6, 30], rows: [[S.t('Osztály'), S.t('Diák'), S.t('Ettől'), S.t('Eddig'), S.t('Ok'), S.t('Megjegyzés'), S.t('Állapot'), S.t('Napok'), S.t('Döntés')]].concat(srt(T.naplo_excuses, function (e) { return e.date_from; }).map(function (e) {
      return [cn(e.class_id), sn(e.student_id), e.date_from, e.date_to, EXR[e.reason] || e.reason, e.note || '', EXS[e.status] || e.status, e.days || 0, e.decision_note || '']; })) });
    sh.push({ name: S.t('Naptár'), widths: [11, 11, 7, 7, 10, 20, 14, 30, 40, 12], rows: [[S.t('Dátum'), S.t('Utolsó nap'), S.t('Kezdés'), S.t('Vége'), S.t('Osztály'), S.t('Tantárgy'), S.t('Fajta'), S.t('Cím'), S.t('Leírás'), S.t('Láthatóság')]].concat(srt(T.naplo_events, function (e) { return e.date; }).map(function (e) {
      return [e.date, e.date_to || '', e.start_time ? String(e.start_time).slice(0, 5) : '', e.end_time ? String(e.end_time).slice(0, 5) : '', cn(e.class_id), sub(e.subject_id), evLabel(e.kind), e.title, e.description || '', visLabel(e.visibility)]; })) });
    var asg = {}; (T.naplo_template_assign || []).forEach(function (a) { (asg[a.template_id] = asg[a.template_id] || []).push(cn(a.class_id)); });
    sh.push({ name: S.t('Sablonok'), widths: [26, 12, 24, 90], rows: [[S.t('Név'), S.t('Alapértelmezett'), S.t('Hozzárendelve'), S.t('Sablon (JSON)')]].concat((T.naplo_templates || []).map(function (t) {
      return [t.name, t.is_default ? S.t('igen') : '', (asg[t.id] || []).filter(Boolean).join(', '), JSON.stringify(t.data || {})]; })) });
    var info = [[S.t('Adat'), S.t('Érték')], [S.t('Mentés ideje'), huTime(new Date().toISOString())], [S.t('Program'), S.t('MiTudi – Tanári napló') + (appVer() ? ' ' + appVer() : '')], [S.t('Tanár'), (prof && prof.display_name) || ''], [S.t('E-mail'), me.email || ''],
      [S.t('Osztályok'), T.naplo_classes.map(function (c) { return c.name; }).join(', ')], ['', ''], [S.t('Munkalap'), S.t('Sorok száma')]];
    sh.forEach(function (s) { info.push([s.name, s.rows.length - 1]); });
    info.push(['', ''], [S.t('Megjegyzés'), S.t('A teljes visszaállításhoz a „🧾 .json” mentést őrizd meg – abból a napló „📥 Visszaállítás mentésből” funkciója a hiányzó sorokat vissza tudja tölteni.')]);
    sh.unshift({ name: S.t('Információ'), widths: [24, 70], rows: info });
    return sh;
  }
  var TSTAT = { jelen: S.t('jelen'), hianyzik: S.t('hiányzik'), keses: S.t('késik') };
  function bkJson(D) {
    return { format: 'mitudi-naplo-mentes', v: 1, at: new Date().toISOString(), app: appVer(), teacher: { id: me.id, name: (prof && prof.display_name) || '', email: me.email || '' }, tables: D.T };
  }
  function bkBuild(D) {
    return xlsxBook(bkSheets(D)).then(function (xl) {
      var js = new Blob([JSON.stringify(bkJson(D))], { type: 'application/json' });
      return { xlsx: xl, json: js, rows: bkCount(D.T), D: D };
    });
  }
  function bkKey() { return 'naplo.mentes.' + (me ? me.id : ''); }
  function bkLast() { var x = S.store.get(bkKey(), null); return x && x.at ? x : null; }
  function bkStamp(B, kind) { S.store.set(bkKey(), { at: new Date().toISOString(), size: B[kind].size, rows: B.rows, kind: kind }); }
  function bkFile(kind) { return 'naplo-mentes-' + fileSafe((prof && prof.display_name) || 'tanar') + '-' + today() + (kind === 'json' ? '.json' : '.xlsx'); }
  function bkLastTxt() {
    var l = bkLast();
    return l ? S.t('Utolsó mentés ezen a gépen: {t} ({s}, {n} sor)', { t: huTime(l.at), s: fmtSize(l.size || 0), n: l.rows || 0 }) : S.t('Ezen a gépen még nem készült biztonsági mentés.');
  }
  /* 💾 az ablak: összegyűjtés → méret → letöltés (opt.remind: emlékeztető szöveg; opt.restore: visszaállítás) */
  function bkDialog(opt) {
    opt = opt || {};
    var old = document.getElementById('nl-bkd'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var ov = document.createElement('div'), B = null, back = document.activeElement;
    ov.id = 'nl-bkd'; ov.className = 'nl-modal';
    ov.innerHTML = '<div class="nl-modalc card pad" role="dialog" aria-modal="true" aria-labelledby="nl-bkdh"><h2 id="nl-bkdh">' + S.t('💾 Biztonsági mentés') + '</h2>' +
      (opt.remind ? '<p class="nl-bkrem">' + esc(opt.remind) + '</p>' : '<p>' + S.t('Az összes osztályod minden adata (diákok, órák, jelenlét, jegyek, feljegyzések, pontok, értékelések, üzenetek, igazolások, naptár, sablonok) egyetlen Excel-fájlban, munkalaponként. Tedd el a gépedre, pendrive-ra vagy e-mailben magadnak.') + '</p>') +
      '<p class="nl-bksz" aria-live="polite"><span class="spin"></span> ' + S.t('Az adatok összegyűjtése…') + '</p>' +
      '<div class="nl-bkbtn"><button type="button" class="btn primary nl-big" data-bk="xlsx" disabled>' + S.t('💾 Mentés most (Excel)') + '</button>' +
      (opt.remind ? '<button type="button" class="btn" data-bk="tomorrow">' + S.t('Emlékeztess holnap') + '</button><button type="button" class="btn" data-bk="30">' + S.t('Ne kérdezd 30 napig') + '</button>' :
        '<button type="button" class="btn" data-bk="json" disabled>' + S.t('🧾 Teljes mentés visszaállításhoz (.json)') + '</button><button type="button" class="btn" data-bk="close">' + S.t('Bezárás') + '</button>') + '</div>' +
      '<p class="muted nl-hint nl-bklast">' + esc(bkLastTxt()) + '</p><p class="nl-msg" id="nl-bkm" role="alert"></p></div>';
    document.body.appendChild(ov);
    function close() { document.removeEventListener('keydown', key, true); if (ov.parentNode) ov.parentNode.removeChild(ov); if (back && back.focus) try { back.focus(); } catch (e) { /* */ } }
    function key(ev) { if (ev.key === 'Escape') { ev.preventDefault(); close(); } }
    document.addEventListener('keydown', key, true);
    ov.addEventListener('click', function (ev) {
      if (ev.target === ov) { close(); return; }
      var b = ev.target.closest && ev.target.closest('[data-bk]'); if (!b) return;
      var a = b.getAttribute('data-bk');
      if (a === 'close' || a === 'tomorrow') { close(); return; }
      if (a === '30') { S.store.set('naplo.mentes.halaszt', Date.now() + 30 * 864e5); close(); return; }
      if (!B) return;
      blobDownload(bkFile(a), B[a]); bkStamp(B, a);
      var m = ov.querySelector('#nl-bkm'); m.className = 'nl-msg ok';
      m.textContent = S.t('✔ Letöltve: {f} ({s}). Keresd a Letöltések mappában.', { f: bkFile(a), s: fmtSize(B[a].size) });
      ov.querySelector('.nl-bklast').textContent = bkLastTxt();
      if (opt.onSaved) opt.onSaved();
    });
    var f = ov.querySelector('[data-bk]'); if (f) f.focus();
    var sz = ov.querySelector('.nl-bksz');
    if (opt.noCollect) return ov;
    bkCollect(function (t) { if (!B) sz.innerHTML = '<span class="spin"></span> ' + esc(S.t('Az adatok összegyűjtése…') + ' ' + t); }).then(bkBuild).then(function (b) {
      B = b;
      sz.innerHTML = S.t('📄 Excel-fájl, kb. {s} · {n} sor ({c} osztály)', { s: '<b>' + esc(fmtSize(b.xlsx.size)) + '</b>', n: b.rows, c: b.D.T.naplo_classes.length }) + ' · ' + S.t('visszaállításhoz (.json): kb. {s}', { s: esc(fmtSize(b.json.size)) });
      [].forEach.call(ov.querySelectorAll('[data-bk="xlsx"], [data-bk="json"]'), function (x) { x.disabled = false; });
      var p = ov.querySelector('[data-bk="xlsx"]'); if (p) p.focus();
    }, function (e) { sz.textContent = errText(e) + ' ' + S.t('(Próbáld újra kicsit később.)'); });
    return ov;
  }
  /* ---------- emlékeztető: sok új / módosított adat a legutóbbi mentés óta ---------- */
  var BK_MIN = 50;
  function bkChanges(cids, since) {
    function cnt(t, col) { return fetchAll(function () { return sb.from(t).select('id').in('class_id', cids).gte(col, since); }).then(function (r) { return (r || []).length; }, function () { return 0; }); }
    return Promise.all([cnt('naplo_grades', 'updated_at'), cnt('naplo_notes', 'updated_at'), cnt('naplo_points', 'created_at'), cnt('naplo_evaluations', 'updated_at'), cnt('naplo_lessons', 'updated_at')]).then(function (r) {
      return { g: r[0], n: r[1], p: r[2], e: r[3], l: r[4], all: r[0] + r[1] + r[2] + r[3] + r[4] };
    });
  }
  function bkRemindText(x, days) {
    var parts = [];
    if (x.g) parts.push(S.t('{n} új jegy', { n: x.g })); if (x.n) parts.push(S.t('{n} feljegyzés', { n: x.n })); if (x.p) parts.push(S.t('{n} pont', { n: x.p }));
    if (x.e) parts.push(S.t('{n} értékelés', { n: x.e })); if (x.l) parts.push(S.t('{n} óra', { n: x.l }));
    var since = bkLast() ? S.t('a legutóbbi mentés óta') : S.t('és még nem készítettél mentést');
    return (x.all >= BK_MIN ? S.t('💾 Rengeteg munkát végeztél a naplóban ({l} {s}).', { l: parts.join(', '), s: since }) : S.t('💾 {d} napja nem készült mentés, és azóta is dolgoztál a naplóban ({l}).', { d: days, l: parts.join(', ') })) + ' ' +
      S.t('Érdemes biztonsági mentést készíteni, hogy semmi ne vesszen el.');
  }
  /* a napló kezdőlapján (tanárnak), naponta legfeljebb egyszer – élő óra közben soha */
  function bkCheck(main, my, cids) {
    if (!me || !cids.length || (my.running || []).length) return Promise.resolve(false);
    if (lastRoute && /^(o|d)$/.test(lastRoute.seg[0] || '')) return Promise.resolve(false);
    var td = today(), first = S.store.get('naplo.mentes.elso.' + me.id, 0);
    if (!first) { first = Date.now(); S.store.set('naplo.mentes.elso.' + me.id, first); }
    if (S.store.get('naplo.mentes.kerdezve', '') === td || (+S.store.get('naplo.mentes.halaszt', 0) || 0) > Date.now()) return Promise.resolve(false);
    var l = bkLast(), since = l ? l.at : '2000-01-01T00:00:00Z', ref = l ? Date.parse(l.at) : first, days = Math.floor((Date.now() - ref) / 864e5), t0 = tok;
    return bkChanges(cids, since).then(function (x) {
      if (t0 !== tok || !main.querySelector('.nl-top') || (lastRoute && lastRoute.seg.length)) return false;
      if (!(x.all >= BK_MIN || (x.all > 0 && days >= 14))) return false;
      S.store.set('naplo.mentes.kerdezve', td);
      bkDialog({ remind: bkRemindText(x, days), onSaved: function () { var b = main.querySelector('#nl-bklt'); if (b) b.textContent = bkLastTxt(); } });
      return true;
    });
  }
  /* ---------- 📥 visszaállítás mentésből: CSAK a hiányzó sorok, a saját osztályokba, előnézettel ---------- */
  var RS_COLS = {
    naplo_students: ['id', 'class_id', 'full_name', 'active'],
    naplo_grades: ['id', 'class_id', 'subject_id', 'student_id', 'column_id', 'date', 'kind', 'category', 'value', 'text_grade', 'weight', 'topic'],
    naplo_notes: ['id', 'lesson_id', 'class_id', 'student_id', 'kind', 'body'],
    naplo_points: ['id', 'class_id', 'student_id', 'subject_id', 'lesson_id', 'point_key', 'date', 'private'],
    naplo_evaluations: ['id', 'class_id', 'student_id', 'subject_id', 'school_year', 'period', 'level', 'body', 'visible']
  };
  var RS_NAME = { naplo_students: S.t('diák'), naplo_grades: S.t('jegy'), naplo_notes: S.t('feljegyzés'), naplo_points: S.t('saját pont'), naplo_evaluations: S.t('szöveges értékelés') };
  function rsPlan(bk, D) {
    var T = bk.tables || {}, cur = D.T, has = {}, cls = {}, out = { rows: {}, skip: 0, n: 0 };
    D.cids.forEach(function (c) { cls[c] = 1; });
    Object.keys(RS_COLS).concat(['naplo_lessons', 'naplo_subjects', 'naplo_grade_columns']).forEach(function (t) { has[t] = {}; (cur[t] || []).forEach(function (r) { if (r.id) has[t][r.id] = 1; }); });
    function pick(t, r) { var o = {}; RS_COLS[t].forEach(function (k) { if (r[k] !== undefined) o[k] = r[k]; }); return o; }
    var stu = {}; Object.keys(has.naplo_students).forEach(function (k) { stu[k] = 1; });
    Object.keys(RS_COLS).forEach(function (t) {
      out.rows[t] = [];
      (Array.isArray(T[t]) ? T[t] : []).forEach(function (r) {
        if (!r || !UUID.test(r.id || '') || !cls[r.class_id] || has[t][r.id]) return;
        if (t !== 'naplo_students' && !stu[r.student_id]) { out.skip++; return; }
        if ((t === 'naplo_grades') && !has.naplo_subjects[r.subject_id]) { out.skip++; return; }
        if (t === 'naplo_notes' && !has.naplo_lessons[r.lesson_id]) { out.skip++; return; }
        var o = pick(t, r);
        if (o.column_id && !has.naplo_grade_columns[o.column_id]) o.column_id = null;
        if (t === 'naplo_points') { if (o.lesson_id && !has.naplo_lessons[o.lesson_id]) o.lesson_id = null; if (o.subject_id && !has.naplo_subjects[o.subject_id]) o.subject_id = null; }
        if (t === 'naplo_evaluations' && o.subject_id && !has.naplo_subjects[o.subject_id]) { out.skip++; return; }
        out.rows[t].push(o); out.n++;
        if (t === 'naplo_students') stu[r.id] = 1;
      });
    });
    return out;
  }
  function rsInsert(t, rows, say) {
    var ok = 0, bad = 0, i = 0;
    function one(r) { return q(sb.from(t).insert(r).select('id')).then(function () { ok++; }, function () { bad++; }); }
    function next() {
      if (i >= rows.length) return Promise.resolve();
      var ch = rows.slice(i, i + 50); i += 50; if (say) say(ok + bad);
      return q(sb.from(t).insert(ch).select('id')).then(function () { ok += ch.length; }, function () { return ch.reduce(function (p, r) { return p.then(function () { return one(r); }); }, Promise.resolve()); }).then(next);
    }
    return next().then(function () { return { ok: ok, bad: bad }; });
  }
  function rsDialog(file) {
    var ov = bkDialog({ noCollect: true, remind: S.t('📥 Visszaállítás mentésből: összevetjük a mentést a mostani naplóval. Csak a HIÁNYZÓ sorok kerülnek vissza (semmi nem íródik felül és nem törlődik), a saját osztályaidba.') });
    var bt = ov.querySelector('.nl-bkbtn'), sz = ov.querySelector('.nl-bksz');
    sz.innerHTML = '<span class="spin"></span> ' + esc(S.t('A mentés összevetése a naplóval…'));
    bt.innerHTML = '<button type="button" class="btn" data-rs="close">' + S.t('Bezárás') + '</button>';
    var once = false;
    ov.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-rs="close"]'); if (b && ov.parentNode) ov.parentNode.removeChild(ov); });
    var rd = new FileReader();
    rd.onload = function () {
      var bk; try { bk = JSON.parse(rd.result); } catch (e) { bk = null; }
      if (!bk || bk.format !== 'mitudi-naplo-mentes' || !bk.tables) { sz.textContent = S.t('Ez nem a napló „🧾 .json” biztonsági mentése.'); return; }
      bkCollect().then(function (D) {
        var P = rsPlan(bk, D), C = {}; D.T.naplo_classes.forEach(function (c) { C[c.id] = c.name; });
        if (!P.n) { sz.innerHTML = S.t('✔ Semmi nem hiányzik: a mentés ({t}) minden sora megvan a naplóban.', { t: esc(huTime(bk.at)) }) + (P.skip ? ' ' + S.t('({n} sor nem tölthető vissza, mert a diákja / tantárgya / órája már nincs meg.)', { n: P.skip }) : ''); return; }
        sz.innerHTML = '<b>' + S.t('A mentés ideje: {t}. Hiányzó sorok:', { t: esc(huTime(bk.at)) }) + '</b><ul class="nl-rsl">' + Object.keys(P.rows).filter(function (t) { return P.rows[t].length; }).map(function (t) {
          var byC = {}; P.rows[t].forEach(function (r) { byC[r.class_id] = (byC[r.class_id] || 0) + 1; });
          return '<li><b>' + P.rows[t].length + ' ' + esc(RS_NAME[t]) + '</b> – ' + esc(Object.keys(byC).map(function (k) { return (C[k] || '?') + ': ' + byC[k]; }).join(', ')) + '</li>';
        }).join('') + '</ul>' + (P.skip ? '<p class="muted">' + S.t('{n} sor nem tölthető vissza (a diákja / tantárgya / órája már nincs meg).', { n: P.skip }) + '</p>' : '');
        bt.insertAdjacentHTML('afterbegin', '<button type="button" class="btn primary nl-big" data-rs="go">' + S.t('📥 Visszatöltés ({n} sor)', { n: P.n }) + '</button>');
        bt.querySelector('[data-rs="go"]').addEventListener('click', function () {
          if (once) return; once = true; var b = this; busy(b, true);
          var res = { ok: 0, bad: 0 };
          ['naplo_students', 'naplo_grades', 'naplo_notes', 'naplo_points', 'naplo_evaluations'].reduce(function (p, t) {
            return p.then(function () { return P.rows[t].length ? rsInsert(t, P.rows[t], function (n) { b.textContent = S.t('Visszatöltés… {n}', { n: res.ok + n }); }).then(function (r) { res.ok += r.ok; res.bad += r.bad; }) : null; });
          }, Promise.resolve()).then(function () {
            busy(b, false); b.hidden = true;
            var m = ov.querySelector('#nl-bkm'); m.className = 'nl-msg ' + (res.bad ? 'bad' : 'ok');
            m.textContent = S.t('✔ Visszatöltve: {n} sor.', { n: res.ok }) + (res.bad ? ' ' + S.t('{n} sort a szerver nem fogadott el (pl. időközben ugyanilyen került be).', { n: res.bad }) : '');
          });
        });
      }, function (e) { sz.textContent = errText(e); });
    };
    rd.readAsText(file);
  }
  /* a 👤 Fiókom blokk része */
  function bkBox() {
    return '<section class="nl-bkbox" id="nl-bk"><h3>' + S.t('💾 Biztonsági mentés') + '</h3><p class="muted" id="nl-bklt">' + esc(bkLastTxt()) + '</p>' +
      '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-bkopen="1">' + S.t('💾 Biztonsági mentés (Excel)') + '</button>' +
      '<button type="button" class="btn" data-bkopen="1">' + S.t('🧾 Teljes mentés visszaállításhoz (.json)') + '</button>' +
      '<label class="btn nl-file">' + S.t('📥 Visszaállítás mentésből') + '<input type="file" id="nl-rsfile" accept=".json,application/json" hidden></label></p>' +
      '<p class="muted nl-hint">' + S.t('A visszaállítás csak a hiányzó sorokat tölti vissza (diákok, jegyek, feljegyzések, pontok, szöveges értékelések) – a meglévőket nem írja felül.') + '</p></section>';
  }
  function bindBk(main) {
    [].forEach.call(main.querySelectorAll('[data-bkopen]'), function (b) { b.addEventListener('click', function () { bkDialog({ onSaved: function () { var l = main.querySelector('#nl-bklt'); if (l) l.textContent = bkLastTxt(); } }); }); });
    var f = main.querySelector('#nl-rsfile');
    if (f) f.addEventListener('change', function () { if (f.files && f.files[0]) rsDialog(f.files[0]); f.value = ''; });
  }

  /* ---------- ⚠️ csak ezen a gépen tárolt tételek ---------- */
  function localItems() {
    var L = { tpl: tplLocal(), pts: me ? ptLocal().filter(function (r) { return r.created_by === me.id; }) : [], live: [], drafts: 0, dl: [] };
    var lv = localLive(); Object.keys(lv).forEach(function (k) { if (UUID.test(k) && lv[k] && lv[k].at) L.live.push([k, lv[k]]); });
    var rd = S.store.get('naplo.rubd', {}) || {}, ed = S.store.get('naplo.evd', {}) || {}, gd = S.store.get('naplo.jfd', {}) || {}, seen = {};
    function dr(k, tab) { var c = String(k).split('|')[0]; if (!UUID.test(c)) return; L.drafts++; if (!seen[c + tab]) { seen[c + tab] = 1; L.dl.push([c, tab]); } }
    Object.keys(rd).forEach(function (k) { dr(k, 'ertekeles'); }); Object.keys(ed).forEach(function (k) { dr(k, 'ertekeles'); }); Object.keys(gd).forEach(function (k) { if (gd[k] && gd[k].txt) dr(k, 'jegyek'); });
    return L;
  }
  function localBar(box, cname) {
    if (!box || !me || !sb) return;
    var L = localItems();
    var up = L.tpl.length + L.pts.length + L.live.length;
    if (!up && !L.drafts) { box.innerHTML = ''; return; }
    /* a feltölthetőség: a szerveren megvan-e már a tábla (naplo-15 / naplo-16) */
    Promise.all([L.tpl.length ? q(sb.from('naplo_templates').select('id').eq('owner_id', me.id).limit(1)).then(function () { return true; }, function () { return false; }) : false,
      L.pts.length ? q(sb.from('naplo_points').select('id').limit(1)).then(function () { return true; }, function () { return false; }) : false]).then(function (ok) {
      var parts = [], n = 0;
      if (L.tpl.length && ok[0]) { parts.push(S.t('{n} sablon', { n: L.tpl.length })); n += L.tpl.length; }
      if (L.pts.length && ok[1]) { parts.push(S.t('{n} saját pont', { n: L.pts.length })); n += L.pts.length; }
      if (L.live.length) { parts.push(S.t('{n} élő óra kezdési ideje', { n: L.live.length })); n += L.live.length; }
      var dl = L.dl.map(function (x) { return cname[x[0]] ? '<a class="chip" href="#/naplo/o/' + x[0] + '/' + x[1] + '">' + esc(cname[x[0]]) + ' – ' + (x[1] === 'jegyek' ? S.t('🎤 jegyfelmondás') : S.t('📝 értékelés')) + '</a>' : ''; }).join(' ');
      if (!n && !dl) { box.innerHTML = ''; return; }
      box.innerHTML = '<div class="card pad nl-localbar" role="alert">' + (n ? '<p><b>' + S.t('⚠️ {n} tétel csak ezen a gépen van', { n: n }) + '</b> (' + esc(parts.join(', ')) + '). ' + S.t('Ha ez a gép elromlik vagy törlöd a böngésző adatait, elvesznek – töltsd fel a fiókodba.') + '</p>' +
        '<p><button type="button" class="btn primary nl-big" id="nl-lbup">' + S.t('⬆ Feltöltés') + '</button></p>' : '') +
        (dl ? '<p>' + S.t('📝 {n} mentetlen piszkozat ezen a gépen:', { n: L.drafts }) + ' ' + dl + '</p>' : '') + '<p class="nl-msg" id="nl-lbm" role="status"></p></div>';
      var b = box.querySelector('#nl-lbup');
      if (b) b.addEventListener('click', function () {
        busy(b, true);
        localUpload(L, ok, cname).then(function (r) {
          busy(b, false);
          setMsg(box, 'nl-lbm', S.t('✔ Feltöltve: {n} tétel.', { n: r.ok }) + (r.bad ? ' ' + S.t('{n} tételt nem sikerült – próbáld újra később.', { n: r.bad }) : ''), !r.bad);
          setTimeout(function () { localBar(box, cname); }, r.bad ? 4000 : 2500);
        }, function (e) { busy(b, false); setMsg(box, 'nl-lbm', errText(e) + ' ' + S.t('(Semmi nem veszett el – próbáld újra.)')); });
      });
    });
  }
  function localUpload(L, ok, cname) {
    var r = { ok: 0, bad: 0 }, p = Promise.resolve();
    if (L.tpl.length && ok[0]) p = p.then(function () { return tplUploadLocal(cname).then(function (n) { r.ok += n; }); });
    if (L.pts.length && ok[1]) p = p.then(function () {
      return L.pts.reduce(function (pr, x) {
        return pr.then(function () {
          var v = { class_id: x.class_id, student_id: x.student_id, subject_id: x.subject_id || null, lesson_id: x.lesson_id || null, point_key: x.point_key, date: x.date, private: !!x.private };
          return q(sb.from('naplo_points').insert(v).select('id')).then(null, function () { v.lesson_id = null; return q(sb.from('naplo_points').insert(v).select('id')); }).then(function () {
            r.ok++; ptLocalSet(ptLocal().filter(function (y) { return y.id !== x.id; }));
          }, function () { r.bad++; });
        });
      }, Promise.resolve()).then(function () { ptSrv = true; });
    });
    if (L.live.length) p = p.then(function () {
      return L.live.reduce(function (pr, x) {
        return pr.then(function () {
          var v = { started_at: x[1].at }; if (x[1].end) v.ended_at = x[1].end;
          return q(sb.from('naplo_lessons').update(v).eq('id', x[0]).is('started_at', null).select('id')).then(function () { r.ok++; setLocalLive(x[0], null); }, function () { r.bad++; });
        });
      }, Promise.resolve());
    });
    return p.then(function () { return r; });
  }
  /* a helyben tárolt sablonok feltöltése (a 🎨 Sablonjaim oldal és a ⚠️ sáv közös része) */
  function tplUploadLocal(cname) {
    var loc = tplLocal(), la = tplLocalAsg(), map = {};
    return tplMine().then(function (st) {
      if (!st.srv) throw { message: 'naplo_templates' };
      return loc.reduce(function (p, t) { return p.then(function () { return tplCreate(t.name, t.data, t.is_default && !st.list.some(function (x) { return x.is_default; })).then(function (n) { if (n) map[t.id] = n.id; }); }); }, Promise.resolve());
    }).then(function () {
      return Object.keys(la).reduce(function (p, cid) { return p.then(function () { return map[la[cid]] && cname[cid] ? soft(tplAssign(true, cid, map[la[cid]])) : null; }); }, Promise.resolve());
    }).then(function () {
      tplLocalSet(tplLocal().filter(function (t) { return !map[t.id]; })); var a = tplLocalAsg(); Object.keys(a).forEach(function (k) { if (map[a[k]]) delete a[k]; }); S.store.set('naplo.sablon.rend', a);
      return Object.keys(map).length;
    });
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', function () {
    var box = document.getElementById('nl-local'); if (box && lastRoute && !lastRoute.seg.length) localBar(box, box.__cname || {});
  });

  /* 🎤 beszédfelismerés: érthető magyar hibaüzenetek (Értékelés és Jegyek felmondása) */
  var SR_FATAL = { 'not-allowed': 1, 'service-not-allowed': 1, 'audio-capture': 1, network: 1, 'language-not-supported': 1 };
  function srMsg(code) {
    var paste = ' ' + S.t('Addig a szöveget be is írhatod vagy beillesztheted (pl. a telefon billentyűzetének 🎤 gombjával diktálva).');
    return code === 'not-allowed' || code === 'service-not-allowed' ? S.t('🎤 A mikrofont nem engedélyezted ennek az oldalnak. Engedélyezés: kattints a címsor bal szélén a lakat (vagy beállítás) ikonra → Mikrofon → Engedélyezés, majd töltsd újra az oldalt.') + paste
      : code === 'audio-capture' ? S.t('🎤 Nem találok mikrofont. Csatlakoztass (vagy kapcsolj be) egy mikrofont / fejhallgatót, és ellenőrizd, hogy a gép hangbeállításaiban ez van-e kiválasztva.') + paste
      : code === 'no-speech' ? S.t('🎤 Nem hallottam semmit. Beszélj hangosabban, közelebb a mikrofonhoz – vagy ellenőrizd, hogy a jó mikrofon van-e kiválasztva.')
      : code === 'network' ? S.t('🎤 A hangfelismeréshez internetkapcsolat kell (a böngésző a szerverén alakítja szöveggé), és most nem érem el.') + paste
      : code === 'language-not-supported' ? S.t('🎤 Ez a böngésző nem ismeri fel a magyar beszédet.') + paste
      : code === 'unsupported' ? S.t('🎤 Ez a böngésző nem tud hangot szöveggé alakítani (Chrome, Edge és Android igen).') + paste
      : code === 'start' ? S.t('🎤 A felmondás nem indult el (lehet, hogy egy másik lap vagy program használja a mikrofont).') + paste
      : code ? S.t('🎤 A hangfelismerés leállt ({c}).', { c: code }) + paste : '';
  }
  /* indulás előtt: van-e egyáltalán mikrofon (ha a böngésző megmondja) */
  function srMicCheck(cb) {
    var md = navigator.mediaDevices; if (!md || !md.enumerateDevices) return;
    md.enumerateDevices().then(function (l) { if (l && l.length && !l.some(function (d) { return d.kind === 'audioinput'; })) cb('audio-capture'); }, function () { /* nem tudni */ });
  }
  /* ================= 🎤 jegyek felmondása (beszédfelismerés vagy beillesztett szöveg) =================
   * „Kiss Anna ötös, Nagy Béla négyes” · „témazáró: Kiss Anna öt, Nagy Béla három” (a típusszó a következő jegyekre szól,
   * a sablon feliratait is felismerjük) · szöveges skála: „kiválóan teljesített / KT / ká-té”, „jól megfelelt” · pont:
   * „piros pont”, „fekete pont”, saját pont a nevével („csiga”). A nevek: teljes név, vezeték- vagy keresztnév (ha egyedi),
   * ékezet- és elírástűrően (a szöveges értékelés felmondásának névmintái alapján); bizonytalan egyezésnél választó.
   * Előnézet a Jegyek fül kinézetével, soronként javítható; egy kötegben ment, utána 10 mp-es visszavonás. */
  function lev(a, b, mx) {
    if (a === b) return 0; if (Math.abs(a.length - b.length) > mx) return mx + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      var c = [i], best = i;
      for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < best) best = c[j]; }
      if (best > mx) return mx + 1; p = c;
    }
    return p[b.length];
  }
  function tolOf(n) { return n <= 3 ? 0 : n <= 6 ? 1 : 2; }
  var NSUF = ['nak', 'nek', 't', 'ot', 'et', 'at', 'ra', 're', 'val', 'vel', 'nal', 'nel', 'tol', 'nal', 'e', 'ek', 'ek', 'k'];
  /* tok: a kimondott (normalizált) szó, pat: a minta szava → távolság (0 = pontos, toldalékkal is), -1: nem egyezik */
  function tokD(tok, pat, fuzzy) {
    if (tok === pat) return 0;
    if (tok.length > pat.length && tok.indexOf(pat) === 0 && NSUF.indexOf(tok.slice(pat.length)) >= 0) return 0;
    if (!fuzzy) return -1;
    var t = tolOf(pat.length), d = lev(tok, pat, t);
    if (d <= t) return d;
    for (var i = 0; i < NSUF.length; i++) { var s = NSUF[i]; if (tok.length > s.length + 3 && tok.slice(-s.length) === s) { d = lev(tok.slice(0, -s.length), pat, t); if (d <= t) return d; } }
    return -1;
  }
  function dTokens(text) {
    var out = [], re = /[0-9A-Za-z\u00C0-\u024F]+/g, m;
    while ((m = re.exec(text))) out.push({ w: nrmName(m[0]), s: m.index, e: m.index + m[0].length });
    return out;
  }
  /* a szókincs: [szavak], { t: 'g' | 'tg' | 'pp' | 'pt' | 'cat' | 'f', v } – a hosszabb kifejezés előbb */
  function dVocab(o) {
    var V = [];
    function add(ws, x) { String(ws).split('|').forEach(function (w) { V.push({ w: w.split(' '), x: x }); }); }
    var NUM = { 1: 'egy|egyes|elegtelen|1', 2: 'ketto|kettes|ket|elegseges|2', 3: 'harom|harmas|kozepes|3', 4: 'negy|negyes|4', 5: 'ot|otos|jeles|5' };
    Object.keys(NUM).forEach(function (v) { add(NUM[v], { t: 'g', v: v }); });
    if (!o.textOnly) add('jo', { t: 'g', v: '4' });
    var m5 = o.m5, L5 = { kivalo: 'm_kiv', jol: 'm_jo', megfelelt: 'm_mgf', felzarkozas: o.no5 ? 'm_gyt' : 'm_nfm' }, L4 = { m_kiv: 'kivalo', m_jo: 'jol', m_mgf: 'megfelelt', m_gyt: 'felzarkozas', m_nfm: 'felzarkozas' };
    function tg(k) { return { t: 'tg', v: m5 ? (L5[k] || k) : (L4[k] || k) }; }
    add('kivaloan teljesitett|kivaloan|kivalo|kt|ka te|kate|k t', tg('kivalo'));
    add('jol teljesitett|jt|je te|jete|jote|j t', tg('jol'));
    add('megfeleloen teljesitett|megfeleloen|mt|em te|emte|m t', tg('megfelelt'));
    add('felzarkoztatasra szorul|felzarkoztatasra|felzarkozas|fsz|ef esz|efesz|ef es zet', tg('felzarkozas'));
    add('kivaloan megfelelt|kiv', tg('m_kiv'));
    add('jol megfelelt', tg('m_jo'));
    add('megfelelt|mgf|em ge ef', tg('m_mgf'));
    add('gyengen teljesitett|gyengen|gyt', tg('m_gyt'));
    add('nem felelt meg|nfm|nem felelt|en ef em|enefem|en f m', tg('m_nfm'));
    add('gyenge|gye te|gyete', tg('m_gyt'));
    add('kivaloan megfelelt|ka i ve|kaive', tg('m_kiv'));
    if (o.textOnly || m5) add('jol', tg('jol'));
    if (m5) add('jo', tg('m_jo'));
    add('piros pont|piros pontot|piros', { t: 'pp', v: 'piros_pont' });
    add('fekete pont|fekete pontot|fekete', { t: 'pp', v: 'fekete_pont' });
    (o.pts || []).forEach(function (p) { var n = nrmName(p.l).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (n) { add(n + ' pont|' + n, { t: 'pt', v: p.id }); } });
    var CW = { temazaro: 'temazaro|temazaros|tz', dolgozat: 'ropdolgozat|ropdoga|ropi|dolgozat|doga', felelet: 'szobeli felelet|szobeli feleles|szobeli|felelet|feleles|feleltetes',
      orai: 'orai munka|orai munkara|orai', hazi: 'hazi feladat|hazi feladatra|hazi', gyakorlati: 'gyakorlati munka|gyakorlati|gyakorlat', projekt: 'projektmunka|projekt munka|projekt', egyeb: 'egyeb' };
    GCAT.forEach(function (k) {
      var lab = nrmName((o.d.cats[k[0]] || {}).l || '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), b = nrmName(splitIco(k[1])[1]).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
      add((CW[k[0]] || k[0]) + (lab ? '|' + lab : '') + (b && b !== lab ? '|' + b : ''), { t: 'cat', v: k[0] });
    });
    add('es|meg|is|pedig|kap|kapott|kapta|kapja|kapjon|kapnak|kaptak|lett|a|az|jegy|jegyet|jegye|jegyek|osztalyzat|osztalyzatot|ertekeles|neki|nak|nek|vesszo|pont|uj|sor|ujsor|most|ma|mai|tehat|szoval|igen|hogy|aztan|utana|majd|valamint|illetve|re|ra|os|as|ast|ost|est|tet|teljesitett|felelt|mert|nagyon|szep|szepen|ugyes|ugyesen|ennyit|alabbi|kovetkezo|kovetkezok|jegyeket|tipus|tipusu|sulyu|suly|az|ezek|ez', { t: 'f' });
    V.sort(function (a, b) { return b.w.length - a.w.length; });
    return V;
  }
  function dNames(students) {
    var P = [];
    students.forEach(function (s) {
      var p = nrmName(s.full_name).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(Boolean); if (!p.length) return;
      P.push({ w: p, s: s, full: 1 });
      if (p.length > 1) { P.push({ w: [p[p.length - 1]].concat(p.slice(0, -1)), s: s, full: 1 }); p.forEach(function (x) { if (x.length >= 3) P.push({ w: [x], s: s, full: 0 }); }); }
    });
    return P;
  }
  function dParse(text, o) {
    var T = dTokens(text), V = o.V || dVocab(o), P = o.P || dNames(o.students), res = [], bad = [], cur = null, cat = o.cat, lastE = -1, used = {};
    var maxN = P.reduce(function (a, p) { return Math.max(a, p.w.length); }, 1);
    function vocabAt(i, fuzzy) {
      for (var k = 0; k < V.length; k++) {
        var v = V[k], n = v.w.length; if (i + n > T.length) continue;
        var ok = true; for (var j = 0; j < n; j++) { var d = tokD(T[i + j].w, v.w[j], fuzzy && v.w[j].length >= 4 && v.x.t !== 'f'); if (d < 0) { ok = false; break; } }
        if (ok) return { n: n, x: v.x };
      }
      return null;
    }
    function nameAt(i, minLen, fuzzy) {
      for (var n = maxN; n >= minLen; n--) {
        if (i + n > T.length) continue;
        var best = 99, cands = [];
        P.forEach(function (p) {
          if (p.w.length !== n) return;
          var sum = 0; for (var j = 0; j < n; j++) { var d = tokD(T[i + j].w, p.w[j], fuzzy); if (d < 0) { sum = -1; break; } sum += d; }
          if (sum < 0) return;
          if (sum < best) { best = sum; cands = [p.s]; } else if (sum === best && cands.indexOf(p.s) < 0) cands.push(p.s);
        });
        if (cands.length) return { n: n, cands: cands, d: best };
      }
      return null;
    }
    /* fel nem ismert szó: a piros listába; ha egy név után jön, a név „lezárul” – az utána következő jegy NEM tapad hozzá
     * (pl. „Csilla jól teljesített, Dani piros pont” – ha Dani nincs az osztályban, a piros pont nem Csilláé lesz) */
    function badTok(i) { var b = bad[bad.length - 1]; if (b && b.e2 === i - 1) { b.e = T[i].e; b.e2 = i; } else bad.push(b = { s: T[i].s, e: T[i].e, e2: i }); if (cur) cur.blk = b; }
    /* becenév („Dani” → Dániel) vagy 3+ betűs egyedi előtag: ❓ bizonytalan, a diákot meg kell erősíteni */
    function nickAt(i) {
      var w = T[i].w; if (w.length < 3 || /^\d/.test(w) || NOTNAME.test(w)) return null;
      var cs = nickCands(w, o.students); return cs.length ? { n: 1, cands: cs, d: 1, nick: 1 } : null;
    }
    for (var i = 0; i < T.length;) {
      var nm = nameAt(i, 2, true), m = null;
      if (!nm) { m = vocabAt(i, false); if (!m || m.x.t === 'f') { var n1 = nameAt(i, 1, false); if (n1) { nm = n1; m = null; } } }
      if (!nm && !m) m = vocabAt(i, true);
      if (!nm && !m) nm = nameAt(i, 1, true);
      if (!nm && !m) nm = nickAt(i);
      /* becenév, amit a betűhiba-tűrés egy névre illesztett („Zsófi” ≈ Zsófia): akkor is csak ❓, a tanár erősítse meg */
      if (nm && nm.n === 1 && nm.d > 0 && NICK[nrmName(T[i].w).replace(/[^a-z]+/g, '')]) nm = { n: 1, cands: nm.cands, d: nm.d, nick: 1 };
      if (nm) {
        if (cur && !cur.got) bad.push({ s: cur.s0, e: T[i - 1] ? T[i - 1].e : cur.e0, why: S.t('nincs utána jegy') });
        cur = { cands: nm.cands, d: nm.d, nick: !!nm.nick, s0: T[i].s, e0: T[i + nm.n - 1].e, got: 0 }; i += nm.n; continue;
      }
      if (!m) { badTok(i); i++; continue; }
      var x = m.x, e = T[i + m.n - 1].e;
      /* „egy ötöst” – az „egy” itt névelő; „5-ös” / „5-öt” – a toldalék nem újabb jegy */
      if (x.t === 'g' && T[i].w === 'egy' && m.n === 1) { var nx = vocabAt(i + 1, false); if (nx && /^(g|tg|pp|pt)$/.test(nx.x.t)) { i++; continue; } }
      if (x.t === 'g' && /^[1-5]$/.test(T[i].w) && T[i + 1] && /^(os|es|as|ost|est|ast|ot|et|at|t|s)$/.test(T[i + 1].w) && T[i + 1].s === T[i].e + 1) { e = T[i + 1].e; i++; }
      i += m.n;
      if (x.t === 'f') continue;
      if (x.t === 'cat') { cat = x.v; continue; }
      if (!cur) { bad.push({ s: T[i - m.n].s, e: e, why: S.t('nem tudom, kinek szól') }); continue; }
      if (cur.blk) {
        /* a jegy előtt fel nem ismert (névszerű) szó van → „nincs ilyen diák”, diákválasztóval, alapból senkié */
        var bk = cur.blk, who0 = text.slice(bk.s, bk.e).trim();
        if (!bk.g) { bk.g = 1; bk.why = S.t('nincs ilyen diák – a jegyét lent, a táblázatban adhatod valakinek (vagy töröld)'); }
        res.push({ cands: [], stu: null, unsure: true, unk: who0, t: x.t, v: x.v, cat: cat, snip: text.slice(bk.s, e).trim() });
        lastE = e; continue;
      }
      res.push({ cands: cur.cands, stu: cur.cands.length > 1 || cur.nick ? null : cur.cands[0], nick: cur.nick, unsure: cur.cands.length > 1 || cur.d > 0, t: x.t, v: x.v, cat: cat,
        snip: (cur.got ? text.slice(cur.s0, cur.e0) + ' … ' + text.slice(lastE, e).replace(/^[\s,.;:]+/, '') : text.slice(cur.s0, e)).trim() });
      cur.got++; lastE = e; used[cur.cands[0].id] = 1;
    }
    if (cur && !cur.got) bad.push({ s: cur.s0, e: cur.e0, why: S.t('nincs utána jegy') });
    return { rows: res, bad: bad.map(function (b) { return { t: text.slice(b.s, b.e).trim(), why: b.why || '', s: b.s, e: b.e, g: !!b.g }; }).filter(function (b) { return b.t; }) };
  }
  var DICT_EX = [
    ['Kiss Anna ötös, Nagy Béla négyes, Tóth Csilla kettes', S.t('név, utána a jegy (egyes, kettes, hármas, négyes, ötös, egy … öt, 1–5)')],
    ['témazáró: Kiss Anna öt, Nagy Béla három', S.t('a típus (témazáró, röpdolgozat, szóbeli felelet, órai munka, házi, gyakorlati, projekt) a következő jegyekre szól')],
    ['szóbeli felelet Anna négyes, Béla ötös', S.t('elég a kereszt- vagy vezetéknév, ha az osztályban egyedi')],
    ['Kiss Anna kiválóan teljesített, Nagy Béla ká-té, Csilla jól teljesített', S.t('szöveges minősítés: kiválóan / jól / megfelelően teljesített, felzárkóztatásra szorul, KT, JT, MT, FSZ')],
    ['Anna jól megfelelt, Béla megfelelt', S.t('kiv / jó / mgf / gyt / nfm skála: kiválóan megfelelt, jól megfelelt …')],
    ['Kiss Anna piros pont, Béla fekete pont, Csilla csiga', S.t('piros / fekete pont (1. évfolyam) és a saját pontjaid a nevükkel')]
  ];
  /* a felmondott szöveg, a fel nem ismert részek piros kiemelésével */
  function markBad(t, bl) {
    var l = (bl || []).filter(function (b) { return b.s != null; }).slice().sort(function (a, b) { return a.s - b.s; }), out = '', at = 0;
    l.forEach(function (b) { if (b.s < at) return; out += esc(t.slice(at, b.s)) + '<mark class="nl-dunk">' + esc(t.slice(b.s, b.e)) + '</mark>'; at = b.e; });
    return out + esc(t.slice(at));
  }
  /* api: { ctx, sid, add(rows), remove(ids) } – a Jegyek fül adataihoz */
  function gDict(box, api) {
    var ctx = api.ctx, c = ctx.cls, sid = api.sid, TD = tplSub(sid), MY = tplMe(c.id), textOnly = gRule(c, 'evkozi') === 'text', pts = gPonts(c, 'evkozi'), sc = scaleOf(sid);
    var students = stuFor(ctx, sid), SR = window.SpeechRecognition || window.webkitSpeechRecognition, dk = c.id + '|' + sid;
    var ptDefs = (MY.pts.length ? MY : TD).pts, rows = [], rec = null, recOn = false, t0 = tok;
    var o = { textOnly: textOnly, m5: isMsc(sc), no5: sc === TEXTG5_4, pts: ptDefs, d: TD, students: students, cat: catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'felelet') };
    o.V = dVocab(o); o.P = dNames(students);
    function drafts() { var d = S.store.get('naplo.jfd', {}); return d && typeof d === 'object' ? d : {}; }
    function draftSet(t) { var d = drafts(); if (t) d[dk] = { txt: t.slice(0, 20000), at: Date.now() }; else delete d[dk]; S.store.set('naplo.jfd', d); }
    var dr = drafts()[dk];
    box.innerHTML = '<section class="card pad nl-dict" aria-labelledby="nl-dicth"><div class="nl-dicthd"><h3 id="nl-dicth">' + S.t('🎤 Jegyek felmondása – {s}', { s: esc(ctx.sub[sid].name) }) + '</h3><button type="button" class="nl-undox" data-d="x" aria-label="' + esc(S.t('Bezárás')) + '">✕</button></div>' +
      '<details class="nl-dictex"' + (S.store.get('naplo.jfex', 0) ? '' : ' open') + '><summary>' + S.t('📋 Így mondd (útmutató, példákkal)') + '</summary><ul>' + DICT_EX.map(function (x) { return '<li><q>' + esc(x[0]) + '</q> <small class="muted">– ' + esc(x[1]) + '</small></li>'; }).join('') + '</ul>' +
      '<p class="muted nl-hint">' + S.t('Tipp: lassan, tagoltan mondd; a nevek után rövid szünet segít. Az ékezet és a kisebb elírás nem baj. Szünetet is tarthatsz, és folytathatod; a szöveget át is írhatod, vagy beillesztheted (pl. a telefon diktálásából). Minden jegyet megmutatunk mentés előtt.') + '</p></details>' +
      '<div class="nl-ghead nl-dictf"><label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-dd" value="' + today() + '"></label>' +
      '<label class="nl-f"><span>' + S.t('Típus (ha nem mondod)') + '</span><select id="nl-dc">' + catOpts(TD, o.cat) + '</select></label>' +
      '<div class="nl-f nl-dictmic"><span>&nbsp;</span>' + (SR ? '<button type="button" class="btn primary" data-d="rec" aria-pressed="false">' + S.t('🎤 Hallgatás indítása') + '</button>' : '<small class="nl-msg">' + S.t('Ez a böngésző nem tud hangot szöveggé alakítani (Chrome, Edge és Android igen) – írd vagy illeszd be a szöveget.') + '</small>') + '</div></div>' +
      '<p class="muted" id="nl-dint" aria-live="polite"></p>' +
      (dr && dr.txt ? '<p class="nl-msg ok" id="nl-ddr">' + S.t('♻️ A legutóbbi, még nem mentett felmondásod visszatöltve ({t}).', { t: huTime(new Date(dr.at).toISOString()) }) + '</p>' : '') +
      '<textarea id="nl-dt" class="nl-edta" rows="3" maxlength="20000" placeholder="' + esc(S.t('Ide kerül a felmondott szöveg – írhatsz, javíthatsz, beilleszthetsz is. Pl.: Kiss Anna ötös, Nagy Béla négyes')) + '">' + esc(dr && dr.txt || '') + '</textarea>' +
      '<p class="row"><button type="button" class="btn primary" data-d="parse">' + S.t('👀 Előnézet') + '</button> <button type="button" class="btn" data-d="clr">' + S.t('🗑 Szöveg törlése') + '</button></p>' +
      '<div id="nl-dpv" aria-live="polite"></div>' + msgBox('nl-dm') + '</section>';
    var ta = box.querySelector('#nl-dt'), pv = box.querySelector('#nl-dpv');
    var ex = box.querySelector('.nl-dictex'); ex.addEventListener('toggle', function () { if (!ex.open) S.store.set('naplo.jfex', 1); });
    function vOpts(r) {
      var l = [];
      if (!textOnly) [1, 2, 3, 4, 5].forEach(function (v) { l.push(['g:' + v, v + ' (' + GNAME[v] + ')']); });
      sc.forEach(function (t) { l.push(['tg:' + t[0], tgLong(t[0], TD)]); });
      if (pts) PONTG.forEach(function (t) { l.push(['pp:' + t[0], t[2] + ' ' + t[1]]); });
      ptDefs.forEach(function (p) { l.push(['pt:' + p.id, '⭐ ' + p.i + ' ' + p.l]); });
      var cur = r.t + ':' + r.v; if (!l.some(function (x) { return x[0] === cur; })) l.unshift([cur, r.v === 'm_nfm' && gradeYear(c) === 1 ? S.t('⚠️ nfm – 1. évfolyamon nincs nfm') : S.t('⚠️ nem adható itt: {v}', { v: r.t === 'g' ? r.v : (TEXTGM[r.v] || [0, 0, r.v])[2] })]);
      return l.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === cur ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
    }
    function okRow(r) {
      if (r.t === 'g') return !textOnly; if (r.t === 'tg') return sc.some(function (t) { return t[0] === r.v; }); if (r.t === 'pp') return pts; if (r.t === 'pt') return !!ptDefIn({ pts: ptDefs }, r.v); return false;
    }
    function chip(r) {
      if (r.t === 'pt') { var p = ptDefIn({ pts: ptDefs }, r.v) || { i: '⭐', l: '?' }; return '<span class="nl-famc"' + (p.c ? ' style="--fc:' + p.c + '"' : '') + '>' + esc(p.i) + '<b>+1</b></span> <small>' + esc(p.l) + '</small>'; }
      var g = { kind: 'evkozi', category: r.cat, weight: r.w, date: box.querySelector('#nl-dd').value, subject_id: sid, class_id: c.id, created_by: me.id };
      if (r.t === 'g') g.value = +r.v; else g.text_grade = r.v;
      return gChip(g, false, okRow(r) ? '' : r.v === 'm_nfm' && gradeYear(c) === 1 ? S.t('1. évfolyamon nincs nfm – válassz mást (pl. gyt)') : S.t('nem adható ebben az évfolyamban'));
    }
    function stuOpts(r) {
      var first = r.cands.map(function (s) { return s.id; });
      return '<option value="">' + S.t('– válassz –') + '</option>' + r.cands.concat(students.filter(function (s) { return first.indexOf(s.id) < 0; })).map(function (s, i) {
        return '<option value="' + s.id + '"' + (r.stu && r.stu.id === s.id ? ' selected' : '') + '>' + (i < first.length && (r.cands.length > 1 || r.nick) ? '❓ ' : '') + esc(s.full_name) + '</option>'; }).join('');
    }
    function nOk() { return rows.filter(function (r) { return r.stu && okRow(r); }).length; }
    function paint(badL) {
      if (badL) pv.__bad = badL; badL = pv.__bad || [];
      if (!rows.length && !badL.length) { pv.innerHTML = ''; return; }
      pv.innerHTML = '<h4>' + S.t('👀 Így gondoltad? – ellenőrizd, javíts bele, aztán mentsd') + '</h4>' +
        (rows.length ? '<div class="nl-tblw"><table class="nl-tbl nl-gtbl nl-dtbl"><thead><tr><th scope="col">' + S.t('Diák') + '</th><th scope="col">' + S.t('Jegy') + '</th><th scope="col">' + S.t('Érték') + '</th><th scope="col">' + S.t('Típus') + '</th><th scope="col">' + S.t('Súly') + '</th><th scope="col">' + S.t('Felismert szöveg') + '</th><th scope="col"><span class="nl-vh">' + S.t('Törlés') + '</span></th></tr></thead><tbody>' +
          rows.map(function (r, i) {
            var pt = r.t === 'pt';
            return '<tr data-i="' + i + '" class="' + (r.unsure || !r.stu ? 'nl-unsure' : '') + (r.unk && !r.stu ? ' nl-dunkr' : '') + (okRow(r) ? '' : ' nl-dbad') + '"><th scope="row">' +
              (r.unk ? '<small class="nl-unkn">' + esc(S.t('❗ „{w}” – nincs ilyen diák. Kié a jegy?', { w: r.unk })) + '</small><br>' : '') +
              '<select data-k="stu" aria-label="' + esc(S.t('Diák')) + '">' + stuOpts(r) + '</select>' + (r.unsure && !r.unk ? ' <small class="nl-unsn">' + S.t('❓ bizonytalan') + '</small>' : '') +
              (r.stu && api.gs && r.t !== 'pt' ? '<br>' + oldChips(api.gs().filter(function (g) { return g.student_id === r.stu.id && inPeriod(g, api.f, c); }), 6) + (dupOf(api.gs(), r.stu.id, box.querySelector('#nl-dd') ? box.querySelector('#nl-dd').value : today(), r.cat).length ? '<br><small class="nl-qdup">⚠️ ' + esc(dupTxt(dupOf(api.gs(), r.stu.id, box.querySelector('#nl-dd') ? box.querySelector('#nl-dd').value : today(), r.cat), box.querySelector('#nl-dd') ? box.querySelector('#nl-dd').value : today())) + '</small>' : '') : '') +
              (r.nick && !r.stu ? '<br>' + r.cands.slice(0, 3).map(function (x) { return '<button type="button" class="btn sm nl-nickok" data-d="okstu" data-s="' + x.id + '">' + esc(S.t('✔ {n}?', { n: x.full_name })) + '</button>'; }).join(' ') : '') + '</th>' +
              '<td class="nl-gcell"><div class="nl-gchips">' + chip(r) + '</div></td>' +
              '<td><select data-k="v" aria-label="' + esc(S.t('Érték')) + '">' + vOpts(r) + '</select></td>' +
              '<td>' + (pt ? '–' : '<select data-k="cat" aria-label="' + esc(S.t('Típus')) + '">' + catOpts(TD, r.cat) + '</select>') + '</td>' +
              '<td>' + (pt || isPont(r.v) ? '–' : '<select data-k="w" aria-label="' + esc(S.t('Súly')) + '">' + wtOpts(TD, r.w) + '</select>') + '</td>' +
              '<td><small class="nl-dsnip">' + esc(r.snip) + '</small></td><td><button type="button" class="btn sm" data-d="del" aria-label="' + esc(S.t('Sor törlése')) + '">🗑</button></td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="nl-msg bad">' + S.t('Nem találtam jegyet. Kezdd a diák nevével, utána a jegy (pl. „Kiss Anna ötös”).') + '</p>') +
        (badL.length ? '<div class="nl-dbadl" role="note"><b>' + S.t('❗ Ezeket nem értettem (nem kerülnek mentésre):') + '</b><ul>' + badL.map(function (b) { return '<li><mark class="nl-dunk">' + esc(b.t) + '</mark>' + (b.why ? ' <small>– ' + esc(b.why) + '</small>' : '') + '</li>'; }).join('') + '</ul>' +
          (pv.__txt ? '<p class="nl-dmark"><small class="muted">' + S.t('A felmondott szöveg (pirossal, amit nem értettem):') + '</small><br>' + markBad(pv.__txt, badL) + '</p>' : '') + '</div>' : '') +
        (rows.length ? '<p class="row nl-dsave"><button type="button" class="btn primary nl-big" data-d="save"' + (nOk() ? '' : ' disabled') + '>' + S.t('✅ Igen, mind felkerül ({n} jegy)', { n: nOk() }) + '</button>' +
          (nOk() < rows.length ? ' <small class="muted">' + S.t('{n} sor hiányos (diák vagy érték) – javítsd vagy töröld.', { n: rows.length - nOk() }) + '</small>' : '') + '</p>' : '');
    }
    function parse() {
      var r = dParse(ta.value, Object.assign(o, { cat: box.querySelector('#nl-dc').value }));
      rows = r.rows.map(function (x) { x.w = TD.cats[x.cat] ? TD.cats[x.cat].w : 100; return x; });
      pv.__txt = ta.value;
      paint(r.bad);
    }
    ta.addEventListener('input', function () { draftSet(ta.value); });
    box.addEventListener('change', function (ev) {
      var t = ev.target, tr = t.closest && t.closest('tr[data-i]');
      if (t.id === 'nl-dd' && rows.length) { paint(); return; }
      if (!tr) return;
      var r = rows[+tr.getAttribute('data-i')], k = t.getAttribute('data-k');
      if (k === 'stu') { r.stu = ctx.stu[t.value] || null; r.unsure = false; }
      else if (k === 'v') { var p = t.value.split(':'); r.t = p[0]; r.v = p[1]; }
      else if (k === 'cat') { r.cat = t.value; r.w = TD.cats[r.cat].w; }
      else if (k === 'w') r.w = +t.value;
      paint();
      var nt = pv.querySelector('tr[data-i="' + tr.getAttribute('data-i') + '"] [data-k="' + k + '"]'); if (nt) nt.focus();
    });
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-d]'); if (!b) return;
      var a = b.getAttribute('data-d');
      if (a === 'x') { stopRec(); box.innerHTML = ''; if (api.closed) api.closed(); }
      else if (a === 'parse') parse();
      else if (a === 'clr') { gate(!!ta.value, S.t('Törlöd a felmondott szöveget?'), { ok: S.t('🗑 Igen, törlöm') }).then(function (ok) { if (ok) { ta.value = ''; draftSet(''); rows = []; paint([]); } }); }
      else if (a === 'del') { rows.splice(+b.closest('tr').getAttribute('data-i'), 1); paint(); }
      else if (a === 'okstu') { var rr = rows[+b.closest('tr').getAttribute('data-i')]; rr.stu = ctx.stu[b.getAttribute('data-s')] || null; rr.unsure = false; paint(); }
      else if (a === 'rec') toggleRec(b);
      else if (a === 'save') save(b);
    });
    function stopRec() { recOn = false; if (rec) try { rec.stop(); } catch (e) { /* */ } }
    function toggleRec(btn) {
      if (recOn) { stopRec(); btn.textContent = S.t('▶️ Folytatás'); btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('szk-recording'); return; }
      rec = new SR(); rec.lang = 'hu-HU'; rec.continuous = true; rec.interimResults = true;
      var it = box.querySelector('#nl-dint');
      rec.onresult = function (e) {
        var interim = '';
        for (var i = e.resultIndex; i < e.results.length; i++) {
          var r = e.results[i];
          if (r.isFinal) { ta.value = (ta.value ? ta.value.replace(/\s*$/, ', ') : '') + r[0].transcript.trim(); draftSet(ta.value); } else interim += r[0].transcript;
        }
        it.textContent = interim ? '🎙 ' + interim : '';
        if (!interim) parse();
      };
      var heard = false, errd = false, ores = rec.onresult;
      rec.onresult = function (e) { heard = true; if (errd) { errd = false; setMsg(box, 'nl-dm', ''); } return ores.call(this, e); };
      rec.onerror = function (e) { if (SR_FATAL[e.error]) recOn = false; if (e.error !== 'aborted' && (SR_FATAL[e.error] || !heard)) { errd = true; setMsg(box, 'nl-dm', srMsg(e.error)); } };
      rec.onend = function () {
        if (recOn && box.contains(btn) && t0 === tok) { try { rec.start(); } catch (e) { recOn = false; } }
        if (!recOn) { btn.textContent = ta.value ? S.t('▶️ Folytatás') : S.t('🎤 Hallgatás indítása'); btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('szk-recording'); it.textContent = ''; if (!heard && !errd) setMsg(box, 'nl-dm', srMsg('no-speech')); else if (!errd) setMsg(box, 'nl-dm', ''); }
      };
      srMicCheck(function (c) { errd = true; setMsg(box, 'nl-dm', srMsg(c)); });
      try { rec.start(); recOn = true; btn.textContent = S.t('⏸ Szünet'); btn.setAttribute('aria-pressed', 'true'); btn.classList.add('szk-recording'); setMsg(box, 'nl-dm', S.t('🎙 Hallgatlak… (név, utána a jegy)'), true); } catch (e) { setMsg(box, 'nl-dm', srMsg('start')); }
    }
    function save(btn) {
      var d = box.querySelector('#nl-dd').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(box, 'nl-dm', S.t('Add meg a dátumot.')); return; }
      var ok = rows.filter(function (r) { return r.stu && okRow(r); });
      gate(ok.length < rows.length, S.t('{n} hiányos sor (pl. nincs kiválasztva a diák) nem kerül mentésre. Így mented a többit ({m} jegy)?', { n: rows.length - ok.length, m: ok.length }), { ok: S.t('✔ Igen, a többit mentem'), cancel: S.t('Mégse – javítom') }).then(function (go) { if (go) save2(btn, d, ok); });
    }
    function save2(btn, d, ok) {
      var gr = ok.filter(function (r) { return r.t !== 'pt'; }).map(function (r) {
        var v = { class_id: c.id, subject_id: sid, student_id: r.stu.id, kind: 'evkozi', date: d, category: r.cat, weight: isPont(r.v) ? 100 : r.w, topic: null };
        if (r.t === 'g') v.value = +r.v; else v.text_grade = r.v; return v;
      }), pl = ok.filter(function (r) { return r.t === 'pt'; });
      var dups = api.gs ? gr.filter(function (g) { return !isPont(g.text_grade); }).map(function (g) { return [ctx.stu[g.student_id] ? ctx.stu[g.student_id].full_name : '?', dupOf(api.gs(), g.student_id, d, g.category)]; }).filter(function (x) { return x[1].length; }) : [];
      dupAsk(dups, d).then(function (yes) { if (yes) save3(btn, d, gr, pl); });
    }
    function save3(btn, d, gr, pl) {
      stopRec(); busy(btn, true); setMsg(box, 'nl-dm', S.t('Mentés…'), true);
      var made = [], madeP = [];
      (gr.length ? q(sb.from('naplo_grades').insert(gr).select(GSEL)) : Promise.resolve([])).then(function (x) {
        made = x || []; if (made.length !== gr.length) throw { code: '42501' };
        return pl.reduce(function (p, r) {
          return p.then(function () { var def = ptDefIn({ pts: ptDefs }, r.v); return ptAdd({ class_id: c.id, student_id: r.stu.id, subject_id: sid, point_key: r.v, date: d, private: !(def && def.v) }).then(function (y) { madeP.push(y); }); });
        }, Promise.resolve());
      }).then(function () {
        busy(btn, false); draftSet(''); ta.value = ''; rows = []; paint([]);
        setMsg(box, 'nl-dm', S.t('✔ Felkerült: {n} jegy{p}.', { n: made.length, p: madeP.length ? ' + ' + S.t('{n} pont', { n: madeP.length }) : '' }), true);
        api.add(made, madeP);
        var ids = made.map(function (g) { return g.id; });
        undoBar(S.t('✔ {n} felmondott jegy mentve.', { n: made.length + madeP.length }), function () {
          return (ids.length ? q(sb.from('naplo_grades').delete().in('id', ids).select('id')) : Promise.resolve([])).then(function () { return madeP.reduce(function (p, r) { return p.then(function () { return ptDel(r); }); }, Promise.resolve()); });
        }, function () { api.remove(ids, madeP); });
      }).catch(function (e) {
        busy(btn, false);
        var m = String((e && e.message) || '');
        setMsg(box, 'nl-dm', (/evfolyam_szabaly/.test(m) ? S.t('Valamelyik jegy nem felel meg az évfolyam értékelési szabályának – javítsd a pirossal jelölt sort.') : errText(e)) + ' ' + S.t('(Az előnézet és a szöveg megmaradt – próbáld újra.)'));
        if (made.length) { api.add(made, madeP); rows = rows.filter(function (r) { return !made.some(function (g) { return g.student_id === r.stu.id && (g.value ? String(g.value) === r.v : g.text_grade === r.v); }); }); paint(); }
      });
    }
    if (dr && dr.txt) parse();
    ta.focus();
    return { parse: parse };
  }

  /* ================= 📝 több diák egyszerre (gyors-beíró sáv a Jegyek fülön) =================
   * Diákonként egy kis mező: 1–5, vagy szöveges skálán KT / JT / MT / FSZ (kiv / jó / mgf / gyt / nfm), 1. évfolyamon a sorszám
   * is (1 = KT …), P / F = piros / fekete pont. Tab / Enter a következő diákra lép, üres mező = nincs jegy. Felül közös típus,
   * súly, dátum, megjegyzés; egyetlen mentés (egy kötegben), utána 10 mp-es visszavonás. */
  function qParse(raw, o) {
    var v = nrmName(String(raw || '')).replace(/[\s.\-]+/g, ''); if (!v) return null;
    if (/^[1-5]$/.test(v) && !o.textOnly) return { value: +v };
    var opts = o.sc.map(function (t) { return t[0]; }).concat(o.pts ? ['piros_pont', 'fekete_pont'] : []);
    if (/^[1-9]$/.test(v) && o.textOnly && opts[+v - 1]) return { text_grade: opts[+v - 1] };
    var M = { kt: 'kivalo', jt: 'jol', mt: 'megfelelt', fsz: 'felzarkozas', k: 'kivalo', j: 'jol', m: 'megfelelt', kiv: 'm_kiv', jo: 'm_jo', mgf: 'm_mgf', gyt: 'm_gyt', nfm: 'm_nfm', p: 'piros_pont', piros: 'piros_pont', f: o.pts ? 'fekete_pont' : 'felzarkozas', fekete: 'fekete_pont' };
    /* a sablonban átírt rövidítések (pl. „KT” helyett „K”) is */
    if (o.d) o.sc.forEach(function (t) { var a = nrmName(tgShort(t[0], o.d)).replace(/[\s.\-]+/g, ''); if (a && !M[a]) M[a] = t[0]; });
    var k = M[v]; if (!k) return false;
    if (k === 'm_nfm' && o.sc === TEXTG5_4) return false;
    if (isMsc(o.sc) && !isM5(k) && !isPont(k)) k = { kivalo: 'm_kiv', jol: 'm_jo', megfelelt: 'm_mgf', felzarkozas: o.sc === TEXTG5_4 ? 'm_gyt' : 'm_nfm' }[k];
    if (!isMsc(o.sc) && isM5(k)) k = { m_kiv: 'kivalo', m_jo: 'jol', m_mgf: 'megfelelt', m_gyt: 'felzarkozas', m_nfm: 'felzarkozas' }[k];
    if (isPont(k) && !o.pts) return false;
    return { text_grade: k };
  }
  function gQuick(box, api) {
    var ctx = api.ctx, c = ctx.cls, sid = api.sid, TD = tplSub(sid), textOnly = gRule(c, 'evkozi') === 'text', pts = gPonts(c, 'evkozi'), sc = scaleOf(sid);
    var o = { textOnly: textOnly, pts: pts, sc: sc, d: TD }, list = stuFor(ctx, sid), cat0 = catFirst(TD, gradeYear(c) === 1 ? 'orai' : 'felelet'), dirty = false;
    var keys = textOnly ? S.t('1–{n} = {l}', { n: sc.length + (pts ? 2 : 0), l: sc.map(function (t) { return tgShort(t[0], TD); }).concat(pts ? ['🔴', '⚫'] : []).join(', ') }) + ' · ' + S.t('vagy betűvel: {l}', { l: sc.map(function (t) { return tgShort(t[0], TD); }).join(', ') + (pts ? ', P, F' : '') })
      : S.t('1–5, vagy szöveges: {l}', { l: sc.map(function (t) { return t[2]; }).join(', ') });
    box.innerHTML = '<section class="card pad nl-quick" aria-labelledby="nl-qh"><div class="nl-dicthd"><h3 id="nl-qh">' + S.t('📝 Több diák egyszerre – {s}', { s: esc(ctx.sub[sid].name) }) + '</h3><button type="button" class="nl-undox" data-q="x" aria-label="' + esc(S.t('Bezárás')) + '">✕</button></div>' +
      '<div class="nl-ghead nl-qhead"><label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-qd" value="' + today() + '"></label>' +
      '<label class="nl-f"><span>' + S.t('Típus') + '</span><select id="nl-qc">' + catOpts(TD, cat0) + '</select></label>' +
      '<label class="nl-f"><span>' + S.t('Súly') + '</span><select id="nl-qw">' + wtOpts(TD, TD.cats[cat0].w) + '</select></label>' +
      '<label class="nl-f"><span>' + S.t('Megjegyzés (mindegyikhez)') + '</span><input id="nl-qt" maxlength="200" placeholder="' + esc(S.t('pl. 3. lecke')) + '"></label></div>' +
      '<p class="muted nl-hint">' + esc(S.t('⌨️ Írd be a jegyet a diák neve mellé: {k}. Tab vagy Enter: következő diák. Üres mező = nincs jegy.', { k: keys })) + '</p>' +
      '<ol class="nl-qlist">' + list.map(function (s) { return '<li data-sid="' + s.id + '"><label for="nl-q-' + s.id + '">' + esc(s.full_name) + (api.gs ? '<span class="nl-qold">' + oldChips(api.gs().filter(function (g) { return g.student_id === s.id && inPeriod(g, api.f, c); }), 8) + '</span>' : '') + '<small class="nl-qdup"></small></label><input id="nl-q-' + s.id + '" class="nl-qin" maxlength="6" autocomplete="off" spellcheck="false" autocapitalize="characters"><span class="nl-qpv" aria-hidden="true"></span></li>'; }).join('') + '</ol>' +
      '<p class="row nl-dsave"><button type="button" class="btn primary nl-big" data-q="save" disabled>' + S.t('💾 Mentés (0 jegy)') + '</button> <button type="button" class="btn" data-q="clr">' + S.t('Mezők ürítése') + '</button></p>' + msgBox('nl-qm') + '</section>';
    function vals() {
      var out = [], bad = 0;
      [].forEach.call(box.querySelectorAll('.nl-qlist li'), function (li) { var r = qParse(li.querySelector('input').value, o); if (r === false) bad++; else if (r) out.push([li.getAttribute('data-sid'), r]); });
      return { out: out, bad: bad };
    }
    function pvOne(li) {
      var inp = li.querySelector('input'), r = qParse(inp.value, o), pvx = li.querySelector('.nl-qpv');
      inp.classList.toggle('bad', r === false); inp.setAttribute('aria-invalid', r === false ? 'true' : 'false');
      var dl = api.gs ? dupOf(api.gs(), li.getAttribute('data-sid'), box.querySelector('#nl-qd').value, box.querySelector('#nl-qc').value) : [], dx = li.querySelector('.nl-qdup');
      if (dx) { dx.textContent = dl.length ? '⚠️ ' + dupTxt(dl, box.querySelector('#nl-qd').value) : ''; li.classList.toggle('nl-qdupr', !!dl.length); }
      pvx.innerHTML = r ? gChip(Object.assign({ kind: 'evkozi', category: box.querySelector('#nl-qc').value, weight: +box.querySelector('#nl-qw').value, date: today(), subject_id: sid, class_id: c.id, created_by: me.id }, r), false) : r === false ? '<small class="nl-qbad">' + (sc === TEXTG5_4 && /^nfm|nemfeleltmeg$/.test(nrmName(inp.value).replace(/[\s.\-]+/g, '')) ? S.t('1. évfolyamon nincs nfm') : S.t('?')) + '</small>' : '';
    }
    /* a doboz (#nl-gtool) közös a 🎤 felmondással: ha már az van benne, ezek a figyelők ne fussanak */
    function sum() { var v = vals(), b = box.querySelector('[data-q="save"]'); if (!b) return; b.disabled = !v.out.length || v.bad > 0; b.textContent = S.t('💾 Mentés ({n} jegy)', { n: v.out.length }) + (v.bad ? ' – ' + S.t('{n} hibás mező', { n: v.bad }) : ''); }
    box.addEventListener('input', function (ev) { if (!box.querySelector('.nl-quick')) return; var li = ev.target.closest && ev.target.closest('.nl-qlist li'); if (li) pvOne(li); dirty = true; sum(); });
    box.addEventListener('change', function (ev) {
      if (ev.target.id === 'nl-qc') { var w = TD.cats[ev.target.value].w, ws = box.querySelector('#nl-qw'); ws.innerHTML = wtOpts(TD, w); ws.value = String(w); }
      if (ev.target.id === 'nl-qc' || ev.target.id === 'nl-qw' || ev.target.id === 'nl-qd') [].forEach.call(box.querySelectorAll('.nl-qlist li'), pvOne);
    });
    box.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' || !ev.target.classList || !ev.target.classList.contains('nl-qin')) return;
      ev.preventDefault(); var li = ev.target.closest('li').nextElementSibling;
      if (li) li.querySelector('input').focus(); else { var b = box.querySelector('[data-q="save"]'); if (!b.disabled) b.focus(); }
    });
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-q]'); if (!b) return;
      var a = b.getAttribute('data-q');
      if (a === 'x') { gate(!!(dirty && vals().out.length), S.t('A beírt jegyeket nem mentetted. Elveted?'), { ok: S.t('🗑 Igen, elvetem') }).then(function (go) { if (go) { box.innerHTML = ''; if (api.closed) api.closed(); } }); }
      else if (a === 'clr') { [].forEach.call(box.querySelectorAll('.nl-qin'), function (x) { x.value = ''; }); [].forEach.call(box.querySelectorAll('.nl-qlist li'), pvOne); sum(); dirty = false; }
      else if (a === 'save') save(b);
    });
    function save(btn) {
      var d = box.querySelector('#nl-qd').value, v = vals();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(box, 'nl-qm', S.t('Add meg a dátumot.')); return; }
      if (v.bad) { setMsg(box, 'nl-qm', S.t('Javítsd a pirossal jelölt mezőket.')); return; }
      var cat = box.querySelector('#nl-qc').value, w = +box.querySelector('#nl-qw').value, tp = clean(box.querySelector('#nl-qt').value, 200) || null;
      var gr = v.out.map(function (x) { return Object.assign({ class_id: c.id, subject_id: sid, student_id: x[0], kind: 'evkozi', date: d, category: cat, weight: x[1].text_grade && isPont(x[1].text_grade) ? 100 : w, topic: tp }, x[1]); });
      var dups = api.gs ? gr.filter(function (g) { return !isPont(g.text_grade); }).map(function (g) { return [ctx.stu[g.student_id] ? ctx.stu[g.student_id].full_name : '?', dupOf(api.gs(), g.student_id, d, cat)]; }).filter(function (x) { return x[1].length; }) : [];
      dupAsk(dups, d).then(function (ok) { if (ok) save3(btn, gr); });
    }
    function save3(btn, gr) {
      busy(btn, true); setMsg(box, 'nl-qm', S.t('Mentés…'), true);
      q(sb.from('naplo_grades').insert(gr).select(GSEL)).then(function (x) {
        x = x || []; if (x.length !== gr.length) throw { code: '42501' };
        dirty = false; busy(btn, false);
        [].forEach.call(box.querySelectorAll('.nl-qin'), function (i) { i.value = ''; }); [].forEach.call(box.querySelectorAll('.nl-qlist li'), pvOne); sum();
        setMsg(box, 'nl-qm', S.t('✔ Mentve: {n} jegy.', { n: x.length }), true);
        api.add(x, []);
        var ids = x.map(function (g) { return g.id; });
        undoBar(S.t('✔ {n} jegy mentve (több diák egyszerre).', { n: ids.length }), function () { return q(sb.from('naplo_grades').delete().in('id', ids).select('id')); }, function () { api.remove(ids, []); });
      }, function (e) { busy(btn, false); setMsg(box, 'nl-qm', errText(e) + ' ' + S.t('(A beírt jegyek megmaradtak – próbáld újra.)')); });
    }
    api.qguard = function () { return dirty && !!box.querySelector('.nl-qin') && vals().out.length > 0; };
    var f = box.querySelector('.nl-qin'); if (f) f.focus();
  }
  /* ↕️ sűrű nézet (a betűmérettől függetlenül tömörebb elrendezés; a böngésző megjegyzi) */
  function denseOn() { return !!S.store.get('naplo.suru', false); }
  function denseTg(id) { return '<label class="nl-chk nl-densetg"><input type="checkbox" id="' + id + '"' + (denseOn() ? ' checked' : '') + '> <span>' + S.t('↕️ Sűrű nézet') + '</span></label>'; }
  function denseBind(main, id) {
    main.classList.toggle('nl-dense', denseOn());
    var x = main.querySelector('#' + id); if (x) x.addEventListener('change', function () { S.store.set('naplo.suru', x.checked); main.classList.toggle('nl-dense', x.checked); });
  }
  /* a szövegdoboz gépeléskor nő (alapból kicsi) */
  function autoGrow(el) { if (!el || el.tagName !== 'TEXTAREA') return; el.style.height = 'auto'; el.style.height = Math.min(600, el.scrollHeight + 2) + 'px'; }

  var lastRoute = null;
  /* 🔄 egy másik lapon elmentett sablon: a nyitott napló-oldal újrarajzolódik (újratöltés nélkül, a görgetés megmarad) –
   * kivéve, ha itt épp mentetlen változás van (akkor nem dobjuk el, a következő lapváltáskor úgyis frissül) */
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('storage', function (ev) {
    if (!ev || ev.key !== 'tudasmuhely.naplo.tplrev' || !lastRoute || !/^#\/naplo/.test(location.hash || '')) return;
    if (guard && guard()) return;
    if (lastRoute.seg[0] === 'sablonok' && lastRoute.seg[1]) return;
    if (!lastRoute.main.isConnected) return;
    var y = window.scrollY;
    Object.keys(TPLCLS).forEach(function (k) { delete TPLCLS[k]; });
    var m = lastRoute.main, n = 0;
    route(m, lastRoute.seg, lastRoute.params);
    (function back() { if (++n > 40) return; if (m.querySelector('.lazy-wait')) { setTimeout(back, 100); return; } window.scrollTo(0, y); })();
  });
  function route(main, seg, params) {
    var my = ++tok;
    lastRoute = { main: main, seg: seg, params: params || {} };
    if (main && main.classList) main.classList.remove('nl-dense');
    guard = null;
    /* másik osztályra / gyermekre / a kezdőlapra lépve a régi sáv ne maradjon fent a betöltés alatt */
    if (S.sectionNavCtx && S.sectionNavCtx() !== null && S.sectionNavCtx() !== navCtx(seg)) S.clearSectionNav();
    if (params && /^[A-Za-z0-9-]{12,16}$/.test(params.kod || '')) S.store.set('naplo.kod', params.kod);
    params = params || {};
    /* 🎨 sablonok: internet / belépés nélkül is (helyben tárolva) */
    if (seg[0] === 'sablonok' && !online()) { pageTpl(main, seg, params); return; }
    if (!online()) { main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' + notice() + offlineCard(); return; }
    main.innerHTML = crumbs() + loading();
    loadLib(function (err) {
      if (my !== tok) return;
      if (err && seg[0] === 'sablonok') { pageTpl(main, seg, params); return; }
      if (err) { main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' + offlineCard(); return; }
      start().then(function () {
        if (my !== tok) return;
        inboxKick();
        if (seg[0] === 'jelszo') { pagePassword(main); return; }
        if (!me && seg[0] === 'sablonok' && !params.kod) { pageTpl(main, seg, params); return; }
        if (!me) { authBack = seg[0] === 'uzenet' ? ['uzenet'] : seg[0] === 'sablonok' ? ['sablonok'] : []; pageAuth(main, params); return; }
        return loadProfile().then(function (p) {
          if (my !== tok) return;
          if (!p) { pageName(main); return; }
          if (seg[0] === 'admin') { pageAdmin(main, params); return; }
          if (seg[0] === 'uzenet') { pageUzenet(main, params); return; }
          if (seg[0] === 'sablonok') { pageTpl(main, seg, params); return; }
          if (seg[0] === 'muveletek') { pageOps(main, params); return; }
          if (seg[0] === 'o' && UUID.test(seg[1] || '')) {
            return loadClass(seg[1]).then(function (ctx) {
              if (my !== tok) return;
              if (!ctx || !ctx.isTeacher) { main.innerHTML = crumbs([[S.t('Osztály')]]) + '<p class="card pad">' + S.t('Ez az osztály nem található, vagy nem vagy a tanára.') + ' <a href="#/naplo">' + S.t('Vissza') + '</a></p>'; return; }
              var t = seg[2] || 'orak';
              if (t === 'ora' && seg[3] && (seg[3] === 'uj' || UUID.test(seg[3]))) pageLesson(main, ctx, seg[3], params);
              else if (t === 'elo' && UUID.test(seg[3] || '')) pageLive(main, ctx, seg[3], params);
              else if (t === 'diak' && UUID.test(seg[3] || '')) pageStudentT(main, ctx, seg[3], params, seg);
              else if (t === 'jegy' && seg[3] && (seg[3] === 'uj' || seg[3] === 'felevi' || seg[3] === 'evvegi' || UUID.test(seg[3]))) pageColumn(main, ctx, seg[3], params);
              else if (t === 'jegyek') tabGrades(main, ctx, params);
              else if (t === 'uzenetek') tabMessages(main, ctx, params);
              else if (t === 'uzenet' && seg[3] === 'uj') pageComposeT(main, ctx, params);
              else if (t === 'uzenet' && UUID.test(seg[3] || '')) pageThreadT(main, ctx, seg[3], params, seg);
              else if (t === 'igazolasok') tabExcuses(main, ctx, params);
              else if (t === 'atlagok') tabAverages(main, ctx, params);
              else if (t === 'ertekeles') tabEvals(main, ctx, params);
              else if (t === 'naptar') tabCalendar(main, ctx, params);
              else if (t === 'esemeny' && seg[3] && (seg[3] === 'uj' || UUID.test(seg[3]))) pageEvent(main, ctx, seg[3], params);
              else if (t === 'kimutatas') tabStats(main, ctx, params);
              else if (t === 'diakok') tabStudents(main, ctx);
              else if (t === 'tantargyak') tabSubjects(main, ctx);
              else if (t === 'tanarok') tabTeachers(main, ctx);
              else if (t === 'osszesito') tabMonthly(main, ctx, params);
              else if (t === 'naplo') tabAudit(main, ctx, params);
              else if (t === 'beallitas') tabSettings(main, ctx, params);
              else tabLessons(main, ctx, params);
              liveTabBadge(main, ctx.cls.id);
            });
          }
          if (seg[0] === 'd' && UUID.test(seg[1] || '')) {
            if (seg[2] === 'uzenetek') pageKidMsgs(main, seg[1], params, seg);
            else if (seg[2] === 'uzenet' && seg[3] === 'uj') pageKidCompose(main, seg[1], params);
            else if (seg[2] === 'uzenet' && UUID.test(seg[3] || '')) pageKidThread(main, seg[1], seg[3], params, seg);
            else if (seg[2] === 'igazolasok') pageKidExc(main, seg[1], params, seg);
            else if (seg[2] === 'naptar') pageKidCal(main, seg[1], params, seg);
            else pageParent(main, seg[1], params, seg);
            return;
          }
          return loadMine().then(function (m) { if (my === tok) pageHome(main, params, m); });
        });
      }).catch(function (e) {
        if (my !== tok) return;
        main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1><div class="card pad nl-warn"><p>' + esc(errText(e)) + '</p><p><button type="button" class="btn" id="nl-retry">' + S.t('↻ Újra') + '</button></p></div>';
        var b = main.querySelector('#nl-retry'); if (b) b.addEventListener('click', function () { route(main, seg, params); });
      });
    });
  }

  S.addRoute('naplo', { title: S.t('Tanári napló'), nav: '', page: function (main, rest, params) {
    tabsWatch(main);
    route(main, (rest || []).slice(0, 4), params || {});
    return true;
  } });
})();
