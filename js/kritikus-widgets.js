/* MiTudi – 🔍 Kritikus gondolkodás: interaktív elemek és saját oldal (#/kritikus).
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
  if (S.FACT_CATS && !S.FACT_CATS.some(function (c) { return c[0] === 'gondolkodas'; })) S.FACT_CATS.push(['gondolkodas', S.t('🔍 Gondolkodás és érvelés')]);

  function head(t, h) { return '<div class="w-title">' + esc(t) + '</div>' + (h ? '<p class="w-help">' + S.inline(h) + '</p>' : ''); }
  function shuffle(a) { return S.shuffle ? S.shuffle(a) : a.slice(); }
  function pts(n) { return S.fmt(n, 0) + S.t(' pont'); }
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
  var VERD = { megbizhato: ['✅', S.t('Megbízható')], felrevezeto: ['⚠️', S.t('Félrevezető')], hamis: ['❌', S.t('Hamis / kitalált')] };
  var NEWS = [
    { k: S.t('💬 Továbbküldött üzenet'), m: [S.t('Továbbítva: sokszor'), ' · ', [S.t('Feladó: ismeretlen szám'), S.t('Ismeretlen feladó: senki nem vállal felelősséget az állításért.')]],
      t: [[S.t('FIGYELEM!!! OSZD MEG MINDENKIVEL!'), S.t('Csupa nagybetű, felkiáltójelek, megosztásra sürgetés – tipikus láncüzenet.')]],
      b: [S.t('Holnaptól '), [S.t('minden telefonhívást rögzítenek, és minden üzenetet elolvasnak'), S.t('Hatalmas, ijesztő állítás konkrétumok és forrás nélkül.')], '. ', [S.t('Egy rendőr ismerősöm mondta'), S.t('Ellenőrizhetetlen „ismerős” – hosszú pletykalánc.')], S.t(', hogy '), S.t('ha beütöd a telefonodba ezt a kódot,'), S.t(' védve leszel. '), [S.t('A hírekben nem mondják be, mert eltitkolják!'), S.t('„Eltitkolják” – ha igaz lenne, minden hírforrás beszámolna róla.')], ' ', [S.t('Küldd el legalább 10 embernek!'), S.t('Láncüzenet: a cél a terjedés, nem a tájékoztatás.')]],
      v: 'hamis', ex: S.t('Klasszikus láncüzenet: ijesztő, ellenőrizhetetlen állítás, névtelen „ismerős”, „eltitkolják” és sürgetés. Egy titkos kód sem véd meg semmitől – az ilyen kódok némelyike ráadásul a telefon beállításait változtatja meg.') },
    { k: S.t('📰 Cikk'), m: [S.t('Fenyvesligeti Hírek (helyi portál)'), ' · ', S.t('Szerző: Kertész Anna'), ' · ', S.t('2026. október 14.')],
      t: [S.t('Felújítják a főtéri szökőkutat')],
      b: [S.t('A polgármesteri hivatal tájékoztatása szerint '), S.t('a munkálatok november elején kezdődnek,'), S.t(' és várhatóan márciusig tartanak. '), S.t('A felújítás költsége'), S.t(' – a hivatal honlapján közzétett szerződés szerint – '), S.t('48 millió forint.'), S.t(' Addig '), S.t('a teret ideiglenes kerítés veszi körül.')],
      v: 'megbizhato', ex: S.t('Van szerző, dátum, megnevezett forrás (a hivatal), és az állítás ellenőrizhető (a szerződés nyilvános). Nincs érzelmi túlzás. Ez így megbízhatónak tűnik.') },
    { k: S.t('🖼️ Kép egy posztban'), m: [S.t('Megosztva tegnap'), ' · ', S.t('24 ezer megosztás')],
      t: [[S.t('Ez történt MA REGGEL a fővárosban'), S.t('A kép valódi, de a fordított képkeresés szerint évekkel korábban, egy másik országban készült.')], ' – ', [S.t('a hírek hallgatnak róla!'), S.t('„A hírek hallgatnak” – egy ilyen eseményről minden hírportál beszámolna.')]],
      b: [S.t('A képen '), S.t('térdig érő víz borít egy utcát,'), ' ', S.t('autók állnak félig elmerülve.'), ' ', [S.t('A boltok tábláin idegen nyelvű feliratok láthatók'), S.t('A kép részletei (idegen nyelvű feliratok) nem illenek a leírt helyhez.')], ', ', S.t('az emberek esernyővel állnak a járdán.')],
      v: 'felrevezeto', ex: S.t('A fotó nem hamisítvány, de régi, és máshol készült: rossz szövegkörnyezetben osztották meg. Ez az egyik leggyakoribb félrevezetés. Fordított képkereséssel percek alatt kideríthető.') },
    { k: S.t('📰 „Cikk”'), m: [['egeszseg-titkai-24.info', S.t('Ismeretlen, reklámokkal teli oldal, impresszum nélkül.')], ' · ', [S.t('szerző nincs feltüntetve'), S.t('Nincs szerző: senki nem vállal felelősséget.')]],
      t: [[S.t('Az orvosok utálják ezt a trükköt!'), S.t('Kattintásvadász cím („az orvosok utálják”).')], ' ', S.t('Fogyás egy konyhai fűszerrel')],
      b: [S.t('Egy anyuka '), [S.t('egy egyszerű fűszerrel 7 nap alatt 10 kilót fogyott'), S.t('Túl szép, hogy igaz legyen: ilyen gyors fogyás nem reális és nem egészséges.')], '. ', [S.t('A kutatók szerint'), S.t('Névtelen „kutatók”, hivatkozás nélkül.')], S.t(' a fűszer „felpörgeti az anyagcserét”. '), [S.t('A készlet erejéig most 70% kedvezménnyel rendelhető!'), S.t('A „cikk” végén vásárlás és sürgetés: valójában reklám.')]],
      v: 'hamis', ex: S.t('Hírnek álcázott reklám: kattintásvadász cím, csodaszer, névtelen kutatók, a végén vásárlás. Fogyni tartósan életmóddal lehet, nem csodafűszerrel.') },
    { k: S.t('📱 Közösségi poszt'), m: [S.t('Fenyvesligeti Önkéntes Tűzoltó Egyesület'), ' · ', S.t('hitelesített oldal'), ' · ', S.t('ma 9:12')],
      t: [S.t('Útlezárás a Hárskúti úton')],
      b: [S.t('Egy kidőlt fa miatt '), S.t('a Fenyvesliget és Hárskút közötti szakaszt'), ' ', S.t('várhatóan délután 2 óráig lezárjuk.'), S.t(' Kerülőút: '), S.t('a Malom utcán át.'), S.t(' Köszönjük a türelmet!')],
      v: 'megbizhato', ex: S.t('Ismert, hitelesített helyi forrás, konkrét, ellenőrizhető és szerény állítás, pontos időpont, nincs érzelmi túlzás.') },
    { k: S.t('📰 Cikk'), m: [S.t('Országos hírportál'), ' · ', S.t('Szerző: Varga Márton'), ' · ', S.t('2026. március 3.')],
      t: [[S.t('DUPLÁJÁRA nő a ritka betegség kockázata az üdítőt ivóknál!'), S.t('A „duplájára” relatív kockázat – ijesztően hangzik, az abszolút szám viszont nagyon kicsi.')]],
      b: [S.t('Egy tanulmány szerint '), S.t('a sok cukros üdítőt fogyasztók között'), ' ', [S.t('100 000 emberből 2 helyett 4 betegedett meg'), S.t('Abszolút értelemben 100 000 emberből 2-vel több eset.')], '. ', S.t('A cikk utolsó bekezdése szerint '), [S.t('a kutatók csak együttjárást találtak, ok-okozati kapcsolatot nem'), S.t('Csak korreláció – a cím mégis okozati kapcsolatot sugall.')], '.'],
      v: 'felrevezeto', ex: S.t('A számok igazak lehetnek, de a cím eltúlozza őket: a relatív kockázatot emeli ki, az abszolút kockázatot és azt, hogy csak együttjárásról van szó, a cikk végére rejti.') },
    { k: S.t('📰 „Hír”'), m: [['hirado-24.hu.co', S.t('Utánzó webcím: egy ismert hírportálra hasonlít, de furcsa végződése van.')], ' · ', S.t('1 órája')],
      t: [S.t('Mától '), [S.t('ingyen jár mindenkinek egy új okostelefon'), S.t('Túl szép, hogy igaz legyen.')], S.t(' – így igényelheted!')],
      b: [S.t('A program keretében '), [S.t('minden 14 év feletti lakos'), S.t('Ilyen óriási programról minden komoly hírforrás beszámolna.')], S.t(' igényelhet készüléket. '), [S.t('Add meg a bankkártyád adatait a 990 Ft-os szállítási díjhoz'), S.t('Adathalászat: „ingyenes” ajándékért bankkártyaadatot kérnek.')], '. ', [S.t('Csak ma éjfélig!'), S.t('Hamis sürgetés.')]],
      v: 'hamis', ex: S.t('Adathalász csapda utánzó webcímmel. A „szállítási díj” csak ürügy a kártyaadatok megszerzésére. Soha ne add meg a kártyaadataidat ilyen oldalon!') },
    { k: S.t('📰 Cikk'), m: [S.t('Tudományos ismeretterjesztő portál'), ' · ', S.t('Szerző: biológus szakújságíró'), ' · ', S.t('2026. május 20.')],
      t: [S.t('Új rovarfajt írtak le egy dél-amerikai esőerdőben')],
      b: [S.t('A felfedezést '), S.t('egy lektorált nemzetközi folyóiratban közölték;'), S.t(' a cikk alján '), S.t('a tanulmány címe és linkje is szerepel.'), S.t(' A kutatók szerint '), S.t('további vizsgálatok kellenek'), S.t(' ahhoz, hogy pontosan megismerjék a faj életmódját.')],
      v: 'megbizhato', ex: S.t('Elsődleges forrásra hivatkozik (lektorált tanulmány, linkkel), óvatosan fogalmaz („további vizsgálatok kellenek”), van szerző és dátum.') },
    { k: S.t('🎬 Videórészlet'), m: [S.t('Rövid videó'), ' · ', [S.t('15 másodperc'), S.t('Nagyon rövid, vágott részlet – a szövegkörnyezet hiányzik.')], ' · ', S.t('300 ezer megtekintés')],
      t: [[S.t('Az igazgató bevallotta: „A diákok véleménye nem számít!”'), S.t('Kiragadott idézet: a teljes felvételen a mondat folytatódik, és mást jelent.')]],
      b: [S.t('A videón '), S.t('egy iskola igazgatója beszél egy szülői fórumon.'), ' ', [S.t('A felvétel a mondat közepén ér véget.'), S.t('A vágás pont a mondat közepén van – gyanús.')], ' ', S.t('Alatta több ezer dühös komment.')],
      v: 'felrevezeto', ex: S.t('A teljes felvételen a mondat így hangzik: „A diákok véleménye nem számít kevesebbet, mint a szülőké.” A kiragadott részlet az ellenkezőjét sugallja. Mindig keresd meg a teljes felvételt!') },
    { k: S.t('📱 Közösségi poszt'), m: [[S.t('@IgazsagHarcos77'), S.t('Névtelen fiók, semmilyen szakértelem nem derül ki.')], ' · ', S.t('3 napja')],
      t: [S.t('Az új adótornyok miatt pusztulnak a méhek!')],
      b: [[S.t('Ezt a tudósok is tudják, csak nem merik kimondani'), S.t('Bizonyíték helyett az „eltitkolás” állítása – ez cáfolhatatlan.')], '. ', [S.t('A szomszédom kaptárában azóta pusztulnak a méhek, mióta felállították a tornyot'), S.t('Post hoc és egyetlen eset: az időbeli egybeesés nem bizonyít okozást.')], '. ', [S.t('Ébredjetek fel, emberek!'), S.t('Érzelmi, „mi és ők” nyelvezet.')]],
      v: 'hamis', ex: S.t('Egyetlen esetből és időbeli egybeesésből von le általános következtetést, a bizonyíték hiányát „eltitkolásnak” állítja be. A kutatások szerint a méhpusztulás fő okai a paraziták (pl. atkák), betegségek, egyes növényvédő szerek és az élőhelyek csökkenése.') },
    { k: S.t('📰 Tényellenőrző cikk'), m: [S.t('Tényellenőrző oldal'), ' · ', S.t('Szerző: a tényellenőrző csapat'), ' · ', S.t('2026. szeptember 2.')],
      t: [S.t('Nem igaz, hogy a citromos víz egy nap alatt meggyógyítja a megfázást')],
      b: [S.t('Egy sokszor megosztott poszt ezt állította. '), S.t('Megkérdeztünk két háziorvost,'), S.t(' és '), S.t('átnéztük a témában megjelent áttekintő tanulmányokat:'), S.t(' ilyen hatást nem igazoltak. '), S.t('A cikk végén'), ' ', S.t('az összes felhasznált forrás linkje megtalálható.')],
      v: 'megbizhato', ex: S.t('Szakértőket kérdezett, tanulmányokra hivatkozik, és közzéteszi a forrásait, így bárki ellenőrizheti. Így dolgozik egy jó tényellenőrző.') },
    { k: S.t('📊 Grafikon egy posztban'), m: [S.t('Egy energiaital-márka saját oldala')],
      t: [[S.t('Italunkat HÁROMSZOR jobban szeretik!'), S.t('A levágott tengely miatt látszik háromszorosnak egy kis különbség.')]],
      b: [S.t('Oszlopdiagram: '), S.t('a „másik ital” 61%, a „mi italunk” 64%.'), ' ', [S.t('A függőleges tengely 60%-nál kezdődik.'), S.t('Levágott tengely: a 3 százalékpontos különbség óriásinak tűnik.')], ' ', [S.t('A felmérést a cég saját vásárlói között végezték.'), S.t('Szelekciós torzítás: a saját vásárlóik nyilván jobban kedvelik a termékét.')]],
      v: 'felrevezeto', ex: S.t('A két szám talán igaz, de a grafikon (levágott tengely) és a minta (saját vásárlók) is torzít. Nullától induló tengelyen a két oszlop szinte egyforma.') },
    { k: S.t('📰 Cikk'), m: [[S.t('Szatirikus oldal: „A Hét Hablatyai”'), S.t('A forrás szatirikus oldal: a cikk vicc, nem hír.')], ' · ', 'tegnap'],
      t: [S.t('Mostantól a macskák is szavazhatnak a társasházi gyűlésen')],
      b: [S.t('A közös képviselő szerint '), S.t('a döntés „régóta esedékes volt”.'), ' ', S.t('A szavazás dorombolással történik.'), ' ', [S.t('A lap alján apró betűvel: „Minden írásunk kitalált, humoros szöveg.”'), S.t('A szatirikus oldal maga jelzi, hogy kitalált.')]],
      v: 'hamis', ex: S.t('Szatíra: szándékosan kitalált, humoros írás. Nem hazugság, de ha valaki komolyan véve továbbküldi, félretájékoztatás lesz belőle. A tartalma nem igaz.') },
    { k: S.t('📰 Cikk'), m: [S.t('Országos hírportál'), ' · ', S.t('Szerző: Nagy Bence'), ' · ', S.t('2026. július 8.')],
      t: [S.t('A statisztikai hivatal szerint nőtt a vasúti utasok száma')],
      b: [S.t('A hivatal '), S.t('honlapján közzétett friss adatai szerint'), ' ', S.t('az első félévben 4%-kal többen utaztak vonattal,'), S.t(' mint egy évvel korábban. '), S.t('A cikk linkeli az eredeti táblázatot,'), S.t(' és megjegyzi, hogy '), S.t('a növekedés egy része az új menetrendnek köszönhető lehet.')],
      v: 'megbizhato', ex: S.t('Hivatalos statisztikára hivatkozik, linkeli az eredetit, és óvatosan fogalmaz az okokról. (A példa kitalált, de így néz ki egy megbízható cikk.)') },
    { k: S.t('📱 Közösségi poszt'), m: [S.t('Megosztva ma'), ' · ', [S.t('a megosztott cikk dátuma: 2019. február'), S.t('A cikk évekkel ezelőtti – a helyzet azóta megváltozhatott.')]],
      t: [S.t('Bezár a város egyetlen uszodája!')],
      b: [S.t('A megosztott cikk szerint '), S.t('az uszoda „anyagi okok miatt” bezár.'), ' ', [S.t('A posztoló hozzáírta: „Felháborító, mindenki tiltakozzon!”'), S.t('Érzelmi felhívás; a régi hírt mai eseményként tálalja.')]],
      v: 'felrevezeto', ex: S.t('A régi cikk annak idején igaz volt, de az uszodát azóta felújították és újra megnyitották. A régi hír mai hírként való megosztása félrevezető. Mindig nézd meg a dátumot!') },
    { k: S.t('🎧 Hangüzenet'), m: [[S.t('„Az igazgatónő hangja” – ismeretlen számról'), S.t('Ismeretlen szám, ismert ember hangja: MI-vel hamisított hang (deepfake) is lehet.')]],
      t: [S.t('Holnap elmarad a tanítás, szóljatok mindenkinek!')],
      b: [S.t('A hangüzenetben '), [S.t('nagyon sürgető hangon'), S.t('Sürgetés: hogy ne gondold végig.')], S.t(' arra kérnek, hogy '), [S.t('senki ne nézze meg a hivatalos e-naplót, mert az „most nem működik”'), S.t('A hivatalos csatorna ellenőrzésétől tartanak vissza – erős gyanús jel.')], '. ', S.t('Az üzenet este 10 órakor érkezett.')],
      v: 'hamis', ex: S.t('Ma már rövid hangmintából is lehet valakinek a hangját utánozni. Ha egy üzenet a hivatalos csatorna elkerülésére biztat, az nagyon gyanús. Ellenőrizd az iskola hivatalos felületén vagy egy tanárnál!') }
  ];

  S.addWidget('kg-alhir', function (el) {
    var order = shuffle(NEWS.map(function (x, i) { return i; })), pos = 0, total = 0, MAX = 0;
    NEWS.forEach(function (n) { MAX += 500 + 100 * flagsOf(n).length; });
    function flagsOf(n) { return n.m.concat(n.t, n.b).filter(function (s) { return typeof s !== 'string'; }); }
    function paint() {
      if (pos >= order.length) return finish();
      var n = NEWS[order[pos]], all = n.m.concat(n.t, n.b), idx = 0, choice = null, checked = false;
      function segs(arr) { return arr.map(function (s) { return segHtml(s, idx++); }).join(''); }
      el.innerHTML = head(S.t('🔎 Álhír-felismerő'), S.t('Kattints a **gyanús részekre** (újabb kattintás visszavonja), aztán döntsd el: megbízható, félrevezető vagy hamis? Minden példa **kitalált**.')) +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(total) + '</span></div>' +
        '<div class="kg-post"><div class="kg-kind">' + esc(n.k) + '</div><div class="kg-meta">' + segs(n.m) + '</div>' +
        '<div class="kg-ttl">' + segs(n.t) + '</div><div class="kg-body">' + segs(n.b) + '</div></div>' +
        S.t('<div class="kg-verd" role="group" aria-label="Döntés">') + Object.keys(VERD).map(function (k) {
          return '<button type="button" class="btn kg-vbtn" data-v="' + k + '">' + VERD[k][0] + ' ' + VERD[k][1] + '</button>'; }).join('') + '</div>' +
        S.t('<div class="row kg-actions"><button type="button" class="btn primary" id="kg-check" disabled>Ellenőrzés</button></div><div class="kg-res" aria-live="polite"></div>');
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
        el.querySelector('.kg-res').innerHTML = '<div class="note ' + (vok ? 'kg-good' : 'warn') + '"><b class="t">' + (vok ? S.t('✔ Jó döntés!') : S.t('✘ Nem egészen.')) + S.t(' Helyes: ') + VERD[n.v][0] + ' ' + VERD[n.v][1] + ' · +' + pts(score) + '</b>' +
          '<p>' + S.inline(n.ex) + '</p>' +
          (reasons.length ? S.t('<p><b>Gyanús jelek (') + found + ' / ' + reasons.length + S.t(' megtalálva):</b></p><ul class="kg-why">') + reasons.join('') + '</ul>' : S.t('<p>Ebben a szövegben nem volt gyanús jel.</p>')) +
          (wrong ? S.t('<p class="muted">Áthúzva: ') + wrong + S.t(' rész, amely nem volt gyanús (−50 pont/db).</p>') : '') + '</div>';
        var btn = el.querySelector('#kg-check'); btn.textContent = pos + 1 < order.length ? S.t('Következő →') : S.t('Eredmény'); btn.focus();
      });
    }
    function finish() {
      var r = saveBest('alhir', total);
      el.innerHTML = head(S.t('🔎 Álhír-felismerő')) + '<div class="kg-final"><div class="kg-big">' + pts(total) + '</div><p>' + S.t('a {n} lehetségesből', { n: pts(MAX) }) + (r.isNew ? S.t(' – <b>új egyéni csúcs!</b>') : S.t(' · legjobb: ') + pts(r.best)) + '</p>' +
        '<p>' + (total >= MAX * 0.8 ? S.t('Profi tényellenőrző vagy! 🏅') : total >= MAX * 0.5 ? S.t('Szép munka – a gyanús jelek felismerése gyakorlással egyre gyorsabb.') : S.t('Nézd át a gyanús jelek listáját, és próbáld újra!')) + '</p>' +
        S.t('<button type="button" class="btn primary" id="kg-again">↻ Újra</button></div>');
      el.querySelector('#kg-again').addEventListener('click', function () { order = shuffle(order); pos = 0; total = 0; paint(); });
    }
    paint();
  });

  /* ================= 2. Érvelési hiba felismerő ================= */
  var FAL = {
    adhominem: [S.t('Személyeskedés (ad hominem)'), 'argumentum ad hominem', S.t('A beszélő személyét támadja a gondolata helyett.')],
    szalmabab: [S.t('Szalmabáb'), 'straw man', S.t('Eltorzítja a másik álláspontját, és a torz változatot cáfolja.')],
    teis: [S.t('„Te is!” (whataboutism)'), 'tu quoque', S.t('A kritikára egy másik hibára mutogatással felel.')],
    dilemma: [S.t('Hamis dilemma'), 'false dilemma / false dichotomy', S.t('Csak két lehetőséget kínál, pedig több is van.')],
    lejto: [S.t('Csúszós lejtő'), 'slippery slope', S.t('Egy kis lépésből bizonyíték nélkül katasztrófát jósol.')],
    kor: [S.t('Körkörös érvelés'), 'petitio principii (circulus in probando)', S.t('A bizonyítandó állítást használja indoklásként.')],
    tekintely: [S.t('Hibás tekintélyre hivatkozás'), 'argumentum ad verecundiam', S.t('Olyan „tekintélyre” hivatkozik, aki nem szakértője a témának, vagy névtelen.')],
    tomeg: [S.t('Tömegre hivatkozás'), 'argumentum ad populum', S.t('Attól tartja igaznak, hogy sokan hiszik vagy csinálják.')],
    posthoc: [S.t('Post hoc (utána, tehát miatta)'), 'post hoc ergo propter hoc', S.t('Az időbeli sorrendből ok-okozatra következtet.')],
    altalanositas: [S.t('Elhamarkodott általánosítás'), 'hasty generalization', S.t('Egy-két esetből általános szabályt alkot.')],
    termeszet: [S.t('Természetességre hivatkozás'), 'appeal to nature', S.t('Ami természetes, azt eleve jónak, biztonságosnak tartja.')],
    tudatlansag: [S.t('Tudatlanságra hivatkozás'), 'argumentum ad ignorantiam', S.t('Ami nincs cáfolva, azt igaznak tekinti.')],
    erzelem: [S.t('Érzelmekre hivatkozás'), 'argumentum ad passiones', S.t('Érv helyett sajnálatot, félelmet vagy bűntudatot kelt.')],
    hagyomany: [S.t('Hagyományra hivatkozás'), 'argumentum ad antiquitatem', S.t('Attól tartja jónak, hogy mindig is így volt.')]
  };
  var CONF = { adhominem: ['teis'], teis: ['adhominem'], posthoc: ['altalanositas'], altalanositas: ['posthoc'], tekintely: ['tomeg'], tomeg: ['tekintely', 'hagyomany'], hagyomany: ['tomeg'] };
  var ARG = [
    [S.t('„Miért hallgatnánk Lillára az osztálypénzről? Hiszen még a szobáját sem tudja rendben tartani.”'), 'adhominem', S.t('Lilla szobájának rendje semmit nem mond arról, jó-e a javaslata. A személyét támadják, nem a gondolatát.')],
    [S.t('„Ezt a cikket biztos valami kocka írta, akinek nincsenek is barátai – kár vele foglalkozni.”'), 'adhominem', S.t('A szerzőről alkotott (gúnyos) kép nem cáfolja a cikk tartalmát.')],
    [S.t('„Dóra szerint a szünetekben ne legyen telefon. Szóval azt akarja, hogy teljesen elszigetelődjünk a világtól!”'), 'szalmabab', S.t('Dóra csak a szünetekről beszélt; a válasz egy eltúlzott, könnyen cáfolható változatot támad.')],
    [S.t('„A biciklisávot javaslók azt akarják, hogy senki ne járhasson autóval a városban.”'), 'szalmabab', S.t('Egy biciklisáv nem tiltja az autózást: az álláspont torzított változatát támadják.')],
    [S.t('„Miért szólsz rám, hogy ne szemeteljek? Te is átmentél a piroson múlt héten!”'), 'teis', S.t('A másik hibája nem teszi rendben lévővé a szemetelést – ez a kritika elhárítása visszamutogatással.')],
    [S.t('„Vagy minden nap két órát edzel, vagy soha nem leszel egészséges.”'), 'dilemma', S.t('Rengeteg köztes lehetőség van (napi séta, heti néhány edzés…).')],
    [S.t('„Ha nem a legdrágább telefont veszed meg, akkor egy használhatatlan ócskaságot kapsz.”'), 'dilemma', S.t('A legdrágább és a használhatatlan között sok jó, közepes árú lehetőség van.')],
    [S.t('„Ha egyszer elhalasztjuk a dolgozatot, jövőre már semmilyen dolgozatot nem írunk, és az egész iskola összeomlik.”'), 'lejto', S.t('Egyetlen halasztásból bizonyíték nélkül jósol láncszerű katasztrófát.')],
    [S.t('„Ha megengedjük, hogy a szünetben zenét hallgassanak, hamarosan az órákon is fülhallgatóval ülnek majd, és senki nem tanul semmit.”'), 'lejto', S.t('Nincs bizonyíték arra, hogy az egyik lépésből szükségszerűen következik a másik.')],
    [S.t('„Ez a könyv igazat mond, mert a könyvben az áll, hogy minden szava igaz.”'), 'kor', S.t('A könyv igazságát magával a könyvvel bizonyítja – kör.')],
    [S.t('„Ő a legjobb csapatkapitány, mert senki sem vezeti nála jobban a csapatot.”'), 'kor', S.t('Az indoklás ugyanazt mondja más szavakkal, mint az állítás.')],
    [S.t('„Egy híres focista szerint ez a táplálékkiegészítő megvéd a náthától, úgyhogy biztosan működik.”'), 'tekintely', S.t('A focista a sportban lehet szakértő, de nem orvos vagy kutató.')],
    [S.t('„Egy videóban egy »szakértő« elmondta, hogy a Föld belseje üreges. Neve nem volt kiírva, de biztos tudja.”'), 'tekintely', S.t('Névtelen, ellenőrizhetetlen „szakértő” – a tekintély csak látszat.')],
    [S.t('„Ezt az appot már tízmillióan letöltötték, tehát biztosan teljesen biztonságos.”'), 'tomeg', S.t('A népszerűség nem bizonyítja a biztonságot.')],
    [S.t('„Az osztályban mindenki szerint a 13-as szám balszerencsét hoz, tehát ez igaz.”'), 'tomeg', S.t('Attól, hogy sokan hiszik, még nem lesz igaz.')],
    [S.t('„Amióta új edzőnk van, gyakrabban esik az eső. Biztosan ő hozza a rossz időt.”'), 'posthoc', S.t('Az időbeli egybeesés nem ok-okozat.')],
    [S.t('„Bevettem egy vitamint, és két nap múlva elmúlt a náthám – a vitamin gyógyított meg.”'), 'posthoc', S.t('A nátha magától is elmúlik néhány nap alatt; a sorrendből nem következik, hogy a vitamin okozta.')],
    [S.t('„Egyszer rossz pizzát ettem egy olasz étteremben, tehát az olasz konyha rossz.”'), 'altalanositas', S.t('Egyetlen esetből általános szabály.')],
    [S.t('„A két ismerősöm, aki elektromos autót vett, elégedetlen – az elektromos autók tehát rosszak.”'), 'altalanositas', S.t('Két eset túl kevés egy általános ítélethez.')],
    [S.t('„Ez a gyógytea teljesen természetes, ezért nem lehet mellékhatása.”'), 'termeszet', S.t('Sok természetes anyag mérgező vagy kölcsönhatásba lép gyógyszerekkel.')],
    [S.t('„Még senki sem bizonyította, hogy a szellemek nem léteznek – tehát léteznek.”'), 'tudatlansag', S.t('A bizonyítás terhe azé, aki állít; a cáfolat hiánya nem bizonyíték.')],
    [S.t('„Ha nem veszed meg ezt a naptárat, gondolj a szomorú kiskutyákra, akik miattad maradnak éhen!”'), 'erzelem', S.t('Bűntudatot kelt, de nem mond semmit arról, hová kerül a pénz és mennyit segít.')],
    [S.t('„A nagypapám is így csinálta, és az ő nagypapája is, tehát ez a helyes módszer.”'), 'hagyomany', S.t('Attól, hogy régóta így csinálják, még nem biztos, hogy ez a legjobb mód.')]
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
      el.innerHTML = head(S.t('🧩 Érvelési hiba felismerő'), S.t('Melyik érvelési hiba bújik meg a mondatban? Minden példában **pontosan egy** a négy lehetőség közül illik rá. Körönként ') + ROUND + S.t(' példa a ') + ARG.length + S.t(' közül.')) +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(score) + '</span></div>' +
        '<blockquote class="kg-quote">' + esc(a[0]) + '</blockquote>' +
        '<div class="kg-opts">' + opts.map(function (k) { return '<button type="button" class="btn kg-opt" data-k="' + k + '">' + esc(FAL[k][0]) + (uni ? '<small>' + esc(FAL[k][1]) + '</small>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="kg-res" aria-live="polite"></div>';
      el.querySelectorAll('.kg-opt').forEach(function (b) {
        b.addEventListener('click', function () {
          var ok = b.dataset.k === right; if (ok) score += 500;
          el.querySelectorAll('.kg-opt').forEach(function (x) { x.disabled = true; if (x.dataset.k === right) x.classList.add('right'); else if (x === b) x.classList.add('bad'); });
          el.querySelector('.kg-res').innerHTML = '<div class="note ' + (ok ? 'kg-good' : 'warn') + '"><b class="t">' + (ok ? S.t('✔ Talált! +500 pont') : S.t('✘ Ez most: ') + esc(FAL[right][0])) + '</b><p>' + esc(a[2]) + '</p><p class="muted"><b>' + esc(FAL[right][0]) + ':</b> ' + esc(FAL[right][2]) + (uni ? ' (' + esc(FAL[right][1]) + ')' : '') + '</p></div>' +
            '<div class="row kg-actions"><button type="button" class="btn primary" id="kg-next">' + (pos + 1 < order.length ? S.t('Következő →') : S.t('Eredmény')) + '</button></div>';
          var nx = el.querySelector('#kg-next'); nx.addEventListener('click', function () { pos++; ask(); }); nx.focus();
        });
      });
    }
    function finish() {
      var max = ROUND * 500, r = saveBest('erveles', score);
      el.innerHTML = head(S.t('🧩 Érvelési hiba felismerő')) + '<div class="kg-final"><div class="kg-big">' + pts(score) + '</div><p>' + S.t('a {n} lehetségesből', { n: pts(max) }) + (r.isNew ? S.t(' – <b>új egyéni csúcs!</b>') : S.t(' · legjobb: ') + pts(r.best)) + '</p>' +
        '<p>' + (score >= max * 0.8 ? S.t('Kiváló! Ezeket a hibákat most már a vitákban is észreveszed. 🏅') : score >= max * 0.5 ? S.t('Jó úton jársz! Egy új kör más példákat is hoz.') : S.t('Olvasd át a lecke érvelési hibáit, és próbáld újra!')) + '</p>' +
        S.t('<button type="button" class="btn primary" id="kg-again">↻ Új kör</button></div>');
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
      tab: S.t('✂️ Levágott tengely'), claim: S.t('„A B szolgáltatóval sokkal elégedettebbek az ügyfelek!”'),
      help: S.t('Két kitalált mobilszolgáltató ügyfél-elégedettsége: **A: 71%**, **B: 74%**. A függőleges tengely most 70-nél kezdődik. Húzd a csúszkát, amíg a tengely **nullától** nem indul!'),
      label: S.t('A függőleges tengely kezdete'), min: 0, max: 70, val: 70, step: 1, unit: '%',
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
        g += bar(110, a, 'kg-bar2', S.t('A szolgáltató')) + bar(220, b, 'kg-bar', S.t('B szolgáltató'));
        var ratio = (b - v) / (a - v);
        return { svg: g, read: S.t('A grafikonon B oszlopa <b>') + S.fmt(ratio, 2) + S.t('-szer</b> olyan magas, mint A-é. A valódi arány: 74 / 71 = <b>') + S.fmt(b / a, 2) + S.t('</b> (3 százalékpont különbség).') };
      },
      done: S.t('Nullától induló tengelyen a két oszlop szinte egyforma: a különbség valódi, de kicsi. Oszlopdiagramnál a tengelynek mindig nullától kell indulnia, mert az oszlop **hossza** hordozza az értéket.')
    },
    ido: {
      tab: S.t('📅 Egyenetlen időtengely'), claim: S.t('„Drámaian lelassult a növekedés!”'),
      help: S.t('Egy kitalált fa magassága (cm) az évek során: 2000-ben 10, 2010-ben 20, 2020-ban 30, majd 2022-ben 32, 2023-ban 33, 2024-ben 34. A vízszintes tengelyen **minden pont egyforma távolságra** van – pedig az évek nem. Húzd a csúszkát a **valódi időskála** felé!'),
      label: S.t('Időtengely: egyenletes lépések → valódi évek'), min: 0, max: 100, val: 0, step: 5, unit: '%',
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
        return { svg: g, read: t < 1 ? S.t('Egyenletes lépéseknél az első szakaszokon 10 cm/lépés, a végén 1 cm/lépés – mintha lelassult volna.') : S.t('Valódi időskálán: végig <b>1 cm/év</b> – a növekedés egyáltalán nem lassult le!') };
      },
      done: S.t('Valódi időskálán egyenes vonal: a fa évente végig kb. 1 cm-t nőtt. A „lassulást” csak az okozta, hogy 10 éves és 1 éves lépések ugyanakkora helyet kaptak.')
    },
    terulet: {
      tab: S.t('⬛ Terület-trükk'), claim: S.t('„B ország négyszer annyi szemetet termel!”'),
      help: S.t('Egy kitalált adat: A ország évente **1 millió tonna**, B ország **2 millió tonna** hulladékot termel. A rajzoló a kétszer nagyobb értékhez **kétszer szélesebb és kétszer magasabb** négyzetet rajzolt. Húzd a csúszkát, amíg a négyzetek **területe** aránylik az adatokhoz!'),
      label: S.t('Méretezés: oldalhossz ∝ érték → terület ∝ érték'), min: 0, max: 100, val: 0, step: 5, unit: '%',
      fixed: function (v) { return v === 100; },
      draw: function (v) {
        var e = 1 - 0.5 * v / 100, base = 70, sA = base, sB = base * Math.pow(2, e), yb = H - PB;
        var g = '<line class="kg-axis" x1="20" x2="' + (W - 20) + '" y1="' + yb + '" y2="' + yb + '"/>' +
          '<rect class="kg-bar2" x="60" y="' + (yb - sA).toFixed(1) + '" width="' + sA + '" height="' + sA + '" rx="4"/>' +
          '<rect class="kg-bar" x="180" y="' + (yb - sB).toFixed(1) + '" width="' + sB.toFixed(1) + '" height="' + sB.toFixed(1) + '" rx="4"/>' +
          '<text class="kg-ax" x="' + (60 + sA / 2) + '" y="' + (yb + 18) + S.t('" text-anchor="middle">A: 1 millió t</text>') +
          '<text class="kg-ax" x="' + (180 + sB / 2).toFixed(1) + '" y="' + (yb + 18) + S.t('" text-anchor="middle">B: 2 millió t</text>');
        var ar = Math.pow(2, 2 * e);
        return { svg: g, read: S.t('B négyzetének területe <b>') + S.fmt(ar, 2) + S.t('-szerese</b> A-énak. Az adatok aránya: <b>2</b>.') };
      },
      done: S.t('Most a terület aránya 2 – ahogy az adatoké is. Az oldalhossz ehhez csak √2 ≈ 1,41-szeres. A szem a **területet** érzékeli, ezért a „kétszer nagyobb oldal” négyszeresnek látszik.')
    }
  };

  S.addWidget('kg-grafikon', function (el) {
    var keys = Object.keys(CHARTS), cur = keys[0], vals = {}, fixedSet = {};
    keys.forEach(function (k) { vals[k] = CHARTS[k].val; });
    function paint() {
      var c = CHARTS[cur];
      el.innerHTML = head(S.t('📊 Félrevezető grafikon javító'), S.t('Három kitalált, félrevezető grafikon. A csúszkával **hozd helyre** mindegyiket!')) +
        '<div class="chips kg-tabs" role="tablist">' + keys.map(function (k) { return '<button type="button" role="tab" class="chip' + (k === cur ? ' on' : '') + '" aria-selected="' + (k === cur) + '" data-k="' + k + '">' + (fixedSet[k] ? '✔ ' : '') + esc(CHARTS[k].tab) + '</button>'; }).join('') + '</div>' +
        '<p class="kg-claim">📣 ' + esc(c.claim) + '</p><p class="w-help">' + S.inline(c.help) + '</p>' +
        '<svg class="kg-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagram"></svg>' +
        '<label class="kg-slider"><span>' + esc(c.label) + ': <b class="kg-sv"></b></span><input type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + vals[cur] + '"></label>' +
        '<p class="kg-read" aria-live="polite"></p><div class="kg-res"></div>' +
        S.t('<p class="muted kg-score">Helyrehozva: ') + Object.keys(fixedSet).length + ' / ' + keys.length + ' · ⭐ ' + pts(Object.keys(fixedSet).length * 1000) + '</p>';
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
      el.querySelector('.kg-res').innerHTML = ok ? S.t('<div class="note kg-good"><b class="t">✔ Helyrehozva! +1000 pont</b><p>') + S.inline(c.done) + '</p></div>' : '';
      if (ok && !fixedSet[cur]) {
        fixedSet[cur] = 1;
        var n = Object.keys(fixedSet).length; saveBest('grafikon', n * 1000);
        var tab = el.querySelector('.kg-tabs [data-k="' + cur + '"]'); if (tab) tab.textContent = '✔ ' + c.tab;
        el.querySelector('.kg-score').textContent = S.t('Helyrehozva: ') + n + ' / ' + Object.keys(CHARTS).length + ' · ⭐ ' + pts(n * 1000) + (n === Object.keys(CHARTS).length ? S.t(' – mindhármat megjavítottad! 🏅') : '');
      }
    }
    paint();
  });

  /* ================= 4. Reklámtrükk-vadász ================= */
  /* Szegmens: szöveg = semleges; [szöveg, trükk neve, magyarázat, 'small'?] = trükk. */
  var ADS = [
    { t: S.t('🎧 Webshop – fejhallgató'), s: [S.t('SzuperHang X vezeték nélküli fejhallgató'), ' ', [S.t('Eredeti ár: 39 990 Ft'), S.t('Áthúzott horgonyár'), S.t('Tényleg ennyibe került? Szabály szerint a „korábbi ár” az akciót megelőző 30 nap legalacsonyabb ára kell legyen.')], ' ', S.t('Most: 19 990 Ft'), ' ', [S.t('⏰ Az ajánlat lejár: 09:59'), S.t('Hamis sürgetés'), S.t('Ha a visszaszámláló minden frissítéskor újraindul, csak nyomásgyakorlás.')], ' ', [S.t('🔥 1243-an nézik most!'), S.t('Társadalmi bizonyíték'), S.t('Ellenőrizhetetlen szám, azt sugallja: „mindenki ezt akarja”.')], ' ', S.t('Bluetooth, 30 óra üzemidő.'), ' ', [S.t('Már csak 2 db raktáron!'), S.t('Szűkösség'), S.t('Gyors döntésre sürget, hogy ne hasonlítsd össze más ajánlatokkal.')]] },
    { t: S.t('💪 Edzőterem'), s: [S.t('Edzőbérlet'), ' ', [S.t('havi 4990 Ft-tól*'), S.t('„-tól” ár csillaggal'), S.t('A legolcsóbb, feltételekhez kötött változat ára.')], ' – ', S.t('modern gépek, öltöző, szauna.'), ' ', [S.t('*12 hónapos hűségidővel; az első hónap után havi 14 990 Ft.'), S.t('Apró betű'), S.t('A valódi ár csak a kis betűből derül ki.'), 'small']] },
    { t: S.t('📱 Influenszer-poszt'), s: ['@LiliStilus:', ' ', S.t('Imádom ezt az új arckrémet,'), ' ', S.t('a bőröm sosem volt ilyen szép! 😍'), ' ', [S.t('#hála #love #glow #nyár #bőrápolás #ad'), S.t('Rejtett, angol nyelvű jelölés'), S.t('A fizetett tartalmat magyarul (#reklám, #hirdetés) és a bejegyzés elején kell jelölni; a sok hashtag közé rejtett angol „#ad” nem elég.')], ' ', [S.t('Kuponkód: LILI20'), S.t('Kuponkód – ellenszolgáltatás jele'), S.t('A kuponkód jutalékra utal: ez reklám. A kuponkód önmagában nem jelölés.')]] },
    { t: S.t('🍃 Étrend-kiegészítő'), s: [S.t('VitaMax kapszula'), ' – ', [S.t('klinikailag igazolt hatás'), S.t('Homályos tudományos állítás'), S.t('Melyik vizsgálat? Hány emberen? Ki fizette?')], ', ', [S.t('100% természetes, ezért teljesen biztonságos'), S.t('Természetességre hivatkozás'), S.t('A természetes nem jelenti, hogy biztonságos.')], '. ', [S.t('Orvosok ajánlják!'), S.t('Névtelen tekintély'), S.t('Melyik orvosok? A reklámban gyakran fehér köpenyes színész szerepel.')], ' ', S.t('60 kapszula, napi 2 db.')] },
    { t: S.t('🎬 Filmes előfizetés'), s: ['FilmFolyam', ' – ', [S.t('30 nap INGYEN!'), S.t('Ingyenes próbaidő, kártyaadattal'), S.t('Bankkártyát kérnek, a próbaidő után automatikusan fizetős előfizetés indul.')], ' ', S.t('Több ezer film és sorozat.'), ' ', [S.t('A próbaidő végén az előfizetés automatikusan havi 3490 Ft-tal folytatódik, ha nem mondod le.'), S.t('Apró betű'), S.t('Ha elfelejted lemondani, fizetsz.'), 'small']] },
    { t: S.t('🍿 Mozi büfé'), s: [S.t('Pattogatott kukorica:'), ' ', S.t('kicsi 990 Ft'), ' · ', [S.t('közepes 1890 Ft'), S.t('Csali ár (decoy)'), S.t('A közepes azért van ott, hogy a nagy „szinte ugyanannyiért” jó vételnek tűnjön.')], ' · ', S.t('nagy 1990 Ft'), ' ', [S.t('⭐ A legtöbben ezt választják!'), S.t('Társadalmi bizonyíték'), S.t('Mások választása nem mond semmit arról, neked mennyi kell.')]] },
    { t: S.t('🧥 Kirakatplakát'), s: [[S.t('AKÁR 70% kedvezmény'), S.t('„Akár”'), S.t('A legnagyobb kedvezmény – lehet, hogy csak egy-két terméken.')], ' ', S.t('a téli kabátokra!'), ' ', [S.t('Csak ma!'), S.t('Hamis sürgetés'), S.t('Ha minden nap „csak ma” van, az csak nyomás.')], ' ', S.t('Nyitva: 9–20 óráig.')] },
    { t: S.t('💧 Ásványvíz'), s: [S.t('ÖkoTiszta ásványvíz'), ' – ', [S.t('környezetbarát palack'), S.t('Homályos „zöld” állítás (zöldre mosás)'), S.t('Pontosan mitől környezetbarát? Újrahasznosított anyag? Mennyi?')], ', ', S.t('1,5 literes kiszerelés.'), ' ', [S.t('Vásárlóink 97%-a elégedett!'), S.t('Ellenőrizhetetlen statisztika'), S.t('Kit kérdeztek, hány embert, hogyan? Lehet, hogy 30 embert a saját oldalukon.')], ' ', S.t('Kapható a nagyobb üzletekben.')] },
    { t: S.t('📶 Mobilszolgáltató'), s: [[S.t('0 Ft-os okostelefon!'), S.t('„Ingyenes” csali'), S.t('A telefon ára a drágább, hűségidős havidíjba van beépítve.')], ' ', S.t('Válaszd a Prémium csomagot!'), ' ', S.t('Korlátlan beszélgetés.'), ' ', [S.t('24 hónapos szerződéssel, havi 11 990 Ft díjjal.'), S.t('Apró betű'), S.t('Két év alatt ez 287 760 Ft – a telefon tehát egyáltalán nem ingyenes.'), 'small']] }
  ];

  S.addWidget('kg-reklam', function (el) {
    var order = shuffle(ADS.map(function (x, i) { return i; })), pos = 0, total = 0, MAX = 0;
    ADS.forEach(function (a) { MAX += 200 * a.s.filter(function (x) { return typeof x !== 'string'; }).length; });
    function paint() {
      if (pos >= order.length) return finish();
      var ad = ADS[order[pos]], checked = false;
      el.innerHTML = head(S.t('🏷️ Reklámtrükk-vadász'), S.t('Kattints a hirdetés **trükkös részeire** (újabb kattintás visszavonja), majd ellenőrizd! Találatonként +200, téves jelölésért −100 pont. Minden hirdetés **kitalált**.')) +
        '<div class="kg-top"><span class="chip">' + (pos + 1) + ' / ' + order.length + '</span><span class="chip">⭐ ' + pts(total) + '</span></div>' +
        '<div class="kg-ad"><div class="kg-kind">' + esc(ad.t) + '</div><div class="kg-adtext">' + ad.s.map(function (s, i) { return segHtml(s, i); }).join('') + '</div></div>' +
        S.t('<div class="row kg-actions"><button type="button" class="btn primary" id="kg-check">Ellenőrzés</button></div><div class="kg-res" aria-live="polite"></div>');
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
        el.querySelector('.kg-res').innerHTML = '<div class="note ' + (found === list.length && !wrong ? 'kg-good' : 'warn') + '"><b class="t">' + found + ' / ' + list.length + S.t(' trükk megtalálva · +') + pts(score) + '</b><ul class="kg-why">' + list.join('') + '</ul>' +
          (wrong ? S.t('<p class="muted">Áthúzva: ') + wrong + S.t(' rész, amely nem trükk (−100 pont/db).</p>') : '') + '</div>';
        var b = el.querySelector('#kg-check'); b.textContent = pos + 1 < order.length ? S.t('Következő hirdetés →') : S.t('Eredmény'); b.focus();
      });
    }
    function finish() {
      var r = saveBest('reklam', total);
      el.innerHTML = head(S.t('🏷️ Reklámtrükk-vadász')) + '<div class="kg-final"><div class="kg-big">' + pts(total) + '</div><p>' + S.t('a {n} lehetségesből', { n: pts(MAX) }) + (r.isNew ? S.t(' – <b>új egyéni csúcs!</b>') : S.t(' · legjobb: ') + pts(r.best)) + '</p>' +
        '<p>' + (total >= MAX * 0.8 ? S.t('Téged nem lehet egykönnyen átverni! 🏅') : S.t('A következő vásárlásnál figyeld meg, hány trükköt látsz!')) + '</p>' +
        S.t('<button type="button" class="btn primary" id="kg-again">↻ Újra</button></div>');
      el.querySelector('#kg-again').addEventListener('click', function () { order = shuffle(order); pos = 0; total = 0; paint(); });
    }
    paint();
  });

  /* ================= Saját oldal: #/kritikus ================= */
  var TOOLS = [['kg-alhir', '🔎', S.t('Álhír-felismerő'), NEWS.length + S.t(' kitalált cikk és poszt'), 'alhir'],
    ['kg-erveles', '🧩', S.t('Érvelési hibák'), ARG.length + S.t(' példa, körönként ') + ROUND, 'erveles'],
    ['kg-grafikon', '📊', S.t('Grafikonjavító'), S.t('Csúszkával helyrehozható diagramok'), 'grafikon'],
    ['kg-reklam', '🏷️', S.t('Reklámtrükk-vadász'), ADS.length + S.t(' kitalált hirdetés'), 'reklam']];
  S.addRoute('kritikus', {
    title: S.t('Kritikus gondolkodás műhely'), nav: '',
    page: function (main, rest) {
      var cur = TOOLS.filter(function (t) { return t[0] === 'kg-' + (rest && rest[0]); })[0] || TOOLS[0];
      var best = S.store.get('kritikus.best', {}) || {};
      main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><span>Kritikus gondolkodás műhely</span></nav>') +
        S.t('<h1>🔍 Kritikus gondolkodás műhely</h1><p class="lead">Álhírek, érvelési hibák, félrevezető grafikonok és reklámtrükkök – gyakorold a felismerésüket! A háttérhez lásd a <a href="#/tantargy/kritikus">Kritikus gondolkodás</a> tantárgy leckéit.</p>') +
        '<div class="kg-tools">' + TOOLS.map(function (t) {
          return '<a class="card kg-tool' + (t === cur ? ' on' : '') + '" href="#/kritikus/' + t[0].slice(3) + '"' + (t === cur ? ' aria-current="page"' : '') + '><span class="kg-ico">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + esc(t[3]) + '</small>' +
            (best[t[4]] ? '<small class="kg-best">🏆 ' + pts(best[t[4]]) + '</small>' : '') + '</a>';
        }).join('') + '</div>' +
        '<div class="widget card" id="kg-host"></div>';
      try { S.widgets[cur[0]](main.querySelector('#kg-host'), {}); }
      catch (e) { main.querySelector('#kg-host').innerHTML = S.t('<p class="muted">Hiba az interaktív elem betöltésekor.</p>'); if (window.console) console.error(e); }
    }
  });
})();
