/* Tudásműhely – 🔍 Kritikus gondolkodás: interaktív elemek és saját oldal (#/kritikus).
 * Leckében:  widget: { type: 'kg-alhir' }    – Álhír-felismerő: 16 kitalált cikk/poszt/kép, gyanús jelek megjelölése kattintással
 *            widget: { type: 'kg-erveles' }  – Érvelési hiba felismerő kvíz (23 példa, körönként 10)
 *            widget: { type: 'kg-grafikon' } – Félrevezető grafikon javító (levágott tengely, egyenetlen időtengely, terület-trükk)
 *            widget: { type: 'kg-reklam' }   – Reklámtrükk-vadász (9 kitalált hirdetés, a trükkök megjelölése)
 * Minden példa KITALÁLT; valódi személyekről, cégekről nem szól. Pontozás: kerek, „nagy” pontszámok.
 * Legjobb eredmények: S.store('kritikus.best'). */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* Saját „Tudtad?” kategória (a tudtad.js lista bővítése, ha még nincs benne). */
  if (S.FACT_CATS && !S.FACT_CATS.some(function (c) { return c[0] === 'gondolkodas'; })) S.FACT_CATS.push(['gondolkodas', '🔍 Gondolkodás és érvelés']);

  function head(t, h) { return '<div class="w-title">' + esc(t) + '</div>' + (h ? '<p class="w-help">' + S.inline(h) + '</p>' : ''); }
  function shuffle(a) { return S.shuffle ? S.shuffle(a) : a.slice(); }
  function pts(n) { return S.fmt(n, 0) + ' pont'; }
  function saveBest(k, v) {
    var b = S.store.get('kritikus.best', {}) || {};
    var isNew = !(b[k] >= v);
    if (isNew) { b[k] = v; S.store.set('kritikus.best', b); }
    return { best: b[k], isNew: isNew };
  }
  function bindKeys(root, sel) {
    root.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches(sel)) { e.preventDefault(); e.target.click(); }
    });
  }
  /* Szegmensek: szöveg = semleges; [szöveg, ...] = gyanús/trükk. A csak írásjelből álló szegmens nem kattintható. */
  function segHtml(seg, idx, extra) {
    var t = typeof seg === 'string' ? seg : seg[0];
    if (/^[\s·.,!?:;–—-]*$/.test(t)) return esc(t);
    var small = typeof seg !== 'string' && seg[3] === 'small';
    return '<span class="kg-seg' + (small ? ' kg-small' : '') + '" role="button" tabindex="0" aria-pressed="false" data-i="' + idx + '"' + (extra || '') + '>' + esc(t) + '</span>';
  }

  /* ================= 1. Álhír-felismerő ================= */
  var VERD = { megbizhato: ['✅', 'Megbízható'], felrevezeto: ['⚠️', 'Félrevezető'], hamis: ['❌', 'Hamis / kitalált'] };
  var NEWS = [
    { k: '💬 Továbbküldött üzenet', m: ['Továbbítva: sokszor', ' · ', ['Feladó: ismeretlen szám', 'Ismeretlen feladó: senki nem vállal felelősséget az állításért.']],
      t: [['FIGYELEM!!! OSZD MEG MINDENKIVEL!', 'Csupa nagybetű, felkiáltójelek, megosztásra sürgetés – tipikus láncüzenet.']],
      b: ['Holnaptól ', ['minden telefonhívást rögzítenek, és minden üzenetet elolvasnak', 'Hatalmas, ijesztő állítás konkrétumok és forrás nélkül.'], '. ', ['Egy rendőr ismerősöm mondta', 'Ellenőrizhetetlen „ismerős” – hosszú pletykalánc.'], ', hogy ', 'ha beütöd a telefonodba ezt a kódot,', ' védve leszel. ', ['A hírekben nem mondják be, mert eltitkolják!', '„Eltitkolják” – ha igaz lenne, minden hírforrás beszámolna róla.'], ' ', ['Küldd el legalább 10 embernek!', 'Láncüzenet: a cél a terjedés, nem a tájékoztatás.']],
      v: 'hamis', ex: 'Klasszikus láncüzenet: ijesztő, ellenőrizhetetlen állítás, névtelen „ismerős”, „eltitkolják” és sürgetés. Egy titkos kód sem véd meg semmitől – az ilyen kódok némelyike ráadásul a telefon beállításait változtatja meg.' },
    { k: '📰 Cikk', m: ['Fenyvesligeti Hírek (helyi portál)', ' · ', 'Szerző: Kertész Anna', ' · ', '2026. október 14.'],
      t: ['Felújítják a főtéri szökőkutat'],
      b: ['A polgármesteri hivatal tájékoztatása szerint ', 'a munkálatok november elején kezdődnek,', ' és várhatóan márciusig tartanak. ', 'A felújítás költsége', ' – a hivatal honlapján közzétett szerződés szerint – ', '48 millió forint.', ' Addig ', 'a teret ideiglenes kerítés veszi körül.'],
      v: 'megbizhato', ex: 'Van szerző, dátum, megnevezett forrás (a hivatal), és az állítás ellenőrizhető (a szerződés nyilvános). Nincs érzelmi túlzás. Ez így megbízhatónak tűnik.' },
    { k: '🖼️ Kép egy posztban', m: ['Megosztva tegnap', ' · ', '24 ezer megosztás'],
      t: [['Ez történt MA REGGEL a fővárosban', 'A kép valódi, de a fordított képkeresés szerint évekkel korábban, egy másik országban készült.'], ' – ', ['a hírek hallgatnak róla!', '„A hírek hallgatnak” – egy ilyen eseményről minden hírportál beszámolna.']],
      b: ['A képen ', 'térdig érő víz borít egy utcát,', ' ', 'autók állnak félig elmerülve.', ' ', ['A boltok tábláin idegen nyelvű feliratok láthatók', 'A kép részletei (idegen nyelvű feliratok) nem illenek a leírt helyhez.'], ', ', 'az emberek esernyővel állnak a járdán.'],
      v: 'felrevezeto', ex: 'A fotó nem hamisítvány, de régi, és máshol készült: rossz szövegkörnyezetben osztották meg. Ez az egyik leggyakoribb félrevezetés. Fordított képkereséssel percek alatt kideríthető.' },
    { k: '📰 „Cikk”', m: [['egeszseg-titkai-24.info', 'Ismeretlen, reklámokkal teli oldal, impresszum nélkül.'], ' · ', ['szerző nincs feltüntetve', 'Nincs szerző: senki nem vállal felelősséget.']],
      t: [['Az orvosok utálják ezt a trükköt!', 'Kattintásvadász cím („az orvosok utálják”).'], ' ', 'Fogyás egy konyhai fűszerrel'],
      b: ['Egy anyuka ', ['egy egyszerű fűszerrel 7 nap alatt 10 kilót fogyott', 'Túl szép, hogy igaz legyen: ilyen gyors fogyás nem reális és nem egészséges.'], '. ', ['A kutatók szerint', 'Névtelen „kutatók”, hivatkozás nélkül.'], ' a fűszer „felpörgeti az anyagcserét”. ', ['A készlet erejéig most 70% kedvezménnyel rendelhető!', 'A „cikk” végén vásárlás és sürgetés: valójában reklám.']],
      v: 'hamis', ex: 'Hírnek álcázott reklám: kattintásvadász cím, csodaszer, névtelen kutatók, a végén vásárlás. Fogyni tartósan életmóddal lehet, nem csodafűszerrel.' },
    { k: '📱 Közösségi poszt', m: ['Fenyvesligeti Önkéntes Tűzoltó Egyesület', ' · ', 'hitelesített oldal', ' · ', 'ma 9:12'],
      t: ['Útlezárás a Hárskúti úton'],
      b: ['Egy kidőlt fa miatt ', 'a Fenyvesliget és Hárskút közötti szakaszt', ' ', 'várhatóan délután 2 óráig lezárjuk.', ' Kerülőút: ', 'a Malom utcán át.', ' Köszönjük a türelmet!'],
      v: 'megbizhato', ex: 'Ismert, hitelesített helyi forrás, konkrét, ellenőrizhető és szerény állítás, pontos időpont, nincs érzelmi túlzás.' },
    { k: '📰 Cikk', m: ['Országos hírportál', ' · ', 'Szerző: Varga Márton', ' · ', '2026. március 3.'],
      t: [['DUPLÁJÁRA nő a ritka betegség kockázata az üdítőt ivóknál!', 'A „duplájára” relatív kockázat – ijesztően hangzik, az abszolút szám viszont nagyon kicsi.']],
      b: ['Egy tanulmány szerint ', 'a sok cukros üdítőt fogyasztók között', ' ', ['100 000 emberből 2 helyett 4 betegedett meg', 'Abszolút értelemben 100 000 emberből 2-vel több eset.'], '. ', 'A cikk utolsó bekezdése szerint ', ['a kutatók csak együttjárást találtak, ok-okozati kapcsolatot nem', 'Csak korreláció – a cím mégis okozati kapcsolatot sugall.'], '.'],
      v: 'felrevezeto', ex: 'A számok igazak lehetnek, de a cím eltúlozza őket: a relatív kockázatot emeli ki, az abszolút kockázatot és azt, hogy csak együttjárásról van szó, a cikk végére rejti.' },
    { k: '📰 „Hír”', m: [['hirado-24.hu.co', 'Utánzó webcím: egy ismert hírportálra hasonlít, de furcsa végződése van.'], ' · ', '1 órája'],
      t: ['Mától ', ['ingyen jár mindenkinek egy új okostelefon', 'Túl szép, hogy igaz legyen.'], ' – így igényelheted!'],
      b: ['A program keretében ', ['minden 14 év feletti lakos', 'Ilyen óriási programról minden komoly hírforrás beszámolna.'], ' igényelhet készüléket. ', ['Add meg a bankkártyád adatait a 990 Ft-os szállítási díjhoz', 'Adathalászat: „ingyenes” ajándékért bankkártyaadatot kérnek.'], '. ', ['Csak ma éjfélig!', 'Hamis sürgetés.']],
      v: 'hamis', ex: 'Adathalász csapda utánzó webcímmel. A „szállítási díj” csak ürügy a kártyaadatok megszerzésére. Soha ne add meg a kártyaadataidat ilyen oldalon!' },
    { k: '📰 Cikk', m: ['Tudományos ismeretterjesztő portál', ' · ', 'Szerző: biológus szakújságíró', ' · ', '2026. május 20.'],
      t: ['Új rovarfajt írtak le egy dél-amerikai esőerdőben'],
      b: ['A felfedezést ', 'egy lektorált nemzetközi folyóiratban közölték;', ' a cikk alján ', 'a tanulmány címe és linkje is szerepel.', ' A kutatók szerint ', 'további vizsgálatok kellenek', ' ahhoz, hogy pontosan megismerjék a faj életmódját.'],
      v: 'megbizhato', ex: 'Elsődleges forrásra hivatkozik (lektorált tanulmány, linkkel), óvatosan fogalmaz („további vizsgálatok kellenek”), van szerző és dátum.' },
    { k: '🎬 Videórészlet', m: ['Rövid videó', ' · ', ['15 másodperc', 'Nagyon rövid, vágott részlet – a szövegkörnyezet hiányzik.'], ' · ', '300 ezer megtekintés'],
      t: [['Az igazgató bevallotta: „A diákok véleménye nem számít!”', 'Kiragadott idézet: a teljes felvételen a mondat folytatódik, és mást jelent.']],
      b: ['A videón ', 'egy iskola igazgatója beszél egy szülői fórumon.', ' ', ['A felvétel a mondat közepén ér véget.', 'A vágás pont a mondat közepén van – gyanús.'], ' ', 'Alatta több ezer dühös komment.'],
      v: 'felrevezeto', ex: 'A teljes felvételen a mondat így hangzik: „A diákok véleménye nem számít kevesebbet, mint a szülőké.” A kiragadott részlet az ellenkezőjét sugallja. Mindig keresd meg a teljes felvételt!' },
    { k: '📱 Közösségi poszt', m: [['@IgazsagHarcos77', 'Névtelen fiók, semmilyen szakértelem nem derül ki.'], ' · ', '3 napja'],
      t: ['Az új adótornyok miatt pusztulnak a méhek!'],
      b: [['Ezt a tudósok is tudják, csak nem merik kimondani', 'Bizonyíték helyett az „eltitkolás” állítása – ez cáfolhatatlan.'], '. ', ['A szomszédom kaptárában azóta pusztulnak a méhek, mióta felállították a tornyot', 'Post hoc és egyetlen eset: az időbeli egybeesés nem bizonyít okozást.'], '. ', ['Ébredjetek fel, emberek!', 'Érzelmi, „mi és ők” nyelvezet.']],
      v: 'hamis', ex: 'Egyetlen esetből és időbeli egybeesésből von le általános következtetést, a bizonyíték hiányát „eltitkolásnak” állítja be. A kutatások szerint a méhpusztulás fő okai a paraziták (pl. atkák), betegségek, egyes növényvédő szerek és az élőhelyek csökkenése.' },
    { k: '📰 Tényellenőrző cikk', m: ['Tényellenőrző oldal', ' · ', 'Szerző: a tényellenőrző csapat', ' · ', '2026. szeptember 2.'],
      t: ['Nem igaz, hogy a citromos víz egy nap alatt meggyógyítja a megfázást'],
      b: ['Egy sokszor megosztott poszt ezt állította. ', 'Megkérdeztünk két háziorvost,', ' és ', 'átnéztük a témában megjelent áttekintő tanulmányokat:', ' ilyen hatást nem igazoltak. ', 'A cikk végén', ' ', 'az összes felhasznált forrás linkje megtalálható.'],
      v: 'megbizhato', ex: 'Szakértőket kérdezett, tanulmányokra hivatkozik, és közzéteszi a forrásait, így bárki ellenőrizheti. Így dolgozik egy jó tényellenőrző.' },
    { k: '📊 Grafikon egy posztban', m: ['Egy energiaital-márka saját oldala'],
      t: [['Italunkat HÁROMSZOR jobban szeretik!', 'A levágott tengely miatt látszik háromszorosnak egy kis különbség.']],
      b: ['Oszlopdiagram: ', 'a „másik ital” 61%, a „mi italunk” 64%.', ' ', ['A függőleges tengely 60%-nál kezdődik.', 'Levágott tengely: a 3 százalékpontos különbség óriásinak tűnik.'], ' ', ['A felmérést a cég saját vásárlói között végezték.', 'Szelekciós torzítás: a saját vásárlóik nyilván jobban kedvelik a termékét.']],
      v: 'felrevezeto', ex: 'A két szám talán igaz, de a grafikon (levágott tengely) és a minta (saját vásárlók) is torzít. Nullától induló tengelyen a két oszlop szinte egyforma.' },
    { k: '📰 Cikk', m: [['Szatirikus oldal: „A Hét Hablatyai”', 'A forrás szatirikus oldal: a cikk vicc, nem hír.'], ' · ', 'tegnap'],
      t: ['Mostantól a macskák is szavazhatnak a társasházi gyűlésen'],
      b: ['A közös képviselő szerint ', 'a döntés „régóta esedékes volt”.', ' ', 'A szavazás dorombolással történik.', ' ', ['A lap alján apró betűvel: „Minden írásunk kitalált, humoros szöveg.”', 'A szatirikus oldal maga jelzi, hogy kitalált.']],
      v: 'hamis', ex: 'Szatíra: szándékosan kitalált, humoros írás. Nem hazugság, de ha valaki komolyan véve továbbküldi, félretájékoztatás lesz belőle. A tartalma nem igaz.' },
    { k: '📰 Cikk', m: ['Országos hírportál', ' · ', 'Szerző: Nagy Bence', ' · ', '2026. július 8.'],
      t: ['A statisztikai hivatal szerint nőtt a vasúti utasok száma'],
      b: ['A hivatal ', 'honlapján közzétett friss adatai szerint', ' ', 'az első félévben 4%-kal többen utaztak vonattal,', ' mint egy évvel korábban. ', 'A cikk linkeli az eredeti táblázatot,', ' és megjegyzi, hogy ', 'a növekedés egy része az új menetrendnek köszönhető lehet.'],
      v: 'megbizhato', ex: 'Hivatalos statisztikára hivatkozik, linkeli az eredetit, és óvatosan fogalmaz az okokról. (A példa kitalált, de így néz ki egy megbízható cikk.)' },
    { k: '📱 Közösségi poszt', m: ['Megosztva ma', ' · ', ['a megosztott cikk dátuma: 2019. február', 'A cikk évekkel ezelőtti – a helyzet azóta megváltozhatott.']],
      t: ['Bezár a város egyetlen uszodája!'],
      b: ['A megosztott cikk szerint ', 'az uszoda „anyagi okok miatt” bezár.', ' ', ['A posztoló hozzáírta: „Felháborító, mindenki tiltakozzon!”', 'Érzelmi felhívás; a régi hírt mai eseményként tálalja.']],
      v: 'felrevezeto', ex: 'A régi cikk annak idején igaz volt, de az uszodát azóta felújították és újra megnyitották. A régi hír mai hírként való megosztása félrevezető. Mindig nézd meg a dátumot!' },
    { k: '🎧 Hangüzenet', m: [['„Az igazgatónő hangja” – ismeretlen számról', 'Ismeretlen szám, ismert ember hangja: MI-vel hamisított hang (deepfake) is lehet.']],
      t: ['Holnap elmarad a tanítás, szóljatok mindenkinek!'],
      b: ['A hangüzenetben ', ['nagyon sürgető hangon', 'Sürgetés: hogy ne gondold végig.'], ' arra kérnek, hogy ', ['senki ne nézze meg a hivatalos e-naplót, mert az „most nem működik”', 'A hivatalos csatorna ellenőrzésétől tartanak vissza – erős gyanús jel.'], '. ', 'Az üzenet este 10 órakor érkezett.'],
      v: 'hamis', ex: 'Ma már rövid hangmintából is lehet valakinek a hangját utánozni. Ha egy üzenet a hivatalos csatorna elkerülésére biztat, az nagyon gyanús. Ellenőrizd az iskola hivatalos felületén vagy egy tanárnál!' }
  ];

  S.addWidget('kg-alhir', function (el) {
    var order = shuffle(NEWS.map(function (x, i) { return i; })), pos = 0, total = 0, MAX = 0;
    NEWS.forEach(function (n) { MAX += 500 + 100 * flagsOf(n).length; });
    function flagsOf(n) { return n.m.concat(n.t, n.b).filter(function (s) { return typeof s !== 'string'; }); }
    function paint() {
      if (pos >= order.length) return finish();
      var n = NEWS[order[pos]], all = n.m.concat(n.t, n.b), idx = 0, choice = null, checked = false;
      function segs(arr) { return arr.map(function (s) { return segHtml(s, idx++); }).join(''); }
      el.innerHTML = head('🔎 Álhír-felismerő', 'Kattints a **gyanús részekre** (újabb kattintás visszavonja), aztán döntsd el: megbízható, félrevezető vagy hamis? Minden példa **kitalált**.') +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(total) + '</span></div>' +
        '<div class="kg-post"><div class="kg-kind">' + esc(n.k) + '</div><div class="kg-meta">' + segs(n.m) + '</div>' +
        '<div class="kg-ttl">' + segs(n.t) + '</div><div class="kg-body">' + segs(n.b) + '</div></div>' +
        '<div class="kg-verd" role="group" aria-label="Döntés">' + Object.keys(VERD).map(function (k) {
          return '<button type="button" class="btn kg-vbtn" data-v="' + k + '">' + VERD[k][0] + ' ' + VERD[k][1] + '</button>'; }).join('') + '</div>' +
        '<div class="row kg-actions"><button type="button" class="btn primary" id="kg-check" disabled>Ellenőrzés</button></div><div class="kg-res" aria-live="polite"></div>';
      var post = el.querySelector('.kg-post');
      post.addEventListener('click', function (e) {
        var s = e.target.closest('.kg-seg'); if (!s || checked) return;
        s.classList.toggle('on'); s.setAttribute('aria-pressed', s.classList.contains('on') ? 'true' : 'false');
      });
      bindKeys(post, '.kg-seg');
      el.querySelectorAll('.kg-vbtn').forEach(function (b) {
        b.addEventListener('click', function () {
          if (checked) return; choice = b.dataset.v;
          el.querySelectorAll('.kg-vbtn').forEach(function (x) { x.classList.toggle('on', x === b); });
          el.querySelector('#kg-check').disabled = false;
        });
      });
      el.querySelector('#kg-check').addEventListener('click', function () {
        if (checked) { pos++; paint(); return; }
        checked = true;
        var found = 0, wrong = 0, missed = 0, reasons = [];
        post.querySelectorAll('.kg-seg').forEach(function (s) {
          var seg = all[+s.dataset.i], bad = typeof seg !== 'string', on = s.classList.contains('on');
          if (bad && on) { found++; s.classList.add('hit'); }
          else if (bad) { missed++; s.classList.add('miss'); }
          else if (on) { wrong++; s.classList.add('wrong'); }
          if (bad) reasons.push('<li class="' + (on ? 'kg-ok' : 'kg-no') + '"><b>' + (on ? '✔ ' : '○ ') + esc(seg[0]) + '</b> – ' + esc(seg[1]) + '</li>');
        });
        var vok = choice === n.v, score = Math.max(0, (vok ? 500 : 0) + found * 100 - wrong * 50);
        total += score;
        el.querySelectorAll('.kg-vbtn').forEach(function (x) { x.disabled = true; if (x.dataset.v === n.v) x.classList.add('right'); else if (x.classList.contains('on')) x.classList.add('bad'); });
        el.querySelector('.kg-res').innerHTML = '<div class="note ' + (vok ? 'kg-good' : 'warn') + '"><b class="t">' + (vok ? '✔ Jó döntés!' : '✘ Nem egészen.') + ' Helyes: ' + VERD[n.v][0] + ' ' + VERD[n.v][1] + ' · +' + pts(score) + '</b>' +
          '<p>' + S.inline(n.ex) + '</p>' +
          (reasons.length ? '<p><b>Gyanús jelek (' + found + ' / ' + reasons.length + ' megtalálva):</b></p><ul class="kg-why">' + reasons.join('') + '</ul>' : '<p>Ebben a szövegben nem volt gyanús jel.</p>') +
          (wrong ? '<p class="muted">Áthúzva: ' + wrong + ' rész, amely nem volt gyanús (−50 pont/db).</p>' : '') + '</div>';
        var btn = el.querySelector('#kg-check'); btn.textContent = pos + 1 < order.length ? 'Következő →' : 'Eredmény'; btn.focus();
      });
    }
    function finish() {
      var r = saveBest('alhir', total);
      el.innerHTML = head('🔎 Álhír-felismerő') + '<div class="kg-final"><div class="kg-big">' + pts(total) + '</div><p>a ' + pts(MAX) + ' lehetségesből' + (r.isNew ? ' – <b>új egyéni csúcs!</b>' : ' · legjobb: ' + pts(r.best)) + '</p>' +
        '<p>' + (total >= MAX * 0.8 ? 'Profi tényellenőrző vagy! 🏅' : total >= MAX * 0.5 ? 'Szép munka – a gyanús jelek felismerése gyakorlással egyre gyorsabb.' : 'Nézd át a gyanús jelek listáját, és próbáld újra!') + '</p>' +
        '<button type="button" class="btn primary" id="kg-again">↻ Újra</button></div>';
      el.querySelector('#kg-again').addEventListener('click', function () { order = shuffle(order); pos = 0; total = 0; paint(); });
    }
    paint();
  });

  /* ================= 2. Érvelési hiba felismerő ================= */
  var FAL = {
    adhominem: ['Személyeskedés (ad hominem)', 'argumentum ad hominem', 'A beszélő személyét támadja a gondolata helyett.'],
    szalmabab: ['Szalmabáb', 'straw man', 'Eltorzítja a másik álláspontját, és a torz változatot cáfolja.'],
    teis: ['„Te is!” (whataboutism)', 'tu quoque', 'A kritikára egy másik hibára mutogatással felel.'],
    dilemma: ['Hamis dilemma', 'false dilemma / false dichotomy', 'Csak két lehetőséget kínál, pedig több is van.'],
    lejto: ['Csúszós lejtő', 'slippery slope', 'Egy kis lépésből bizonyíték nélkül katasztrófát jósol.'],
    kor: ['Körkörös érvelés', 'petitio principii (circulus in probando)', 'A bizonyítandó állítást használja indoklásként.'],
    tekintely: ['Hibás tekintélyre hivatkozás', 'argumentum ad verecundiam', 'Olyan „tekintélyre” hivatkozik, aki nem szakértője a témának, vagy névtelen.'],
    tomeg: ['Tömegre hivatkozás', 'argumentum ad populum', 'Attól tartja igaznak, hogy sokan hiszik vagy csinálják.'],
    posthoc: ['Post hoc (utána, tehát miatta)', 'post hoc ergo propter hoc', 'Az időbeli sorrendből ok-okozatra következtet.'],
    altalanositas: ['Elhamarkodott általánosítás', 'hasty generalization', 'Egy-két esetből általános szabályt alkot.'],
    termeszet: ['Természetességre hivatkozás', 'appeal to nature', 'Ami természetes, azt eleve jónak, biztonságosnak tartja.'],
    tudatlansag: ['Tudatlanságra hivatkozás', 'argumentum ad ignorantiam', 'Ami nincs cáfolva, azt igaznak tekinti.'],
    erzelem: ['Érzelmekre hivatkozás', 'argumentum ad passiones', 'Érv helyett sajnálatot, félelmet vagy bűntudatot kelt.'],
    hagyomany: ['Hagyományra hivatkozás', 'argumentum ad antiquitatem', 'Attól tartja jónak, hogy mindig is így volt.']
  };
  var CONF = { adhominem: ['teis'], teis: ['adhominem'], posthoc: ['altalanositas'], altalanositas: ['posthoc'], tekintely: ['tomeg'], tomeg: ['tekintely', 'hagyomany'], hagyomany: ['tomeg'] };
  var ARG = [
    ['„Miért hallgatnánk Lillára az osztálypénzről? Hiszen még a szobáját sem tudja rendben tartani.”', 'adhominem', 'Lilla szobájának rendje semmit nem mond arról, jó-e a javaslata. A személyét támadják, nem a gondolatát.'],
    ['„Ezt a cikket biztos valami kocka írta, akinek nincsenek is barátai – kár vele foglalkozni.”', 'adhominem', 'A szerzőről alkotott (gúnyos) kép nem cáfolja a cikk tartalmát.'],
    ['„Dóra szerint a szünetekben ne legyen telefon. Szóval azt akarja, hogy teljesen elszigetelődjünk a világtól!”', 'szalmabab', 'Dóra csak a szünetekről beszélt; a válasz egy eltúlzott, könnyen cáfolható változatot támad.'],
    ['„A biciklisávot javaslók azt akarják, hogy senki ne járhasson autóval a városban.”', 'szalmabab', 'Egy biciklisáv nem tiltja az autózást: az álláspont torzított változatát támadják.'],
    ['„Miért szólsz rám, hogy ne szemeteljek? Te is átmentél a piroson múlt héten!”', 'teis', 'A másik hibája nem teszi rendben lévővé a szemetelést – ez a kritika elhárítása visszamutogatással.'],
    ['„Vagy minden nap két órát edzel, vagy soha nem leszel egészséges.”', 'dilemma', 'Rengeteg köztes lehetőség van (napi séta, heti néhány edzés…).'],
    ['„Ha nem a legdrágább telefont veszed meg, akkor egy használhatatlan ócskaságot kapsz.”', 'dilemma', 'A legdrágább és a használhatatlan között sok jó, közepes árú lehetőség van.'],
    ['„Ha egyszer elhalasztjuk a dolgozatot, jövőre már semmilyen dolgozatot nem írunk, és az egész iskola összeomlik.”', 'lejto', 'Egyetlen halasztásból bizonyíték nélkül jósol láncszerű katasztrófát.'],
    ['„Ha megengedjük, hogy a szünetben zenét hallgassanak, hamarosan az órákon is fülhallgatóval ülnek majd, és senki nem tanul semmit.”', 'lejto', 'Nincs bizonyíték arra, hogy az egyik lépésből szükségszerűen következik a másik.'],
    ['„Ez a könyv igazat mond, mert a könyvben az áll, hogy minden szava igaz.”', 'kor', 'A könyv igazságát magával a könyvvel bizonyítja – kör.'],
    ['„Ő a legjobb csapatkapitány, mert senki sem vezeti nála jobban a csapatot.”', 'kor', 'Az indoklás ugyanazt mondja más szavakkal, mint az állítás.'],
    ['„Egy híres focista szerint ez a táplálékkiegészítő megvéd a náthától, úgyhogy biztosan működik.”', 'tekintely', 'A focista a sportban lehet szakértő, de nem orvos vagy kutató.'],
    ['„Egy videóban egy »szakértő« elmondta, hogy a Föld belseje üreges. Neve nem volt kiírva, de biztos tudja.”', 'tekintely', 'Névtelen, ellenőrizhetetlen „szakértő” – a tekintély csak látszat.'],
    ['„Ezt az appot már tízmillióan letöltötték, tehát biztosan teljesen biztonságos.”', 'tomeg', 'A népszerűség nem bizonyítja a biztonságot.'],
    ['„Az osztályban mindenki szerint a 13-as szám balszerencsét hoz, tehát ez igaz.”', 'tomeg', 'Attól, hogy sokan hiszik, még nem lesz igaz.'],
    ['„Amióta új edzőnk van, gyakrabban esik az eső. Biztosan ő hozza a rossz időt.”', 'posthoc', 'Az időbeli egybeesés nem ok-okozat.'],
    ['„Bevettem egy vitamint, és két nap múlva elmúlt a náthám – a vitamin gyógyított meg.”', 'posthoc', 'A nátha magától is elmúlik néhány nap alatt; a sorrendből nem következik, hogy a vitamin okozta.'],
    ['„Egyszer rossz pizzát ettem egy olasz étteremben, tehát az olasz konyha rossz.”', 'altalanositas', 'Egyetlen esetből általános szabály.'],
    ['„A két ismerősöm, aki elektromos autót vett, elégedetlen – az elektromos autók tehát rosszak.”', 'altalanositas', 'Két eset túl kevés egy általános ítélethez.'],
    ['„Ez a gyógytea teljesen természetes, ezért nem lehet mellékhatása.”', 'termeszet', 'Sok természetes anyag mérgező vagy kölcsönhatásba lép gyógyszerekkel.'],
    ['„Még senki sem bizonyította, hogy a szellemek nem léteznek – tehát léteznek.”', 'tudatlansag', 'A bizonyítás terhe azé, aki állít; a cáfolat hiánya nem bizonyíték.'],
    ['„Ha nem veszed meg ezt a naptárat, gondolj a szomorú kiskutyákra, akik miattad maradnak éhen!”', 'erzelem', 'Bűntudatot kelt, de nem mond semmit arról, hová kerül a pénz és mennyit segít.'],
    ['„A nagypapám is így csinálta, és az ő nagypapája is, tehát ez a helyes módszer.”', 'hagyomany', 'Attól, hogy régóta így csinálják, még nem biztos, hogy ez a legjobb mód.']
  ];
  var ROUND = 10;

  S.addWidget('kg-erveles', function (el) {
    var order, pos, score, uni = S.level === 'egyetem';
    function start() { order = shuffle(ARG.map(function (x, i) { return i; })).slice(0, ROUND); pos = 0; score = 0; ask(); }
    function ask() {
      if (pos >= order.length) return finish();
      var a = ARG[order[pos]], right = a[1], ex = CONF[right] || [];
      var others = shuffle(Object.keys(FAL).filter(function (k) { return k !== right && ex.indexOf(k) < 0; })).slice(0, 3);
      var opts = shuffle(others.concat([right]));
      el.innerHTML = head('🧩 Érvelési hiba felismerő', 'Melyik érvelési hiba bújik meg a mondatban? Minden példában **pontosan egy** a négy lehetőség közül illik rá. Körönként ' + ROUND + ' példa a ' + ARG.length + ' közül.') +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(score) + '</span></div>' +
        '<blockquote class="kg-quote">' + esc(a[0]) + '</blockquote>' +
        '<div class="kg-opts">' + opts.map(function (k) { return '<button type="button" class="btn kg-opt" data-k="' + k + '">' + esc(FAL[k][0]) + (uni ? '<small>' + esc(FAL[k][1]) + '</small>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="kg-res" aria-live="polite"></div>';
      el.querySelectorAll('.kg-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = b.dataset.k === right; if (ok) score += 500;
          el.querySelectorAll('.kg-opt').forEach(function (x) { x.disabled = true; if (x.dataset.k === right) x.classList.add('right'); else if (x === b) x.classList.add('bad'); });
          el.querySelector('.kg-res').innerHTML = '<div class="note ' + (ok ? 'kg-good' : 'warn') + '"><b class="t">' + (ok ? '✔ Talált! +500 pont' : '✘ Ez most: ' + esc(FAL[right][0])) + '</b><p>' + esc(a[2]) + '</p><p class="muted"><b>' + esc(FAL[right][0]) + ':</b> ' + esc(FAL[right][2]) + (uni ? ' (' + esc(FAL[right][1]) + ')' : '') + '</p></div>' +
            '<div class="row kg-actions"><button type="button" class="btn primary" id="kg-next">' + (pos + 1 < order.length ? 'Következő →' : 'Eredmény') + '</button></div>';
          var nx = el.querySelector('#kg-next'); nx.addEventListener('click', function () { pos++; ask(); }); nx.focus();
        });
      });
    }
    function finish() {
      var max = ROUND * 500, r = saveBest('erveles', score);
      el.innerHTML = head('🧩 Érvelési hiba felismerő') + '<div class="kg-final"><div class="kg-big">' + pts(score) + '</div><p>a ' + pts(max) + ' lehetségesből' + (r.isNew ? ' – <b>új egyéni csúcs!</b>' : ' · legjobb: ' + pts(r.best)) + '</p>' +
        '<p>' + (score >= max * 0.8 ? 'Kiváló! Ezeket a hibákat most már a vitákban is észreveszed. 🏅' : score >= max * 0.5 ? 'Jó úton jársz! Egy új kör más példákat is hoz.' : 'Olvasd át a lecke érvelési hibáit, és próbáld újra!') + '</p>' +
        '<button type="button" class="btn primary" id="kg-again">↻ Új kör</button></div>';
      el.querySelector('#kg-again').addEventListener('click', start);
    }
    start();
  });

  /* ================= 3. Félrevezető grafikon javító ================= */
  var W = 360, H = 230, PL = 44, PR = 14, PT = 16, PB = 34;
  function axisY(min, max, step) {
    var s = '';
    for (var v = min; v <= max + 1e-9; v += step) {
      var y = PT + (H - PT - PB) * (1 - (v - min) / (max - min));
      s += '<line class="kg-grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>' +
        '<text class="kg-ax" x="' + (PL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + Math.round(v) + '</text>';
    }
    return s + '<line class="kg-axis" x1="' + PL + '" x2="' + PL + '" y1="' + PT + '" y2="' + (H - PB) + '"/><line class="kg-axis" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + (H - PB) + '" y2="' + (H - PB) + '"/>';
  }
  var CHARTS = {
    tengely: {
      tab: '✂️ Levágott tengely', claim: '„A B szolgáltatóval sokkal elégedettebbek az ügyfelek!”',
      help: 'Két kitalált mobilszolgáltató ügyfél-elégedettsége: **A: 71%**, **B: 74%**. A függőleges tengely most 70-nél kezdődik. Húzd a csúszkát, amíg a tengely **nullától** nem indul!',
      label: 'A függőleges tengely kezdete', min: 0, max: 70, val: 70, step: 1, unit: '%',
      fixed: function (v) { return v === 0; },
      draw: function (v) {
        var a = 71, b = 74, top = 80, step = v >= 60 ? 2 : v >= 30 ? 10 : 20, ys = Math.ceil(v / step) * step;
        var ph = H - PT - PB, bw = 70;
        function bar(x, val, cls, lab) {
          var h = ph * (val - v) / (top - v), y = H - PB - h;
          return '<rect class="' + cls + '" x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="3"/>' +
            '<text class="kg-val" x="' + (x + bw / 2) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle">' + val + '%</text>' +
            '<text class="kg-ax" x="' + (x + bw / 2) + '" y="' + (H - PB + 18) + '" text-anchor="middle">' + lab + '</text>';
        }
        var g = '';
        for (var t = ys; t <= top; t += step) {
          var y = PT + ph * (1 - (t - v) / (top - v));
          g += '<line class="kg-grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="kg-ax" x="' + (PL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end">' + t + '</text>';
        }
        g += '<text class="kg-ax" x="' + (PL - 6) + '" y="' + (H - PB + 4) + '" text-anchor="end">' + v + '</text>' +
          '<line class="kg-axis" x1="' + PL + '" x2="' + PL + '" y1="' + PT + '" y2="' + (H - PB) + '"/><line class="kg-axis" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + (H - PB) + '" y2="' + (H - PB) + '"/>' +
          (v > 0 ? '<path class="kg-break" d="M' + (PL - 6) + ' ' + (H - PB - 8) + ' l12 -5 M' + (PL - 6) + ' ' + (H - PB - 3) + ' l12 -5"/>' : '');
        g += bar(110, a, 'kg-bar2', 'A szolgáltató') + bar(220, b, 'kg-bar', 'B szolgáltató');
        var ratio = (b - v) / (a - v);
        return { svg: g, read: 'A grafikonon B oszlopa <b>' + S.fmt(ratio, 2) + '-szer</b> olyan magas, mint A-é. A valódi arány: 74 / 71 = <b>' + S.fmt(b / a, 2) + '</b> (3 százalékpont különbség).' };
      },
      done: 'Nullától induló tengelyen a két oszlop szinte egyforma: a különbség valódi, de kicsi. Oszlopdiagramnál a tengelynek mindig nullától kell indulnia, mert az oszlop **hossza** hordozza az értéket.'
    },
    ido: {
      tab: '📅 Egyenetlen időtengely', claim: '„Drámaian lelassult a növekedés!”',
      help: 'Egy kitalált fa magassága (cm) az évek során: 2000-ben 10, 2010-ben 20, 2020-ban 30, majd 2022-ben 32, 2023-ban 33, 2024-ben 34. A vízszintes tengelyen **minden pont egyforma távolságra** van – pedig az évek nem. Húzd a csúszkát a **valódi időskála** felé!',
      label: 'Időtengely: egyenletes lépések → valódi évek', min: 0, max: 100, val: 0, step: 5, unit: '%',
      fixed: function (v) { return v === 100; },
      draw: function (v) {
        var yr = [2000, 2010, 2020, 2022, 2023, 2024], val = [10, 20, 30, 32, 33, 34], t = v / 100, pw = W - PL - PR - 20, ph = H - PT - PB;
        var pts2 = yr.map(function (y, i) {
          var xe = i / (yr.length - 1), xr = (y - 2000) / 24, x = PL + 10 + pw * ((1 - t) * xe + t * xr);
          return [x, PT + ph * (1 - val[i] / 40)];
        });
        var g = axisY(0, 40, 10);
        g += '<polyline class="kg-line" points="' + pts2.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
        pts2.forEach(function (p, i) {
          g += '<circle class="kg-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4"/>' +
            '<text class="kg-ax kg-yr" x="' + p[0].toFixed(1) + '" y="' + (H - PB + 16 + (i % 2) * 11) + '" text-anchor="middle">' + yr[i] + '</text>';
        });
        return { svg: g, read: t < 1 ? 'Egyenletes lépéseknél az első szakaszokon 10 cm/lépés, a végén 1 cm/lépés – mintha lelassult volna.' : 'Valódi időskálán: végig <b>1 cm/év</b> – a növekedés egyáltalán nem lassult le!' };
      },
      done: 'Valódi időskálán egyenes vonal: a fa évente végig kb. 1 cm-t nőtt. A „lassulást” csak az okozta, hogy 10 éves és 1 éves lépések ugyanakkora helyet kaptak.'
    },
    terulet: {
      tab: '⬛ Terület-trükk', claim: '„B ország négyszer annyi szemetet termel!”',
      help: 'Egy kitalált adat: A ország évente **1 millió tonna**, B ország **2 millió tonna** hulladékot termel. A rajzoló a kétszer nagyobb értékhez **kétszer szélesebb és kétszer magasabb** négyzetet rajzolt. Húzd a csúszkát, amíg a négyzetek **területe** aránylik az adatokhoz!',
      label: 'Méretezés: oldalhossz ∝ érték → terület ∝ érték', min: 0, max: 100, val: 0, step: 5, unit: '%',
      fixed: function (v) { return v === 100; },
      draw: function (v) {
        var e = 1 - 0.5 * v / 100, base = 70, sA = base, sB = base * Math.pow(2, e), yb = H - PB;
        var g = '<line class="kg-axis" x1="20" x2="' + (W - 20) + '" y1="' + yb + '" y2="' + yb + '"/>' +
          '<rect class="kg-bar2" x="60" y="' + (yb - sA).toFixed(1) + '" width="' + sA + '" height="' + sA + '" rx="4"/>' +
          '<rect class="kg-bar" x="180" y="' + (yb - sB).toFixed(1) + '" width="' + sB.toFixed(1) + '" height="' + sB.toFixed(1) + '" rx="4"/>' +
          '<text class="kg-ax" x="' + (60 + sA / 2) + '" y="' + (yb + 18) + '" text-anchor="middle">A: 1 millió t</text>' +
          '<text class="kg-ax" x="' + (180 + sB / 2).toFixed(1) + '" y="' + (yb + 18) + '" text-anchor="middle">B: 2 millió t</text>';
        var ar = Math.pow(2, 2 * e);
        return { svg: g, read: 'B négyzetének területe <b>' + S.fmt(ar, 2) + '-szerese</b> A-énak. Az adatok aránya: <b>2</b>.' };
      },
      done: 'Most a terület aránya 2 – ahogy az adatoké is. Az oldalhossz ehhez csak √2 ≈ 1,41-szeres. A szem a **területet** érzékeli, ezért a „kétszer nagyobb oldal” négyszeresnek látszik.'
    }
  };

  S.addWidget('kg-grafikon', function (el) {
    var keys = Object.keys(CHARTS), cur = keys[0], vals = {}, fixedSet = {};
    keys.forEach(function (k) { vals[k] = CHARTS[k].val; });
    function paint() {
      var c = CHARTS[cur];
      el.innerHTML = head('📊 Félrevezető grafikon javító', 'Három kitalált, félrevezető grafikon. A csúszkával **hozd helyre** mindegyiket!') +
        '<div class="chips kg-tabs" role="tablist">' + keys.map(function (k) { return '<button type="button" role="tab" class="chip' + (k === cur ? ' on' : '') + '" aria-selected="' + (k === cur) + '" data-k="' + k + '">' + (fixedSet[k] ? '✔ ' : '') + esc(CHARTS[k].tab) + '</button>'; }).join('') + '</div>' +
        '<p class="kg-claim">📣 ' + esc(c.claim) + '</p><p class="w-help">' + S.inline(c.help) + '</p>' +
        '<svg class="kg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagram"></svg>' +
        '<label class="kg-slider"><span>' + esc(c.label) + ': <b class="kg-sv"></b></span><input type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + vals[cur] + '"></label>' +
        '<p class="kg-read" aria-live="polite"></p><div class="kg-res"></div>' +
        '<p class="muted kg-score">Helyrehozva: ' + Object.keys(fixedSet).length + ' / ' + keys.length + ' · ⭐ ' + pts(Object.keys(fixedSet).length * 1000) + '</p>';
      el.querySelectorAll('.kg-tabs [data-k]').forEach(function (b) { b.addEventListener('click', function () { cur = b.dataset.k; paint(); }); });
      var inp = el.querySelector('input[type=range]');
      inp.addEventListener('input', function () { vals[cur] = +inp.value; update(); });
      update();
    }
    function update() {
      var c = CHARTS[cur], v = vals[cur], d = c.draw(v), ok = c.fixed(v);
      el.querySelector('.kg-svg').innerHTML = d.svg;
      el.querySelector('.kg-sv').textContent = v + (c.unit || '');
      el.querySelector('.kg-read').innerHTML = d.read;
      el.querySelector('.kg-res').innerHTML = ok ? '<div class="note kg-good"><b class="t">✔ Helyrehozva! +1000 pont</b><p>' + S.inline(c.done) + '</p></div>' : '';
      if (ok && !fixedSet[cur]) {
        fixedSet[cur] = 1;
        var n = Object.keys(fixedSet).length; saveBest('grafikon', n * 1000);
        var tab = el.querySelector('.kg-tabs [data-k="' + cur + '"]'); if (tab) tab.textContent = '✔ ' + c.tab;
        el.querySelector('.kg-score').textContent = 'Helyrehozva: ' + n + ' / ' + Object.keys(CHARTS).length + ' · ⭐ ' + pts(n * 1000) + (n === Object.keys(CHARTS).length ? ' – mindhármat megjavítottad! 🏅' : '');
      }
    }
    paint();
  });

  /* ================= 4. Reklámtrükk-vadász ================= */
  /* Szegmens: szöveg = semleges; [szöveg, trükk neve, magyarázat, 'small'?] = trükk. */
  var ADS = [
    { t: '🎧 Webshop – fejhallgató', s: ['SzuperHang X vezeték nélküli fejhallgató', ' ', ['Eredeti ár: 39 990 Ft', 'Áthúzott horgonyár', 'Tényleg ennyibe került? Szabály szerint a „korábbi ár” az akciót megelőző 30 nap legalacsonyabb ára kell legyen.'], ' ', 'Most: 19 990 Ft', ' ', ['⏰ Az ajánlat lejár: 09:59', 'Hamis sürgetés', 'Ha a visszaszámláló minden frissítéskor újraindul, csak nyomásgyakorlás.'], ' ', ['🔥 1243-an nézik most!', 'Társadalmi bizonyíték', 'Ellenőrizhetetlen szám, azt sugallja: „mindenki ezt akarja”.'], ' ', 'Bluetooth, 30 óra üzemidő.', ' ', ['Már csak 2 db raktáron!', 'Szűkösség', 'Gyors döntésre sürget, hogy ne hasonlítsd össze más ajánlatokkal.']] },
    { t: '💪 Edzőterem', s: ['Edzőbérlet', ' ', ['havi 4990 Ft-tól*', '„-tól” ár csillaggal', 'A legolcsóbb, feltételekhez kötött változat ára.'], ' – ', 'modern gépek, öltöző, szauna.', ' ', ['*12 hónapos hűségidővel; az első hónap után havi 14 990 Ft.', 'Apró betű', 'A valódi ár csak a kis betűből derül ki.', 'small']] },
    { t: '📱 Influenszer-poszt', s: ['@LiliStilus:', ' ', 'Imádom ezt az új arckrémet,', ' ', 'a bőröm sosem volt ilyen szép! 😍', ' ', ['#hála #love #glow #nyár #bőrápolás #ad', 'Rejtett, angol nyelvű jelölés', 'A fizetett tartalmat magyarul (#reklám, #hirdetés) és a bejegyzés elején kell jelölni; a sok hashtag közé rejtett angol „#ad” nem elég.'], ' ', ['Kuponkód: LILI20', 'Kuponkód – ellenszolgáltatás jele', 'A kuponkód jutalékra utal: ez reklám. A kuponkód önmagában nem jelölés.']] },
    { t: '🍃 Étrend-kiegészítő', s: ['VitaMax kapszula', ' – ', ['klinikailag igazolt hatás', 'Homályos tudományos állítás', 'Melyik vizsgálat? Hány emberen? Ki fizette?'], ', ', ['100% természetes, ezért teljesen biztonságos', 'Természetességre hivatkozás', 'A természetes nem jelenti, hogy biztonságos.'], '. ', ['Orvosok ajánlják!', 'Névtelen tekintély', 'Melyik orvosok? A reklámban gyakran fehér köpenyes színész szerepel.'], ' ', '60 kapszula, napi 2 db.'] },
    { t: '🎬 Filmes előfizetés', s: ['FilmFolyam', ' – ', ['30 nap INGYEN!', 'Ingyenes próbaidő, kártyaadattal', 'Bankkártyát kérnek, a próbaidő után automatikusan fizetős előfizetés indul.'], ' ', 'Több ezer film és sorozat.', ' ', ['A próbaidő végén az előfizetés automatikusan havi 3490 Ft-tal folytatódik, ha nem mondod le.', 'Apró betű', 'Ha elfelejted lemondani, fizetsz.', 'small']] },
    { t: '🍿 Mozi büfé', s: ['Pattogatott kukorica:', ' ', 'kicsi 990 Ft', ' · ', ['közepes 1890 Ft', 'Csali ár (decoy)', 'A közepes azért van ott, hogy a nagy „szinte ugyanannyiért” jó vételnek tűnjön.'], ' · ', 'nagy 1990 Ft', ' ', ['⭐ A legtöbben ezt választják!', 'Társadalmi bizonyíték', 'Mások választása nem mond semmit arról, neked mennyi kell.']] },
    { t: '🧥 Kirakatplakát', s: [['AKÁR 70% kedvezmény', '„Akár”', 'A legnagyobb kedvezmény – lehet, hogy csak egy-két terméken.'], ' ', 'a téli kabátokra!', ' ', ['Csak ma!', 'Hamis sürgetés', 'Ha minden nap „csak ma” van, az csak nyomás.'], ' ', 'Nyitva: 9–20 óráig.'] },
    { t: '💧 Ásványvíz', s: ['ÖkoTiszta ásványvíz', ' – ', ['környezetbarát palack', 'Homályos „zöld” állítás (zöldre mosás)', 'Pontosan mitől környezetbarát? Újrahasznosított anyag? Mennyi?'], ', ', '1,5 literes kiszerelés.', ' ', ['Vásárlóink 97%-a elégedett!', 'Ellenőrizhetetlen statisztika', 'Kit kérdeztek, hány embert, hogyan? Lehet, hogy 30 embert a saját oldalukon.'], ' ', 'Kapható a nagyobb üzletekben.'] },
    { t: '📶 Mobilszolgáltató', s: [['0 Ft-os okostelefon!', '„Ingyenes” csali', 'A telefon ára a drágább, hűségidős havidíjba van beépítve.'], ' ', 'Válaszd a Prémium csomagot!', ' ', 'Korlátlan beszélgetés.', ' ', ['24 hónapos szerződéssel, havi 11 990 Ft díjjal.', 'Apró betű', 'Két év alatt ez 287 760 Ft – a telefon tehát egyáltalán nem ingyenes.', 'small']] }
  ];

  S.addWidget('kg-reklam', function (el) {
    var order = shuffle(ADS.map(function (x, i) { return i; })), pos = 0, total = 0, MAX = 0;
    ADS.forEach(function (a) { MAX += 200 * a.s.filter(function (x) { return typeof x !== 'string'; }).length; });
    function paint() {
      if (pos >= order.length) return finish();
      var ad = ADS[order[pos]], checked = false;
      el.innerHTML = head('🏷️ Reklámtrükk-vadász', 'Kattints a hirdetés **trükkös részeire** (újabb kattintás visszavonja), majd ellenőrizd! Találatonként +200, téves jelölésért −100 pont. Minden hirdetés **kitalált**.') +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(total) + '</span></div>' +
        '<div class="kg-ad"><div class="kg-kind">' + esc(ad.t) + '</div><div class="kg-adtext">' + ad.s.map(function (s, i) { return segHtml(s, i); }).join('') + '</div></div>' +
        '<div class="row kg-actions"><button type="button" class="btn primary" id="kg-check">Ellenőrzés</button></div><div class="kg-res" aria-live="polite"></div>';
      var box = el.querySelector('.kg-ad');
      box.addEventListener('click', function (e) {
        var s = e.target.closest('.kg-seg'); if (!s || checked) return;
        s.classList.toggle('on'); s.setAttribute('aria-pressed', s.classList.contains('on') ? 'true' : 'false');
      });
      bindKeys(box, '.kg-seg');
      el.querySelector('#kg-check').addEventListener('click', function () {
        if (checked) { pos++; paint(); return; }
        checked = true;
        var found = 0, wrong = 0, list = [];
        box.querySelectorAll('.kg-seg').forEach(function (s) {
          var seg = ad.s[+s.dataset.i], bad = typeof seg !== 'string', on = s.classList.contains('on');
          if (bad && on) { found++; s.classList.add('hit'); } else if (bad) s.classList.add('miss'); else if (on) { wrong++; s.classList.add('wrong'); }
          if (bad) list.push('<li class="' + (on ? 'kg-ok' : 'kg-no') + '"><b>' + (on ? '✔ ' : '○ ') + esc(seg[1]) + ':</b> „' + esc(seg[0]) + '” – ' + esc(seg[2]) + '</li>');
        });
        var score = Math.max(0, found * 200 - wrong * 100); total += score;
        el.querySelector('.kg-res').innerHTML = '<div class="note ' + (found === list.length && !wrong ? 'kg-good' : 'warn') + '"><b class="t">' + found + ' / ' + list.length + ' trükk megtalálva · +' + pts(score) + '</b><ul class="kg-why">' + list.join('') + '</ul>' +
          (wrong ? '<p class="muted">Áthúzva: ' + wrong + ' rész, amely nem trükk (−100 pont/db).</p>' : '') + '</div>';
        var b = el.querySelector('#kg-check'); b.textContent = pos + 1 < order.length ? 'Következő hirdetés →' : 'Eredmény'; b.focus();
      });
    }
    function finish() {
      var r = saveBest('reklam', total);
      el.innerHTML = head('🏷️ Reklámtrükk-vadász') + '<div class="kg-final"><div class="kg-big">' + pts(total) + '</div><p>a ' + pts(MAX) + ' lehetségesből' + (r.isNew ? ' – <b>új egyéni csúcs!</b>' : ' · legjobb: ' + pts(r.best)) + '</p>' +
        '<p>' + (total >= MAX * 0.8 ? 'Téged nem lehet egykönnyen átverni! 🏅' : 'A következő vásárlásnál figyeld meg, hány trükköt látsz!') + '</p>' +
        '<button type="button" class="btn primary" id="kg-again">↻ Újra</button></div>';
      el.querySelector('#kg-again').addEventListener('click', function () { order = shuffle(order); pos = 0; total = 0; paint(); });
    }
    paint();
  });

  /* ================= Saját oldal: #/kritikus ================= */
  var TOOLS = [['kg-alhir', '🔎', 'Álhír-felismerő', NEWS.length + ' kitalált cikk és poszt', 'alhir'],
    ['kg-erveles', '🧩', 'Érvelési hibák', ARG.length + ' példa, körönként ' + ROUND, 'erveles'],
    ['kg-grafikon', '📊', 'Grafikonjavító', 'Csúszkával helyrehozható diagramok', 'grafikon'],
    ['kg-reklam', '🏷️', 'Reklámtrükk-vadász', ADS.length + ' kitalált hirdetés', 'reklam']];
  S.addRoute('kritikus', {
    title: 'Kritikus gondolkodás műhely', nav: '',
    page: function (main, rest) {
      var cur = TOOLS.filter(function (t) { return t[0] === 'kg-' + (rest && rest[0]); })[0] || TOOLS[0];
      var best = S.store.get('kritikus.best', {}) || {};
      main.innerHTML = '<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Kritikus gondolkodás műhely</span></nav>' +
        '<h1>🔍 Kritikus gondolkodás műhely</h1><p class="lead">Álhírek, érvelési hibák, félrevezető grafikonok és reklámtrükkök – gyakorold a felismerésüket! A háttérhez lásd a <a href="#/tantargy/kritikus">Kritikus gondolkodás</a> tantárgy leckéit.</p>' +
        '<div class="kg-tools">' + TOOLS.map(function (t) {
          return '<a class="card kg-tool' + (t === cur ? ' on' : '') + '" href="#/kritikus/' + t[0].slice(3) + '"' + (t === cur ? ' aria-current="page"' : '') + '><span class="kg-ico">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + esc(t[3]) + '</small>' +
            (best[t[4]] ? '<small class="kg-best">🏆 ' + pts(best[t[4]]) + '</small>' : '') + '</a>';
        }).join('') + '</div>' +
        '<div class="widget card" id="kg-host"></div>';
      try { S.widgets[cur[0]](main.querySelector('#kg-host'), {}); }
      catch (e) { main.querySelector('#kg-host').innerHTML = '<p class="muted">Hiba az interaktív elem betöltésekor.</p>'; if (window.console) console.error(e); }
    }
  });
})();
