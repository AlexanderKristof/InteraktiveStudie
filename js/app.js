/* MiTudi – alkalmazás: útválasztás, oldalak, keresés, kvíz, haladás. */
(function () {
  'use strict';
  var S = window.STUDIE;
  var esc = S.esc, md = S.md, norm = S.norm;
  var main = document.getElementById('main');
  if (S.attachTroubles) S.attachTroubles();
  if (S.attachKapcsolas) S.attachKapcsolas();
  var T = S.t;
  /* a lecke „level” mezője (1–3) a tantárgyon BELÜLI nehézség; a feliratok egyeznek a statikus oldalakéval (tools/seo.js) */
  var LEVELS = { 1: [T('alapszint'), 'l1'], 2: [T('középszint'), 'l2'], 3: [T('haladó'), 'l3'] };

  /* ---------- haladás ---------- */
  var progress = S.store.get('progress', {});
  function lessonKey(sid, lid) { return sid + '/' + lid; }
  function isDone(sid, lid) { var p = progress[lessonKey(sid, lid)]; return !!(p && p.done); }
  function setProgress(key, patch) {
    progress = S.store.get('progress', {}); /* frissen olvasva: egy mentés-betöltés / szinkron közben átírhatta */
    progress[key] = Object.assign({}, progress[key] || {}, patch);
    S.store.set('progress', progress);
  }
  function subjectStats(s) {
    var done = s.lessons.filter(function (l) { return isDone(s.id, l.id); }).length;
    return { done: done, total: s.lessons.length, pct: s.lessons.length ? Math.round(done / s.lessons.length * 100) : 0 };
  }
  S.progress = { setProgress: setProgress, get: function (k) { return progress[k]; } };

  function subjectById(id) { return S.subjects.filter(function (s) { return s.id === id; })[0]; }

  /* ---------- 🎚️ tananyag-szint: kezdőlapi választó ('kezdo.szint'), keresés, címkék ----------
   * Kódok: alt · kozep · szakma · egyetem · felnott (+ a választóban: tanar). A besorolás a tantárgy „stage” mezőjéből jön
   * (mint js/szintek.js), az egyetemi kurzusok (S.courses) „egyetem”. */
  var SZINT = [['alt', '🎒', 'Általános iskola (5–8.)', 'általános'], ['kozep', '🏫', 'Középiskola', 'középiskola'], ['szakma', '🛠️', 'Szakma', 'szakma'],
    ['egyetem', '🎓', 'Egyetem', 'egyetem'], ['felnott', '🧭', 'Felnőtt élet', 'felnőtt'], ['tanar', '🍎', 'Tanár vagyok', 'tanár']];
  var STAGE2SZ = { altalanos: 'alt', kozep: 'kozep', szakma: 'szakma', elet: 'felnott', sport: 'felnott' };
  function szintRow(k) { return SZINT.filter(function (x) { return x[0] === k; })[0] || null; }
  S.SZINTEK = SZINT;
  S.szintOf = function (x) {
    if (!x) return '';
    if (typeof x === 'string') { var s0 = subjectById(x); if (s0) x = s0; else return S.courseById && S.courseById(x) ? 'egyetem' : ''; }
    if (!x.lessons && (x.terms || x.kind === 'Egyetem')) return 'egyetem';
    return STAGE2SZ[x.stage || 'kozep'] || '';
  };
  S.szintNev = function (k) { var r = szintRow(k); return r ? T(r[3]) : ''; };
  S.szintCimke = function (k) { var r = szintRow(k); return r ? '<span class="ks-lvl ks-lvl-' + k + '" title="' + esc(T('Szint: {x}', { x: T(r[2]) })) + '">' + T(r[3]) + '</span>' : ''; };
  S.kezdoSzint = function () { var v = S.store.get('kezdo.szint', ''); return szintRow(v) ? v : ''; };
  /* egy darabban megjelenő ikon: az összetett (ZWJ) emojiból az utolsó tagot tartjuk meg (👩‍🏫 → 🏫, 👨‍🍳 → 🍳) */
  function ico1(x) { x = String(x || ''); return x.indexOf('\u200d') < 0 ? x : x.split('\u200d').pop(); }
  S.ico1 = ico1;
  /* első látogatás: se haladás, se korábbi látogatás jele – ilyenkor az eddigi frissítések nem „újak” a látogatónak */
  S.firstVisit = !S.store.get('kezdo.elso', null) && !S.store.get('last', null) && !Object.keys(S.store.get('progress', {})).length &&
    !Object.keys(S.store.get('ujdonsag.latott', {})).length && !Object.keys(S.store.get('activity', {})).length;
  if (S.firstVisit) {
    S.store.set('kezdo.elso', new Date().toISOString().slice(0, 10));
    var seen0 = {}; (S.news || []).forEach(function (n) { seen0[n.id] = 1; });
    if ((S.news || []).length) S.store.set('ujdonsag.latott', seen0);
  }

  /* ---------- kvíz (leckékhez és modellekhez is) ---------- */
  S.renderQuiz = function (box, quiz, key) {
    var order = S.shuffle(quiz);
    var i = 0, score = 0, qid = 'qz' + Math.random().toString(36).slice(2, 8), moved = false;
    function show() {
      if (i >= order.length) return finish();
      var q = order[i];
      var opts = S.shuffle(q.options.map(function (t, k) { return { t: t, ok: k === q.answer }; }));
      box.innerHTML =
        '<div class="progress">' + T('{i} / {n} kérdés', { i: i + 1, n: order.length }) + '</div>' +
        '<div class="q" id="' + qid + '-q" tabindex="-1">' + S.inline(q.q) + '</div>' +
        '<div class="opts" role="group" aria-labelledby="' + qid + '-q">' + opts.map(function (o, k) {
          return '<button type="button" class="opt" data-k="' + k + '">' + S.inline(o.t) + '</button>';
        }).join('') + '</div><div class="after"></div>';
      if (moved) { var qe = box.querySelector('.q'); if (qe) qe.focus(); }
      var shownAt = Date.now(); /* dupla koppintás a „Következő” gombon: az új kérdés első 300 ms-a nem számít */
      box.querySelectorAll('.opt').forEach(function (b) {
        b.addEventListener('click', function () {
          if (Date.now() - shownAt < 300 || b.disabled) return;
          var picked = opts[+b.dataset.k];
          if (picked.ok) score++;
          if (S.srsRecord) S.srsRecord(q, picked.ok, { label: document.title.replace(/ – MiTudi$/, '') || 'Kvíz', href: location.hash });
          if (S.logAnswer) S.logAnswer({ key: key, q: q.q, your: picked.t, right: q.options[q.answer], href: location.hash, label: document.title.replace(/ – MiTudi$/, '') }, picked.ok);
          box.querySelectorAll('.opt').forEach(function (x) {
            x.disabled = true;
            if (opts[+x.dataset.k].ok) { x.classList.add('right'); x.insertAdjacentHTML('beforeend', '<span class="sr-only"> – ' + T('helyes válasz') + '</span>'); }
          });
          if (!picked.ok) { b.classList.add('wrong'); b.insertAdjacentHTML('beforeend', '<span class="sr-only"> – ' + T('a te válaszod, hibás') + '</span>'); }
          box.querySelector('.after').innerHTML =
            '<div class="explain" id="' + qid + '-x"><b>' + (picked.ok ? T('✔ Helyes!') : T('✘ Nem egészen.')) + '</b> ' + S.inline(q.explain || '') + '</div>' +
            '<div class="row" style="margin-top:12px"><button type="button" class="btn primary next" aria-describedby="' + qid + '-x">' +
            (i + 1 < order.length ? T('Következő kérdés →') : T('Eredmény')) + '</button></div>';
          var nx = box.querySelector('.next');
          nx.addEventListener('click', function () { i++; moved = true; show(); });
          nx.focus();
        });
      });
    }
    function finish() {
      var pct = Math.round(score / order.length * 100);
      var best = 0;
      if (key) {
        var p = progress[key] || {};
        best = Math.max(p.quizBest || 0, pct);
        setProgress(key, { quizBest: best });
      }
      var msg = pct === 100 ? T('Hibátlan! Mehetsz tovább.') : pct >= 70 ? T('Szép munka! Egy kis ismétlés és meglesz a 100%.') : T('Érdemes még egyszer átolvasni a leckét, aztán újra próbálni.');
      box.innerHTML = '<div class="score">' + score + ' / ' + order.length + '</div><p>' + msg + '</p>' +
        (key ? '<p class="muted">' + T('Legjobb eredményed: {p}%', { p: best }) + '</p>' : '') +
        '<button type="button" class="btn retry">' + T('↻ Újra') + '</button>';
      var sc = box.querySelector('.score'); if (sc && moved) { sc.setAttribute('tabindex', '-1'); sc.focus(); }
      box.querySelector('.retry').addEventListener('click', function () { order = S.shuffle(quiz); i = 0; score = 0; moved = true; show(); });
    }
    show();
  };

  /* ---------- widget beillesztése ---------- */
  function mountWidgets(root) {
    root.querySelectorAll('[data-widget]').forEach(function (el) {
      var spec = JSON.parse(el.dataset.widget);
      var fn = S.widgets[spec.type];
      /* ⚡ részbetöltés közben a widget modulja még úton lehet: a betöltés végén illesztjük be */
      if (!fn && S.lazyReady === false && S.afterLazy) {
        el.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Tananyag betöltése…') + '</div>';
        S.afterLazy(function () { if (el.isConnected) { el.innerHTML = ''; mountWidgets({ querySelectorAll: function () { return [el]; } }); } });
        return;
      }
      if (!fn) { el.innerHTML = '<p class="muted">' + T('Ismeretlen interaktív elem: {x}', { x: esc(spec.type) }) + '</p>'; return; }
      try { fn(el, spec.options || {}); if (S.a11ySvg) S.a11ySvg(el, '', 'svg.w-svg'); }
      catch (e) { el.innerHTML = '<p class="muted">' + T('Hiba az interaktív elem betöltésekor.') + '</p>'; if (window.console) console.error(e); }
    });
  }
  S.mountWidgets = mountWidgets;
  function widgetSlot(w) { return '<div class="widget card" data-widget="' + esc(JSON.stringify(w)) + '"></div>'; }

  /* ---------- oldalak ---------- */
  function setNav(which) {
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('active', a.dataset.nav === which); });
  }
  function title(t) { document.title = t ? t + ' – MiTudi' : T('MiTudi – interaktív tanulás'); }

  function workshopRow(lv, inLv, head) {
    var W = [['feladatok', '🧮', 'Feladatmegoldó', 'Matek, fizika, kémia, pénzügy – tippekkel és lépésenkénti megoldással', 'alt kozep szakma tanar'],
      ['labor', '🧪', 'Virtuális labor', 'Kísérletek fizikából és kémiából, veszély nélkül', 'alt kozep tanar'],
      ['aramkor', '🔌', 'Áramkör-labor', 'Építs áramkört, és mérd meg, mi történik', 'kozep szakma'],
      ['szimulatorok', '💹', 'Gazdasági szimulátorok', 'Tőzsdejáték, saját vállalkozás, családi költségvetés – kockázat nélkül', 'kozep felnott'],
      ['palya', '🧭', 'Pályaorientáció', 'Milyen szakma illik hozzád? Teszt és szakma-profilok', 'kozep szakma'],
      ['parbaj', '⚔️', 'Párbaj', 'Kvízcsata egy telefonon vagy kihívó linkkel', 'alt kozep szakma tanar'],
      ['szoba', '🌐', 'Online párbajszoba', 'Hívd meg a barátaidat linkkel vagy kóddal, és versenyezzetek élőben', 'alt kozep szakma tanar'],
      ['heti', '🏆', 'Heti kihívás', 'Heti 10 kérdés mindenkinek ugyanaz – gyűjts pontot, és kerülj fel a ranglistára!', 'alt kozep'],
      ['tanuloszoba', '👥', 'Tanulószoba', 'Hozz létre tanulószobát, hívd meg a többieket, és lássátok egymás eredményeit', 'alt kozep tanar'],
      ['naplo', '📒', 'Tanári napló', 'Órák, jelenlét, feljegyzések – a KRÉTA mellé, szülői nézettel', 'tanar'],
      ['tervezo', '🧩', 'Tanári tervező', 'Nyomtatható feladatlapok, óratervek, oklevelek, ültetési rend és értékelőlapok', 'tanar'],
      ['sajat', '✏️', 'Saját kérdések', 'Írj saját kártyákat, és oszd meg a barátaiddal', 'kozep tanar'],
      ['erettsegi', '🎓', 'Érettségi próbavizsga', '6 tantárgy, időre, pontozással és javítókulccsal', 'kozep tanar'],
      ['kodolas', '💻', 'Programozás játszva', 'Robot a rácson és algoritmusok, lépésenkénti futtatással', 'alt kozep'],
      ['szabadulo', '🔐', 'Szabadulószoba', 'Törd fel a lakatokat fizika-, matek- és kémiafeladatokkal', 'alt kozep'],
      ['idovonal', '🕰️', 'Idővonal és térképek', 'Történelem az őskortól napjainkig, kattintható térképekkel', 'alt kozep tanar'],
      ['gyengepontok', '🎯', 'Gyengepont-térkép', 'Hol hibázol a legtöbbet? Célzott gyakorlás', 'kozep szakma egyetem'],
      ['magyarazd', '🗣️', 'Magyarázd el!', 'Írd le a saját szavaiddal – az app megmondja, mi hiányzik', 'kozep'],
      ['fuzet', '📓', 'Nyomtatható jegyzetfüzet', 'Bármely tantárgyból szép összefoglaló füzet', 'kozep egyetem tanar'],
      ['kepletek', '📐', 'Képletgyűjtemény', '238 képlet kalkulátorral: bármelyik betűt kiszámolja, lépésenként', 'kozep szakma egyetem'],
      ['jatekter', '🎱', 'Fizikai játéktér', 'Hajítás, ütközés, hídépítés, holdraszállás – saját fizikamotor', 'kozep egyetem'],
      ['molekula', '⚗️', 'Molekulaépítő', 'Építs molekulát, az app felismeri és 3D-ben megmutatja', 'kozep egyetem'],
      ['hangos', '🎧', 'Hangos tanulás', 'Leckék podcastként, felolvasott kvízzel – képernyő nélkül', 'kozep felnott egyetem'],
      ['penzterv', '💼', 'Pénzügyi terv és háztartás', 'Költségvetés, célok, nyugdíj, hitelek, energiaszámla, napelem és szigetelés – kalkulátorok', 'felnott'],
      ['szulo', '👪', 'Szülői felület', 'Mit gyakorolt a gyerek, célok, heti jelentés – minden az eszközön marad', 'felnott tanar'],
      ['kritikus', '🔍', 'Kritikus gondolkodás', 'Álhír-felismerő, érvelési hibák, félrevezető grafikonok, reklámtrükkök', 'kozep felnott'],
      ['zene', '🎵', 'Zene', 'Zongora, ritmus, hallásfejlesztés, kottaolvasás és hangszerek', 'alt'],
      ['rajz', '🎨', 'Rajz', 'Rajztechnikák lépésenként, mellette rajzvászon mentéssel', 'alt'],
      ['agytorna', '🧩', 'Agytorna', 'Sudoku, mintázatok, memória, téri látás és logikai rejtvények – napi feladvánnyal', 'alt felnott'],
      ['gepeles', '⌨️', 'Gépelés-tanuló', 'Tízujjas gépírás magyar billentyűzeten, ékezetekkel és sebességméréssel', 'alt felnott'],
      ['digi', '🖱️', 'Digitális gyakorló', 'Táblázatkezelés, e-mail-írás, jelszómérő és adathalász-kvíz – lépésről lépésre, időseknek is', 'felnott'],
      ['karrier', '💼', 'Karrier-műhely', 'Interjú-szimulátor, helyzetgyakorlatok, Eisenhower-mátrix és prezentáció-időzítő', 'szakma felnott egyetem'],
      ['szamolas', '🔢', 'Számolás játszva', 'Szorzótábla, fejszámolás, óra, pénz és pizzatörtek 6–10 éveseknek', 'alt'],
      ['mesek', '📖', 'Felfedező mesék', 'Interaktív mesék, amelyekben te döntesz – természet, test, történelem, biztonság', 'alt'],
      ['szokartyak', '🖼️', 'Képes szókártyák – angol', 'Angol szavak saját rajzzal és kiejtéssel (amerikai vagy brit), 1–8. évfolyam – tanároknak gyűjteménnyel, kivetítővel', 'alt tanar'],
      ['fuzetek', '📚', 'Miért? Hogyan? – képes füzetek', 'Lapozható, rajzos füzetek kvízzel és matricagyűjtéssel 6–12 éveseknek', 'alt'],
      ['projektek', '🏕️', 'Táborok és projektek', 'Többhetes, lépésről lépésre vezetett projektek oklevéllel és tábori programmal', 'alt kozep'],
      ['kvizest', '🎉', 'Családi kvízest', 'Több játékos egy képernyőn, mindenki a saját korának megfelelő kérdést kapja', 'alt felnott tanar'],
      ['biosim', '🧫', 'Biológiai szimulációk', 'Róka–nyúl populációk, öröklődés, járványmodell és evolúció – kipróbálható modellekkel', 'kozep egyetem'],
      ['jegyzetkartya', '🪄', 'Jegyzetből kártya', 'A jegyzeteidből automatikus tanulókártyák és kérdések', 'kozep egyetem'],
      ['naptar', '🗓️', 'Jeles napok naptára', 'Ünnepek, évfordulók, világnapok – ismertető és mini-kvíz', 'alt tanar'],
      ['terkep', '🗺️', 'Térképjáték', 'Országok, fővárosok, megyék, folyók – bökj a térképre!', 'alt kozep'],
      ['irodalom', '📕', 'Irodalmi kalauz', 'Kötelező olvasmányok: szereplők hálója, cselekmény-idővonal, értelmezés, kvíz', 'alt kozep tanar'],
      ['vizsga', '🚗', 'KRESZ és szakmai vizsgák', 'KRESZ-gyakorló és szakmai próbavizsgák időre, témánkénti kiértékeléssel', 'szakma felnott'],
      ['autotervezo', '🚗', 'Autótervező műhely', 'Karosszéria, alváz, felni, gumi, fék – közúti és pályás autó, minden döntés előnyével és hátrányával', 'kozep szakma felnott'],
      ['szakmasim', '🧰', 'Szakmai szimulátorok', 'Multiméteres hibakeresés, autódiagnosztika (OBD-II), betegállapot-pontozás (NEWS2)', 'szakma'],
      ['szinkron', '🔄', 'Átvitel másik eszközre', 'Haladás telefonról gépre linkkel vagy QR-kóddal', '']]
      .filter(function (w) { return S.routes && S.routes[w[0]]; });
    /* szint szerinti szűrés: inLv === true → csak a választott szinthez tartozók, false → a többi, undefined → mind */
    if (lv) W = W.filter(function (w) { return (' ' + w[4] + ' ').indexOf(' ' + lv + ' ') >= 0 === inLv; });
    /* általános iskolában a kicsiknek (1–4. osztály) szóló részek kerülnek előre */
    if (lv === 'alt' && inLv) { var KIDS = ['szamolas', 'mesek', 'fuzetek']; W = W.filter(function (w) { return KIDS.indexOf(w[0]) >= 0; }).concat(W.filter(function (w) { return KIDS.indexOf(w[0]) < 0; })); }
    return W.length ? '<div class="section-title" style="margin-top:22px"><h2>' + (head || T('🛠 Interaktív műhely')) + '</h2>' + (lv ? '<span class="muted">' + T('{n} eszköz', { n: W.length }) + '</span>' : '') + '</div><div class="role-row">' + W.map(function (w) {
      return '<a class="card role-card" href="#/' + w[0] + '"><span class="ico">' + w[1] + '</span><b>' + T(w[2]) + '</b><small>' + T(w[3]) + '</small></a>'; }).join('') + '</div>' : '';
  }
  /* a kezdőlapi csempéken a szakszavak rövid magyarázata (a tantárgy adata változatlan marad) */
  var GLOSS = [[/\bBMS\b/, 'BMS (akkuvezérlő elektronika)'], [/\bCOP\b/, 'COP (1 kWh áramból hány kWh hő lesz)'],
    [/^Kommunikáció és aktív hallgatás/, 'Együttműködési („soft”) készségek: kommunikáció és aktív hallgatás']];
  function gloss(s, txt) {
    if (S.lang !== 'hu' || s._tr) return txt;
    GLOSS.forEach(function (g) { txt = txt.replace(g[0], g[1]); });
    return txt;
  }
  function subjectTile(s) {
    var st = subjectStats(s);
    return '<a class="card tile" style="--tile:' + s.color + '" href="#/tantargy/' + s.id + '">' +
      '<span class="ico">' + ico1(s.icon) + '</span><h3>' + esc(s.title) + S.trBadge(s) + '</h3><p' + S.huTitleAttr(s) + '>' + esc(gloss(s, s.description)) + '</p>' +
      '<span class="meta ks-meta"><span>' + T('{n} lecke · {d} kész', { n: st.total, d: st.done }) + '</span>' + S.szintCimke(S.szintOf(s)) + '</span><span class="bar"><i style="width:' + st.pct + '%"></i></span></a>';
  }
  function stageSections(keep) {
    return S.STAGES.map(function (stg) {
      var list = S.subjects.filter(function (s) { return (s.stage || 'kozep') === stg[0] && (!keep || keep(s)); });
      if (S.lang !== 'hu') list = list.filter(function (s) { return s._tr; }).concat(list.filter(function (s) { return !s._tr && s.region !== 'HU'; }), list.filter(function (s) { return !s._tr && s.region === 'HU'; }));
      if (!list.length) return '';
      return '<div class="section-title"><h2>' + T(stg[1]) + '</h2><span class="muted">' + T('{n} tantárgy', { n: list.length }) + '</span></div>' +
        '<div class="grid">' + list.map(subjectTile).join('') + '</div>';
    }).join('');
  }
  /* „Kezdd itt”: szintenként egy ajánlott első lépés (leckénél az első még el nem végzett) */
  function firstOpen(sid) {
    var s = subjectById(sid); if (!s || !s.lessons || !s.lessons.length) return null;
    var l = s.lessons.filter(function (x) { return !isDone(s.id, x.id); })[0] || s.lessons[0];
    return { href: '#/lecke/' + s.id + '/' + l.id, t: l.title, sub: s.title, ico: s.icon };
  }
  function startFor(k) {
    var x = k === 'alt' ? firstOpen('mat-alap') : k === 'kozep' ? firstOpen('matematika') : k === 'felnott' ? firstOpen('penz-mindennap') : null;
    if (k === 'szakma') x = { href: '#/palya', t: T('Milyen szakma illik hozzád?'), sub: T('Pályaorientációs teszt'), ico: '🧭' };
    if (k === 'egyetem') x = { href: '#/egyetem', t: T('Egyetemi kurzusok'), sub: T('Szakszótár, képletek, tanulókártyák'), ico: '🎓' };
    if (k === 'tanar') x = { href: '#/tanaroknak', t: T('Tanároknak'), sub: T('Dolgozat-összeállító, tanmenet, ötletek'), ico: '🍎' };
    return x || { href: '#/felfedezo/okostelefon', t: T('Szedj szét egy okostelefont!'), sub: T('Mi miből áll?'), ico: '📱' };
  }
  function pickerHtml(k) {
    var r = szintRow(k), st = startFor(k);
    return '<div class="ks-box" role="group" aria-labelledby="ks-q"><div class="ks-head"><b id="ks-q" class="ks-q">' + (r ? T('Ezt tanulod:') : T('Hányadikos vagy / mit tanulsz?')) + '</b>' +
      (r ? ' <span class="ks-cur">' + r[1] + ' ' + T(r[2]) + '</span> <button type="button" class="ks-valt" id="ks-valt" aria-expanded="false" aria-controls="ks-opts">' + T('váltás') + '</button>' : '') + '</div>' +
      '<div class="ks-opts" id="ks-opts"' + (r ? ' hidden' : '') + '>' + SZINT.map(function (x) {
        return '<button type="button" class="ks-opt' + (x[0] === k ? ' on' : '') + '" data-ksz="' + x[0] + '" aria-pressed="' + (x[0] === k) + '"><span aria-hidden="true">' + x[1] + '</span> ' + T(x[2]) + '</button>';
      }).join('') + (r ? '<button type="button" class="ks-opt ks-none" data-ksz="">' + T('Mindent mutass') + '</button>' : '') + '</div>' +
      '<a class="ks-start" id="ks-start" href="' + st.href + '"><span class="ks-start-ico" aria-hidden="true">' + ico1(st.ico) + '</span><span class="ks-start-t"><small>' + T('Kezdd itt') + ' · ' + esc(st.sub) + '</small><b>' + esc(st.t) + '</b></span><span class="ks-start-go" aria-hidden="true">→</span></a></div>';
  }
  function courseTiles() {
    var cs = S.courses || [];
    return cs.length ? '<div class="section-title"><h2>' + T('🎓 Egyetemi kurzusok') + '</h2><span class="muted">' + T('{n} kurzus', { n: cs.length }) + '</span></div><div class="grid">' + cs.map(function (c) {
      return '<a class="card tile" href="#/egyetem/' + c.id + '"><span class="ico">' + ico1(c.icon) + '</span><h3>' + esc(c.title) + '</h3><p>' + esc(c.description || '') + '</p><span class="meta ks-meta"><span>' + T('{n} szakszó', { n: (c.terms || []).length }) + '</span>' + S.szintCimke('egyetem') + '</span></a>';
    }).join('') + '</div>' : '';
  }
  function pageHome() {
    setNav('home'); title('');
    var k = S.kezdoSzint(), r = szintRow(k);
    var last = S.store.get('last', null);
    var lastHtml = '';
    if (last) {
      var ls = subjectById(last.s);
      var ll = ls && ls.lessons.filter(function (l) { return l.id === last.l; })[0];
      if (ll) lastHtml = '<a class="card tile" style="--tile:' + ls.color + ';margin-top:20px;flex-direction:row;align-items:center" href="#/lecke/' + ls.id + '/' + ll.id + '">' +
        '<span class="ico">' + ico1(ls.icon) + '</span><span><small class="muted">' + T('Folytasd, ahol abbahagytad') + '</small><h3 style="margin:0">' + esc(ll.title) + '</h3><p>' + esc(ls.title) + '</p></span></a>';
    }
    var models = Object.keys(S.models).map(function (k2) { return S.models[k2]; });
    var narrow = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
    /* az Újdonságok-kártya csak visszatérő látogatónak és csak akkor, ha van még meg nem nézett frissítés */
    var news = S.newsHomeCard && S.lang === 'hu' && !S.firstVisit && S.newsUnseen && S.newsUnseen().length ? S.newsHomeCard() : '';
    var catalog;
    if (r) {
      var recS = S.subjects.filter(function (s) { return k === 'tanar' ? s.id === 'tanari' : S.szintOf(s) === k; }), recIds = {};
      recS.forEach(function (s) { recIds[s.id] = 1; });
      catalog = '<div class="section-title ks-rec-h"><h2>' + T('✨ Neked ajánlott') + ' · ' + r[1] + ' ' + T(r[2]) + '</h2>' + (recS.length ? '<span class="muted">' + T('{n} tantárgy', { n: recS.length }) + '</span>' : '') + '</div>' +
        (recS.length ? '<div class="grid">' + recS.map(subjectTile).join('') + '</div>' : '') + (k === 'egyetem' ? courseTiles() : '') +
        workshopRow(k, true, T('🛠 Neked való eszközök')) +
        '<details class="ks-rest"><summary><b>' + T('📂 Minden más') + '</b> <span class="muted">' + T('a többi tantárgy és eszköz, minden szinten') + '</span></summary>' +
        stageSections(function (s) { return !recIds[s.id]; }) + workshopRow(k, false, T('🛠 További eszközök')) + '</details>';
    } else catalog = stageSections();
    main.innerHTML =
      '<section class="hero ks-hero">' + (S.kabala ? '<span class="mt-kabala mt-hero-kabala">' + S.kabala('koszon', 132) + '</span>' : '') + '<h1>' + T('Tanulj bármit, a saját tempódban.') + '</h1>' +
      '<p class="lead">' + T('Interaktív leckék, kísérletek és kvízek, és egy felfedező, amely alkatrészeire szedve mutatja meg, mi miből áll és hogyan készül. Letöltés után internet nélkül is működik.') + '</p>' +
      '<form class="search-big" id="hero-search" role="search"><input type="search" name="q" placeholder="' + esc(narrow ? T('Mi érdekel? pl. atom, Ohm-törvény') : T('Mi érdekel? pl. processzor, atom, Ohm-törvény…')) + '" aria-label="' + esc(T('Keresés')) + '"><button class="btn primary" type="submit"><span aria-hidden="true">🔎</span> <span class="ks-sb">' + T('Keresés') + '</span></button></form>' +
      pickerHtml(k) +
      '<div class="chips">' + (S.lang === 'hu' ? ['processzor', 'atom', 'akkumulátor', 'Ohm', 'FI relé', 'Pitagorasz', 'négyütemű motor', 'honfoglalás'] : ['processor', 'atom', 'cell', 'Ohm', 'Pythagoras', 'heart', 'four-stroke engine', 'photosynthesis']).map(function (c) {
        return '<a class="chip" href="#/kereses?q=' + encodeURIComponent(c) + '">' + esc(c) + '</a>';
      }).join('') + '<a class="chip" href="#/tartalom" style="border-style:dashed">' + T('📚 Teljes tartalomjegyzék') + '</a></div>' + news + (S.seasonalCard && S.lang === 'hu' ? S.seasonalCard() : '') + (S.srsHomeCard ? S.srsHomeCard() : '') + (S.parentGoalCard ? S.parentGoalCard() : '') + lastHtml + dailyHtml() + examHtml() + factDayHtml() + '</section>' +
      ((S.paths || []).length ? '<div class="section-title"><h2>' + T('🧭 Válassz célt') + (S.lang !== 'hu' ? S.trBadge({}) : '') + '</h2><a href="#/utvonalak">' + T('Összes útvonal →') + '</a></div><p class="muted" style="margin-top:-6px">' + T('Lépésről lépésre végigvezető tanulási tervek, tantárgyakon átívelve.') + '</p><div class="grid"' + S.huAttr({}) + '>' + S.pathCards(4) + '</div>' : '') +
      catalog +
      '<div class="section-title"><h2>' + T('Mi miből áll?') + '</h2><a href="#/felfedezo">' + T('Összes →') + '</a></div>' +
      '<p class="muted" style="margin-top:-6px">' + T('Szedd szét, kattints rá, nézz bele. Minden alkatrésznél megtudod, mi az, miből van és hogyan gyártják.') + '</p>' +
      '<div class="grid">' + (S.lang === 'hu' ? models : models.filter(function (m) { return m._tr; }).concat(models.filter(function (m) { return !m._tr; }))).slice(0, 4).map(modelTile).join('') + '</div>' +
      ((S.courses || []).length && k !== 'egyetem' ? '<a class="card uni-band" href="#/egyetem" style="text-decoration:none;color:inherit"><span class="ico">🎓</span><span><h2 style="margin:0">' + T('Egyetemistáknak') + '</h2>' +
        '<span class="muted">' + T('Szakszótár ábrákkal és angol megfelelővel, kattintható képletek, fogalomtérkép és tanulókártyák:') + ' ' +
        S.courses.map(function (c) { return esc(c.title); }).join(', ') + '.</span></span><span class="btn primary">' + T('Megnyitás →') + '</span></a>' : '') +
      (S.pageSport ? '<a class="card uni-band sport-band" href="#/sport" style="text-decoration:none;color:inherit;margin-top:14px"><span class="ico">⚽</span><span><h2 style="margin:0">' + T('Sport és tudomány') + '</h2>' +
        '<span class="muted">' + T('Foci, Forma–1, kosárlabda, úszás, tenisz és még sok más: a sport fizikája, edzéstudomány, rekordok és igaz történetek a kedvenc sportolóidról.') + '</span></span><span class="btn primary">' + T('Megnyitás →') + '</span></a>' : '') +
      (S.pageTanaroknak ? '<div class="role-row"><a class="card role-card" href="#/tanaroknak"><span class="ico">🍎</span><b>' + T('Tanároknak') + '</b><small>' + T('Dolgozat-összeállító, osztálydolgozat-link, tanmenet, ötletek az órára') + '</small></a>' +
        '<a class="card role-card" href="#/edzoknek"><span class="ico">🏋️</span><b>' + T('Edzőknek') + '</b><small>' + T('Terhelés-kalkulátor, edzéstervezés, sérülésmegelőzés') + '</small></a>' +
        '<a class="card role-card" href="#/setup"><span class="ico">🏁</span><b>' + T('Motorsport') + '</b><small>' + T('Versenyautó-beállítás (setup): légy versenymérnök!') + '</small></a></div>' : '') + (r ? '' : workshopRow());
    if (S.bindFacts) S.bindFacts(main);
    main.querySelector('#hero-search').addEventListener('submit', function (e) {
      e.preventDefault();
      var q = e.target.q.value.trim();
      if (q) location.hash = '#/kereses?q=' + encodeURIComponent(q);
    });
    main.querySelectorAll('[data-ksz]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-ksz');
        S.store.set('kezdo.szint', v);
        var y = window.scrollY; pageHome(); window.scrollTo(0, y);
        var go = main.querySelector(v ? '#ks-start' : '.ks-opt'); if (go) go.focus({ preventScroll: true });
        if (S.announce) S.announce(v ? T('Kiválasztva: {x}. Lent a neked ajánlott tantárgyak.', { x: T(szintRow(v)[2]) }) : T('Minden tantárgy látszik.'));
      });
    });
    var vb = main.querySelector('#ks-valt');
    if (vb) vb.addEventListener('click', function () {
      var o = main.querySelector('#ks-opts'); o.hidden = !o.hidden; vb.setAttribute('aria-expanded', String(!o.hidden));
      if (!o.hidden) { var on = o.querySelector('.ks-opt.on') || o.querySelector('.ks-opt'); on.focus(); }
    });
  }
  function examHtml() {
    if (!S.examReminder) return '';
    return S.examReminder() || '<a class="card daily" href="#/felkeszito" style="text-decoration:none;color:inherit"><span class="ico">📅</span><span><b>' + T('Dolgozatot vagy vizsgát írsz?') + '</b><small>' + T('Add meg, miből és mikor: napokra bontott tervet, próbavizsgát és összefoglalót kapsz.') + '</small></span><span class="btn">' + T('Tervet kérek →') + '</span></a>';
  }
  function factDayHtml() {
    var f = S.factOfDay && S.factOfDay();
    if (!f) return '';
    return '<div class="fact-day"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px"><b class="t">' + T('💡 A nap ténye') + '</b><a href="#/tudtad">' + T('Összes érdekesség ({n}) →', { n: S.facts.length }) + '</a></div>' + S.factCard(f) + '</div>';
  }
  function dailyHtml() {
    if (!S.startDaily) return '';
    var dl = S.store.get('daily', {}), got = dl[S.dailyKey()];
    return '<div class="card daily"><span class="ico">🗓️</span><span><b>' + T('Napi kihívás') + '</b><small>' + (got != null ? T('Ma már megvolt: {n} / 5 helyes. Holnap újabb jön!', { n: got }) : T('5 vegyes kérdés az egész tananyagból. Mindenkinek ugyanaz a mai sor!')) + '</small></span>' +
      '<button type="button" class="btn ' + (got != null ? '' : 'primary') + '" id="daily-go">' + (got != null ? T('Újra') : T('Indítás →')) + '</button></div>';
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'daily-go') { setNav('teszt'); title(T('Napi kihívás')); S.startDaily(main); }
  });

  function modelTile(m) {
    return '<a class="card tile" style="--tile:' + (m.color || '#2357d9') + '" href="#/felfedezo/' + m.id + '">' +
      '<span class="ico">' + m.icon + '</span><h3>' + esc(m.title) + S.trBadge(m) + '</h3><p' + S.huTitleAttr(m) + '>' + esc(m.summary) + '</p>' +
      '<span class="meta">' + T('{n} alkatrész', { n: m.parts.length }) + (m.steps ? ' · ' + T('{n} gyártási lépés', { n: m.steps.length }) : '') + '</span></a>';
  }

  function pageSubject(id) {
    var s = subjectById(id);
    if (!s) return notFound();
    setNav('home'); title(s.title);
    var st = subjectStats(s);
    main.innerHTML =
      '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><span>' + esc(S.t(S.stageTitle(s.stage)).replace(/^\S+\s/, '')) + '</span><span>›</span><span>' + esc(s.title) + '</span></nav>' +
      '<div class="subject-head" style="--tile:' + s.color + '"><span class="ico">' + ico1(s.icon) + '</span><div><h1>' + esc(s.title) + S.trBadge(s) + '</h1>' +
      '<p class="lead" style="margin:0"' + S.huTitleAttr(s) + '>' + esc(s.description) + '</p></div></div>' +
      (s.intro ? '<div class="lesson-body"' + S.huAttr(s) + '>' + md(s.intro) + '</div>' : '') +
      '<div class="row" style="--tile:' + s.color + ';margin-top:10px"><span class="muted">' + T('{d} / {n} lecke kész', { d: st.done, n: st.total }) + '</span><span class="bar" style="flex:1;max-width:260px"><i style="width:' + st.pct + '%"></i></span></div>' +
      '<div class="row" style="margin-top:14px"><a class="btn primary" href="#/teszt?targy=' + s.id + '">' + T('📝 Teszt ebből a tantárgyból') + '</a><a class="btn" href="#/kartyak/' + s.id + '">' + T('🃏 Tanulókártyák') + '</a><a class="btn" href="#/osszeallito?g=' + s.id + '">' + T('🧩 Vizsgakérdések összeállítása') + '</a><a class="btn" href="#/felkeszito">' + T('📅 Felkészülés dolgozatra') + '</a><button type="button" class="btn" id="syllabus">' + T('🖨 Tanmenet') + '</button><a class="btn" href="#/fuzet/' + s.id + '">' + T('📓 Jegyzetfüzet') + '</a></div>' +
      '<ol class="lesson-list" style="--tile:' + s.color + '">' + s.lessons.map(function (l, i) {
        var d = isDone(s.id, l.id), lv = LEVELS[l.level || 1];
        var p = progress[lessonKey(s.id, l.id)];
        return '<li><a class="card" href="#/lecke/' + s.id + '/' + l.id + '"><span class="num' + (d ? ' done' : '') + '">' + (d ? '✓' : i + 1) + '</span>' +
          '<span class="txt"' + S.huTitleAttr(l) + '><b>' + esc(l.title) + '</b><span>' + esc(l.summary) + '</span></span>' +
          '<span class="row" style="flex:none;gap:6px">' + (S.lang !== 'hu' && ((!l._tr && s._tr) || l.region === 'HU') ? S.trBadge(l) : '') + '<span class="badge ' + lv[1] + '">' + lv[0] + '</span>' +
          (p && p.quizBest != null ? '<span class="badge">' + T('kvíz {p}%', { p: p.quizBest }) + '</span>' : '') + '</span></a></li>';
      }).join('') + '</ol>';
  }

  /* Érdekességek a leckéhez: előbb a közvetlenül hozzá kötöttek, aztán a tantárgy többi ténye közül naponta váltakozva */
  function lessonFacts(sid, key) {
    if (!S.factsFor) return [];
    var own = S.factsFor('lecke:' + key), rest = S.factsFor('tantargy:' + sid, { subject: sid }).filter(function (f) { return own.indexOf(f) < 0; });
    var off = rest.length ? (new Date().getDate() + key.length) % rest.length : 0;
    return own.concat(rest.slice(off).concat(rest.slice(0, off))).slice(0, Math.max(own.length, 2)).slice(0, 4);
  }

  /* 🔗 Megosztás: a statikus, kereshető leckeoldal címe (tools/seo.js: /l/<tantárgy>/<lecke>.html minden tantárgy minden
   * leckéjére; angolul /en/l/… csak a lefordítottakra) – üzenetküldőben ez ad előnézetet (cím, leírás, kép). Fájlból
   * (file://) megnyitva is a mitudi.hu címet adja. Ha nincs statikus oldal, a #/lecke/… mélylink megy. */
  var SITE = 'https://mitudi.hu/';
  function shareUrl(s, l) {
    if (!s || !l || !s.lessons || s.lessons.indexOf(l) < 0) return SITE + location.hash;
    return SITE + (S.lang !== 'hu' && l._tr ? 'en/' : '') + 'l/' + encodeURIComponent(s.id) + '/' + encodeURIComponent(l.id) + '.html';
  }
  S.lessonShareUrl = function (sid, lid) { var s = subjectById(sid), l = s && s.lessons.filter(function (x) { return x.id === lid; })[0]; return l ? shareUrl(s, l) : SITE + '#/lecke/' + sid + '/' + lid; };
  function copyText(txt, done) {
    function legacy() {
      var ta = document.createElement('textarea'), ok = false;
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, legacy);
    else legacy();
  }
  function bindShare(btn, s, l) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      var url = shareUrl(s, l);
      function copy() {
        copyText(url, function (ok) {
          var old = btn.parentNode.querySelector('.ks-share-url'); if (old) old.remove();
          if (ok) { btn.textContent = T('✓ Link kimásolva'); toast(T('🔗 Link kimásolva: {u}', { u: url })); setTimeout(function () { btn.textContent = T('🔗 Megosztás'); }, 2500); }
          else { /* a vágólap nem érhető el: a link kijelölve, kézzel másolható */
            btn.insertAdjacentHTML('afterend', '<input class="ks-share-url" readonly aria-label="' + esc(T('A lecke linkje')) + '" value="' + esc(url) + '">');
            var inp = btn.parentNode.querySelector('.ks-share-url'); inp.focus(); inp.select();
            toast(T('Másold ki a linket: Ctrl+C (telefonon: tartsd rajta az ujjad)'));
          }
        });
      }
      if (navigator.share) navigator.share({ title: l.title + ' – ' + s.title, text: l.summary || '', url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
      else copy();
    });
  }

  function pageLesson(sid, lid) {
    var s = subjectById(sid);
    var idx = s ? s.lessons.findIndex(function (l) { return l.id === lid; }) : -1;
    if (idx < 0) return notFound();
    var l = s.lessons[idx], key = lessonKey(sid, lid), lv = LEVELS[l.level || 1];
    setNav('home'); title(l.title);
    S.store.set('last', { s: sid, l: lid });
    var prev = s.lessons[idx - 1], next = s.lessons[idx + 1];
    var secs = l.sections || [];
    var body = secs.map(function (sec, i) {
      return '<section id="sec-' + i + '">' + (sec.title ? '<h2>' + esc(sec.title) + '</h2>' : '') + md(sec.text) +
        (sec.tip ? '<div class="note tip"><b class="t">' + T('Jó tudni') + '</b>' + md(sec.tip) + '</div>' : '') +
        (sec.warn ? '<div class="note warn"><b class="t">' + T('⚠ Figyelem') + '</b>' + md(sec.warn) + '</div>' : '') +
        (sec.widget ? widgetSlot(sec.widget) : '') + '</section>';
    }).join('');
    var widgets = (l.widgets || []).map(widgetSlot).join('');
    var models = (l.models || []).filter(function (m) { return S.models[m]; });
    /* Egyetemi szinten az egyetemi szakszavak kerülnek előre, az iskolai magyarázat lenyitható részbe. */
    var uniRefs = S.termCards ? (l.terms || []).concat(S.termsBuildingOn ? S.termsBuildingOn(s.id, l.id) : []).filter(function (r, i, a) { return a.indexOf(r) === i && S.resolveTerm(r); }) : [];
    var uniView = S.level === 'egyetem', lu = S.lessonUni[key];
    var uniTop = '';
    if (uniView) {
      var hasUni = uniRefs.length || lu;
      uniTop = hasUni ? '<section class="uni-top card pad"><h2>' + T('🎓 Egyetemi / szakmai szint') + (S.lang !== 'hu' ? S.trBadge({}) : '') + '</h2><div' + S.huAttr({}) + '>' +
          (lu && lu.text ? '<div class="uni-text">' + S.md(lu.text) + '</div>' : '') +
          (lu && lu.glossary && lu.glossary.length ? glossaryHtml(lu.glossary) : '') +
          (uniRefs.length ? S.termCards(uniRefs, lu ? T('Kapcsolódó egyetemi szakszavak') : '') : '') + '</div></section>'
        : '<div class="note uni-hint"><b class="t">' + T('🎓 Egyetemi nézet') + '</b><p>' + T('Ehhez a leckéhez még nincs külön egyetemi kiegészítés, ezért az iskolai anyagot látod. Nézz körül az <a href="#/egyetem">egyetemi kurzusok</a> között!') + '</p></div>';
      if (hasUni) { body = '<details class="school-fold"><summary>' + T('🎒 Iskolai magyarázat (alapok) – kattints a lenyitáshoz') + '</summary>' + body + widgets + '</details>'; widgets = ''; }
    }
    main.innerHTML =
      '<div class="ks-crumbrow"><nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><a href="#/tantargy/' + s.id + '">' + esc(s.title) + '</a><span>›</span><span>' + T('{n}. lecke', { n: idx + 1 }) + '</span></nav>' + S.szintCimke(S.szintOf(s)) + '</div>' +
      '<div class="lesson"><article class="lesson-body">' +
      '<div class="row" style="gap:8px;margin-bottom:6px"><span class="badge ' + lv[1] + '">' + lv[0] + '</span>' + (l.minutes ? '<span class="badge">' + T('⏱ kb. {n} perc', { n: l.minutes }) + '</span>' : '') + S.trBadge(l._tr ? l : (s.region === 'HU' || l.region === 'HU' ? { region: 'HU' } : l)) + '<button type="button" class="btn sm ks-share" id="ks-share" title="' + esc(T('A lecke nyilvános oldalának linkje – üzenetben címmel és leírással jelenik meg')) + '">' + T('🔗 Megosztás') + '</button></div>' +
      '<div' + S.huTitleAttr(l) + '><h1>' + esc(l.title) + '</h1><p class="lead">' + esc(l.summary) + '</p></div>' + (S.toolsHtml ? S.toolsHtml('lecke:' + key) : '') +
      (S.routes && S.routes.hangos ? '<p class="hg-listen"><a class="btn sm" href="#/hangos/' + s.id + '/' + l.id + '">' + T('🎧 Hallgasd meg') + '</a></p>' : '') +
      uniTop + '<div class="i18n-content"' + S.huAttr(l) + '>' + body + '</div>' + widgets +
      (models.length ? '<h2>' + T('Nézz bele!') + '</h2><p class="muted">' + T('Ehhez a leckéhez kapcsolódó szétszedhető modellek:') + '</p><div class="related">' + models.map(function (m) {
        return '<a class="btn" href="#/felfedezo/' + m + '">' + S.models[m].icon + ' ' + esc(S.models[m].title) + '</a>';
      }).join('') + '</div>' : '') +
      (uniView ? '' : uniBox(s, l)) +
      (S.pageTanulas ? '<div class="learn-actions card pad"><b>' + T('📚 Tanuld meg igazán:') + '</b> <a class="btn sm" href="#/tanulas/felidezes?l=' + key + '">' + T('🧠 Írd le fejből') + '</a> <a class="btn sm" href="#/tanulas/terkep?l=' + key + '">' + T('🗺️ Gondolattérkép') + '</a> <a class="btn sm" href="#/tanulas/igazhamis?t=' + s.id + '">' + T('⚡ Igaz vagy hamis?') + '</a> <a class="btn sm" href="#/kartyak/' + s.id + '?lecke=' + l.id + '">' + T('🃏 Kártyák') + '</a></div>' : '') +
      (S.factBox ? S.factBox(lessonFacts(s.id, key), T('💡 Tudtad?'), true) : '') +
      (l.quiz && l.quiz.length ? '<h2 id="kviz">' + T('Ellenőrizd magad!') + '</h2><div class="quiz card" id="quiz"' + S.huAttr(l) + '></div>' : '') +
      '<div class="row" style="margin-top:22px"><button type="button" class="btn" id="done"></button></div>' +
      '<nav class="pager">' + (prev ? '<a class="btn" href="#/lecke/' + s.id + '/' + prev.id + '">← ' + esc(prev.title) + '</a>' : '<span></span>') +
      (next ? '<a class="btn primary" href="#/lecke/' + s.id + '/' + next.id + '">' + esc(next.title) + ' →</a>' : '<a class="btn" href="#/tantargy/' + s.id + '">' + T('Vissza a tantárgyhoz') + '</a>') + '</nav>' +
      '</article><aside class="toc card pad"' + S.huAttr(l) + '><b>' + T('Tartalom') + '</b><ol>' + secs.map(function (sec, i) {
        return sec.title ? '<li><a href="#sec-' + i + '" data-jump="sec-' + i + '">' + esc(sec.title) + '</a></li>' : '';
      }).join('') + (l.quiz ? '<li><a href="#kviz" data-jump="kviz">' + T('Kvíz') + '</a></li>' : '') + '</ol></aside></div>';

    if (S.bindFacts) S.bindFacts(main);
    bindShare(main.querySelector('#ks-share'), s, l);
    if (S.bindTools) S.bindTools(main, 'lecke:' + key, { title: l.title, href: '#/lecke/' + key, kind: s.title + ' · lecke', icon: s.icon }, main.querySelector('.lesson-body'));
    var doneBtn = main.querySelector('#done');
    function paintDone() {
      var d = isDone(sid, lid);
      doneBtn.textContent = d ? T('✓ Megtanultam (visszavonás)') : T('Megjelölöm: megtanultam');
      doneBtn.classList.toggle('on', d);
    }
    doneBtn.addEventListener('click', function () { setProgress(key, { done: !isDone(sid, lid) }); paintDone(); });
    paintDone();
    // A tartalomjegyzék ugrásai ne írják át az útvonalat.
    main.querySelectorAll('[data-jump]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = document.getElementById(a.dataset.jump);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    mountWidgets(main);
    if (l.quiz && l.quiz.length) S.renderQuiz(main.querySelector('#quiz'), l.quiz, key);
  }

  /* Egyetemi kitekintés a lecke végén: a lecke saját hivatkozásai + azok a szakszavak, amelyek erre a leckére épülnek. */
  function glossaryHtml(g) {
    return '<h3>' + T('📖 Szakszótár') + '</h3><div class="table-wrap"><table class="gloss"><thead><tr><th>' + T('Magyar') + '</th><th>' + T('Szakmai / nemzetközi név') + '</th><th>' + T('Jelentés') + '</th></tr></thead><tbody>' +
      g.map(function (x) {
        return '<tr><td><b>' + esc(x.hu) + '</b></td><td>' + (x.latin ? '<span class="sci-name">' + esc(x.latin) + '</span><br>' : '') + (x.en ? '<small>🇬🇧 ' + esc(x.en) + '</small>' : '') + '</td><td>' + S.inline(x.def || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function uniBox(s, l) {
    if (!S.termCards) return '';
    var refs = (l.terms || []).concat(S.termsBuildingOn(s.id, l.id)).filter(function (r, i, a) { return a.indexOf(r) === i && S.resolveTerm(r); });
    var lu = S.lessonUni[s.id + '/' + l.id];
    if (!refs.length && lu && S.level !== 'egyetem') return '<div class="note uni-hint"><b class="t">' + T('🎓 Szakmai / egyetemi szint') + '</b><p>' + T('Ehhez a leckéhez mélyebb, szaknyelvi kiegészítés is tartozik') + (lu.glossary ? ' (' + (lu.glossary.some(function (x) { return x.latin; }) ? T('{n} szakszó angol és latin megfelelővel', { n: lu.glossary.length }) : T('{n} szakszó angol megfelelővel', { n: lu.glossary.length })) + ')' : '') + '. <button type="button" class="linkish" data-level="egyetem">' + T('Váltás egyetemi szintre') + '</button></p></div>';
    if (!refs.length) return '';
    if (S.level !== 'egyetem') {
      return '<div class="note uni-hint"><b class="t">' + T('🎓 Egyetemi kitekintés') + '</b><p>' + T('{n} egyetemi szakszó épül erre a leckére', { n: refs.length }) + ' (' + T('pl.') + ' ' +
        refs.slice(0, 3).map(function (r) { var x = S.resolveTerm(r); return '<a href="' + x.href + '"' + S.huAttr({}) + '>' + esc(x.t.term) + '</a>'; }).join(', ') +
        '). <button type="button" class="linkish" data-level="egyetem">' + T('Váltás egyetemi szintre') + '</button></p></div>';
    }
    return '<h2>' + T('🎓 Egyetemi kitekintés') + (S.lang !== 'hu' ? S.trBadge({}) : '') + '</h2><p class="muted">' + T('Ugyanez a téma mélyebben, a pontos szakszavakkal és angol megfelelőjükkel:') + '</p><div' + S.huAttr({}) + '>' + S.termCards(refs) + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-level]');
    if (b && b.tagName === 'BUTTON') S.setLevel(b.dataset.level);
  });

  function pageExplorerList() {
    setNav('felfedezo'); title(T('Mi miből áll?'));
    var models = Object.keys(S.models).map(function (k) { return S.models[k]; });
    var cats = {};
    models.forEach(function (m) { var c = T(m.category || 'Egyéb'); (cats[c] = cats[c] || []).push(m); });
    var chains = S.chains || [];
    main.innerHTML =
      '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><span>' + T('Mi miből áll?') + '</span></nav>' +
      '<h1>' + T('Mi miből áll?') + '</h1><p class="lead">' + T('Válassz egy tárgyat, szedd szét, és kattints az alkatrészeire. Ahol egy alkatrész mellett „Nézz bele” gomb van, ott egy szinttel lejjebb is mehetsz, egészen az atomokig.') + '</p>' +
      (chains.length ? '<div class="card pad" style="margin:16px 0"><b>' + T('Utazás a mélybe') + '</b>' + chains.map(function (c) {
        return '<div class="chain">' + c.map(function (id, i) {
          var m = S.models[id]; if (!m) return '';
          return (i ? '<span class="arrow">→</span>' : '') + '<a class="chip" href="#/felfedezo/' + c.slice(0, i + 1).join('/') + '">' + m.icon + ' ' + esc(m.title) + '</a>';
        }).join('') + '</div>';
      }).join('') + '</div>' : '') +
      '<div class="row model-filter"><input type="search" id="mf-q" class="filter" placeholder="' + esc(T('Modell keresése… (pl. motor, sejt, chip)')) + '" aria-label="' + esc(T('Modell keresése')) + '">' +
      '<div class="chips" id="mf-cats" style="margin:0"><button type="button" class="chip on" data-c="">' + T('Mind ({n})', { n: models.length }) + '</button>' + Object.keys(cats).map(function (c) {
        return '<button type="button" class="chip" data-c="' + esc(c) + '">' + esc(c) + ' (' + cats[c].length + ')</button>';
      }).join('') + '</div></div><div id="mf-list"></div>';
    var cat = '', q = '';
    function paintModels() {
      var nq = norm(q);
      main.querySelector('#mf-list').innerHTML = Object.keys(cats).filter(function (c) { return !cat || c === cat; }).map(function (c) {
        var list = cats[c].filter(function (m) { return !nq || norm(m.title + ' ' + m.summary + ' ' + (m.keywords || '') + ' ' + m.parts.map(function (p) { return p.name; }).join(' ')).indexOf(nq) >= 0; });
        return list.length ? '<div class="section-title"><h2>' + esc(c) + '</h2></div><div class="grid">' + list.map(modelTile).join('') + '</div>' : '';
      }).join('') || '<div class="empty card">' + T('Nincs ilyen modell.') + '</div>';
    }
    main.querySelector('#mf-q').addEventListener('input', function (e) { q = e.target.value; paintModels(); });
    main.querySelectorAll('#mf-cats .chip').forEach(function (b) {
      b.addEventListener('click', function () { cat = b.dataset.c; main.querySelectorAll('#mf-cats .chip').forEach(function (x) { x.classList.toggle('on', x === b); }); paintModels(); });
    });
    paintModels();
  }

  function pageExplorer(ids) {
    var m = S.models[ids[ids.length - 1]];
    if (!m) return notFound();
    if (S.logActivity) { S.logActivity('model', m.id); if (ids[ids.length - 1] === 'atom') S.logActivity('deep', ids.length); }
    setNav('felfedezo'); title(m.title);
    S.renderModel(main, m, ids);
  }

  /* ---------- keresés ---------- */
  var index = null;
  function buildIndex() {
    index = [];
    S.subjects.forEach(function (s) {
      var slv = S.szintOf(s);
      index.push({ hu: !s._tr, lvl: slv, kind: 'Tantárgy', icon: ico1(s.icon), title: s.title, sub: s.description, href: '#/tantargy/' + s.id, text: s.description + ' ' + (s.intro || '') });
      s.lessons.forEach(function (l) {
        var txt = [l.summary, (l.tags || []).join(' ')].concat((l.sections || []).map(function (x) { return (x.title || '') + ' ' + (x.text || '') + ' ' + (x.tip || '') + ' ' + (x.warn || ''); })).join(' ');
        var lu = S.lessonUni[s.id + '/' + l.id];
        if (lu) txt += ' ' + lu.text + ' ' + (lu.glossary || []).map(function (g) { return g.hu + ' ' + (g.en || '') + ' ' + (g.latin || ''); }).join(' ');
        index.push({ hu: !l._tr, lvl: slv, kind: 'Lecke', icon: ico1(s.icon), title: l.title, sub: s.title + ' · ' + l.summary, href: '#/lecke/' + s.id + '/' + l.id, text: txt, tags: (l.tags || []).join(' ') });
      });
    });
    Object.keys(S.models).forEach(function (k) {
      var m = S.models[k];
      index.push({ hu: !m._tr, kind: 'Felfedező', icon: m.icon, title: m.title, sub: m.summary, href: '#/felfedezo/' + m.id, text: m.summary + ' ' + (m.intro || '') + ' ' + (m.keywords || ''), tags: m.keywords || '' });
      m.parts.forEach(function (p) {
        index.push({ hu: !p._tr, kind: 'Alkatrész', icon: m.icon, title: p.name, sub: m.title + ' · ' + p.what, href: '#/felfedezo/' + m.id + '?resz=' + p.id, text: [p.what, p.madeOf, p.how, p.fact].join(' ') });
      });
    });
    Object.keys(S.troubles || {}).forEach(function (k) {
      var t = S.troubles[k], ref = (t.lessons || [])[0];
      if (!ref) return;
      var sid = ref.split('/')[0], sub = S.subjects.filter(function (x) { return x.id === sid; })[0];
      index.push({ hu: true, lvl: sub ? S.szintOf(sub) : '', kind: 'Hibakereső', icon: '🛠️', title: t.title, sub: (sub ? sub.title + ' · ' : '') + T('lépésről lépésre hibakeresés'), href: '#/lecke/' + ref,
        text: t.intro + ' ' + Object.keys(t.nodes).map(function (n) { return (t.nodes[n].q || '') + ' ' + (t.nodes[n].result || ''); }).join(' ') });
    });
    (S.courses || []).forEach(function (c) {
      index.push({ hu: true, lvl: 'egyetem', kind: 'Egyetem', icon: ico1(c.icon), title: c.title, sub: c.description, href: '#/egyetem/' + c.id, text: c.description + ' ' + (c.intro || '') });
      c.terms.forEach(function (t) {
        index.push({ hu: true, lvl: 'egyetem', kind: 'Szakszó', icon: ico1(c.icon), title: t.term, sub: c.title + ' · ' + t.short, href: '#/egyetem/' + c.id + '/fogalom/' + t.id,
          text: [t.short, t.text, t.example, t.pitfall].join(' '), tags: (t.en || '') + ' ' + (t.tags || '') });
      });
    });
    /* önálló eszközoldalak (pl. js/autotervezo.js: S.searchPages.push({ icon, title, sub, href, tags })) */
    (S.searchPages || []).forEach(function (p) {
      index.push({ kind: 'Eszköz', icon: p.icon, title: p.title, sub: p.sub, href: p.href, text: p.sub, tags: p.tags || '', boost: 8 });
    });
    var SPORT_ALIAS = { foci: 'foci futball football soccer', f1: 'f1 forma1 formula1 formula forma-1 autoverseny', kosar: 'kosar kosarlabda basketball nba', tenisz: 'tennis', uszas: 'swimming', atletika: 'athletics futas', kezilabda: 'handball', vizilabda: 'waterpolo', kerekpar: 'bicikli cycling tour', vivas: 'fencing', kajak: 'kenu canoe', jegkorong: 'hoki hockey nhl', torna: 'gymnastics', kuzdo: 'box okolvivas judo birkozas', teli: 'si korcsolya', sakk: 'chess', altalanos: 'edzes sporttudomany' };
    (S.SPORTS || []).forEach(function (sp) {
      index.push({ kind: 'Sport', icon: sp[1], title: sp[2], sub: T('Sport és tudomány · érdekességek, sportolók'), href: '#/sport?sp=' + sp[0], text: '', tags: sp[0] + ' sport ' + (SPORT_ALIAS[sp[0]] || ''), boost: 6 });
    });
    var athl = {};
    (S.facts || []).forEach(function (f) { (f.athletes || []).forEach(function (n) { athl[n] = (athl[n] || 0) + 1; }); });
    Object.keys(athl).forEach(function (n) {
      index.push({ kind: 'Sportoló', icon: '⭐', title: n, sub: T('{n} érdekesség a Sport oldalon', { n: athl[n] }), href: '#/sport?ki=' + encodeURIComponent(n), text: '', tags: 'sportolo', boost: 4 });
    });
    (S.langCourses || []).forEach(function (c) {
      index.push({ kind: 'Nyelv', icon: c.flag, title: T('{x} nyelv', { x: c.title }), sub: T('Játékos nyelvtanulás · {n} egység', { n: c.units.length }), href: '#/nyelv/' + c.id, text: (c.intro || '') + ' ' + c.units.map(function (u) { return u.title; }).join(' '), tags: c.id + ' nyelvtanulas nyelvlecke', boost: 6 });
    });
    (S.facts || []).forEach(function (f) {
      index.push({ hu: !f._tr, kind: 'Tudtad?', icon: '💡', title: (S.lang === 'hu' || !f._tr ? 'Tudtad, hogy ' : T('Tudtad, hogy') + ' ') + f.q.replace(/\*\*/g, ''), sub: S.factCatTitle(f.cat), href: '#/tudtad?f=' + encodeURIComponent(f.id), text: f.why, tags: (f.athletes || []).join(' '), weak: true });
    });
    index.forEach(function (it) { it.nt = norm(it.title); it.nx = norm(it.text); it.ng = norm(it.tags || ''); });
  }
  /* Elgépelés-tűrő összehasonlítás: Levenshtein-távolság korlátos számolással. */
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  function fuzzyWord(words, t) {
    if (t.length < 4) return false;
    var max = t.length >= 8 ? 2 : 1;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (w.length < 3) continue;
      // a szó eleje is egyezhet elgépeléssel (pl. „procesz” → „processzor”)
      if (lev(w, t, max) <= max || (w.length > t.length && lev(w.slice(0, t.length), t, max) <= max)) return true;
    }
    return false;
  }
  function search(q, noFuzzy) {
    if (!index) buildIndex();
    var terms = norm(q).split(/\s+/).filter(function (t) { return t.length > 0; });
    if (!terms.length) return [];
    var out = [], mine = S.kezdoSzint();
    if (mine === 'tanar') mine = '';
    index.forEach(function (it) {
      var sc = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = 0;
        if (it.nt === t) s += 40;
        if (it.nt.indexOf(t) === 0) s += 20;
        else if ((' ' + it.nt).indexOf(' ' + t) >= 0) s += 10; /* szó elején (pl. „Lionel Messi”) */
        if (it.nt.indexOf(t) >= 0) s += 15;
        if (it.ng.indexOf(t) >= 0) s += 8;
        if ((' ' + it.ng + ' ').indexOf(' ' + t + ' ') >= 0) s += 14; /* pontos címke/kulcsszó-egyezés (pl. f1) */
        if (it.nx.indexOf(t) >= 0) s += 3;
        if (!s && !noFuzzy) {
          if (!it.nw) { it.nw = it.nt.split(/[^a-z0-9]+/); it.ngw = it.ng.split(/[^a-z0-9]+/); }
          if (fuzzyWord(it.nw, t)) s += 14;
          else if (fuzzyWord(it.ngw, t)) s += 4;
        }
        if (!s) return; // minden szónak szerepelnie kell
        sc += s;
      }
      if (it.kind === 'Lecke' || it.kind === 'Felfedező' || it.kind === 'Szakszó') sc += 2;
      if (it.boost) sc += it.boost;
      if (S.lang !== 'hu' && !it.hu) sc += 6; /* más nyelven a lefordított tartalom előre kerül */
      if (it.weak) sc = Math.round(sc * 0.55); /* a hosszú „Tudtad?”-címek ne nyomják el a modelleket, leckéket */
      if (mine && it.lvl === mine) sc += 30; /* a kezdőlapon választott szint találatai előre kerülnek */
      out.push({ it: it, sc: sc });
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.map(function (o) { return o.it; });
  }
  function mark(text, q) {
    /* ékezetfüggetlen kiemelés: a tartományokat az EREDETI (még nem escape-elt) szöveg normalizált párján gyűjtjük,
     * és egyszerre jelöljük – így a második szó nem találhat bele egy már beszúrt <mark>-ba vagy egy &amp;-ba */
    text = String(text == null ? '' : text);
    var src = norm(text), rs = [];
    if (src.length !== text.length) return esc(text); /* ha a normalizálás hosszt változtatna, nem jelölünk (inkább semmi, mint rossz) */
    norm(q).split(/\s+/).filter(function (w) { return w.length > 1; }).forEach(function (w) {
      var from = 0, i;
      while ((i = src.indexOf(w, from)) >= 0) {
        if (!rs.some(function (r) { return i < r[1] && i + w.length > r[0]; })) { rs.push([i, i + w.length]); break; }
        from = i + 1;
      }
    });
    rs.sort(function (x, y) { return x[0] - y[0]; });
    var out = '', at = 0;
    rs.forEach(function (r) { out += esc(text.slice(at, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>'; at = r[1]; });
    return out + esc(text.slice(at));
  }
  function resultRow(it, q, hi) {
    return '<a class="sr' + (hi ? ' hi' : '') + '" href="' + it.href + '"><span class="ico">' + it.icon + '</span><span class="t"' + (it.hu && S.lang !== 'hu' ? ' lang="hu"' : '') + '><b>' + mark(it.title, q) + '</b><span>' + esc(it.sub) + '</span></span><span class="ks-sr-tags">' + (it.lvl ? S.szintCimke(it.lvl) : '<span class="ks-lvl ks-lvl-all">' + T('mindenkinek') + '</span>') + '<span class="badge kind">' + T(it.kind) + '</span></span></a>';
  }
  function pageSearch(q) {
    /* üres keresés (pl. az alsó menü 🔎 gombja): üres találati lista helyett a keresőmező kap fókuszt */
    if (!String(q || '').trim()) {
      setNav(''); title(T('Keresés'));
      main.innerHTML = '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><span>' + T('Keresés') + '</span></nav><h1>' + T('Keresés') + '</h1>' +
        '<form class="card pad" id="srch-empty" role="search"><label for="srch-empty-q"><b>' + T('Mit keresel?') + '</b></label>' +
        '<div class="row" style="gap:8px;margin-top:6px"><input type="search" id="srch-empty-q" style="flex:1;min-width:0" placeholder="' + esc(T('pl. törtek, Ohm-törvény, fotoszintézis')) + '" autocomplete="off">' +
        '<button class="btn primary" type="submit">' + T('🔎 Keresés') + '</button></div></form>';
      var f = main.querySelector('#srch-empty'), inp = main.querySelector('#srch-empty-q');
      f.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) location.hash = '#/kereses?q=' + encodeURIComponent(v); });
      setTimeout(function () { inp.focus(); }, 30);
      return;
    }
    setNav(''); title(T('Keresés: {q}', { q: q }));
    var res = search(q);
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><span>' + T('Keresés') + '</span></nav>' +
      '<h1>' + T('Keresés: „{q}”', { q: esc(q) }) + '</h1><p class="muted">' + T('{n} találat', { n: res.length }) +
      /* ⚡ részbetöltés közben (a tantárgyak, leckék neve már megvan): a teljes tananyaggal az oldal magától frissül */
      (S.lazyReady === false ? ' · <span class="spin"></span> ' + T('Tananyag betöltése…') : '') + '</p>' +
      (res.length ? '<div class="card results">' + res.slice(0, 60).map(function (it) { return resultRow(it, q); }).join('') + '</div>'
        : '<div class="card empty mt-empty">' + (S.kabala ? S.kabala('magyaraz', 84) : '') + '<p>' + T('Erre még nincs tananyag.') + '</p><p>' + T('Próbáld másképp: rövidebb szóval, vagy nézz körül a <a href="#/">tantárgyak</a> és a <a href="#/felfedezo">felfedező</a> között.') + '</p></div>');
    var input = document.getElementById('search');
    if (document.activeElement !== input) input.value = q;
  }

  function pageAbout() {
    setNav(''); title(T('Letöltés és használat'));
    if (S.lang !== 'hu') return pageAboutEn();
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Letöltés') + '</span></nav>' +
      '<article class="lesson-body"><section class="card pad mt-about">' + (S.kabala ? '<span class="mt-kabala">' + S.kabala('koszon', 96) + '</span>' : '') + '<h2 style="margin-top:0">' + S.t('Mi a MiTudi?') + '</h2>' + md(
        'A **MiTudi** ingyenes, magyar nyelvű, interaktív tanulóoldal mindenkinek: általános és középiskolásoknak, szakmát tanulóknak, egyetemistáknak és felnőtteknek. ' +
        'Leckék, kvízek, szimulációk, virtuális kísérletek, képes füzetek és a „Mi miből áll?” felfedező – regisztráció és reklám nélkül, letöltve internet nélkül is.\n\n' +
        'A név kérdés és válasz egyszerre: **„Mi tudi?”** – mit tudsz már, és mit tudhatsz meg ma? A kalauzunk egy kíváncsi ' + (S.kabalaNev ? S.kabalaNev().toLowerCase() : 'gepárd') + ', aki végigkísér a gyerekeknek szóló részeken. ' +
        'A tananyag szabadon felhasználható (kód: MIT, tartalom: CC BY 4.0), a webcím: **mitudi.hu**.') + '</section>' +
      '<h1>' + S.t('Hogyan töltsem le és használjam?') + '</h1>' + md(
        'A MiTudi egy egyszerű weboldal, amely **teljesen a saját gépeden fut**: nem kell hozzá internet, regisztráció vagy telepítés.\n\n' +
        '**1. lehetőség: egyetlen fájl.** Töltsd le a `mitudi-offline.html` fájlt (a `dist` mappában található, lásd a lenti gombot), és nyisd meg dupla kattintással bármilyen böngészőben. Pendrive-ra is másolható, e-mailben is elküldhető. Angol nyelvű egyfájlos változat: `mitudi-offline-en.html`.\n\n' +
        '**2. lehetőség: a teljes mappa.** Töltsd le a projektet ZIP-ként (GitHubon: Code → Download ZIP), csomagold ki, és nyisd meg az `index.html` fájlt.\n\n' +
        '**3. lehetőség: telepítés alkalmazásként.** Ha a tananyag egy weboldalon van közzétéve (például az iskola szerverén), a böngésző menüjében válaszd a „Telepítés” vagy „Hozzáadás a kezdőképernyőhöz” lehetőséget. Az első megnyitás után offline is működik, telefonon is.\n\n' +
        'A haladásod (elvégzett leckék, kvízeredmények) a böngésződben tárolódik ezen az eszközön. Ha másik gépre ülsz, ott elölről indul.\n\n' +
        'A tananyag bővíthető: minden tantárgy és modell egy-egy külön fájl a `data` mappában. A leírás a `README.md` fájlban van.') +
      '<p class="row dl-files" style="gap:8px;flex-wrap:wrap"><a class="btn primary" href="dist/mitudi-offline.html" download hreflang="hu">⬇ mitudi-offline.html (🇭🇺 magyar)</a><a class="btn" href="dist/mitudi-offline-en.html" download hreflang="en" lang="en">⬇ mitudi-offline-en.html (🇬🇧 English)</a></p>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="reset" type="button">' + S.t('Haladás törlése ezen az eszközön') + '</button></div>' + (S.statPanel ? S.statPanel() : '') + '<p class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="#/adatvedelem">' + T('🔒 Adatvédelem') + '</a><a class="btn" href="#/feltetelek">' + T('📜 Feltételek') + '</a><a class="btn" href="#/kapcsolat">' + T('✉️ Kapcsolat') + '</a></p></article>';
    if (S.bindStatPanel) S.bindStatPanel(main);
    main.querySelector('#reset').addEventListener('click', function () {
      if (confirm('Biztosan törlöd az összes elvégzett leckét és kvízeredményt?')) {
        progress = {}; S.store.set('progress', progress); S.store.set('last', null); location.hash = '#/';
      }
    });
  }

  /* angol „Letöltés és használat” oldal (a magyar szöveg hosszú, folyó szöveg – külön írva, nem darabokból) */
  function pageAboutEn() {
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span><span>' + T('Letöltés') + '</span></nav>' +
      '<article class="lesson-body"><section class="card pad mt-about">' + (S.kabala ? '<span class="mt-kabala">' + S.kabala('koszon', 96) + '</span>' : '') + '<h2 style="margin-top:0">' + T('Mi a MiTudi?') + '</h2>' + md(T('ABOUT_INTRO_MD')) + '</section>' +
      '<h1>' + T('Hogyan töltsem le és használjam?') + '</h1>' + md(T('ABOUT_HOWTO_MD')) +
      '<p class="row dl-files" style="gap:8px;flex-wrap:wrap"><a class="btn primary" href="dist/mitudi-offline.html" download hreflang="hu">⬇ mitudi-offline.html (🇭🇺 Hungarian)</a><a class="btn" href="dist/mitudi-offline-en.html" download hreflang="en" lang="en">⬇ mitudi-offline-en.html (🇬🇧 English)</a></p>' +
      '<div class="row" style="margin-top:12px"><button class="btn" id="reset" type="button">' + T('Haladás törlése ezen az eszközön') + '</button></div>' + (S.statPanel ? S.statPanel() : '') + '<p class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px"><a class="btn" href="#/adatvedelem">' + T('🔒 Adatvédelem') + '</a><a class="btn" href="#/feltetelek">' + T('📜 Feltételek') + '</a><a class="btn" href="#/kapcsolat">' + T('✉️ Kapcsolat') + '</a></p></article>';
    if (S.bindStatPanel) S.bindStatPanel(main);
    main.querySelector('#reset').addEventListener('click', function () {
      if (confirm(T('Biztosan törlöd az összes elvégzett leckét és kvízeredményt?'))) {
        progress = {}; S.store.set('progress', progress); S.store.set('last', null); location.hash = '#/';
      }
    });
  }

  function notFound() {
    title(T('Nem található'));
    main.innerHTML = '<div class="empty card mt-404">' + (S.kabala ? S.kabala('magyaraz', 120) : '') + '<h1>' + T('Ezt nem találjuk') + '</h1><p>' + T('Lehet, hogy elírás van a címben, vagy ez az oldal már máshol van.') + '</p>' +
      '<p class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><a class="btn primary" href="#/">' + T('Vissza a kezdőlapra') + '</a> <a class="btn" href="#/tartalom">' + T('📚 Tartalomjegyzék') + '</a></p></div>';
  }

  /* ---------- 🧭 felső ikonsáv (Facebook-szerű, helyzetfüggő) ----------
   * A fejléc alatti sor nagy ikonokkal és rövid felirattal; az aktív elem kék, alatta 4px-es kék vonal.
   * - Általános oldalakon a fő részek (index.html #ibar-main; tanárnak elöl a tanári eszközök).
   * - Egy modulon belül a modul saját részei: S.setSectionNav({ label, ctx, items: [{ icon, label, href, key, badge, badgeTitle,
   *   scroll, primary, back }], active }) – az első elem a „vissza” (pl. 🏠 Kezdőlap, 📒 Osztályaim). A router minden
   *   oldalváltáskor visszaáll az általános sávra, kivéve ha a modul jelzi, hogy ugyanabban a részben maradunk (S.sectionNavCtx).
   * - Ami nem fér ki, a „⋯ Több” lenyílóba kerül (nincs vízszintes görgetés); telefonon legfeljebb 5 elem + „⋯ Több”.
   *   Telefonon (≤640px) az általános navigációt az alsó sáv adja (js/mobilnav.js), ezért ott a fő sávból csak a tanári
   *   elemek látszanak – így nincs két egyforma menü. */
  var ibRow = document.getElementById('ibar-row'), ibMain = document.getElementById('ibar-main'), ibSec = document.getElementById('ibar-sec');
  var ibCur = null, ibSetTok = 0;
  var mqPhone = window.matchMedia ? window.matchMedia('(max-width: 700px)') : { matches: false };
  var mqMob = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };
  function isTeacherUser() {
    var szulo = S.store.get('szerep', '') === 'szulo';
    return !!((naploUser() && S.store.get('naplo.tanar', false)) || (!szulo && S.kezdoSzint && S.kezdoSzint() === 'tanar'));
  }
  function ibItemHtml(it, on) {
    var b = it.badge ? '<span class="ib-badge" title="' + esc(it.badgeTitle || '') + '">' + esc(String(it.badge)) + '<span class="sr-only"> ' + esc(it.badgeTitle || '') + '</span></span>' : '';
    return '<li class="' + (it.back ? 'ib-back' : '') + (it.primary ? ' ib-prim' : '') + '"><a class="ib-it' + (on ? ' active' : '') + '" href="' + esc(it.href || '#/') + '"' +
      (it.key ? ' data-k="' + esc(it.key) + '"' : '') + (it.scroll ? ' data-scroll="' + esc(it.scroll) + '"' : '') + (on ? ' aria-current="page"' : '') +
      (it.title ? ' title="' + esc(it.title) + '"' : '') + '><span class="ib-i" aria-hidden="true">' + (it.icon || '•') + b + '</span><span class="ib-l' + (it.short ? ' ib-hasS' : '') + '">' + esc(it.label) + '</span>' + (it.short ? '<span class="ib-l ib-s" aria-hidden="true">' + esc(it.short) + '</span>' : '') + '</a></li>';
  }
  function ibMoreHtml() {
    return '<li class="ib-more" hidden><button type="button" class="ib-it ib-mbtn" aria-expanded="false" aria-haspopup="true"><span class="ib-i" aria-hidden="true">⋯</span><span class="ib-l">' + esc(T('Több')) + '</span></button>' +
      '<div class="ib-pop" hidden><ul class="ib-plist"></ul></div></li>';
  }
  S.setSectionNav = function (o) {
    if (!o || !o.items || !o.items.length) { S.clearSectionNav(); return; }
    ibSetTok++;
    ibCur = { ctx: o.ctx || '', scope: o.scope || (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home') };
    ibSec.setAttribute('aria-label', o.label || T('Rész menü'));
    ibSec.querySelector('.ib-list').innerHTML = o.items.map(function (it) { return ibItemHtml(it, !!o.active && it.key === o.active); }).join('') + ibMoreHtml();
    ibSec.hidden = false; ibMain.hidden = true;
    document.body.classList.add('has-secnav');
    ibFitAll();
  };
  S.clearSectionNav = function () {
    ibCur = null;
    ibSec.hidden = true; ibSec.querySelector('.ib-list').innerHTML = '';
    document.body.classList.remove('has-secnav');
    ibMain.hidden = false;
    ibFitAll();
  };
  S.sectionNavCtx = function () { return ibCur ? ibCur.ctx : null; };
  /* útvonalváltáskor: más rész → általános sáv; ugyanabban a részben a modul maga frissíti (nincs villogás) */
  function ibRoute(seg) {
    var teach = isTeacherUser();
    [].forEach.call(ibMain.querySelectorAll('.ib-tanar'), function (li) { li.hidden = !teach; li.classList.toggle('ib-on', teach); });
    if (ibCur && ibCur.scope !== (seg[0] || 'home')) S.clearSectionNav(); else ibFitAll();
  }
  S.fitTopnav = function () { ibFitAll(); };
  function ibClosePops(except) {
    [].forEach.call(document.querySelectorAll('.ibar .ib-pop:not([hidden])'), function (p) {
      if (p === except) return; p.hidden = true; var b = p.parentNode.querySelector('.ib-mbtn'); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function ibFit(nav) {
    if (!nav || nav.hidden) return;
    var list = nav.querySelector('.ib-list'); if (!list) return;
    var isMain = nav === ibMain, mob = mqMob.matches, phone = mqPhone.matches;
    var more = list.querySelector('.ib-more');
    if (!more) { list.insertAdjacentHTML('beforeend', ibMoreHtml()); more = list.querySelector('.ib-more'); }
    var lis = [].filter.call(list.children, function (li) { return li !== more; });
    /* ami eleve nem jelenhet meg: tanári elem nem tanárnak, adminelem (adm-off), telefonon a fő sáv általános elemei */
    var cand = lis.filter(function (li) {
      if (li.classList.contains('ib-tanar') && !li.classList.contains('ib-on')) return false;
      var a = li.querySelector('a'); if (a && a.classList.contains('adm-off')) return false;
      if (isMain && mob && li.classList.contains('ib-gen')) return false;
      return true;
    });
    lis.forEach(function (li) { li.hidden = cand.indexOf(li) < 0; li.classList.remove('ib-over'); });
    var allMenu = isMain && !mob; /* asztalon a fő sáv „⋯ Több” lenyílójában mindig ott a „☰ Minden oldal” is */
    more.hidden = false;
    ibRow.hidden = !cand.length && !allMenu;
    if (ibRow.hidden) return;
    var cap = phone ? 5 : 99, shown = cand.slice(), over = [];
    nav.classList.remove('ib-tight');
    /* a tényleges szélesség (minden betűméretnél): az elemek összege a hézagokkal – a középre igazított sor scrollWidth-je
     * a bal oldali túllógást nem mutatná, ezért nem arra támaszkodunk */
    function need() {
      var gap = parseFloat(getComputedStyle(list).columnGap) || 0, w = 0, n = 0;
      [].forEach.call(list.children, function (li) { if (li.hidden) return; var cs = getComputedStyle(li); w += li.getBoundingClientRect().width + (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0); n++; });
      return w + Math.max(0, n - 1) * gap;
    }
    function fits() { return need() <= nav.clientWidth + 0.5 && list.scrollWidth <= nav.clientWidth + 1 && shown.length <= cap; }
    /* a kevésbé fontos (hátsó) elemek kerülnek a lenyílóba; az első (vissza) és az aktív elem mindig látszik */
    for (var i = shown.length - 1; i > 0 && !fits(); i--) {
      var li = shown[i], a = li.querySelector('.ib-it');
      if (a && a.classList.contains('active')) continue;
      li.hidden = true; li.classList.add('ib-over'); over.unshift(li); shown.splice(i, 1);
    }
    if (!over.length && !allMenu) more.hidden = true;
    /* ha a vissza + aktív + Több így sem fér ki (pl. 175%-os betű keskeny ablakban): szorosabb elemek, sose vágódik le */
    if (!fits()) nav.classList.add('ib-tight');
    var pl = more.querySelector('.ib-plist');
    pl.innerHTML = over.map(function (li) {
      var a = li.querySelector('a').cloneNode(true); a.removeAttribute('data-nav'); a.className = 'ib-pi' + (a.getAttribute('aria-current') ? ' active' : '');
      return '<li>' + a.outerHTML + '</li>';
    }).join('') + (allMenu ? '<li class="ib-psep"><button type="button" class="ib-pi ib-all"><span class="ib-i" aria-hidden="true">☰</span><span class="ib-l">' + esc(T('Minden oldal')) + '</span></button></li>' : '');
    var mb = more.querySelector('.ib-mbtn');
    mb.title = over.length ? T('Még {n} menüpont', { n: over.length }) : T('Minden oldal');
    mb.classList.toggle('has-more', over.length > 0);
  }
  function ibFitAll() { ibFit(ibMain.hidden ? null : ibMain); ibFit(ibSec.hidden ? null : ibSec); if (ibRow.hidden === false) hdrVar(); }
  function hdrVar() { var tb = document.querySelector('.topbar'), r = document.documentElement; if (!tb) return; var v = Math.round(tb.getBoundingClientRect().height) + 'px'; if (r.style.getPropertyValue('--hdr-h') !== v) r.style.setProperty('--hdr-h', v); }
  /* görgetés a sávban megadott részhez (pl. a napló kezdőlapján „🔑 Kód beváltása”): ha az oldalon van, odaugrunk */
  S.scrollToPart = function (sel) {
    var el = sel && main.querySelector(sel.charAt(0) === '#' || sel.charAt(0) === '.' ? sel : '#' + sel); if (!el) return false;
    if (el.tagName === 'DETAILS') el.open = true;
    var tb = document.querySelector('.topbar'), off = (tb ? tb.getBoundingClientRect().height : 0) + 10;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: reduce ? 'auto' : 'smooth' });
    var f = el.matches('input, select, textarea, button, summary') ? el : el.querySelector('summary, h2, input, select');
    if (f) { if (!f.matches('input, select, textarea, button, summary, a') && !f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    return true;
  };
  ibRow.addEventListener('click', function (e) {
    var mb = e.target.closest('.ib-mbtn');
    if (mb) {
      var pop = mb.parentNode.querySelector('.ib-pop'), open = pop.hidden;
      ibClosePops(); pop.hidden = !open; mb.setAttribute('aria-expanded', String(open));
      if (open) { var f = pop.querySelector('a, button'); if (f) f.focus(); }
      return;
    }
    if (e.target.closest('.ib-all')) { ibClosePops(); if (S.openMenuSheet) S.openMenuSheet(ibMain.querySelector('.ib-mbtn')); return; }
    var a = e.target.closest('a[data-scroll]');
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey && S.scrollToPart(a.getAttribute('data-scroll'))) {
      e.preventDefault(); ibClosePops();
      [].forEach.call(ibSec.querySelectorAll('.ib-it[data-k]'), function (x) { var on = x.getAttribute('data-k') === a.getAttribute('data-k'); x.classList.toggle('active', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
      return;
    }
    if (e.target.closest('.ib-pop a')) ibClosePops();
  });
  ibRow.addEventListener('keydown', function (e) {
    var pop = e.target.closest('.ib-pop');
    if (e.key === 'Escape' && (pop || e.target.closest('.ib-more'))) {
      var m = e.target.closest('.ib-more'); ibClosePops(); var b = m && m.querySelector('.ib-mbtn'); if (b) b.focus(); e.preventDefault(); return;
    }
    if (pop && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      var f = [].slice.call(pop.querySelectorAll('a, button')), i = f.indexOf(document.activeElement);
      f[(i + (e.key === 'ArrowDown' ? 1 : f.length - 1)) % f.length].focus(); e.preventDefault();
    }
    /* nyilakkal a sáv elemei között is lehet lépni (a Tab is működik) */
    if (!pop && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.classList.contains('ib-it')) {
      var nav = e.target.closest('.ibar'), its = [].filter.call(nav.querySelectorAll('.ib-list > li:not([hidden]) > .ib-it'), function (x) { return x.offsetParent; }), j = its.indexOf(e.target);
      if (j >= 0) { its[(j + (e.key === 'ArrowRight' ? 1 : its.length - 1)) % its.length].focus(); e.preventDefault(); }
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.ib-more')) ibClosePops(); }, true);
  ibRow.addEventListener('focusout', function (e) { var m = e.target.closest('.ib-more'); if (m && !m.contains(e.relatedTarget)) setTimeout(function () { if (!m.contains(document.activeElement)) ibClosePops(); }, 0); });
  var ibT = 0;
  window.addEventListener('resize', function () { clearTimeout(ibT); ibT = setTimeout(ibFitAll, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ibFitAll(); });
  /* betűméret- / betűtípus-váltás (Aa panel) után is újraszámolunk: a <html> stílusa / osztálya változik, nincs resize */
  var ibRaf = 0;
  function ibLater() { if (ibRaf) return; ibRaf = (window.requestAnimationFrame || setTimeout)(function () { ibRaf = 0; ibFitAll(); }); }
  if (typeof MutationObserver !== 'undefined') new MutationObserver(ibLater).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-font', 'data-ff'] });
  if (typeof ResizeObserver !== 'undefined') { var ibW = 0; new ResizeObserver(function () { var w = ibRow.clientWidth; if (w !== ibW) { ibW = w; ibLater(); } }).observe(ibRow); }
  if (S.afterLazy) S.afterLazy(function () { ibFitAll(); });

  /* ---------- ← Vissza gomb a morzsamenü fölött: kiírja, hova visz (a morzsamenü utolsó hivatkozása) ---------- */
  function backBtns() {
    [].forEach.call(main.querySelectorAll('nav.crumbs'), function (n, i) {
      if (i > 0 || n.hasAttribute('data-nb')) return;
      var anchor = n.parentNode !== main && n.parentNode.classList && /flex|grid/.test(getComputedStyle(n.parentNode).display) && n.parentNode.firstElementChild === n ? n.parentNode : n;
      var prev = anchor.previousElementSibling;
      if (prev && prev.classList.contains('backbtn')) return;
      var links = n.querySelectorAll('a[href]'); if (!links.length) return;
      var last = links[links.length - 1];
      if (n.lastElementChild === last && links.length > 1) last = links[links.length - 2];
      var name = last.textContent.replace(/\s+/g, ' ').trim(); if (!name) return;
      var b = document.createElement('a');
      b.className = 'btn backbtn'; b.href = last.getAttribute('href');
      b.innerHTML = '<span aria-hidden="true">←</span> ' + esc(T('Vissza: {x}', { x: name }));
      /* a gomb helyét a CSS előre kihagyja (a morzsamenü felső margója), így a beszúrás nem mozdítja el a tartalmat */
      anchor.parentNode.insertBefore(b, anchor);
    });
  }
  if (typeof MutationObserver !== 'undefined') new MutationObserver(backBtns).observe(main, { childList: true, subtree: true });

  /* ---------- útválasztó ---------- */
  var lastPath = null;
  /* hibás %-kódolás (pl. „?q=100%”) ne döntse el az oldalt: ilyenkor a nyers szöveg marad */
  function dec(x) { try { return decodeURIComponent(x); } catch (e) { return x; } }
  function route() {
    var h = location.hash.slice(1) || '/';
    if (h.indexOf('/') !== 0) return; // pl. #sec-1 belső ugrás
    var qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var params = {};
    if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) {
      var p = kv.split('='); params[dec(p[0])] = dec((p[1] || '').replace(/\+/g, ' '));
    });
    var seg = path.split('/').filter(Boolean).map(function (x) { return dec(x); });
    S.params = params;
    if (S.logActivity && seg[0] && seg[0] !== 'haladas') S.logActivity();
    document.body.setAttribute('data-page', seg[0] || 'home');
    closePop();
    ibRoute(seg);
    /* ⚡ a kezdőlap azonnal megjelenik; a többi oldal a saját fájljait várja meg (js/lazy.js: útvonal szerinti terv),
     * terv nélkül a teljes háttérbetöltést. Részbetöltéskor a teljes betöltés végén az oldal egyszer újrarajzolódik
     * (kereszthivatkozások: Tudtad?, egyetemi fogalmak, kapcsolódó leckék), ha a látogató addig nem kezdett bele. */
    var tok = ++routeTok, want = location.hash, partial = false;
    if (seg.length && S.need && !S.lazyReady) {
      var go = function () { if (location.hash === want && tok === routeTok) route(); };
      if (!(S.lazyRoute ? S.lazyRoute(seg, go) : (S.need(go), false))) {
        main.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Tananyag betöltése…') + '</div>';
        return;
      }
      partial = !S.lazyReady;
    }
    if (partial) {
      try { dispatch(seg, params); } catch (e) {
        /* részadatokkal nem rajzolható ki: megvárjuk a teljes betöltést */
        if (window.console) console.warn(e);
        main.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Tananyag betöltése…') + '</div>';
        S.need(function () { if (location.hash === want && tok === routeTok) route(); });
        return;
      }
      touched = false;
      /* csak a tananyag-oldalak hivatkoznak sok más fájlra; az oldal-modulok (füzet, labor …) és az Újdonságok saját
       * állapotot is írnak az első megjelenéskor (pl. „láttam”), ezért azokat nem rajzoljuk újra */
      if (/^(lecke|tantargy|kartyak|felfedezo|egyetem|nyelv|nyelvek|fuzet|kereses)$/.test(seg[0])) S.afterLazy(function () {
        if (location.hash !== want || tok !== routeTok || touched) return;
        index = null; /* a kereső indexe a teljes tananyaggal épüljön újra */
        var y = window.scrollY, log = S.logActivity;
        S.logActivity = function () {}; /* ugyanaz az oldal: ne számoljuk kétszer */
        try { route(); } finally { S.logActivity = log; }
        window.scrollTo(0, y);
      });
    } else dispatch(seg, params);
    a11yAfterRoute(seg, path !== lastPath, lastPath === null);
    lastPath = path;
  }
  /* részbetöltés után: belekezdett-e a látogató (gépelés, kattintás) – akkor nem rajzoljuk újra az oldalt */
  var routeTok = 0, touched = false;
  ['pointerdown', 'keydown', 'input', 'change'].forEach(function (ev) {
    main.addEventListener(ev, function (e) { if (e.isTrusted !== false) touched = true; }, true);
  });
  function dispatch(seg, params) {
    if (!seg.length) pageHome();
    else if (seg[0] === 'tantargy') pageSubject(seg[1]);
    else if (seg[0] === 'lecke') pageLesson(seg[1], seg[2]);
    else if (seg[0] === 'felfedezo' && seg.length === 1) pageExplorerList();
    else if (seg[0] === 'felfedezo') pageExplorer(seg.slice(1));
    else if (seg[0] === 'egyetem' && seg.length === 1) { setNav('egyetem'); title(T('Egyetem')); S.pageUniList(main); }
    else if (seg[0] === 'egyetem' && seg[2] === 'fogalom') { if (S.logActivity) S.logActivity('term', seg[1] + '/' + seg[3]); setNav('egyetem'); var tt = S.courseById(seg[1]); title(tt ? tt.title : ''); if (!S.pageTerm(main, seg[1], seg[3])) notFound(); }
    else if (seg[0] === 'egyetem') { setNav('egyetem'); var cc = S.courseById(seg[1]); title(cc ? cc.title : ''); if (!S.pageCourse(main, seg[1], seg[2])) notFound(); }
    else if (seg[0] === 'felkeszito' && seg[1]) { setNav('felkeszito'); title(T('Vizsgafelkészítő')); if (!S.pageVizsga(main, seg[1])) notFound(); }
    else if (seg[0] === 'felkeszito') { setNav('felkeszito'); title(T('Vizsgafelkészítő')); S.pageFelkeszito(main); }
    else if (seg[0] === 'kartyak') { setNav('home'); title(T('Tanulókártyák')); if (!S.pageKartyak(main, seg[1], params)) notFound(); }
    else if (seg[0] === 'tartalom') { setNav(''); title(T('Tartalomjegyzék')); S.pageTartalom(main); }
    else if (seg[0] === 'beallitasok') { setNav(''); title(T('Beállítások')); S.pageBeallitasok(); }
    else if (seg[0] === 'jegyzetek') { setNav(''); title(T('Jegyzeteim')); S.pageJegyzetek(main); }
    else if (seg[0] === 'ujdonsagok') { setNav('ujdonsagok'); title(T('Újdonságok')); S.pageUjdonsagok(main); }
    else if (seg[0] === 'tanaroknak') { setNav(''); title(T('Tanároknak')); S.pageTanaroknak(main); }
    else if (seg[0] === 'edzoknek') { setNav('sport'); title(T('Edzőknek')); S.pageEdzoknek(main); }
    else if (seg[0] === 'setup') { setNav('sport'); title(T('Setup-szimulátor')); S.pageSetup(main); }
    else if (seg[0] === 'osszeallito') { setNav('teszt'); title(T('Kérdés-összeállító')); S.pageOsszeallito(main, params); }
    else if (seg[0] === 'tanulas') { setNav('tanulas'); title(T('Tanulássegéd')); if (!S.pageTanulas(main, seg[1], params)) notFound(); }
    else if (seg[0] === 'nyelvek') { setNav('nyelvek'); title(T('Nyelvek')); S.pageNyelvek(main); }
    else if (seg[0] === 'nyelv') { setNav('nyelvek'); var lc = S.langById(seg[1]); title(lc ? lc.title : ''); if (!S.pageNyelv(main, seg[1])) notFound(); }
    else if (seg[0] === 'sport') { setNav('sport'); title(T('Sport és tudomány')); S.pageSport(main, params); }
    else if (seg[0] === 'tudtad') { setNav('tudtad'); title(T('Tudtad?')); S.pageTudtad(main, params); }
    else if (seg[0] === 'utvonalak') { setNav(''); title(T('Tanulási útvonalak')); S.pageUtvonalak(main); }
    else if (seg[0] === 'utvonal') { setNav(''); var pth = (S.paths || []).filter(function (x) { return x.id === seg[1]; })[0]; title(pth ? pth.title : ''); if (!S.pageUtvonal(main, seg[1])) notFound(); }
    else if (seg[0] === 'haladas') { setNav('haladas'); title(T('Haladásom')); S.pageHaladas(main); }
    else if (seg[0] === 'teszt') { setNav('teszt'); title(T('Tesztközpont')); S.pageTeszt(main, params); }
    else if (seg[0] === 'kereses') pageSearch(params.q || '');
    else if (seg[0] === 'nevjegy') pageAbout();
    else if (S.routes && S.routes[seg[0]]) { var rt = S.routes[seg[0]]; setNav(rt.nav || ''); title(rt.title ? T(rt.title) : ''); if (rt.page(main, seg.slice(1), params) === false) notFound(); }
    else notFound();
  }
  /* „Ugrás a tartalomhoz”: ne írja át a címsor #/… útvonalát (a router #main-t nem ismer), csak vigye a fókuszt a tartalomra */
  var skip = document.querySelector('a.skip');
  if (skip) skip.addEventListener('click', function (e) {
    e.preventDefault();
    var h = main.querySelector('h1');
    if (h && h.getBoundingClientRect().height) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h.focus(); } else main.focus();
  });
  /* akadálymentesség oldalváltás után: morzsamenü neve, pontosabb oldalcím, fókusz a címre (képernyőolvasó felolvassa).
   * Az első betöltéskor a fókusz a helyén marad, hogy a Tab először az „Ugrás a tartalomhoz” linkre és a menüre vigyen. */
  function a11yAfterRoute(seg, changed, first) {
    main.querySelectorAll('nav.crumbs').forEach(function (n) {
      if (!n.hasAttribute('aria-label')) n.setAttribute('aria-label', T('Morzsamenü'));
      var last = n.lastElementChild; if (last && last.tagName === 'SPAN') last.setAttribute('aria-current', 'page');
    });
    var h1 = main.querySelector('h1'), h1t = '';
    if (h1) {
      var c = h1.cloneNode(true);
      Array.prototype.forEach.call(c.querySelectorAll('.badge, .tr-badge, .lvl-badge, small'), function (x) { x.remove(); });
      h1t = c.textContent.replace(/^[^A-Za-z0-9\u00C0-\u024F„"]+/, '').replace(/\s+/g, ' ').trim();
    }
    /* al-oldalaknál (pl. #/tanulas/igazhamis, #/fuzetek/allatok) a csoport neve helyett a lap saját címe kerüljön a fülre */
    if (h1t && seg.length > 1 && (seg[0] === 'tanulas' || (S.routes && S.routes[seg[0]])) && document.title.indexOf(h1t) < 0) title(h1t);
    if (!changed) return;
    window.scrollTo(0, 0);
    if (first) return;
    if (h1 && h1.getBoundingClientRect().height) { if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); }
    else { main.focus({ preventScroll: true }); if (S.announce) S.announce(document.title.replace(/ – MiTudi$/, '')); }
  }

  /* ---------- fejléc keresője ---------- */
  var input = document.getElementById('search');
  /* telefonon rövid helyőrző, hogy ne vágódjon le */
  if (window.matchMedia && window.matchMedia('(max-width: 640px)').matches) input.placeholder = T('Keress… pl. atom, Ohm-törvény');
  var pop = document.getElementById('search-pop');
  var hi = -1, cur = [];
  function closePop() { pop.hidden = true; hi = -1; }
  function paintPop() {
    var q = input.value.trim();
    if (!q) return closePop();
    cur = search(q).slice(0, 8);
    pop.innerHTML = cur.length ? cur.map(function (it, i) { return resultRow(it, q, i === hi); }).join('') +
      '<a class="sr" href="#/kereses?q=' + encodeURIComponent(q) + '"><span class="ico">🔎</span><span class="t"><b>' + T('Összes találat') + '</b></span></a>'
      : '<div class="empty" style="padding:14px">' + (S.lazyReady === false ? T('Tananyag betöltése…') : T('Nincs találat erre: „{q}”', { q: esc(q) })) + '</div>';
    pop.hidden = false;
  }
  input.addEventListener('input', function () { hi = -1; paintPop(); });
  input.addEventListener('focus', paintPop);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { hi = Math.min(hi + 1, cur.length - 1); paintPop(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { hi = Math.max(hi - 1, -1); paintPop(); e.preventDefault(); }
    else if (e.key === 'Escape') { closePop(); input.blur(); }
    else if (e.key === 'Enter') {
      var q = input.value.trim();
      if (hi >= 0 && cur[hi]) location.hash = cur[hi].href;
      else if (q) location.hash = '#/kereses?q=' + encodeURIComponent(q);
      closePop(); input.blur();
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.search')) closePop(); });
  pop.addEventListener('click', function () { closePop(); input.blur(); });

  /* ---------- mélységi szint: iskolai / egyetemi ---------- */
  S.level = S.store.get('level', 'iskolai');
  /* mentés betöltése / szinkron után: a memóriában tartott haladás és szint újraolvasása */
  S.reloadProgress = function () { progress = S.store.get('progress', {}); S.level = S.store.get('level', 'iskolai'); if (typeof paintLevel === 'function') paintLevel(); };
  var levelBtn = document.getElementById('level');
  function paintLevel() {
    var uni = S.level === 'egyetem', nm = uni ? T('Egyetemi') : T('Iskolai');
    /* szöveges címke: asztalon „Mélységi szint: Iskolai”, telefonon „Iskolai” (a hátizsák magában nem mond semmit) */
    levelBtn.innerHTML = '<span class="lv-ico" aria-hidden="true">' + (uni ? '🎓' : '🎒') + '</span> <span class="lv-pre">' + T('Mélységi szint:') + '</span> <span class="lv-t">' + nm + '</span>';
    levelBtn.title = uni ? T('Mélységi szint: Egyetemi (elmélet, képletek, angol szakszavak). Kattints, és visszavált Iskolaira!') : T('Mélységi szint: Iskolai (közérthető magyarázatok). Kattints, és átvált Egyetemire!');
    /* a látható felirat is legyen benne az akadálymentes névben (WCAG 2.5.3) */
    levelBtn.setAttribute('aria-label', T('Mélységi szint:') + ' ' + nm + ' – ' + T('váltás'));
    document.documentElement.setAttribute('data-level', S.level);
  }
  S.setLevel = function (lv) {
    S.level = lv; S.store.set('level', lv); paintLevel();
    var y = window.scrollY; route(); window.scrollTo(0, y);
    toast(lv === 'egyetem' ? T('🎓 Egyetemi nézet: szakmai (latin/angol) nevek és mélyebb leírások mindenhol.') : T('🎒 Iskolai nézet: közérthető magyarázatok.'));
  };
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  levelBtn.addEventListener('click', function () { S.setLevel(S.level === 'egyetem' ? 'iskolai' : 'egyetem'); });
  paintLevel();

  /* ---------- nyomtatható tanmenet ---------- */
  function printSyllabus(s) {
    var plain = function (t) { return String(t || '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1').replace(/\[\[[^|\]]+\|(.+?)\]\]/g, '$1'); };
    var WN = { ohm: 'Ohm-törvény kísérlet', 'soros-parhuzamos': 'soros/párhuzamos kapcsolás', feszultsegeses: 'feszültségesés-számító', negyutemu: 'négyütemű motor animáció', attetel: 'áttétel-szimulátor',
      akkupakk: 'akkupakk-tervező', fuggveny: 'függvényábrázoló', pitagorasz: 'Pitagorasz-szemléltető', gyakorlas: 'gyakorló feladatok', idovonal: 'idővonal-játék', hajitas: 'hajítás-szimulátor',
      atomepito: 'atomépítő', periodusos: 'periódusos rendszer', parositas: 'párosító játék', hibakereses: 'hibakereső szimulátor', kapcsolas: 'kapcsolás-építő', 'mosfet-iv': 'MOSFET-szimuláció', 'cpu-teljesitmeny': 'CPU-teljesítmény szimuláció' };
    var total = 0, bank = S.bank && S.bank[s.id] || {};
    /* más nyelven a lefordított kérdések száma (S.lessonQs), kvíz + kérdésbank bontásban */
    var qCount = function (l) { var xs = S.lessonQs(s, l), nq = xs.filter(function (x) { return x.k.charAt(0) === 'q'; }).length; return nq + ' + ' + (xs.length - nq); };
    var rows = s.lessons.map(function (l, i) {
      total += l.minutes || 0;
      var ws = [];
      (l.sections || []).forEach(function (x) { if (x.widget) ws.push(x.widget.type); });
      (l.widgets || []).forEach(function (w) { ws.push(w.type); });
      var wn = ws.filter(function (w, k) { return ws.indexOf(w) === k; }).map(function (w) { return WN[w] || w; });
      return '<tr><td>' + (i + 1) + '.</td><td><b>' + esc(l.title) + '</b><br><small>' + esc(plain(l.summary)) + '</small>' +
        '<div class="sec">' + (l.sections || []).map(function (x) { return esc(x.title || ''); }).filter(Boolean).join(' · ') + '</div>' +
        (wn.length ? '<div class="w">' + T('Interaktív:') + ' ' + esc(wn.map(function (x) { return T(x); }).join(', ')) + '</div>' : '') + '</td>' +
        '<td>' + esc((LEVELS[l.level || 1] || LEVELS[1])[0]) + '</td><td>' + (l.minutes ? T('{n} perc', { n: l.minutes }) : '–') + '</td><td>' + (S.lang === 'hu' ? (l.quiz || []).length + ' + ' + (bank[l.id] || []).length : qCount(l)) + '</td></tr>';
    }).join('');
    var html = '<!doctype html><html lang="' + S.lang + '"><head><meta charset="utf-8"><title>' + T('Tanmenet') + ' – ' + esc(s.title) + '</title><style>' +
      'body{font:13px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111;max-width:860px;margin:20px auto;padding:0 16px}h1{font-size:20px;margin:0}.meta{color:#555;margin:4px 0 14px}' +
      'table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ccc;padding:6px 6px;text-align:left;vertical-align:top}th{background:#f2f2f2;font-size:12px}' +
      'small{color:#444}.sec{font-size:12px;color:#333;margin-top:3px}.w{font-size:12px;color:#2357d9;margin-top:2px}@media print{.noprint{display:none}}</style></head><body>' +
      '<p class="noprint"><button data-print="1">' + S.t('🖨 Nyomtatás') + '</button></p><h1>' + T('Tanmenet') + ': ' + esc(s.icon + ' ' + s.title) + '</h1>' +
      '<div class="meta">' + esc(S.t(S.stageTitle(s.stage)).replace(/^\S+\s/, '')) + ' · ' + T('{n} lecke · kb. {m} perc önálló tanulás', { n: s.lessons.length, m: total }) + ' · MiTudi</div>' +
      (s.description ? '<p>' + esc(s.description) + '</p>' : '') +
      '<table><thead><tr><th>#</th><th>' + S.t('Lecke, részei, interaktív elemek') + '</th><th>' + T('Szint') + '</th><th>' + S.t('Idő') + '</th><th>' + T('Kvíz + bank') + '</th></tr></thead><tbody>' + rows + '</tbody></table></body></html>';
    var w = window.open('', '_blank');
    if (!w) { alert(T('A böngésző letiltotta az új ablakot. Engedélyezd a felugró ablakokat ehhez az oldalhoz.')); return; }
    w.document.open(); w.document.write(html); w.document.close(); if (S.printBind) S.printBind(w);
  }
  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'syllabus') {
      var sid = (location.hash.match(/^#\/tantargy\/([^/?]+)/) || [])[1], s = sid && subjectById(sid);
      if (s) printSyllabus(s);
    }
  });

  /* ---------- akadálymentesítési beállítások ---------- */
  function applySettings() {
    var st = S.store.get('settings', {}), r = document.documentElement;
    r.style.fontSize = st.font ? st.font + '%' : '';
    if (st.ff === 'sys' || st.ff === 'read') r.setAttribute('data-ff', st.ff); else r.removeAttribute('data-ff');
    r.classList.toggle('hc', !!st.contrast);
    r.classList.toggle('no-motion', !!st.noMotion);
    r.classList.toggle('dys', !!st.dys);
    r.classList.toggle('wide-lh', !!st.wideLh);
    r.classList.toggle('ulinks', !!st.ulinks);
    ruler(!!st.ruler); readBtn(!!st.readAll);
    if (S.applyMegjelenes) S.applyMegjelenes(st);
  }
  S.applySettings = applySettings;
  /* olvasóvonalzó: áttetsző sáv, ami követi az ujjat/egeret – segít a sor tartásában */
  var rulerEl = null;
  function rulerMove(e) { var y = e.touches ? e.touches[0].clientY : e.clientY; if (rulerEl) rulerEl.style.top = (y - 22) + 'px'; }
  function ruler(on) {
    if (on && !rulerEl) { rulerEl = document.createElement('div'); rulerEl.className = 'read-ruler'; document.body.appendChild(rulerEl); document.addEventListener('mousemove', rulerMove); document.addEventListener('touchmove', rulerMove, { passive: true }); }
    if (!on && rulerEl) { rulerEl.remove(); rulerEl = null; document.removeEventListener('mousemove', rulerMove); document.removeEventListener('touchmove', rulerMove); }
  }
  /* felolvasás gomb minden oldalon: a kijelölt szöveget, vagy ha nincs kijelölés, az oldal fő tartalmát olvassa fel */
  var readEl = null;
  function readBtn(on) {
    if (!('speechSynthesis' in window)) return;
    if (on && !readEl) {
      readEl = document.createElement('button'); readEl.type = 'button'; readEl.className = 'read-fab'; readEl.title = T('Felolvasás (a kijelölt szöveg vagy az egész oldal)'); readEl.textContent = '🔊';
      readEl.addEventListener('click', function () {
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); readEl.textContent = '🔊'; return; }
        var sel = String(window.getSelection ? window.getSelection() : '').trim(), txt = sel || (main.innerText || '').slice(0, 6000);
        var sl = S.lang === 'hu' || main.querySelector('[lang="hu"]') ? 'hu-HU' : S.speechLang;
        var u = new SpeechSynthesisUtterance(txt); u.lang = sl; u.rate = (S.store.get('settings', {}).rate) || 0.95;
        var v = speechSynthesis.getVoices().filter(function (x) { return x.lang.slice(0, 2).toLowerCase() === sl.slice(0, 2); })[0]; if (v) u.voice = v;
        u.onend = function () { readEl.textContent = '🔊'; }; readEl.textContent = '⏹'; speechSynthesis.speak(u);
      });
      document.body.appendChild(readEl);
    }
    if (!on && readEl) { readEl.remove(); readEl = null; }
  }
  /* betűtípusok: Windows 11 (alap), a készülék saját betűje, nagyon jól olvasható (Verdana) */
  var FFS = [['win', 'Windows 11 (alap)'], ['sys', 'A készülék saját betűje'], ['read', 'Nagyon jól olvasható']];
  var FONTS = [90, 100, 115, 130, 150, 175];
  /* 🅰️ gyors betűméret-panel a fejlécben (Aa) – egy kattintással nagyobb / kisebb betű, bármelyik oldalon */
  (function () {
    var btn = document.getElementById('aa-btn'); if (!btn) return;
    var pop = null;
    function close() { if (pop) { pop.remove(); pop = null; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', esc, true); } }
    function outside(e) { if (pop && !pop.contains(e.target) && e.target !== btn) close(); }
    function esc(e) { if (e.key === 'Escape') { close(); btn.focus(); } }
    function set(k, v) { var s2 = S.store.get('settings', {}); s2[k] = v; S.store.set('settings', s2); applySettings(); draw(); }
    function draw() {
      var st = S.store.get('settings', {}), f = st.font || 100, i = FONTS.indexOf(f); if (i < 0) i = 1;
      pop.innerHTML = '<h2>' + T('🅰️ Betűméret') + '</h2>' +
        '<div class="aa-row"><button type="button" class="btn" data-d="-1" aria-label="' + T('Kisebb betű') + '"' + (i <= 0 ? ' disabled' : '') + '>A−</button>' +
        '<span class="aa-val" aria-live="polite">' + f + '%</span>' +
        '<button type="button" class="btn" data-d="1" aria-label="' + T('Nagyobb betű') + '"' + (i >= FONTS.length - 1 ? ' disabled' : '') + '>A+</button></div>' +
        '<h2>' + T('Betűtípus') + '</h2><div class="aa-ff">' + FFS.map(function (x) {
          var on = (st.ff || 'win') === x[0];
          return '<button type="button" data-ff="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" style="font-family:' + (x[0] === 'read' ? 'Verdana,DejaVu Sans,Tahoma,sans-serif' : x[0] === 'sys' ? 'system-ui,sans-serif' : '&quot;Segoe UI Variable Text&quot;,&quot;MiTudi Sans&quot;,sans-serif') + '">' + T(x[1]) +
            '<small>' + T(x[0] === 'win' ? 'Ugyanaz, mint a Windows 11-ben – minden gépen' : x[0] === 'sys' ? 'A telefon / számítógép saját betűje' : 'Szélesebb, nagyon tiszta betűk') + '</small></button>';
        }).join('') + '</div>' +
        '<p style="margin:12px 0 0"><button type="button" class="btn sm" data-reset>' + T('↺ Alapállapot') + '</button> <a href="#/beallitasok" class="btn sm" data-more>' + T('⚙️ Több beállítás') + '</a></p>';
      pop.querySelectorAll('[data-d]').forEach(function (b) { b.addEventListener('click', function () { var st2 = S.store.get('settings', {}), j = FONTS.indexOf(st2.font || 100); if (j < 0) j = 1; j = Math.max(0, Math.min(FONTS.length - 1, j + +b.getAttribute('data-d'))); set('font', FONTS[j]); var nb = pop.querySelector('[data-d="' + b.getAttribute('data-d') + '"]'); if (nb && !nb.disabled) nb.focus(); }); });
      pop.querySelectorAll('[data-ff]').forEach(function (b) { b.addEventListener('click', function () { set('ff', b.getAttribute('data-ff')); }); });
      pop.querySelector('[data-reset]').addEventListener('click', function () { var s2 = S.store.get('settings', {}); delete s2.font; delete s2.ff; S.store.set('settings', s2); applySettings(); draw(); });
      pop.querySelector('[data-more]').addEventListener('click', close);
    }
    btn.addEventListener('click', function () {
      if (pop) { close(); return; }
      pop = document.createElement('div'); pop.className = 'aa-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', T('Betűméret és betűtípus'));
      document.body.appendChild(pop); draw(); btn.setAttribute('aria-expanded', 'true');
      var r = btn.getBoundingClientRect(); pop.style.top = Math.round(r.bottom + 8) + 'px';
      document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', esc, true);
      var f = pop.querySelector('[data-d="1"]'); if (f) f.focus();
    });
  })();
  applySettings();
  S.pageBeallitasok = function () {
    var st = S.store.get('settings', {});
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><span>' + S.t('Beállítások') + '</span></nav><h1>' + S.t('Beállítások') + '</h1>' +
      '<div class="card pad settings">' +
      '<div><b>' + S.t('Betűméret') + '</b><div class="seg" id="st-font">' + [[90, 'Kicsi'], [100, 'Normál'], [115, 'Nagy'], [130, 'Nagyon nagy'], [150, 'Óriás'], [175, 'Legnagyobb']].map(function (f) {
        return '<button type="button" data-v="' + f[0] + '" class="' + ((st.font || 100) === f[0] ? 'on' : '') + '" aria-pressed="' + ((st.font || 100) === f[0]) + '">' + T(f[1]) + '</button>'; }).join('') + '</div></div>' +
      '<div><b>' + S.t('Betűtípus') + '</b><div class="seg" id="st-ff">' + FFS.map(function (f) { var on = (st.ff || 'win') === f[0]; return '<button type="button" data-v="' + f[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + T(f[1]) + '</button>'; }).join('') + '</div></div>' +
      '<label class="ts-topic"><input type="checkbox" id="st-contrast"' + (st.contrast ? ' checked' : '') + '><span><b>' + S.t('Magas kontraszt') + '</b><br><small class="muted">' + S.t('Fekete-fehér alapú, nagyon erős színek, vastagabb keretek és fókuszkeret (pl. projektoron, gyengénlátóknak).') + '</small></span></label>' +
      '<label class="ts-topic"><input type="checkbox" id="st-motion"' + (st.noMotion ? ' checked' : '') + '><span><b>' + S.t('Csökkentett mozgás') + '</b><br><small class="muted">' + S.t('Nincs mozgó átmenet, animáció és sima görgetés.') + '</small></span></label>' +
      '<h3 style="margin:8px 0 0">' + S.t('♿ Olvasás és akadálymentesség') + '</h3>' +
      '<label class="ts-topic"><input type="checkbox" id="st-dys"' + (st.dys ? ' checked' : '') + '><span><b>' + S.t('Diszlexiabarát olvasás') + '</b><br><small class="muted">' + S.t('Jól megkülönböztethető betűk, nagyobb betű- és szóköz, nincs dőlt betű, balra zárt szöveg.') + '</small></span></label>' +
      '<label class="ts-topic"><input type="checkbox" id="st-lh"' + (st.wideLh ? ' checked' : '') + '><span><b>' + S.t('Tágasabb sorköz') + '</b><br><small class="muted">' + S.t('Több hely a sorok között, könnyebb követni a szöveget.') + '</small></span></label>' +
      '<label class="ts-topic"><input type="checkbox" id="st-ruler"' + (st.ruler ? ' checked' : '') + '><span><b>' + S.t('Olvasóvonalzó') + '</b><br><small class="muted">' + S.t('Egy halvány sáv követi az egeret vagy az ujjad, így nem csúszol el a sorban.') + '</small></span></label>' +
      '<label class="ts-topic"><input type="checkbox" id="st-read"' + (st.readAll ? ' checked' : '') + '><span><b>' + S.t('Felolvasás gomb minden oldalon') + '</b><br><small class="muted">' + S.t('Egy 🔊 gomb a sarokban: felolvassa a kijelölt szöveget, vagy kijelölés nélkül az egész oldalt.') + '</small></span></label>' +
      '<label class="ts-topic"><input type="checkbox" id="st-ulinks"' + (st.ulinks ? ' checked' : '') + '><span><b>' + S.t('Linkek aláhúzása') + '</b><br><small class="muted">' + S.t('A kattintható szövegek mindig aláhúzva látszanak.') + '</small></span></label>' +
      '<div><b>' + S.t('Felolvasás sebessége') + '</b><div class="seg" id="st-rate">' + [[0.75, 'Lassú'], [0.95, 'Normál'], [1.2, 'Gyors']].map(function (f) {
        return '<button type="button" data-v="' + f[0] + '" class="' + ((st.rate || 0.95) === f[0] ? 'on' : '') + '">' + T(f[1]) + '</button>'; }).join('') + '</div></div>' +
      '<div><b>' + S.t('Mélységi szint') + '</b><div class="seg" id="st-level"><button type="button" data-v="iskolai" class="' + (S.level !== 'egyetem' ? 'on' : '') + '">' + S.t('🎒 Iskolai') + '</button><button type="button" data-v="egyetem" class="' + (S.level === 'egyetem' ? 'on' : '') + '">' + S.t('🎓 Egyetemi') + '</button></div></div>' +
      '</div>' + '<div class="card pad settings i18n-settings"><div><b>🌐 ' + T('Nyelv') + ' / Language</b>' + S.langPickerHtml('seg') + '</div></div>' + (S.statPanel ? S.statPanel() : '') + '<p class="muted">' + T('A beállítások ezen az eszközön tárolódnak, és bekerülnek a <a href="#/haladas">haladás-mentésbe</a> is.') + '</p>';
    function save(k, v) {
      var s2 = S.store.get('settings', {}); s2[k] = v; S.store.set('settings', s2); applySettings();
      /* az oldal újrarajzolódik – a fókusz maradjon ugyanazon a kapcsolón / gombon (billentyűzet, képernyőolvasó) */
      var a = document.activeElement, sel = null;
      if (a && main.contains(a)) sel = a.id ? '#' + a.id : a.parentElement && a.parentElement.id && a.getAttribute('data-v') != null ? '#' + a.parentElement.id + ' [data-v="' + a.getAttribute('data-v') + '"]' : null;
      S.pageBeallitasok();
      var n = sel && main.querySelector(sel); if (n && n.focus) n.focus();
    }
    main.querySelectorAll('#st-font button').forEach(function (b) { b.addEventListener('click', function () { save('font', +b.dataset.v); }); });
    main.querySelectorAll('#st-ff button').forEach(function (b) { b.addEventListener('click', function () { save('ff', b.dataset.v); }); });
    main.querySelectorAll('#st-rate button').forEach(function (b) { b.addEventListener('click', function () { save('rate', +b.dataset.v); }); });
    main.querySelectorAll('#st-level button').forEach(function (b) { b.addEventListener('click', function () { S.setLevel(b.dataset.v); }); });
    main.querySelector('#st-contrast').addEventListener('change', function () { save('contrast', this.checked); });
    main.querySelector('#st-motion').addEventListener('change', function () { save('noMotion', this.checked); });
    if (S.bindStatPanel) S.bindStatPanel(main);
    [['#st-dys', 'dys'], ['#st-lh', 'wideLh'], ['#st-ruler', 'ruler'], ['#st-read', 'readAll'], ['#st-ulinks', 'ulinks']].forEach(function (x) {
      main.querySelector(x[0]).addEventListener('change', function () { save(x[1], this.checked); });
    });
    if (S.megjelenesPanel) S.megjelenesPanel(main);
  };

  /* ---------- téma ---------- */
  var theme = S.store.get('theme', null);
  if (theme) document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('theme').addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark' ||
      (!document.documentElement.getAttribute('data-theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    theme = dark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    S.store.set('theme', theme);
  });

  /* ---------- 👤 fiók-menü a fejlécben: belépés a Tanári naplóba + „Ki vagy?” (a kezdőlapi szintválasztóval közös 'kezdo.szint') ----------
   * A napló munkamenetét csak a helyi tárolóból olvassuk ('mitudi-naplo-auth'), a Supabase-t itt nem töltjük be. */
  function naploUser() {
    try {
      var j = JSON.parse(localStorage.getItem('mitudi-naplo-auth') || 'null');
      var u = j && (j.user || (j.currentSession && j.currentSession.user));
      if (!u || !u.email) return null;
      var m = u.user_metadata || {};
      return { email: u.email, name: m.display_name || m.name || m.full_name || '' };
    } catch (e) { return null; }
  }
  var fiokBtn = document.getElementById('fiok'), fiokPop = null;
  function fiokClose(focus) {
    if (!fiokPop) return;
    fiokPop.parentNode.removeChild(fiokPop); fiokPop = null;
    fiokBtn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', fiokOutside, true);
    document.removeEventListener('keydown', fiokKey, true);
    if (focus) fiokBtn.focus();
  }
  function fiokOutside(e) { if (fiokPop && !fiokPop.contains(e.target) && e.target !== fiokBtn) fiokClose(false); }
  function fiokKey(e) { if (e.key === 'Escape') fiokClose(true); }
  function fiokHtml() {
    var u = naploUser(), cur = S.kezdoSzint(), szulo = S.store.get('szerep', '') === 'szulo';
    var roles = SZINT.map(function (r) {
      var on = !szulo && cur === r[0];
      return '<button type="button" class="fk-role' + (on ? ' on' : '') + '" data-fk="' + r[0] + '" aria-pressed="' + on + '">' + r[1] + ' ' + esc(T(r[2])) + '</button>';
    }).join('') + '<button type="button" class="fk-role' + (szulo ? ' on' : '') + '" data-fk="szulo" aria-pressed="' + szulo + '">👪 ' + esc(T('Szülő vagyok')) + '</button>';
    var acc = u
      ? '<p class="fk-who">✅ ' + esc(T('Bejelentkezve:')) + ' <b>' + esc(u.name || u.email) + '</b>' + (u.name ? '<br><small>' + esc(u.email) + '</small>' : '') + '</p>' +
        '<p class="fk-btns"><a class="btn primary" href="#/naplo">' + T('📒 Naplóm') + '</a><a class="btn" href="#/naplo/jelszo">' + T('🔑 Jelszó') + '</a><button type="button" class="btn" id="fk-out">' + T('🚪 Kilépés') + '</button></p>'
      : '<p class="muted fk-note">' + T('Fiók csak a 📒 Tanári naplóhoz kell (tanár, szülő, diák). Minden más fiók nélkül, ingyen működik.') + '</p>' +
        '<p class="fk-btns"><a class="btn primary" href="#/naplo?mod=login">' + T('🔑 Belépés') + '</a><a class="btn" href="#/naplo?mod=reg">' + T('✨ Regisztráció') + '</a></p>';
    /* 🍎 tanári eszközök: jóváhagyott tanárnak (a napló jegyzi meg: 'naplo.tanar') vagy aki „Tanár vagyok”-ot választott */
    var tanar = (u && S.store.get('naplo.tanar', false)) || (!szulo && cur === 'tanar');
    var tools = tanar ? '<div class="fk-teach"><h3 class="fk-h3">' + T('🍎 Tanári eszközök') + '</h3><div class="fk-tgrid">' +
      '<a class="fk-tool" href="#/szokartyak/gyujtemenyek"><b>⭐</b><span>' + T('Kedvencek és gyűjtemények') + '</span></a>' +
      '<a class="fk-tool" href="#/szokartyak/sajat"><b>📸</b><span>' + T('Saját kártyáim') + '</span></a>' +
      '<a class="fk-tool" href="#/szokartyak"><b>🖼️</b><span>' + T('Képes szókártyák') + '</span></a>' +
      '<a class="fk-tool" href="#/tervezo"><b>🧩</b><span>' + T('Tanári tervező') + '</span></a>' +
      '<a class="fk-tool" href="#/zene/lapkeszito"><b>🎼</b><span>' + T('Szolmizációs lapkészítő') + '</span></a>' +
      '<a class="fk-tool" href="#/naplo"><b>📒</b><span>' + T('Tanári napló') + '</span></a>' +
      '<a class="fk-tool" href="#/naplo/sablonok"><b>🎨</b><span>' + T('Saját szerkesztés – sablonok') + '</span></a></div></div>' : '';
    var write = '<a class="btn fk-write" href="#/naplo/uzenet?honnan=' + encodeURIComponent((location.hash || '#/').slice(0, 120)) + '">' + T('💬 Írj nekünk – ötlet, hiba, vélemény') + '</a>';
    return '<h2 class="fk-h" id="fk-h">' + T('👤 Fiók') + '</h2>' + acc + tools + write +
      '<h3 class="fk-h3">' + T('Ki vagy?') + '</h3><p class="muted fk-note">' + T('Ehhez igazítjuk a kezdőlapot és az ajánlott tantárgyakat.') + '</p>' +
      '<div class="fk-roles">' + roles + '</div>' +
      '<p class="fk-links"><a href="#/haladas">' + T('📈 Haladásom') + '</a><a href="#/beallitasok">' + T('⚙️ Beállítások') + '</a><a href="#/naplosugo">' + T('📘 Napló súgó') + '</a>' +
      /* keskeny kijelzőn, ha a 🔔 is látszik, a ◐ gomb ide kerül (css: .fk-theme) */
      '<button type="button" class="linkish fk-theme" data-fkt="1">' + T('◐ Világos / sötét mód') + '</button></p>';
  }
  function fiokOpen() {
    fiokPop = document.createElement('div');
    fiokPop.className = 'fk-pop card'; fiokPop.id = 'fiok-pop';
    fiokPop.setAttribute('role', 'dialog'); fiokPop.setAttribute('aria-labelledby', 'fk-h');
    fiokPop.innerHTML = fiokHtml();
    document.body.appendChild(fiokPop);
    fiokBtn.setAttribute('aria-expanded', 'true');
    fiokPop.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-fkt]')) { document.getElementById('theme').click(); return; }
      var b = e.target.closest && e.target.closest('[data-fk]');
      if (b) {
        var v = b.getAttribute('data-fk');
        if (v === 'szulo') { S.store.set('szerep', 'szulo'); S.store.set('kezdo.szint', ''); }
        else { S.store.set('szerep', ''); S.store.set('kezdo.szint', v); }
        fiokClose(false);
        toast(v === 'szulo' ? T('👪 Szülőként: a Szülői felületen látod, mit gyakorolt a gyereked.') : T('Kiválasztva: {x}', { x: T(szintRow(v)[2]) }));
        var dest = v === 'szulo' ? '#/szulo' : '#/';
        if (location.hash === dest || (dest === '#/' && !location.hash)) route(); else location.hash = dest;
        return;
      }
      if (e.target.closest && e.target.closest('#fk-out')) {
        var ob = e.target.closest('#fk-out'); ob.disabled = true;
        var done = function () {
          fiokClose(false); if (csBtn) csBtn.hidden = true;
          toast(T('🚪 Kijelentkeztél a Tanári naplóból.'));
          if (/^#\/naplo/.test(location.hash)) { if (location.hash === '#/naplo') route(); else location.hash = '#/naplo'; }
        };
        S.store.set('naplo.tanar', false);
        var local = function () { try { localStorage.removeItem('mitudi-naplo-auth'); } catch (x) { /* */ } done(); };
        if (/^https?:$/.test(location.protocol)) csNeed(function () { if (S.naploSignOut) S.naploSignOut(done); else local(); });
        else local();
        return;
      }
      if (e.target.closest && e.target.closest('a')) fiokClose(false);
    });
    document.addEventListener('click', fiokOutside, true);
    document.addEventListener('keydown', fiokKey, true);
    var f = fiokPop.querySelector('a,button'); if (f) f.focus();
  }
  if (fiokBtn) fiokBtn.addEventListener('click', function () { if (fiokPop) fiokClose(true); else fiokOpen(); });
  window.addEventListener('hashchange', function () { fiokClose(false); });

  /* ---------- 🔔 csengő: a napló értesítési központja (a panel és a lekérés: js/naplo.js → S.naploInbox) ----------
   * Csak napló-munkamenettel látszik (helyi tároló), és csak ekkor töltjük be a napló kódját (lustán) – a Supabase-t is
   * az S.naploInbox tölti be, csak ha kell. file://-ról (internet nélküli változat) rejtve marad. */
  var csBtn = document.getElementById('csengo');
  /* új ablakban megnyitott nyomtatható lap: a [data-print] gomb (inline onclick helyett – a Content-Security-Policy tiltja) */
  S.printBind = function (w) {
    try { [].forEach.call(w.document.querySelectorAll('[data-print]'), function (b) { b.addEventListener('click', function () { w.focus(); w.print(); }); }); } catch (e) { /* bezárt ablak */ }
  };
  function csNeed(cb) {
    if (S.naploInbox) { cb(); return; }
    if (!S.lazyRoute) { if (S.need) S.need(function () { if (S.naploInbox) cb(); }); return; }
    if (S.lazyRoute(['naplo'], function () { if (S.naploInbox) cb(); }) && S.naploInbox) cb();
  }
  function csStart() {
    /* ha az aktuális oldal még a saját fájljait tölti, ne vegyük el előle a betöltésjelzőt */
    if (!S.naploInbox && document.querySelector('#main .lazy-wait')) { setTimeout(csStart, 1500); return; }
    csNeed(function () { S.naploInbox.init(csBtn); });
  }
  if (csBtn && /^https?:$/.test(location.protocol) && naploUser()) {
    csBtn.hidden = false;
    setTimeout(csStart, 1200);
  }
  if (csBtn) csBtn.addEventListener('click', function () { csNeed(function () { S.naploInbox.init(csBtn); S.naploInbox.toggle(); }); });

  /* ---------- változatszám a láblécben is (keskeny kijelzőn a logó melletti .brand-ver rejtve van – lásd css „brand-ver”);
   * egyetlen forrás: az index.html .brand-ver szövege (kiadáskor csak azt és az sw.js CACHE-t kell átírni, a tools/check.js ellenőrzi) */
  (function () {
    var bv = document.querySelector('.brand-ver'), fb = document.querySelector('.foot .foot-brand'), ver = bv ? (bv.textContent || '').trim() : '';
    if (ver && fb && !fb.querySelector('.foot-ver')) fb.insertAdjacentHTML('beforeend', ' <span class="foot-ver" title="' + esc(T('A MiTudi változata')) + '">· ' + esc(T('változat')) + ' ' + esc(ver) + '</span>');
  })();

  /* ---------- telepítés alkalmazásként (ha a böngésző felajánlja) ---------- */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); installEvt = e;
    var foot = document.querySelector('.foot .foot-legal') || document.querySelector('.foot p');
    if (foot && !document.getElementById('install-btn')) {
      foot.insertAdjacentHTML('beforeend', ' <button type="button" class="linkish" id="install-btn">' + T('📲 Telepítés alkalmazásként') + '</button>');
      document.getElementById('install-btn').addEventListener('click', function () {
        if (!installEvt) return;
        installEvt.prompt();
        installEvt.userChoice.then(function () { installEvt = null; var b = document.getElementById('install-btn'); if (b) b.remove(); });
      });
    }
  });

  /* ---------- offline mód (csak webszerverről futtatva) ---------- */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      var had = !!navigator.serviceWorker.controller, reloaded = false, t0 = Date.now(), touched = false;
      /* ha a látogató még semmit nem csinált (friss megnyitás), az új változat sáv nélkül, azonnali újratöltéssel jön */
      ['pointerdown', 'keydown', 'input', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { touched = true; }, { once: true, capture: true, passive: true }); });
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        reg.update();
        /* 🔄 a nyitva hagyott lap is hamar értesüljön az új kiadásról: visszatéréskor (fül/alkalmazás előtérbe) és 15 percenként */
        var last = Date.now();
        var chk = function () { if (Date.now() - last > 60000 && navigator.onLine !== false) { last = Date.now(); reg.update().catch(function () {}); } };
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') chk(); });
        setInterval(chk, 15 * 60000);
        /* ha az új változat már települt és vár, azonnal életbe léphet (a sáv csak ezután, a controllerchange-nél jelenik meg) */
        var skipW = function (w) { if (w && w.state === 'installed' && navigator.serviceWorker.controller) w.postMessage({ type: 'skip' }); };
        skipW(reg.waiting);
        reg.addEventListener('updatefound', function () { var w = reg.installing; if (w) w.addEventListener('statechange', function () { skipW(w); }); });
      }).catch(function () {});
      /* új változat érkezett és átvette az irányítást: egy sáv jelenik meg, a látogató dönti el, mikor frissít
       * (a verziószám a logó mellett látszik: index.html .brand-ver = sw.js CACHE) */
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        /* soha nem töltjük újra magától (az újratöltés a tananyagot is újra betöltené): csak egy „Frissítés” sáv jelenik meg */
        if (!had || reloaded) return;
        if (document.getElementById('upd-bar')) return;
        /* ha az oldalt már az új változat rajzolta ki (pl. újratöltés a régi service worker idején, amely a háttérben már
         * az új index.html-t tárolta), a sáv fölösleges: az új service worker verzióját a lap verziójával vetjük össze */
        var ctl = navigator.serviceWorker.controller, mine = ((document.querySelector('.brand-ver') || {}).textContent || '').trim();
        if (ctl && mine && window.MessageChannel) {
          var ch = new MessageChannel(), done = false;
          var decide = function (v) { if (done) return; done = true; if (!(typeof v === 'string' && /-v\d+$/.test(v) && v.slice(v.lastIndexOf('-') + 1) === mine)) showBar(); };
          ch.port1.onmessage = function (m) { decide(m.data); };
          try { ctl.postMessage({ type: 'ver' }, [ch.port2]); } catch (er) { decide(null); }
          setTimeout(function () { decide(null); }, 2000);
          return;
        }
        showBar();
      });
      function showBar() {
        if (reloaded || document.getElementById('upd-bar')) return;
        if (!touched && Date.now() - t0 < 20000) { reloaded = true; location.reload(); return; }
        var bar = document.createElement('div');
        bar.id = 'upd-bar'; bar.setAttribute('role', 'status');
        bar.style.cssText = 'position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9999;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100% - 32px);padding:10px 14px;border-radius:12px;background:#1e3a8a;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.3);font-size:15px';
        bar.innerHTML = '<span>' + T('🔄 Elérhető a MiTudi új változata.') + '</span><button type="button" class="btn sm primary" id="upd-go">' + T('Frissítés') + '</button><button type="button" class="btn sm" id="upd-x" aria-label="' + S.esc(T('Később')) + '">' + T('Később') + '</button>';
        document.body.appendChild(bar);
        bar.querySelector('#upd-go').addEventListener('click', function () { reloaded = true; location.reload(); });
        bar.querySelector('#upd-x').addEventListener('click', function () { bar.remove(); });
      }
    });
  }

  /* Ha egy link a jelenlegi címre mutat (pl. futó teszt közben a morzsamenü), a böngésző nem
     váltana oldalt, ezért ilyenkor kézzel rajzoljuk újra. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash && !e.ctrlKey && !e.metaKey) { e.preventDefault(); route(); window.scrollTo(0, 0); }
  });
  window.addEventListener('hashchange', route);
  route();
  /* az első képernyő után a háttérben betöltjük a többi adatot, majd frissítjük a keresőt és a kezdőlapot.
   * ⚡ Csak az első kirajzolás és egy rövid tétlenség után indul (lassú telefonon se akassza a kezdőlap megjelenését);
   * mélylinknél a js/lazy.js az oldal terve után amúgy is azonnal folytatja. */
  function whenIdle(f) {
    var idle = function () { if (window.requestIdleCallback) window.requestIdleCallback(f, { timeout: 1000 }); else setTimeout(f, 200); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(function () { setTimeout(idle, 0); }); else setTimeout(idle, 30);
  }
  if (S.need) whenIdle(function () {
    S.need(function () {
      index = null;
      var a = document.activeElement;
      if (!(location.hash.slice(1) || '/').replace(/^\/+/, '') && !(a && main.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) {
        /* a kezdőlap újrarajzolása ne csukja vissza, amit a felhasználó közben lenyitott */
        var y = window.scrollY, op = [].map.call(main.querySelectorAll('details'), function (d) { return d.open; });
        route();
        var ds = main.querySelectorAll('details'); if (ds.length === op.length) [].forEach.call(ds, function (d, i) { if (op[i]) d.open = true; });
        window.scrollTo(0, y);
      }
    });
  });
})();
