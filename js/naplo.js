/* MiTudi – 📒 Tanári napló (#/naplo): a tanár KIEGÉSZÍTŐ naplója a hivatalos (KRÉTA) napló mellett.
 * 1–2. kör: e-mailes fiók, szerepek (osztályfőnök, szaktanár, szülő, diák), meghívókódok; órák rögzítése jelenléttel és
 * feljegyzésekkel, utólagos szerkesztés módosítási naplóval, diáklap (idővonal + összesítő), havi mulasztási összesítő,
 * CSV-export, szülői / diák nézet (csak olvasás).
 * 3. kör (supabase/naplo-2.sql): jegyek és átlagok – tanári rács tantárgyanként (gyors beírás, közös jegy az egész
 * osztálynak, súly, típus, súlyozott átlag, javasolt félévi jegy határesettel, jegyeloszlás), félévi / év végi jegy,
 * osztály-áttekintés (diák × tantárgy átlagmátrix, bukásveszély, trend), a diák / szülő jegynézete „mi kell a jobb
 * jegyhez” kalkulátorral, CSV-export.
 *
 * Útvonalak:
 *   #/naplo                       belépés / regisztráció, illetve a kezdőlap (osztályaim, gyermekeim, kód beváltása)
 *   #/naplo/jelszo                új jelszó (a jelszó-visszaállító levél linkje ide hoz)
 *   #/naplo/o/<osztály>[/fül]     osztály: orak · jegyek · atlagok · diakok · tantargyak · tanarok · osszesito · naplo · beallitas
 *   #/naplo/o/<osztály>/jegy/<oszlop|uj|felevi|evvegi>?t=<tantárgy>   közös jegy az egész osztálynak / félévi / év végi jegyek
 *   #/naplo/o/<osztály>/ora/<óra|uj>   óra rögzítése / szerkesztése
 *   #/naplo/o/<osztály>/diak/<diák>[?nezet=jegyek]    diáklap (tanárnak)
 *   #/naplo/d/<diák>[?nezet=jegyek]              szülői / diák nézet (csak olvasás)
 *
 * Adatbázis: supabase/naplo.sql (szigorú RLS: a jogosultságot az adatbázis ellenőrzi; a kliens csak a gombokat rejti el).
 * Supabase-kapcsolat: SAJÁT kliens, saját tárolókulccsal ('mitudi-naplo-auth') – a párbajszoba / osztályterem névtelen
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
    if (!a || !guard || !guard()) return;
    if (!confirm(S.t('Nem mentett változások vannak. Elveted őket?'))) { ev.preventDefault(); ev.stopPropagation(); return; }
    guard = null;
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
  var TABS = [['orak', S.t('🗓 Órák')], ['jegyek', S.t('🔢 Jegyek')], ['atlagok', S.t('📈 Átlagok')], ['diakok', S.t('👥 Diákok')], ['tantargyak', S.t('📚 Tantárgyak')], ['tanarok', S.t('👩‍🏫 Tanárok')],
    ['osszesito', S.t('📊 Havi összesítő')], ['naplo', S.t('🕘 Módosítások')], ['beallitas', S.t('⚙️ Beállítások')]];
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
  function notice() { return '<p class="nl-notice">ℹ️ ' + esc(NOTICE) + '</p>'; }
  function loading() { return '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Betöltés…') + '</div>'; }
  function msgBox(id) { return '<p class="nl-msg" id="' + id + '" role="alert" aria-live="polite"></p>'; }
  function setMsg(root, id, txt, ok) { var m = root.querySelector('#' + id); if (m) { m.textContent = txt || ''; m.className = 'nl-msg' + (ok ? ' ok' : txt ? ' bad' : ''); } }
  function busy(btn, on) { if (btn) { btn.disabled = !!on; btn.classList.toggle('nl-busy', !!on); } }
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
    if (/tul_sok_proba/.test(m)) return S.t('Túl sok hibás kód rövid idő alatt – próbáld újra egy óra múlva.');
    if (/tul_sok_osztaly/.test(m)) return S.t('Legfeljebb 30 saját osztályod lehet. Törölj vagy archiválj egy régit.');
    if (/tul_sok_diak/.test(m)) return S.t('Egy osztályban legfeljebb 80 diák lehet.');
    if (/tul_sok_tantargy/.test(m)) return S.t('Egy osztálynak legfeljebb 40 tantárgya lehet.');
    if (/tul_sok_jegy/.test(m)) return S.t('Túl sok jegy ebben a tantárgyban (diákonként legfeljebb 400, tantárgyanként legfeljebb 300 közös jegy).');
    if (/hibas_adat/.test(m) || c === '22P02' || c === '22007' || c === '22008') return S.t('Valamelyik adat formája hibás (pl. dátum vagy jegy). Ellenőrizd, és próbáld újra.');
    if (/tul_sok_kod/.test(m)) return S.t('Túl sok aktív meghívókód van ebben az osztályban – vonj vissza néhányat.');
    if (/archivalt/.test(m)) return S.t('Az osztály archivált: csak olvasható. A Beállításokban visszaállíthatod.');
    if (/nincs_profil/.test(m)) return S.t('Előbb add meg a neved.');
    if (/nincs_diak/.test(m)) return S.t('Ez a diák nincs ebben az osztályban.');
    if (/nincs_munkamenet|jwt|not authenticated/i.test(m)) return S.t('Lejárt a belépésed. Lépj be újra.');
    if (c === '23505' || /duplicate key/i.test(m)) return ctx === 'ora' ? S.t('Erre a napra, óraszámra és tantárgyra már van rögzített óra. Nyisd meg azt, és módosítsd.') : S.t('Ilyen név már van.');
    if (c === '23503' || /foreign key/i.test(m)) return ctx === 'tantargy' ? S.t('Ennek a tantárgynak már vannak órái vagy jegyei, ezért nem törölhető.') : S.t('Az adat időközben megváltozott. Töltsd újra az oldalt.');
    if (c === '23514' || /check constraint/i.test(m)) return S.t('Valamelyik mező értéke nem megengedett (pl. túl hosszú szöveg).');
    if (c === '42501' || /nincs_jog|row-level security|permission denied/i.test(m)) return S.t('Ehhez nincs jogosultságod.');
    if (c === 'PGRST202' || c === '42P01' || c === '42883' || /could not find the (function|table)|does not exist/i.test(m)) return /naplo_grade/.test(m) ? S.t('A jegyek adatbázisa még nincs beállítva a szerveren (supabase/naplo-2.sql).') : S.t('A napló adatbázisa még nincs beállítva a szerveren (supabase/naplo.sql).');
    return S.t('Hiba történt: ') + m;
  }
  function q(p) { return p.then(function (r) { if (r && r.error) throw r.error; return r ? r.data : null; }); }
  function csvDownload(name, rows) {
    var txt = '\ufeff' + rows.map(function (r) {
      return r.map(function (v) { v = v == null ? '' : String(v); return /[";\n\r]/.test(v) || /^[=+\-@]/.test(v) ? '"' + v.replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"' : v; }).join(';');
    }).join('\r\n');
    var blob = new Blob([txt], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
  }
  function fileSafe(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'naplo'; }

  /* ================= kapcsolat ================= */
  function loadLib(cb) {
    if (sb) { cb(null); return; }
    if (!online()) { cb('offline'); return; }
    libWait.push(cb);
    if (libState === 1) return;
    libState = 1;
    function done(err) { libState = err ? 0 : 2; var w = libWait; libWait = []; w.forEach(function (f) { f(err); }); }
    function make() {
      try {
        sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: AUTH_KEY } });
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
  function pageAuth(main, params) {
    var mode = params && params.mod === 'reg' ? 'reg' : 'login';
    main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' +
      '<p class="lead">' + S.t('Modern, gyors napló tanároknak: órák rögzítése egy kattintásos jelenléttel, feljegyzések (felszerelés, házi feladat, dicséret …) megjegyzéssel, diákonkénti idővonal és összesítő, havi mulasztási kimutatás, jegyek súlyozott átlaggal. A szülők és a diákok meghívókóddal csak a saját adataikat látják.') + '</p>' + notice() +
      (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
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
          me = r.data.user; prof = null; route(main, [], params || {});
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
  function pageHome(main, params, my) {
    var myT = {};
    (my.teach || []).forEach(function (t) { myT[t.class_id] = t.role; });
    var cls = (my.classes || []).slice().sort(function (a, b) { return huSort(a.name, b.name); });
    var tcls = cls.filter(function (c) { return myT[c.id]; }), cmap = {};
    cls.forEach(function (c) { cmap[c.id] = c; });
    var smap = {}; (my.students || []).forEach(function (s) { smap[s.id] = s; });
    /* a meghívó linkjéből (#/naplo?kod=…) jövő kód a regisztráció / e-mail-megerősítés után is megmarad */
    var code = clean((params && params.kod) || S.store.get('naplo.kod', ''), 20).toUpperCase().replace(/[^A-Z0-9-]/g, '');
    main.innerHTML = crumbs() + '<div class="nl-top"><h1>' + S.t('📒 Tanári napló') + '</h1><div class="nl-me"><span>👤 <b>' + esc(prof.display_name) + '</b> <small class="muted">' + esc(me.email || '') + '</small></span>' +
      '<button type="button" class="btn" id="nl-out">' + S.t('🚪 Kijelentkezés') + '</button></div></div>' + notice() +
      (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
      '<div class="nl-home">' +
      '<section class="card pad"><h2>' + S.t('👩‍🏫 Osztályaim') + '</h2>' + (tcls.length ? '<ul class="nl-list">' + tcls.map(function (c) {
        return '<li><a class="nl-cls" href="#/naplo/o/' + c.id + '"><b>' + esc(c.name) + '</b> <small class="muted">' + esc([c.school_year, c.school].filter(Boolean).join(' · ')) + '</small></a> ' +
          '<span class="badge ' + (myT[c.id] === 'of' ? 'l1' : '') + '">' + (myT[c.id] === 'of' ? S.t('osztályfőnök') : S.t('szaktanár')) + '</span>' + (c.archived ? ' <span class="badge">' + S.t('archivált') + '</span>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nincs osztályod. Hozz létre egyet lent, vagy ha szaktanárként hívtak meg, írd be a kapott kódot.') + '</p>') + '</section>' +
      ((my.links || []).length ? '<section class="card pad"><h2>' + S.t('👪 Gyermekeim / saját naplóm') + '</h2><ul class="nl-list">' + my.links.map(function (k) {
        var s = smap[k.student_id], c = cmap[k.class_id];
        return '<li><a class="nl-cls" href="#/naplo/d/' + k.student_id + '"><b>' + esc(s ? s.full_name : '?') + '</b> <small class="muted">' + esc(c ? c.name : '') + '</small></a> <span class="badge">' + (k.kind === 'diak' ? S.t('saját') : S.t('szülő')) + '</span></li>';
      }).join('') + '</ul></section>' : '') +
      '<section class="card pad"><h2>' + S.t('🔑 Meghívókód beváltása') + '</h2><p class="muted">' + S.t('Szülő, diák vagy szaktanár vagy? Írd be a tanártól kapott 12 jegyű kódot.') + '</p>' +
      '<form id="nl-rf" class="nl-inline"><input id="nl-code" class="nl-codein" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="16" placeholder="ABCD-EFGH-JKLM" value="' + esc(code) + '" aria-label="' + esc(S.t('Meghívókód')) + '">' +
      '<button class="btn primary" type="submit">' + S.t('✔ Beváltás') + '</button></form>' + msgBox('nl-rm') + '</section>' +
      '<section class="card pad"><h2>' + S.t('➕ Új osztály (osztályfőnökként)') + '</h2>' +
      '<form id="nl-cf"><label class="nl-f"><span>' + S.t('Az osztály neve') + '</span><input id="nl-cn" maxlength="60" placeholder="' + esc(S.t('pl. 9.B')) + '"></label>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('Tanév') + '</span><input id="nl-cy" maxlength="9" value="' + esc(schoolYear()) + '" placeholder="2026/2027"></label>' +
      '<label class="nl-f"><span>' + S.t('Iskola (nem kötelező)') + '</span><input id="nl-cs" maxlength="120"></label></div>' +
      '<p><button class="btn primary" type="submit">' + S.t('➕ Létrehozás') + '</button></p></form>' + msgBox('nl-cm') + '</section>' +
      '<details class="card pad"><summary>' + S.t('👤 Fiókom') + '</summary>' +
      '<form id="nl-pnf" class="nl-inline"><input id="nl-pn" maxlength="80" value="' + esc(prof.display_name) + '" aria-label="' + esc(S.t('A neved')) + '"><button class="btn" type="submit">' + S.t('✔ Név mentése') + '</button></form>' + msgBox('nl-pnm') +
      '<p><a class="btn" href="#/naplo/jelszo">' + S.t('🔑 Jelszó módosítása') + '</a></p>' +
      '<p class="muted">' + S.t('Fióktörlés: írj nekünk (Kapcsolat oldal); a saját osztályaidat te magad is törölheted a Beállításokban.') + '</p></details>' +
      '</div>';
    flash = '';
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
        S.store.set('naplo.kod', '');
        flash = r.status === 'mar_kapcsolva' ? S.t('Ehhez már kapcsolódsz.') :
          r.kind === 'tanar' ? S.t('✔ Csatlakoztál szaktanárként: {c}. Vedd fel a tantárgyaidat a Tantárgyak fülön.', { c: r.class_name || '' }) :
          S.t('✔ Kapcsolódtál: {s} ({c}).', { s: r.student_name || '', c: r.class_name || '' });
        location.hash = r.kind === 'tanar' ? '#/naplo/o/' + r.class_id + (r.status === 'ok' ? '/tantargyak' : '') : '#/naplo/d/' + r.student_id;
      }, function (e) { busy(btn, false); setMsg(main, 'nl-rm', errText(e)); });
    });
    main.querySelector('#nl-cf').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-cn').value, 60), y = main.querySelector('#nl-cy').value.trim(), s = clean(main.querySelector('#nl-cs').value, 120), btn = main.querySelector('#nl-cf button');
      if (!n) { setMsg(main, 'nl-cm', S.t('Add meg az osztály nevét.')); return; }
      if (y && !/^\d{4}\/\d{4}$/.test(y)) { setMsg(main, 'nl-cm', S.t('A tanév formája: 2026/2027.')); return; }
      busy(btn, true);
      q(sb.rpc('naplo_class_create', { p_name: n, p_year: y || null, p_school: s || null })).then(function (id) {
        flash = S.t('✔ Kész! Most vedd fel a diákokat (egy sorba egy név).');
        location.hash = '#/naplo/o/' + id + '/diakok';
      }, function (e) { busy(btn, false); setMsg(main, 'nl-cm', errText(e)); });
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
  function loadMine() {
    return Promise.all([
      q(sb.from('naplo_teachers').select('class_id,role').eq('user_id', me.id)),
      q(sb.from('naplo_links').select('id,student_id,class_id,kind').eq('user_id', me.id)),
      q(sb.from('naplo_classes').select('id,name,school_year,school,archived,owner_id'))
    ]).then(function (r) {
      var links = r[1] || [], ids = links.map(function (k) { return k.student_id; });
      return (ids.length ? q(sb.from('naplo_students').select('id,full_name,class_id').in('id', ids)) : Promise.resolve([])).then(function (st) {
        return { teach: r[0] || [], links: links, classes: r[2] || [], students: st || [] };
      });
    });
  }

  /* ================= osztály: közös adatok ================= */
  function loadClass(cid) {
    return Promise.all([
      q(sb.from('naplo_classes').select('*').eq('id', cid).maybeSingle()),
      q(sb.from('naplo_subjects').select('id,name,teacher_id').eq('class_id', cid)),
      q(sb.from('naplo_students').select('id,full_name,active,created_at').eq('class_id', cid)),
      q(sb.from('naplo_teachers').select('user_id,role,joined_at').eq('class_id', cid))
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
        ctx.sub = {}; ctx.subjects.forEach(function (s) { ctx.sub[s.id] = s; });
        ctx.stu = {}; ctx.students.forEach(function (s) { ctx.stu[s.id] = s; });
        ctx.canWrite = function (sid) { var s = ctx.sub[sid]; return !c.archived && !!s && (ctx.owner || s.teacher_id === me.id); };
        ctx.writable = ctx.subjects.filter(function (s) { return ctx.canWrite(s.id); });
        return ctx;
      });
    });
  }
  function who(ctx, id) { return id ? (ctx.names[id] || S.t('(volt tanár)')) : '–'; }
  function classHead(ctx, tab, extra) {
    var c = ctx.cls;
    return crumbs([[c.name, '#/naplo/o/' + c.id]].concat(extra || [])) +
      '<div class="nl-top"><h1>📒 ' + esc(c.name) + ' <small class="muted">' + esc([c.school_year, c.school].filter(Boolean).join(' · ')) + '</small></h1>' +
      '<span class="badge ' + (ctx.owner ? 'l1' : '') + '">' + (ctx.owner ? S.t('osztályfőnök') : S.t('szaktanár')) + '</span>' + (c.archived ? ' <span class="badge l2">' + S.t('archivált – csak olvasható') + '</span>' : '') + '</div>' +
      (tab ? '<nav class="nl-tabs" aria-label="' + esc(S.t('Osztály menü')) + '">' + TABS.map(function (t) {
        return '<a class="chip' + (t[0] === tab ? ' on' : '') + '" href="#/naplo/o/' + c.id + '/' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</a>';
      }).join('') + '</nav>' : '') + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '');
  }

  /* ---------- 🗓 Órák ---------- */
  function tabLessons(main, ctx, params) {
    var c = ctx.cls, ym = /^\d{4}-\d{2}$/.test(params.ho || '') ? params.ho : today().slice(0, 7), fs = UUID.test(params.t || '') ? params.t : '';
    var rg = monthRange(ym);
    main.innerHTML = classHead(ctx, 'orak') +
      '<div class="nl-bar">' + (ctx.writable.length ? '<a class="btn primary nl-big" href="#/naplo/o/' + c.id + '/ora/uj">' + S.t('➕ Új óra rögzítése') + '</a>' :
        '<p class="muted">' + (c.archived ? S.t('Az osztály archivált.') : ctx.subjects.length ? S.t('Nincs olyan tantárgyad ebben az osztályban, amelyet te tanítasz. Vedd fel a Tantárgyak fülön.') : S.t('Először vegyél fel tantárgyat a Tantárgyak fülön.')) + '</p>') +
      '<label class="nl-f nl-sm"><span>' + S.t('Hónap') + '</span><input type="month" id="nl-ym" value="' + ym + '"></label>' +
      '<label class="nl-f nl-sm"><span>' + S.t('Tantárgy') + '</span><select id="nl-fs"><option value="">' + S.t('mind') + '</option>' + ctx.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === fs ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label></div>' +
      '<div id="nl-ll">' + loading() + '</div>';
    flash = '';
    function go() {
      var y = main.querySelector('#nl-ym').value, s = main.querySelector('#nl-fs').value;
      location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + encodeURIComponent(y || ym) + (s ? '&t=' + s : '');
    }
    main.querySelector('#nl-ym').addEventListener('change', go);
    main.querySelector('#nl-fs').addEventListener('change', go);
    var lq = sb.from('naplo_lessons').select('id,subject_id,date,period,topic,updated_at').eq('class_id', c.id).gte('date', rg[0]).lte('date', rg[1]);
    if (fs) lq = lq.eq('subject_id', fs);
    var t0 = tok;
    q(lq.order('date', { ascending: false }).order('period', { ascending: true })).then(function (ls) {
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
            '<li><a class="card nl-lesson" href="#/naplo/o/' + c.id + '/ora/' + l.id + '"><span class="nl-per">' + l.period + '.</span><span class="nl-lt"><b>' + esc(s ? s.name : '?') + '</b>' + (l.topic ? ' <span class="muted">– ' + esc(l.topic) + '</span>' : '') + '</span>' +
            '<span class="nl-cnt">' + (a.h ? '<span class="badge l3">' + S.t('{n} hiányzó', { n: a.h }) + '</span> ' : '') + (a.k ? '<span class="badge l2">' + S.t('{n} késő', { n: a.k }) + '</span> ' : '') + (nt[l.id] ? '<span class="badge">' + S.t('{n} feljegyzés', { n: nt[l.id] }) + '</span>' : '') + '</span></a></li>';
        }).join('') + '</ul>';
      });
    }).catch(function (e) { var box = main.querySelector('#nl-ll'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- óra rögzítése / szerkesztése ---------- */
  function pageLesson(main, ctx, lid, params) {
    var c = ctx.cls, isNew = lid === 'uj', t0 = tok;
    main.innerHTML = classHead(ctx, '', [[isNew ? S.t('Új óra') : S.t('Óra')]]) + loading();
    var pr = isNew ? Promise.resolve([null, [], []]) : Promise.all([
      q(sb.from('naplo_lessons').select('*').eq('id', lid).eq('class_id', c.id).maybeSingle()),
      q(sb.from('naplo_attendance').select('student_id,status,late_minutes,justification').eq('lesson_id', lid)),
      q(sb.from('naplo_notes').select('student_id,kind,body').eq('lesson_id', lid))
    ]);
    pr.then(function (r) {
      if (t0 !== tok) return;
      var L = r[0];
      if (!isNew && !L) { main.innerHTML = classHead(ctx, '', [[S.t('Óra')]]) + '<p class="card pad">' + S.t('Ez az óra nem található (lehet, hogy törölték).') + '</p>'; return; }
      var ro = L ? !ctx.canWrite(L.subject_id) : !ctx.writable.length;
      var att = {}, nts = {};
      (r[1] || []).forEach(function (a) { att[a.student_id] = { st: a.status, late: a.late_minutes, ju: a.justification }; });
      (r[2] || []).forEach(function (n) { (nts[n.student_id] = nts[n.student_id] || {})[n.kind] = n.body || ''; });
      var rows = ctx.students.filter(function (s) { return s.active || att[s.id] || nts[s.id]; });
      rows.forEach(function (s) { if (!att[s.id]) att[s.id] = { st: 'jelen', late: null, ju: null }; if (!nts[s.id]) nts[s.id] = {}; });
      var last = S.store.get('naplo.last', {}) || {};
      var subs = ro ? ctx.subjects : ctx.writable;
      var subj = L ? L.subject_id : (UUID.test(params.t || '') && ctx.canWrite(params.t) ? params.t : (last.c === c.id && ctx.canWrite(last.s) ? last.s : (subs[0] || {}).id));
      var date = L ? L.date : (/^\d{4}-\d{2}-\d{2}$/.test(params.nap || '') ? params.nap : today());
      var per = L ? L.period : Math.min(10, Math.max(1, +(params.ora || (last.c === c.id && last.d === date ? (+last.p || 0) + 1 : 1)) || 1));
      var dirty = false;
      function sumTxt() {
        var h = 0, k = 0, n = 0;
        rows.forEach(function (s) { var a = att[s.id]; if (a.st === 'hianyzik') h++; else if (a.st === 'keses') k++; n += Object.keys(nts[s.id]).length; });
        return S.t('{p} jelen · {h} hiányzik · {k} késik · {n} feljegyzés', { p: rows.length - h - k, h: h, k: k, n: n });
      }
      function rowHtml(s) {
        var a = att[s.id], nt = nts[s.id], dis = ro ? ' disabled' : '';
        return '<li class="nl-row st-' + a.st + '" data-sid="' + s.id + '"><div class="nl-rn"><b>' + esc(s.full_name) + '</b>' + (s.active ? '' : ' <small class="muted">' + S.t('(már nem jár az osztályba)') + '</small>') + '</div>' +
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
      main.innerHTML = classHead(ctx, '', [[isNew ? S.t('Új óra') : huDate(L.date) + ' ' + L.period + '.']]) +
        '<h2 class="nl-h2">' + (isNew ? S.t('➕ Új óra rögzítése') : ro ? S.t('🗓 Óra (csak olvasható)') : S.t('✏️ Óra szerkesztése')) + '</h2>' + meta +
        (ro && L ? '<p class="nl-msg">' + S.t('Ezt az órát csak a tantárgy tanára és az osztályfőnök módosíthatja.') + '</p>' : '') +
        '<form id="nl-lf" class="card pad nl-lform" novalidate><div class="nl-lhead">' +
        '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-ld" value="' + date + '" required' + (ro ? ' disabled' : '') + '></label>' +
        '<label class="nl-f"><span>' + S.t('Óra') + '</span><select id="nl-lp"' + (ro ? ' disabled' : '') + '>' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return '<option value="' + i + '"' + (i === per ? ' selected' : '') + '>' + i + '.</option>'; }).join('') + '</select></label>' +
        '<label class="nl-f"><span>' + S.t('Tantárgy') + '</span><select id="nl-ls"' + (ro ? ' disabled' : '') + '>' + subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === subj ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
        '<label class="nl-f nl-wide"><span>' + S.t('Az óra témája (nem kötelező)') + '</span><input id="nl-lt" maxlength="200" value="' + esc(L && L.topic || '') + '"' + (ro ? ' disabled' : '') + '></label></div>' +
        (rows.length ? '' : '<p class="nl-msg bad">' + S.t('Az osztályban még nincs diák. Vedd fel őket a Diákok fülön.') + '</p>') +
        '<div class="nl-lbar"><span class="muted" id="nl-sum">' + sumTxt() + '</span>' + (ro ? '' : '<button type="button" class="btn" id="nl-all">' + S.t('✔ Mindenki jelen') + '</button>') + '</div>' +
        '<ul class="nl-rows">' + rows.map(rowHtml).join('') + '</ul>' +
        (ro ? '' : '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-sv">' + S.t('💾 Mentés') + '</button>' +
          (L ? '<button type="button" class="btn nl-danger" id="nl-del">' + S.t('🗑 Óra törlése') + '</button>' : '') + msgBox('nl-lm') + '</div>') +
        '</form>' + (L ? '<p><a class="chip" href="#/naplo/o/' + c.id + '/naplo?ora=' + L.id + '">' + S.t('🕘 Az óra módosításai') + '</a></p>' : '');
      flash = '';
      var form = main.querySelector('#nl-lf'), sum = main.querySelector('#nl-sum');
      if (ro) return;
      function upRow(li) {
        var sid = li.getAttribute('data-sid'), a = att[sid];
        li.className = 'nl-row st-' + a.st;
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
            if (nt[k] && !confirm(S.t('Törlöd ezt a feljegyzést a megjegyzésével együtt?'))) return;
            delete nt[k]; var el = box.querySelector('.nl-note[data-k="' + k + '"]'); if (el) box.removeChild(el);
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
        if (d > isoDate(new Date(Date.now() + 7 * 864e5)) && !confirm(S.t('A dátum a jövőben van ({d}). Biztosan így mented?', { d: huDate(d) }))) return;
        if (!s) { setMsg(main, 'nl-lm', S.t('Válassz tantárgyat.')); return; }
        var payload = { id: L ? L.id : null, class_id: c.id, subject_id: s, date: d, period: p, topic: clean(main.querySelector('#nl-lt').value, 200) || null, attendance: [], notes: [] };
        rows.forEach(function (st) {
          var a = att[st.id];
          payload.attendance.push({ student_id: st.id, status: a.st, late_minutes: a.st === 'keses' ? Math.max(1, Math.min(90, +a.late || 1)) : null, justification: a.st === 'jelen' ? null : (a.ju || 'varakozik') });
          Object.keys(nts[st.id]).forEach(function (k) { payload.notes.push({ student_id: st.id, kind: k, body: String(nts[st.id][k] || '').trim().slice(0, 500) }); });
        });
        busy(btn, true); setMsg(main, 'nl-lm', S.t('Mentés…'), true);
        q(sb.rpc('naplo_lesson_save', { p: payload })).then(function (id) {
          saved = true; dirty = false;
          S.store.set('naplo.last', { c: c.id, s: s, d: d, p: p });
          flash = S.t('✔ Mentve: {d}, {p}. óra – {s}.', { d: huDate(d), p: p, s: (ctx.sub[s] || {}).name || '' });
          location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + d.slice(0, 7);
        }, function (e) { busy(btn, false); setMsg(main, 'nl-lm', errText(e, 'ora') + ' ' + S.t('(A beírt adatok megmaradtak – próbáld újra.)')); });
      });
      var del = main.querySelector('#nl-del');
      if (del) del.addEventListener('click', function () {
        if (!confirm(S.t('Biztosan törlöd ezt az órát a jelenléttel és a feljegyzésekkel együtt? (A módosítási naplóban nyoma marad.)'))) return;
        busy(del, true);
        q(sb.from('naplo_lessons').delete().eq('id', L.id).select('id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          saved = true; flash = S.t('🗑 Az óra törölve.'); location.hash = '#/naplo/o/' + c.id + '/orak?ho=' + L.date.slice(0, 7);
        }).catch(function (e) { busy(del, false); setMsg(main, 'nl-lm', errText(e)); });
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '') + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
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
        '<p class="muted">' + S.t('Egy sorba egy nevet írj (pl. másold be egy táblázatból). A diákoknak nem kell fiók.') + '</p>' +
        '<textarea id="nl-names" rows="6" placeholder="' + esc(S.t('Abai Bence\nBakos Csilla\n…')) + '"></textarea>' +
        '<p><button type="button" class="btn primary" id="nl-addb">' + S.t('➕ Felvétel') + '</button></p>' + msgBox('nl-addm') + '</details>' : '') +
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
          ' <span class="badge' + (par ? ' l1' : '') + '">' + S.t('👪 {n} szülő', { n: par }) + '</span>' + (di ? ' <span class="badge l1">' + S.t('🎒 diákfiók') + '</span>' : '') +
          (iv.length ? ' <span class="badge l2">' + S.t('{n} aktív kód', { n: iv.length }) + '</span>' : '') + '</div>' +
          '<div class="row nl-sbtn"><a class="btn" href="#/naplo/o/' + c.id + '/diak/' + s.id + '">' + S.t('📄 Diáklap') + '</a>' +
          (own ? '<button type="button" class="btn" data-a="inv-szulo">' + S.t('👪 Szülői kód') + '</button><button type="button" class="btn" data-a="inv-diak">' + S.t('🎒 Diákkód') + '</button>' +
            '<details class="nl-more"><summary class="btn">' + S.t('⋯ Továbbiak') + '</summary><div class="nl-morebox">' +
            '<button type="button" class="btn" data-a="ren">' + S.t('✏️ Átnevezés') + '</button>' +
            '<button type="button" class="btn" data-a="act">' + (s.active ? S.t('🚪 Már nem jár ide') : S.t('↩ Újra az osztály tagja')) + '</button>' +
            (ks.length ? '<button type="button" class="btn" data-a="unl">' + S.t('🔗 Kapcsolatok bontása ({n})', { n: ks.length }) + '</button>' : '') +
            (iv.length ? '<button type="button" class="btn" data-a="rev">' + S.t('⛔ Aktív kódok visszavonása') + '</button>' : '') +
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
          var n = prompt(S.t('Új név:'), s.full_name); if (n == null) return; n = clean(n, 100);
          if (n.length < 2) return;
          q(sb.from('naplo_students').update({ full_name: n }).eq('id', sid)).then(reload, fail);
        } else if (a === 'act') {
          q(sb.from('naplo_students').update({ active: !s.active }).eq('id', sid)).then(reload, fail);
        } else if (a === 'unl') {
          if (!confirm(S.t('Bontod {n} összes szülői / diák kapcsolatát? Ők ezután nem látják az adatait (új kóddal újra kapcsolódhatnak).', { n: s.full_name }))) return;
          q(sb.from('naplo_links').delete().eq('student_id', sid)).then(reload, fail);
        } else if (a === 'rev') {
          q(sb.from('naplo_invites').update({ revoked: true }).eq('student_id', sid).eq('revoked', false)).then(reload, fail);
        } else if (a === 'del') {
          var x = prompt(S.t('A törlés VÉGLEGES: {n} minden jelenléti adata, feljegyzése, jegye és kapcsolata törlődik. Ha csak elment az osztályból, inkább a „Már nem jár ide” gombot használd.\n\nA megerősítéshez írd be a diák nevét:', { n: s.full_name }));
          if (x == null) return;
          if (clean(x, 100) !== s.full_name) { alert(S.t('A név nem egyezik – nem töröltem.')); return; }
          q(sb.from('naplo_students').delete().eq('id', sid)).then(function () { flash = S.t('🗑 {n} törölve.', { n: s.full_name }); reload(); }, fail);
        }
      });
    }).catch(function (e) { var box = main.querySelector('#nl-sl'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
    var addb = main.querySelector('#nl-addb');
    if (addb) addb.addEventListener('click', function () {
      var have = {}; ctx.students.forEach(function (s) { have[s.full_name.toLowerCase()] = 1; });
      var names = main.querySelector('#nl-names').value.split(/\r?\n|;/).map(function (x) { return clean(x.replace(/^\s*\d+[.)]\s*/, ''), 100); }).filter(function (x) { return x.length >= 2; });
      var uniq = [], seen = {}, dup = 0;
      names.forEach(function (n) { var k = n.toLowerCase(); if (have[k] || seen[k]) { dup++; return; } seen[k] = 1; uniq.push(n); });
      if (!uniq.length) { setMsg(main, 'nl-addm', dup ? S.t('Ezek a nevek már szerepelnek az osztályban.') : S.t('Írj be legalább egy nevet (legalább 2 betű).')); return; }
      if (ctx.students.length + uniq.length > 80) { setMsg(main, 'nl-addm', S.t('Egy osztályban legfeljebb 80 diák lehet.')); return; }
      busy(addb, true);
      q(sb.from('naplo_students').insert(uniq.map(function (n) { return { class_id: c.id, full_name: n }; }))).then(function () {
        flash = S.t('✔ {n} diák felvéve.', { n: uniq.length }) + (dup ? ' ' + S.t('({d} név már szerepelt, azokat kihagytam.)', { d: dup }) : '');
        route(main, ['o', c.id, 'diakok'], {});
      }, function (e) { busy(addb, false); setMsg(main, 'nl-addm', errText(e)); });
    });
  }

  /* ---------- 📚 Tantárgyak ---------- */
  function tabSubjects(main, ctx) {
    var c = ctx.cls, ro = c.archived;
    function tsel(id, val) {
      return '<select id="' + id + '">' + (ctx.owner ? '<option value="">' + S.t('(nincs kiosztva)') + '</option>' : '') + ctx.teachers.filter(function (t) { return ctx.owner || t.user_id === me.id; }).map(function (t) {
        return '<option value="' + t.user_id + '"' + (t.user_id === val ? ' selected' : '') + '>' + esc(who(ctx, t.user_id)) + '</option>';
      }).join('') + '</select>';
    }
    main.innerHTML = classHead(ctx, 'tantargyak') +
      '<p class="muted">' + S.t('Egy tantárgy óráit a tanára és az osztályfőnök írhatja. A szaktanár csak a saját tantárgyait látja szerkeszthetőnek.') + '</p>' +
      (ctx.subjects.length ? '<ul class="nl-slist" id="nl-subl">' + ctx.subjects.map(function (s) {
        var mine = ctx.owner || s.teacher_id === me.id;
        return '<li class="card nl-stu" data-id="' + s.id + '"><div class="nl-stop"><b>' + esc(s.name) + '</b> <span class="muted">– ' + (s.teacher_id ? esc(who(ctx, s.teacher_id)) : S.t('nincs tanár kiosztva')) + '</span></div>' +
          (mine && !ro ? '<div class="row nl-sbtn"><button type="button" class="btn" data-a="ren">' + S.t('✏️ Átnevezés') + '</button>' +
            (ctx.owner ? '<label class="nl-f nl-sm nl-inl"><span>' + S.t('Tanár') + '</span>' + tsel('nl-tt-' + s.id, s.teacher_id) + '</label>' : '') +
            '<button type="button" class="btn nl-danger" data-a="del">' + S.t('🗑 Törlés') + '</button></div>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="muted card pad">' + S.t('Még nincs tantárgy.') + '</p>') +
      (ro ? '' : '<form class="card pad" id="nl-sf"><h2>' + S.t('➕ Új tantárgy') + '</h2><div class="nl-two"><label class="nl-f"><span>' + S.t('Név') + '</span><input id="nl-sn" maxlength="60" placeholder="' + esc(S.t('pl. Matematika')) + '"></label>' +
        '<label class="nl-f"><span>' + S.t('Tanítja') + '</span>' + tsel('nl-st', me.id) + '</label></div><p><button class="btn primary" type="submit">' + S.t('➕ Hozzáadás') + '</button></p></form>') +
      msgBox('nl-sm');
    flash = '';
    function reload(m) { flash = m || ''; route(main, ['o', c.id, 'tantargyak'], {}); }
    var sf = main.querySelector('#nl-sf');
    if (sf) sf.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-sn').value, 60), t = main.querySelector('#nl-st').value || null;
      if (!n) { setMsg(main, 'nl-sm', S.t('Add meg a tantárgy nevét.')); return; }
      q(sb.from('naplo_subjects').insert({ class_id: c.id, name: n, teacher_id: t })).then(function () { reload(S.t('✔ {n} hozzáadva.', { n: n })); }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
    });
    var subl = main.querySelector('#nl-subl');
    if (subl) subl.addEventListener('change', function (ev) {
      var t = ev.target; if (!t.id || t.id.indexOf('nl-tt-') !== 0) return;
      q(sb.from('naplo_subjects').update({ teacher_id: t.value || null }).eq('id', t.id.slice(6))).then(function () { reload(S.t('✔ Tanár módosítva.')); }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
    });
    [].forEach.call(main.querySelectorAll('.nl-stu [data-a]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.closest('.nl-stu').getAttribute('data-id'), s = ctx.sub[id];
        if (b.getAttribute('data-a') === 'ren') {
          var n = prompt(S.t('Új név:'), s.name); if (n == null) return; n = clean(n, 60); if (!n) return;
          q(sb.from('naplo_subjects').update({ name: n }).eq('id', id)).then(function () { reload(); }, function (e) { setMsg(main, 'nl-sm', errText(e)); });
        } else {
          if (!confirm(S.t('Törlöd: {n}? (Csak akkor lehet, ha még nincs rögzített órája és jegye.)', { n: s.name }))) return;
          q(sb.from('naplo_subjects').delete().eq('id', id)).then(function () { reload(S.t('🗑 Törölve.')); }, function (e) { setMsg(main, 'nl-sm', errText(e, 'tantargy')); });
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
        '<p><button type="button" class="btn primary" id="nl-ti">' + S.t('✉️ Kód készítése') + '</button></p><div id="nl-tislot"></div><div id="nl-tinv"></div></section>' : '') + msgBox('nl-tm');
    flash = '';
    [].forEach.call(main.querySelectorAll('[data-a=rm]'), function (b) {
      b.addEventListener('click', function () {
        var u = b.closest('.nl-stu').getAttribute('data-u'), self = u === me.id;
        if (!confirm(self ? S.t('Biztosan kilépsz? Az általad rögzített órák megmaradnak, de többé nem látod az osztályt.') : S.t('Eltávolítod {n} tanárt? Az általa rögzített órák megmaradnak; a tantárgyait kioszthatod másnak.', { n: who(ctx, u) }))) return;
        q(sb.from('naplo_teachers').delete().eq('class_id', c.id).eq('user_id', u).select('user_id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          if (self) { flash = S.t('Kiléptél az osztályból.'); location.hash = '#/naplo'; } else route(main, ['o', c.id, 'tanarok'], {});
        }).catch(function (e) { setMsg(main, 'nl-tm', errText(e)); });
      });
    });
    var ti = main.querySelector('#nl-ti');
    if (!ti) return;
    function listInv() {
      q(sb.from('naplo_invites').select('*').eq('class_id', c.id).eq('kind', 'tanar').eq('revoked', false).order('created_at', { ascending: false })).then(function (vs) {
        if (t0 !== tok) return;
        var now = new Date().toISOString(), act = (vs || []).filter(function (v) { return v.uses < v.max_uses && v.expires_at > now; });
        var box = main.querySelector('#nl-tinv'); if (!box) return;
        box.innerHTML = act.length ? '<h3>' + S.t('Aktív tanári kódok') + '</h3><ul class="nl-list">' + act.map(function (v) {
          return '<li><span class="nl-mono">' + fmtCode(v.code) + '</span> <small class="muted">' + S.t('érvényes: {d}', { d: huTime(v.expires_at) }) + '</small> <button type="button" class="btn" data-rev="' + v.id + '">' + S.t('⛔ Visszavonás') + '</button></li>';
        }).join('') + '</ul>' : '';
        [].forEach.call(box.querySelectorAll('[data-rev]'), function (b) {
          b.addEventListener('click', function () { q(sb.from('naplo_invites').update({ revoked: true }).eq('id', b.getAttribute('data-rev'))).then(listInv, function (e) { setMsg(main, 'nl-tm', errText(e)); }); });
        });
      }, function () { /* a lista nem kötelező */ });
    }
    listInv();
    ti.addEventListener('click', function () {
      busy(ti, true);
      q(sb.rpc('naplo_invite_create', { p_class: c.id, p_kind: 'tanar', p_student: null, p_days: 14, p_uses: 1 })).then(function (rows) {
        busy(ti, false);
        var slot = main.querySelector('#nl-tislot'); slot.innerHTML = inviteBox(rows[0], S.t('szaktanárként: {c}', { c: c.name })); bindCopy(slot); listInv();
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
      q(sb.from('naplo_notes').select('student_id,kind').eq('class_id', c.id).gte('date', rg[0]).lte('date', rg[1]))
    ]).then(function (r) {
      if (t0 !== tok) return;
      var by = {};
      ctx.students.forEach(function (s) { by[s.id] = { a: [], n: [] }; });
      (r[0] || []).forEach(function (a) { if (by[a.student_id]) by[a.student_id].a.push(a); });
      (r[1] || []).forEach(function (n) { if (by[n.student_id]) by[n.student_id].n.push(n); });
      var list = ctx.students.map(function (s) { return { s: s, o: summarize(by[s.id].a, by[s.id].n) }; });
      var box = main.querySelector('#nl-mt');
      if (!list.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Még nincs diák az osztályban.') + '</p>'; return; }
      box.innerHTML = '<div class="nl-tblw"><table class="nl-tbl"><caption>' + S.t('{c} – mulasztások és feljegyzések, {m}', { c: esc(c.name), m: rg[0].slice(0, 4) + '. ' + rg[0].slice(5, 7) + '.' }) + '</caption><thead><tr><th scope="col">' + S.t('Diák') + '</th>' +
        SUMCOLS.map(function (k) { return '<th scope="col">' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + list.map(function (x) {
          return '<tr><th scope="row"><a href="#/naplo/o/' + c.id + '/diak/' + x.s.id + '?tol=' + rg[0] + '&ig=' + rg[1] + '">' + esc(x.s.full_name) + '</a></th>' + SUMCOLS.map(function (k) { var v = x.o[k[0]]; return '<td' + (v ? ' class="nz"' : '') + '>' + (v || '·') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      var csv = main.querySelector('#nl-csv'); csv.disabled = false;
      csv.addEventListener('click', function () {
        csvDownload('mulasztasok-' + fileSafe(c.name) + '-' + ym + '.csv', [[S.t('Diák')].concat(SUMCOLS.map(function (k) { return k[1]; }))].concat(list.map(function (x) {
          return [x.s.full_name].concat(SUMCOLS.map(function (k) { return x.o[k[0]]; }));
        })));
      });
    }).catch(function (e) { var box = main.querySelector('#nl-mt'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- 🕘 Módosítási napló ---------- */
  function auditLine(ctx, a) {
    var o = a.old_row || {}, n = a.new_row || {}, r = a.new_row || a.old_row || {}, stu = ctx.stu[r.student_id], sub = ctx.sub[r.subject_id];
    var where = (r.date ? huDate(r.date) + ' ' : '') + (sub ? sub.name : '');
    if (a.tbl === 'naplo_lessons') {
      if (a.op === 'INSERT') return S.t('Óra rögzítve: {w}, {p}. óra', { w: where, p: n.period });
      if (a.op === 'DELETE') return S.t('Óra törölve: {w}, {p}. óra', { w: where, p: o.period });
      var ch = [];
      if (o.date !== n.date) ch.push(S.t('dátum {a} → {b}', { a: huDate(o.date), b: huDate(n.date) }));
      if (o.period !== n.period) ch.push(S.t('óraszám {a} → {b}', { a: o.period, b: n.period }));
      if (o.subject_id !== n.subject_id) ch.push(S.t('tantárgy {a} → {b}', { a: (ctx.sub[o.subject_id] || {}).name || '?', b: (ctx.sub[n.subject_id] || {}).name || '?' }));
      if ((o.topic || '') !== (n.topic || '')) ch.push(S.t('téma: „{a}” → „{b}”', { a: o.topic || '', b: n.topic || '' }));
      return S.t('Óra módosítva: {w} – {c}', { w: where, c: ch.join(', ') });
    }
    if (a.tbl === 'naplo_grade_columns') {
      var cw = function (x) { return (GCATM[x.category] || '') + ', ' + x.weight + '%' + (x.topic ? ' – „' + x.topic + '”' : ''); };
      if (a.op === 'INSERT') return S.t('Közös jegy (oszlop) létrehozva: {w} – {k}', { w: where, k: cw(n) });
      if (a.op === 'DELETE') return S.t('Közös jegy (oszlop) törölve: {w} – {k}', { w: where, k: cw(o) });
      return S.t('Közös jegy (oszlop) módosítva: {w} – {a} → {b}', { w: where, a: huDate(o.date) + ' ' + cw(o), b: huDate(n.date) + ' ' + cw(n) });
    }
    var nm = stu ? stu.full_name : S.t('(törölt diák)');
    if (a.tbl === 'naplo_grades') {
      var gx = function (x) { return gText(x) + (x.kind === 'evkozi' ? ' (' + (GCATM[x.category] || '') + ', ' + x.weight + '%)' : ' (' + TERM[x.kind] + ')'); };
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
  function tabSettings(main, ctx) {
    var c = ctx.cls;
    main.innerHTML = classHead(ctx, 'beallitas') + (ctx.owner ?
      '<form class="card pad" id="nl-ef"><h2>' + S.t('✏️ Az osztály adatai') + '</h2><label class="nl-f"><span>' + S.t('Név') + '</span><input id="nl-en" maxlength="60" value="' + esc(c.name) + '"></label>' +
      '<div class="nl-two"><label class="nl-f"><span>' + S.t('Tanév') + '</span><input id="nl-ey" maxlength="9" value="' + esc(c.school_year || '') + '"></label><label class="nl-f"><span>' + S.t('Iskola') + '</span><input id="nl-es" maxlength="120" value="' + esc(c.school || '') + '"></label></div>' +
      '<p><button class="btn primary" type="submit">' + S.t('✔ Mentés') + '</button></p></form>' +
      '<section class="card pad"><h2>' + S.t('🗄 Archiválás') + '</h2><p class="muted">' + S.t('Az archivált osztály csak olvasható (pl. a tanév végén): nem rögzíthető bele óra, és nem lehet hozzá kódot beváltani. Bármikor visszaállítható.') + '</p>' +
      '<p><button type="button" class="btn" id="nl-arch">' + (c.archived ? S.t('↩ Visszaállítás') : S.t('🗄 Archiválás')) + '</button></p></section>' +
      '<section class="card pad nl-dz"><h2>' + S.t('🗑 Az osztály törlése') + '</h2><p>' + S.t('A törlés VÉGLEGES, és nem vonható vissza: az osztály összes diákja, órája, jelenléti adata, feljegyzése, jegye, a szülői / diák kapcsolatok, a meghívókódok és a módosítási napló is törlődik a szerverről. Előtte érdemes letölteni a havi összesítőket (CSV).') + '</p>' +
      '<p><button type="button" class="btn nl-danger" id="nl-delc">' + S.t('🗑 Osztály végleges törlése') + '</button></p></section>'
      : '<section class="card pad"><p>' + S.t('Az osztály beállításait az osztályfőnök módosíthatja. Ha már nem tanítasz itt, a Tanárok fülön kiléphetsz.') + '</p></section>') + msgBox('nl-em');
    flash = '';
    if (!ctx.owner) return;
    main.querySelector('#nl-ef').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = clean(main.querySelector('#nl-en').value, 60), y = main.querySelector('#nl-ey').value.trim(), s = clean(main.querySelector('#nl-es').value, 120);
      if (!n) { setMsg(main, 'nl-em', S.t('Add meg az osztály nevét.')); return; }
      if (y && !/^\d{4}\/\d{4}$/.test(y)) { setMsg(main, 'nl-em', S.t('A tanév formája: 2026/2027.')); return; }
      q(sb.from('naplo_classes').update({ name: n, school_year: y || null, school: s || null }).eq('id', c.id)).then(function () { flash = S.t('✔ Mentve.'); route(main, ['o', c.id, 'beallitas'], {}); }, function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
    main.querySelector('#nl-arch').addEventListener('click', function () {
      q(sb.from('naplo_classes').update({ archived: !c.archived }).eq('id', c.id)).then(function () { flash = c.archived ? S.t('✔ Visszaállítva.') : S.t('✔ Archiválva.'); route(main, ['o', c.id, 'beallitas'], {}); }, function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
    main.querySelector('#nl-delc').addEventListener('click', function () {
      var x = prompt(S.t('Biztosan törlöd? MINDEN adat végleg törlődik. A megerősítéshez írd be az osztály nevét: {n}', { n: c.name }));
      if (x == null) return;
      if (clean(x, 60) !== c.name) { alert(S.t('A név nem egyezik – nem töröltem.')); return; }
      q(sb.from('naplo_classes').delete().eq('id', c.id).select('id')).then(function (r) {
        if (!r || !r.length) throw { code: '42501' };
        flash = S.t('🗑 Az osztály ({n}) és minden adata törölve.', { n: c.name }); location.hash = '#/naplo';
      }).catch(function (e) { setMsg(main, 'nl-em', errText(e)); });
    });
  }

  /* ================= 🔢 jegyek és átlagok (3. kör, supabase/naplo-2.sql) ================= */
  var GCAT = [['felelet', S.t('🗣 Felelet')], ['dolgozat', S.t('📝 Dolgozat')], ['temazaro', S.t('📘 Témazáró')], ['hazi', S.t('🏠 Házi feladat')],
    ['orai', S.t('✋ Órai munka')], ['projekt', S.t('🧩 Projekt')], ['gyakorlati', S.t('🔧 Gyakorlati')], ['egyeb', S.t('✏️ Egyéb')]];
  var GCATM = {}; GCAT.forEach(function (k) { GCATM[k[0]] = k[1]; });
  var WEIGHTS = [[50, S.t('50% – fél jegy')], [100, S.t('100% – normál')], [150, S.t('150% – másfélszeres')], [200, S.t('200% – dupla')], [300, S.t('300% – tripla')]];
  var WSHORT = { 50: '½', 150: '1,5×', 200: '2×', 300: '3×' };
  var TEXTG = [['kivalo', S.t('Kiválóan megfelelt'), S.t('KM')], ['jol', S.t('Jól megfelelt'), S.t('JM')], ['megfelelt', S.t('Megfelelt'), S.t('M')], ['felzarkozas', S.t('Felzárkózásra szorul'), S.t('FSZ')]];
  var TEXTGM = {}; TEXTG.forEach(function (k) { TEXTGM[k[0]] = k; });
  var GNAME = { 1: S.t('elégtelen'), 2: S.t('elégséges'), 3: S.t('közepes'), 4: S.t('jó'), 5: S.t('jeles') };
  var TERM = { felevi: S.t('Félévi'), evvegi: S.t('Év végi') };
  var PERIODS = [['1', S.t('1. félév')], ['2', S.t('2. félév')], ['ev', S.t('egész tanév')]];
  var GSEL = 'id,student_id,subject_id,column_id,date,kind,category,value,text_grade,weight,topic,created_by,created_at,updated_by,updated_at';

  /* a PostgREST egyszerre legfeljebb 1000 sort ad: lapozva töltjük le (azonosító szerint rendezve) */
  function fetchAll(mk) {
    var out = [];
    function page(i) {
      return q(mk().order('id', { ascending: true }).range(i, i + 999)).then(function (r) {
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
  function byDate(a, b) { return a.date === b.date ? (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0) : a.date < b.date ? -1 : 1; }
  /* súlyozott átlag: Σ(jegy × súly) / Σ súly – csak az évközi osztályzatokból (a szöveges értékelés nem számít bele) */
  function gStats(list) {
    var o = { n: 0, sum: 0, w: 0, avg: null, dist: [0, 0, 0, 0, 0, 0] };
    list.forEach(function (g) { if (!isNum(g)) return; o.n++; o.sum += g.value * g.weight; o.w += g.weight; o.dist[g.value]++; });
    if (o.w) o.avg = o.sum / o.w;
    return o;
  }
  function r2(a) { return Math.round(a * 100) / 100; }
  function fmtAvg(a) { return a == null ? '–' : r2(a).toFixed(2).replace('.', ','); }
  function fmtNum(x) { return String(x).replace('.', ','); }
  /* javasolt jegy: a 2 tizedesre kerekített átlag x,50-től felfelé kerekítve; határeset: x,45 és x,55 között */
  function suggest(a) {
    if (a == null) return null;
    var r = r2(a), f = r - Math.floor(r);
    return { g: Math.min(5, Math.max(1, Math.floor(r + 0.5 + 1e-9))), edge: r < 5 && r >= 1 && f >= 0.45 - 1e-9 && f <= 0.55 + 1e-9 };
  }
  /* trend: az utolsó 3 jegy átlaga a korábbiakéhoz képest (legalább 2 korábbi jegy kell) */
  function trend(list) {
    var v = list.filter(isNum).sort(byDate);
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
  function gText(g) { return g.value ? g.value + ' (' + GNAME[g.value] + ')' : (TEXTGM[g.text_grade] || [0, '?'])[1]; }
  function gTitle(g) {
    return [huDate(g.date), g.kind === 'evkozi' ? GCATM[g.category] || '' : TERM[g.kind], gText(g),
      g.kind === 'evkozi' && g.value ? S.t('súly: {w}%', { w: g.weight }) : '', g.topic || ''].filter(Boolean).join(' · ');
  }
  function gChip(g, btn) {
    var txt = g.value ? String(g.value) : (TEXTGM[g.text_grade] || [0, 0, '?'])[2], ev = g.kind === 'evkozi';
    var cls = 'nl-g' + (g.value ? ' g' + g.value : ' gt') + (ev && g.weight >= 200 ? ' gw2' : ev && g.weight < 100 ? ' gw0' : '') + (ev ? '' : ' gk');
    var inner = esc(txt) + (ev && g.value && WSHORT[g.weight] ? '<sup>' + WSHORT[g.weight] + '</sup>' : '');
    var tip = esc(gTitle(g));
    return btn ? '<button type="button" class="' + cls + '" data-g="' + g.id + '" title="' + tip + '" aria-label="' + tip + '">' + inner + '</button>'
      : '<span class="' + cls + '" title="' + tip + '">' + inner + '</span>';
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
    return s || (ctx.writable[0] || ctx.subjects[0] || {}).id || '';
  }
  function gradeRows(list) { /* diákonként: évközi jegyek, félévi, év végi */
    var by = {};
    list.forEach(function (g) {
      var o = by[g.student_id] = by[g.student_id] || { ev: [], felevi: null, evvegi: null };
      if (g.kind === 'evkozi') o.ev.push(g); else o[g.kind] = g;
    });
    return by;
  }
  function gradeBtns(cur, text) {
    var opts = text ? TEXTG.map(function (t, i) { return [t[0], t[2], t[1], i + 1]; }) : [1, 2, 3, 4, 5].map(function (v) { return [String(v), String(v), GNAME[v], v]; });
    return '<button type="button" class="nl-gb g0' + (cur == null || cur === '' ? ' on' : '') + '" data-v="" aria-pressed="' + (cur == null || cur === '') + '" title="' + esc(S.t('nincs jegy')) + '">–</button>' +
      opts.map(function (o) {
        var on = String(cur) === o[0];
        return '<button type="button" class="nl-gb ' + (text ? 'gt' : 'g' + o[0]) + (on ? ' on' : '') + '" data-v="' + o[0] + '" aria-pressed="' + on + '" title="' + esc(o[2]) + '">' + esc(o[1]) + (text ? '' : '<small>' + esc(o[2]) + '</small>') + '</button>';
      }).join('');
  }

  /* ---------- 🔢 Jegyek (tanári rács egy tantárgyra) ---------- */
  function tabGrades(main, ctx, params) {
    var c = ctx.cls, sid = gradeSubject(ctx, params), f = validPeriod(params.f), t0 = tok, base = '#/naplo/o/' + c.id;
    if (!sid) { main.innerHTML = classHead(ctx, 'jegyek') + '<p class="muted card pad">' + S.t('Először vegyél fel tantárgyat a Tantárgyak fülön.') + '</p>'; return; }
    S.store.set('naplo.gsub', { c: c.id, s: sid });
    var ro = !ctx.canWrite(sid), subName = ctx.sub[sid].name;
    main.innerHTML = classHead(ctx, 'jegyek') +
      '<div class="nl-bar"><label class="nl-f nl-sm"><span>' + S.t('Tantárgy') + '</span><select id="nl-gsub">' + ctx.subjects.map(function (s) { return '<option value="' + s.id + '"' + (s.id === sid ? ' selected' : '') + '>' + esc(s.name) + (ctx.canWrite(s.id) ? '' : ' 👁') + '</option>'; }).join('') + '</select></label>' +
      periodSel('nl-gper', f) + '<button type="button" class="btn" id="nl-gcsv" disabled>' + S.t('⬇ CSV') + '</button></div>' +
      (ro ? '<p class="nl-msg">' + S.t('👁 Ezt a tantárgyat csak a tanára és az osztályfőnök írhatja – te csak olvasod.') + '</p>' :
        '<div class="nl-bar nl-gact"><a class="btn primary nl-big" href="' + base + '/jegy/uj?t=' + sid + '">' + S.t('➕ Új jegy az egész osztálynak') + '</a>' +
        '<a class="btn" href="' + base + '/jegy/felevi?t=' + sid + '">' + S.t('🎓 Félévi jegyek') + '</a><a class="btn" href="' + base + '/jegy/evvegi?t=' + sid + '">' + S.t('🏁 Év végi jegyek') + '</a></div>' +
        '<p class="muted nl-hint">' + S.t('Egy diáknak külön jegyet (pl. feleletet) a neve melletti ＋ gombbal adhatsz; egy jegyre kattintva módosíthatod vagy törölheted.') + '</p>') +
      msgBox('nl-gtm') + '<div id="nl-gw">' + loading() + '</div>';
    flash = '';
    function go() {
      if (guard && guard() && !confirm(S.t('Nem mentett változások vannak. Elveted őket?'))) { main.querySelector('#nl-gsub').value = sid; main.querySelector('#nl-gper').value = f; return; }
      location.hash = base + '/jegyek?t=' + main.querySelector('#nl-gsub').value + '&f=' + main.querySelector('#nl-gper').value; }
    main.querySelector('#nl-gsub').addEventListener('change', go);
    main.querySelector('#nl-gper').addEventListener('change', go);
    var cols = [], gs = [], ed = null;
    guard = function () { return !!(ed && ed.dirty && main.contains(ed.row)); };
    Promise.all([
      q(sb.from('naplo_grade_columns').select('*').eq('class_id', c.id).eq('subject_id', sid).order('date', { ascending: true })),
      fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('subject_id', sid); })
    ]).then(function (r) {
      if (t0 !== tok) return;
      cols = r[0] || []; gs = r[1] || [];
      draw();
      var csv = main.querySelector('#nl-gcsv'); csv.disabled = false;
      csv.addEventListener('click', function () { csvDownload('jegyek-' + fileSafe(c.name) + '-' + fileSafe(subName) + '-' + f + '.csv', csvRows()); });
    }).catch(function (e) { var box = main.querySelector('#nl-gw'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function calc() {
      var by = gradeRows(gs.filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, f, c); }));
      var rows = ctx.students.filter(function (s) { return s.active || by[s.id]; }).map(function (s) {
        var o = by[s.id] || { ev: [], felevi: null, evvegi: null }, st = gStats(o.ev);
        o.ev.sort(byDate);
        return { s: s, o: o, st: st, sug: suggest(st.avg), tr: trend(o.ev), risk: atRisk(st) };
      });
      var all = gStats(gs.filter(function (g) { return inPeriod(g, f, c); })), avgs = rows.filter(function (x) { return x.st.avg != null; });
      var cavg = avgs.length ? avgs.reduce(function (a, x) { return a + x.st.avg; }, 0) / avgs.length : null;
      return { rows: rows, all: all, cavg: cavg, risk: rows.filter(function (x) { return x.risk; }).length };
    }
    function draw() {
      var box = main.querySelector('#nl-gw'); if (!box) return;
      var d = calc(), pc = cols.filter(function (k) { return inPeriod(k, f, c); }), cnt = {};
      gs.forEach(function (g) { if (g.column_id) cnt[g.column_id] = (cnt[g.column_id] || 0) + 1; });
      box.innerHTML = '<div class="nl-gstat"><div class="nl-tiles">' +
        tile(fmtAvg(d.cavg), S.t('osztályátlag'), S.t('a diákok átlagának átlaga'), '') +
        tile(d.all.n, S.t('osztályzat'), periodName(f), '') +
        tile(d.risk, S.t('bukásveszély'), d.risk ? S.t('átlag 2,00 alatt vagy sok 1-es') : S.t('senki 🎉'), d.risk ? 'bad' : 'ok') + '</div>' +
        '<div class="card pad nl-distc"><h3>' + S.t('📊 Jegyeloszlás') + '</h3>' + distHtml(d.all.dist, d.all.n) + '</div></div>' +
        (pc.length ? '<details class="card pad nl-cols"' + (pc.length <= 6 ? ' open' : '') + '><summary><b>' + S.t('📋 Közös jegyek (oszlopok): {n}', { n: pc.length }) + '</b></summary><ul class="nl-collist">' + pc.slice().reverse().map(function (k) {
          var inner = '<b>' + huDate(k.date) + '</b> ' + (GCATM[k.category] || '') + (k.weight !== 100 ? ' <span class="badge' + (k.weight >= 200 ? ' l3' : '') + '">' + k.weight + '%</span>' : '') +
            (k.topic ? ' <span class="muted">– ' + esc(k.topic) + '</span>' : '') + ' <small class="muted">' + S.t('{n} jegy', { n: cnt[k.id] || 0 }) + '</small>';
          return '<li>' + (ro ? '<span class="nl-colk">' + inner + '</span>' : '<a class="nl-colk" href="' + base + '/jegy/' + k.id + '">' + inner + ' ✏️</a>') + '</li>';
        }).join('') + '</ul></details>' : '') +
        (d.rows.length ? '<div class="nl-tblw"><table class="nl-tbl nl-gtbl"><caption>' + esc(subName) + ' – ' + periodName(f) + '</caption><thead><tr><th scope="col">' + S.t('Diák') + '</th><th scope="col">' + S.t('Jegyek (időrendben)') + '</th><th scope="col">' + S.t('Átlag') + '</th><th scope="col">' + S.t('Javasolt') + '</th><th scope="col">' + S.t('Félévi') + '</th><th scope="col">' + S.t('Év végi') + '</th></tr></thead><tbody>' +
          d.rows.map(function (x) {
            return '<tr data-sid="' + x.s.id + '"' + (x.risk ? ' class="nl-risk"' : '') + '><th scope="row"><a href="' + base + '/diak/' + x.s.id + '?nezet=jegyek&f=' + f + '">' + esc(x.s.full_name) + '</a>' + (x.s.active ? '' : ' <small class="muted">' + S.t('(már nem jár ide)') + '</small>') + '</th>' +
              '<td class="nl-gcell" data-l="' + esc(S.t('Jegyek')) + '"><div class="nl-gchips">' + x.o.ev.map(function (g) { return gChip(g, !ro); }).join('') +
              (ro ? (x.o.ev.length ? '' : '<span class="muted">·</span>') : '<button type="button" class="nl-gadd" data-add="1" title="' + esc(S.t('Új jegy: {n}', { n: x.s.full_name })) + '" aria-label="' + esc(S.t('Új jegy: {n}', { n: x.s.full_name })) + '">＋</button>') + '</div></td>' +
              '<td class="nl-gavg' + gClass(x.st.avg) + '" data-l="' + esc(S.t('Átlag')) + '"><b>' + fmtAvg(x.st.avg) + '</b>' + trendHtml(x.tr) + (x.risk ? ' <span class="nl-warnic" title="' + esc(S.t('bukásveszély')) + '">⚠️</span>' : '') + '</td>' +
              '<td data-l="' + esc(S.t('Javasolt')) + '">' + (x.sug ? '<b>' + x.sug.g + '</b>' + (x.sug.edge ? ' <span class="badge l2" title="' + esc(S.t('Az átlag x,45 és x,55 között van: érdemes mérlegelni (pl. órai munka, fejlődés).')) + '">' + S.t('határeset') + '</span>' : '') : '–') + '</td>' +
              '<td data-l="' + esc(S.t('Félévi')) + '">' + (x.o.felevi ? gChip(x.o.felevi, false) : '–') + '</td>' +
              '<td data-l="' + esc(S.t('Év végi')) + '">' + (x.o.evvegi ? gChip(x.o.evvegi, false) : '–') + '</td></tr>';
          }).join('') + '</tbody></table></div>' : '<p class="muted card pad">' + S.t('Még nincs diák az osztályban.') + '</p>');
      if (ed) ed = null;
      if (!ro) { var tb = box.querySelector('.nl-gtbl tbody'); if (tb) tb.addEventListener('click', onClick); }
    }
    function onClick(ev) {
      var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
      var tr = b.closest('tr[data-sid]'); if (!tr) return;
      if (b.hasAttribute('data-g')) openEd(tr.getAttribute('data-sid'), gs.filter(function (g) { return g.id === b.getAttribute('data-g'); })[0]);
      else if (b.hasAttribute('data-add')) openEd(tr.getAttribute('data-sid'), null);
    }
    function closeEd() { if (ed && ed.row.parentNode) ed.row.parentNode.removeChild(ed.row); ed = null; }
    function openEd(stuId, g) {
      if (ed && ed.dirty && !confirm(S.t('A nyitott jegyet nem mentetted. Elveted?'))) return;
      closeEd();
      var tr = main.querySelector('.nl-gtbl tr[data-sid="' + stuId + '"]'); if (!tr) return;
      var s = ctx.stu[stuId], col = g && g.column_id ? cols.filter(function (k) { return k.id === g.column_id; })[0] : null;
      var e = { sid: stuId, g: g, v: g ? (g.value ? String(g.value) : g.text_grade) : '', text: !!(g && g.text_grade), dirty: false };
      var row = document.createElement('tr'); row.className = 'nl-edrow';
      row.innerHTML = '<td colspan="6"><div class="nl-ged" role="group" aria-label="' + esc(S.t('Jegy: {n}', { n: s.full_name })) + '">' +
        '<p class="nl-gedh"><b>' + esc(s.full_name) + '</b> – ' + (g ? S.t('jegy módosítása') : S.t('új jegy')) + '</p>' +
        (g && g.column_id ? '<p class="muted">' + S.t('Ez a jegy egy közös oszlop része ({d}, {k}). A dátumát, típusát és súlyát az oszlopnál módosíthatod.', { d: huDate(g.date), k: GCATM[g.category] || '' }) + (col ? ' <a href="' + base + '/jegy/' + col.id + '">' + S.t('✏️ Oszlop megnyitása') + '</a>' : '') + '</p>' : '') +
        '<div class="nl-gv" role="group" aria-label="' + esc(S.t('Jegy')) + '"></div>' +
        '<label class="nl-chk"><input type="checkbox" class="nl-gtxt"' + (e.text ? ' checked' : '') + '> <span>' + S.t('💬 Szöveges értékelés (alsó tagozat)') + '</span></label>' +
        (g && g.column_id ? '' : '<div class="nl-ghead">' +
          '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" data-f="date" value="' + (g ? g.date : today()) + '"></label>' +
          '<label class="nl-f"><span>' + S.t('Típus') + '</span><select data-f="category">' + GCAT.map(function (k) { return '<option value="' + k[0] + '"' + ((g ? g.category : 'felelet') === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></label>' +
          '<label class="nl-f"><span>' + S.t('Súly') + '</span><select data-f="weight">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + ((g ? g.weight : 100) === w[0] ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select></label>' +
          '<label class="nl-f nl-wide"><span>' + S.t('Téma (nem kötelező)') + '</span><input maxlength="200" data-f="topic" value="' + esc(g && g.topic || '') + '" placeholder="' + esc(S.t('pl. törtek összeadása')) + '"></label></div>') +
        '<div class="row nl-gedb"><button type="button" class="btn primary" data-a="save">' + S.t('💾 Mentés') + '</button><button type="button" class="btn" data-a="cancel">' + S.t('Mégse') + '</button>' +
        (g ? '<button type="button" class="btn nl-danger" data-a="del">' + S.t('🗑 Törlés') + '</button>' : '') + '</div>' + msgBox('nl-gem') + '</div></td>';
      tr.parentNode.insertBefore(row, tr.nextSibling);
      e.row = row; ed = e;
      var gv = row.querySelector('.nl-gv');
      function paint() { gv.innerHTML = gradeBtns(e.text ? (TEXTGM[e.v] ? e.v : '') : (/^[1-5]$/.test(e.v) ? e.v : ''), e.text); gv.querySelector('[data-v=""]').hidden = true; }
      paint();
      row.querySelector('.nl-gtxt').addEventListener('change', function () { e.text = this.checked; e.v = ''; e.dirty = true; paint(); });
      row.addEventListener('input', function () { e.dirty = true; });
      row.addEventListener('keydown', function (ev) {
        var t = ev.target; if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') { if (ev.key === 'Enter') { ev.preventDefault(); save(); } return; }
        var k = ev.key, max = e.text ? 4 : 5;
        if (/^[1-5]$/.test(k) && +k <= max) { ev.preventDefault(); e.v = e.text ? TEXTG[+k - 1][0] : k; e.dirty = true; paint(); var on = gv.querySelector('.on'); if (on) on.focus(); }
        else if (k === 'Escape') { ev.preventDefault(); if (!e.dirty || confirm(S.t('A nyitott jegyet nem mentetted. Elveted?'))) closeEd(); }
      });
      row.addEventListener('click', function (ev) {
        var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-v')) { e.v = b.getAttribute('data-v'); e.dirty = true; paint(); var on = gv.querySelector('.on'); if (on) on.focus(); return; }
        var a = b.getAttribute('data-a');
        if (a === 'cancel') closeEd();
        else if (a === 'save') save();
        else if (a === 'del') {
          if (!confirm(S.t('Biztosan törlöd ezt a jegyet ({g})? (A módosítási naplóban nyoma marad.)', { g: gText(g) }))) return;
          busy(b, true);
          q(sb.from('naplo_grades').delete().eq('id', g.id).select('id')).then(function (x) {
            if (!x || !x.length) throw { code: '42501' };
            gs = gs.filter(function (y) { return y.id !== g.id; }); ed = null; draw();
            setMsg(main, 'nl-gtm', S.t('🗑 Jegy törölve: {n}.', { n: s.full_name }), true);
          }).catch(function (err) { busy(b, false); setMsg(row, 'nl-gem', errText(err)); });
        }
      });
      function save() {
        var btn = row.querySelector('[data-a=save]');
        if (!e.v) { setMsg(row, 'nl-gem', e.text ? S.t('Válassz szöveges értékelést.') : S.t('Válassz jegyet (1–5).')); return; }
        var data = { value: e.text ? null : +e.v, text_grade: e.text ? e.v : null };
        if (!(g && g.column_id)) {
          var dd = row.querySelector('[data-f=date]').value;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dd)) { setMsg(row, 'nl-gem', S.t('Add meg a dátumot.')); return; }
          data.date = dd; data.category = row.querySelector('[data-f=category]').value; data.weight = +row.querySelector('[data-f=weight]').value;
          data.topic = clean(row.querySelector('[data-f=topic]').value, 200) || null;
        }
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
      var d = calc(), rows = [[S.t('Diák'), S.t('Átlag'), S.t('Javasolt'), S.t('Határeset'), S.t('Félévi'), S.t('Év végi'), S.t('Jegyek száma'), S.t('Jegyek')]];
      d.rows.forEach(function (x) {
        rows.push([x.s.full_name, fmtAvg(x.st.avg), x.sug ? x.sug.g : '', x.sug && x.sug.edge ? S.t('igen') : '', x.o.felevi ? gText(x.o.felevi) : '', x.o.evvegi ? gText(x.o.evvegi) : '', x.o.ev.length,
          x.o.ev.map(function (g) { return (g.value || (TEXTGM[g.text_grade] || [0, 0, '?'])[2]) + (g.weight !== 100 ? ' (' + g.weight + '%)' : ''); }).join(' ')]);
      });
      rows.push([]); rows.push([S.t('Osztályátlag'), fmtAvg(d.cavg)]);
      rows.push([]); rows.push([S.t('Diák'), S.t('Dátum'), S.t('Fajta'), S.t('Típus'), S.t('Súly (%)'), S.t('Jegy'), S.t('Téma')]);
      d.rows.forEach(function (x) {
        x.o.ev.concat([x.o.felevi, x.o.evvegi].filter(Boolean)).forEach(function (g) {
          rows.push([x.s.full_name, g.date, g.kind === 'evkozi' ? S.t('évközi') : TERM[g.kind], g.kind === 'evkozi' ? (GCATM[g.category] || '').replace(/^\S+\s/, '') : '', g.kind === 'evkozi' ? g.weight : '', g.value || (TEXTGM[g.text_grade] || [0, ''])[1], g.topic || '']);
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
      return fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('class_id', c.id).eq('subject_id', sid); }).then(function (gs) {
        if (t0 !== tok) return;
        draw(col, sid, gs || []);
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek']]) + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });

    function draw(col, sid, gs) {
      var ro = !ctx.canWrite(sid), subName = ctx.sub[sid].name, term = mode !== 'evkozi';
      var pf = mode === 'felevi' ? '1' : mode === 'evvegi' ? 'ev' : defPeriod();
      var by = gradeRows(gs.filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, pf, c); }));
      var val = {}, isText = false;
      gs.forEach(function (g) {
        if ((col && g.column_id === col.id) || (term && g.kind === mode)) { val[g.student_id] = g.value ? String(g.value) : g.text_grade; if (g.text_grade) isText = true; }
      });
      var rows = ctx.students.filter(function (s) { return s.active || val[s.id]; });
      var info = {};
      rows.forEach(function (s) { var st = gStats((by[s.id] || { ev: [] }).ev); info[s.id] = { st: st, sug: suggest(st.avg) }; });
      var title = term ? (mode === 'felevi' ? S.t('🎓 Félévi jegyek') : S.t('🏁 Év végi jegyek')) : isNew ? S.t('➕ Új jegy az egész osztálynak') : S.t('✏️ Közös jegy (oszlop) szerkesztése');
      var dirty = false, saved = false;
      main.innerHTML = classHead(ctx, '', [[S.t('Jegyek'), base + '/jegyek?t=' + sid], [term ? TERM[mode] : isNew ? S.t('Új jegy') : huDate(col.date)]]) +
        '<h2 class="nl-h2">' + title + ' – ' + esc(subName) + '</h2>' +
        (col ? '<p class="muted nl-meta">' + S.t('Rögzítette: {a}, {t}', { a: esc(who(ctx, col.created_by)), t: huTime(col.created_at) }) + (col.updated_at && col.updated_at !== col.created_at ? ' · ' + S.t('utoljára módosította: {a}, {t}', { a: esc(who(ctx, col.updated_by)), t: huTime(col.updated_at) }) : '') + '</p>' : '') +
        (ro ? '<p class="nl-msg">' + S.t('👁 Ezt a tantárgyat csak a tanára és az osztályfőnök írhatja.') + '</p>' : '') +
        '<form id="nl-gf" class="card pad nl-lform" novalidate>' +
        (term ? '<p class="muted">' + (mode === 'felevi' ? S.t('A javaslat az 1. félév (január 31-ig) évközi jegyeinek súlyozott átlagából készül.') : S.t('A javaslat az egész tanév évközi jegyeinek súlyozott átlagából készül.')) + ' ' + S.t('A jegyet te döntöd el – a határeseteknél érdemes mérlegelni.') + '</p>' +
          '<div class="nl-ghead"><label class="nl-f"><span>' + S.t('A beírás dátuma') + '</span><input type="date" id="nl-gd" value="' + today() + '"' + (ro ? ' disabled' : '') + '></label></div>'
          : '<div class="nl-ghead">' +
          '<label class="nl-f"><span>' + S.t('Dátum') + '</span><input type="date" id="nl-gd" value="' + (col ? col.date : today()) + '"' + (ro ? ' disabled' : '') + '></label>' +
          '<label class="nl-f"><span>' + S.t('Típus') + '</span><select id="nl-gc"' + (ro ? ' disabled' : '') + '>' + GCAT.map(function (k) { return '<option value="' + k[0] + '"' + ((col ? col.category : 'dolgozat') === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select></label>' +
          '<label class="nl-f"><span>' + S.t('Súly') + '</span><select id="nl-gwt"' + (ro ? ' disabled' : '') + '>' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + ((col ? col.weight : 100) === w[0] ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select></label>' +
          '<label class="nl-f nl-wide"><span>' + S.t('Téma (nem kötelező)') + '</span><input id="nl-gt" maxlength="200" value="' + esc(col && col.topic || '') + '" placeholder="' + esc(S.t('pl. 2. témazáró – törtek')) + '"' + (ro ? ' disabled' : '') + '></label></div>' +
          '<p class="muted nl-hint">' + S.t('A súly azt mutatja, mennyit ér a jegy az átlagban: a 200%-os jegy kétszer annyit számít, mint egy normál jegy.') + '</p>') +
        '<div class="nl-lbar"><span class="muted" id="nl-gsum"></span>' +
        (ro ? '' : '<label class="nl-chk"><input type="checkbox" id="nl-gtx"' + (isText ? ' checked' : '') + '> <span>' + S.t('💬 Szöveges értékelés (alsó tagozat)') + '</span></label>' +
          (term ? '<button type="button" class="btn" id="nl-gsug">' + S.t('✨ Javasolt jegyek az üres helyekre') + '</button>' : '')) + '</div>' +
        (ro ? '' : '<p class="muted nl-hint nl-kbd">' + S.t('⌨️ Gyors beírás: kattints egy diák sorába, és nyomd meg az 1–5 billentyűt – a következő diákra ugrik. A „–” = nincs jegy.') + '</p>') +
        (rows.length ? '' : '<p class="nl-msg bad">' + S.t('Az osztályban még nincs diák. Vedd fel őket a Diákok fülön.') + '</p>') +
        '<ul class="nl-rows nl-grows">' + rows.map(function (s) {
          var inf = info[s.id];
          return '<li class="nl-grow" data-sid="' + s.id + '"><div class="nl-rn"><b>' + esc(s.full_name) + '</b>' + (s.active ? '' : ' <small class="muted">' + S.t('(már nem jár ide)') + '</small>') +
            '<small class="nl-ginfo">' + (inf.st.n ? S.t('átlag: {a}', { a: fmtAvg(inf.st.avg) }) + (term ? ' · ' + S.t('javasolt: {g}', { g: inf.sug.g }) + (inf.sug.edge ? ' <span class="badge l2">' + S.t('határeset') + '</span>' : '') : '') : S.t('még nincs jegye')) + '</small></div>' +
            '<div class="nl-gv" role="group" aria-label="' + esc(S.t('Jegy: {n}', { n: s.full_name })) + '"></div><span class="nl-gother"></span></li>';
        }).join('') + '</ul>' +
        (ro ? '' : '<div class="nl-save"><button type="submit" class="btn primary nl-big" id="nl-gsv">' + S.t('💾 Mentés') + '</button>' +
          (col ? '<button type="button" class="btn nl-danger" id="nl-gdel">' + S.t('🗑 Oszlop törlése a jegyeivel') + '</button>' : '') + msgBox('nl-gm') + '</div>') +
        '</form>' + (col ? '<p><a class="chip" href="' + base + '/jegyek?t=' + sid + '">' + S.t('↩ Vissza a jegyekhez') + '</a></p>' : '');
      flash = '';
      var form = main.querySelector('#nl-gf'), tx = main.querySelector('#nl-gtx');
      function textMode() { return tx ? tx.checked : isText; }
      function paintRow(li) {
        var sId = li.getAttribute('data-sid'), v = val[sId] || '', t = textMode(), mine = t ? !!TEXTGM[v] : /^[1-5]$/.test(v);
        li.querySelector('.nl-gv').innerHTML = gradeBtns(mine ? v : '', t);
        if (ro) [].forEach.call(li.querySelectorAll('.nl-gb'), function (b) { b.disabled = true; });
        li.querySelector('.nl-gother').innerHTML = v && !mine ? '<span class="badge" title="' + esc(S.t('a másik fajta értékelés')) + '">' + esc(TEXTGM[v] ? TEXTGM[v][2] : v) + '</span>' : '';
        li.classList.toggle('has', !!v);
      }
      function sum() {
        var list = [];
        rows.forEach(function (s) { var v = val[s.id]; if (v) list.push(/^[1-5]$/.test(v) ? { kind: 'evkozi', value: +v, weight: 100 } : { kind: 'evkozi', text_grade: v }); });
        var st = gStats(list);
        main.querySelector('#nl-gsum').textContent = S.t('{n} / {m} diáknak van jegye', { n: list.length, m: rows.length }) + (st.n ? ' · ' + S.t('átlag: {a}', { a: fmtAvg(st.avg) }) + ' · ' + [1, 2, 3, 4, 5].map(function (v) { return v + ': ' + st.dist[v]; }).join(', ') : '');
      }
      [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); sum();
      if (ro) return;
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
        var k = ev.key, t = textMode();
        if (/^[1-5]$/.test(k) && (!t || +k <= 4)) { ev.preventDefault(); setVal(li, t ? TEXTG[+k - 1][0] : k, true); }
        else if (k === '0' || k === '-' || k === 'Delete' || k === 'Backspace') { ev.preventDefault(); setVal(li, '', false); }
        else if (k === 'ArrowDown' || k === 'ArrowUp') { var n = k === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling; if (n) { ev.preventDefault(); (n.querySelector('.nl-gb.on') || n.querySelector('.nl-gb')).focus(); } }
      });
      form.addEventListener('input', function (ev) { if (!ev.target.closest('.nl-grow')) dirty = true; });
      form.addEventListener('change', function (ev) { if (ev.target === tx) { [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); } else dirty = true; });
      var sg = main.querySelector('#nl-gsug');
      if (sg) sg.addEventListener('click', function () {
        var n = 0;
        if (tx && tx.checked) { tx.checked = false; }
        rows.forEach(function (s) { if (!val[s.id] && info[s.id].sug) { val[s.id] = String(info[s.id].sug.g); n++; } });
        [].forEach.call(form.querySelectorAll('.nl-grow'), paintRow); sum(); if (n) dirty = true;
        setMsg(main, 'nl-gm', n ? S.t('✨ {n} javasolt jegy beírva – nézd át (főleg a határeseteket), majd ments.', { n: n }) : S.t('Nincs üres hely, ahová javaslat kerülhetne.'), true);
      });
      guard = function () { return dirty && !saved && main.contains(form); };
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var d = main.querySelector('#nl-gd').value, btn = main.querySelector('#nl-gsv');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) { setMsg(main, 'nl-gm', S.t('Add meg a dátumot.')); return; }
        if (d > isoDate(new Date(Date.now() + 7 * 864e5)) && !confirm(S.t('A dátum a jövőben van ({d}). Biztosan így mented?', { d: huDate(d) }))) return;
        var grades = [];
        rows.forEach(function (s) { var v = val[s.id]; if (v) grades.push(/^[1-5]$/.test(v) ? { student_id: s.id, value: +v } : { student_id: s.id, text_grade: v }); });
        var p = { class_id: c.id, subject_id: sid, kind: mode, grades: grades };
        if (term) p.date = d;
        else {
          p.column = { id: col ? col.id : null, date: d, category: main.querySelector('#nl-gc').value, weight: +main.querySelector('#nl-gwt').value, topic: clean(main.querySelector('#nl-gt').value, 200) || null };
          if (!grades.length && !confirm(isNew ? S.t('Még senkinek nincs jegye. Így is létrehozod az üres oszlopot (pl. később írod be a jegyeket)?') : S.t('Minden jegyet kitöröltél ebből az oszlopból. Így mented?'))) return;
        }
        if (term && !grades.length && !Object.keys(val).length) { setMsg(main, 'nl-gm', S.t('Még senkinek nem adtál jegyet.')); return; }
        busy(btn, true); setMsg(main, 'nl-gm', S.t('Mentés…'), true);
        q(sb.rpc('naplo_grades_save', { p: p })).then(function () {
          saved = true; dirty = false;
          flash = S.t('✔ Mentve: {s}, {n} jegy.', { s: subName, n: grades.length });
          location.hash = base + '/jegyek?t=' + sid + (term ? '&f=' + pf : '');
        }, function (e) { busy(btn, false); setMsg(main, 'nl-gm', errText(e) + ' ' + S.t('(A beírt jegyek megmaradtak – próbáld újra.)')); });
      });
      var del = main.querySelector('#nl-gdel');
      if (del) del.addEventListener('click', function () {
        if (!confirm(S.t('Biztosan törlöd ezt a közös jegyet az összes diák jegyével együtt? (A módosítási naplóban nyoma marad.)'))) return;
        busy(del, true);
        q(sb.from('naplo_grade_columns').delete().eq('id', col.id).select('id')).then(function (x) {
          if (!x || !x.length) throw { code: '42501' };
          saved = true; flash = S.t('🗑 Az oszlop és a jegyei törölve.'); location.hash = base + '/jegyek?t=' + sid;
        }).catch(function (e) { busy(del, false); setMsg(main, 'nl-gm', errText(e)); });
      });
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
      var subs = ctx.subjects.filter(function (s) { return gs.some(function (g) { return g.subject_id === s.id && isNum(g); }); });
      if (!subs.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Ebben az időszakban még nincs osztályzat. A jegyeket a Jegyek fülön írhatod be.') + '</p>'; return; }
      var M = {};
      gs.forEach(function (g) { var k = g.student_id + '|' + g.subject_id; (M[k] = M[k] || []).push(g); });
      var rows = ctx.students.filter(function (s) { return s.active || gs.some(function (g) { return g.student_id === s.id; }); }).map(function (s) {
        var cells = subs.map(function (sb2) { var l = M[s.id + '|' + sb2.id] || [], st = gStats(l); return { st: st, tr: trend(l), risk: atRisk(st) }; });
        var av = cells.filter(function (x) { return x.st.avg != null; });
        return { s: s, cells: cells, avg: av.length ? av.reduce(function (a, x) { return a + r2(x.st.avg); }, 0) / av.length : null, risks: subs.filter(function (sb2, i) { return cells[i].risk; }) };
      });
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
            r.cells.map(function (x, i) { return '<td class="nl-ac' + gClass(x.st.avg) + (x.risk ? ' nl-acr' : '') + '" title="' + esc(subs[i].name + ': ' + S.t('{n} jegy', { n: x.st.n })) + '">' + (x.st.avg == null ? '·' : fmtAvg(x.st.avg) + trendHtml(x.tr)) + '</td>'; }).join('') +
            '<td class="nl-ac nl-acall' + gClass(r.avg) + '"><b>' + fmtAvg(r.avg) + '</b></td></tr>';
        }).join('') + '</tbody><tfoot><tr><th scope="row">' + S.t('Osztályátlag') + '</th>' + colAvg.map(function (a) { return '<td class="nl-ac' + gClass(a) + '"><b>' + fmtAvg(a) + '</b></td>'; }).join('') + '<td></td></tr></tfoot></table></div>' +
        '<p class="muted nl-legend">' + S.t('Színek: a kerekített átlag (5 zöld … 1 piros). ↗ javul, ↘ romlik: az utolsó 3 jegy átlaga legalább fél jeggyel jobb / rosszabb a korábbiakénál. Az átlag súlyozott (a 200%-os jegy kétszer számít); a szöveges értékelés nem számít bele.') + '</p>';
      var csv = main.querySelector('#nl-acsv'); csv.disabled = false;
      csv.addEventListener('click', function () {
        csvDownload('atlagok-' + fileSafe(c.name) + '-' + f + '.csv', [[S.t('Diák')].concat(subs.map(function (s) { return s.name; }), [S.t('Összesített'), S.t('Bukásveszély')])].concat(rows.map(function (r) {
          return [r.s.full_name].concat(r.cells.map(function (x) { return x.st.avg == null ? '' : fmtAvg(x.st.avg); }), [fmtAvg(r.avg), r.risks.map(function (s) { return s.name; }).join(', ')]);
        })).concat([[S.t('Osztályátlag')].concat(colAvg.map(fmtAvg))]));
      });
    }).catch(function (e) { var box = main.querySelector('#nl-aw'); if (box) box.innerHTML = '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ---------- diáklap / szülői nézet: jegyek és átlagok ---------- */
  function viewSwitch(opt, on) {
    return '<nav class="nl-tabs nl-vsw" aria-label="' + esc(S.t('Nézet')) + '"><a class="chip' + (on === 'm' ? ' on' : '') + '" href="' + opt.self + '"' + (on === 'm' ? ' aria-current="page"' : '') + '>' + S.t('📅 Mulasztások, feljegyzések') + '</a>' +
      '<a class="chip' + (on === 'j' ? ' on' : '') + '" href="' + opt.self + '?nezet=jegyek"' + (on === 'j' ? ' aria-current="page"' : '') + '>' + S.t('🔢 Jegyek és átlagok') + '</a></nav>';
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
    main.innerHTML = opt.head + viewSwitch(opt, 'j') +
      '<div class="nl-bar">' + periodSel('nl-sper', f) + (opt.cid ? '<button type="button" class="btn" id="nl-sgcsv" disabled>' + S.t('⬇ CSV') + '</button>' : '') + '</div>' +
      '<div id="nl-gs">' + loading() + '</div>';
    flash = '';
    main.querySelector('#nl-sper').addEventListener('change', function () { location.hash = opt.self + '?nezet=jegyek&f=' + this.value; });
    fetchAll(function () { return sb.from('naplo_grades').select(GSEL).eq('student_id', opt.sid); }).then(function (gs) {
      if (t0 !== tok) return;
      var box = main.querySelector('#nl-gs');
      gs = (gs || []).filter(function (g) { return g.kind !== 'evkozi' || inPeriod(g, f, opt.cls); });
      var by = {};
      gs.forEach(function (g) { (by[g.subject_id] = by[g.subject_id] || []).push(g); });
      var subs = Object.keys(by).map(function (k) { return opt.sub[k] || { id: k, name: '?' }; }).sort(function (a, b) { return huSort(a.name, b.name); });
      if (!subs.length) { box.innerHTML = '<p class="muted card pad">' + S.t('Ebben az időszakban még nincs jegy. 🙂') + '</p>'; return; }
      var info = subs.map(function (s) {
        var l = by[s.id], ev = l.filter(function (g) { return g.kind === 'evkozi'; }).sort(byDate), st = gStats(ev);
        return { s: s, ev: ev, st: st, sug: suggest(st.avg), tr: trend(ev), felevi: l.filter(function (g) { return g.kind === 'felevi'; })[0], evvegi: l.filter(function (g) { return g.kind === 'evvegi'; })[0] };
      });
      var av = info.filter(function (x) { return x.st.avg != null; }), all = gStats(gs);
      var tot = av.length ? av.reduce(function (a, x) { return a + r2(x.st.avg); }, 0) / av.length : null;
      box.innerHTML = '<div class="nl-tiles">' + tile(fmtAvg(tot), S.t('átlag (az összes tantárgy)'), periodName(f), '') + tile(all.dist[5], S.t('ötös 🌟'), '', all.dist[5] ? 'ok' : '') + tile(all.n, S.t('osztályzat összesen'), '', '') + '</div>' +
        '<div class="nl-gsubs">' + info.map(function (x) {
          var nextG = x.sug ? Math.min(5, x.sug.g + (x.sug.g < 5 ? 1 : 0)) : 5;
          return '<section class="card pad nl-gsub" data-sub="' + x.s.id + '"><div class="nl-gsh"><h3>' + esc(x.s.name) + '</h3>' +
            (opt.canWrite && opt.canWrite(x.s.id) ? '<a class="chip" href="#/naplo/o/' + opt.cid + '/jegyek?t=' + x.s.id + '&f=' + f + '">' + S.t('✏️ Jegyek') + '</a>' : '') + '</div>' +
            '<div class="nl-gsrow"><div class="nl-bigavg' + gClass(x.st.avg) + '"><b>' + fmtAvg(x.st.avg) + '</b><small>' + S.t('átlag') + trendHtml(x.tr) + '</small></div>' +
            '<div class="nl-gsmeta">' + (x.sug ? '<p>' + S.t('Ha most zárnánk: {g} ({n})', { g: '<b>' + x.sug.g + '</b>', n: GNAME[x.sug.g] }) + (x.sug.edge ? ' <span class="badge l2">' + S.t('határeset') + '</span>' : '') + '</p>' : '<p class="muted">' + S.t('Még nincs osztályzat.') + '</p>') +
            (x.felevi || x.evvegi ? '<p>' + (x.felevi ? S.t('Félévi: ') + gChip(x.felevi, false) + ' ' : '') + (x.evvegi ? S.t('Év végi: ') + gChip(x.evvegi, false) : '') + '</p>' : '') +
            (x.st.n ? '<p class="muted">' + S.t('{n} osztályzat · ötös: {a}, négyes: {b}, hármas: {c}, kettes: {d}, egyes: {e}', { n: x.st.n, a: x.st.dist[5], b: x.st.dist[4], c: x.st.dist[3], d: x.st.dist[2], e: x.st.dist[1] }) + '</p>' : '') + '</div></div>' +
            '<div class="nl-gchips nl-gline" aria-label="' + esc(S.t('Jegyek időrendben')) + '">' + x.ev.map(function (g) { return gChip(g, false); }).join('') + '</div>' +
            (x.ev.length ? '<details class="nl-gdet"><summary>' + S.t('🕘 Idővonal ({n} jegy)', { n: x.ev.length }) + '</summary><ul class="nl-gtline">' + x.ev.slice().reverse().map(function (g) {
              return '<li>' + gChip(g, false) + '<span class="nl-gtl"><b>' + (GCATM[g.category] || '') + '</b>' + (g.kind === 'evkozi' && g.value && g.weight !== 100 ? ' <span class="badge' + (g.weight >= 200 ? ' l3' : '') + '">' + S.t('{w}% súly', { w: g.weight }) + '</span>' : '') +
                ' <small class="muted">' + huDate(g.date) + '</small>' + (g.topic ? '<br><span class="nl-nb">' + esc(g.topic) + '</span>' : '') + '</span></li>';
            }).join('') + '</ul></details>' : '') +
            (x.st.n ? '<details class="nl-calc"><summary>' + S.t('🎯 Mi kell a jobb jegyhez?') + '</summary><div class="nl-calcf">' +
              '<label class="nl-f nl-sm"><span>' + S.t('Ezt szeretném') + '</span><select data-c="g">' + [2, 3, 4, 5].map(function (v) { return '<option value="' + v + '"' + (v === nextG ? ' selected' : '') + '>' + S.t('{g} ({n}) – átlag {t}', { g: v, n: GNAME[v], t: fmtNum((v - 0.5).toFixed(2)) }) + '</option>'; }).join('') + '</select></label>' +
              '<label class="nl-f nl-sm"><span>' + S.t('A következő jegyeim') + '</span><select data-c="v">' + [5, 4, 3].map(function (v) { return '<option value="' + v + '">' + VWORD[v][0] + '</option>'; }).join('') + '</select></label>' +
              '<label class="nl-f nl-sm"><span>' + S.t('Súly') + '</span><select data-c="w">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (w[0] === 100 ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select></label></div>' +
              '<p class="nl-calcr" aria-live="polite"></p></details>' : '') + '</section>';
        }).join('') + '</div>' +
        '<p class="muted nl-legend">' + S.t('Az átlag súlyozott: a 200%-os (dupla) jegy kétszer annyit számít. A „Ha most zárnánk” csak becslés – a félévi és az év végi jegyet a tanár adja.') + '</p>';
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
              rows.push([x.s.name, g.date, g.kind === 'evkozi' ? S.t('évközi') : TERM[g.kind], g.kind === 'evkozi' ? (GCATM[g.category] || '').replace(/^\S+\s/, '') : '', g.kind === 'evkozi' ? g.weight : '', g.value || (TEXTGM[g.text_grade] || [0, ''])[1], g.topic || '']);
            });
          });
          rows.push([]); rows.push([S.t('Tantárgy'), S.t('Átlag'), S.t('Javasolt'), S.t('Félévi'), S.t('Év végi')]);
          info.forEach(function (x) { rows.push([x.s.name, fmtAvg(x.st.avg), x.sug ? x.sug.g : '', x.felevi ? gText(x.felevi) : '', x.evvegi ? gText(x.evvegi) : '']); });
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
      '<label class="nl-f nl-sm"><span>' + S.t('Tantárgy') + '</span><select id="nl-fsub"><option value="">' + S.t('mind') + '</option>' + subs.map(function (s) { return '<option value="' + s.id + '"' + (s.id === fs ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></label>' +
      (opt.cid ? '<button type="button" class="btn" id="nl-scsv" disabled>' + S.t('⬇ CSV') + '</button>' : '') + '</form>' +
      '<div id="nl-sum2">' + loading() + '</div><div id="nl-tl"></div>';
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
    Promise.all([
      q(filt(sb.from('naplo_attendance').select('lesson_id,subject_id,date,status,late_minutes,justification,updated_at').eq('student_id', opt.sid).neq('status', 'jelen'))),
      q(filt(sb.from('naplo_notes').select('id,lesson_id,subject_id,date,kind,body,created_at').eq('student_id', opt.sid)))
    ]).then(function (r) {
      var att = r[0] || [], nts = r[1] || [], ids = {};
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
            var k = KIND[it.n.kind] || [0, it.n.kind];
            body = '<span class="nl-ev ev-' + it.n.kind + '">' + k[1] + '</span>' + (it.n.body ? ' <span class="nl-nb">' + esc(it.n.body) + '</span>' : '');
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
            }).catch(function (e) { sel.disabled = false; alert(errText(e)); });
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
              else rows.push([it.d, it.p || '', sub ? sub.name : '', it.l && it.l.topic || '', (KIND[it.n.kind] || [0, it.n.kind])[1].replace(/^\S+\s/, ''), it.n.body || '', '']);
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
  function tile(n, l, sub, cls) { return '<div class="card nl-tile' + (cls ? ' t-' + cls : '') + '"><b>' + n + '</b><span>' + l + '</span>' + (sub ? '<small class="muted">' + sub + '</small>' : '') + '</div>'; }

  function pageStudentT(main, ctx, sid, params, seg) {
    var s = ctx.stu[sid];
    if (!s) { main.innerHTML = classHead(ctx, '') + '<p class="card pad">' + S.t('Ez a diák nincs az osztályban.') + '</p>'; return; }
    pageSheet(main, {
      sid: sid, name: s.full_name, cid: ctx.cls.id, cls: ctx.cls, sub: ctx.sub, params: params, seg: seg, canWrite: ctx.canWrite,
      self: '#/naplo/o/' + ctx.cls.id + '/diak/' + sid,
      canJu: function (subId) { return ctx.canWrite(subId); },
      head: classHead(ctx, '', [[S.t('Diákok'), '#/naplo/o/' + ctx.cls.id + '/diakok'], [s.full_name]]) + '<h2 class="nl-h2">📄 ' + esc(s.full_name) + (s.active ? '' : ' <small class="muted">' + S.t('(már nem jár az osztályba)') + '</small>') + '</h2>'
    });
  }
  function pageParent(main, sid, params, seg) {
    var t0 = tok;
    main.innerHTML = crumbs([[S.t('Gyermekem')]]) + loading();
    Promise.all([
      q(sb.from('naplo_students').select('id,full_name,class_id').eq('id', sid).maybeSingle()),
      q(sb.from('naplo_links').select('kind').eq('student_id', sid).eq('user_id', me.id).maybeSingle())
    ]).then(function (r) {
      var s = r[0];
      if (!s || !r[1]) { if (t0 === tok) main.innerHTML = crumbs([[S.t('Gyermekem')]]) + '<p class="card pad">' + S.t('Ehhez a diákhoz nem kapcsolódsz (vagy az osztályfőnök bontotta a kapcsolatot). Kérj új meghívókódot.') + '</p>'; return; }
      return Promise.all([
        q(sb.from('naplo_classes').select('id,name,school_year,school').eq('id', s.class_id).maybeSingle()),
        q(sb.from('naplo_subjects').select('id,name').eq('class_id', s.class_id))
      ]).then(function (x) {
        if (t0 !== tok) return;
        var c = x[0] || { name: '' }, sub = {};
        (x[1] || []).forEach(function (t) { sub[t.id] = t; });
        var self = r[1].kind === 'diak';
        pageSheet(main, {
          sid: sid, name: s.full_name, sub: sub, cls: c, params: params, seg: seg, self: '#/naplo/d/' + sid,
          head: crumbs([[s.full_name]]) + '<div class="nl-top"><h1>' + (self ? '🎒 ' : '👪 ') + esc(s.full_name) + ' <small class="muted">' + esc([c.name, c.school_year, c.school].filter(Boolean).join(' · ')) + '</small></h1></div>' +
            notice() + (flash ? '<p class="nl-flash card pad">' + esc(flash) + '</p>' : '') +
            '<p class="muted">' + S.t('Csak olvasható nézet: a mulasztások, a tanári feljegyzések és a jegyek. Kérdés esetén keresd a tanárt; hivatalos igazolást a hivatalos csatornán (KRÉTA, ellenőrző) adj le.') + '</p>' +
            '<details class="nl-more2"><summary class="muted">' + S.t('🔗 Kapcsolat bontása') + '</summary><p class="muted">' + S.t('Ha bontod, többé nem látod ezt a diákot (új kóddal újra kapcsolódhatsz).') + '</p><p><button type="button" class="btn nl-danger" id="nl-unl">' + S.t('🔗 Kapcsolat bontása') + '</button></p></details>'
        });
        var u = main.querySelector('#nl-unl');
        if (u) u.addEventListener('click', function () {
          if (!confirm(S.t('Biztosan bontod a kapcsolatot?'))) return;
          q(sb.from('naplo_links').delete().eq('student_id', sid).eq('user_id', me.id)).then(function () { flash = S.t('A kapcsolat bontva.'); location.hash = '#/naplo'; }, function (e) { alert(errText(e)); });
        });
      });
    }).catch(function (e) { if (t0 === tok) main.innerHTML = crumbs([[S.t('Gyermekem')]]) + '<p class="nl-msg bad">' + esc(errText(e)) + '</p>'; });
  }

  /* ================= útválasztás ================= */
  function route(main, seg, params) {
    var my = ++tok;
    guard = null;
    if (params && /^[A-Za-z0-9-]{12,16}$/.test(params.kod || '')) S.store.set('naplo.kod', params.kod);
    params = params || {};
    if (!online()) { main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' + notice() + offlineCard(); return; }
    main.innerHTML = crumbs() + loading();
    loadLib(function (err) {
      if (my !== tok) return;
      if (err) { main.innerHTML = crumbs() + '<h1>' + S.t('📒 Tanári napló') + '</h1>' + offlineCard(); return; }
      start().then(function () {
        if (my !== tok) return;
        if (seg[0] === 'jelszo') { pagePassword(main); return; }
        if (!me) { pageAuth(main, params); return; }
        return loadProfile().then(function (p) {
          if (my !== tok) return;
          if (!p) { pageName(main); return; }
          if (seg[0] === 'o' && UUID.test(seg[1] || '')) {
            return loadClass(seg[1]).then(function (ctx) {
              if (my !== tok) return;
              if (!ctx || !ctx.isTeacher) { main.innerHTML = crumbs([[S.t('Osztály')]]) + '<p class="card pad">' + S.t('Ez az osztály nem található, vagy nem vagy a tanára.') + ' <a href="#/naplo">' + S.t('Vissza') + '</a></p>'; return; }
              var t = seg[2] || 'orak';
              if (t === 'ora' && seg[3] && (seg[3] === 'uj' || UUID.test(seg[3]))) pageLesson(main, ctx, seg[3], params);
              else if (t === 'diak' && UUID.test(seg[3] || '')) pageStudentT(main, ctx, seg[3], params, seg);
              else if (t === 'jegy' && seg[3] && (seg[3] === 'uj' || seg[3] === 'felevi' || seg[3] === 'evvegi' || UUID.test(seg[3]))) pageColumn(main, ctx, seg[3], params);
              else if (t === 'jegyek') tabGrades(main, ctx, params);
              else if (t === 'atlagok') tabAverages(main, ctx, params);
              else if (t === 'diakok') tabStudents(main, ctx);
              else if (t === 'tantargyak') tabSubjects(main, ctx);
              else if (t === 'tanarok') tabTeachers(main, ctx);
              else if (t === 'osszesito') tabMonthly(main, ctx, params);
              else if (t === 'naplo') tabAudit(main, ctx, params);
              else if (t === 'beallitas') tabSettings(main, ctx);
              else tabLessons(main, ctx, params);
            });
          }
          if (seg[0] === 'd' && UUID.test(seg[1] || '')) { pageParent(main, seg[1], params, seg); return; }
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
    route(main, (rest || []).slice(0, 4), params || {});
    return true;
  } });
})();
