/* 🎉 Családi kvízest – több játékos (2–8 játékos vagy csapat) EGY képernyőn, korosztály szerinti nehézséggel.
 * Útvonal: #/kvizest
 * Korosztályok: kicsi (6–10 év) → saját, egyszerű kérdésbank (KIDS, lent) · iskolás → általános iskolai tantárgyak + képes füzetek
 *               · felnőtt → középiskolai, felnőtt élet, sport, szakmai tantárgyak és a „Mi miből áll?” modellek.
 * Kérdésforrás: S.testGroups() (js/teszt.js) + S.fuzetek (js/kepesfuzet.js). Csak egyértelmű kérdések: pontosan egy helyes
 * válasz, nincs „mindegyik / egyik sem” típusú válasz, nincs ábrára vagy leckeszövegre hivatkozás (lásd clean()).
 * Pontok: helyes válasz 500, + gyorsasági bónusz (időlimitnél 0–500) vagy sorozatbónusz (100-asával, max. 500);
 *         joker használatakor a kérdés 300 + fél bónusz. A végén dobogó és nyomtatható oklevél.
 * Állapot: S.store 'kvizest.beall' (beállítások), 'kvizest.jatek' (folyamatban lévő játék – újratöltés után folytatható).
 * Osztályterem: a játék végén S.classEvent (ha van). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var TIERS = { k: { ico: '🧒', name: S.t('Kicsi (6–10 év)'), short: S.t('Kicsi') }, i: { ico: '🎒', name: S.t('Iskolás'), short: S.t('Iskolás') }, f: { ico: '🧑', name: S.t('Felnőtt'), short: S.t('Felnőtt') } };
  var AVA = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐢', '🦉'];
  var COL = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4d7c0f'];
  /* Kategóriák → tantárgyak korosztályonként; 'fz' = képes füzetek azonosítói. */
  var CATS = [
    { id: 'matek', ico: '🔢', name: S.t('Matek'), i: ['mat-alap'], f: ['matematika', 'mat-alap'] },
    { id: 'termeszet', ico: '🌿', name: S.t('Természet és tudomány'), i: ['termeszet', 'bio-alap', 'fiz-alap', 'kem-alap'], fz: ['emberi-test', 'allatok', 'dinoszauruszok', 'idojaras'], f: ['biologia', 'fizika', 'kemia', 'klima', 'felfedezo'] },
    { id: 'foldrajz', ico: '🌍', name: S.t('Földrajz'), i: ['foldrajz'], fz: ['oceanok'], f: ['foldrajz'] },
    { id: 'tortenelem', ico: '🏰', name: S.t('Történelem'), i: ['tori-alap'], fz: ['lovagok-varak'], f: ['tortenelem', 'allampolgari'] },
    { id: 'nyelv', ico: '📖', name: S.t('Nyelv és irodalom'), i: ['magyar', 'angol'], f: ['magyar', 'angol'] },
    { id: 'muveszet', ico: '🎨', name: S.t('Művészet és zene'), i: ['enek-zene', 'vizualis'], f: ['enek-zene', 'vizualis'] },
    { id: 'ur', ico: '🚀', name: S.t('Űr és csillagok'), i: ['csillagaszat'], fz: ['ur-bolygok'], f: ['csillagaszat'] },
    { id: 'technika', ico: '💡', name: S.t('Technika és találmányok'), i: ['informatika'], fz: ['feltalalasok'], f: ['informatika', 'mi', 'digitalis', 'napelem', 'elektromos-auto'] },
    { id: 'elet', ico: '🏠', name: S.t('Mindennapi élet'), i: ['haztartas'], f: ['haztartas', 'felnott-elet', 'penz-mindennap', 'tulelotudas', 'pszichologia', 'kritikus'] },
    { id: 'sport', ico: '⚽', name: 'Sport', i: ['sport'], f: ['sport'] }
  ];
  /* Kicsiknek: rövid, egyértelmű, 3 válaszos kérdések (az első válasz a helyes; játék közben keverjük). */
  var KIDS = {
    matek: [[S.t('Mennyi 2 + 3?'), '5', '4', '6'], [S.t('Mennyi 10 − 4?'), '6', '5', '7'], [S.t('Hány lába van 2 kutyának összesen?'), '8', '4', '6'], [S.t('Melyik szám nagyobb: 17 vagy 71?'), '71', '17', S.t('Egyformák')], [S.t('Hány oldala van egy háromszögnek?'), '3', '4', '5'],
      [S.t('Mennyi 5 + 5?'), '10', '55', '9'], [S.t('Hány perc egy óra?'), '60', '100', '30'], [S.t('Hány nap van egy héten?'), '7', '5', '10'], [S.t('Mennyi 3 × 2?'), '6', '5', '9'], [S.t('Melyik szám jön a 19 után?'), '20', '18', '21']],
    termeszet: [[S.t('Melyik évszakban hullanak le a fák levelei?'), S.t('Ősszel'), 'Tavasszal', S.t('Nyáron')], [S.t('Mivé lesz a víz, ha nagyon hideg lesz (fagy)?'), S.t('Jéggé'), S.t('Gőzzé'), S.t('Homokká')], [S.t('Mi kell a növényeknek a növekedéshez?'), S.t('Fény és víz'), S.t('Csak sötétség'), S.t('Csak kő')],
      [S.t('Melyik testrészünkkel látunk?'), S.t('A szemünkkel'), S.t('A fülünkkel'), 'Az orrunkkal'], [S.t('Melyik állat tojik tojást?'), S.t('A tyúk'), S.t('A tehén'), 'A kutya'], [S.t('Mi a hernyóból lesz?'), 'Lepke', S.t('Béka'), 'Csiga'],
      [S.t('Mi a neve a béka kicsinyének?'), 'Ebihal', S.t('Kiscsikó'), 'Csibe'], [S.t('Melyik állat él a vízben, és kopoltyúval lélegzik?'), 'A hal', 'A cica', S.t('A ló')], [S.t('Melyik a legnagyobb ma élő állat?'), S.t('A kék bálna'), S.t('Az elefánt'), S.t('A zsiráf')], [S.t('Hány lába van egy póknak?'), '8', '6', '4'],
      [S.t('Mit eszik a panda leginkább?'), 'Bambuszt', 'Halat', 'Csokit'], [S.t('Melyik állat tud repülni?'), S.t('A denevér'), 'A pingvin', 'A strucc']],
    foldrajz: [[S.t('Mi Magyarország fővárosa?'), 'Budapest', 'Debrecen', 'Szeged'], [S.t('Melyik a legnagyobb tó Magyarországon?'), 'A Balaton', S.t('A Velencei-tó'), S.t('A Tisza-tó')], [S.t('Melyik folyó folyik át Budapesten?'), S.t('A Duna'), 'A Tisza', S.t('A Rába')],
      [S.t('Milyen színű a térképen általában a víz?'), S.t('Kék'), S.t('Piros'), S.t('Fekete')], [S.t('Melyik égtáj felől kel fel a Nap?'), S.t('Kelet felől'), S.t('Nyugat felől'), S.t('Észak felől')], [S.t('Hol élnek a jegesmedvék?'), S.t('Az Északi-sark környékén'), S.t('A sivatagban'), S.t('Az esőerdőben')],
      [S.t('Mi van a sivatagban nagyon sok?'), 'Homok', S.t('Jég'), S.t('Hó')], [S.t('Milyen ízű a tenger vize?'), S.t('Sós'), S.t('Édes'), S.t('Savanyú')]],
    tortenelem: [[S.t('Kik laktak régen a várakban?'), S.t('Királyok, várurak és katonák'), S.t('Űrhajósok'), 'Dinoszauruszok'], [S.t('Mit viseltek a lovagok a csatában, hogy védjék magukat?'), S.t('Páncélt'), S.t('Fürdőruhát'), S.t('Pizsamát')], [S.t('Mivel közlekedtek az emberek az autó feltalálása előtt?'), 'Lovaskocsival', S.t('Repülővel'), S.t('Metróval')],
      [S.t('Mi a magyar zászló három színe?'), S.t('Piros, fehér, zöld'), S.t('Kék, sárga, piros'), S.t('Fekete, piros, sárga')], [S.t('Hová festettek állatokat az ősemberek?'), S.t('A barlangok falára'), S.t('Felhőkarcolókra'), 'Telefonokra'], [S.t('Melyik ünnepen emlékezünk az 1848-as forradalomra?'), S.t('Március 15-én'), S.t('Karácsonykor'), S.t('Húsvétkor')]],
    nyelv: [[S.t('Melyik betűvel kezdődik az „alma” szó?'), 'A', 'L', 'M'], [S.t('Mi a „kutya” szó többes száma?'), S.t('Kutyák'), S.t('Kutyás'), 'Kutyus'], [S.t('Melyik szó rímel a „ház” szóra?'), S.t('Száz'), 'Kert', 'Fa'], [S.t('Hány betűből áll a „cica” szó?'), '4', '3', '5'],
      [S.t('Mi a „nagy” szó ellentéte?'), S.t('Kicsi'), S.t('Magas'), S.t('Széles')], [S.t('Ki szokott a mesékben a „hétfejű sárkánnyal” megküzdeni?'), S.t('A legkisebb királyfi'), S.t('A postás'), S.t('A szakács')], [S.t('Hogy mondják angolul, hogy „kutya”?'), 'Dog', 'Cat', 'House'], [S.t('Hogy mondják angolul az „egy” számot?'), 'One', 'Two', 'Three']],
    muveszet: [[S.t('Milyen színt kapunk, ha a kéket és a sárgát összekeverjük?'), S.t('Zöldet'), S.t('Pirosat'), S.t('Lilát')], [S.t('Melyik hangszeren játszanak billentyűkkel?'), S.t('Zongorán'), 'Dobon', S.t('Furulyán')], [S.t('Hány húrja van egy hegedűnek?'), '4', '1', '10'],
      [S.t('Milyen színt kapunk, ha a pirosat és a fehéret összekeverjük?'), S.t('Rózsaszínt'), S.t('Feketét'), S.t('Kéket')], [S.t('Mivel ütik a dobot?'), S.t('Dobverővel'), S.t('Vonóval'), 'Ecsettel'], [S.t('Milyen színű a szivárvány legfelső (külső) csíkja?'), S.t('Piros'), S.t('Lila'), S.t('Zöld')]],
    ur: [[S.t('Melyik bolygón élünk?'), S.t('A Földön'), S.t('A Marson'), S.t('A Jupiteren')], [S.t('Mi a Nap?'), S.t('Egy csillag'), S.t('Egy bolygó'), 'Egy hold'], [S.t('Mi kering a Föld körül, és éjjel gyakran látjuk az égen?'), 'A Hold', 'A Mars', S.t('A Nap')],
      [S.t('Mit visel az űrhajós az űrsétán?'), S.t('Űrruhát'), S.t('Esőkabátot'), S.t('Fürdőköpenyt')], [S.t('Melyik bolygónak vannak gyönyörű, jól látható gyűrűi?'), 'A Szaturnusznak', S.t('A Földnek'), S.t('A Merkúrnak')], [S.t('Melyik bolygót hívják „vörös bolygónak”?'), 'A Marsot', S.t('A Vénuszt'), 'A Neptunuszt'],
      [S.t('Mivel jutnak fel az űrhajósok az űrbe?'), S.t('Rakétával'), S.t('Léggömbbel'), 'Biciklivel']],
    technika: [[S.t('Mi kell egy zseblámpa működéséhez?'), S.t('Elem'), S.t('Víz'), 'Homok'], [S.t('Mivel beszélhetünk valakivel, aki messze van?'), S.t('Telefonnal'), S.t('Vonalzóval'), S.t('Kanállal')], [S.t('Mire való a hűtőszekrény?'), S.t('Hidegen tartja az ételt'), S.t('Megfőzi az ételt'), S.t('Kimossa a ruhát')],
      [S.t('Mi forgatja a szélmalom lapátjait?'), S.t('A szél'), S.t('A hó'), 'A Hold'], [S.t('Melyik jármű megy síneken?'), 'A vonat', S.t('A kerékpár'), S.t('A hajó')], [S.t('Mire való a mágnes?'), S.t('Magához vonzza a vasat'), S.t('Világít a sötétben'), 'Meleget ad']],
    elet: [[S.t('Milyen színnél szabad átmenni a gyalogos átkelőn?'), S.t('Zöldnél'), S.t('Pirosnál'), S.t('Bármikor')], [S.t('Hányszor kell naponta fogat mosni?'), S.t('Legalább kétszer'), S.t('Hetente egyszer'), S.t('Soha')], [S.t('Mit kell tenni evés előtt?'), S.t('Kezet mosni'), S.t('Futni egy kört'), 'Aludni'],
      [S.t('Melyik telefonszámon kérhetünk segítséget vészhelyzetben Magyarországon?'), '112', '555', '000'], [S.t('Melyik egészségesebb uzsonna?'), 'Alma', 'Cukorka', 'Chips'], [S.t('Mit tegyél fel biciklizés előtt a fejed védelmére?'), S.t('Bukósisakot'), S.t('Sapkát'), S.t('Napszemüveget')]],
    sport: [[S.t('Hány játékos van egy focicsapatban a pályán (a kapussal együtt)?'), '11', '5', '20'], [S.t('Melyik sportban használnak ütőt és labdát háló fölött?'), 'Teniszben', S.t('Úszásban'), S.t('Futásban')], [S.t('Hol rendezik az úszóversenyeket?'), S.t('Medencében'), S.t('Jégpályán'), 'Homokban'],
      [S.t('Mivel csúsznak a síelők a havon?'), S.t('Sílécen'), S.t('Görkorcsolyán'), 'Biciklin'], [S.t('Hány karikából áll az olimpiai jelkép?'), '5', '3', '7'], [S.t('Melyik sportban kell kosárba dobni a labdát?'), S.t('Kosárlabdában'), S.t('Vízilabdában'), S.t('Röplabdában')]]
  };
  var BAD_Q = /(ábr|képen|kép alapján|fenti|alábbi|lenti|táblázat|a leckében|a szövegben|grafikon|\[\[|melyik állítás|melyik igaz|melyik hamis|NEM igaz|nem igaz|helytelen)/i;
  /* számolós, évhez kötött vagy „kb.” kérdések: családi játékban vitára adnak okot */
  var BAD_CALC = /(\((19|20)\d\d\)|\bkb\.|körülbelül|nagyjából|hozzávetőleg|számold|számítsd|számolj|mennyi lesz|mennyi a nettó)/i;
  var BAD_O = /^(mindegyik|mind a|mindkett|egyik sem|egyiket sem|az összes|egyik válasz sem|a és b|b és c|egyik se)/i;
  function clean(q) {
    if (!q || !q.q || !q.options || q.options.length < 3 || q.options.length > 4) return false;
    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) return false;
    if (/^g-/.test(String(q.id || ''))) return false; /* gépi (szakszó-) kérdések: kihagyjuk */
    if (BAD_Q.test(q.q) || BAD_CALC.test(q.q) || q.q.length > 180) return false;
    var seen = {};
    for (var i = 0; i < q.options.length; i++) {
      var o = String(q.options[i]).trim(), n = S.norm ? S.norm(o) : o.toLowerCase();
      if (!o || o.length > 110 || BAD_O.test(o) || seen[n]) return false; seen[n] = 1;
    }
    return true;
  }
  /* kérdéskészlet egy korosztálynak és kategória-listának: [{ k: azonosító, q, options, answer, explain, cat }] */
  var cache = {};
  function poolFor(tier, cats) {
    var key = tier + '|' + cats.join(','); if (cache[key]) return cache[key];
    var out = [];
    if (tier === 'k') {
      cats.forEach(function (c) { (KIDS[c] || []).forEach(function (x, i) { out.push({ k: 'kid/' + c + '/' + i, q: x[0], options: x.slice(1), answer: 0, cat: c }); }); });
    } else {
      var groups = {}; (S.testGroups ? S.testGroups() : []).forEach(function (g) { groups[g.id] = g; });
      var fz = {}; (S.fuzetek || []).forEach(function (f) { fz[f.id] = f; });
      cats.forEach(function (cid) {
        var c = CATS.filter(function (x) { return x.id === cid; })[0]; if (!c) return;
        (c[tier] || []).forEach(function (gid) {
          var g = groups[gid]; if (!g) return;
          g.topics.forEach(function (t) { t.questions.forEach(function (q) { if (clean(q)) out.push({ k: String(q.id), q: q.q, options: q.options, answer: q.answer, explain: q.explain, cat: cid }); }); });
        });
        if (tier === 'i') (c.fz || []).forEach(function (id) { var f = fz[id]; if (f) (f.quiz || []).forEach(function (q, i) { if (clean(q)) out.push({ k: 'fz/' + id + '/' + i, q: q.q, options: q.options, answer: q.answer, explain: q.explain, cat: cid }); }); });
      });
    }
    cache[key] = out;
    return out;
  }
  function catsWith(tier) { return CATS.filter(function (c) { return poolFor(tier, [c.id]).length; }).map(function (c) { return c.id; }); }
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]*)`/g, '$1').replace(/\[\[[^|\]]+\|(.+?)\]\]/g, '$1'); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }

  /* ---------- felolvasás ---------- */
  function speak(text) {
    try {
      if (!window.speechSynthesis) return false;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = S.speechLang || 'hu-HU'; u.rate = 0.95;
      var v = speechSynthesis.getVoices().filter(function (x) { return (S.lang === 'en' ? /^en/i : /^hu/i).test(x.lang); })[0]; if (v) u.voice = v;
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* */ } }

  /* ---------- beállítás ---------- */
  function defaults() {
    return { players: [{ n: S.t('Anya'), t: 'f' }, { n: 'Peti', t: 'i' }, { n: 'Lili', t: 'k' }], cats: CATS.map(function (c) { return c.id; }), rounds: 5, time: 0, jok: true, read: true };
  }
  function setup(main) {
    var st = S.store.get('kvizest.beall', null) || defaults();
    var saved = S.store.get('kvizest.jatek', null);
    function paint() {
      main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Családi kvízest</span></nav>') +
        S.t('<section class="learn-hero kq-hero"><h1>🎉 Családi kvízest</h1><p class="lead">Egy képernyő, 2–8 játékos vagy csapat. Mindenki a saját korának megfelelő kérdést kap – így a nagymama, az anya és a hatéves is egyenlő eséllyel indul! Tedd ki a tévére, és jöhet a verseny.</p></section>') +
        (saved && !saved.over ? S.t('<div class="note tip kq-resume"><b>▶ Van egy félbehagyott játék</b> (') + saved.pl.length + S.t(' játékos, ') + (saved.r + 1) + S.t('. kör).<div class="row" style="margin-top:8px"><button type="button" class="btn primary" id="kq-cont">Folytatás</button><button type="button" class="btn" id="kq-drop">Új játék</button></div></div>') : '') +
        S.t('<div class="kq-setup"><section class="card pad"><h2>👪 Játékosok (') + st.players.length + ')</h2><div class="kq-plist">' + st.players.map(function (p, i) {
          return '<div class="kq-prow" style="--kc:' + COL[i] + '"><span class="kq-ava">' + AVA[i] + '</span><input class="kq-pn" data-i="' + i + '" maxlength="18" value="' + esc(p.n) + '" aria-label="' + (i + 1) + S.t('. játékos neve">') +
            S.t('<div class="kq-tiers" role="group" aria-label="Korosztály">') + Object.keys(TIERS).map(function (t) { return '<button type="button" class="kq-tier' + (p.t === t ? ' on' : '') + '" data-i="' + i + '" data-t="' + t + '" aria-pressed="' + (p.t === t) + '" title="' + TIERS[t].name + '">' + TIERS[t].ico + '<span> ' + TIERS[t].short + '</span></button>'; }).join('') + '</div>' +
            (st.players.length > 2 ? '<button type="button" class="kq-del" data-i="' + i + S.t('" aria-label="Játékos törlése">✕</button>') : '') + '</div>';
        }).join('') + '</div>' +
        (st.players.length < 8 ? S.t('<button type="button" class="btn" id="kq-add">➕ Játékos vagy csapat hozzáadása</button>') : S.t('<p class="muted">Legfeljebb 8 játékos lehet.</p>')) +
        S.t('<p class="muted kq-small">🧒 Kicsi: 6–10 éveseknek, egyszerű kérdések, felolvasással · 🎒 Iskolás: általános iskolai tananyag · 🧑 Felnőtt: középiskolai és felnőtt tudás.</p></section>') +
        S.t('<section class="card pad"><h2>🗂️ Témák</h2><div class="kq-cats">') + CATS.map(function (c) {
          return '<button type="button" class="kq-cat' + (st.cats.indexOf(c.id) >= 0 ? ' on' : '') + '" data-c="' + c.id + '" aria-pressed="' + (st.cats.indexOf(c.id) >= 0) + '">' + c.ico + ' ' + esc(c.name) + '</button>'; }).join('') + '</div>' +
        S.t('<p class="row"><button type="button" class="btn sm" id="kq-all">Mind</button><button type="button" class="btn sm" id="kq-none">Egyik sem</button></p>') +
        S.t('<h2>⚙️ Beállítások</h2><div class="kq-opts">') +
        S.t('<label class="kq-f"><span>Körök száma</span><select id="kq-r">') + [3, 5, 8, 10].map(function (n) { return '<option value="' + n + '"' + (n === st.rounds ? ' selected' : '') + '>' + n + S.t(' kör (mindenki ') + n + S.t(' kérdést kap)</option>'); }).join('') + '</select></label>' +
        S.t('<label class="kq-f"><span>Időlimit</span><select id="kq-t">') + [[0, S.t('Nincs időlimit')], [20, S.t('20 másodperc')], [30, S.t('30 másodperc')], [45, S.t('45 másodperc')]].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === st.time ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
        '<label class="kq-chk"><input type="checkbox" id="kq-j"' + (st.jok ? ' checked' : '') + S.t('> 🃏 Jokerek (fejenként 1 felezés és 1 „kérdezd meg a családot”)</label>') +
        '<label class="kq-chk"><input type="checkbox" id="kq-read"' + (st.read ? ' checked' : '') + S.t('> 🔊 A kicsiknek felolvassa a kérdést</label></div>') +
        S.t('<p class="muted kq-small">A kicsik időlimitje dupla. Pontok: helyes válasz 500 pont, plusz ') + S.t('gyorsasági vagy sorozatbónusz (legfeljebb +500).</p>') +
        S.t('<p><button type="button" class="btn primary kq-go" id="kq-start">🎉 Indulhat a kvízest!</button></p><p id="kq-err" class="kq-err" role="alert"></p></section></div>');
      bind();
    }
    function readInputs() { main.querySelectorAll('.kq-pn').forEach(function (inp) { st.players[+inp.dataset.i].n = inp.value; }); }
    function bind() {
      main.querySelectorAll('.kq-tier').forEach(function (b) { b.addEventListener('click', function () { readInputs(); st.players[+b.dataset.i].t = b.dataset.t; save(); paint(); }); });
      main.querySelectorAll('.kq-del').forEach(function (b) { b.addEventListener('click', function () { readInputs(); st.players.splice(+b.dataset.i, 1); save(); paint(); }); });
      main.querySelectorAll('.kq-pn').forEach(function (inp) { inp.addEventListener('change', function () { readInputs(); save(); }); });
      var add = main.querySelector('#kq-add'); if (add) add.addEventListener('click', function () { readInputs(); st.players.push({ n: (st.players.length + 1) + S.t('. játékos'), t: 'i' }); save(); paint(); var l = main.querySelectorAll('.kq-pn'); l[l.length - 1].select(); });
      main.querySelectorAll('.kq-cat').forEach(function (b) { b.addEventListener('click', function () { readInputs(); var i = st.cats.indexOf(b.dataset.c); if (i >= 0) st.cats.splice(i, 1); else st.cats.push(b.dataset.c); save(); paint(); }); });
      main.querySelector('#kq-all').addEventListener('click', function () { readInputs(); st.cats = CATS.map(function (c) { return c.id; }); save(); paint(); });
      main.querySelector('#kq-none').addEventListener('click', function () { readInputs(); st.cats = []; save(); paint(); });
      ['#kq-r', '#kq-t', '#kq-j', '#kq-read'].forEach(function (s) { main.querySelector(s).addEventListener('change', function () { readInputs(); opts(); save(); }); });
      var c = main.querySelector('#kq-cont'); if (c) c.addEventListener('click', function () { play(main, saved); });
      var d = main.querySelector('#kq-drop'); if (d) d.addEventListener('click', function () { S.store.set('kvizest.jatek', null); saved = null; paint(); });
      main.querySelector('#kq-start').addEventListener('click', function () {
        readInputs(); opts(); save();
        var err = main.querySelector('#kq-err');
        if (!st.cats.length) { err.textContent = S.t('Válassz legalább egy témát!'); return; }
        var pl = st.players.map(function (p, i) { return { n: (p.n || '').trim() || (i + 1) + S.t('. játékos'), t: p.t, i: i, s: 0, c: 0, a: 0, st: 0, j: st.jok ? { half: 1, fam: 1 } : {} }; });
        play(main, { pl: pl, cats: st.cats.slice(), rounds: st.rounds, time: st.time, read: st.read, r: 0, p: 0, used: {}, phase: 'ready', at: Date.now() });
      });
    }
    function opts() { st.rounds = +main.querySelector('#kq-r').value; st.time = +main.querySelector('#kq-t').value; st.jok = main.querySelector('#kq-j').checked; st.read = main.querySelector('#kq-read').checked; }
    function save() { S.store.set('kvizest.beall', st); }
    paint();
    return true;
  }

  /* ---------- játék ---------- */
  function play(main, G) {
    var timer = null, cur = null;
    function persist() { S.store.set('kvizest.jatek', G); }
    function stop() { clearInterval(timer); timer = null; hush(); }
    function pickQ(p) {
      var pool = poolFor(p.t, G.cats).filter(function (x) { return !G.used[x.k]; });
      if (!pool.length) pool = poolFor(p.t, catsWith(p.t)).filter(function (x) { return !G.used[x.k]; }); /* a kiválasztott témákban elfogyott: bármelyik témából */
      if (!pool.length) { G.used = {}; pool = poolFor(p.t, G.cats.length ? G.cats : catsWith(p.t)); }
      if (!pool.length) pool = poolFor(p.t, catsWith(p.t));
      var x = pool[Math.floor(Math.random() * pool.length)];
      G.used[x.k] = 1;
      var o = S.shuffle(x.options.map(function (t, k) { return { t: String(t), ok: k === x.answer }; }));
      return { k: x.k, q: x.q, o: o, ex: x.explain || '', cat: x.cat, hid: [], fam: false, half: false };
    }
    function board() {
      var order = G.pl.slice().sort(function (a, b) { return b.s - a.s; }), lead = order[0].s;
      return '<div class="kq-board">' + G.pl.map(function (p) {
        return '<div class="kq-bp' + (p === G.pl[G.p] && !G.over ? ' turn' : '') + '" style="--kc:' + COL[p.i] + '"><span class="kq-bava">' + AVA[p.i] + '</span><span class="kq-bn">' + esc(p.n) + '</span><b class="kq-bs">' + fmt(p.s) + (p.s && p.s === lead ? ' 👑' : '') + '</b></div>';
      }).join('') + '</div>';
    }
    function shell(inner) {
      var fs = document.fullscreenElement || document.webkitFullscreenElement;
      main.innerHTML = '<div class="kq-stage" id="kq-stage"><div class="kq-top"><span class="kq-round">' + (G.over ? S.t('🏁 Vége') : (G.r + 1) + S.t('. kör / ') + G.rounds) + '</span>' +
        '<span class="kq-tbtns"><button type="button" class="btn sm" id="kq-fs">' + (fs ? S.t('🗗 Kilépés a teljes képernyőből') : S.t('⛶ Teljes képernyő')) + S.t('</button><button type="button" class="btn sm" id="kq-quit">✕ Kilépés</button></span></div>') +
        board() + '<div class="kq-body">' + inner + '</div></div>';
      try { window.scrollTo(0, 0); } catch (e) { /* */ }
      main.querySelector('#kq-fs').addEventListener('click', toggleFs);
      main.querySelector('#kq-quit').addEventListener('click', function () { if (!G.over && !confirm(S.t('Kilépsz? A játék elmentve marad, később folytathatod.'))) return; stop(); exitFs(); location.hash = '#/kvizest'; S.routes.kvizest.page(main, [], {}); });
    }
    function toggleFs() {
      var el = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) { exitFs(); return; }
      try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (e) { /* nem támogatott */ }
      document.body.classList.add('kq-tv');
    }
    function exitFs() { document.body.classList.remove('kq-tv'); try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch (e) { /* */ } }
    function ready() {
      stop(); G.phase = 'ready'; persist();
      var p = G.pl[G.p];
      shell('<div class="kq-ready" style="--kc:' + COL[p.i] + '"><div class="kq-bigava">' + AVA[p.i] + S.t('</div><p class="kq-next">Következik:</p><h2 class="kq-pname">') + esc(p.n) + '</h2><p class="kq-tierlab">' + TIERS[p.t].ico + ' ' + TIERS[p.t].name + '</p>' +
        '<button type="button" class="btn primary kq-huge" id="kq-go">' + (p.t === 'k' ? S.t('🙋 Itt vagyok, jöhet a kérdés!') : S.t('▶ Mutasd a kérdést')) + '</button></div>');
      main.querySelector('#kq-go').addEventListener('click', ask);
      main.querySelector('#kq-go').focus();
    }
    function limit(p) { return G.time ? G.time * (p.t === 'k' ? 2 : 1) : 0; }
    function ask() {
      var p = G.pl[G.p];
      cur = G.q && G.phase === 'ask' ? G.q : pickQ(p);
      G.q = cur; G.phase = 'ask'; persist();
      var L = limit(p), left = cur.left != null ? cur.left : L, t0 = Date.now();
      function paintQ() {
        var c = CATS.filter(function (x) { return x.id === cur.cat; })[0];
        shell('<div class="kq-q' + (p.t === 'k' ? ' kid' : '') + '" style="--kc:' + COL[p.i] + '"><div class="kq-qhead"><span class="kq-who">' + AVA[p.i] + ' ' + esc(p.n) + '</span>' + (c ? '<span class="kq-catlab">' + c.ico + ' ' + esc(c.name) + '</span>' : '') + '</div>' +
          (L ? '<div class="kq-timer" aria-hidden="true"><i id="kq-bar" style="width:' + (left / L * 100) + '%"></i></div><p class="kq-sec" id="kq-sec">⏱ ' + Math.ceil(left) + ' mp</p>' : '') +
          '<h2 class="kq-qt">' + S.inline(cur.q) + '</h2>' + (cur.fam ? S.t('<p class="kq-famnote">👪 A család most súghat! Beszéljétek meg – de a választ ') + esc(p.n) + S.t(' adja meg.</p>') : '') +
          '<div class="kq-opts n' + cur.o.length + '">' + cur.o.map(function (o, k) {
            return '<button type="button" class="kq-opt" data-k="' + k + '"' + (cur.hid.indexOf(k) >= 0 ? ' disabled aria-hidden="true" style="visibility:hidden"' : '') + '><span class="kq-let">' + 'ABCD'[k] + '</span><span>' + S.inline(o.t) + '</span></button>';
          }).join('') + '</div>' +
          S.t('<div class="kq-jokers"><button type="button" class="btn" id="kq-say">🔊 Felolvasás</button>') +
          (p.j.half ? S.t('<button type="button" class="btn" id="kq-half">✂️ Felezés</button>') : '') +
          (p.j.fam ? S.t('<button type="button" class="btn" id="kq-fam">👪 Kérdezd meg a családot</button>') : '') + '</div></div>');
        main.querySelectorAll('.kq-opt').forEach(function (b) { b.addEventListener('click', function () { answer(+b.dataset.k); }); });
        main.querySelector('#kq-say').addEventListener('click', read);
        var h = main.querySelector('#kq-half'); if (h) h.addEventListener('click', function () {
          p.j.half = 0; cur.half = true;
          var wrong = []; cur.o.forEach(function (o, k) { if (!o.ok) wrong.push(k); });
          cur.hid = S.shuffle(wrong).slice(0, cur.o.length === 4 ? 2 : 1); persist(); paintQ();
        });
        var f = main.querySelector('#kq-fam'); if (f) f.addEventListener('click', function () { p.j.fam = 0; cur.fam = true; if (L) { left = Math.max(left, Math.min(L, left + 15)); t0 = Date.now(); tick.base = left; } persist(); paintQ(); });
      }
      function read() { speak(plain(cur.q) + ' ' + cur.o.filter(function (o, k) { return cur.hid.indexOf(k) < 0; }).map(function (o, k) { return plain(o.t); }).join('? ') + '?'); }
      function tick() {
        left = Math.max(0, tick.base - (Date.now() - t0) / 1000); cur.left = left;
        var b = main.querySelector('#kq-bar'), s = main.querySelector('#kq-sec');
        if (b) { b.style.width = (left / L * 100) + '%'; b.className = left < L * 0.25 ? 'low' : ''; }
        if (s) s.textContent = '⏱ ' + Math.ceil(left) + ' mp';
        if (left <= 0) answer(-1);
      }
      tick.base = left;
      paintQ();
      if (L) timer = setInterval(tick, 200);
      if (p.t === 'k' && G.read) setTimeout(read, 250);
    }
    function answer(k) {
      if (G.phase !== 'ask') return;
      var p = G.pl[G.p], L = limit(p), ok = k >= 0 && cur.o[k].ok, pts = 0, bonus = 0;
      stop();
      p.a++;
      if (ok) {
        p.c++; p.st++;
        bonus = L ? Math.round((cur.left != null ? cur.left : L) / L * 5) * 100 : Math.min(500, (p.st - 1) * 100);
        var joker = cur.half || cur.fam;
        pts = joker ? 300 + Math.round(bonus / 200) * 100 : 500 + bonus;
        p.s += pts;
      } else p.st = 0;
      G.phase = 'shown'; G.last = { k: k, ok: ok, pts: pts }; persist();
      shown();
    }
    function shown() {
      var p = G.pl[G.p], L = G.last, right = cur.o.filter(function (o) { return o.ok; })[0];
      var kid = p.t === 'k';
      shell('<div class="kq-res ' + (L.ok ? 'ok' : 'bad') + '" style="--kc:' + COL[p.i] + '">' +
        '<div class="kq-resbig">' + (L.ok ? (kid ? '🌟' : '✅') : L.k < 0 ? '⏰' : (kid ? '🤗' : '❌')) + '</div>' +
        '<h2>' + (L.ok ? (kid ? S.t('Ügyes vagy, ') + esc(p.n) + '!' : S.t('Helyes, ') + esc(p.n) + '!') : L.k < 0 ? S.t('Lejárt az idő!') : (kid ? S.t('Majdnem! Legközelebb sikerül!') : S.t('Sajnos nem talált.'))) + '</h2>' +
        (L.ok ? '<p class="kq-pts">+' + fmt(L.pts) + S.t(' pont</p>') : '') +
        S.t('<p class="kq-right">A helyes válasz: <b>') + S.inline(right.t) + '</b></p>' + (cur.ex ? '<p class="kq-ex">' + S.inline(plain(cur.ex)) + '</p>' : '') +
        '<button type="button" class="btn primary kq-huge" id="kq-next">' + (isLast() ? S.t('🏁 Eredményhirdetés') : S.t('Tovább ▶')) + '</button></div>');
      main.querySelector('#kq-next').addEventListener('click', next);
      main.querySelector('#kq-next').focus();
      if (kid && G.read) speak(L.ok ? S.t('Ügyes vagy!') : S.t('A helyes válasz: ') + plain(right.t));
    }
    function isLast() { return G.r === G.rounds - 1 && G.p === G.pl.length - 1; }
    function next() {
      hush(); G.q = null;
      if (isLast()) { G.over = true; persist(); return finish(); }
      G.p++; if (G.p >= G.pl.length) { G.p = 0; G.r++; }
      ready();
    }
    function finish() {
      stop(); G.phase = 'over';
      var order = G.pl.slice().sort(function (a, b) { return b.s - a.s || b.c - a.c; });
      var places = []; order.forEach(function (p, i) { places[i] = i && p.s === order[i - 1].s ? places[i - 1] : i + 1; });
      var pod = [1, 0, 2].filter(function (i) { return order[i]; }).map(function (i) {
        var p = order[i], pl = places[i];
        return '<div class="kq-pod p' + pl + '" style="--kc:' + COL[p.i] + '"><div class="kq-podava">' + AVA[p.i] + '</div><b>' + esc(p.n) + '</b><span>' + fmt(p.s) + S.t(' pont</span><div class="kq-step">') + ['🥇', '🥈', '🥉'][pl - 1] + '<br>' + pl + '.</div></div>';
      }).join('');
      shell(S.t('<div class="kq-end"><h2>🎉 Eredményhirdetés</h2><div class="kq-podium">') + pod + '</div>' +
        S.t('<table class="kq-table"><thead><tr><th>#</th><th>Játékos</th><th>Korosztály</th><th>Helyes</th><th>Pont</th></tr></thead><tbody>') + order.map(function (p, i) {
          return '<tr><td>' + places[i] + '.</td><td>' + AVA[p.i] + ' ' + esc(p.n) + '</td><td>' + TIERS[p.t].ico + ' ' + TIERS[p.t].short + '</td><td>' + p.c + ' / ' + p.a + '</td><td><b>' + fmt(p.s) + '</b></td></tr>'; }).join('') + '</tbody></table>' +
        S.t('<p class="row kq-endbtns"><button type="button" class="btn primary" id="kq-cert">🖨️ Oklevelek nyomtatása</button><button type="button" class="btn" id="kq-again">🔁 Visszavágó (ugyanezekkel)</button><button type="button" class="btn" id="kq-new">⚙️ Új beállítás</button></p></div>'));
      main.querySelector('#kq-cert').addEventListener('click', function () { certs(order, places); });
      main.querySelector('#kq-again').addEventListener('click', function () {
        var jk = (S.store.get('kvizest.beall', {}) || {}).jok;
        G.pl.forEach(function (p) { p.s = 0; p.c = 0; p.a = 0; p.st = 0; p.j = jk === false ? {} : { half: 1, fam: 1 }; });
        G.r = 0; G.p = 0; G.over = false; G.ce = false; G.q = null; ready();
      });
      main.querySelector('#kq-new').addEventListener('click', function () { S.store.set('kvizest.jatek', null); exitFs(); S.routes.kvizest.page(main, [], {}); });
      if (!G.ce) {
        G.ce = true; persist();
        var c = 0, a = 0; G.pl.forEach(function (p) { c += p.c; a += p.a; });
        if (S.classEvent && a > 0) S.classEvent({ type: 'kvizest', gid: 'kvizest', tid: 'csaladi-kvizest', sn: S.t('🎉 Családi kvízest'), tn: S.t('Családi kvízest (') + G.pl.length + S.t(' játékos)'), score: order[0].s, correct: c, total: a,
          label: S.t('🎉 Családi kvízest – győztes: ') + order[0].n + ' (' + fmt(order[0].s) + S.t(' pont)'), href: '#/kvizest' });
      }
    }
    function certs(order, places) {
      var d = new Date(), m = [S.t('január'), S.t('február'), S.t('március'), S.t('április'), S.t('május'), S.t('június'), S.t('július'), 'augusztus', 'szeptember', S.t('október'), 'november', 'december'];
      var ds = d.getFullYear() + '. ' + m[d.getMonth()] + ' ' + d.getDate() + '.';
      var body = order.map(function (p, i) {
        var pl = places[i];
        return '<div class="cert"><div class="in"><div class="ico">' + (pl <= 3 ? ['🥇', '🥈', '🥉'][pl - 1] : '🎉') + S.t('</div><h1>OKLEVÉL</h1><p class="sub">A családi kvízesten</p><p class="nm">') + esc(p.n) + '</p>' +
          '<p class="sub">' + (pl === 1 ? S.t('az <b>1. helyezést</b> érte el – gratulálunk a győzelemhez!') : 'a(z) <b>' + pl + S.t('. helyezést</b> érte el.')) + '</p>' +
          '<p class="pts">' + fmt(p.s) + S.t(' pont · ') + p.c + S.t(' helyes válasz ') + p.a + S.t(' kérdésből</p><div class="sig"><span>') + ds + S.t('<br><small>dátum</small></span><span>&nbsp;<br><small>játékvezető</small></span></div></div></div>');
      }).join('');
      var html = S.t('<!doctype html><html lang="hu"><head><meta charset="utf-8"><title>Oklevelek – Családi kvízest</title><style>') +
        'body{font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111;margin:0;padding:20px}@page{size:A4 landscape;margin:12mm}@media print{.noprint{display:none}body{padding:0}}' +
        '.cert{border:6px double #d97706;padding:10px;max-width:980px;margin:0 auto 20px;break-after:page}.cert:last-child{break-after:auto}.in{border:2px solid #d97706;padding:30px 40px;text-align:center}' +
        '.ico{font-size:60px}h1{font:700 46px Georgia,serif;letter-spacing:8px;margin:6px 0;color:#b45309}.sub{margin:6px 0;color:#333;font-size:18px}.pts{font-size:16px;color:#444}' +
        '.nm{font:italic 700 36px Georgia,serif;margin:10px 0;border-bottom:1px solid #999;display:inline-block;min-width:60%;padding:0 20px 4px}.sig{display:flex;justify-content:space-around;margin-top:34px}.sig span{border-top:1px solid #555;min-width:200px;padding-top:4px}' +
        S.t('</style></head><body><p class="noprint"><button data-print="1">🖨 Nyomtatás</button></p>') + body + '</body></html>';
      var w = window.open('', '_blank');
      if (!w) { alert(S.t('A böngésző letiltotta az új ablakot. Engedélyezd a felugró ablakokat ehhez az oldalhoz.')); return; }
      w.document.open(); w.document.write(html); w.document.close(); if (S.printBind) S.printBind(w);
    }
    /* indulás / folytatás */
    if (G.over) return finish();
    if (G.phase === 'ask' && G.q) { cur = G.q; return ask(); }
    if (G.phase === 'shown' && G.q && G.last) { cur = G.q; return shown(); }
    ready();
  }

  function onHash() { if (!/^#\/kvizest/.test(location.hash)) { hush(); document.body.classList.remove('kq-tv'); } }
  if (window.addEventListener) window.addEventListener('hashchange', onHash);
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) document.body.classList.remove('kq-tv'); var b = document.getElementById('kq-fs'); if (b) b.textContent = document.fullscreenElement ? S.t('🗗 Kilépés a teljes képernyőből') : S.t('⛶ Teljes képernyő'); });

  S.addRoute('kvizest', { title: S.t('Családi kvízest'), nav: '', page: function (main) { return setup(main); } });
  S.kvizest = { pool: poolFor, clean: clean, cats: CATS, kids: KIDS };
})();
