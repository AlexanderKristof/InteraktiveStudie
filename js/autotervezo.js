/* MiTudi – 🚗 Autótervező műhely (oktatási, egyszerűsített modell).
 * Önálló oldal: #/autotervezo  (1. rész: karosszéria, alváz, tengelytáv, kerék, gumi, fék),
 *   #/autotervezo/aero (2. rész: aerodinamika), #/autotervezo/motor (3. rész: motor és villanyhajtás) – ugyanazt a két autót alakítják.
 * Két külön autó, külön állapottal: „🛣 Közúti (forgalomba helyezhető)” és „🏁 Csak pályára”.
 * Minden választásnál: mi a különbség, előny / hátrány (szerelés, teljesítmény, kopás, ár), és az autó mutatói
 * azonnal frissülnek (előtte/utána nyíllal). A régi mentésekben nincs motor/aero adat: a load() a gyári alapmotorral
 * (1,4 l turbó soros 4, ~110 kW) és aero elemek nélkül tölti fel. A 4. (váltó) és 5. (motorprogramozás) rész a PARTS tömbben „hamarosan”.
 * A számok kitalált, átlagos autókra vonatkozó, REÁLIS TARTOMÁNYÚ becslések: az irányok és arányok a valóságot
 * követik, a pontos értékek típusonként eltérnek. Valós márka- és típusnevek szándékosan nincsenek. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function T(x, v) { return S.t(x, v); }
  var G = 9.81, RHO = 1.2; /* m/s², levegősűrűség kg/m³ */
  var DRIVER = 75; /* vezető 75 kg */
  var LABOR = 22000; /* műhelyóradíj, Ft/óra (2026, átlagos független szerviz) */

  /* ======================================================================
   * Adatok
   * ====================================================================== */
  /* Karosszériák. m: tömeg kerék, gumi és fék NÉLKÜL (menetkész, alapmotorral, kg); wb: tengelytáv (cm); ride: hasmagasság (mm);
   * A: homlokfelület (m²); cd: légellenállási tényező (alap); h: tömegközéppont magassága (mm); wf: tömeg elöl (arány);
   * tr: nyomtáv (m); dt: gumi külső átmérője (mm); price: ár kerék/gumi/fék nélkül (Ft); cf: kényelem-alap (0–10); ov: túlnyúlás elöl/hátul (cm) */
  var BODIES = [
    { id: 'ferde', ico: '🚗', n: T('Városi ferdehátú'), s: T('Kicsi, fordulékony, olcsó'), m: 1030, wb: 255, ride: 140, A: 2.15, cd: 0.31, h: 540, wf: 0.61, tr: 1.52, dt: 620, price: 7200000, cf: 6, ov: [85, 65],
      pro: [T('Kis tömeg és ár, könnyű parkolni'), T('Rövid tengelytáv → kis fordulókör'), T('Nagy csomagtérajtó, praktikus')],
      con: [T('Kisebb belső tér és csomagtér'), T('Hosszú úton zajosabb, rázósabb'), T('A levágott far miatt nem a legjobb Cd')],
      out: [[-85, 34], [-87, 58], [-78, 75], [-40, 82], [5, 90], [60, 140], ['R', -30, 146], ['R', 28, 136], ['R', 56, 114], ['R', 64, 84], ['R', 63, 34]],
      win: [[12, 94], [60, 135], ['R', -30, 141], ['R', 24, 131], ['R', 42, 106]] },
    { id: 'szedan', ico: '🚘', n: T('Szedán (lépcsőshátú)'), s: T('Csendes, kényelmes, jó Cd'), m: 1200, wb: 275, ride: 135, A: 2.20, cd: 0.27, h: 520, wf: 0.58, tr: 1.56, dt: 650, price: 9300000, cf: 7.5, ov: [90, 105],
      pro: [T('Áramvonalas: kis légellenállás, autópályán takarékos'), T('Merev, zárt utastér: csendes'), T('Hosszú tengelytáv: nyugodt egyenesfutás')],
      con: [T('Nehezebb és drágább, mint a ferdehátú'), T('Kisebb csomagtér-nyílás'), T('Nagyobb fordulókör')],
      out: [[-90, 36], [-92, 58], [-84, 74], [-40, 82], [20, 88], [80, 138], ['R', -30, 145], ['R', 25, 138], ['R', 60, 100], ['R', 95, 98], ['R', 105, 88], ['R', 104, 36]],
      win: [[28, 92], [80, 134], ['R', -30, 140], ['R', 22, 134], ['R', 50, 104]] },
    { id: 'kombi', ico: '🚙', n: T('Kombi'), s: T('Nagy csomagtér, családi'), m: 1260, wb: 275, ride: 140, A: 2.25, cd: 0.29, h: 535, wf: 0.56, tr: 1.56, dt: 650, price: 9900000, cf: 7.5, ov: [90, 110],
      pro: [T('Nagy, szögletes csomagtér'), T('Jobb tömegeloszlás (több tömeg hátul)'), T('A hosszú tető a légáramlásnak sem rossz')],
      con: [T('Nehezebb a szedánnál'), T('A nagy hátsó tér zúghat (dobhatás)'), T('Hosszabb, nehezebb parkolni')],
      out: [[-90, 36], [-92, 58], [-84, 74], [-40, 82], [20, 88], [80, 139], ['R', -5, 147], ['R', 95, 144], ['R', 108, 125], ['R', 110, 85], ['R', 108, 36]],
      win: [[28, 92], [80, 135], ['R', -5, 142], ['R', 92, 139], ['R', 100, 104]] },
    { id: 'kupe', ico: '🏎️', n: T('Kupé'), s: T('Alacsony, sportos'), m: 1160, wb: 262, ride: 120, A: 2.00, cd: 0.29, h: 480, wf: 0.55, tr: 1.56, dt: 640, price: 10800000, cf: 5.5, ov: [88, 85],
      pro: [T('Alacsony tömegközéppont: jobb kanyarstabilitás'), T('Kis homlokfelület'), T('Két ajtó: merevebb karosszéria')],
      con: [T('Kicsi hátsó ülés, nehéz beszállni'), T('Rosszabb kilátás hátra'), T('Drágább, a biztosítás is')],
      out: [[-88, 34], [-90, 55], [-82, 70], [-40, 78], [15, 84], [90, 130], ['R', -45, 135], ['R', 30, 118], ['R', 75, 95], ['R', 85, 82], ['R', 84, 34]],
      win: [[22, 86], [88, 126], ['R', -45, 130], ['R', 26, 115], ['R', 50, 98]] },
    { id: 'suv', ico: '🚐', n: T('SUV (szabadidő-autó)'), s: T('Magas, tágas, nehéz'), m: 1420, wb: 268, ride: 190, A: 2.65, cd: 0.34, h: 640, wf: 0.57, tr: 1.60, dt: 720, price: 11800000, cf: 7, ov: [92, 88],
      pro: [T('Magas üléspozíció, könnyű beszállás'), T('Nagy hasmagasság: földút, padka, kátyú'), T('Tágas belső tér')],
      con: [T('Magas tömegközéppont: többet dől, hamarabb csúszik'), T('Nagy homlokfelület: többet fogyaszt'), T('Nehéz: hosszabb féktáv, gyorsabb fékkopás')],
      out: [[-92, 45], [-95, 70], [-88, 92], [-45, 100], [10, 106], [60, 158], ['R', -10, 165], ['R', 70, 160], ['R', 86, 140], ['R', 88, 100], ['R', 86, 45]],
      win: [[18, 110], [60, 153], ['R', -10, 160], ['R', 68, 155], ['R', 78, 118]] },
    { id: 'roadster', ico: '🛻', n: T('Roadster (nyitott, kétüléses)'), s: T('Könnyű, élményautó'), m: 990, wb: 232, ride: 120, A: 1.90, cd: 0.35, h: 450, wf: 0.51, tr: 1.50, dt: 600, price: 11200000, cf: 5, ov: [80, 62],
      pro: [T('Nagyon könnyű, alacsony, jó tömegeloszlás'), T('Rövid tengelytáv: fürge'), T('Nyitott tető: élmény')],
      con: [T('Tető nélkül kevésbé merev a karosszéria'), T('Nyitva nagy a légellenállás és a zaj'), T('Borulásvédelem: bukókeret kell')],
      out: [[-80, 32], [-82, 52], [-74, 66], [-35, 74], [40, 80], [70, 112], [80, 112], [72, 84], ['R', -40, 84], ['R', -30, 102], ['R', -22, 102], ['R', -16, 84], ['R', 40, 84], ['R', 60, 78], ['R', 62, 32]],
      win: [[44, 82], [68, 108], [74, 108], [70, 84]] }
  ];
  /* Alváz / szerkezet. biw: a „fehér karosszéria” (a teljes alap tömeg ~28%-a) tömegszorzója; st: csavarómerevség (kNm/°, tető nélkül ×0,6);
   * cr: ütközésvédelem 0–5; fix: egy kisebb koccanás javítása (Ft); price: felár (Ft) */
  var CHASSIS = [
    { id: 'acel', ico: '🔩', n: T('Acél önhordó'), s: T('Olcsó, jól javítható'), biw: 1.00, st: 18, cr: 4, fix: 280000, price: 0, cor: 2,
      pro: [T('Olcsó, sorozatgyártásra kitalálva'), T('Bármelyik karosszériás meg tudja javítani'), T('Kiszámítható gyűrődő zónák')],
      con: [T('A legnehezebb'), T('Rozsdásodhat, ha sérül a horganyzás / festék')], sz: T('Ponthegesztés, ragasztás; javításnál húzópad, sima hegesztés.') },
    { id: 'nsza', ico: '🧲', n: T('Nagy szilárdságú acél'), s: T('Könnyebb, biztonságosabb'), biw: 0.82, st: 24, cr: 5, fix: 380000, price: 450000, cor: 2,
      pro: [T('Kb. 15–20% tömegcsökkenés a karosszérián'), T('Erős utascella, jó ütközésvédelem'), T('Merevebb: pontosabb futómű')],
      con: [T('Nem szabad melegíteni / egyengetni: a sérült elemet cserélni kell'), T('Speciális hegesztés, drágább javítás')], sz: T('Egyes elemek csak gyári eljárással (pl. adott hegesztési mód, szegecs) cserélhetők.') },
    { id: 'alu', ico: '🥫', n: T('Alumínium'), s: T('Könnyű, nem rozsdásodik'), biw: 0.62, st: 26, cr: 5, fix: 750000, price: 3500000, cor: 4,
      pro: [T('Kb. 35–40% tömegcsökkenés a karosszérián'), T('Nem rozsdásodik vörös rozsdával'), T('Jó energiaelnyelés ütközéskor')],
      con: [T('Drága anyag és gyártás'), T('Javítás csak külön alumíniumműhelyben (szennyeződés, galvánkorrózió acéllal)'), T('Fáradásra érzékenyebb')], sz: T('Szegecselés, ragasztás; acélszerszám nem érhet hozzá (vasszennyeződés → korrózió).') },
    { id: 'cso', ico: '🕸️', n: T('Csővázas (pályára)'), s: T('Merev, könnyű, egyedi'), biw: 0.55, st: 32, cr: 1, fix: 220000, price: 4000000, cor: 3, track: true,
      pro: [T('Nagyon merev és könnyű, ha jól háromszögelt'), T('Hegesztéssel olcsón javítható'), T('A ketrec a váz része: jó borulásvédelem')],
      con: [T('Nincs gyűrődő zóna: közúti ütközésvédelem gyenge'), T('Zajos, nincs hang- és hőszigetelés'), T('Egyedi gyártás, sok munkaóra')], sz: T('Hegesztett acélcsövek (pl. krómmolibdén), a burkolat csavarozott műanyag/kompozit.') },
    { id: 'szen', ico: '⬛', n: T('Szénszálas monocoque'), s: T('A legkönnyebb és legmerevebb'), biw: 0.45, st: 40, cr: 5, fix: 3000000, price: 25000000, cor: 5,
      pro: [T('A legkisebb tömeg, a legnagyobb merevség'), T('Kiváló ütközésvédelem (energiaelnyelő szerkezettel)'), T('Nem korrodál')],
      con: [T('Nagyon drága (kézi rétegezés, autokláv)'), T('Sérülés után gyakran nem javítható, csak cserélhető'), T('Rejtett (belső) repedés: ultrahangos vizsgálat kell')], sz: T('Javításhoz gyártói szakműhely; a sérült rész röntgen/ultrahang vizsgálata.') }
  ];
  /* Karosszériaelemek (ajtók, motorháztető, sárvédők, tető – kb. az alap tömeg 7%-a). f: tömegszorzó */
  var PANELS = [
    { id: 'acel', ico: '🔩', n: T('Acél elemek'), s: T('Olcsó, javítható'), f: 1.0, price: 0, cor: 2,
      pro: [T('Olcsó, könnyen kalapálható, fényezhető'), T('Jó horpadásállóság')], con: [T('Nehéz'), T('Rozsdásodhat')] },
    { id: 'alu', ico: '🥫', n: T('Alumínium elemek'), s: T('Könnyebb, nem rozsdásodik'), f: 0.62, price: 900000, cor: 4,
      pro: [T('Kb. 40% könnyebb elemek'), T('Alacsonyabb tömegközéppont (könnyebb tető, motorháztető)')], con: [T('Drágább, nehezebb horpadást javítani'), T('Könnyebben horpad')] },
    { id: 'komp', ico: '🧪', n: T('Műanyag / kompozit'), s: T('A legkönnyebb, nem horpad'), f: 0.55, price: 1600000, cor: 5,
      pro: [T('A legkönnyebb, nem horpad, nem rozsdásodik'), T('Bonyolult formák is olcsón kivitelezhetők (sajtolt műanyag)')], con: [T('Ütéskor reped, törik: inkább csere, mint javítás'), T('Zajosabb (kevésbé csillapít)'), T('Hőre (pl. kipufogó közelében) érzékeny')] }
  ];
  /* Alsó burkolat. dm: tömeg (kg); dcd: Cd-változás; cool: fékhűtés (retenció) módosító */
  var UNDER = [
    { id: 'teljes', ico: '🟫', n: T('Teljesen leburkolt'), s: T('Sima has, kisebb Cd'), dm: 10, dcd: -0.012, price: 180000, cool: -0.01,
      pro: [T('Kisebb légellenállás (sima has): kisebb fogyasztás autópályán'), T('Védi az alvázat a sótól, kőfelverődéstől'), T('Halkabb')],
      con: [T('Szervizkor le kell szerelni (több munkaóra)'), T('Hő reked meg alatta (kipufogó, fék, váltó) – szellőzőnyílás kell'), T('Padkán, havon letörhet')] },
    { id: 'reszben', ico: '▤', n: T('Részben burkolt'), s: T('Motor alatt védőlemez'), dm: 5, dcd: 0, price: 60000, cool: 0,
      pro: [T('A motor és a váltó védett'), T('Könnyen hozzáférhető alváz')], con: [T('Hátul örvénylik a levegő'), T('Közepes Cd')] },
    { id: 'nyitott', ico: '🔧', n: T('Szabadon hagyva'), s: T('Könnyű szerelni, jól hűl'), dm: 0, dcd: 0.015, price: 0, cool: 0.015,
      pro: [T('A legkönnyebb és legolcsóbb'), T('Minden azonnal hozzáférhető'), T('Jól szellőzik: fék, kipufogó jobban hűl')],
      con: [T('Nagyobb légellenállás és zaj'), T('Só, víz, kő közvetlenül éri az alvázat → korrózió'), T('Örvények a kerekek mögött')] }
  ];
  var CAGES = [
    { id: 'nincs', ico: '—', n: T('Nincs'), s: T('Gyári állapot'), dm: 0, dst: 0, price: 0, pro: [T('Könnyű beszállni, kényelmes')], con: [T('Pályán borulásnál nincs külön védelem')] },
    { id: 'kered', ico: '⛑️', n: T('Bukókeret (félketrec)'), s: T('Csavarozott, hátsó rész'), dm: 20, dst: 3, price: 650000,
      pro: [T('Borulásvédelem pályanapon'), T('Kicsit merevebb kaszni'), T('Csavarozva visszaszerelhető')], con: [T('+20 kg magasan'), T('Hátsó ülés részben elvész')] },
    { id: 'ketrec', ico: '🛡️', n: T('Hegesztett bukóketrec'), s: T('Versenyautókhoz'), dm: 48, dst: 12, price: 1900000, track: true,
      pro: [T('A legjobb borulás- és oldalvédelem'), T('Sokkal merevebb karosszéria'), T('Sok versenysorozatban kötelező')],
      con: [T('+48 kg, magasabb tömegközéppont'), T('Nehéz beszállni; közúton párnázás nélkül fejsérülést okozhat'), T('Közúti használathoz külön jóváhagyás kellhet')] }
  ];
  /* Felnik. m17: tömeg 17"-ban (kg/db); p17: ár 17"-ban (Ft/db); clr: plusz hely a fék körül (mm) */
  var WHEELS = [
    { id: 'acel', ico: '⚙️', n: T('Acél lemezfelni'), s: T('Olcsó, téli kerékhez'), m17: 11.0, p17: 18000, clr: -10, col: '#374151', max: 17,
      pro: [T('Olcsó, kibírja a kátyút: hajlik, nem reped'), T('Egyengethető, téli (sózott) útra ideális')], con: [T('A legnehezebb: nagy rugózatlan tömeg'), T('Rosszabb fékhűtés (zárt felület)'), T('Ritka 17" fölött, nagy féknek kevés a hely')] },
    { id: 'ontott', ico: '✳️', n: T('Öntött alumínium'), s: T('A „sima” alufelni'), m17: 9.3, p17: 60000, clr: 0, col: '#cbd5e1',
      pro: [T('Könnyebb az acélnál, jobb fékhűtés'), T('Sokféle forma, elfogadható ár')], con: [T('Kátyúban megrepedhet (főleg alacsony profillal)'), T('Sózott úton a festése sérülékeny')] },
    { id: 'kovacs', ico: '💠', n: T('Kovácsolt alumínium'), s: T('Erős és könnyű'), m17: 7.6, p17: 220000, clr: 3, col: '#e5e7eb',
      pro: [T('Kb. 20% könnyebb az öntöttnél, és erősebb'), T('Vékony küllők: jobb fékhűtés')], con: [T('Sokkal drágább'), T('Sérülés után nem javítható biztonságosan')] },
    { id: 'magn', ico: '🥉', n: T('Magnézium'), s: T('Versenyfelni, nagyon könnyű'), m17: 6.4, p17: 480000, clr: 3, col: '#b08d57',
      pro: [T('Nagyon könnyű: kisebb rugózatlan és forgó tömeg'), T('Gyorsabb gyorsulás, jobb úttartás bukkanón')], con: [T('Sóra, vízre érzékeny (korrózió): rendszeres felületvédelem'), T('Drága, időnként repedésvizsgálat kell'), T('Télen nem ajánlott')] },
    { id: 'szen', ico: '⬛', n: T('Szénszálas'), s: T('A legkönnyebb, a legdrágább'), m17: 5.4, p17: 1300000, clr: 0, col: '#111827',
      pro: [T('A legkisebb tömeg: a legjobb gyorsulás és rugózás'), T('Nagyon merev')], con: [T('Rendkívül drága'), T('Padkán, kátyúban reped, nem javítható'), T('Nagy fékhőre érzékeny (hővédő bevonat kell)')] }
  ];
  /* Gumik. mu: tapadási tényező (meleg, száraz); crr: gördülési ellenállás; p17: ár 17"-ban (Ft/db); life: élettartam közúton / pályán (km);
   * nz: zaj (dB többlet); cold: tapadás-szorzó hidegen (közúton); m17: tömeg (kg/db) */
  var TIRES = [
    { id: 'nyari', ico: '☀️', n: T('Nyári gumi'), s: T('7 °C fölött a legjobb'), mu: 1.00, crr: 0.0095, p17: 42000, life: [40000, 2500], nz: 0, cold: 1, m17: 9.3,
      pro: [T('Száraz és vizes úton is jó melegben'), T('Kis gördülési ellenállás')], con: [T('Hidegben (7 °C alatt) megkeményedik'), T('Havon, jégen veszélyes')] },
    { id: 'teli', ico: '❄️', n: T('Téli gumi'), s: T('Hidegre, hóra'), mu: 0.82, crr: 0.0115, p17: 46000, life: [35000, 800], nz: 1.5, cold: 1, m17: 10.0,
      pro: [T('Puha keverék és sok lamella: hóban, hidegben tapad'), T('Hóban rövidebb féktáv')], con: [T('Melegben, szárazon hosszabb féktáv, gyorsan kopik'), T('Zajosabb, többet fogyaszt'), T('Pályán túlmelegszik, „kenődik”')] },
    { id: 'negy', ico: '🌦️', n: T('Négyévszakos gumi'), s: T('Kompromisszum'), mu: 0.90, crr: 0.0105, p17: 44000, life: [45000, 1500], nz: 0.8, cold: 1, m17: 9.6,
      pro: [T('Nem kell évente kétszer cserélni'), T('Enyhe télen elfogadható')], con: [T('Nyáron sem és télen sem a legjobb'), T('Sok havon, jégen a téli gumi jobb')] },
    { id: 'felslick', ico: '🏁', n: T('Félslick (utcai versenygumi)'), s: T('Közúton is engedélyezett'), mu: 1.12, crr: 0.0115, p17: 85000, life: [12000, 1200], nz: 2, cold: 0.9, m17: 9.0,
      pro: [T('Nagy tapadás szárazon, pályanapra kitalálva'), T('Van közúti jóváhagyása (jelölése)')], con: [T('Vizes úton rossz (kevés barázda), hidegen gyenge'), T('Gyorsan kopik, drága'), T('Zajos, kemény')] },
    { id: 'slick', ico: '⚫', n: T('Slick (sima versenygumi)'), s: T('Csak pályára!'), mu: 1.30, crr: 0.012, p17: 140000, life: [0, 400], nz: 1, cold: 0.65, m17: 8.2, track: true,
      pro: [T('A legnagyobb tapadás szárazon, üzemi hőmérsékleten'), T('A teljes futófelület érintkezik az aszfalttal')], con: [T('Nincs mintázat: vízen felúszik (aquaplaning)'), T('Közúton tilos, hidegen alig tapad'), T('Néhány száz pálya-km után cserélni kell')] }
  ];
  /* Féktípusok. th: tárcsa vastagsága (mm, 0 = d-től függ); fill: anyagkitöltés; ret: hő-visszamaradás két fékezés között (kisebb = jobb hűlés) */
  var BTYPES = [
    { id: 'tomor', ico: '⭕', n: T('Tömör tárcsa'), s: T('Egyszerű, kis autókra'), fill: 1, ret: 0.77,
      pro: [T('Olcsó, vékony, könnyű kis méretben'), T('Hátra, könnyű autóba elég')], con: [T('Rosszul hűl: ismételt fékezésnél fáradni kezd'), T('Elöl erősebb autóba kevés')] },
    { id: 'hutott', ico: '🌀', n: T('Belső hűtésű tárcsa'), s: T('A mai alapmegoldás elöl'), fill: 0.75, ret: 0.64,
      pro: [T('A két tárcsalap közötti bordák levegőt szivattyúznak: jól hűl'), T('Jól bírja az ismételt fékezést')], con: [T('Vastagabb, nehezebb, mint a tömör'), T('Kicsit drágább')] },
    { id: 'perf', ico: '🧀', n: T('Perforált / hornyolt'), s: T('Sportos, pályára'), fill: 0.72, ret: 0.61,
      pro: [T('A furatok/hornyok elvezetik a gázt, vizet, port: jobb „harapás”'), T('Kicsit jobb hűlés, kisebb tömeg')], con: [T('A furatok körül hajszálrepedés (pályán)'), T('Gyorsabban koptatja a betétet, zajosabb'), T('Drágább')] },
    { id: 'dob', ico: '🥁', n: T('Dobfék (csak hátra)'), s: T('Olcsó, kézifék beépítve'), fill: 1, ret: 0.86, rearOnly: true,
      pro: [T('Olcsó, a kézifék egyszerűen beépíthető'), T('Hosszú élettartam (a pofa lassan kopik)'), T('Zárt: kevés kosz, víz jut bele')], con: [T('Rosszul hűl: melegen a dob tágul, gyengül a fék'), T('Nehezebb a hasonló tárcsánál'), T('Szereléskor rugók, utánállítás – bonyolultabb')] }
  ];
  /* Tárcsaanyagok. rho: sűrűség (g/cm³); c: fajhő (J/kgK, kb.); max: e fölött gyorsan fárad / reped (°C) */
  var BMATS = [
    { id: 'vas', ico: '🔘', n: T('Öntöttvas / acél'), s: T('Olcsó, minden hőfokon fog'), rho: 7.2, c: 460, max: 650,
      pro: [T('Hidegen is azonnal fog'), T('Olcsó, bárhol kapható')], con: [T('Nehéz (nagy rugózatlan tömeg)'), T('650 °C fölött fárad, vetemedhet, reped')] },
    { id: 'cc', ico: '🟡', n: T('Karbon-kerámia'), s: T('Könnyű, hőálló, drága'), rho: 2.45, c: 800, max: 1000,
      pro: [T('Kb. 50–60% könnyebb a vasnál'), T('Nagyon hőálló: alig fárad'), T('Nagyon hosszú élettartam közúton, kevés por')], con: [T('Nagyon drága (millió forintos nagyságrend)'), T('Hidegen, vizesen kicsit gyengébb a harapás'), T('Saját betét kell, ütésre (pl. szerelésnél) érzékeny')] },
    { id: 'szsz', ico: '⚫', n: T('Szén-szén (karbon)'), s: T('Versenyfék, melegen erős'), rho: 1.8, c: 900, max: 1200, track: true,
      pro: [T('A legkönnyebb, 400–1000 °C között kiváló'), T('Nem fárad a legkeményebb pályán sem')], con: [T('Hidegen alig fog: közúton veszélyes!'), T('Levegőn, melegen oxidálódik („ég”): gyorsan fogy'), T('Rendkívül drága')] }
  ];
  /* Féknyereg dugattyúszám. a: hatásos dugattyúfelület (cm²); pa: betétfelület (cm²); m: tömeg (kg); clr: radiális helyigény (mm); p: ár (Ft/db) */
  var PISTONS = {
    1: { n: T('1 dugattyús úszónyereg'), a: 20, pa: 45, m: 3.6, clr: 35, p: 35000, t: 0.8 },
    2: { n: T('2 dugattyús úszónyereg'), a: 26, pa: 55, m: 4.2, clr: 37, p: 55000, t: 0.8 },
    4: { n: T('4 dugattyús fix nyereg'), a: 28, pa: 65, m: 3.0, clr: 40, p: 280000, t: 0.6 },
    6: { n: T('6 dugattyús fix nyereg'), a: 32, pa: 85, m: 3.8, clr: 45, p: 420000, t: 0.6 }
  };
  /* Fékbetétek. mu: súrlódás; lo–hi: üzemi hőablak (°C); cold: hideg szorzó; life: élettartam közúton (km, első tengely);
   * dw: tárcsakoptatás-szorzó; tf: élettartam-szorzó pályán; p: ár (Ft/tengely) */
  var PADS = [
    { id: 'org', ico: '🟤', n: T('Organikus'), s: T('Halk, kíméli a tárcsát'), mu: 0.38, lo: 0, hi: 320, cold: 1, life: 32000, dw: 0.8, tf: 0.03, p: 12000, dust: T('közepes'), noise: T('halk'),
      pro: [T('Halk, puha pedálérzet'), T('Kíméli a tárcsát')], con: [T('Hamar fárad melegen (kb. 300 °C fölött)'), T('Gyorsabban kopik')] },
    { id: 'felfem', ico: '⚙️', n: T('Félfémes'), s: T('Az európai alap'), mu: 0.42, lo: 0, hi: 450, cold: 0.97, life: 38000, dw: 1.2, tf: 0.05, p: 16000, dust: T('sok, sötét'), noise: T('kicsit zajos'),
      pro: [T('Jól bírja a hőt'), T('Jó harapás, olcsó')], con: [T('Sok fekete por a felnin'), T('Jobban koptatja a tárcsát')] },
    { id: 'ker', ico: '⬜', n: T('Kerámia (utcai)'), s: T('Kevés por, hosszú élet'), mu: 0.40, lo: 0, hi: 420, cold: 1, life: 55000, dw: 0.9, tf: 0.05, p: 26000, dust: T('kevés, világos'), noise: T('nagyon halk'),
      pro: [T('Kevés, világos por, nagyon halk'), T('Hosszú élettartam')], con: [T('Drágább'), T('Pályán nem elég hőálló')] },
    { id: 'verseny', ico: '🔥', n: T('Versenybetét'), s: T('Pályára, melegen'), mu: 0.50, lo: 180, hi: 700, cold: 0.72, life: 12000, dw: 2.0, tf: 0.15, p: 85000, dust: T('nagyon sok'), noise: T('csikorog'),
      pro: [T('Nagyon erős és hőálló (kb. 700 °C-ig)'), T('Nem fárad a pályán')], con: [T('Hidegen gyenge: reggel az első fékezés meglepetés!'), T('Gyorsan koptatja a tárcsát, sok por, csikorgás'), T('Sok típus nem közúti jóváhagyású')] }
  ];
  var HBS = [
    { id: 'integr', ico: '🅿️', n: T('A nyeregbe / dobba építve'), s: T('Gyári megoldás'), price: 0, dm: 0,
      pro: [T('Egyszerű, olcsó, nincs külön alkatrész')], con: [T('Csak dobféknél vagy 1–2 dugattyús úszónyeregnél működik')] },
    { id: 'kulon', ico: '➕', n: T('Külön kézifék-egység'), s: T('Kis dob a tárcsakalapban vagy külön nyereg'), price: 180000, dm: 1.5,
      pro: [T('Nagy, fix nyereg mellett is van kézifék')], con: [T('+1,5 kg kerekenként, drágább, több szerelés')] },
    { id: 'nincs', ico: '🚫', n: T('Nincs rögzítőfék'), s: T('Csak versenyautóban'), price: 0, dm: 0, track: true,
      pro: [T('Könnyebb, egyszerűbb (pályán nem kell)')], con: [T('Közúton kötelező a működő rögzítőfék!')] }
  ];

  /* ======================================================================
   * 2. rész – aerodinamika (adatok)
   * Előjel: cz = leszorítás (+) / felhajtóerő (−) „tényező·felület” (m²); erő = cz · ½ρv². cda: Cd·A változás (m²).
   * ====================================================================== */
  /* gyári karosszéria felhajtóereje elöl / hátul (cz, negatív = emel): a legtöbb utcai autó nagy sebességnél kicsit „könnyebb” lesz */
  var BAERO = { ferde: [-0.06, -0.10], szedan: [-0.04, -0.08], kombi: [-0.05, -0.05], kupe: [-0.05, -0.11], suv: [-0.08, -0.12], roadster: [-0.05, -0.09] };
  /* a szárny / spoiler helye a karosszérián (['R', x a hátsó tengelytől cm, magasság cm]) */
  var WANCH = { ferde: [22, 139], szedan: [92, 100], kombi: [96, 146], kupe: [76, 94], suv: [68, 160], roadster: [52, 82] };
  var USES = [
    { id: 'varos', ico: '🏙️', n: T('Város'), s: T('Lassú, sok megállás, padka, fekvőrendőr'),
      pro: [T('Itt a tömeg, az ár, a kényelem és a hasmagasság számít'), T('50 km/h alatt az aerodinamika szinte semmit sem számít')], con: [T('Szárny, splitter itt csak tömeg és ár – a splitter a padkán letörhet')] },
    { id: 'autopalya', ico: '🛣️', n: T('Autópálya'), s: T('Tartósan 110–130 km/h'),
      pro: [T('Itt a légellenállás a fő ellenfél: kis Cd·A = kisebb fogyasztás'), T('Nagy sebességnél fontos a stabilitás (hátul ne emeljen az autó)')], con: [T('A nagy leszorítóerő itt többletfogyasztás, kevés haszonnal')] },
    { id: 'palya', ico: '🏁', n: T('Versenypálya'), s: T('Gyors kanyarok, kemény fékezések'),
      pro: [T('Gyors kanyarban a leszorítóerő több tapadást ad: rövidebb köridő'), T('A hűtés és a fékek bírása is fontos')], con: [T('A légellenállás itt is lassít az egyenesben – egyensúlyt kell találni')] }
  ];
  var WINGS = [
    { id: 'nincs', ico: '—', n: T('Nincs'), s: T('Gyári, sima far'), m: 0, p: 0, cda: 0,
      pro: [T('Nincs többletsúly, ár és légellenállás')], con: [T('Hátul enyhén emel az autó nagy sebességnél')] },
    { id: 'ajak', ico: '〰️', n: T('Kis ajakspoiler'), s: T('Gyári „bajusz” a csomagtérfedélen'), m: 2, p: 90000, cda: -0.004, czr: 0.05,
      pro: [T('Csökkenti a hátsó felhajtóerőt, kicsit a légellenállást is (rendezi a leválást)'), T('Olcsó, közúton bevett')], con: [T('Valódi leszorítóerőt alig ad')] },
    { id: 'allithato', ico: '🛩️', n: T('Állítható hátsó szárny'), s: T('Dőlésszög csúszkán'), m: 6, p: 650000,
      pro: [T('Nagy leszorítóerő hátul: stabil gyors kanyarban és fékezéskor'), T('A dőlésszöggel hangolható a pályához')], con: [T('Nő a légellenállás → nagyobb fogyasztás, kisebb végsebesség'), T('Rontja a hátra látást; közúton szigorú szabályok'), T('Túl nagy szögnél „leválik” az áramlás: sok ellenállás, alig több leszorítás')] },
    { id: 'aktiv', ico: '🔀', n: T('Aktív (kinyíló) spoiler'), s: T('100 km/h fölött kinyílik'), m: 7, p: 1100000,
      pro: [T('Lassan behúzva: nincs többletellenállás városban'), T('Gyorsan kinyílik: nagy sebességnél stabilabb')], con: [T('Drága, motor + vezérlés: meghibásodhat, szervizigényes'), T('Kisebb leszorítóerő, mint egy nagy fix szárnyé')] }
  ];
  var FRONTS = [
    { id: 'gyari', ico: '—', n: T('Gyári lökhárító'), s: T('Nincs külön elem'), m: 0, p: 0, cda: 0, czf: 0,
      pro: [T('Olcsó, padkán sem sérül')], con: [T('Elöl enyhén emel nagy sebességnél')] },
    { id: 'ajak', ico: '👄', n: T('Első ajak (kis splitter)'), s: T('Alig kiálló, gumis szél'), m: 1.5, p: 60000, cda: -0.004, czf: 0.04,
      pro: [T('Kevesebb levegő jut az autó alá: kisebb első felhajtóerő'), T('Kicsit kisebb Cd')], con: [T('Padkán, rámpán súrolódhat')] },
    { id: 'splitter', ico: '🔪', n: T('Kiálló splitter'), s: T('5–8 cm-re előrenyúló lap'), m: 5, p: 280000, cda: 0.008, czf: 0.18,
      pro: [T('Jelentős első leszorítóerő: pontosabb kormányzás gyors kanyarban'), T('Egyensúlyt ad a hátsó szárnynak')], con: [T('Padkán, fekvőrendőrön letörik'), T('Közúton kiálló elem: óvatos kialakítás, bejegyzés kellhet')] },
    { id: 'canard', ico: '🦈', n: T('Splitter + kanárdok'), s: T('Oldalsó terelőlapok – csak pályára'), m: 7, p: 450000, cda: 0.025, czf: 0.32, track: true,
      pro: [T('A legnagyobb első leszorítóerő'), T('Pályán a hátsó szárnnyal együtt jó egyensúly')], con: [T('Éles, kiálló elemek: közúton gyalogosra veszélyes, általában nem engedélyezhető'), T('Nagyobb légellenállás')] }
  ];
  var DIFFS = [
    { id: 'nincs', ico: '—', n: T('Nincs diffúzor'), s: T('Sima hátsó lökhárító'), m: 0, p: 0, cda: 0, czf: 0, czr: 0,
      pro: [T('Olcsó, egyszerű')], con: [T('Az autó alól kiáramló levegő örvénylik')] },
    { id: 'enyhe', ico: '📐', n: T('Enyhe (gyári) diffúzor'), s: T('Kis felfelé ívelő hátsó alj'), m: 3, p: 120000, cda: -0.004, czf: 0.01, czr: 0.03,
      pro: [T('Kicsit kisebb ellenállás és hátsó felhajtóerő'), T('Közúton is észrevétlen')], con: [T('Kis hatás, csak sima has mellett működik igazán')] },
    { id: 'verseny', ico: '🦇', n: T('Versenydiffúzor bordákkal'), s: T('Nagy, meredek, függőleges lapokkal'), m: 8, p: 900000, cda: 0, czf: 0.07, czr: 0.18,
      pro: [T('Az autó alja „szív”: nagy leszorítás kis ellenállással'), T('Alacsony hasmagassággal és sima has mellett a leghatékonyabb')], con: [T('Burkolatlan has mellett alig működik'), T('Drága, sérülékeny; túl alacsonyan „leül” (rángat)')] }
  ];
  var MIRRORS = [
    { id: 'normal', ico: '🪞', n: T('Normál tükör'), s: T('Gyári méret'), m: 0, p: 0, cda: 0, pro: [T('Jó kilátás, olcsó')], con: [T('A tükrök az autó légellenállásának néhány százalékát adják')] },
    { id: 'kicsi', ico: '🔹', n: T('Áramvonalas kis tükör'), s: T('Kisebb, karcsú ház'), m: 0, p: 60000, cda: -0.006, pro: [T('Kicsit kisebb ellenállás és szélzaj')], con: [T('Kisebb látómező (közúton a láthatósági előírást teljesítenie kell)')] },
    { id: 'kamera', ico: '📷', n: T('Kameratükör'), s: T('Kis kamera + kijelző bent'), m: -1, p: 650000, cda: -0.012, pro: [T('A legkisebb ellenállás és szélzaj'), T('Esőben, sötétben is jó kép')], con: [T('Drága; csak jóváhagyott rendszer használható'), T('Meg kell szokni, hogy nem a tükörben, hanem kijelzőn nézel hátra')] }
  ];
  var COOLS = [
    { id: 'zsalu', ico: '🪟', n: T('Aktív hűtőzsalu'), s: T('Zárva tart, ha nem kell hűtés'), m: 2, p: 160000, cda: -0.012, czf: 0, cool: 0.95,
      pro: [T('Autópályán zárva: kisebb ellenállás, gyorsabb bemelegedés télen')], con: [T('Mechanika, ami beragadhat'), T('Tartós nagy terhelésnél nyitva kell lennie')] },
    { id: 'normal', ico: '▦', n: T('Normál hűtőrács'), s: T('Gyári nyílás'), m: 0, p: 0, cda: 0, czf: 0, cool: 1,
      pro: [T('Közúti terheléshez elég')], con: [T('Pályán erős motorral kevés lehet')] },
    { id: 'nagy', ico: '🔥', n: T('Nagy nyílás + motorháztető-kiszellőző'), s: T('Pályás hűtés'), m: 1, p: 220000, cda: 0.02, czf: 0.03, cool: 1.5,
      pro: [T('Sokkal jobb hűtés pályán'), T('A kiszellőző csökkenti az első felhajtóerőt')], con: [T('Nagyobb ellenállás és fogyasztás'), T('Télen nehezebben melegszik be')] }
  ];

  /* ======================================================================
   * 3. rész – motor és elektromos hajtás (adatok)
   * BMEP: középnyomás (bar) – a nyomaték T = BMEP · V / (4π) négyütemű motorra. eta: indikált hatásfok; pk: fojtási (szívási) veszteség-tényező.
   * ====================================================================== */
  var PTS = [
    { id: 'szivo', ico: '🌬️', n: T('Benzin, szívó'), s: T('Egyszerű, lineáris, pörgős'), bmep: 13.0, boost: 0, kc: 1, eta: 0.36, pk: 0.45, shape: 'na', fuel: 'b',
      pro: [T('Egyenletes, kiszámítható gázreakció, nincs turbólyuk'), T('Egyszerű, olcsóbb, hosszú élettartam'), T('Magas fordulatig pörög, jó hang')], con: [T('Kis nyomaték alacsony fordulaton'), T('Ugyanakkora teljesítményhez nagyobb motor kell'), T('Magasan (ritkább levegő) sokat veszít')] },
    { id: 'turbo', ico: '🌀', n: T('Benzin, turbó'), s: T('Kis motorból nagy nyomaték'), bmep: 13.0, boost: 1.0, kc: 0.87, eta: 0.38, pk: 0.40, shape: 'tb', fuel: 'b',
      pro: [T('Kisebb lökettérfogatból sok nyomaték (downsizing)'), T('Széles nyomatéksáv, magasban is alig veszít'), T('Résztereléskor takarékos')], con: [T('Turbólyuk: alacsony fordulaton késve „jön” a nyomaték'), T('Nagy hőterhelés: töltőlevegő-hűtő (intercooler), jó olaj kell'), T('Bonyolultabb, drágább; a turbó kopó alkatrész')] },
    { id: 'dizel', ico: '🛢️', n: T('Dízel (turbó)'), s: T('Nagy nyomaték alul, takarékos'), bmep: 10.0, boost: 1.3, kc: 0.95, eta: 0.44, pk: 0.08, shape: 'd', fuel: 'd',
      pro: [T('Nagy nyomaték már 1500–2000/min-nél: jó vontatásra, autópályára'), T('A legjobb hatásfok a belsőégésűek közt: kevesebb fogyasztás'), T('Hosszú utakon nagyon gazdaságos')], con: [T('Alacsony fordulathatár (kb. 4500–5000/min)'), T('Nehezebb, drágább; részecskeszűrő, AdBlue (NOx-csökkentés)'), T('Városban, rövid utakon eltömődik a részecskeszűrő!')] },
    { id: 'hibrid', ico: '🔋', n: T('Hibrid (benzin + villany)'), s: T('Városban a legtakarékosabb benzines'), bmep: 11.5, boost: 0, kc: 1, eta: 0.41, pk: 0.20, shape: 'na', fuel: 'b',
      pro: [T('Fékezéskor visszatölt, városban sokszor villannyal megy'), T('A benzinmotor mindig jó hatásfokú pontban jár (Atkinson-ciklus)'), T('Nincs töltőkábel: magától töltődik')], con: [T('+90–100 kg (villanymotor, kis akku, inverter)'), T('Autópályán alig takarékosabb a sima benzinesnél'), T('Bonyolultabb, drágább')] },
    { id: 'ev', ico: '⚡', n: T('Elektromos'), s: T('Nyomaték 0-tól, helyben nincs kibocsátás'), fuel: 'e',
      pro: [T('Teljes nyomaték 0 fordulattól, csendes, nincs váltás'), T('Nagyon jó hatásfok (~85–90%), visszatöltés fékezéskor'), T('Kevés kopó alkatrész, olcsó szerviz')], con: [T('Nehéz akkumulátor (több száz kg)'), T('Autópályán és télen jóval kisebb a hatótáv'), T('Töltés: percek helyett tíz-húsz percek; drága akku')] }
  ];
  /* Hengerelrendezések. rng: hengerűrtartalom (l); bal: kiegyensúlyozottság 0–10; len×wid: méret (cm); ma + mb·V: alapmotor-tömeg (kg, alu blokk, szívó);
   * p0 + pl·V: ár (Ft); fk: súrlódás-szorzó; spark: gyertyacsere munkaóra; tr: keresztben beépíthető?; size: motortér-igény; fr: tömeg elöl (arány); hs: tömegközéppont a hasmagasság felett (mm) */
  var LAYOUTS = [
    { id: 'r3', ico: '⚪', cyl: 3, n: T('Soros 3'), s: T('Kicsi, könnyű, olcsó'), rng: [0.9, 1.5], def: 1.0, bal: 4, len: 45, wid: 60, ma: 55, mb: 30, p0: 600000, pl: 500000, fk: 0.92, spark: 0.4, tr: 'igen', size: 1, fr: 0.92, hs: 330, snd: T('berregő, kicsit rázós alapjáraton'),
      pro: [T('A legkisebb súrlódás és tömeg: városban takarékos'), T('Olcsó, rövid, könnyen elfér keresztben')], con: [T('Elsőrendű billegő nyomaték: rezeg (kiegyensúlyozó tengely segít)'), T('Nagyobb hengerenkénti térfogat: kevésbé pörgős')], sz: T('3 gyertya, könnyen hozzáférhető; kevés alkatrész.') },
    { id: 'r4', ico: '⚪', cyl: 4, n: T('Soros 4'), s: T('A leggyakoribb'), rng: [1.2, 2.5], def: 1.4, bal: 5, len: 55, wid: 60, ma: 50, mb: 32, p0: 900000, pl: 600000, fk: 1.0, spark: 0.5, tr: 'igen', size: 1.5, fr: 0.92, hs: 330, snd: T('egyszerű, zümmögő; magas fordulaton „búg”'),
      pro: [T('Olcsó, egyszerű, mindenhol szerelik'), T('Keresztben elfér, rövid motortér')], con: [T('Másodrendű rezgés (kétszeres fordulatszámmal): 2 l fölött kiegyensúlyozó tengely kell'), T('Nagy térfogatnál érdes, ezért ritka 2,5 l fölött')], sz: T('Minden egy sorban, felülről elérhető – a legolcsóbb szerelni.') },
    { id: 'r5', ico: '⚪', cyl: 5, n: T('Soros 5'), s: T('Ritka, jellegzetes hang'), rng: [2.0, 2.5], def: 2.5, bal: 7, len: 65, wid: 60, ma: 70, mb: 38, p0: 2600000, pl: 800000, fk: 1.05, spark: 0.8, tr: 'szuk', size: 2, fr: 0.9, hs: 335, snd: T('jellegzetes, kissé „aszimmetrikus” hörgés'),
      pro: [T('Simább, mint a soros 4, rövidebb, mint a soros 6'), T('Nagyon jellegzetes hang')], con: [T('Keresztben csak szűkösen fér el'), T('Kis billegő nyomaték marad; ritka, drága alkatrészek')], sz: T('Felülről elérhető, de hosszú: a hátsó henger a válaszfal közelében van.') },
    { id: 'r6', ico: '⚪', cyl: 6, n: T('Soros 6'), s: T('Tökéletesen kiegyensúlyozott'), rng: [2.5, 3.5], def: 3.0, bal: 10, len: 80, wid: 60, ma: 80, mb: 35, p0: 3500000, pl: 1000000, fk: 1.08, spark: 1.0, tr: 'nem', size: 2.5, fr: 0.82, hs: 340, snd: T('selymes, egyenletes, „turbinaszerű”'),
      pro: [T('Első- és másodrendben is kiegyensúlyozott: nincs rezgés'), T('Egy hengerfej: egyszerűbb, mint a V6')], con: [T('Hosszú: csak hosszában fér el (hátsó- vagy összkerékhajtás)'), T('Hosszú orr, a tömeg előre kerül')], sz: T('Egy sorban, felülről jól elérhető; hosszú főtengely.') },
    { id: 'v6', ico: '🔺', cyl: 6, n: 'V6', s: T('Rövid, 6 henger'), rng: [2.5, 4.0], def: 3.0, bal: 7, len: 55, wid: 70, ma: 70, mb: 30, p0: 2800000, pl: 1000000, fk: 1.1, spark: 2.5, tr: 'igen', size: 2, fr: 0.9, hs: 330, snd: T('mély, kicsit érdes'),
      pro: [T('Rövid: keresztben is elfér'), T('6 henger simasága kis helyen')], con: [T('Nem tökéletesen kiegyensúlyozott: gyakran kiegyensúlyozó tengely kell'), T('Két hengerfej, két vezérlés: drágább'), T('A hátsó hengersor gyertyái nehezen érhetők el')], sz: T('A hátsó (válaszfal felőli) sor gyertyáihoz keresztbe építve gyakran a szívócsövet is le kell szerelni.') },
    { id: 'v8', ico: '🔺', cyl: 8, n: 'V8', s: T('Nagy nyomaték, mély hang'), rng: [3.5, 6.5], def: 5.0, bal: 8, len: 65, wid: 75, ma: 100, mb: 25, p0: 8000000, pl: 1500000, fk: 1.15, spark: 2.0, tr: 'nem', size: 3, fr: 0.82, hs: 330, snd: T('mély, dübörgő „bugyogás”'),
      pro: [T('Nagy teljesítmény és nyomaték, viszonylag rövid'), T('Keresztsíkú főtengellyel jól kiegyensúlyozott')], con: [T('Nehéz, sokat fogyaszt, drága'), T('Széles: hosszában kell beépíteni')], sz: T('8 gyertya, két hengerfej; a motortér zsúfolt, sok munkaóra.') },
    { id: 'v10', ico: '🔺', cyl: 10, n: 'V10', s: T('Magas fordulat, sikító hang'), rng: [4.5, 6.0], def: 5.2, bal: 8, len: 75, wid: 75, ma: 120, mb: 22, p0: 15000000, pl: 2000000, fk: 1.2, spark: 3.0, tr: 'nem', size: 3.5, fr: 0.8, hs: 330, snd: T('magas, éles, „sikoltó”'),
      pro: [T('Kis hengerek: magas fordulat, nagy teljesítmény'), T('Különleges hang')], con: [T('Hosszú, nehéz, nagyon drága'), T('Kis billegő nyomaték marad'), T('Nagy fogyasztás')], sz: T('Sportautókban; drága, szakműhelyi szerviz.') },
    { id: 'v12', ico: '🔺', cyl: 12, n: 'V12', s: T('A legsimább'), rng: [5.0, 7.0], def: 6.5, bal: 10, len: 85, wid: 75, ma: 140, mb: 22, p0: 25000000, pl: 2500000, fk: 1.25, spark: 4.0, tr: 'nem', size: 3.5, fr: 0.8, hs: 335, snd: T('nagyon sima, magas „sikoltás”'),
      pro: [T('Tökéletesen kiegyensúlyozott, selymes'), T('Hatalmas teljesítmény')], con: [T('Nagyon hosszú és nehéz'), T('Rengeteg alkatrész, nagyon drága szerviz'), T('A legnagyobb fogyasztás')], sz: T('12 gyertya, két hengerfej, négy vezérműtengely: sok munkaóra.') },
    { id: 'w12', ico: '🔻', cyl: 12, n: 'W12', s: T('12 henger rövid helyen'), rng: [5.5, 6.5], def: 6.0, bal: 9, len: 55, wid: 78, ma: 150, mb: 16, p0: 22000000, pl: 2500000, fk: 1.3, spark: 6.0, tr: 'nem', size: 3, fr: 0.85, hs: 340, snd: T('tompa, egyenletes „suhogás”'),
      pro: [T('12 henger egy V8 hosszán (két szűk V egymás mellett)'), T('Sima járás, nagy nyomaték')], con: [T('Nagyon bonyolult, nehéz, széles'), T('Sok hő egy kis helyen'), T('A szerelés gyakran a motor kiemelésével jár')], sz: T('A gyertyák, tekercsek egy része csak nagy bontással érhető el.') },
    { id: 'b4', ico: '↔️', cyl: 4, n: T('Boxer 4'), s: T('Lapos, alacsony súlypont'), rng: [1.6, 2.5], def: 2.0, bal: 8, len: 50, wid: 80, ma: 55, mb: 32, p0: 1600000, pl: 700000, fk: 1.05, spark: 2.0, tr: 'nem', size: 1.5, fr: 0.95, hs: 250, snd: T('jellegzetes, egyenetlen „brummogás”'),
      pro: [T('Lapos: alacsony tömegközéppont'), T('Elsőrendben kiegyensúlyozott, nincs másodrendű rezgés')], con: [T('Széles: a gyertyákhoz, fékekhez nehéz hozzáférni'), T('Két hengerfej: drágább, mint a soros 4')], sz: T('A gyertyák oldalt, a hossztartók mellett vannak: szűk hely.') },
    { id: 'b6', ico: '↔️', cyl: 6, n: T('Boxer 6'), s: T('Lapos, sima, pörgős'), rng: [2.7, 4.0], def: 3.0, bal: 10, len: 65, wid: 85, ma: 75, mb: 32, p0: 4000000, pl: 1000000, fk: 1.1, spark: 2.0, tr: 'nem', size: 2.5, fr: 0.9, hs: 250, snd: T('magas, fémes, gyorsan pörgő'),
      pro: [T('Tökéletesen kiegyensúlyozott és alacsony'), T('Rövidebb, mint a soros 6')], con: [T('Nagyon széles, drága'), T('Szerelésnél gyakran a motort le kell engedni')], sz: T('Hátul vagy középen beépítve gyakori; itt elöl, hosszában.') }
  ];
  var EXHS = [
    { id: 'gyari', ico: '✅', n: T('Gyári kipufogó'), s: T('Katalizátor, (részecske)szűrő, hangtompító'), fp: 1, dm: 0, p: 0, db: 0,
      pro: [T('Teljesíti a kibocsátási és zajszabályokat'), T('Csendes, hosszú élettartam')], con: [T('Kicsit nagyobb ellenállás a gázoknak')] },
    { id: 'sport', ico: '🎺', n: T('Sportkipufogó'), s: T('Jóváhagyott, csappantyús'), fp: 1.02, dm: -3, p: 650000, db: 3,
      pro: [T('Jobb hang, kicsit kisebb ellenállás'), T('Jóváhagyott kivitelben közúton is használható')], con: [T('Hangosabb, hosszú úton fárasztó'), T('Drága')] },
    { id: 'verseny', ico: '📯', n: T('Versenykipufogó'), s: T('Szűrő és katalizátor nélkül – csak pályára'), fp: 1.05, dm: -10, p: 900000, db: 12, track: true,
      pro: [T('Kisebb tömeg, kicsit több teljesítmény')], con: [T('Katalizátor / részecskeszűrő nélkül közúton tilos'), T('Nagyon hangos: sok pályán zajkorlát van')] }
  ];
  var OILS = [
    { id: 'nedves', ico: '🛢️', n: T('Nedves karter (gyári)'), s: T('Az olaj a motor alján'), p: 0, dm: 0,
      pro: [T('Egyszerű, olcsó')], con: [T('Hosszú, gyors kanyarban az olaj kifolyik a szívócső alól → olajhiány')] },
    { id: 'terelo', ico: '🧱', n: T('Terelőlemezes karter'), s: T('Csapóajtók tartják az olajat'), p: 180000, dm: 1,
      pro: [T('Olcsó javítás a kanyarbeli olajhiányra'), T('Pályanapokra általában elég')], con: [T('Nagyon nagy oldalgyorsuláson (slick) kevés lehet')] },
    { id: 'szaraz', ico: '🏎️', n: T('Száraz karter'), s: T('Külön olajtartály, szivattyúk'), p: 2500000, dm: 8, hs: -40,
      pro: [T('Bármekkora gyorsulásnál biztos olajellátás'), T('A motor lejjebb kerülhet: alacsonyabb tömegközéppont')], con: [T('Drága, bonyolult; több olaj, több cső'), T('Közúti autóban ritka')] }
  ];
  /* Akkucellák: wh: pack-szintű energiasűrűség (kWh/kg); cyc: ciklusélettartam (80%-ig); cold: hidegen használható kapacitás; c: max. töltés (C); dc: max. kisütés (C); ft: Ft/kWh */
  var CELLS = [
    { id: 'nmc', ico: '🔷', n: T('NMC (nikkel-mangán-kobalt)'), s: T('Nagy energiasűrűség'), wh: 0.16, cyc: 1500, cold: 0.92, c: 2.5, dc: 4.5, ft: 62000,
      pro: [T('Könnyebb ugyanannyi kWh-hoz: nagyobb hatótáv'), T('Hidegben jobban tartja a kapacitást'), T('Gyorsabban tölthető')], con: [T('Drágább (nikkel, kobalt)'), T('Kevesebb töltési ciklus; 100%-ra ritkán ajánlott tölteni'), T('Hőre érzékenyebb, gondos hűtés kell')] },
    { id: 'lfp', ico: '🟩', n: T('LFP (lítium-vas-foszfát)'), s: T('Olcsó, tartós'), wh: 0.135, cyc: 4000, cold: 0.82, c: 2.0, dc: 3.5, ft: 45000,
      pro: [T('Olcsóbb, nincs benne kobalt és nikkel'), T('Nagyon sok töltési ciklus, 100%-ra is tölthető'), T('Termikusan stabilabb (kisebb tűzveszély)')], con: [T('Nehezebb ugyanannyi kWh-hoz'), T('Hidegben jobban veszít, és lassabban tölt')] }
  ];
  /* motorelrendezés EV-nél: kw: motoronként; pos: 'e' elöl / 'h' hátul; lim: elektronikus sebességkorlát (km/h) */
  var MOTS = [
    { id: '1e', ico: '1️⃣', n: T('1 motor elöl'), s: T('Elsőkerék-hajtás'), units: ['e'], lim: 160, pro: [T('Olcsó, egyszerű, kiszámítható')], con: [T('Gyorsításkor elöl kevés a tapadás (a súly hátra kerül)')] },
    { id: '1h', ico: '1️⃣', n: T('1 motor hátul'), s: T('Hátsókerék-hajtás'), units: ['h'], lim: 180, pro: [T('Gyorsításkor a hajtott hátsó kerék több terhet kap'), T('Kisebb fordulókör (elöl nincs hajtás)')], con: [T('Csúszós úton a far kicsúszhat (menetstabilizáló segít)')] },
    { id: '2', ico: '2️⃣', n: T('2 motor (összkerék)'), s: T('Egy elöl, egy hátul'), units: ['e', 'h'], lim: 200, pro: [T('Összkerékhajtás: a legjobb tapadás, nagy teljesítmény'), T('Lassan haladva az egyik motor leállhat (hatásfok)')], con: [T('Drágább, nehezebb (+ egy hajtásegység)'), T('Kicsit nagyobb fogyasztás')] },
    { id: '3', ico: '3️⃣', n: T('3 motor'), s: T('Egy elöl, kettő hátul'), units: ['e', 'h', 'h'], lim: 260, pro: [T('Hátul kerekenként külön motor: nyomatékelosztás kanyarban'), T('Nagyon nagy teljesítmény')], con: [T('Nagyon drága és nehéz'), T('Kis akkuból nem kapja meg a teljes teljesítményt')] }
  ];
  var MTYPES = [
    { id: 'pm', ico: '🧲', n: T('Állandó mágneses'), s: T('Mágnesek a forgórészben'), kw: 150, nm: 310, base: 4600, eta: 0.89, m: 75, p: 650000,
      pro: [T('A legjobb hatásfok, főleg kis terhelésen'), T('Kicsi, könnyű ugyanakkora teljesítményhez')], con: [T('Ritkaföldfém-mágnes: drágább, nyersanyagfüggő'), T('Nagyon magas fordulaton a mágnesek „visszafékeznek” (mezőgyengítés kell)')] },
    { id: 'asz', ico: '🌀', n: T('Aszinkron (indukciós)'), s: T('Kalickás forgórész, nincs mágnes'), kw: 160, nm: 300, base: 5100, eta: 0.86, m: 90, p: 500000,
      pro: [T('Nincs ritkaföldfém, olcsó, robusztus'), T('Áram nélkül szabadon forog: jó második (rásegítő) motornak')], con: [T('Rosszabb hatásfok kis terhelésen'), T('Nehezebb, jobban melegszik')] }
  ];
  var ACS = [
    { id: '7', ico: '🔌', n: '7,4 kW', s: T('Egyfázisú AC'), kw: 7.4, p: -100000, pro: [T('Olcsó, otthoni fali töltőhöz')], con: [T('Lassú: nagy akkunál egy éjszaka sem mindig elég')] },
    { id: '11', ico: '🔌', n: '11 kW', s: T('Háromfázisú AC (gyakori)'), kw: 11, p: 0, pro: [T('A legtöbb nyilvános AC töltőn kihasználható')], con: [T('Háromfázisú bekötés kell otthon')] },
    { id: '22', ico: '🔌', n: '22 kW', s: T('Háromfázisú AC, nagy'), kw: 22, p: 350000, pro: [T('Nyilvános AC töltőn kétszer olyan gyors')], con: [T('Drágább fedélzeti töltő; otthon ritkán van ekkora bekötés')] }
  ];
  var HPS = [
    { id: 'van', ico: '♨️', n: T('Hőszivattyú'), s: T('Fordított klíma: a külső hőt hozza be'), p: 450000, m: 8, cop: 2.2,
      pro: [T('Télen kb. feleannyi energiából fűt: nagyobb téli hatótáv')], con: [T('Drágább, bonyolultabb; nagy hidegben (−15 °C alatt) kevésbé hatékony')] },
    { id: 'nincs', ico: '🔥', n: T('Fűtőszál (PTC)'), s: T('Elektromos fűtőelem'), p: 0, m: 0, cop: 1,
      pro: [T('Olcsó, egyszerű, nagy hidegben is működik')], con: [T('Télen sok áramot fogyaszt: jóval kisebb hatótáv')] }
  ];
  /* üzemanyag / áram (2026-os becslés): Ft/l, Ft/kWh (otthon + nyilvános vegyesen, töltési veszteséggel külön); CO₂: kg/l; fűtőérték MJ/l */
  var FUEL = { b: { ft: 600, co2: 2.31, lhv: 32.0 }, d: { ft: 615, co2: 2.64, lhv: 35.9 }, e: { ft: 85, grid: 180 } };
  var KM_YEAR = 15000;

  /* A további részek: ide kerülnek, ha elkészülnek (ready: true, és egy page függvény) */
  var PARTS = [
    { id: 'alap', no: 1, ico: '🧱', n: T('Karosszéria, alváz, kerék és fék'), s: T('Forma, szerkezet, tengelytáv, felni, gumi, fékrendszer'), ready: true },
    { id: 'aero', no: 2, ico: '🌬️', n: T('Aerodinamika'), s: T('Szárny, diffúzor, leszorítóerő vs. légellenállás, fogyasztás – városra és pályára'), ready: true },
    { id: 'motor', no: 3, ico: '🔥', n: T('Motor és elektromos hajtás'), s: T('Soros, V, W, boxer; szívó, turbó, dízel; hengerűrtartalom; elektromos motor és akkumulátor'), ready: true },
    { id: 'hajtas', no: 4, ico: '⚙️', n: T('Hajtáslánc és váltó'), s: T('4–5–6 fokozat, rövid és hosszú áttétel, hajtott tengely, differenciálmű'), ready: false },
    { id: 'program', no: 5, ico: '💻', n: T('Motorprogramozás'), s: T('Gyújtás, befecskendezés, töltőnyomás, határok – hogyan „programozzák” a motort'), ready: false }
  ];

  var DEFAULTS = {
    kozut: { body: 'ferde', chassis: 'acel', panels: 'acel', under: 'reszben', cage: 'nincs', wb: 255, ride: 140, spacer: 0, wheel: 'ontott', rim: 16, tire: 'nyari',
      f: { type: 'hutott', mat: 'vas', d: 280, pist: 1 }, r: { type: 'dob', mat: 'vas', d: 228, pist: 1 }, pad: 'felfem', hb: 'integr', use: 'varos' },
    palya: { body: 'kupe', chassis: 'nsza', panels: 'alu', under: 'teljes', cage: 'kered', wb: 262, ride: 100, spacer: 10, wheel: 'kovacs', rim: 18, tire: 'felslick',
      f: { type: 'perf', mat: 'vas', d: 330, pist: 4 }, r: { type: 'hutott', mat: 'vas', d: 280, pist: 1 }, pad: 'verseny', hb: 'integr', use: 'palya' }
  };
  /* 2–3. rész alapértékei (mindkét autónál; a régi mentésekbe a load() tölti be): aerodinamikai elemek nélkül, és a korábbi
   * „alapmotorhoz” hasonló 1,4 l-es soros 4 hengeres turbós benzinmotorral (~110 kW) – így a régi tervek számai alig változnak */
  var DEF23 = { wing: 'nincs', wingAng: 8, front: 'gyari', diff: 'nincs', mirror: 'normal', cool: 'normal',
    pt: 'turbo', lay: 'r4', disp: 1.4, exh: 'gyari', oil: 'nedves', bat: 60, cell: 'nmc', mot: '1h', mtype: 'pm', dc: 150, ac: '11', hp: 'van',
    ecu: { boost: null, ign: 0, lambda: 1, rev: null } };
  Object.keys(DEFAULTS).forEach(function (k) { Object.keys(DEF23).forEach(function (x) { DEFAULTS[k][x] = clone(DEF23[x]); }); });
  var CARS = { kozut: { ico: '🛣', n: T('Közúti (forgalomba helyezhető)'), sh: T('Közúti') }, palya: { ico: '🏁', n: T('Csak pályára'), sh: T('Pályás') } };

  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function capF(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sq(x) { return x * x; }
  function num(v, d) { return S.fmtNum(v, d, 'fix'); }
  function ft(n) {
    if (Math.abs(n) >= 1e6) return S.fmtNum(n / 1e6, 1, 'fix') + T(' M Ft');
    return S.fmtNum(Math.round(n / 1000) * 1000, 0) + ' Ft';
  }
  function lapStr(t) { var mm = Math.floor(t / 60), ss = t - mm * 60; return mm + ':' + (ss < 10 ? '0' : '') + S.fmtNum(ss, 1, 'fix'); }

  /* ======================================================================
   * Modell (egyszerűsített fizika; minden képlet mellett magyarázat)
   * ====================================================================== */
  /* gumi külső átmérője (mm) a karosszériától függ (a felniméret változtatásakor a külső átmérő ~állandó, a gumi oldalfala változik) */
  function tireSize(c) {
    var B = byId(BODIES, c.body), sw = (B.dt - c.rim * 25.4) / 2;            /* oldalfal magassága (mm) */
    var w = clamp(185 + 10 * (c.rim - 15) + (B.id === 'suv' ? 10 : 0), 165, 285); /* gumiszélesség (mm) – nagyobb felnire szélesebb gumi */
    var ratio = Math.round(sw / w * 100 / 5) * 5;                             /* profilarány (%) 5-ösre kerekítve */
    return { sw: sw, w: w, ratio: ratio, label: w + '/' + ratio + ' R' + c.rim, dt: B.dt };
  }
  /* féktárcsa: gyűrű tömege (kg) = ρ · π·(R² − Ri²) · vastagság · kitöltés; Ri = R − (0,17·d + 8 mm) a súrlódó gyűrű szélessége */
  function discMass(b) {
    var ty = byId(BTYPES, b.type), mt = byId(BMATS, b.mat);
    if (b.type === 'dob') return { ring: 3.0 + 0.04 * (b.d - 180), total: 3.0 + 0.04 * (b.d - 180) + 2.5, c: 460 }; /* dob + pofák, hátlap */
    var R = b.d / 2, w = 0.17 * b.d + 8, th = (b.type === 'tomor' ? 11 : 0.08 * b.d) * (b.mat === 'vas' ? 1 : 1.3); /* a karbon tárcsák vastagabbak */
    var vol = Math.PI * (R * R - sq(R - w)) * th * ty.fill / 1000;            /* cm³ */
    var ring = vol * mt.rho / 1000, hat = b.mat === 'vas' ? 1.0 + 0.003 * (b.d - 240) : 0.7; /* karbon tárcsánál alumínium kalap */
    return { ring: ring, total: ring + hat, c: mt.c };
  }
  /* fékbetét + tárcsa súrlódása a hőmérséklet függvényében (1 = névleges) */
  function padOf(c) {
    var P = byId(PADS, c.pad);
    return P;
  }
  function fricWin(b, pad, T) {
    var lo = pad.lo, hi = pad.hi, cold = pad.cold, mu = pad.mu;
    if (b.mat === 'cc') { lo = 0; hi = 950; cold = 0.9; mu = 0.42; }           /* karbon-kerámiához saját betét */
    if (b.mat === 'szsz') { lo = 380; hi = 1150; cold = 0.32; mu = 0.55; }     /* szén-szén: a betét is szén */
    if (b.type === 'dob') hi = Math.min(hi, 360);                             /* melegen a dob tágul → gyengül */
    var f = 1;
    if (T < lo) f = cold + (1 - cold) * Math.max(0, T - 25) / Math.max(1, lo - 25);
    else if (T > hi) f = Math.max(0.35, 1 - (T - hi) / 320 * 0.6);
    var mt = byId(BMATS, b.mat);
    if (T > mt.max) f *= Math.max(0.5, 1 - (T - mt.max) / 500);
    return { f: f, mu: mu, lo: lo, hi: hi };
  }
  /* féknyomaték-képesség egy keréken (relatív): μ · dugattyúfelület · hatásos sugár. Hátul a gyári nyereg/fékmunkahenger
   * dugattyúja jóval kisebb (≈ 0,45×), dobféknél kis munkahenger (≈ 3,2 cm²), de a pofák önerősítése ≈ 2,5× */
  function capOf(b, pad, rear) {
    var mu = fricWin(b, pad, 200).mu;
    if (b.type === 'dob') return mu * 3.2 * (b.d / 2) * 2.5;
    return mu * PISTONS[b.pist].a * (rear ? 0.45 : 1) * (b.d / 2 - 20);
  }
  function maxBrake(c, b) {
    var W = byId(WHEELS, c.wheel), inner = c.rim * 25.4 - 25 + W.clr;        /* a felni belső hasznos átmérője (mm) */
    return b.type === 'dob' ? inner - 30 : inner - 2 * PISTONS[b.pist].clr;
  }
  /* egy fékezés-sorozat: 10 kemény fékezés v1 → v2, közben rövid hűlés (retenció r). ΔT = E_tárcsa / (m_gyűrű · c) */
  function fadeRun(c, mTot, bias, axle, mode) {
    var b = c[axle], dm = discMass(b), ty = byId(BTYPES, b.type), U = byId(UNDER, c.under), W = byId(WHEELS, c.wheel);
    var v1 = mode === 'palya' ? 180 / 3.6 : 100 / 3.6, v2 = mode === 'palya' ? 70 / 3.6 : 0;
    var share = axle === 'f' ? bias : 1 - bias;
    var E = 0.5 * mTot * (v1 * v1 - v2 * v2) * share / 2 * 0.9;              /* J egy tárcsába (a hő ~90%-a a tárcsába megy) */
    var dT = E / (dm.ring * dm.c);
    var r = ty.ret - 0.0004 * (b.d - 280) - U.cool + (W.id === 'acel' ? 0.02 : 0) + (mode === 'palya' ? 0.08 : 0);
    r = clamp(r, 0.4, 0.93);
    var Tm = 25, peak = 25;
    for (var i = 0; i < 10; i++) { Tm += dT; peak = Tm; Tm = 25 + (Tm - 25) * r; }
    return { peak: peak, dT: dT, r: r };
  }

  /* ======================================================================
   * Motor-modell (3. rész). A 4. (váltó, hajtáslánc) és az 5. (motorprogramozás) rész erre épül:
   *   E.tq(rpm) → nyomaték (Nm) a főtengelyen (villanyautónál a motor(ok) tengelyén), E.kwAt(rpm) → kW,
   *   E.redline, E.idle (1/min), E.boost (töltőnyomás, bar túlnyomás), E.bmep (középnyomás, bar), E.eta (hatásfok),
   *   E.drive (hajtott tengely: most automatikus; a 4. részben c.drive felülírhatja),
   *   cruiseRpm(E, v, c): állandó sebességnél a fordulatszám – most egy átlagos legfelső fokozattal, a 4. részben c.gears-ből.
   *   c.ecu = { boost, ign, lambda, rev }: az 5. rész térképei; egyelőre alapérték (null = gyári, ign 0° eltérés, λ = 1).
   * ====================================================================== */
  function lambdaF(l) { /* keverék: λ < 1 dús (kicsit több teljesítmény, rosszabb hatásfok), λ > 1 szegény – λ = 1-re 1,0-ra normálva */
    return { p: (1 - 0.9 * sq(l - 0.9)) / 0.991, e: (1 - 0.6 * sq(l - 1.05)) / 0.9985 };
  }
  /* a nyomatékgörbe alakja (0–1): szívó – fordulattal emelkedik, kb. a fordulathatár 62%-ánál csúcs;
   * turbó / dízel – a turbó „feltöltődéséig” (spool) emelkedik, utána lapos plató, majd állandó-teljesítmény jellegű esés */
  function shapeF(E, rpm) {
    var R = E.redline, x = rpm / R, f;
    if (E.shape === 'na') { var xp = 0.62; f = Math.max(0.3, x < xp ? 1 - 1.1 * sq(x - xp) : 1 - 2.0 * sq(x - xp)); }
    else {
      var rb = E.plat * R;
      if (rpm < E.spool) f = E.f0 + (1 - E.f0) * Math.pow(clamp((rpm - E.idle) / (E.spool - E.idle), 0, 1), 1.3);
      else if (rpm <= rb) f = 1;
      else f = Math.pow(rb / rpm, E.shape === 'd' ? 0.9 : 0.8);
      if (x > 0.92) f *= 1 - 2.5 * (x - 0.92);
    }
    return Math.max(0.05, f);
  }
  function peaks(E, a, b) {
    var tm = 0, pm = 0, pr = a;
    for (var r = Math.max(a, 300); r <= b; r += 25) { var t = E.tq(r) + E.tqEM(r), p = E.kwAt(r); if (t > tm) tm = t; if (p > pm) { pm = p; pr = r; } }
    var lo = null, hi = null;
    for (r = Math.max(a, 300); r <= b; r += 25) if (E.tq(r) + E.tqEM(r) >= tm * 0.98) { if (lo == null) lo = r; hi = r; }
    E.nm = tm; E.kw = pm; E.pRpm = pr; E.tLo = Math.round(lo / 50) * 50; E.tHi = Math.round(hi / 50) * 50;
    /* átlagos teljesítmény a váltási sávban (a fordulathatár 68–100%-a) – gyorsításnál ezzel számolunk */
    var s = 0, n = 0; for (r = 0.68 * b; r <= b; r += 50) { s += E.kwAt(r); n++; }
    E.pavg = s / n;
  }
  function engine(c) {
    var P = byId(PTS, c.pt), ecu = c.ecu || {}, E = { P: P, pt: P.id, ev: P.id === 'ev', hyb: P.id === 'hibrid', dz: P.id === 'dizel', fuel: P.fuel };
    if (E.ev) return evEngine(c, E);
    var L = byId(LAYOUTS, c.lay), X = byId(EXHS, c.exh), O = byId(OILS, c.oil), d = c.disp, z = L.cyl, vc = d / z;
    E.L = L; E.X = X; E.O = O; E.disp = d; E.cyl = z; E.vcyl = vc; E.shape = P.shape;
    /* fordulathatár: kisebb hengerek (rövidebb löket) gyorsabban pöröghetnek; dízel: lassú égés → alacsony határ */
    var rl = E.dz ? 5000 - 900 * (vc - 0.45) : 8000 - 3000 * vc + 120 * Math.max(0, z - 4) - (P.id === 'turbo' ? 300 : 0) - (E.hyb ? 1000 : 0);
    E.rlBase = Math.round(clamp(rl, E.dz ? 4200 : 5200, 8500) / 100) * 100;
    E.redline = ecu.rev || E.rlBase;
    E.idle = E.dz ? 800 : (z <= 3 ? 850 : 750);
    E.boost = P.boost ? (ecu.boost != null ? ecu.boost : P.boost) : 0;
    var lf = lambdaF(ecu.lambda || 1), ig = 1 - 0.0025 * sq(ecu.ign || 0);
    /* turbó: a beszívott levegő sűrűsége ~ (1 + túlnyomás), a töltőlevegő-hűtés és a kopogási határ miatt kc szorzóval */
    E.bmep = P.bmep * (1 + E.boost) * P.kc * lf.p * ig * X.fp;
    E.eta = P.eta * lf.e * ig;
    E.fk = L.fk * (E.dz ? 1.12 : 1);
    E.Tpk = E.bmep * 1e5 * (d / 1000) / (4 * Math.PI);                          /* T = BMEP · V / (4π) */
    if (E.shape === 'tb') { E.spool = 1500 + 400 * (E.boost - 1) + (vc > 0.45 ? 100 : 0); E.f0 = 0.5; E.plat = 0.56; }
    if (E.shape === 'd') { E.spool = 1750 + 300 * (E.boost - 1.3); E.f0 = 0.45; E.plat = 0.55; }
    E.tq = function (rpm) { return E.Tpk * shapeF(E, rpm); };
    E.em = E.hyb ? { kw: 40, nm: 160 } : null;                                 /* hibrid: villanymotor-rásegítés, a főtengelyre átszámolva (az akku ~40 kW-ot ad) */
    E.tqEM = function (rpm) { return E.em ? Math.min(E.em.nm, E.em.kw * 1000 / Math.max(1, rpm * Math.PI / 30)) : 0; };
    E.kwAt = function (rpm) { return (E.tq(rpm) + E.tqEM(rpm)) * rpm * Math.PI / 30 / 1000; };
    peaks(E, E.idle, E.redline);
    E.kwIce = E.hyb ? E.kw - 40 : E.kw;
    /* tömeg: motor (dízel ×1,18 – erősebb blokk) + turbó/töltőlevegő-hűtő + kipufogógáz-utókezelés + váltó, kipufogó, tank+üzemanyag, hűtés, segédberendezések */
    E.engM = (L.ma + L.mb * d) * (E.dz ? 1.18 : 1) + (P.boost ? 14 : 0) + (E.dz ? 18 : 0) + X.dm + O.dm;
    var hybM = E.hyb ? 95 : 0;
    E.sys = E.engM + hybM + 35 + 0.04 * E.Tpk + 14 + 1.5 * z + 45 + 8 + 0.06 * E.kw + 18 + 0.5 * z;
    E.front = (E.sys - hybM) * L.fr + hybM * 0.45;
    E.hm = (E.sys - hybM) * (L.hs + (O.hs || 0)) + hybM * 200;                   /* kg·mm a hasmagasság fölött */
    E.price = L.p0 + L.pl * d + (P.boost && !E.dz ? 450000 + 80000 * d : 0) + (E.dz ? 1300000 + 150000 * d : 0) + (E.hyb ? 1900000 : 0) + X.p + O.p;
    E.drive = L.tr === 'nem' ? (L.id === 'w12' ? 'awd' : 'rwd') : (E.kw > 220 ? 'awd' : 'fwd');
    E.lag = E.shape === 'tb' ? 0.2 + 0.1 * (E.boost - 1) : E.shape === 'd' ? 0.3 : 0;
    E.shift = E.hyb ? 0.3 : 1.0;                                                  /* 2 váltás × 0,5 s; hibridnél fokozatmentes (e-CVT) */
    E.firstGear = E.dz ? 12 : 13;                                                /* 1. fokozat × végáttétel (4. rész) */
    E.alt = P.boost ? 0.95 : 0.80;                                               /* teljesítmény 2000 m-en (a levegő ~18%-kal ritkább) */
    E.db = 70 + 6 * Math.log(E.kw / 110) / Math.LN10 + (z >= 8 ? 2 : 0) + (L.id === 'r5' || L.id === 'b4' ? 1 : 0) + (P.boost ? -1 : 0) + (E.dz ? 1 : 0) + (E.hyb ? -1 : 0) + X.db;
    E.snd = L.snd + (P.boost && !E.dz ? T('; a turbó tompítja, „sziszeg”') : '') + (E.dz ? T('; alapjáraton kopogós, zörgős') : '') + (E.hyb ? T('; városban gyakran néma (villannyal megy)') : '');
    E.cool = E.kw;
    return E;
  }
  function evEngine(c, E) {
    var CE = byId(CELLS, c.cell), MO = byId(MOTS, c.mot), MT = byId(MTYPES, c.mtype), H = byId(HPS, c.hp), AC = byId(ACS, c.ac);
    E.CE = CE; E.MO = MO; E.MT = MT; E.H = H; E.AC = AC; E.shape = 'ev';
    var kws = MO.units.map(function (u) { return MO.id === '2' && u === 'e' ? MT.kw * 0.73 : MT.kw; });
    var sumKw = kws.reduce(function (a, b) { return a + b; }, 0);
    E.nm0 = kws.reduce(function (a, k) { return a + MT.nm * k / MT.kw; }, 0);
    E.batKw = c.bat * CE.dc;                                                     /* az akku legnagyobb leadott teljesítménye (C-szám · kWh) */
    E.kwMot = sumKw; E.batLim = sumKw > E.batKw;
    var kw = Math.min(sumKw, E.batKw);
    E.redline = 16000; E.idle = 0; E.ratio = MO.units.length >= 3 ? 7.5 : MO.units.length === 2 ? 8.5 : 9.0; E.eta = MT.eta;
    E.tq = function (rpm) { return Math.min(E.nm0, kw * 1000 / Math.max(1, rpm * Math.PI / 30)); };
    E.tqEM = function () { return 0; };
    E.kwAt = function (rpm) { return E.tq(rpm) * rpm * Math.PI / 30 / 1000; };
    peaks(E, 0, 16000);
    E.kw = kw; E.pavg = kw;
    E.packM = c.bat / CE.wh;
    var n = MO.units.length, front = MO.units.filter(function (u) { return u === 'e'; }).length;
    E.sys = E.packM + n * MT.m + 30 + 80 + H.m;                                   /* akku + hajtásegység(ek) + nagyfeszültségű rendszer, töltő + akkuvédelmi szerkezet + hőszivattyú */
    E.front = E.packM * 0.52 + 110 * 0.5 + front * MT.m + H.m * 0.9;
    E.hm = E.packM * 70 + 110 * 150 + n * MT.m * 200 + H.m * 350;
    E.price = c.bat * CE.ft + n * MT.p + 2000000 + AC.p + H.p + Math.max(0, c.dc - 150) * 4000;
    E.drive = front && front < n ? 'awd' : front ? 'fwd' : 'rwd';
    E.lim = MO.lim; E.lag = 0; E.shift = 0.2; E.alt = 1;
    E.db = 64; E.snd = T('szinte néma: gumi- és szélzaj; lassan haladva gyalogos-figyelmeztető hang (AVAS)');
    E.usable = c.bat * 0.93;
    E.chgPeak = Math.min(c.dc, CE.c * c.bat);
    E.chg = 0.7 * E.usable / (0.68 * E.chgPeak) * 60;                            /* perc, 10 → 80%: az átlag a csúcsteljesítmény ~68%-a (töltési görbe) */
    E.acH = E.usable / (AC.kw * 0.9);
    E.cool = kw * 0.4;
    return E;
  }
  /* állandó sebességnél a motor fordulatszáma (1/min) – átlagos legfelső fokozat; nagy nyomatékú motorhoz hosszabb áttétel */
  function cruiseRpm(E, v, c) {
    if (c && c.gears && c.gears.top) return Math.max(E.idle + 400, v / 3.6 * c.gears.top * 60 / (Math.PI * 0.62));  /* 4. rész */
    var k = (E.dz ? 18 : 21) * clamp(Math.pow(250 / E.Tpk, 0.2), 0.75, 1.15);
    return Math.max(E.dz ? 1250 : 1350, v * k);
  }
  /* belsőégésű motor üzemanyag-teljesítménye (kW) adott fékteljesítménynél (kW) és fordulatnál:
   * P_üa = (P_fék + (FMEP + PMEP) · V · n / 120) / η_indikált; FMEP: súrlódás, PMEP: fojtási veszteség (szívó benzinesnél nagy, dízelnél kicsi) */
  function iceFuelKw(E, Pb, rpm) {
    var Vd = E.disp / 1000, kr = rpm / 1000, cyc = 1e5 * Vd * rpm / 120 / 1000;
    var fmep = E.fk * (0.42 + 0.085 * kr + 0.012 * kr * kr);
    var load = clamp(Pb / cyc / (E.bmep * shapeF(E, rpm)), 0, 1);
    return (Pb + (fmep + E.P.pk * (1 - load)) * cyc) / E.eta;
  }

  /* ---------- aerodinamikai csomag (2. rész) ---------- */
  function aeroOf(c, B, mode) {
    var Wg = byId(WINGS, c.wing), Fr = byId(FRONTS, c.front), Df = byId(DIFFS, c.diff), Mi = byId(MIRRORS, c.mirror), Co = byId(COOLS, c.cool);
    var base = BAERO[B.id] || [-0.05, -0.09], low = B.ride - c.ride;
    var a = { czf: base[0] + 0.0004 * low, czr: base[1], cda: 0, act: null, W: Wg, F: Fr, D: Df, M: Mi, C: Co };
    /* sima has + diffúzor: az autó alatt felgyorsul a levegő → kisebb nyomás („talajhatás”); alacsonyabban erősebb, burkolatlan hasnál gyenge */
    var under = c.under === 'teljes' ? 1 : c.under === 'reszben' ? 0.55 : 0.25;
    var rideF = clamp(1 + low / 120, 0.6, 1.7) * (c.ride < 70 ? 0.8 : 1);
    a.rideF = rideF; a.under = under;
    if (c.under === 'teljes') { a.czf += 0.01 * rideF; a.czr += 0.015 * rideF; }
    a.czf += Df.czf * under * rideF; a.czr += Df.czr * under * rideF; a.cda += Df.cda;
    a.czf += Fr.czf * (1 + clamp(low, -60, 80) / 250); a.cda += Fr.cda;
    a.czf += Co.czf; a.cda += Co.cda + Mi.cda;
    if (Wg.id === 'allithato') {
      /* szárny: CL ≈ 0,25 + 0,075·α (12°-ig), utána a leválás miatt alig nő; cz = S · CL · beépítési hatásfok 
       * ellenállás: alap (tartók, véglapok) + indukált rész (~cz²); S = 0,45 m² (kb. 150 × 30 cm) */
      var al = c.wingAng, CL = al <= 12 ? 0.25 + 0.075 * al : 1.15 + 0.03 * (al - 12);
      a.wcz = 0.45 * CL * 0.8; a.wcda = 0.012 + 0.04 * a.wcz + 0.45 * a.wcz * a.wcz;
      a.czr += a.wcz; a.czf -= 0.12 * a.wcz; a.cda += a.wcda;                     /* a hátsó tengely mögötti erő elöl kicsit tehermentesít (billentő nyomaték) */
    } else if (Wg.id === 'ajak') { a.czr += Wg.czr; a.cda += Wg.cda; }
    else if (Wg.id === 'aktiv') a.act = { czr: 0.11, czf: -0.012, cda: 0.012, v: 100 };
    a.m = Wg.m + Fr.m + Df.m + Mi.m + Co.m;
    a.mf = Fr.m * 1.2 - Wg.m * 0.2 - Df.m * 0.1 + Co.m + Mi.m * 0.7;
    a.p = Wg.p + Fr.p + Df.p + Mi.p + Co.p;
    a.cool = Co.cool;
    a.svc = (Wg.id === 'aktiv' ? 6000 : 0) + (Fr.id === 'splitter' || Fr.id === 'canard' ? (mode === 'palya' ? 25000 : 12000) : 0) + (Df.id === 'verseny' ? 5000 : 0);
    return a;
  }

  function model(c, mode) {
    var m = {}, B = byId(BODIES, c.body), CH = byId(CHASSIS, c.chassis), PN = byId(PANELS, c.panels), U = byId(UNDER, c.under), CG = byId(CAGES, c.cage),
      W = byId(WHEELS, c.wheel), TI = byId(TIRES, c.tire), PD = padOf(c), HB = byId(HBS, c.hb), ts = tireSize(c);
    /* --- tömeg: karosszéria (alap − megtakarítás) + 4 sarok (kerék, gumi, fék, kerékagy/futómű-rész) --- */
    var biw = B.m * 0.28, pan = B.m * 0.07;
    var saveB = biw * (1 - CH.biw), saveP = pan * (1 - PN.f);
    var body = B.m - saveB - saveP + U.dm + CG.dm + 0.9 * (c.wb - B.wb);       /* +0,9 kg / cm tengelytáv */
    var wheelM = W.m17 * (1 + 0.085 * (c.rim - 17)), tireM = TI.m17 * (1 + 0.03 * (c.rim - 17));
    function corner(ax) {
      var b = c[ax], dm = discMass(b), cal = b.type === 'dob' ? 0 : PISTONS[b.pist].m;
      return wheelM + tireM + dm.total + cal + 20 + (ax === 'r' && c.hb === 'kulon' ? HB.dm : 0); /* 20 kg: agy, csapágy, csonkállvány, a lengőkar/rugó/lengéscsillapító fele */
    }
    var uF = corner('f'), uR = corner('r');
    m.uF = uF; m.uR = uR; m.unspr = (uF + uR) / 2;
    m.mass = body + 2 * uF + 2 * uR;
    var mTot = m.mass + DRIVER;
    /* tömegeloszlás: a karosszéria alapeloszlása; a könnyebb tető/motorháztető és a ketrec (utastér közepén) kicsit hátrább tolja */
    m.wf = clamp(B.wf - saveP * 0.3 / m.mass + (CG.dm * -0.4) / m.mass - 0.0006 * (c.wb - B.wb), 0.4, 0.7);
    /* tömegközéppont-magasság (mm): alap + hasmagasság-változás + magasan lévő tömegek (tető, ketrec) hatása: h' = (Σ m·h)/Σ m */
    var h = B.h + 0.9 * (c.ride - B.ride), hm = h * B.m;
    hm += -saveB * (h + 40) - saveP * (h + 300) + CG.dm * (h + 350) + U.dm * (c.ride + 30);
    m.h = hm / (B.m - saveB - saveP + CG.dm + U.dm);
    /* --- 2–3. rész: a választott motor / villanyhajtás és az aerodinamikai elemek a „gyári alapmotor” helyére kerülnek:
     * Δtömeg = (új hajtásrendszer − alap hajtásrendszer) + aero elemek; tömegeloszlás és tömegközéppont nyomatékokkal (Σ m·x / Σ m) --- */
    var E = engine(c), AE = aeroOf(c, B, mode), BS = baseSys();
    m.E = E; m.AE = AE;
    m.kw = E.kw; m.nm = E.nm; m.nm15 = E.tq(1500) + E.tqEM(1500); m.spec = E.ev ? null : E.kw / E.disp;
    var fitE = E.ev ? -1 : E.L.size - (BAY[B.id] || 2);
    m.rebuild = fitE > 0 && fitE <= 0.5; m.nofit = fitE > 0.5;               /* a motortér átépítése (hosszabb orr, erősebb tartók) / el sem fér */
    var dM = E.sys - BS.sys + AE.m + (m.rebuild ? 25 : 0), mOld = m.mass, Ms = B.m - saveB - saveP + CG.dm + U.dm;
    m.mass = mOld + dM; mTot = m.mass + DRIVER;
    m.wf = clamp((m.wf * mOld + E.front - BS.front + AE.mf + (m.rebuild ? 20 : 0)) / m.mass, 0.35, 0.72);
    m.h = (m.h * Ms + (E.hm - BS.hm) + (E.sys - BS.sys) * c.ride + AE.m * (c.ride + 450)) / (Ms + dM);
    m.track = B.tr + 2 * c.spacer / 1000;
    /* --- merevség, biztonság --- */
    m.stiff = (CH.st + CG.dst) * (B.id === 'roadster' && c.chassis !== 'cso' ? 0.6 : 1);
    m.crash = CH.cr;
    /* --- tapadás, oldalgyorsulás: g = 0,95 · μ_gumi · felni · súlyponti tag · terhelésérzékenység · merevség · rugózatlan tömeg --- */
    var rimF = 1 + 0.012 * (clamp(c.rim, 14, 20) - 16);
    var hT = m.h / 1000 / m.track;                                             /* h / nyomtáv: oldalirányú terhelésátadás */
    var cogF = 1 - 0.35 * (hT - 0.34);
    var loadF = 1 - 0.00006 * (mTot - 1275);
    var stF = 1 + clamp(0.0025 * (m.stiff - 18), -0.02, 0.05);
    var unF = 1 - (mode === 'kozut' ? 0.0015 : 0.0008) * (m.unspr - 45);       /* bukkanós úton a nehéz kerék elpattan */
    m.latG = 0.95 * TI.mu * rimF * cogF * loadF * stF * unF;
    var muLong = m.latG * 1.15;                                                /* hosszirányban a gumi kicsit többet bír (ABS-sel) */
    /* --- fék: ideális első arány φ = wf + (h/L)·a; tényleges arány a nyomaték-képességekből --- */
    var capF = capOf(c.f, PD), capR = capOf(c.r, PD, true);
    m.bias = capF / (capF + capR);
    var L = c.wb / 100;
    m.ideal = m.wf + (m.h / 1000 / L) * 1.0;
    var eta = Math.max(0.8, 1 - 0.4 * Math.abs(m.bias - m.ideal));
    m.eta = eta;
    var brakeG = 1.45 * (capF + capR) / REF.cap * (REF.mass / mTot);           /* a fékrendszer által elérhető lassulás (g), referencia: alap közúti autó */
    m.brakeG = brakeG;
    var tc = mode === 'kozut' ? TI.cold : (TI.id === 'slick' ? 0.85 : TI.id === 'felslick' ? 0.95 : 1);
    var v100 = 100 / 3.6;
    function stop(TF, TR, tireF) {
      var wF = fricWin(c.f, PD, TF).f, wR = fricWin(c.r, PD, TR).f;
      var aB = Math.min(brakeG, 1.5) * (m.bias * wF + (1 - m.bias) * wR); /* a fékrásegítő / a pedálerő ~1,5 g-nél többet nem tud kihozni: a súrlódás csökkenése (fáradás) így látszik */
      var a = Math.min(muLong * tireF, aB) * eta;
      return { d: v100 * v100 / (2 * G * a), a: a, lim: aB < muLong * tireF ? 'fek' : 'gumi' };
    }
    var cold = stop(25, 25, tc);
    m.stopC = cold.d; m.limC = cold.lim;
    var ff = fadeRun(c, mTot, m.bias, 'f', mode), fr = fadeRun(c, mTot, m.bias, 'r', mode);
    m.tpeak = ff.peak; m.tpeakR = fr.peak; m.fade = ff;
    var hot = stop(ff.peak, fr.peak, 1);
    m.stopH = hot.d; m.limH = hot.lim; m.aHot = hot.a;
    /* --- légellenállás, menetellenállás --- */
    m.cd0 = B.cd + U.dcd + 0.0002 * (c.ride - B.ride) + 0.0003 * c.spacer;
    m.cda = m.cd0 * B.A + AE.cda;                                              /* + szárny, splitter, diffúzor, tükör, hűtőnyílás */
    m.cd = m.cda / B.A;
    m.crr = TI.crr * (1 + 0.01 * (c.rim - 16));
    /* aktív spoiler: 100 km/h fölött kinyílik → sebességfüggő értékek */
    function on(v) { return AE.act && v * 3.6 >= AE.act.v; }
    function cdaAt(v) { return m.cda + (on(v) ? AE.act.cda : 0); }
    function czfAt(v) { return AE.czf + (on(v) ? AE.act.czf : 0); }
    function czrAt(v) { return AE.czr + (on(v) ? AE.act.czr : 0); }
    function qq(v) { return 0.5 * RHO * v * v; }
    /* leszorítóerő (N, + = le, − = felhajtóerő): F = cz · ½ρv² – a sebesség NÉGYZETÉVEL nő */
    [100, 130, 200].forEach(function (vk) { var v = vk / 3.6; m['dff' + vk] = czfAt(v) * qq(v); m['dfr' + vk] = czrAt(v) * qq(v); m['df' + vk] = m['dff' + vk] + m['dfr' + vk]; });
    m.drag130 = cdaAt(130 / 3.6) * qq(130 / 3.6); m.drag200 = cdaAt(200 / 3.6) * qq(200 / 3.6);
    m.czf = czfAt(60); m.czr = czrAt(60); m.czfAt = czfAt; m.czrAt = czrAt; m.cdaAt = cdaAt;
    /* egyensúly nagy sebességnél: a tengelyterhelés relatív növekedése elöl és hátul; ha elöl nő jobban → túlkormányzott (instabil) */
    function ost(vk) { var v = vk / 3.6; return czfAt(v) * qq(v) / (mTot * G * m.wf) - czrAt(v) * qq(v) / (mTot * G * (1 - m.wf)); }
    m.ost130 = ost(130); m.ost200 = ost(200);
    m.abal = m.df200 > 1 ? m.dff200 / m.df200 : null;
    /* --- végsebesség: P·η = (½ρ·CdA·v² + Crr·m·g)·v → felezéses keresés --- */
    var P = E.kw * 1000 * 0.9, lo = 10, hi = 150;
    for (var k = 0; k < 40; k++) { var v = (lo + hi) / 2; if ((qq(v) * cdaAt(v) + m.crr * mTot * G) * v > P) hi = v; else lo = v; }
    m.vmaxAero = lo * 3.6; m.vlim = '';
    var vcap = 999;
    if (E.ev) { var vMot = E.redline / 60 / E.ratio * Math.PI * ts.dt / 1000 * 3.6; vcap = Math.min(vMot, E.lim); m.vlimTxt = vMot < E.lim ? 'mot' : 'el'; }
    else if (mode === 'kozut') { vcap = 250; m.vlimTxt = 'el'; }
    if (vcap < m.vmaxAero) { m.vmax = vcap; m.vlim = m.vlimTxt; } else m.vmax = m.vmaxAero;
    lo = m.vmax / 3.6;
    /* forgó tömeg (kerék + gumi + tárcsa) a gyorsításnál „látszólagos tömegként” hat: m_eff = m + Σ 0,6·m_forgó */
    var rot = 2 * (wheelM + tireM + discMass(c.f).total) + 2 * (wheelM + tireM + discMass(c.r).total);
    m.meff = mTot * 1.04 + 0.6 * rot;
    /* hajtott tengely (a 4. részben választható; most a motor elhelyezéséből): gyorsításkor a súly hátrább kerül */
    m.drive = c.drive || E.drive;
    var dShare = m.drive === 'awd' ? 0.98 : m.drive === 'rwd' ? 1 - m.wf + 0.06 : m.wf - 0.06;
    var drive = mTot * G * dShare * muLong;
    m.tracLim = drive;
    /* gyorsításkor a motor átlagos teljesítménye a váltási sávban (belsőégésű) – a 0,75·110 kW-os régi alapmotorral egyezően kalibrálva;
     * villanymotor: a teljes teljesítmény, és alacsony sebességnél a motor nyomatéka (×áttétel) korlátoz */
    var rW = ts.dt / 2000, Pa = E.ev ? E.kw * 1000 * 0.92 : E.pavg * 1000 * K_ACC;
    var Fmax = E.ev ? E.nm0 * E.ratio * 0.92 / rW : (E.nm) * E.firstGear * 0.9 / rW;
    function roadF(v) { return qq(v) * cdaAt(v) + m.crr * mTot * G; }
    function accel(v) { return (Math.min(Pa / Math.max(v, 3), drive, Fmax) - roadF(v)) / m.meff; }
    /* 0→100: lépésenként (dt = 0,02 s) + váltások (2 × 0,5 s; villany/hibrid: nincs) + turbólyuk */
    var t = 0, vv = 0;
    while (vv < v100 && t < 60) { vv += accel(vv) * 0.02; t += 0.02; }
    m.acc = t + E.shift + E.lag;
    m.wkw = m.mass / E.kw;
    /* --- mintapálya (≈2,6 km): sebességprofil 2 m-es lépésekkel; kanyarban v = √(g·μ·R), előre-gyorsítás, hátra-fékezés --- */
    var decel = hot.a * G;
    var ds = 2, lim = [];
    /* leszorítóerővel a kanyarsebesség: v²/R = a₀·(g + 0,85·cz·½ρv²/m) → v² = a₀·g·R / (1 − R·a₀·0,85·cz·ρ/(2m));
     * a 0,85 a gumi terhelésérzékenysége; cz: a gyengébb tengely számít inkább (egyensúly!) */
    function czEff(v) { var f = czfAt(v), r = czrAt(v); return 0.4 * Math.min(f / m.wf, r / (1 - m.wf)) + 0.6 * (f + r); }
    /* stabilitás: ha nagy sebességnél elöl nő jobban a terhelés (a far „könnyű”, túlkormányzott), a vezető nem meri kihasználni a tapadást;
     * a túl erős hátsó leszorítás pedig tompa, alulkormányzott autót ad */
    function stabF(v) { var o = ost(v * 3.6); return 1 - 1.5 * Math.max(0, o) - 0.5 * Math.max(0, -o - 0.06); }
    function vCorner(R) { var v = 20; for (var j = 0; j < 4; j++) { var a0 = m.latG * stabF(v), den = Math.max(0.1, 1 - R * a0 * 0.85 * czEff(v) * RHO / (2 * mTot)); v = Math.sqrt(a0 * G * R / den); } return v; }
    m.vcS = vCorner(30) * 3.6; m.vcF = vCorner(150) * 3.6;
    TRACK.forEach(function (sg) { var n = Math.round(sg[1] / ds), vc = sg[0] === 'S' ? 1e9 : vCorner(sg[2]); for (var i = 0; i < n; i++) lim.push(vc); });
    var N = lim.length, vel = new Array(N);
    vel[0] = lim[N - 1] > 1e8 ? 20 : lim[N - 1];
    for (var i = 0; i < N - 1; i++) vel[i + 1] = Math.min(lim[i + 1], Math.sqrt(Math.max(0, vel[i] * vel[i] + 2 * accel(vel[i]) * ds)), lo);
    for (i = N - 2; i >= 0; i--) { var v1 = vel[i + 1], vb = Math.sqrt(v1 * v1 + 2 * (decel * (1 + 0.85 * (czfAt(v1) + czrAt(v1)) * qq(v1) / (mTot * G)) + qq(v1) * cdaAt(v1) / mTot) * ds); if (vb < vel[i]) vel[i] = vb; }
    var lap = 0, eW = 0, eB = 0;
    for (i = 0; i < N - 1; i++) {
      lap += 2 * ds / (vel[i] + vel[i + 1]);
      var Fp = m.meff * (vel[i + 1] * vel[i + 1] - vel[i] * vel[i]) / (2 * ds) + roadF((vel[i] + vel[i + 1]) / 2);
      if (Fp > 0) eW += Fp * ds; else eB -= Fp * ds;                            /* hajtó munka / fékezési energia egy körön (J) */
    }
    m.lap = lap;
    /* --- energiafogyasztás: menetellenállás + gyorsítás, a motor hatásfokával (súrlódás, fojtás), becslés --- */
    var lhv = E.ev ? 0 : FUEL[E.fuel].lhv * 1e6, PACC = 0.7, eta = E.eta;
    function cruise(vk, heat) {                                                /* állandó sebesség: l vagy kWh / 100 km */
      var v = vk / 3.6, Pw = roadF(v) * v / 1000;
      if (E.ev) return (Pw / eta + 0.5 + (heat || 0)) * 1000 * 100000 / v / 3.6e6;
      var f = iceFuelKw(E, Pw / 0.92 + PACC, cruiseRpm(E, vk, c)) * (E.hyb && vk <= 60 ? 0.8 : 1);
      return f * 1000 * 100000 / v / lhv;
    }
    function city(heat) {                                                      /* városi ciklus: km-enként 3 gyorsítás 0→50, átlag 30 km/h, 40 s állás */
      var vc = 50 / 3.6, Ek = 3 * 0.5 * m.meff * vc * vc, Er = (m.crr * mTot * G + qq(8.3) * 1.3 * m.cda) * 1000, tD = 120, tI = 40, J;
      if (E.ev) return ((Ek * 0.35 + Er) / eta / 0.97 + (0.5 + (heat || 0)) * 1000 * (tD + tI)) * 100 / 3.6e6;   /* 65% visszatöltés */
      if (E.hyb) J = iceFuelKw(E, (Ek * 0.5 + Er) / 0.92 / tD / 1000 + PACC, 1800) * 1000 * tD * 0.85;              /* 50% visszatöltés, állva leáll */
      else J = iceFuelKw(E, (Ek + Er) / 0.92 / tD / 1000 + PACC, 1900) * 1000 * tD + iceFuelKw(E, PACC, E.idle) * 1000 * tI * 0.5; /* start-stop: az állás felében leáll */
      return J * 100 / lhv;
    }
    m.eu = E.ev ? 'kWh' : 'l';
    m.fuel50 = cruise(50); m.fuel90 = cruise(90); m.fuel130 = cruise(130); m.fuelCity = city();
    /* vegyes: 30% város, 40% országút (~90 km/h, előzésekkel), 30% autópálya (130 km/h) */
    m.fuel = 0.3 * m.fuelCity + 0.4 * m.fuel90 * 1.12 + 0.3 * m.fuel130 * 1.04;
    var price1 = E.ev ? FUEL.e.ft * 1.1 : FUEL[E.fuel].ft;                    /* villanyautó: +10% töltési veszteség */
    m.cCity = m.fuelCity * price1; m.c130 = m.fuel130 * price1; m.c100 = m.fuel * price1;
    m.cost = m.fuel / 100 * KM_YEAR * price1;
    m.co2 = E.ev ? 0 : m.fuel * FUEL[E.fuel].co2 * 10;                         /* g/km = l/100 km · kg/l · 10 */
    m.co2grid = E.ev ? m.fuel * 1.1 * FUEL.e.grid / 100 : null;
    /* egy pályakör energiája: hajtó munka / hatásfok (teljes terhelésen a motor hatásfoka jobb, a hajtásláncé ~92%) */
    m.lapE = E.ev ? (eW / 0.9 - eB * 0.25 * 0.85) / 3.6e6 : eW / 0.92 / (eta * 0.82) / lhv;
    m.dbPass = E.db;
    if (E.ev) {
      var heat = 4.0 / E.H.cop;                                                /* −5 °C: ~4 kW fűtési igény, hőszivattyúval COP-szor kevesebb áram */
      var wint = (0.5 * city(heat) + 0.5 * cruise(90, heat)) * 1.1;            /* hideg gumi, sűrűbb levegő, akkufűtés: +10% */
      m.fuelWinter = wint;
      m.rC = E.usable / m.fuelCity * 100; m.rH = E.usable / m.fuel130 * 100; m.rW = E.usable * E.CE.cold / wint * 100; m.rMix = E.usable / m.fuel * 100;
      m.chg = E.chg; m.evLaps = E.usable / m.lapE;
      /* pályán: az akku és a motor melegszik (veszteség ~ 8% + 3%·C-szám), a hűtés ~4 kW-ot visz el; 50 °C fölött a vezérlés visszaveszi a teljesítményt */
      var Pb = m.lapE * 3.6e6 / lap, Cr = Pb / 1000 / c.bat, Q = (0.08 + 0.03 * Cr) * m.lapE * 3.6e6 - 4000 * lap;
      var Cth = E.packM * 900 * 0.3 + E.MO.units.length * E.MT.m * 450, Tb = 35, pf = 1, dl = null;
      for (var lp = 1; lp <= 10; lp++) { Tb += Q * pf / Cth; if (Tb > 50) { if (dl == null) dl = lp; pf = Math.max(0.5, 1 - (Tb - 50) / 15 * 0.5); } if (lp === 5) m.avail5 = pf * 100; }
      m.derateLap = dl; m.batT5 = 35 + 5 * Q / Cth;
    }
    /* --- fordulókör: D = 2·(L / sin δ + nyomtáv/2); a nagy felni / széles gumi / távtartó kisebb kormányszöget enged --- */
    var dl = 37 - 0.8 * Math.max(0, c.rim - 16) - 0.05 * c.spacer;
    m.turn = 2 * (L / Math.sin(dl * Math.PI / 180) + m.track / 2);
    /* --- kényelem (0–10) és zaj (dB, 100 km/h, utastér) --- */
    var cf = B.cf + 0.025 * (ts.sw - 95) - 0.08 * Math.max(0, m.unspr - 42) - (TI.id === 'felslick' ? 1 : TI.id === 'slick' ? 1.5 : 0) -
      (c.chassis === 'cso' ? 2 : c.chassis === 'szen' ? 0.5 : 0) - (c.cage === 'ketrec' ? 1 : c.cage === 'kered' ? 0.3 : 0) - Math.max(0, (B.ride - c.ride) / 30) - (PD.id === 'verseny' ? 0.3 : 0) +
      (E.ev ? 0.4 : (E.L.bal - 5) * 0.08 - (E.dz ? 0.2 : 0));                  /* motor: rezgés (kiegyensúlyozottság), dízel-zörgés; villany: néma, rezgésmentes */
    m.comfort = clamp(cf, 0, 10);
    m.noise = 67 + TI.nz + 0.2 * (c.rim - 16) + (c.under === 'nyitott' ? 1 : c.under === 'teljes' ? -0.5 : 0) + (c.chassis === 'cso' ? 5 : c.chassis === 'szen' ? 2 : c.chassis === 'alu' ? 0.5 : 0) +
      (c.panels === 'komp' ? 1 : 0) + (c.cage === 'ketrec' ? 1 : 0) + (B.id === 'roadster' ? 3 : 0) + (B.id === 'suv' ? 0.5 : 0) +
      (E.ev ? -2 : E.dz ? 1 : 0) + (c.exh === 'sport' ? 1 : c.exh === 'verseny' ? 4 : 0) + (c.mirror === 'kamera' ? -0.5 : c.mirror === 'kicsi' ? -0.3 : 0) + (c.wing === 'allithato' ? 0.5 : 0);
    /* --- kopás és szerviz (Ft / 10 000 km): alkatrész + munkadíj, osztva az élettartammal --- */
    var trk = mode === 'palya';
    function tirePrice() { return TI.p17 * (1 + 0.13 * (c.rim - 17)); }
    var tLife = (trk ? TI.life[1] : (TI.life[0] || 2000)) * Math.min(1.1, Math.pow(1294 / mTot, 0.8)); /* nehezebb autó (pl. nagy akku) gyorsabban koptatja */
    var wear = { tire: 4 * tirePrice() / tLife * 10000 };
    function axleWear(ax) {
      var b = c[ax], rear = ax === 'r', out = {};
      if (b.type === 'dob') {
        var shoeLife = (trk ? 9000 : 90000), drumLife = trk ? 15000 : 150000;
        out.padLife = shoeLife; out.discLife = drumLife;
        out.cost = (15000 + 1.6 * LABOR) / shoeLife * 10000 + (26000 * sq(b.d / 228) + 0.8 * LABOR) / drumLife * 10000;
        return out;
      }
      var ty = byId(BTYPES, b.type), pc = PISTONS[b.pist], pk = rear ? m.tpeakR : m.tpeak, fw = fricWin(b, PD, 200);
      var life = PD.life * (rear ? 1.7 : 1) * (pc.pa / 55) * (trk ? (b.mat === 'vas' ? PD.tf : b.mat === 'cc' ? 0.2 : 0.5) : (E.ev ? 2.2 : E.hyb ? 1.6 : 1)); /* közúton a visszatöltő fékezés kíméli a betétet */
      if (pk > fw.hi) life *= 0.5;                                              /* hőablak fölött gyorsan ég a betét */
      var dLife;
      if (b.mat === 'vas') dLife = (b.type === 'tomor' ? 70000 : b.type === 'perf' ? 55000 : 80000) / PD.dw * (rear ? 1.5 : 1) * (trk ? 0.06 : 1);
      else if (b.mat === 'cc') dLife = (trk ? 30000 : 200000);
      else dLife = trk ? 3000 : 6000;                                           /* szén-szén: oxidáció */
      var padP = b.mat === 'vas' ? PD.p : b.mat === 'cc' ? 180000 : 350000;
      var discP = b.mat === 'vas' ? 32000 * (b.type === 'tomor' ? 0.7 : b.type === 'perf' ? 1.7 : 1) * sq(b.d / 280) : (b.mat === 'cc' ? 1800000 : 3500000) * sq(b.d / 350);
      out.padLife = life; out.discLife = dLife;
      out.cost = (padP + pc.t * LABOR) / life * 10000 + (discP + 1.4 * LABOR) / dLife * 10000;
      return out;
    }
    m.wF = axleWear('f'); m.wR = axleWear('r');
    var misc = (c.under === 'nyitott' && !trk && c.chassis === 'acel' ? 15000 : 0) + (c.wheel === 'magn' ? 12000 : 0) + (c.chassis === 'szen' ? 40000 : 0) + (c.under === 'teljes' ? 4000 : 0);
    /* motor / hajtás szervize (Ft / 10 000 km): olajcsere (15 000 km-enként; pályán ~6× gyakrabban), gyújtógyertya (60 000 km), turbó-tartalék,
     * dízel: AdBlue + részecskeszűrő (városban rövid utakon sokkal gyakrabban gond!), villanyautó: szinte csak szűrők, folyadékok */
    var svcE;
    if (E.ev) svcE = 9000 + (trk ? 20000 : 0);
    else {
      var oilL = 1.2 + 1.5 * E.disp + (c.oil === 'szaraz' ? 3 : 0);
      svcE = (oilL * 4800 + 7000 + 0.5 * LABOR) / 15000 * 10000 * (trk ? 6 : 1) +
        (E.dz ? 0 : (E.cyl * 4500 + E.L.spark * LABOR) / 60000 * 10000 * (trk ? 3 : 1)) +
        (E.P.boost ? 25000 * (trk ? 4 : 1) : 0) + (E.dz ? 3600 + (c.use === 'varos' && !trk ? 32000 : 8000) : 0) +
        (E.hyb ? 6000 : 0) + (c.oil === 'szaraz' ? 8000 : 0) + (c.exh !== 'gyari' ? 2000 : 0) + (trk ? E.kw * 120 : 0);
    }
    m.svcEng = svcE + AE.svc;
    m.service = wear.tire + m.wF.cost + m.wR.cost + misc + m.svcEng;
    m.serviceTire = wear.tire;
    m.perDay = m.service / 10000 * 250;                                         /* pályanap ≈ 250 km */
    /* --- összár --- */
    function brakePrice(b) {
      if (b.type === 'dob') return 2 * 26000 * sq(b.d / 228) + 2 * 25000;
      var discP = b.mat === 'vas' ? 32000 * (b.type === 'tomor' ? 0.7 : b.type === 'perf' ? 1.7 : 1) * sq(b.d / 280) : (b.mat === 'cc' ? 1800000 : 3500000) * sq(b.d / 350);
      return discP + 2 * PISTONS[b.pist].p + (b.mat === 'vas' ? PD.p : 200000);
    }
    m.price = B.price + CH.price + PN.price + U.price + CG.price + 30000 * (c.wb - B.wb) +
      4 * W.p17 * (1 + 0.12 * (c.rim - 17)) + 4 * tirePrice() + brakePrice(c.f) + brakePrice(c.r) + (c.hb === 'kulon' ? HB.price : 0) + (c.spacer ? 60000 : 0) +
      (E.price - BS.price) + AE.p + (m.rebuild ? 1500000 : 0);                 /* motor-felár a gyári alapmotorhoz képest, aero elemek, motortér-átépítés */
    m.fix = CH.fix * (c.panels === 'alu' ? 1.3 : c.panels === 'komp' ? 0.85 : 1);
    m.ts = ts;
    m.maxF = maxBrake(c, c.f); m.maxR = maxBrake(c, c.r);
    m.hbOk = c.hb === 'kulon' || (c.hb === 'integr' && (c.r.type === 'dob' || c.r.pist <= 2));
    /* hűtés pályán: a hőigény ~ teljesítmény, a gyári hűtő a motorhoz méretezett (0,6 + 0,4·P/110); a nyílás mérete szoroz */
    m.heat = E.ev ? 0 : E.cool / (130 * AE.cool * (0.6 + 0.4 * E.cool / 110));
    m.clear = c.ride - (c.front === 'splitter' || c.front === 'canard' ? 25 : c.front === 'ajak' ? 10 : 0) - (c.diff === 'verseny' ? 10 : 0);
    /* --- mennyire illik a használathoz (0–100, súlyozott pontszám) --- */
    function lin(x, bad, good) { return clamp((x - bad) / (good - bad), 0, 1) * 100; }
    m.fit = {
      varos: 0.3 * lin(m.cCity, 4500, 1200) + 0.2 * lin(m.price, 25e6, 7e6) + 0.15 * lin(m.turn, 12.5, 9.5) + 0.15 * lin(m.comfort, 3, 8) + 0.2 * lin(m.clear, 70, 140),
      autopalya: 0.35 * lin(m.c130, 7000, 2000) + 0.2 * lin(-m.ost130, -0.025, 0.01) + 0.15 * lin(m.noise, 72, 63) + 0.15 * lin(m.comfort, 3, 8) + 0.15 * lin(m.vmax, 150, 210),
      palya: 0.4 * lin(m.lap, 92, 74) + 0.15 * lin(m.vcF, 125, 165) + 0.2 * lin(m.stopH, 45, 30) + 0.1 * lin(-Math.abs(m.ost200 + 0.01), -0.06, 0) +
        0.15 * (E.ev ? (m.derateLap && m.derateLap <= 3 ? 30 : m.derateLap && m.derateLap <= 6 ? 65 : 100) : m.heat > 1 ? 30 : 100)
    };
    m.score = m.fit[c.use] != null ? m.fit[c.use] : m.fit.varos;
    m.rules = rules(c, mode, m);
    return m;
  }
  /* mintapálya: [S = egyenes, hossz m] vagy [C = kanyar, ívhossz m, sugár m] */
  var TRACK = [['S', 450], ['C', 78, 25], ['S', 200], ['C', 90, 60], ['S', 140], ['C', 220, 130], ['S', 260], ['C', 70, 35], ['S', 120], ['C', 80, 45], ['S', 160], ['C', 260, 220], ['S', 200], ['C', 150, 90], ['S', 100], ['C', 60, 30]];
  var REF = { cap: 1, mass: 1300 };
  /* motortér mérete karosszériánként (a motor „size” értékével összevetve) */
  var BAY = { ferde: 2, roadster: 3, szedan: 3, kombi: 3, kupe: 3.5, suv: 3.5 };
  /* a gyári alapmotor (1,4 l turbó soros 4, ~110 kW) hajtásrendszere: ehhez képest számoljuk a többi motor tömeg- és árkülönbségét */
  var BSYS = null, K_ACC = 0.75;
  function baseSys() {
    if (!BSYS) { var e = engine(DEFAULTS.kozut); BSYS = { sys: e.sys, front: e.front, hm: e.hm, price: e.price, kw: e.kw }; K_ACC = 0.75 * 110 / e.pavg; }
    return BSYS;
  }
  (function () {
    var d = DEFAULTS.kozut, P = byId(PADS, d.pad);
    REF.cap = capOf(d.f, P) + capOf(d.r, P, true);
  })();

  /* ---------- szabályellenőrzés (általános szabályok, egyszerűsítve) ---------- */
  function rules(c, mode, m) {
    var R = [], road = mode === 'kozut', TI = byId(TIRES, c.tire), B = byId(BODIES, c.body);
    function add(lvl, t) { R.push({ lvl: lvl, t: t }); }
    /* mindkét módban: szerelhetőség */
    if (c.f.d > m.maxF) add('fail', T('🔧 Az első {x} nem fér be a {r}" felnibe (legfeljebb kb. {m} mm fér el) – nagyobb felni vagy kisebb fék kell.', { x: c.f.type === 'dob' ? T('dob') : T('tárcsa és nyereg'), r: c.rim, m: Math.floor(m.maxF) }));
    if (c.r.d > m.maxR) add('fail', T('🔧 A hátsó {x} nem fér be a {r}" felnibe (legfeljebb kb. {m} mm fér el).', { x: c.r.type === 'dob' ? T('dob') : T('tárcsa és nyereg'), r: c.rim, m: Math.floor(m.maxR) }));
    if (c.r.d > c.f.d && c.r.type !== 'dob') add('warn', T('⚖️ Hátul nagyobb a tárcsa, mint elöl: fékezéskor a súly előre kerül, ezért elöl kell a nagyobb fék.'));
    if (m.bias < m.ideal - 0.12) add('warn', T('⚖️ Túl erős a hátsó fék: hátul blokkolna a kerék (az ABS/EBD visszaveszi, de nő a féktáv).'));
    if (m.bias > m.ideal + 0.15) add('warn', T('⚖️ Szinte csak elöl fékez: a hátsó gumi tapadása kihasználatlan, gyorsabban kopik az első fék.'));
    if (c.wheel === 'acel' && c.rim > 17) add('warn', T('⚙️ {r}" acél lemezfelni ritka és nehéz – ekkora méretben alufelni a szokásos.', { r: c.rim }));
    if (m.ts.sw < 75) add('warn', T('🕳️ Nagyon alacsony gumiprofil (oldalfal ~{s} mm): kátyúban, padkán könnyen sérül a felni és a gumi, rázós.', { s: Math.round(m.ts.sw) }));
    if (m.ts.sw > 140) add('warn', T('🎈 Nagyon magas gumioldalfal: puha, „úszós” kormányzás.'));
    if (m.tpeak > 650) add('warn', T('🔥 Az első tárcsa {t} °C-ra melegszik: a fékfolyadék felforrhat, a pedál „elmegy” – nagyobb, hűtött tárcsa vagy hőállóbb betét kell.', { t: Math.round(m.tpeak) }));
    if (road) {
      if (c.tire === 'slick') add('fail', T('⛔ Slick gumi: nincs mintázata és közúti jóváhagyása – közúton tilos, vizes úton életveszélyes.'));
      if (!m.hbOk && c.hb === 'integr') add('fail', T('⛔ Nincs működő rögzítőfék (kézifék): a 4–6 dugattyús fix nyereg nem tartalmaz kézifék-mechanikát, külön egység kell.'));
      if (c.hb === 'nincs') add('fail', T('⛔ Közúti autóban kötelező a működő rögzítőfék.'));
      if (c.f.mat === 'szsz' || c.r.mat === 'szsz') add('fail', T('⛔ Szén-szén fék: hidegen alig fog, közúti jóváhagyása általában nincs – utcán veszélyes.'));
      if (c.chassis === 'cso') add('fail', T('⛔ Csővázas, egyedi építésű váz: nincs gyűrődő zónája, az ütközésvédelmi követelményeket ebben a formában nem teljesíti – így forgalomba nem helyezhető.'));
      if (c.spacer > 25) add('fail', T('⛔ Kilógó kerék: {s} mm-es nyomtávszélesítésnél a kerék kilóg a sárvédő alól (a futófelületet takarni kell).', { s: c.spacer }));
      if (c.ride < 90) add('fail', T('⛔ Túl alacsony hasmagasság ({r} mm): fekvőrendőrön, kátyún felül, a műszaki vizsgán nem menne át.', { r: c.ride }));
      else if (c.ride < B.ride - 40) add('warn', T('⬇️ Erősen ültetett autó: padkán, mélygarázs-rámpán felülhet.'));
      if (c.pad === 'verseny' && c.f.mat === 'vas') add('warn', T('🧊 Versenybetét közúton: hidegen gyengén fog (reggel az első fékezés hosszabb!), sok por, csikorgás. Sok versenybetétnek nincs közúti jóváhagyása.'));
      if (c.tire === 'felslick') add('warn', T('🌧️ Félslick közúton: szárazon kiváló, de vizes úton és hidegben gyenge.'));
      if (c.cage === 'ketrec') add('warn', T('🛡️ Hegesztett ketrec közúton: párnázás nélkül ütközéskor fejsérülést okozhat; a beépítéshez külön vizsgálat/jóváhagyás kellhet.'));
      if (c.f.mat === 'cc' || c.r.mat === 'cc') add('warn', T('🟡 Karbon-kerámia közúton: létezik közúti kivitel, de nagyon drága; hidegen és vizesen az első fékezéseknél gyengébben harap – számíts rá!'));
      if (c.wheel === 'magn' && (c.tire === 'teli' || c.tire === 'negy')) add('warn', T('🧂 Magnéziumfelni téli (sózott) úton gyorsan korrodál.'));
      if (c.wheel === 'szen') add('warn', T('🕳️ Szénszálas felni közúton: kátyú, padka után ellenőrizni kell, a sérülése nem javítható.'));
      if (c.tire === 'teli') add('info', T('❄️ Téli gumi nyáron: hosszabb féktáv, gyors kopás – csak hideg időre való.'));
      if (c.spacer > 0 || c.rim > 18 || c.ride < B.ride - 30) add('info', T('📝 A futómű és a kerék méretének módosítását általában be kell jegyeztetni (műszaki vizsgálat).'));
    } else {
      if (c.cage === 'nincs') add('warn', T('⛑️ Pályára bukókeret vagy ketrec ajánlott (sok versenysorozatban kötelező), főleg nyitott autónál.'));
      if (c.cage === 'nincs' && B.id === 'roadster') add('fail', T('⛔ Nyitott autó borulásvédelem nélkül pályán: a legtöbb rendezvényen nem engedik rajthoz.'));
      if (c.tire === 'teli') add('warn', T('🔥 Téli gumi pályán: túlmelegszik, kenődik, gyorsan elfogy, és csúszik.'));
      if (c.tire === 'nyari' || c.tire === 'negy') add('info', T('🛞 Utcai gumival is lehet pályanapozni, de hamar túlmelegszik – félslick vagy slick az igazi.'));
      if (c.pad === 'org' || c.pad === 'ker') add('warn', T('🔥 Utcai betét pályán: néhány kör után elfárad (fékhalványulás).'));
      if (c.r.type === 'dob') add('warn', T('🥁 Dobfék pályán: ismételt fékezésnél gyorsan felmelegszik és gyengül.'));
      if (c.f.type === 'tomor') add('warn', T('⭕ Tömör első tárcsa pályán: gyorsan túlmelegszik.'));
      if (c.body === 'suv') add('warn', T('🚐 Magas tömegközéppont: pályán sokat dől, és felborulhat.'));
      if (c.under === 'teljes') add('info', T('🌬️ A sima has pályán is előny, de a fékekhez és a váltóhoz hűtőlevegő-csatorna kell.'));
      add('info', T('🧯 Pályán ezen felül általában kell: tűzoltó készülék, versenyülés és öv, áramtalanító, vontatószem – ez a rész ezekkel még nem foglalkozik.'));
    }
    rules23(c, mode, m, add);
    return R;
  }

  /* ---------- 2–3. rész szabályai (általános, óvatos megfogalmazás; konkrét jogszabályi számok nélkül) ---------- */
  function rules23(c, mode, m, add) {
    var road = mode === 'kozut', E = m.E, AE = m.AE, kmh = function (x) { return Math.round(x); };
    /* aerodinamika */
    if (m.ost200 > 0.035) add('warn', T('🌬️ Nagy sebességnél túlkormányzott: elöl sokkal több a leszorítóerő, mint hátul – gyors kanyarban, fékezéskor a far könnyen kicsúszik. Tegyél hátra szárnyat / spoilert, vagy vegyél vissza elöl.'));
    if (m.ost200 < -0.09) add('warn', T('🌬️ Nagy sebességnél erősen alulkormányzott: hátul sokkal több a leszorítás – az autó stabil, de gyors kanyarban „tolja az orrát”. Kisebb szárnyszög vagy több első leszorítás kell.'));
    if (c.wing === 'allithato' && c.wingAng > 12) add('info', T('📐 {a}°-os szárnyszög: 12° fölött az áramlás kezd leválni a szárnyról – az ellenállás tovább nő, a leszorítás alig.', { a: c.wingAng }));
    if (c.diff === 'verseny' && c.under !== 'teljes') add('warn', T('🦇 A versenydiffúzor burkolatlan has mellett alig működik – az 1. részben válassz teljesen leburkolt hasat!'));
    if (c.ride < 70 && (c.diff !== 'nincs' || c.under === 'teljes')) add('warn', T('⬇️ Nagyon alacsony hasmagasság: a padló „leülhet” (az áramlás elakad), a leszorítóerő hirtelen megszűnhet, az autó rángathat.'));
    if (m.clear < 85 && (c.front === 'splitter' || c.front === 'canard')) add(road ? 'warn' : 'info', T('🔪 A splitter alja csak kb. {x} mm-re van az úttól: padkán, rámpán, pályán a rázókövön letörhet.', { x: Math.round(m.clear) }));
    if (road) {
      if (c.front === 'canard') add('fail', T('⛔ Éles, kiálló kanárdok: közúton a kiálló, éles elemek a gyalogosokra veszélyesek – általában nem engedélyezhetők.'));
      if (c.front === 'splitter') add('info', T('📝 Kiálló splitter közúton: lekerekített, rugalmas szélű kivitel kell, és a módosítást általában be kell jegyeztetni.'));
      if (c.wing === 'allithato') add('info', T('📝 Hátsó szárny közúton: nem lóghat túl a karosszéria szélességén, nem lehet éles széle, szilárdan rögzítve kell lennie, és ne takarja a hátra látást – a beépítést általában vizsgálni, jóváhagyatni kell.'));
      if (c.mirror === 'kamera') add('info', T('📷 Kameratükör: csak jóváhagyott (típusengedélyes) rendszer használható – a tükröt nem lehet egyszerűen elhagyni.'));
      if (c.use === 'varos' && (c.front === 'splitter' || c.wing === 'allithato')) add('info', T('🏙️ Városban (50 km/h alatt) a szárny és a splitter szinte semmi leszorítást nem ad – itt csak tömeg, ár és sérülésveszély.'));
    } else {
      if (c.cool === 'zsalu') add('warn', T('🪟 Hűtőzsalu pályán: tartós teljes terhelésnél nyitva kell lennie – ott nincs haszna.'));
    }
    if (!E.ev && m.heat > 1 && !road) add('warn', T('🌡️ Pályán ekkora teljesítményhez kevés a hűtés: a hűtőfolyadék és az olaj túlmelegszik néhány kör után – nagyobb hűtőnyílás kell (2. rész).'));
    if (!E.ev && m.heat > 1.25 && road) add('info', T('🌡️ Nyáron, hosszú emelkedőn a hűtés a határon van – erős motorhoz nagyobb hűtő kell.'));
    /* motor */
    if (m.nofit) add('fail', T('🔧 A(z) {l} motor nem fér el ebben a karosszériában ({b}): túl hosszú / széles a motortérhez – válassz nagyobb karosszériát vagy kisebb motort.', { l: E.L.n, b: byId(BODIES, c.body).n }));
    else if (m.rebuild) add('warn', T('🔧 A(z) {l} motorhoz át kell építeni a motorteret (hosszabb orr, más tartók): +25 kg, kb. +1,5 M Ft.', { l: E.L.n }));
    if (!E.ev && E.L.tr === 'nem') add('info', T('↕️ A(z) {l} motort hosszában kell beépíteni: hátsó- vagy összkerékhajtás jár hozzá (a hajtást a 4. részben választhatod).', { l: E.L.n }));
    if (!E.ev && E.L.tr === 'szuk') add('info', T('↔️ A soros 5 keresztben csak szűkösen fér el – nagyobb autóban szokás.'));
    if (m.drive === 'fwd' && E.kw > 180) add('warn', T('🛞 {k} kW elsőkerék-hajtással: gyorsításkor kipörög a kerék, a kormány „rángat” (nyomatékkormányzás). Ekkora teljesítményhez összkerékhajtás való (4. rész).', { k: Math.round(E.kw) }));
    if (E.kw / m.mass > 0.15 && c.f.d < 320) add('warn', T('🛑 Erős motor kis első fékkel: {w} W/kg teljesítménysűrűséghez nagyobb (legalább ~320 mm-es) első tárcsa ajánlott (1. rész).', { w: Math.round(E.kw / m.mass * 1000) }));
    if (E.dz && c.use === 'varos' && road) add('warn', T('🛢️ Dízel városi, rövid utakra: a részecskeszűrő nem tud kiégni (regenerálni) – eltömődik, drága javítás. Dízel inkább sok hosszú úthoz való.'));
    if (c.exh === 'verseny' && !E.ev) {
      if (road) add('fail', T('⛔ Versenykipufogó katalizátor és részecskeszűrő nélkül: nem teljesíti a kibocsátási előírásokat, és túl hangos – közúton tilos.'));
      else add('warn', T('📯 Nagyon hangos ({d} dB körül): sok pályán zajkorlát van (pl. csendes napok) – nem biztos, hogy beengednek.', { d: Math.round(m.dbPass) }));
    }
    if (c.exh === 'sport' && road && !E.ev) add('info', T('🎺 Sportkipufogó közúton csak jóváhagyott (bevizsgált) kivitelben, a zajhatáron belül.'));
    if (!road && !E.ev && c.oil === 'nedves' && m.latG > 1.05) add('warn', T('🛢️ Nedves karter {g} g oldalgyorsuláson: hosszú kanyarban az olaj kifolyik a szívócső alól – olajnyomás-esés, motorkár! Terelőlemez vagy száraz karter kell.', { g: num(m.latG, 2) }));
    if (E.ev) {
      if (E.batLim) add('info', T('🔋 Az akku ({k} kWh) csak kb. {p} kW-ot tud leadni, a motorok {q} kW-ot bírnának: nagyobb akku vagy NMC cella kell a teljes teljesítményhez.', { k: c.bat, p: Math.round(E.batKw), q: Math.round(E.kwMot) }));
      if (!road && m.derateLap && m.derateLap <= 4) add('warn', T('🌡️ Pályán az akku és a motor gyorsan melegszik: kb. a(z) {n}. kör után a vezérlés visszaveszi a teljesítményt.', { n: m.derateLap }));
      if (!road) add('info', T('🔋 Egy töltéssel kb. {n} kör (~{k} km) fér bele a mintapályán – utána töltés.', { n: Math.round(m.evLaps), k: Math.round(m.evLaps * 2.64) }));
      if (road && m.mass > 2000) add('info', T('⚖️ Nagyon nehéz autó (> 2 t): ellenőrizd a gumi teherbírási indexét, és számíts gyorsabb gumikopásra.'));
    }
    if (m.vlim === 'el' && E.ev) add('info', T('⚡ A végsebességet a gyártó elektronikusan {v} km/h-ra korlátozza (az akku és a motor kímélése miatt).', { v: kmh(m.vmax) }));
  }

  /* ======================================================================
   * SVG ábrák
   * ====================================================================== */
  function pts(B, list, xF, xR, G0, dy) {
    return list.map(function (p) { var r = p[0] === 'R', x = (r ? xR + p[1] : xF + p[0]), y = r ? p[2] : p[1]; return (x).toFixed(1) + ',' + (G0 - y - dy).toFixed(1); }).join(' ');
  }
  /* oldalnézeti autó: 1 egység = 1 cm; az autó balra néz */
  function carSvg(c, m, opt) {
    opt = opt || {};
    var B = byId(BODIES, c.body), W = byId(WHEELS, c.wheel), wb = c.wb, len = B.ov[0] + wb + B.ov[1], pad = 18;
    var Wd = 480, G0 = 185, xF = (Wd - len) / 2 + B.ov[0], xR = xF + wb, dy = (c.ride - B.ride) / 10;
    var ts = m ? m.ts : tireSize(c), tr = ts.dt / 20, rr = c.rim * 2.54 / 2;
    var body = '<polygon class="at-body" points="' + pts(B, B.out.concat([['R', B.ov[1] * 0.6, B.ride / 10 + 6], [-B.ov[0] * 0.7, B.ride / 10 + 6]]), xF, xR, G0, dy) + '"/>' +
      '<polygon class="at-win" points="' + pts(B, B.win, xF, xR, G0, dy) + '"/>';
    function wheel(x, b, ax) {
      var cy = G0 - tr, s = '<circle cx="' + x + '" cy="' + cy + '" r="' + (tr + 3) + '" class="at-arch"/>' +
        '<circle cx="' + x + '" cy="' + cy + '" r="' + tr + '" class="at-tire"/>';
      var br = b.d / 20, fit = b.d <= (ax === 'f' ? (m ? m.maxF : 999) : (m ? m.maxR : 999));
      if (b.type === 'dob') s += '<circle cx="' + x + '" cy="' + cy + '" r="' + br + '" class="at-drum' + (fit ? '' : ' at-nofit') + '"/>';
      else {
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + br + '" class="at-disc at-m-' + b.mat + (fit ? '' : ' at-nofit') + '"/>';
        if (b.type === 'perf') for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2; s += '<circle cx="' + (x + Math.cos(a) * br * 0.78).toFixed(1) + '" cy="' + (cy + Math.sin(a) * br * 0.78).toFixed(1) + '" r="0.9" class="at-hole"/>'; }
        var ca = -2.2, cr = br - 2.5, cw = 3 + b.pist * 0.9;
        s += '<path class="at-cal' + (b.pist >= 4 ? ' big' : '') + (b.mat !== 'vas' ? ' cc' : '') + '" d="M' + (x + Math.cos(ca - 0.5) * (cr - 3)).toFixed(1) + ',' + (cy + Math.sin(ca - 0.5) * (cr - 3)).toFixed(1) +
          ' A' + (cr - 3) + ',' + (cr - 3) + ' 0 0 1 ' + (x + Math.cos(ca + 0.5) * (cr - 3)).toFixed(1) + ',' + (cy + Math.sin(ca + 0.5) * (cr - 3)).toFixed(1) +
          ' L' + (x + Math.cos(ca + 0.5) * (cr + cw)).toFixed(1) + ',' + (cy + Math.sin(ca + 0.5) * (cr + cw)).toFixed(1) +
          ' A' + (cr + cw) + ',' + (cr + cw) + ' 0 0 0 ' + (x + Math.cos(ca - 0.5) * (cr + cw)).toFixed(1) + ',' + (cy + Math.sin(ca - 0.5) * (cr + cw)).toFixed(1) + 'Z"/>';
      }
      /* felni */
      if (W.id === 'acel') {
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + rr + '" class="at-rim-steel"/>';
        for (var k = 0; k < 6; k++) { var aa = k / 6 * Math.PI * 2; s += '<circle cx="' + (x + Math.cos(aa) * rr * 0.62).toFixed(1) + '" cy="' + (cy + Math.sin(aa) * rr * 0.62).toFixed(1) + '" r="' + (rr * 0.13).toFixed(1) + '" class="at-steelhole"/>'; }
      } else {
        var sw = W.id === 'kovacs' || W.id === 'szen' ? 1.8 : W.id === 'magn' ? 2.2 : 3;
        for (var j = 0; j < 5; j++) { var a2 = j / 5 * Math.PI * 2 - Math.PI / 2; s += '<line x1="' + x + '" y1="' + cy + '" x2="' + (x + Math.cos(a2) * rr).toFixed(1) + '" y2="' + (cy + Math.sin(a2) * rr).toFixed(1) + '" stroke="' + W.col + '" stroke-width="' + sw + '" stroke-linecap="round"/>'; }
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="' + W.col + '" stroke-width="1.6"/>';
      }
      s += '<circle cx="' + x + '" cy="' + cy + '" r="' + (rr * 0.18).toFixed(1) + '" fill="' + (W.id === 'acel' ? '#4b5563' : W.col) + '"/>';
      return s;
    }
    var dim = opt.thumb ? '' : '<g class="at-dim"><line x1="' + xF + '" y1="' + (G0 + 7) + '" x2="' + xR + '" y2="' + (G0 + 7) + '"/><line x1="' + xF + '" y1="' + (G0 + 3) + '" x2="' + xF + '" y2="' + (G0 + 11) + '"/><line x1="' + xR + '" y1="' + (G0 + 3) + '" x2="' + xR + '" y2="' + (G0 + 11) + '"/>' +
      '<text x="' + ((xF + xR) / 2) + '" y="' + (G0 + 21) + '" text-anchor="middle">' + esc(T('tengelytáv {x} cm', { x: wb })) + '</text></g>';
    var ex = opt.thumb ? { s: '', top: '' } : extrasSvg(c, m, B, xF, xR, G0, dy, opt);
    return '<svg class="at-car' + (opt.thumb ? ' thumb' : '') + (opt.flow ? ' flow' : '') + '" viewBox="0 ' + (opt.thumb ? 10 : opt.flow ? -75 : 0) + ' ' + Wd + ' ' + (opt.thumb ? 180 : opt.flow ? 285 : 210) + '" role="img" aria-label="' + esc(T('Az autó oldalnézetből: {b}, {r}" felni', { b: B.n, r: c.rim })) + '">' +
      '<line x1="0" y1="' + G0 + '" x2="' + Wd + '" y2="' + G0 + '" class="at-ground"/>' + body + ex.s + wheel(xF, c.f, 'f') + wheel(xR, c.r, 'r') + '<g class="at-xray">' + ex.top + '</g>' + dim + '</svg>';
  }
  /* ---------- 2–3. rész a rajzon: szárny, splitter, diffúzor, a motor / akku helye, áramvonalak ---------- */
  function extrasSvg(c, m, B, xF, xR, G0, dy, opt) {
    var s = '', yb = G0 - (B.ride / 10 + 6) - dy, wa = WANCH[B.id] || [40, 100], xa = xR + wa[0], ya = G0 - wa[1] - dy;
    var xn = xF - B.ov[0], xt = xR + B.ov[1];
    /* motor / akku jelzés */
    var E = m ? m.E : engine(c), top = '';
    if (E.ev) {
      s += '<rect class="at-bat" x="' + (xF + 28) + '" y="' + (yb - 9) + '" width="' + (xR - xF - 56) + '" height="8" rx="2"><title>' + esc(T('akkumulátor (a padlóban)')) + '</title></rect>';
      E.MO.units.forEach(function (u, i) { var x = u === 'e' ? xF + 50 : xR - 50 - (i > 1 ? 16 : 0); s += '<circle class="at-emot" cx="' + x + '" cy="' + (yb - 14) + '" r="6"><title>' + esc(T('villanymotor')) + '</title></circle>'; });
    } else {
      var lw = E.L.tr === 'nem' ? 44 : 30, lx = E.L.tr === 'nem' ? xF - 18 : xF - 30;
      top += '<rect class="at-eng" x="' + lx + '" y="' + (yb - (E.L.hs < 300 ? 46 : 54)) + '" width="' + lw + '" height="' + (E.L.hs < 300 ? 16 : 22) + '" rx="4"><title>' + esc(T('motor: {l}, {d} l', { l: E.L.n, d: num(E.disp, 1) })) + '</title></rect>' +
        '<text class="at-engt" x="' + (lx + lw / 2) + '" y="' + (yb - (E.L.hs < 300 ? 35 : 39)) + '" text-anchor="middle">' + esc(E.L.n) + '</text>';
      if (E.hyb) top += '<rect class="at-bat" x="' + (xR - 52) + '" y="' + (yb - 12) + '" width="22" height="9" rx="2"><title>' + esc(T('hibrid akku')) + '</title></rect>';
    }
    /* első elemek */
    if (c.front !== 'gyari') {
      var pl = c.front === 'ajak' ? 3 : 8;
      s += '<path class="at-aero" d="M' + (xn - pl + B.ov[0] * 0.25) + ' ' + (yb + 1.5) + ' L' + (xn + B.ov[0] * 0.55) + ' ' + (yb + 1.5) + '"/>';
      if (c.front === 'canard') s += '<path class="at-aero" d="M' + (xn + 4) + ' ' + (yb - 10) + ' l9 -3 M' + (xn + 5) + ' ' + (yb - 16) + ' l8 -3"/>';
    }
    if (c.diff !== 'nincs') {
      var dl = c.diff === 'verseny' ? 0.75 : 0.5, rise = c.diff === 'verseny' ? 9 : 4;
      s += '<path class="at-aero" d="M' + (xR + 8) + ' ' + (yb + 1) + ' L' + (xR + B.ov[1] * dl) + ' ' + (yb - rise) + '"/>';
      if (c.diff === 'verseny') s += '<path class="at-aero thin" d="M' + (xR + 22) + ' ' + (yb + 1) + ' L' + (xR + 22) + ' ' + (yb - 3) + ' M' + (xR + 36) + ' ' + (yb + 1) + ' L' + (xR + 36) + ' ' + (yb - 6) + '"/>';
    }
    /* hátsó elemek */
    if (c.wing === 'ajak') s += '<path class="at-aero fill" d="M' + (xa - 10) + ' ' + ya + ' L' + (xa + 6) + ' ' + (ya - 5) + ' L' + (xa + 6) + ' ' + ya + ' Z"/>';
    if (c.wing === 'aktiv') s += '<path class="at-aero fill" d="M' + (xa - 9) + ' ' + ya + ' L' + (xa + 5) + ' ' + (ya - 3) + ' L' + (xa + 5) + ' ' + ya + ' Z"/><path class="at-aero dash" d="M' + (xa - 6) + ' ' + (ya - 2) + ' L' + (xa - 2) + ' ' + (ya - 12) + ' L' + (xa + 14) + ' ' + (ya - 16) + '"/>';
    if (c.wing === 'allithato') {
      var hgt = 15, cx = xa + 2, cy = ya - hgt;
      s += '<path class="at-aero" d="M' + (xa - 3) + ' ' + ya + ' L' + (xa - 1) + ' ' + (cy + 1) + ' M' + (xa + 6) + ' ' + ya + ' L' + (xa + 6) + ' ' + (cy + 1) + '"/>' +
        '<path class="at-aero fill" transform="translate(' + cx + ',' + cy + ') rotate(' + (-c.wingAng) + ')" d="M-15,0 Q-6,-1 15,-1.5 L15,0.6 Q-4,4 -15,0 Z"/>';
    }
    if (opt.flow && m) s += flowSvg(c, m, B, xF, xR, G0, dy, yb, xn, xt);
    /* a motor „röntgenképként” a kerék fölé kerül (különben a kerék eltakarja) */
    return { s: s, top: top };
  }
  function flowSvg(c, m, B, xF, xR, G0, dy, yb, xn, xt) {
    var pts0 = B.out.map(function (p) { var r = p[0] === 'R'; return [r ? xR + p[1] : xF + p[0], G0 - (r ? p[2] : p[1]) - dy]; });
    var top = pts0.slice(0, -1), s = '', roof = Math.min.apply(null, pts0.map(function (p) { return p[1]; })) - 34;
    [7, 17, 30].forEach(function (k, i) {
      var d = 'M0 ' + (top[0][1] - k * 0.7 - 6).toFixed(1);
      top.forEach(function (p, j) { if (j) d += ' L' + p[0].toFixed(1) + ' ' + (p[1] - k).toFixed(1); });
      var last = top[top.length - 1], wake = m.cd > 0.31 ? 14 : m.cd > 0.28 ? 9 : 5;
      d += ' Q' + (last[0] + 30) + ' ' + (last[1] - k + wake * (3 - i) * 0.4).toFixed(1) + ' 480 ' + (last[1] - k * 0.6 + wake).toFixed(1);
      s += '<path class="at-flow" d="' + d + '"/>';
    });
    var yu = G0 - (B.ride / 10) / 2 - dy / 2;
    s += '<path class="at-flow' + (c.under === 'nyitott' ? ' turb' : '') + '" d="M0 ' + yu.toFixed(1) + ' L' + (xR + 8) + ' ' + yu.toFixed(1) + (c.diff !== 'nincs' ? ' Q' + (xR + 40) + ' ' + yu.toFixed(1) + ' ' + (xt + 25) + ' ' + (yb - 14) : ' L480 ' + yu.toFixed(1)) + '"/>';
    var wake2 = Math.round((m.cd - 0.22) * 120);
    for (var w = 0; w < 3; w++) s += '<circle class="at-wake" cx="' + (xt + 10 + w * 14) + '" cy="' + (G0 - 60 - dy + w * 6) + '" r="' + Math.max(2, wake2 - w * 2) + '"/>';
    /* erők 200 km/h-n: zöld nyíl le = leszorítás, piros fel = felhajtóerő */
    function arrow(x, F, lab) {
      var y0 = roof - 4, L = clamp(Math.abs(F) / 18, 5, Math.max(8, y0 + 72)), down = F >= 0;
      return '<g class="at-farr ' + (down ? 'dn' : 'up') + '"><line x1="' + x + '" y1="' + (down ? y0 - L : y0) + '" x2="' + x + '" y2="' + (down ? y0 : y0 - L) + '"/>' +
        '<path d="M' + (x - 4) + ' ' + (down ? y0 - 5 : y0 - L + 5) + ' L' + x + ' ' + (down ? y0 : y0 - L) + ' L' + (x + 4) + ' ' + (down ? y0 - 5 : y0 - L + 5) + '"/>' +
        '<text x="' + (x > 380 ? x - 6 : x + 6) + '" y="' + (y0 - 4) + '"' + (x > 380 ? ' text-anchor="end"' : '') + '>' + esc(lab + ' ' + (down ? '' : '−') + S.fmtNum(Math.abs(Math.round(F / 10) * 10), 0) + ' N') + '</text></g>';
    }
    s += arrow(xF, m.dff200, T('elöl')) + arrow(xR, m.dfr200, T('hátul'));
    var dL = clamp(m.drag200 / 25, 8, 50);
    var xa = Math.min(xt + 4, 474) - dL, xe = xa + dL, ya = roof - 30;    /* a légellenállás hátrafelé hat: nyíl a far fölött */
    s += '<g class="at-farr dr"><line x1="' + xa + '" y1="' + ya + '" x2="' + xe + '" y2="' + ya + '"/><path d="M' + (xe - 5) + ' ' + (ya - 4) + ' L' + xe + ' ' + ya + ' L' + (xe - 5) + ' ' + (ya + 4) + '"/>' +
      '<text x="' + xe + '" y="' + (ya - 6) + '" text-anchor="end">' + esc(T('ellenállás {n} N', { n: S.fmtNum(Math.round(m.drag200 / 10) * 10, 0) })) + '</text></g>';
    return s;
  }

  /* ---------- grafikonok (egy tengely – két mennyiség két külön, egymás alatti diagramon) ---------- */
  function niceStep(span) { var p = Math.pow(10, Math.floor(Math.log(span / 4) / Math.LN10)), r = span / 4 / p; return (r < 1.5 ? 1 : r < 3 ? 2 : r < 7 ? 5 : 10) * p; }
  function chartSvg(o) {
    /* o: { w, h, x0, x1, xs (osztás), xl, yl, series: [{ f, cls, lab }], marks: [[x, y, txt]], zones: [[a, b, cls, txt]], hov: fn(x) → szöveg, aria } */
    var W = o.w || 420, H = o.h || 170, L = 44, R = 10, Tt = 10, Bt = 30, pw = W - L - R, ph = H - Tt - Bt;
    var xs = [], n = 80, ymin = 0, ymax = 0;
    for (var i = 0; i <= n; i++) xs.push(o.x0 + (o.x1 - o.x0) * i / n);
    o.series.forEach(function (sr) { xs.forEach(function (x) { var y = sr.f(x); if (y == null) return; if (y > ymax) ymax = y; if (y < ymin) ymin = y; }); });
    var st = niceStep(Math.max(1, ymax - ymin)); ymax = Math.ceil(ymax / st) * st || st; ymin = Math.floor(ymin / st) * st;
    function X(x) { return L + (x - o.x0) / (o.x1 - o.x0) * pw; }
    function Y(y) { return Tt + (ymax - y) / (ymax - ymin) * ph; }
    var s = '<svg class="at-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">';
    (o.zones || []).forEach(function (z) { s += '<rect class="at-zone ' + z[2] + '" x="' + X(z[0]).toFixed(1) + '" y="' + Tt + '" width="' + (X(z[1]) - X(z[0])).toFixed(1) + '" height="' + ph + '"><title>' + esc(z[3]) + '</title></rect>'; if (z[3] && X(z[1]) - X(z[0]) > 40) s += '<text class="at-zt" x="' + ((X(z[0]) + X(z[1])) / 2).toFixed(1) + '" y="' + (Tt + 11) + '" text-anchor="middle">' + esc(z[3]) + '</text>'; });
    for (var y = ymin; y <= ymax + 1e-9; y += st) s += '<line class="at-cgrid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '"/><text class="at-ax" x="' + (L - 4) + '" y="' + (Y(y) + 3).toFixed(1) + '" text-anchor="end">' + S.fmtNum(y, 0) + '</text>';
    if (ymin < 0) s += '<line class="at-zero" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '"/>';
    for (var x = o.x0; x <= o.x1 + 1e-9; x += o.xs) s += '<text class="at-ax" x="' + X(x).toFixed(1) + '" y="' + (H - Bt + 13) + '" text-anchor="middle">' + S.fmtNum(x, 0) + '</text>';
    s += '<text class="at-ax b" x="' + (L + pw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(o.xl) + '</text><text class="at-ax b" x="4" y="' + (Tt + 2) + '" transform="rotate(-90 4 ' + (Tt + 2) + ')" text-anchor="end" dy="8">' + esc(o.yl) + '</text>';
    /* null érték = nincs adat (pl. alapjárat alatt, fordulathatár fölött): ott megszakad a vonal */
    o.series.forEach(function (sr) { var pen = false, d = ''; xs.forEach(function (x) { var y = sr.f(x); if (y == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1) + ' '; pen = true; }); s += '<path class="at-ln ' + sr.cls + '" d="' + d + '"/>'; });
    (o.marks || []).forEach(function (mk) { s += '<circle class="at-mk" cx="' + X(mk[0]).toFixed(1) + '" cy="' + Y(mk[1]).toFixed(1) + '" r="4"/><text class="at-mkt" x="' + (X(mk[0]) + (X(mk[0]) > W - 110 ? -6 : 6)).toFixed(1) + '" y="' + (Y(mk[1]) - 7).toFixed(1) + '"' + (X(mk[0]) > W - 110 ? ' text-anchor="end"' : '') + '>' + esc(mk[2]) + '</text>'; });
    /* rámutatás: átlátszó oszlopok, mindegyik a saját értékeivel */
    if (o.hov) for (i = 0; i < 20; i++) { var xa = o.x0 + (o.x1 - o.x0) * (i + 0.5) / 20; s += '<rect class="at-hit" x="' + X(o.x0 + (o.x1 - o.x0) * i / 20).toFixed(1) + '" y="' + Tt + '" width="' + (pw / 20).toFixed(1) + '" height="' + ph + '"><title>' + esc(o.hov(xa)) + '</title></rect>'; }
    return s + '</svg>';
  }
  function legend(items) { return '<div class="at-cleg">' + items.map(function (it) { return '<span><i class="at-li ' + it[0] + '"></i>' + esc(it[1]) + '</span>'; }).join('') + '</div>'; }
  function dfChart(m, prev) {
    function df(mm) { return function (vk) { var v = vk / 3.6; return (mm.czfAt(v) + mm.czrAt(v)) * 0.5 * RHO * v * v; }; }
    function dr(mm) { return function (vk) { var v = vk / 3.6; return mm.cdaAt(v) * 0.5 * RHO * v * v; }; }
    var ser = [{ f: dr(m), cls: 's2' }, { f: df(m), cls: 's1' }];
    if (prev) ser.unshift({ f: df(prev), cls: 'ghost' });
    return chartSvg({ x0: 0, x1: 250, xs: 50, xl: T('sebesség (km/h)'), yl: T('erő (N)'), series: ser, aria: T('Leszorítóerő és légellenállás a sebesség függvényében'),
      zones: [[0, 50, 'city', T('város')]],
      marks: [[100, m.df100, T('{n} N', { n: S.fmtNum(Math.round(m.df100), 0) })], [200, m.df200, T('{n} N', { n: S.fmtNum(Math.round(m.df200), 0) })]],
      hov: function (vk) { var v = Math.round(vk / 5) * 5; return T('{v} km/h: leszorítás {a} N, ellenállás {b} N', { v: v, a: Math.round(df(m)(v)), b: Math.round(dr(m)(v)) }); } }) +
      legend([['s1', T('leszorítóerő (− = emel)')], ['s2', T('légellenállás')]].concat(prev ? [['ghost', T('előző beállítás')]] : []));
  }
  function curveCharts(E, prevE) {
    var x1 = E.ev ? 16000 : Math.ceil((E.redline + 600) / 1000) * 1000, x0 = 0, xs = E.ev ? 4000 : 1000;
    /* a görbe az alapjárattól a fordulathatárig tart (null = ott nem jár a motor) */
    function out(e, r) { return r < (e.ev ? 0 : e.idle - 1) || r > e.redline + 1; }
    function tq(e) { return function (r) { return out(e, r) ? null : e.tq(r) + e.tqEM(r); }; }
    function kw(e) { return function (r) { return out(e, r) ? null : e.kwAt(r); }; }
    var zones = [];
    if (!E.ev && E.spool) zones.push([E.idle, E.spool, 'lag', T('turbólyuk')]);
    if (!E.ev) zones.push([E.redline, x1, 'red', T('tiltott')]);
    var gh = prevE && prevE.ev === E.ev;
    var s1 = [{ f: tq(E), cls: 's1' }], s2 = [{ f: kw(E), cls: 's2' }];
    if (E.hyb) s1.unshift({ f: function (r) { return out(E, r) ? null : E.tq(r); }, cls: 's1 dash' });
    if (gh) { s1.unshift({ f: tq(prevE), cls: 'ghost' }); s2.unshift({ f: kw(prevE), cls: 'ghost' }); }
    var xl = E.ev ? T('motorfordulat (1/min) – a kerékre ~{r}:1 áttétellel', { r: num(E.ratio, 1) }) : T('fordulatszám (1/min)');
    var tMid = E.ev ? 1000 : (E.tLo + E.tHi) / 2;
    return '<div class="at-curves">' + chartSvg({ x0: x0, x1: x1, xs: xs, xl: xl, yl: T('nyomaték (Nm)'), series: s1, zones: zones, h: 160, aria: T('Nyomatékgörbe a fordulatszám függvényében'),
        marks: [[tMid, E.ev ? E.nm0 : E.tq(tMid) + E.tqEM(tMid), T('{n} Nm', { n: Math.round(E.nm) })]],
        hov: function (r) { r = Math.round(r / 100) * 100; return T('{r}/min: {t} Nm, {p} kW', { r: r, t: Math.round(tq(E)(r) || 0), p: Math.round(kw(E)(r) || 0) }); } }) +
      chartSvg({ x0: x0, x1: x1, xs: xs, xl: xl, yl: T('teljesítmény (kW)'), series: s2, zones: zones, h: 160, aria: T('Teljesítménygörbe a fordulatszám függvényében'),
        marks: [[E.pRpm, E.kw, T('{k} kW ({l} LE)', { k: Math.round(E.kw), l: Math.round(E.kw * 1.36) })]],
        hov: function (r) { r = Math.round(r / 100) * 100; return T('{r}/min: {t} Nm, {p} kW', { r: r, t: Math.round(tq(E)(r) || 0), p: Math.round(kw(E)(r) || 0) }); } }) +
      legend([['s1', E.hyb ? T('nyomaték (benzin + villany)') : T('nyomaték')], ['s2', T('teljesítmény')]].concat(E.hyb ? [['s1 dash', T('csak a benzinmotor')]] : []).concat(gh ? [['ghost', T('előző beállítás')]] : [])) + '</div>';
  }
  /* hengerelrendezés felülnézetben (kártyára és magyarázathoz) */
  function layoutSvg(id, big) {
    var L = byId(LAYOUTS, id), z = L.cyl, s = '', W = 120, H = 64, cx = 60, cy = 32;
    function cyl(x, y, r) { return '<circle class="at-cyl" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '"/>'; }
    var crank = '<line class="at-crank" x1="10" y1="' + cy + '" x2="110" y2="' + cy + '"/>';
    if (/^r/.test(id)) { var d = Math.min(16, 90 / z); for (var i = 0; i < z; i++) s += cyl(cx + (i - (z - 1) / 2) * d, cy, d * 0.42); s = crank + s; }
    else if (/^v/.test(id)) { var n = z / 2, d2 = Math.min(16, 90 / n); for (i = 0; i < n; i++) { var x = cx + (i - (n - 1) / 2) * d2; s += cyl(x - d2 * 0.25, cy - 13, d2 * 0.4) + cyl(x + d2 * 0.25, cy + 13, d2 * 0.4); } s = crank + s; }
    else if (id === 'w12') { for (i = 0; i < 3; i++) { var xw = cx + (i - 1) * 24; s += cyl(xw - 2, cy - 15, 4.6) + cyl(xw + 2, cy - 6, 4.6) + cyl(xw - 2, cy + 6, 4.6) + cyl(xw + 2, cy + 15, 4.6); } s = crank + s; }
    else { var nb = z / 2; for (i = 0; i < nb; i++) { var xb = cx + (i - (nb - 1) / 2) * 26; s += '<rect class="at-cyl" x="' + (xb - 9) + '" y="' + (cy - 26) + '" width="13" height="18" rx="3"/><rect class="at-cyl" x="' + (xb - 4) + '" y="' + (cy + 8) + '" width="13" height="18" rx="3"/>'; } s = crank + s; }
    return '<svg class="at-lay' + (big ? ' big' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(T('{l} hengerelrendezés felülnézetből', { l: L.n })) + '">' + s + '</svg>';
  }

  /* ---------- 2–3. rész magyarázó ábrái (saját, egyszerű SVG-k) ---------- */
  function svgT(x, y, t, cls, anc) { return '<text x="' + x + '" y="' + y + '" class="at-i-t' + (cls ? ' ' + cls : '') + '"' + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + esc(t) + '</text>'; }
  function arr(x1, y1, x2, y2, cls) { var a = Math.atan2(y2 - y1, x2 - x1), h = 6; return '<path class="' + (cls || 'at-i-arrow') + '" d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + ' M' + (x2 - h * Math.cos(a - 0.5)).toFixed(1) + ' ' + (y2 - h * Math.sin(a - 0.5)).toFixed(1) + ' L' + x2 + ' ' + y2 + ' L' + (x2 - h * Math.cos(a + 0.5)).toFixed(1) + ' ' + (y2 - h * Math.sin(a + 0.5)).toFixed(1) + '"/>'; }
  var ILL2 = {
    wing: function () {
      function foil(x, ang, lab, sep) {
        var g = '<g transform="translate(' + x + ',70)">' + '<g transform="rotate(' + (-ang) + ')"><path class="at-i-fill" d="M-55,0 Q-20,-4 55,-6 L55,-2 Q-15,16 -55,0 Z"/></g>';
        g += '<path class="at-i-air" d="M-90 -28 C-40 -30 20 -30 90 ' + (-28 - ang) + '"/><path class="at-i-air' + (sep ? ' turb' : '') + '" d="M-90 22 C-40 ' + (sep ? 34 : 26) + ' 20 ' + (sep ? 40 : 24) + ' 90 ' + (sep ? 10 : 14 - ang * 0.5) + '"/>';
        g += svgT(-8, -14, '+', 'big', 'middle') + svgT(-8, 26, '−', 'big', 'middle') + arr(0, 10, 0, 44, 'at-i-down') + svgT(0, 58, lab, 's', 'middle') + '</g>';
        return g;
      }
      return SV + '420 140" role="img" aria-label="' + esc(T('Fordított szárnyprofil kis és nagy dőlésszöggel')) + '">' + foil(105, 6, T('kis szög: kevés ellenállás'), false) + foil(315, 18, T('nagy szög: leválás, örvények'), true) + '</svg>';
    },
    front: function () {
      return SV + '420 130" role="img" aria-label="' + esc(T('Splitter: felül nagy, alul kis nyomás')) + '">' +
        '<path class="at-i-fill" d="M150 30 Q120 32 110 60 L110 92 L330 92 L330 30 Z"/><rect class="at-i-panel2" x="70" y="92" width="120" height="5" rx="2"/>' +
        '<path class="at-i-air" d="M10 80 C50 80 80 84 108 86"/><path class="at-i-air" d="M10 104 C70 104 140 103 330 102"/>' +
        svgT(78, 86, T('+ torlódó levegő'), 's') + svgT(200, 116, T('− gyors levegő az autó alatt'), 's') + arr(100, 70, 100, 92, 'at-i-down') + svgT(10, 20, T('splitter: a lap tetején nagyobb a nyomás → leszorítja az orrot'), '') + '<line x1="0" y1="118" x2="420" y2="118" class="at-i-line"/></svg>';
    },
    diff: function () {
      return SV + '420 140" role="img" aria-label="' + esc(T('Sima has és diffúzor: az autó alatt felgyorsul a levegő')) + '">' +
        '<path class="at-i-fill" d="M20 70 Q30 40 90 36 L300 36 Q360 40 370 54 L400 54 L400 66 L340 70 L310 92 L60 92 Z"/>' +
        '<path class="at-i-air" d="M0 104 C80 104 200 102 310 102 C350 102 380 90 420 74"/><path class="at-i-air" d="M0 112 C100 112 250 110 420 108"/>' +
        '<line x1="0" y1="120" x2="420" y2="120" class="at-i-line"/>' + svgT(130, 84, T('sima has'), 's') + svgT(318, 86, T('diffúzor'), 's') +
        svgT(110, 134, T('szűk rés: gyors levegő → kis nyomás → leszívja az autót'), 's') + arr(200, 50, 200, 78, 'at-i-down') + svgT(10, 20, T('alacsonyabban erősebb – de túl alacsonyan „leül” az áramlás'), '') + '</svg>';
    },
    v2: function () {
      var vs = [50, 100, 150, 200], s = SV + '420 150" role="img" aria-label="' + esc(T('A leszorítóerő a sebesség négyzetével nő')) + '">';
      vs.forEach(function (v, i) { var h = v * v / 40000 * 100, x = 50 + i * 90; s += '<rect class="at-i-bar2" x="' + x + '" y="' + (120 - h) + '" width="44" height="' + h + '" rx="3"/>' + svgT(x + 22, 136, v + ' km/h', 's', 'middle') + svgT(x + 22, 114 - h, Math.round(v * v / 400) + '%', 's', 'middle'); });
      return s + svgT(10, 14, T('leszorítóerő a 200 km/h-s érték %-ában (∝ v²): városban szinte nulla'), '') + '</svg>';
    },
    cool: function () {
      function grille(x, kind, lab) {
        var s = '<rect class="at-i-fill" x="' + x + '" y="20" width="110" height="60" rx="14"/><rect x="' + (x + 20) + '" y="40" width="70" height="26" rx="5" class="at-i-hole2"/>';
        if (kind === 'zart') for (var i = 0; i < 4; i++) s += '<rect x="' + (x + 22) + '" y="' + (42 + i * 6) + '" width="66" height="5" class="at-i-shut"/>';
        if (kind === 'nagy') s += '<rect x="' + (x + 8) + '" y="34" width="94" height="38" rx="6" class="at-i-hole2"/>';
        return s + svgT(x + 55, 98, lab, 's', 'middle');
      }
      return SV + '420 105" role="img" aria-label="' + esc(T('Hűtőrács: zárt zsalu, normál és nagy nyílás')) + '">' + grille(15, 'zart', T('zsalu zárva: kis Cd')) + grille(155, 'normal', T('normál')) + grille(295, 'nagy', T('nagy nyílás: jó hűtés, nagy Cd')) + '</svg>';
    },
    use: function () {
      var rows = [[T('város'), [0.9, 0.2, 0.1]], [T('autópálya'), [0.5, 0.9, 0.3]], [T('pálya'), [0.3, 0.6, 0.9]]], cols = [T('tömeg, ár'), T('légellenállás'), T('leszorítás')];
      var s = SV + '420 130" role="img" aria-label="' + esc(T('Mi számít városban, autópályán és pályán?')) + '">';
      cols.forEach(function (cn, j) { s += svgT(150 + j * 95, 16, cn, 's', 'middle'); });
      rows.forEach(function (r, i) { var y = 30 + i * 32; s += svgT(10, y + 14, r[0], ''); r[1].forEach(function (w, j) { s += '<rect class="at-i-bar2" x="' + (110 + j * 95) + '" y="' + y + '" width="' + Math.round(80 * w) + '" height="18" rx="4"/>'; }); });
      return s + '</svg>';
    },
    layouts: function () {
      return '<div class="at-illrow">' + [['r4', T('soros: egy sor, egy hengerfej')], ['v6', T('V: két sor V alakban, rövidebb')], ['w12', T('W: négy keskeny sor – 12 henger kis helyen')], ['b4', T('boxer: szemben fekvő hengerek, lapos')]].map(function (x) {
        return '<figure>' + layoutSvg(x[0], true) + '<figcaption>' + esc(x[1]) + '</figcaption></figure>'; }).join('') + '</div>' +
        SV + '420 120" role="img" aria-label="' + esc(T('Motorok elölnézetben: soros, V, boxer')) + '">' +
        '<g transform="translate(70,0)"><rect class="at-i-fill" x="-14" y="10" width="28" height="70"/><circle class="at-i-hub" cx="0" cy="90" r="9"/>' + svgT(0, 114, T('soros: magas, keskeny'), 's', 'middle') + '</g>' +
        '<g transform="translate(210,0)"><rect class="at-i-fill" x="-14" y="10" width="28" height="64" transform="rotate(-30 0 90)"/><rect class="at-i-fill" x="-14" y="10" width="28" height="64" transform="rotate(30 0 90)"/><circle class="at-i-hub" cx="0" cy="90" r="9"/>' + svgT(0, 114, T('V: közepes'), 's', 'middle') + '</g>' +
        '<g transform="translate(350,0)"><rect class="at-i-fill" x="-70" y="76" width="60" height="26"/><rect class="at-i-fill" x="10" y="76" width="60" height="26"/><circle class="at-i-hub" cx="0" cy="89" r="9"/>' + svgT(0, 114, T('boxer: lapos, széles'), 's', 'middle') + '</g></svg>';
    },
    disp: function () {
      return SV + '420 140" role="img" aria-label="' + esc(T('Henger: furat és löket, a lökettérfogat')) + '">' +
        '<rect class="at-i-wall" x="60" y="15" width="8" height="100"/><rect class="at-i-wall" x="132" y="15" width="8" height="100"/><rect class="at-i-piston2" x="68" y="78" width="64" height="26" rx="3"/>' +
        '<rect class="at-i-swept" x="68" y="30" width="64" height="48"/><line class="at-i-dimline" x1="68" y1="124" x2="132" y2="124"/>' + svgT(100, 137, T('furat D'), 's', 'middle') +
        '<line class="at-i-dimline" x1="150" y1="30" x2="150" y2="78"/>' + svgT(156, 58, T('löket s'), 's') +
        svgT(200, 40, T('egy henger: V₁ = π/4 · D² · s'), '') + svgT(200, 62, T('a motor: V = hengerszám · V₁'), '') + svgT(200, 84, T('pl. 4 × 0,35 l = 1,4 l (1395 cm³)'), 's') + svgT(200, 104, T('több térfogat → több levegő-üzemanyag'), 's') + svgT(200, 118, T('egy ütemben → több nyomaték'), 's') + '</svg>';
    },
    turbo: function () {
      function box(x, y, w, t, cls) { return '<rect class="' + (cls || 'at-i-box') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="6"/>' + svgT(x + w / 2, y + 17, t, 's', 'middle'); }
      return SV + '420 160" role="img" aria-label="' + esc(T('Szívómotor és turbómotor levegőútja')) + '">' + svgT(10, 14, T('szívó: a dugattyú „szívja be” a levegőt (légköri nyomás)'), '') +
        box(10, 24, 70, T('szűrő')) + arr(82, 37, 118, 37) + box(120, 24, 80, T('motor'), 'at-i-box hot') + arr(202, 37, 238, 37) + box(240, 24, 90, T('kipufogó')) +
        svgT(10, 82, T('turbó: a kipufogógáz hajt egy turbinát, az összenyomja a friss levegőt'), '') +
        box(10, 96, 60, T('szűrő')) + arr(72, 109, 88, 109) + box(90, 96, 70, T('kompresszor'), 'at-i-box cool') + arr(162, 109, 178, 109) + box(180, 96, 76, T('intercooler'), 'at-i-box cool') + arr(258, 109, 274, 109) + box(276, 96, 60, T('motor'), 'at-i-box hot') +
        '<path class="at-i-arrow" d="M306 124 L306 146 L126 146 L126 124"/>' + svgT(216, 142, T('turbina (a kipufogógáz forgatja)'), 's', 'middle') + '</svg>';
    },
    diesel: function () {
      function cylS(x, lab, sub, dz) {
        var s = '<rect class="at-i-wall" x="' + x + '" y="20" width="6" height="80"/><rect class="at-i-wall" x="' + (x + 74) + '" y="20" width="6" height="80"/><rect class="at-i-piston2" x="' + (x + 6) + '" y="' + (dz ? 46 : 56) + '" width="68" height="22" rx="3"/>';
        s += '<rect class="' + (dz ? 'at-i-hot2' : 'at-i-mix') + '" x="' + (x + 6) + '" y="20" width="68" height="' + (dz ? 26 : 36) + '"/>';
        if (dz) s += '<path class="at-i-spray" d="M' + (x + 40) + ' 18 l-14 22 M' + (x + 40) + ' 18 l14 22 M' + (x + 40) + ' 18 l0 24"/>';
        else s += '<path class="at-i-spark" d="M' + (x + 40) + ' 16 l-4 10 l6 0 l-4 10"/><circle class="at-i-flame" cx="' + (x + 40) + '" cy="34" r="9"/>';
        return s + svgT(x + 40, 116, lab, 's', 'middle') + svgT(x + 40, 130, sub, 's', 'middle');
      }
      return SV + '420 138" role="img" aria-label="' + esc(T('Benzinmotor: szikra gyújt; dízel: az összenyomott forró levegőbe fecskendezett gázolaj magától meggyullad')) + '">' +
        cylS(40, T('benzin: keverék + szikra'), T('sűrítés ~10:1'), false) + cylS(250, T('dízel: forró levegő + befecskendezés'), T('sűrítés ~16:1, öngyulladás'), true) + '</svg>';
    },
    balance: function () {
      function wave(y, amp, f, lab) { var d = ''; for (var x = 0; x <= 260; x += 4) d += (x ? 'L' : 'M') + (140 + x) + ' ' + (y + amp * Math.sin(x / 260 * Math.PI * 2 * f)).toFixed(1) + ' '; return '<path class="at-i-air" d="' + d + '"/>' + svgT(10, y + 4, lab, 's'); }
      return SV + '420 120" role="img" aria-label="' + esc(T('Rezgés: soros 4, soros 3, soros 6')) + '">' + wave(25, 12, 4, T('soros 4: másodrendű rezgés')) + wave(60, 9, 2, T('soros 3: billegés')) + wave(95, 0.5, 2, T('soros 6, V12: szinte semmi')) + svgT(140, 116, T('egy főtengely-fordulat →'), 's') + '</svg>';
    },
    ats: function () {
      var parts = [T('motor'), T('kat.'), T('részecske-szűrő'), 'SCR', T('dob')], s = SV + '420 100" role="img" aria-label="' + esc(T('Kipufogógáz-utókezelés: katalizátor, részecskeszűrő, SCR (AdBlue)')) + '">';
      parts.forEach(function (p, i) { var x = 8 + i * 82; s += '<rect class="at-i-box' + (i === 0 ? ' hot' : '') + '" x="' + x + '" y="30" width="66" height="30" rx="8"/>' + svgT(x + 33, 49, p, 's', 'middle') + (i < 4 ? arr(x + 67, 45, x + 81, 45) : ''); });
      return s + svgT(10, 18, T('kipufogógáz útja (dízel): oxidáló kat. → részecskeszűrő → SCR + AdBlue (NOx)'), 's') + svgT(10, 82, T('rövid városi úton nem melegszik fel eléggé: a szűrő nem ég ki, eltömődik'), 's') + '</svg>';
    },
    oil: function () {
      function sump(x, lab, tilt, dry) {
        var s = '<path class="at-i-box" d="M' + x + ' 20 L' + (x + 120) + ' 20 L' + (x + 120) + ' 80 L' + x + ' 80 Z"/>';
        if (dry) s += '<rect class="at-i-oil" x="' + (x + 135) + '" y="20" width="22" height="60" rx="5"/>' + svgT(x + 146, 96, T('tartály'), 's', 'middle');
        else s += '<path class="at-i-oil" d="M' + x + ' ' + (80 - (tilt ? 4 : 18)) + ' L' + (x + 120) + ' ' + (80 - (tilt ? 34 : 18)) + ' L' + (x + 120) + ' 80 L' + x + ' 80 Z"/>';
        s += '<line class="at-i-line" x1="' + (x + 50) + '" y1="20" x2="' + (x + 50) + '" y2="72"/><circle class="at-i-hub" cx="' + (x + 50) + '" cy="72" r="4"/>';
        return s + svgT(x + 60, 112, lab, 's', 'middle');
      }
      return SV + '420 120" role="img" aria-label="' + esc(T('Olaj a karterben egyenesben és hosszú kanyarban')) + '">' + sump(10, T('egyenes: a szívócső olajban'), false) + sump(150, T('kanyar: az olaj kifolyik alóla!'), true) + sump(290, T('száraz karter'), false, true).replace('M290 20', 'M290 20') + '</svg>';
    },
    battery: function () {
      var s = SV + '420 150" role="img" aria-label="' + esc(T('Akkupakk: cellák, modulok, a padlóban; LFP és NMC összevetése')) + '">';
      s += '<rect class="at-i-box" x="10" y="20" width="160" height="70" rx="8"/>';
      for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) { s += '<rect class="at-i-cell" x="' + (18 + i * 38) + '" y="' + (28 + j * 30) + '" width="32" height="24" rx="3"/>'; }
      s += svgT(90, 106, T('cellák → modulok → pakk a padlóban'), 's', 'middle');
      var rows = [[T('energiasűrűség'), 0.85, 0.7], [T('élettartam'), 0.45, 0.95], [T('hidegtűrés'), 0.8, 0.55], [T('olcsóság'), 0.5, 0.85]];
      rows.forEach(function (r, k) { var y = 20 + k * 28; s += svgT(196, y + 10, r[0], 's') + '<rect class="at-i-nmc" x="290" y="' + y + '" width="' + Math.round(r[1] * 120) + '" height="9" rx="3"/><rect class="at-i-lfp" x="290" y="' + (y + 11) + '" width="' + Math.round(r[2] * 120) + '" height="9" rx="3"/>'; });
      return s + '<rect class="at-i-nmc" x="196" y="134" width="12" height="9"/>' + svgT(212, 142, 'NMC', 's') + '<rect class="at-i-lfp" x="256" y="134" width="12" height="9"/>' + svgT(272, 142, 'LFP', 's') + '</svg>';
    },
    motors: function () {
      function car(x, units, lab) {
        var s = '<rect class="at-i-fill" x="' + x + '" y="15" width="56" height="100" rx="18"/><rect class="at-bat" x="' + (x + 10) + '" y="40" width="36" height="50" rx="4"/>';
        units.forEach(function (u, i) { var y = u === 'e' ? 26 : 102, xx = units.length === 3 && u === 'h' ? x + 16 + (i - 1) * 24 : x + 28; s += '<circle class="at-emot" cx="' + xx + '" cy="' + y + '" r="7"/>'; });
        return s + svgT(x + 28, 132, lab, 's', 'middle');
      }
      return SV + '420 140" role="img" aria-label="' + esc(T('Villanymotorok elhelyezése felülnézetben')) + '">' + car(20, ['e'], T('1 elöl')) + car(122, ['h'], T('1 hátul')) + car(224, ['e', 'h'], T('2: összkerék')) + car(326, ['e', 'h', 'h'], T('3 motor')) + '</svg>';
    },
    charge: function () {
      var d = '', W = 360;
      for (var p = 0; p <= 100; p += 2) { var f = p < 10 ? 0.7 + p * 0.03 : p < 50 ? 1 : p < 80 ? 1 - (p - 50) / 30 * 0.45 : 0.55 - (p - 80) / 20 * 0.42; d += (p ? 'L' : 'M') + (40 + p / 100 * W).toFixed(1) + ' ' + (110 - f * 80).toFixed(1) + ' '; }
      return SV + '420 140" role="img" aria-label="' + esc(T('Gyorstöltés: a töltési teljesítmény az akku töltöttségének függvényében')) + '">' +
        '<rect class="at-zone green" x="' + (40 + 0.1 * W) + '" y="25" width="' + (0.7 * W) + '" height="85"/>' + '<path class="at-ln s1" d="' + d + '"/>' + '<line class="at-i-line" x1="40" y1="110" x2="400" y2="110"/>' +
        svgT(40 + 0.45 * W, 40, T('10 → 80%: itt a leggyorsabb'), 's', 'middle') + svgT(40, 128, '0%', 's', 'middle') + svgT(40 + W * 0.8, 128, '80%', 's', 'middle') + svgT(400, 128, '100%', 's', 'middle') +
        svgT(10, 16, T('töltési teljesítmény: 80% fölött erősen lassul (a cellák védelme)'), 's') + '</svg>';
    },
    hybrid: function () {
      function box(x, y, w, t, cls) { return '<rect class="' + (cls || 'at-i-box') + '" x="' + x + '" y="' + y + '" width="' + w + '" height="28" rx="6"/>' + svgT(x + w / 2, y + 18, t, 's', 'middle'); }
      return SV + '420 120" role="img" aria-label="' + esc(T('Hibrid hajtás: benzinmotor, villanymotor, kis akku')) + '">' + box(10, 20, 100, T('benzinmotor'), 'at-i-box hot') + box(160, 20, 100, T('bolygómű / váltó')) + box(310, 20, 100, T('kerekek')) +
        box(160, 76, 100, T('villanymotor'), 'at-i-box cool') + box(310, 76, 100, T('kis akku (~1,5 kWh)'), 'at-i-box cool') + arr(112, 34, 158, 34) + arr(262, 34, 308, 34) + arr(210, 74, 210, 50) + '<path class="at-i-arrow" d="M262 90 L308 90 M302 86 L308 90 L302 94"/>' + svgT(10, 108, T('fékezéskor a villanymotor generátorként tölt'), 's') + '</svg>';
    }
  };
  function bodyThumb(id) {
    var c = clone(DEFAULTS.kozut), B = byId(BODIES, id); c.body = id; c.wb = B.wb; c.ride = B.ride; c.rim = id === 'suv' ? 18 : 16;
    return carSvg(c, null, { thumb: true });
  }
  /* magyarázó ábrák (saját, egyszerű SVG-k) */
  var SV = '<svg class="at-ill" viewBox="0 0 ';
  var ILL = {
    chassis: function () {
      return SV + '420 130" role="img" aria-label="' + esc(T('Önhordó karosszéria, csőváz és szénszálas kád')) + '">' +
        '<g transform="translate(10,20)"><path d="M5 70 L20 40 L45 30 L95 30 L115 45 L125 70 Z" class="at-i-fill"/><path d="M30 40 L45 30 M95 30 L105 40" class="at-i-line"/><text x="65" y="100" text-anchor="middle" class="at-i-t">' + esc(T('önhordó (héj)')) + '</text></g>' +
        '<g transform="translate(150,20)"><path d="M5 70 L20 40 L45 30 L95 30 L115 45 L125 70 Z M5 70 L45 30 L65 70 L95 30 L125 70 M20 40 L65 70 L115 45" class="at-i-tube"/><text x="65" y="100" text-anchor="middle" class="at-i-t">' + esc(T('csőváz (háromszögek)')) + '</text></g>' +
        '<g transform="translate(290,20)"><path d="M10 70 Q10 40 40 38 L90 38 Q120 40 120 70 Z" class="at-i-carbon"/><path d="M30 70 L30 48 M100 70 L100 48" class="at-i-line"/><text x="65" y="100" text-anchor="middle" class="at-i-t">' + esc(T('szénszálas kád')) + '</text></g></svg>';
    },
    under: function () {
      var flow = '<path d="M0 0 C40 -2 80 2 120 0 S200 -2 240 0" class="at-i-air"/>';
      return SV + '420 150" role="img" aria-label="' + esc(T('Sima, leburkolt has és szabad alváz a légáramlásban')) + '">' +
        '<text x="10" y="18" class="at-i-t">' + esc(T('leburkolt: a levegő simán áramlik')) + '</text><rect x="40" y="30" width="300" height="20" rx="8" class="at-i-fill"/><line x1="40" y1="52" x2="340" y2="52" class="at-i-panel"/>' +
        '<g transform="translate(60,62)">' + flow + '</g>' +
        '<text x="10" y="92" class="at-i-t">' + esc(T('szabad: örvények a kipufogó, futómű mögött')) + '</text><rect x="40" y="100" width="300" height="20" rx="8" class="at-i-fill"/>' +
        '<rect x="90" y="120" width="30" height="8" class="at-i-part"/><rect x="170" y="120" width="70" height="6" class="at-i-part"/><rect x="270" y="120" width="25" height="9" class="at-i-part"/>' +
        '<path d="M60 138 C80 134 95 146 110 138 S140 132 150 140 S190 146 210 136 S250 146 270 138 S310 132 330 140" class="at-i-air turb"/></svg>';
    },
    wb: function () {
      return SV + '420 150" role="img" aria-label="' + esc(T('Rövid és hosszú tengelytáv, fordulókör')) + '">' +
        '<g><circle cx="110" cy="80" r="46" class="at-i-ring"/><rect x="92" y="100" width="36" height="24" rx="4" class="at-i-fill"/><circle cx="96" cy="104" r="3" class="at-i-dot"/><circle cx="96" cy="120" r="3" class="at-i-dot"/>' +
        '<text x="110" y="145" text-anchor="middle" class="at-i-t">' + esc(T('rövid: kis kör, fürge')) + '</text></g>' +
        '<g><circle cx="300" cy="72" r="62" class="at-i-ring"/><rect x="276" y="98" width="48" height="34" rx="4" class="at-i-fill"/><circle cx="280" cy="102" r="3" class="at-i-dot"/><circle cx="280" cy="128" r="3" class="at-i-dot"/>' +
        '<text x="300" y="145" text-anchor="middle" class="at-i-t">' + esc(T('hosszú: nagy kör, nyugodt')) + '</text></g></svg>';
    },
    rim: function () {
      function w(x, rim, lab) {
        var R = 52, r = rim * 2.54 / 2 * 1.65;
        return '<circle cx="' + x + '" cy="62" r="' + R + '" class="at-i-tire"/><circle cx="' + x + '" cy="62" r="' + r.toFixed(1) + '" class="at-i-rim"/>' +
          '<line x1="' + (x + R + 6) + '" y1="' + (62 - R) + '" x2="' + (x + R + 6) + '" y2="' + (62 - r).toFixed(1) + '" class="at-i-dimline"/><text x="' + (x + R + 10) + '" y="' + (62 - (R + r) / 2 + 4).toFixed(1) + '" class="at-i-t s">' + esc(T('oldalfal')) + '</text>' +
          '<text x="' + x + '" y="135" text-anchor="middle" class="at-i-t">' + esc(lab) + '</text>';
      }
      return SV + '420 145" role="img" aria-label="' + esc(T('Kis felni magas gumival és nagy felni alacsony gumival, azonos külső átmérővel')) + '">' +
        w(80, 15, T('15": magas oldalfal – kényelmes')) + w(290, 19, T('19": alacsony – pontos, de rázós')) + '</svg>';
    },
    tire: function () {
      function tread(x, kind, lab) {
        var s = '<rect x="' + x + '" y="12" width="70" height="96" rx="10" class="at-i-tire"/>';
        if (kind === 'nyari') for (var i = 0; i < 3; i++) s += '<line x1="' + (x + 18 + i * 17) + '" y1="16" x2="' + (x + 18 + i * 17) + '" y2="104" class="at-i-groove"/>';
        if (kind === 'teli') for (var j = 0; j < 9; j++) s += '<path d="M' + (x + 8) + ' ' + (20 + j * 10) + ' l14 4 l14 -4 l14 4 l14 -4 l6 2" class="at-i-sipe"/>';
        if (kind === 'felslick') s += '<line x1="' + (x + 24) + '" y1="16" x2="' + (x + 24) + '" y2="104" class="at-i-groove"/><line x1="' + (x + 46) + '" y1="16" x2="' + (x + 46) + '" y2="104" class="at-i-groove"/>';
        return s + '<text x="' + (x + 35) + '" y="125" text-anchor="middle" class="at-i-t s">' + esc(lab) + '</text>';
      }
      return SV + '420 135" role="img" aria-label="' + esc(T('Gumimintázatok: nyári, téli, félslick, slick')) + '">' +
        tread(15, 'nyari', T('nyári')) + tread(118, 'teli', T('téli (lamellák)')) + tread(221, 'felslick', T('félslick')) + tread(324, 'slick', T('slick (sima)')) + '</svg>';
    },
    brake: function () {
      return SV + '420 160" role="img" aria-label="' + esc(T('Tárcsafék és dobfék működése')) + '">' +
        '<g transform="translate(30,10)"><circle cx="70" cy="70" r="58" class="at-i-disc"/><circle cx="70" cy="70" r="18" class="at-i-hub"/>' +
        '<path d="M40 14 A62 62 0 0 1 100 14 L96 32 A44 44 0 0 0 44 32 Z" class="at-i-cal"/>' +
        '<text x="70" y="148" text-anchor="middle" class="at-i-t s">' + esc(T('tárcsafék: a nyereg két betétet szorít')) + '</text></g>' +
        '<g transform="translate(230,10)"><circle cx="80" cy="70" r="60" class="at-i-drum"/><circle cx="80" cy="70" r="52" class="at-i-drumin"/>' +
        '<path d="M38 50 A46 46 0 0 1 72 26 L74 36 A36 36 0 0 0 47 56 Z" class="at-i-shoe"/><path d="M122 90 A46 46 0 0 1 88 114 L86 104 A36 36 0 0 0 113 84 Z" class="at-i-shoe"/>' +
        '<path d="M80 70 l-22 -18 M80 70 l22 18" class="at-i-arrow"/><circle cx="80" cy="70" r="7" class="at-i-hub"/>' +
        '<text x="80" y="148" text-anchor="middle" class="at-i-t s">' + esc(T('dobfék: a pofák kifelé nyomódnak')) + '</text></g></svg>';
    },
    disc: function () {
      function sec(x, kind, lab) {
        var s = '';
        if (kind === 'tomor') s = '<rect x="' + x + '" y="30" width="16" height="70" class="at-i-iron"/>';
        else {
          s = '<rect x="' + x + '" y="30" width="9" height="70" class="at-i-iron"/><rect x="' + (x + 21) + '" y="30" width="9" height="70" class="at-i-iron"/>';
          for (var i = 0; i < 5; i++) s += '<rect x="' + (x + 9) + '" y="' + (34 + i * 14) + '" width="12" height="5" class="at-i-iron"/>';
          s += '<path d="M' + (x + 15) + ' 112 L' + (x + 15) + ' 20" class="at-i-arrow"/>';
          if (kind === 'perf') for (var j = 0; j < 4; j++) s += '<circle cx="' + (x + 4.5) + '" cy="' + (40 + j * 16) + '" r="2.2" class="at-i-holebg"/>';
        }
        return s + '<text x="' + (x + 15) + '" y="125" text-anchor="middle" class="at-i-t s">' + esc(lab) + '</text>';
      }
      return SV + '420 135" role="img" aria-label="' + esc(T('Féktárcsák keresztmetszete: tömör, belső hűtésű, perforált')) + '">' +
        '<text x="10" y="16" class="at-i-t s">' + esc(T('keresztmetszet (a kerékagy felől nézve)')) + '</text>' +
        sec(60, 'tomor', T('tömör')) + sec(190, 'hutott', T('belső hűtésű – levegő a bordák közt')) + sec(330, 'perf', T('perforált')) + '</svg>';
    },
    pist: function () {
      function cal(x, n, lab) {
        var s = '<rect x="' + x + '" y="40" width="140" height="10" class="at-i-iron"/>';
        if (n === 1) s += '<rect x="' + (x + 30) + '" y="14" width="80" height="22" rx="4" class="at-i-cal"/><rect x="' + (x + 30) + '" y="54" width="80" height="12" rx="3" class="at-i-cal"/><circle cx="' + (x + 70) + '" cy="25" r="8" class="at-i-piston"/><path d="M' + (x + 30) + ' 25 L' + (x + 22) + ' 25 L' + (x + 22) + ' 60 L' + (x + 30) + ' 60" class="at-i-line"/>';
        else { s += '<rect x="' + (x + 20) + '" y="14" width="100" height="22" rx="4" class="at-i-cal"/><rect x="' + (x + 20) + '" y="54" width="100" height="22" rx="4" class="at-i-cal"/>'; for (var i = 0; i < n / 2; i++) { var px = x + 20 + (i + 0.5) * 100 / (n / 2); s += '<circle cx="' + px + '" cy="25" r="7" class="at-i-piston"/><circle cx="' + px + '" cy="65" r="7" class="at-i-piston"/>'; } }
        return s + '<text x="' + (x + 70) + '" y="98" text-anchor="middle" class="at-i-t s">' + esc(lab) + '</text>';
      }
      return SV + '420 110" role="img" aria-label="' + esc(T('Úszónyereg egy dugattyúval és fix nyereg négy dugattyúval')) + '">' +
        cal(30, 1, T('úszónyereg: 1 dugattyú, a ház elcsúszik')) + cal(240, 4, T('fix nyereg: dugattyúk mindkét oldalon')) + '</svg>';
    },
    temp: function () {
      var rows = [[T('organikus betét'), 0, 320, '#a16207'], [T('félfémes betét'), 0, 450, '#6b7280'], [T('kerámia betét'), 0, 420, '#94a3b8'], [T('versenybetét'), 180, 700, '#dc2626'], [T('karbon-kerámia'), 0, 950, '#d97706'], [T('szén-szén'), 380, 1150, '#78716c']];
      var x0 = 120, k = 0.24, s = SV + '420 ' + (rows.length * 22 + 40) + '" role="img" aria-label="' + esc(T('A fékanyagok üzemi hőmérséklet-ablaka')) + '">';
      rows.forEach(function (r, i) { var y = 10 + i * 22; s += '<text x="' + (x0 - 6) + '" y="' + (y + 12) + '" text-anchor="end" class="at-i-t s">' + esc(r[0]) + '</text><rect x="' + (x0 + r[1] * k) + '" y="' + y + '" width="' + ((r[2] - r[1]) * k) + '" height="14" rx="4" fill="' + r[3] + '" class="at-i-bar"/>'; });
      var yA = rows.length * 22 + 14;
      [0, 200, 400, 600, 800, 1000, 1200].forEach(function (t) { s += '<line x1="' + (x0 + t * k) + '" y1="6" x2="' + (x0 + t * k) + '" y2="' + (yA - 4) + '" class="at-i-grid"/><text x="' + (x0 + t * k) + '" y="' + (yA + 10) + '" text-anchor="middle" class="at-i-t s">' + t + ' °C</text>'; });
      return s + '</svg>';
    },
    spacer: function () {
      return SV + '420 140" role="img" aria-label="' + esc(T('Elölnézet: a kerék a sárvédő alatt, illetve kilógva')) + '">' +
        '<g><path d="M20 60 L60 30 L140 30 L180 60 L180 100 L20 100 Z" class="at-i-fill"/><rect x="25" y="78" width="26" height="46" rx="5" class="at-i-tire"/><rect x="149" y="78" width="26" height="46" rx="5" class="at-i-tire"/><line x1="0" y1="124" x2="200" y2="124" class="at-i-line"/>' +
        '<text x="100" y="138" text-anchor="middle" class="at-i-t s">' + esc(T('takarja a sárvédő ✓')) + '</text></g>' +
        '<g transform="translate(215,0)"><path d="M20 60 L60 30 L140 30 L180 60 L180 100 L20 100 Z" class="at-i-fill"/><rect x="5" y="78" width="26" height="46" rx="5" class="at-i-tire bad"/><rect x="169" y="78" width="26" height="46" rx="5" class="at-i-tire bad"/><line x1="0" y1="124" x2="200" y2="124" class="at-i-line"/>' +
        '<text x="100" y="138" text-anchor="middle" class="at-i-t s">' + esc(T('kilóg – közúton nem szabályos ✗')) + '</text></g></svg>';
    }
  };

  /* ======================================================================
   * Választók (csoportok)
   * ====================================================================== */
  /* minden csoport: { id, ico, n, items: [ { k: kulcs (c-ben, 'f.type' alak is), kind: 'opt'|'range'|'pist', ... } ], info: fn → HTML } */
  function optList(list, c, k, mode) {
    return list.filter(function (o) { return !o.rearOnly || k.charAt(0) === 'r'; });
  }
  var GROUPS = [
    { id: 'kaszni', ico: '🚙', n: T('Karosszéria'), items: [{ k: 'body', kind: 'opt', list: BODIES, label: T('Karosszéria típusa'), thumb: true }],
      info: function () { return '<p>' + esc(T('A karosszéria formája meghatározza a tömeget, a homlokfelületet (A) és a légellenállási tényezőt (Cd), a tömegközéppont magasságát, a tengelytávot és az árat. A légellenállás arányos a Cd·A szorzattal és a sebesség négyzetével, ezért autópályán a forma sokat számít.')) + '</p>'; } },
    { id: 'alvaz', ico: '🧱', n: T('Alváz, szerkezet és burkolat'), items: [
      { k: 'chassis', kind: 'opt', list: CHASSIS, label: T('Alváz / szerkezet') },
      { k: 'panels', kind: 'opt', list: PANELS, label: T('Karosszériaelemek (ajtók, tető, motorháztető, sárvédők)') },
      { k: 'under', kind: 'opt', list: UNDER, label: T('Alsó burkolat (has)') },
      { k: 'cage', kind: 'opt', list: CAGES, label: T('Bukókeret / ketrec') }],
      info: function () {
        return ILL.chassis() + '<p>' + esc(T('Az önhordó karosszéria egy hegesztett, sajtolt lemezekből álló „héj”: az elejét és a hátulját úgy tervezik, hogy ütközéskor összegyűrődjön (gyűrődő zóna), az utascella pedig ép maradjon. A csőváz háromszögekből álló rácsszerkezet: nagyon merev és könnyű, de nincs gyűrődő zónája. A szénszálas kád (monocoque) a legkönnyebb és legmerevebb, de nagyon drága és nehezen javítható.')) + '</p>' +
          ILL.under() + '<p>' + esc(T('A sima, leburkolt has csökkenti az örvényeket, ezért kisebb a légellenállás és a zaj; cserébe szervizkor le kell szerelni, és alatta megrekedhet a hő. A szabad alváz jól hűl és könnyen szerelhető, de az alváz közvetlenül kapja a sót, vizet, követ.')) + '</p>';
      } },
    { id: 'meret', ico: '📏', n: T('Tengelytáv, hasmagasság, nyomtáv'), items: [
      { k: 'wb', kind: 'range', min: 225, max: 300, step: 1, unit: 'cm', label: T('Tengelytáv'), dir: [T('hosszabb: nyugodtabb egyenesfutás, nagyobb belső tér, de nagyobb fordulókör és tömeg'), T('rövidebb: fürgébb, kisebb fordulókör, de idegesebb nagy sebességnél, kisebb belső tér')] },
      { k: 'ride', kind: 'range', min: 60, max: 230, step: 5, unit: 'mm', label: T('Hasmagasság'), dir: [T('magasabb: jobb kátyún, padkán, de magasabb tömegközéppont, több dőlés, nagyobb Cd'), T('alacsonyabb: alacsonyabb tömegközéppont, kisebb Cd, de felülhet, rázósabb')] },
      { k: 'spacer', kind: 'range', min: 0, max: 50, step: 5, unit: 'mm', label: T('Nyomtávszélesítés (távtartó / felni-beállás) kerekenként'), dir: [T('szélesebb nyomtáv: kevesebb dőlés, több tapadás, de kilóghat a kerék, nő a kormányerő és a csapágyterhelés'), T('keskenyebb: gyári állapot, kisebb terhelés')] }],
      info: function () { return ILL.wb() + '<p>' + esc(T('A tengelytáv az első és a hátsó kerék középpontja közti távolság. Hosszabb tengelytávval az autó nyugodtabban fut egyenesen és több hely van bent, de nagyobb a fordulókör. A fordulókör közelítőleg: D ≈ 2·(L / sin δ + nyomtáv/2), ahol L a tengelytáv, δ a legnagyobb kormányszög.')) + '</p>' + ILL.spacer() + '<p>' + esc(T('A szélesebb nyomtáv csökkenti a kanyarban az oldalirányú terhelésátadást (kevesebb dőlés, több tapadás), de közúton a keréknek a sárvédő alatt kell maradnia.')) + '</p>'; } },
    { id: 'kerek', ico: '🛞', n: T('Kerék és gumi'), items: [
      { k: 'wheel', kind: 'opt', list: WHEELS, label: T('Felni anyaga') },
      { k: 'rim', kind: 'range', min: 14, max: 20, step: 1, unit: '"', label: T('Felniméret (col)'), dir: [T('nagyobb felni: alacsonyabb gumiprofil, pontosabb kormányzás, nagyobb fék fér be – de nehezebb, rázósabb, drágább gumi'), T('kisebb felni: magasabb oldalfal, kényelmesebb, olcsóbb – de kisebb fék fér el')] },
      { k: 'tire', kind: 'opt', list: TIRES, label: T('Gumi') }],
      info: function () {
        return ILL.rim() + '<p>' + esc(T('A gumi külső átmérője közel állandó (különben a sebességmérő és a futómű-geometria elállítódna), ezért nagyobb felnihez alacsonyabb oldalfalú gumi jár. A gumi jelölése pl. 205/55 R16: 205 mm széles, az oldalfal a szélesség 55%-a, 16 colos felnire való.')) + '</p>' +
          '<p>' + esc(T('Rugózatlan tömeg: minden, ami a rugó „alatt” van (kerék, gumi, fék, kerékagy). Minél kisebb, annál jobban követi a kerék az úthibákat (jobb tapadás és kényelem), és a forgó tömeg miatt gyorsabban gyorsul és lassul az autó.')) + '</p>' + ILL.tire();
      } },
    { id: 'fek', ico: '🛑', n: T('Fékek'), items: [
      { k: 'f.type', kind: 'opt', list: BTYPES, label: T('Elöl: fék típusa') },
      { k: 'f.mat', kind: 'opt', list: BMATS, label: T('Elöl: tárcsa anyaga') },
      { k: 'f.d', kind: 'range', min: 240, max: 400, step: 2, unit: 'mm', label: T('Elöl: tárcsaátmérő'), dir: [T('nagyobb tárcsa: nagyobb fékerő-kar, több hőtároló tömeg → kevesebb fékfáradás – de nehezebb, drágább, nagyobb felni kell'), T('kisebb tárcsa: könnyebb, olcsóbb – de hamarabb túlmelegszik')] },
      { k: 'f.pist', kind: 'pist', label: T('Elöl: féknyereg') },
      { k: 'r.type', kind: 'opt', list: BTYPES, label: T('Hátul: fék típusa') },
      { k: 'r.mat', kind: 'opt', list: BMATS, label: T('Hátul: tárcsa anyaga') },
      { k: 'r.d', kind: 'range', min: 180, max: 380, step: 2, unit: 'mm', label: T('Hátul: tárcsa- / dobátmérő'), dir: [T('nagyobb: több fékerő hátul – vigyázat, a hátsó kerék nem blokkolhat elsőként!'), T('kisebb: könnyebb, olcsóbb; hátul kisebb a fékerő-igény')] },
      { k: 'r.pist', kind: 'pist', label: T('Hátul: féknyereg') },
      { k: 'pad', kind: 'opt', list: PADS, label: T('Fékbetét (mindkét tengely)') },
      { k: 'hb', kind: 'opt', list: HBS, label: T('Rögzítőfék (kézifék)') }],
      info: function () {
        return ILL.brake() + '<p>' + esc(T('Fékezéskor a mozgási energia (½·m·v²) hővé alakul a tárcsában (dobban). Egy 1300 kg-os autó 100 km/h-ról megállva kb. 0,5 MJ hőt termel – ennek nagy része az első tárcsákba megy, mert fékezéskor a súly előre kerül. Ha a következő fékezésig nem hűl le, a tárcsa egyre melegebb lesz: ez a fékfáradás.')) + '</p>' +
          ILL.disc() + '<p>' + esc(T('A belső hűtésű tárcsa két lapból áll, köztük bordák: forgás közben ventilátorként szívja át a levegőt, így sokkal jobban hűl. A perforált / hornyolt tárcsa a gázt, vizet, port is elvezeti, de pályán a furatok körül megrepedhet.')) + '</p>' +
          ILL.pist() + '<p>' + esc(T('Az úszónyeregben egy dugattyú nyomja a belső betétet, a ház elcsúszik és behúzza a külsőt – olcsó, könnyű benne kéziféket kialakítani. A fix nyeregben mindkét oldalon vannak dugattyúk: merevebb, egyenletesebb a betétnyomás, nagyobb betét fér el, de drágább, és külön kézifék-egység kell hozzá.')) + '</p>' +
          ILL.temp() + '<p>' + esc(T('Minden betétnek és tárcsaanyagnak van egy üzemi hőablaka. A versenybetét és a szén-szén fék hidegen gyenge – ezért közúton (reggel, az első fékezésnél) veszélyes lehet. A betét általában jóval gyorsabban kopik, mint a tárcsa: egy tárcsára jellemzően két betétcsere jut.')) + '</p>' +
          '<p>' + esc(T('Szerelés: betétcsere tengelyenként kb. 0,5–1 óra; tárcsacsere betéttel kb. 1,5 óra. A dobféknél a pofák cseréje rugók, utánállító és kézifék-bowden miatt hosszabb (kb. 1,5–2 óra), és a pofák utánállítása (vagy az önutánállító ellenőrzése) is kell.')) + '</p>';
      } }
  ];
  /* ---------- 2. és 3. rész választói ---------- */
  function P(t) { return '<p>' + esc(t) + '</p>'; }
  var USEGROUP = { id: 'hasznalat', ico: '🎯', n: T('Mire használod?'), items: [{ k: 'use', kind: 'opt', list: USES, label: T('Használati profil (ez súlyozza az összértékelést)') }],
    info: function () { return ILL2.use() + P(T('Ugyanaz az autó más-más használatra más-más okból jó. Városban (50 km/h alatt) az aerodinamika szinte semmit sem számít, a tömeg, az ár, a kényelem és a hasmagasság annál inkább. Autópályán a légellenállás a fő ellenfél: a fogyasztás nagyjából a sebesség négyzetével nő. Pályán a gyors kanyarokban a leszorítóerő ad tapadást, és a hűtés, a fékek is számítanak. Az összértékelés ezeket súlyozza a választott profil szerint.')); } };
  var AGROUPS = [USEGROUP,
    { id: 'szarny', ico: '🛩️', n: T('Hátsó szárny, spoiler'), items: [
      { k: 'wing', kind: 'opt', list: WINGS, label: T('Hátsó elem') },
      { k: 'wingAng', kind: 'range', min: 0, max: 16, step: 1, unit: '°', label: T('Szárny dőlésszöge'), when: function (c) { return c.wing === 'allithato'; },
        dir: [T('nagyobb szög: több leszorítás hátul, de több légellenállás; 12° fölött leválik az áramlás'), T('kisebb szög: kevesebb ellenállás és fogyasztás, kevesebb leszorítás')] }],
      info: function () {
        return ILL2.wing() + P(T('A versenyautó szárnya egy fordított repülőgépszárny: a levegő az alsó, ívelt oldalán gyorsabban áramlik, ott kisebb a nyomás, ezért a szárny lefelé „húzódik” (leszorítóerő). Minél nagyobb a dőlésszög, annál nagyobb a leszorítás és a légellenállás – egy határ fölött az áramlás leválik a szárnyról, és már csak az ellenállás nő.')) +
          ILL2.v2() + P(T('A leszorítóerő és a légellenállás is a sebesség négyzetével nő: F = cz · ½ · ρ · v². 50 km/h-n a 200 km/h-s érték mindössze 6%-a. Ezért a szárny városban gyakorlatilag csak tömeg és ár, autópályán többletfogyasztás, gyors pályakanyarban viszont több tapadás és rövidebb köridő. A kis ajakspoiler nem igazi leszorítóerőt ad, hanem a hátsó felhajtóerőt csökkenti – közúton ez a stabilitáshoz elég.'));
      } },
    { id: 'eleje', ico: '🔪', n: T('Eleje: splitter, hűtés, tükrök'), items: [
      { k: 'front', kind: 'opt', list: FRONTS, label: T('Első elem') },
      { k: 'cool', kind: 'opt', list: COOLS, label: T('Hűtőnyílás') },
      { k: 'mirror', kind: 'opt', list: MIRRORS, label: T('Visszapillantó tükör') }],
      info: function () {
        return ILL2.front() + P(T('A splitter egy, a lökhárító alján előrenyúló lap: a tetejére torlódó levegő nagy nyomást ad, alatta gyors, kis nyomású levegő áramlik – az autó orrát leszorítja. Csak hátsó leszorítással együtt jó: ha elöl sokkal több a leszorítás, mint hátul, gyors kanyarban a far kicsúszik (túlkormányzott).')) +
          ILL2.cool() + P(T('A hűtőn átáramló levegő ellenállást okoz: a zárható zsalu autópályán csökkenti a Cd-t, pályán viszont nagy nyílás kell, mert a motor sok hőt termel. A tükrök az ellenállás néhány százalékát adják; a kameratükör a legkisebb, de csak jóváhagyott rendszer használható.'));
      } },
    { id: 'alja', ico: '🦇', n: T('Alja: sima has, diffúzor, hasmagasság'), items: [
      { k: 'under', kind: 'opt', list: UNDER, label: T('Alsó burkolat (has) – közös az 1. résszel') },
      { k: 'diff', kind: 'opt', list: DIFFS, label: T('Diffúzor') },
      { k: 'ride', kind: 'range', min: 60, max: 230, step: 5, unit: 'mm', label: T('Hasmagasság – közös az 1. résszel'), dir: [T('magasabb: kevesebb talajhatás, nagyobb Cd, de nem ül fel'), T('alacsonyabb: erősebb talajhatás (leszorítás), kisebb Cd – de felülhet, és túl alacsonyan „leül” az áramlás')] }],
      info: function () { return ILL2.diff() + P(T('Az autó alja és az út közötti szűk résben a levegő felgyorsul, ezért ott kisebb a nyomás – ez a talajhatás. A sima has rendezett áramlást ad, a diffúzor hátul fokozatosan lassítja és kiengedi a levegőt, így még erősebben „szív”. A hatás alacsonyabb hasmagasságnál nagyobb, de túl alacsonyan az áramlás elakad, a leszorítóerő hirtelen megszűnik. Burkolatlan hasnál a diffúzor alig működik.')); } }
  ];
  var MGROUPS = [USEGROUP,
    { id: 'hajtas', ico: '🔥', n: T('Hajtás típusa'), items: [{ k: 'pt', kind: 'opt', list: PTS, label: T('Motor / hajtás') }],
      info: function () {
        return ILL2.turbo() + P(T('A szívómotor annyi levegőt kap, amennyit a dugattyú légköri nyomáson beszív. A turbó a kipufogógáz energiájával egy turbinát forgat, az egy kompresszort, ami összenyomja a friss levegőt: több levegőbe több üzemanyag égethető, így kisebb motorból is nagy a nyomaték. Az összenyomott levegő felmelegszik, ezért töltőlevegő-hűtő (intercooler) kell. A turbónak idő kell, míg felpörög: ez a turbólyuk. Magasban (ritkább levegő) a szívómotor sokat veszít, a turbó a töltőnyomással nagyrészt pótolja.')) +
          ILL2.diesel() + P(T('A benzinmotorban a levegő-benzin keveréket szikra gyújtja meg. A dízelben a levegőt sokkal jobban összenyomják (kb. 16:1), ettől annyira felforrósodik, hogy a befecskendezett gázolaj magától meggyullad. A dízel ezért jobb hatásfokú és alacsony fordulaton nagy a nyomatéka, de lassabban ég, így alacsonyabb a fordulathatára, és a blokknak erősebbnek, nehezebbnek kell lennie.')) +
          ILL2.ats() + P(T('A dízel részecskéket (kormot) és nitrogén-oxidokat (NOx) bocsát ki: a részecskeszűrő a kormot fogja meg, és időnként „kiégeti” – ehhez hosszabb, gyorsabb út kell. Városi rövid utakon nem melegszik fel, eltömődik. A NOx-ot az SCR-katalizátor alakítja át AdBlue (karbamidoldat) segítségével. A szűrő eltávolítása közúton tilos.')) +
          ILL2.hybrid() + P(T('A (nem tölthető) hibridben egy kis akku és villanymotor segít: elinduláskor, lassú haladáskor villannyal megy, fékezéskor visszatölt, így városban sokkal kevesebbet fogyaszt. Autópályán, állandó sebességnél alig takarékosabb a sima benzinesnél.')) +
          P(T('Villanyautó: a villanymotor 0 fordulattól a legnagyobb nyomatékot adja, hatásfoka kb. 85–90% (a belsőégésűé 25–40%), és fékezéskor tölt. Cserébe az akku nehéz és drága, és autópályán, télen a hatótáv jóval kisebb.'));
      } },
    { id: 'henger', ico: '🧩', n: T('Hengerek: elrendezés és hengerűrtartalom'), empty: T('Villanyautóban nincs henger – az akkumulátort és a motort lent, a „Villanymotor és akkumulátor” csoportban állítod.'),
      sum: function (c) { return c.pt === 'ev' ? T('villanyautó') : byId(LAYOUTS, c.lay).n + ' · ' + S.fmtNum(c.disp, 1, 'fix') + ' l'; },
      items: [
        { k: 'lay', kind: 'opt', list: LAYOUTS, label: T('Hengerelrendezés'), thumb: function (id) { return layoutSvg(id); }, when: function (c) { return c.pt !== 'ev'; } },
        { k: 'disp', kind: 'range', min: 0.9, max: 7.0, step: 0.1, unit: 'l', label: T('Hengerűrtartalom'), when: function (c) { return c.pt !== 'ev'; },
          dir: [T('nagyobb: több nyomaték és teljesítmény, de nehezebb, többet fogyaszt (több súrlódás), drágább'), T('kisebb: könnyebb, olcsóbb, városban takarékosabb – de kevesebb erő (turbóval pótolható)')] }],
      info: function () {
        return ILL2.layouts() + P(T('Soros motorban a hengerek egy sorban állnak: egyszerű, olcsó, egy hengerfej. A V-motorban két sor áll V alakban: rövidebb, így több henger fér el, de két hengerfej kell. A W-motor négy keskeny sor – 12 henger egy V8 hosszán, de nagyon bonyolult. A boxermotorban a hengerek szemben, vízszintesen fekszenek: lapos, alacsony súlypontú, de széles.')) +
          ILL2.balance() + P(T('Rezgés: a soros 4 hengeresben a dugattyúk mozgásából fordulatonként kétszer rezgés marad (másodrendű) – nagyobb (2 l fölötti) motorban kiegyensúlyozó tengely kell. A soros 3-as billeg. A soros 6, a V12 és a boxer 6 tökéletesen kiegyensúlyozott. A V6 a kettő között: gyakran kiegyensúlyozó tengely kell.')) +
          ILL2.disp() + P(T('A hengerűrtartalom (lökettérfogat) az összes henger térfogata: egy 1,4 l-es soros 4-es egy hengere 0,35 l. Nagyobb motor több levegőt és üzemanyagot éget egy fordulat alatt → több nyomaték. Ugyanazzal a hengerszámmal a kisebb hengerek (pl. 1,2 l) gyorsabban pöröghetnek, könnyebbek és városban takarékosabbak; a nagyobbak (pl. 2,0 l) erősebbek, de több a súrlódásuk. Egy 3,0 l-es soros 6-os és egy 3,0 l-es V6 teljesítménye hasonló – a különbség a simaságban, a méretben, a hangban és a szerelhetőségben van.'));
      } },
    { id: 'kipufogo', ico: '🎺', n: T('Kipufogó és olajellátás'), empty: T('Villanyautóban nincs kipufogó és motorolaj.'),
      sum: function (c) { return c.pt === 'ev' ? T('villanyautó') : byId(EXHS, c.exh).n + ' · ' + byId(OILS, c.oil).n; }, items: [
      { k: 'exh', kind: 'opt', list: EXHS, label: T('Kipufogó'), when: function (c) { return c.pt !== 'ev'; } },
      { k: 'oil', kind: 'opt', list: OILS, label: T('Olajellátás (karter)'), when: function (c) { return c.pt !== 'ev'; } }],
      info: function () { return ILL2.oil() + P(T('Hosszú, gyors kanyarban az olaj a karter egyik oldalára folyik, és a szívócső levegőt szívhat: egy pillanatra elfogy az olajnyomás – ez pályán motorkárt okozhat. A terelőlemezes karter csapóajtói ott tartják az olajat, a száraz karterben pedig külön tartály és szivattyúk vannak, így bármekkora gyorsulásnál van olaj. A versenykipufogóból hiányzik a katalizátor és a részecskeszűrő – közúton tilos, és sok pályán a zajkorlát miatt sem használható.')); } },
    { id: 'akku', ico: '🔋', n: T('Villanymotor és akkumulátor'), empty: T('Ez a csoport villanyautóhoz tartozik – fent válaszd az „Elektromos” hajtást.'),
      sum: function (c) { return c.pt === 'ev' ? c.bat + ' kWh · ' + byId(CELLS, c.cell).n.split(' ')[0] + ' · ' + byId(MOTS, c.mot).n : T('nem villanyautó'); },
      items: [
        { k: 'bat', kind: 'range', min: 30, max: 120, step: 5, unit: 'kWh', label: T('Akkumulátor kapacitása'), when: function (c) { return c.pt === 'ev'; },
          dir: [T('nagyobb akku: nagyobb hatótáv, nagyobb teljesítmény-leadás, de sokkal nehezebb és drágább'), T('kisebb akku: könnyebb, olcsóbb, de kisebb hatótáv; pályán hamarabb melegszik')] },
        { k: 'cell', kind: 'opt', list: CELLS, label: T('Cellatípus'), when: function (c) { return c.pt === 'ev'; } },
        { k: 'mot', kind: 'opt', list: MOTS, label: T('Motorok száma és helye'), when: function (c) { return c.pt === 'ev'; } },
        { k: 'mtype', kind: 'opt', list: MTYPES, label: T('Motortípus'), when: function (c) { return c.pt === 'ev'; } },
        { k: 'dc', kind: 'range', min: 50, max: 350, step: 10, unit: 'kW', label: T('Legnagyobb DC (gyors)töltési teljesítmény'), when: function (c) { return c.pt === 'ev'; },
          dir: [T('nagyobb: gyorsabb töltés (ha a cella is bírja) – de drágább (pl. 800 V-os rendszer)'), T('kisebb: olcsóbb, de hosszabb töltés')] },
        { k: 'ac', kind: 'opt', list: ACS, label: T('Fedélzeti AC töltő'), when: function (c) { return c.pt === 'ev'; } },
        { k: 'hp', kind: 'opt', list: HPS, label: T('Fűtés / hőkezelés'), when: function (c) { return c.pt === 'ev'; } }],
      info: function () {
        return ILL2.battery() + P(T('Az akku sok ezer cellából álló, a padlóba épített pakk: nehéz (60 kWh ~ 400 kg), de lent van, így a tömegközéppont alacsony. NMC cellával könnyebb és hidegben jobb, LFP-vel olcsóbb, tartósabb és termikusan stabilabb. Hidegben a cellák kémiai folyamatai lassulnak: kisebb a használható kapacitás, lassabb a töltés, és a fűtés is fogyaszt – télen 20–40%-kal kisebb a hatótáv; a hőszivattyú ezt mérsékli.')) +
          ILL2.motors() + P(T('Az állandó mágneses motor hatásfoka a legjobb, az aszinkron olcsóbb, nincs benne ritkaföldfém-mágnes, és áram nélkül szabadon forog – ezért gyakran ez a második (rásegítő) motor. A villanymotor nyomatéka 0 fordulattól a legnagyobb, magas fordulaton a teljesítmény állandó, ezért nincs szükség többfokozatú váltóra. Sok villanyautó végsebességét a gyártó korlátozza, hogy az akku és a motor ne melegedjen túl.')) +
          ILL2.charge() + P(T('Gyorstöltéskor a töltési teljesítményt a töltő, az autó és a cella is korlátozza; 80% fölött erősen lassul. Ezért szokás a 10 → 80%-os időt megadni. Pályán a nagy áram miatt az akku és a motor melegszik – néhány kör után a vezérlés visszaveszi a teljesítményt, és egy töltés csak néhány tíz pályakm-re elég.'));
      } }
  ];
  var PART_GROUPS = { alap: GROUPS, aero: AGROUPS, motor: MGROUPS };
  function getK(c, k) { var p = k.split('.'); return p.length > 1 ? c[p[0]][p[1]] : c[k]; }
  function setK(c, k, v) { var p = k.split('.'); if (p.length > 1) c[p[0]][p[1]] = v; else c[k] = v; }
  /* összeférhetőség: a választás javítása (pl. dobfék → öntöttvas) */
  function fixUp(c) {
    ['f', 'r'].forEach(function (ax) {
      var b = c[ax];
      if (ax === 'f' && b.type === 'dob') b.type = 'hutott';
      if (b.type === 'dob' || b.type === 'tomor') b.mat = 'vas';
      if (b.type === 'dob') { b.d = clamp(b.d, 180, 260); }
      else b.d = clamp(b.d, ax === 'f' ? 240 : 230, ax === 'f' ? 400 : 380);
    });
    /* 2–3. rész */
    if (c.pt === 'dizel' && (c.lay === 'w12' || c.lay === 'b6')) c.lay = 'r4';
    var L = byId(LAYOUTS, c.lay);
    c.disp = Math.round(clamp(+c.disp || L.def, L.rng[0], L.rng[1]) * 10) / 10;
    c.wingAng = clamp(Math.round(+c.wingAng || 0), 0, 16);
    c.bat = clamp(Math.round((+c.bat || 60) / 5) * 5, 30, 120);
    c.dc = clamp(Math.round((+c.dc || 150) / 10) * 10, 50, 350);
    if (!c.ecu) c.ecu = clone(DEF23.ecu);
  }
  function disabledWhy(c, k, o) {
    if ((k === 'f.mat' || k === 'r.mat') && o.id !== 'vas') {
      var b = c[k.charAt(0)];
      if (b.type === 'dob') return T('dobfék csak öntöttvas');
      if (b.type === 'tomor') return T('tömör tárcsa csak öntöttvas');
    }
    if (k === 'pad' && c.f.mat !== 'vas' && c.r.mat !== 'vas') return T('karbon tárcsához saját betét jár');
    if (k === 'lay' && c.pt === 'dizel' && (o.id === 'w12' || o.id === 'b6')) return T('dízelként nem gyártják');
    return '';
  }
  function rangeFor(c, it) {
    if (it.k === 'r.d' && c.r.type === 'dob') return { min: 180, max: 260 };
    if (it.k === 'r.d') return { min: 230, max: 380 };
    if (it.k === 'disp') { var L = byId(LAYOUTS, c.lay); return { min: L.rng[0], max: L.rng[1] }; }
    return { min: it.min, max: it.max };
  }
  function fmtVal(it, v) {
    if (it.k === 'f.d' || it.k === 'r.d') return v + ' mm <small>(' + S.fmtNum(v / 10, 1, 'fix') + ' cm)</small>';
    if (it.k === 'rim') return v + '"';
    if (it.k === 'disp') return S.fmtNum(v, 1, 'fix') + ' l <small>(' + S.fmtNum(Math.round(v * 1000), 0) + ' cm³)</small>';
    return v + (it.unit === '°' ? '' : ' ') + it.unit;
  }

  /* ======================================================================
   * Mutatók
   * ====================================================================== */
  /* [kulcs, név, egység, tizedes, jobb irány: −1 kisebb jobb, +1 nagyobb jobb, 0 semleges, formázó] */
  /* [kulcs, név, egység, tizedes, jobb irány: −1 kisebb jobb, +1 nagyobb jobb, 0 semleges, formázó, melyik részben látszik (A = 1., E = 2. aero, M = 3. motor)] */
  var EKEYS = { fuel: 1, fuel50: 1, fuel90: 1, fuel130: 1, fuelCity: 1, lapE: 1 };
  function eUnit(m, k) { return k === 'lapE' ? (m.eu === 'kWh' ? 'kWh' : 'l') : m.eu === 'kWh' ? 'kWh/100 km' : 'l/100 km'; }
  function fE(k, d) { return function (m) { return num(m[k], d == null ? 1 : d) + ' ' + eUnit(m, k); }; }
  function balTxt(o) { return o > 0.035 ? T('túlkormányzott ⚠') : o < -0.09 ? T('erősen alulkormányzott') : o < -0.015 ? T('enyhén alulkormányzott (stabil)') : T('semleges'); }
  var METRICS = [
    ['score', T('Mennyire illik a választott használatra'), '/100', 0, 1, function (m) { return Math.round(m.score) + ' / 100'; }, 'EM'],
    ['mass', T('Tömeg (menetkész)'), 'kg', 0, -1, null, 'AEM'],
    ['wf', T('Tömegeloszlás elöl / hátul'), '%', 0, 0, function (m) { var f = Math.round(m.wf * 100); return f + ' / ' + (100 - f); }, 'AM'],
    ['unspr', T('Rugózatlan tömeg kerekenként'), 'kg', 1, -1, null, 'A'],
    ['stopC', T('Féktáv 100→0 hidegen'), 'm', 1, -1, null, 'A'],
    ['stopH', T('Féktáv 10 kemény fékezés után'), 'm', 1, -1, null, 'AE'],
    ['tpeak', T('Első tárcsa hője a 10. fékezés végén'), '°C', 0, -1, null, 'A'],
    ['latG', T('Max. oldalgyorsulás'), 'g', 2, 1, null, 'A'],
    ['cda', T('Cd·A (légellenállás-tényező × homlokfelület)'), 'm²', 3, -1, function (m) { return num(m.cda, 3) + ' m² (Cd ' + num(m.cd, 3) + ')'; }, 'E'],
    ['df100', T('Leszorítóerő 100 km/h-n (− = felhajtóerő)'), 'N', 0, 1, null, 'E'],
    ['df200', T('Leszorítóerő 200 km/h-n (− = felhajtóerő)'), 'N', 0, 1, null, 'E'],
    ['ost200', T('Egyensúly 200 km/h-n'), '', 3, 0, function (m) { return balTxt(m.ost200); }, 'E', 'nod'],
    ['drag130', T('Légellenállási erő 130 km/h-n'), 'N', 0, -1, null, 'E'],
    ['vcS', T('Kanyarsebesség lassú kanyarban (R = 30 m)'), 'km/h', 0, 1, null, 'E'],
    ['vcF', T('Kanyarsebesség gyors kanyarban (R = 150 m)'), 'km/h', 0, 1, null, 'E'],
    ['lap', T('Köridő a mintapályán'), '', 1, -1, function (m) { return lapStr(m.lap); }, 'AEM'],
    ['kw', T('Legnagyobb teljesítmény'), 'kW', 0, 1, function (m) { return Math.round(m.kw) + ' kW (' + Math.round(m.kw * 1.36) + T(' LE') + ')'; }, 'M'],
    ['nm', T('Legnagyobb nyomaték'), 'Nm', 0, 1, function (m) { return Math.round(m.nm) + ' Nm' + (m.E.ev ? T(' (0/min-tól)') : ' @ ' + m.E.tLo + (m.E.tHi - m.E.tLo > 200 ? '–' + m.E.tHi : '') + '/min'); }, 'M'],
    ['nm15', T('Nyomaték 1500/min-nél'), 'Nm', 0, 1, null, 'M'],
    ['spec', T('Fajlagos teljesítmény'), 'kW/l', 0, 1, null, 'M'],
    ['wkw', T('Tömeg / teljesítmény'), 'kg/kW', 1, -1, null, 'M'],
    ['acc', T('0→100 km/h'), 's', 1, -1, null, 'AM'],
    ['vmax', T('Végsebesség'), 'km/h', 0, 1, function (m) { return num(m.vmax, 0) + ' km/h' + (m.vlim ? T(' (korlátozva)') : ''); }, 'AEM'],
    ['fuel', T('Fogyasztás (vegyes, becslés)'), 'l/100 km', 1, -1, fE('fuel'), 'AEM'],
    ['fuelCity', T('Fogyasztás városban'), 'l/100 km', 1, -1, fE('fuelCity'), 'M'],
    ['fuel50', T('Fogyasztás 50 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel50'), 'E'],
    ['fuel90', T('Fogyasztás 90 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel90'), 'E'],
    ['fuel130', T('Fogyasztás 130 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel130'), 'EM'],
    ['co2', T('CO₂ a kipufogón'), 'g/km', 0, -1, function (m) { return m.E.ev ? T('0 g/km (áramtermeléssel ~{x})', { x: Math.round(m.co2grid) }) : Math.round(m.co2) + ' g/km'; }, 'M'],
    ['cost', T('Energiaköltség / év (15 000 km)'), 'Ft', -1, -1, function (m) { return ft(m.cost); }, 'M'],
    ['rC', T('Hatótáv városban'), 'km', 0, 1, null, 'M'],
    ['rH', T('Hatótáv autópályán (130 km/h)'), 'km', 0, 1, null, 'M'],
    ['rW', T('Hatótáv télen (−5 °C, vegyes)'), 'km', 0, 1, null, 'M'],
    ['chg', T('Gyorstöltés 10 → 80%'), T('perc'), 0, -1, null, 'M'],
    ['lapE', T('Energia egy pályakörre'), 'l', 2, -1, fE('lapE', 2), 'M'],
    ['avail5', T('Teljesítmény 5 pályakör után'), '%', 0, 1, null, 'M'],
    ['dbPass', T('Elhaladási zaj gyorsításkor (becslés)'), 'dB', 0, -1, null, 'M'],
    ['turn', T('Fordulókör'), 'm', 1, -1, null, 'A'],
    ['comfort', T('Kényelem'), '/10', 1, 1, null, 'AM'],
    ['noise', T('Belső zaj 100 km/h-nál'), 'dB', 0, -1, null, 'AEM'],
    ['stiff', T('Csavarómerevség'), 'kNm/°', 0, 1, null, 'A'],
    ['crash', T('Ütközésvédelem'), '', 0, 1, function (m) { return '★★★★★'.slice(0, Math.round(m.crash)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(m.crash)); }, 'A'],
    ['service', T('Kopás + szerviz / 10 000 km'), 'Ft', -1, -1, function (m) { return ft(m.service); }, 'AM'],
    ['price', T('Összár'), 'Ft', -1, -1, function (m) { return ft(m.price); }, 'AEM']
  ];
  function has(def, m) { return m[def[0]] != null && isFinite(m[def[0]]); }
  function mval(def, m) { if (!has(def, m)) return '—'; return def[5] ? def[5](m) : num(m[def[0]], def[3]) + (def[2] ? ' ' + def[2] : ''); }
  function delta(def, a, b) {
    if (!a || def[7] === 'nod' || !has(def, a) || !has(def, b)) return '';
    if (EKEYS[def[0]] && a.eu !== b.eu) return '';                              /* liter ↔ kWh nem vethető össze */
    var d = b[def[0]] - a[def[0]], eps = def[3] < 0 ? Math.max(500, Math.abs(a[def[0]]) * 0.002) : Math.pow(10, -def[3]) / 2;
    if (def[0] === 'lap') eps = 0.05;
    if (def[0] === 'wf') { d = Math.round(b.wf * 100) - Math.round(a.wf * 100); eps = 0.5; }
    if (Math.abs(d) < eps) return '';
    var good = def[4] === 0 ? null : (d * def[4] > 0), unit = EKEYS[def[0]] ? eUnit(b, def[0]) : def[2];
    var txt = def[3] < 0 ? ft(Math.abs(d)) : def[0] === 'wf' ? Math.abs(d) + '%' : num(Math.abs(d), def[0] === 'lap' ? 1 : Math.max(0, def[3])) + (def[0] === 'lap' ? ' s' : unit && unit.charAt(0) !== '/' ? ' ' + unit : '');
    return ' <span class="at-d ' + (good == null ? 'neu' : good ? 'good' : 'bad') + '" title="' + esc(T('az előző állapothoz képest')) + '">' + (d > 0 ? '▲' : '▼') + ' ' + txt + '</span>';
  }


  /* ======================================================================
   * Állapot
   * ====================================================================== */
  var KEY = 'autoterv';
  function load() {
    var st = S.store.get(KEY, null);
    if (!st || !st.cars) st = { act: 'kozut', cars: clone(DEFAULTS) };
    ['kozut', 'palya'].forEach(function (k) {
      var d = DEFAULTS[k], c = st.cars[k] || clone(d);
      Object.keys(d).forEach(function (x) { if (c[x] == null) c[x] = clone(d[x]); });
      ['f', 'r', 'ecu'].forEach(function (ax) { if (!c[ax] || typeof c[ax] !== 'object') c[ax] = clone(d[ax]); Object.keys(d[ax]).forEach(function (x) { if (!(x in c[ax])) c[ax][x] = d[ax][x]; }); });
      fixUp(c); st.cars[k] = c;
    });
    if (!CARS[st.act]) st.act = 'kozut';
    return st;
  }

  /* ======================================================================
   * Oldal
   * ====================================================================== */
  function partsStrip(cur) {
    return '<div class="at-parts">' + PARTS.map(function (p) {
      var on = p.id === cur;
      return (p.ready ? '<a class="card at-part' + (on ? ' on' : '') + '" href="#/autotervezo' + (p.id === 'alap' ? '' : '/' + p.id) + '"' + (on ? ' aria-current="page"' : '') + '>' : '<div class="card at-part soon" aria-disabled="true">') +
        '<span class="at-pno">' + p.no + '.</span><span class="ico">' + p.ico + '</span><b>' + esc(p.n) + '</b><small>' + esc(p.s) + '</small>' + (p.ready ? '' : '<span class="at-soon">' + esc(T('hamarosan')) + '</span>') +
        (p.ready ? '</a>' : '</div>');
    }).join('') + '</div>';
  }

  var HEAD = {
    alap: [T('🚗 Autótervező műhely'), T('Tervezz meg két autót: egy közúti, forgalomba helyezhetőt és egy csak pályára valót. Minden választásnál megmutatjuk, mi a különbség, mi az előnye és a hátránya – szerelésben, teljesítményben, kopásban és árban –, és azonnal látod, mi változik az autón.')],
    aero: [T('🌬️ Autótervező műhely – aerodinamika'), T('Mennyire menj rá az aerodinamikára? Szárny, splitter, diffúzor, sima has, hűtés és tükrök: mekkora leszorítóerőt adnak, mennyi légellenállással, mennyit fogyaszt tőlük az autó 50, 90 és 130 km/h-n – és mire jó mindez városban, autópályán vagy a pályán.')],
    motor: [T('🔥 Autótervező műhely – motor és villanyhajtás'), T('Soros, V, W vagy boxer? Szívó, turbó, dízel, hibrid vagy elektromos? Hány literes legyen? Nézd meg a nyomaték- és teljesítménygörbét, a tömeget, a fogyasztást, a CO₂-t, az éves költséget – villanyautónál a hatótávot nyáron és télen, a töltési időt és a pályás melegedést is.')]
  };
  function page(main, part) {
    part = PART_GROUPS[part] ? part : 'alap';
    var GR = PART_GROUPS[part], TAG = { alap: 'A', aero: 'E', motor: 'M' }[part];
    var st = load(), last = null, open = { kaszni: true, hasznalat: true, szarny: true, hajtas: true, henger: true, akku: true }, uni = S.level === 'egyetem';
    function car() { return st.cars[st.act]; }
    function save() { S.store.set(KEY, st); }
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/sport">Sport</a><span>›</span><span>Autótervező műhely</span></nav>') +
      '<section class="learn-hero at-hero' + (part !== 'alap' ? ' at-hero-' + part : '') + '"><h1>' + esc(HEAD[part][0]) + '</h1><p class="lead">' + esc(HEAD[part][1]) + '</p></section>' +
      partsStrip(part) +
      '<div class="at-top"><div class="seg at-carsel" role="tablist" aria-label="' + esc(T('Melyik autót tervezed?')) + '">' + Object.keys(CARS).map(function (k) {
        return '<button type="button" role="tab" data-car="' + k + '">' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</button>';
      }).join('') + '</div><div class="at-acts"><button type="button" class="btn sm" id="at-copy">' + esc(T('⇄ Másold a másik autóba')) + '</button><button type="button" class="btn sm" id="at-reset">' + esc(T('↺ Alaphelyzet (ez az autó)')) + '</button><button type="button" class="btn sm" id="at-print">' + esc(T('📄 Tervlap')) + '</button></div></div>' +
      '<p class="muted at-note">' + esc(T('Egyszerűsített oktatási modell kitalált, átlagos autókra: az irányok és arányok a valóságot követik, a pontos számok típusonként eltérnek. Mindhárom rész ugyanazt a két autót alakítja: a karosszériát az 1., az aerodinamikát a 2., a motort a 3. részben választod. A váltó és a hajtás (4. rész) egyelőre automatikus.')) + '</p>' +
      '<div class="at-grid"><div class="at-opts" id="at-opts"></div><div class="at-out" id="at-out"></div></div>' +
      '<section class="card pad at-cmp" id="at-cmp"></section>' +
      '<section class="card pad at-quiz" id="at-quiz"></section>' +
      '<section class="card pad"><h2>' + esc(T('🔗 Kapcsolódó')) + '</h2><div class="chips">' +
        '<a class="chip" href="#/setup">' + esc(T('🏁 Versenyautó setup-szimulátor – a kész autó beállítása')) + '</a>' +
        (S.subjects.some(function (s) { return s.id === 'autoszereles'; }) ? '<a class="chip" href="#/lecke/autoszereles/fekrendszer">' + esc(T('🛑 Lecke: a fékrendszer')) + '</a>' : '') +
        (S.subjects.some(function (s) { return s.id === 'motorsport'; }) ? '<a class="chip" href="#/lecke/motorsport/fekek-hajtas">' + esc(T('🏎️ Lecke: fékek és hajtás a motorsportban')) + '</a><a class="chip" href="#/tantargy/motorsport">' + esc(T('📘 Motorsport tantárgy')) + '</a>' : '') +
      '</div></section>';
    var optsEl = main.querySelector('#at-opts'), outEl = main.querySelector('#at-out');

    function paintOpts() {
      var c = car(), mode = st.act;
      optsEl.innerHTML = GR.map(function (g) {
        var body = g.items.map(function (it) { return itemHtml(it, c, mode); }).join('');
        return '<details class="card at-group" data-g="' + g.id + '"' + (open[g.id] ? ' open' : '') + '><summary><span>' + g.ico + ' ' + esc(g.n) + '</span><small class="at-gsum">' + esc(groupSummary(g, c)) + '</small></summary><div class="at-gbody">' +
          (body || '<p class="muted at-empty">' + esc(g.empty || '') + '</p>') +
          '<details class="at-info"><summary>' + esc(T('ℹ️ Mi ez? Mi a különbség?')) + '</summary><div class="at-infob">' + g.info() + compareList(g) + '</div></details>' +
          '<div class="at-gdelta" data-gd="' + g.id + '"></div></div></details>';
      }).join('');
    }
    function groupSummary(g, c) {
      if (g.sum) return g.sum(c);
      return g.items.filter(function (it) { return it.kind === 'opt'; }).slice(0, 3).map(function (it) { return byId(it.list, getK(c, it.k)).n; }).join(' · ');
    }
    /* az opciók részletes összevetése (a „Mi ez?” alatt) */
    function compareList(g) {
      return g.items.filter(function (it) { return it.kind === 'opt' && !/^r\./.test(it.k); }).map(function (it) {
        return '<h4>' + esc(capF(it.label.replace(/^Elöl: /, ''))) + '</h4><div class="at-cl">' + it.list.map(function (o) {
          return '<div class="at-ci"><b>' + o.ico + ' ' + esc(o.n) + (o.track ? ' <span class="at-badge">' + esc(T('🏁 csak pályára')) + '</span>' : '') + '</b>' +
            '<ul class="at-pc"><li class="p">' + o.pro.map(esc).join('</li><li class="p">') + '</li><li class="c">' + o.con.map(esc).join('</li><li class="c">') + '</li></ul>' +
            (o.sz ? '<small>🔧 ' + esc(o.sz) + '</small>' : '') + optFacts(it.k, o) + '</div>';
        }).join('') + '</div>';
      }).join('');
    }
    function optFacts(k, o) {
      var f = [];
      if (k === 'body') f = [T('tömeg kb. {m} kg (kerék nélkül)', { m: o.m }), 'Cd ' + num(o.cd, 2), 'A ' + num(o.A, 2) + ' m²', T('tengelytáv {x} cm', { x: o.wb }), T('alapár ~{p}', { p: ft(o.price) })];
      if (k === 'chassis') f = [T('karosszéria-tömeg ×{x}', { x: num(o.biw, 2) }), T('merevség ~{x} kNm/°', { x: o.st }), T('felár {p}', { p: ft(o.price) }), T('koccanás javítása ~{p}', { p: ft(o.fix) })];
      if (k === 'wheel') f = [T('~{m} kg/db 17"-ban', { m: num(o.m17, 1) }), T('~{p}/db', { p: ft(o.p17) })];
      if (k === 'tire') f = [T('élettartam: {a}', { a: o.life[0] ? S.fmtNum(o.life[0], 0) + ' km ' + T('közúton') : T('közúton nem használható') }) + ', ' + S.fmtNum(o.life[1], 0) + ' km ' + T('pályán'), T('~{p}/db 17"-ban', { p: ft(o.p17) })];
      if (k === 'pad') f = [T('hőablak {a}–{b} °C', { a: o.lo, b: o.hi }), T('élettartam ~{x} km közúton (elöl)', { x: S.fmtNum(o.life, 0) }), T('por: {x}', { x: o.dust }), T('zaj: {x}', { x: o.noise }), T('~{p}/tengely', { p: ft(o.p) })];
      if (k === 'f.mat') f = [T('üzemi határ ~{x} °C', { x: o.max }), T('sűrűség {x} g/cm³', { x: num(o.rho, 1) })];
      if (k === 'lay') f = [T('{a}–{b} l', { a: num(o.rng[0], 1), b: num(o.rng[1], 1) }), T('kiegyensúlyozottság {x}/10', { x: o.bal }), T('~{l} × {w} cm', { l: o.len, w: o.wid }), o.tr === 'igen' ? T('keresztben is elfér') : o.tr === 'szuk' ? T('keresztben szűkösen') : T('csak hosszában'), T('hang: {x}', { x: o.snd })];
      if (k === 'cell') f = [T('~{x} Wh/kg (pakk)', { x: Math.round(o.wh * 1000) }), T('~{x} töltési ciklus', { x: S.fmtNum(o.cyc, 0) }), T('télen ~{x}% kapacitás', { x: Math.round(o.cold * 100) }), T('~{p}/kWh', { p: ft(o.ft) })];
      if (k === 'mtype') f = [T('{k} kW, {n} Nm motoronként', { k: o.kw, n: o.nm }), T('hatásfok ~{x}%', { x: Math.round(o.eta * 100) }), T('~{m} kg hajtásegység', { m: o.m })];
      if (k === 'wing' || k === 'front' || k === 'diff' || k === 'mirror' || k === 'cool' || k === 'exh' || k === 'oil') f = [T('ár ~{p}', { p: ft(o.p || 0) })].concat(o.m || o.dm ? [T('{m} kg', { m: (o.m || o.dm) > 0 ? '+' + (o.m || o.dm) : (o.m || o.dm) })] : []);
      return f.length ? '<small class="at-facts">' + f.map(esc).join(' · ') + '</small>' : '';
    }
    function itemHtml(it, c, mode) {
      var v = getK(c, it.k);
      if (it.when && !it.when(c)) return '';
      if (it.kind === 'opt') {
        var ax = it.k.charAt(1) === '.' ? it.k.charAt(0) : '';
        if ((it.k === 'f.mat' || it.k === 'r.mat') && c[ax].type === 'dob') return '';
        if (it.k === 'hb' && !(c.r.type === 'dob' || c.r.pist <= 2) && c.hb === 'integr') { /* jelezzük, hogy az integrált nem működik */ }
        var list = optList(it.list, c, it.k, mode);
        return '<div class="at-item"><div class="at-il">' + esc(it.label) + '</div><div class="at-cards' + (it.thumb ? ' thumbs' : '') + '" role="radiogroup" aria-label="' + esc(it.label) + '">' + list.map(function (o) {
          var why = disabledWhy(c, it.k, o), on = o.id === v;
          return '<button type="button" class="at-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-k="' + it.k + '" data-v="' + o.id + '"' + (why ? ' disabled title="' + esc(why) + '"' : '') + '>' +
            (it.thumb ? (typeof it.thumb === 'function' ? it.thumb(o.id) : bodyThumb(o.id)) : '<span class="ico">' + o.ico + '</span>') + '<b>' + esc(o.n) + '</b><small>' + esc(why || o.s) + '</small>' +
            (o.track ? '<span class="at-badge">' + esc(T('🏁 csak pályára')) + '</span>' : '') + '</button>';
        }).join('') + '</div>' + (it.k === 'hb' && !(c.r.type === 'dob' || c.r.pist <= 2) && c.hb === 'integr' ? '<p class="at-warnline">' + esc(T('⚠️ A 4–6 dugattyús fix nyeregben nincs kézifék-mechanika: válassz külön kézifék-egységet!')) + '</p>' : '') + '</div>';
      }
      if (it.kind === 'pist') {
        var axl = it.k.charAt(0);
        if (c[axl].type === 'dob') return '';
        return '<div class="at-item"><div class="at-il">' + esc(it.label) + '</div><div class="at-cards pist" role="radiogroup" aria-label="' + esc(it.label) + '">' + [1, 2, 4, 6].map(function (n) {
          var on = n === v;
          return '<button type="button" class="at-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-k="' + it.k + '" data-v="' + n + '"><span class="ico">' + n + '×</span><b>' + esc(PISTONS[n].n) + '</b><small>' + esc(n <= 2 ? T('olcsó, kézifék beépíthető') : T('merev, nagy betét, drága')) + '</small></button>';
        }).join('') + '</div></div>';
      }
      var r = rangeFor(c, it);
      return '<div class="at-item at-range"><div class="at-il"><span>' + esc(it.label) + '</span><b data-rv="' + it.k + '">' + fmtVal(it, v) + '</b></div>' +
        '<div class="at-rc"><button type="button" class="btn sm" data-dec="' + it.k + '" aria-label="' + esc(T('csökkentés')) + '">−</button><input type="range" min="' + r.min + '" max="' + r.max + '" step="' + it.step + '" value="' + v + '" data-rk="' + it.k + '" aria-label="' + esc(it.label) + '"><button type="button" class="btn sm" data-inc="' + it.k + '" aria-label="' + esc(T('növelés')) + '">+</button></div>' +
        '<small class="muted">↑ ' + esc(it.dir[0]) + '<br>↓ ' + esc(it.dir[1]) + '</small></div>';
    }
    /* a kulcs választója: elsőként az aktuális rész csoportjaiban (pl. a hasmagasság az 1. és a 2. részben is ott van) */
    function findItem(k) {
      var f = null;
      [GR, GROUPS, AGROUPS, MGROUPS].forEach(function (list) { if (f) return; list.forEach(function (g) { g.items.forEach(function (it) { if (!f && it.k === k) f = { g: g, it: it }; }); }); });
      return f;
    }

    function change(k, val, redraw) {
      var c = car(), before = model(c, st.act), fi = findItem(k), old = getK(c, k);
      if (k === 'disp') val = Math.round(val * 10) / 10;
      if (String(old) === String(val)) return;
      var snap = clone(c);
      setK(c, k, val);
      if (k === 'body') { var B = byId(BODIES, val); c.wb = B.wb; c.ride = B.ride; }
      if (k === 'lay') c.disp = byId(LAYOUTS, val).def;
      if (k === 'pt' && val === 'dizel' && (c.lay === 'w12' || c.lay === 'b6')) { c.lay = 'r4'; c.disp = 2.0; }
      if (k === 'r.type' && val === 'dob') c.r.d = 228;
      if (k === 'r.type' && old === 'dob') c.r.d = 260;
      if ((k === 'f.mat' || k === 'r.mat') && val !== 'vas' && getK(c, k.charAt(0) + '.type') === 'tomor') setK(c, k.charAt(0) + '.type', 'hutott');
      fixUp(c);
      last = { car: st.act, k: k, g: fi.g.id, it: fi.it, from: old, to: getK(c, k), before: before, snap: snap };
      save();
      if (redraw) paintOpts(); else syncRanges();
      paintOut();
    }
    function syncRanges() {
      var c = car();
      optsEl.querySelectorAll('[data-rv]').forEach(function (b) { var fi = findItem(b.dataset.rv); b.innerHTML = fmtVal(fi.it, getK(c, fi.it.k)); });
      optsEl.querySelectorAll('input[data-rk]').forEach(function (r) { var v = getK(c, r.dataset.rk); if (+r.value !== v) r.value = v; });
    }
    function changeText(m) {
      if (!last || last.car !== st.act) return '';
      var it = last.it, name = it.label, from, to, pro = [], con = [], note = '';
      if (it.kind === 'opt') { var a = byId(it.list, last.from), b = byId(it.list, last.to); from = a.n; to = b.n; pro = b.pro; con = b.con; }
      else if (it.kind === 'pist') { from = PISTONS[last.from].n; to = PISTONS[last.to].n; pro = last.to > last.from ? [T('Merevebb nyereg, egyenletesebb betétnyomás, nagyobb betét (lassabban kopik, jobban bírja a hőt)')] : [T('Olcsóbb, egyszerűbb; a kézifék beépíthető')]; con = last.to > last.from ? [T('Drágább; a kéziféket külön kell megoldani')] : [T('Kisebb betét, hajlamosabb a melegedésre')]; }
      else { from = fmtVal(it, last.from); to = fmtVal(it, last.to); note = last.to > last.from ? it.dir[0] : it.dir[1]; }
      var parts = METRICS.map(function (d) { var x = delta(d, last.before, m); return x ? '<li>' + esc(d[1]) + ':' + x + '</li>' : ''; }).join('');
      return '<div class="at-change"><b>' + esc(T('Mit változtattál:')) + '</b> ' + esc(name) + ': ' + (it.kind === 'range' ? from : esc(from)) + ' → ' + (it.kind === 'range' ? to : esc(to)) +
        (note ? '<p class="at-notel">💡 ' + esc(note) + '</p>' : '') +
        (pro.length || con.length ? '<div class="at-pc2">' + (pro.length ? '<div><b class="good">' + esc(T('✓ Előnyök')) + '</b><ul>' + pro.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
          (con.length ? '<div><b class="badt">' + esc(T('✗ Hátrányok')) + '</b><ul>' + con.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') + '</div>' : '') +
        (parts ? '<p class="at-meas"><b>' + esc(T('Mérhető hatás:')) + '</b></p><ul class="at-dl">' + parts + '</ul>' : '<p class="muted">' + esc(T('A mutatókon ez most alig látszik.')) + '</p>') +
        '<button type="button" class="btn sm" id="at-undo">' + esc(T('↶ Visszavonás')) + '</button></div>';
    }
    function rulesHtml(m, mode) {
      var f = m.rules.filter(function (r) { return r.lvl === 'fail'; }), w = m.rules.filter(function (r) { return r.lvl === 'warn'; }), n = m.rules.filter(function (r) { return r.lvl === 'info'; });
      var head = mode === 'kozut' ? (f.length ? T('⚠️ Műszaki vizsgán nem menne át / forgalomba nem helyezhető') : T('✅ Az általános szabályok szerint forgalomba helyezhetőnek tűnik')) : (f.length ? T('⚠️ Így nem engednék pályára / nem szerelhető') : T('✅ Pályanapra alkalmasnak tűnik'));
      return '<div class="at-rules ' + (f.length ? 'fail' : 'ok') + '" id="at-rules"><b>' + esc(head) + '</b>' +
        (f.length ? '<ul class="f">' + f.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') + '</ul>' : '') +
        (w.length ? '<ul class="w">' + w.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') + '</ul>' : '') +
        (n.length ? '<ul class="n">' + n.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') + '</ul>' : '') +
        '<small class="muted">' + esc(T('Általános, egyszerűsített szabályok oktatási célra – a pontos előírásokat a hatóság és a vizsgaállomás adja meg.')) + '</small></div>';
    }
    function formulas(c, m) {
      if (!uni) return '';
      var v = 100 / 3.6;
      return '<details class="at-form" open><summary>' + esc(T('📐 Képletek és számok (egyetemi szint)')) + '</summary><ul>' +
        '<li>' + esc(T('Féktáv: d = v² / (2·g·a) = {v}² / (2 · 9,81 · {a}) = {d} m', { v: num(v, 2), a: num(m.aHot, 3), d: num(m.stopH, 1) })) + '</li>' +
        '<li>' + esc(T('Hőemelkedés fékezésenként: ΔT = E / (m·c) ≈ {dt} K, hűlés két fékezés közt: maradék {r}%', { dt: Math.round(m.fade.dT), r: Math.round(m.fade.r * 100) })) + '</li>' +
        '<li>' + esc(T('Fékerő-elosztás elöl: {b}% (ideális ~{i}% = tömegarány + h/L · a)', { b: Math.round(m.bias * 100), i: Math.round(m.ideal * 100) })) + '</li>' +
        '<li>' + esc(T('Oldalgyorsulás: a = μ · g · tényezők = {g} g; kanyarsebesség v = √(a·R)', { g: num(m.latG, 2) })) + '</li>' +
        '<li>' + esc(T('Légellenállás: F = ½·ρ·Cd·A·v², Cd = {cd}, Cd·A = {cda} m²', { cd: num(m.cd, 3), cda: num(m.cda, 3) })) + '</li>' +
        '<li>' + esc(T('Végsebesség: P·η = (½·ρ·Cd·A·v² + Crr·m·g)·v, P = {p} kW', { p: Math.round(m.kw) })) + '</li>' +
        '<li>' + esc(T('Tömegközéppont magassága: {h} mm, nyomtáv {t} m, h/nyomtáv = {x}', { h: Math.round(m.h), t: num(m.track, 2), x: num(m.h / 1000 / m.track, 3) })) + '</li>' +
        '<li>' + esc(T('Fordulókör: D = 2·(L / sin δ + nyomtáv/2) = {d} m', { d: num(m.turn, 1) })) + '</li>' + (part === 'aero' ? formAero(m) : part === 'motor' ? formMotor(c, m) : '') + '</ul></details>';
    }
    function formAero(m) {
      var q = 0.5 * RHO * sq(200 / 3.6);
      return '<li>' + esc(T('Leszorítóerő: F = cz·½·ρ·v²; 200 km/h-n ½·ρ·v² = {q} Pa, cz elöl {f} m², hátul {r} m² → {n} N', { q: Math.round(q), f: num(m.czfAt(55.6), 3), r: num(m.czrAt(55.6), 3), n: Math.round(m.df200) })) + '</li>' +
        '<li>' + esc(T('Kanyarsebesség leszorítással: v² = a₀·g·R / (1 − R·a₀·0,85·cz·ρ / (2m)); R = 150 m → {v} km/h', { v: Math.round(m.vcF) })) + '</li>' +
        '<li>' + esc(T('Fogyasztás állandó sebességnél: P = (½·ρ·Cd·A·v² + Crr·m·g)·v / η; 130 km/h-n a légellenállás {d} N', { d: Math.round(m.drag130) })) + '</li>' +
        '<li>' + esc(T('Egyensúly: Δ = F_elöl/(m·g·φ) − F_hátul/(m·g·(1−φ)) = {o} (pozitív: túlkormányzott)', { o: num(m.ost200, 3) })) + '</li>';
    }
    function formMotor(c, m) {
      var E = m.E;
      if (E.ev) return '<li>' + esc(T('Villanymotor: T = min(T_max, P/ω); P = {p} kW, T₀ = {t} Nm, alapfordulat ≈ {r}/min', { p: Math.round(E.kw), t: Math.round(E.nm0), r: Math.round(E.kw * 1000 / E.nm0 * 30 / Math.PI) })) + '</li>' +
        '<li>' + esc(T('Hatótáv = használható kapacitás / fogyasztás = {u} kWh / {f} kWh/100 km = {r} km', { u: num(E.usable, 1), f: num(m.fuel, 1), r: Math.round(m.rMix) })) + '</li>' +
        '<li>' + esc(T('Töltés 10 → 80%: t = 0,7·E / (0,68·P_csúcs) = {t} perc', { t: Math.round(E.chg) })) + '</li>';
      return '<li>' + esc(T('Nyomaték: T = BMEP·V / (4π) = {b} bar · {v} dm³ / (4π) = {t} Nm', { b: num(E.bmep, 1), v: num(E.disp, 1), t: Math.round(E.Tpk) })) + '</li>' +
        '<li>' + esc(T('Teljesítmény: P = T·ω = T·2π·n/60 → {p} kW @ {n}/min ({l} LE; 1 kW = 1,36 LE)', { p: Math.round(E.kw), n: E.pRpm, l: Math.round(E.kw * 1.36) })) + '</li>' +
        '<li>' + esc(T('Fogyasztás: P_üa = (P_fék + (FMEP + PMEP)·V·n/120) / η; η_ind = {e}%', { e: Math.round(E.eta * 100) })) + '</li>' +
        '<li>' + esc(T('CO₂: 1 l benzin ≈ 2,31 kg, 1 l gázolaj ≈ 2,64 kg → {c} g/km', { c: Math.round(m.co2) })) + '</li>';
    }
    function fitPanel(c, m) {
      return '<div class="card at-panel"><h3>' + esc(T('🎯 Mennyire illik a használathoz?')) + '</h3><div class="at-fit">' + USES.map(function (u) {
        var v = Math.round(m.fit[u.id]), on = u.id === c.use;
        return '<div class="at-fr' + (on ? ' on' : '') + '"><span>' + u.ico + ' ' + esc(u.n) + (on ? ' <small>' + esc(T('← a te profilod')) + '</small>' : '') + '</span><span class="at-fb"><i style="width:' + v + '%"></i></span><b>' + v + '</b></div>';
      }).join('') + '</div><small class="muted">' + esc(T('Becsült pontszám (0–100). Város: költség, ár, fordulókör, kényelem, hasmagasság. Autópálya: költség 130-nál, stabilitás, zaj, kényelem. Pálya: köridő, gyors kanyar, fékek, egyensúly, hűtés.')) + '</small></div>';
    }
    function aeroPanel(c, m, prev) {
      var rows = [50, 100, 130, 200, 250].map(function (vk) { var v = vk / 3.6, q = 0.5 * RHO * v * v; return '<tr><td>' + vk + ' km/h</td><td>' + Math.round(m.czfAt(v) * q) + '</td><td>' + Math.round(m.czrAt(v) * q) + '</td><td>' + Math.round(m.cdaAt(v) * q) + '</td></tr>'; }).join('');
      return '<div class="card at-panel"><h3>' + esc(T('📈 Leszorítóerő és légellenállás')) + '</h3>' + dfChart(m, prev) +
        '<p class="at-sub">' + esc(T('200 km/h-n: elöl {f} N, hátul {r} N – {b}. A leszorítóerő a sebesség négyzetével nő: 50 km/h-n a 200 km/h-s érték 1/16-a.', { f: Math.round(m.dff200), r: Math.round(m.dfr200), b: balTxt(m.ost200) })) + '</p>' +
        '<details class="at-data"><summary>' + esc(T('Táblázat')) + '</summary><table class="at-table"><thead><tr><th>' + esc(T('sebesség')) + '</th><th>' + esc(T('elöl (N)')) + '</th><th>' + esc(T('hátul (N)')) + '</th><th>' + esc(T('ellenállás (N)')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></details></div>';
    }
    function motorPanel(c, m, prev) {
      var E = m.E, pe = prev && prev.E, facts = [];
      var dr = { fwd: T('elsőkerék'), rwd: T('hátsókerék'), awd: T('összkerék') }[m.drive];
      if (E.ev) {
        facts.push(T('Akku: {k} kWh ({u} kWh használható), ~{m} kg – {c}', { k: c.bat, u: Math.round(E.usable), m: Math.round(E.packM), c: E.CE.n }));
        facts.push(T('Töltés: DC 10 → 80% ~{t} perc (csúcs ~{p} kW); AC {a} kW-tal 0 → 100% ~{h} óra', { t: Math.round(E.chg), p: Math.round(E.chgPeak), a: num(E.AC.kw, 1), h: num(E.acH, 1) }));
        facts.push(T('Télen (−5 °C) kb. {x}%-kal kisebb a hatótáv; hidegen a gyorstöltés is lassabb.', { x: Math.round((1 - m.rW / m.rMix) * 100) }));
        facts.push(T('Pályán egy töltéssel ~{n} kör; az akku ~{d}. körtől melegszik túl ({p}% teljesítmény az 5. körben).', { n: Math.round(m.evLaps), d: m.derateLap || '10+', p: Math.round(m.avail5) }));
      } else {
        facts.push(T('Fordulathatár {r}/min, alapjárat {i}/min; hengerenként {v} cm³', { r: E.redline, i: E.idle, v: Math.round(E.vcyl * 1000) }));
        facts.push(T('Középnyomás (BMEP) {b} bar', { b: num(E.bmep, 1) }) + (E.boost ? T(' · töltőnyomás {p} bar túlnyomás', { p: num(E.boost, 1) }) : ''));
        facts.push(T('Motor ~{m} kg, a teljes hajtásrendszer ~{s} kg (váltóval, kipufogóval, tankkal)', { m: Math.round(E.engM), s: Math.round(E.sys) }));
        facts.push(T('2000 m magasan: ~{x}% teljesítmény (ritkább levegő)', { x: Math.round(E.alt * 100) }));
      }
      facts.push(T('Hajtás: {d} (most automatikus – a 4. részben választható)', { d: dr }));
      facts.push(T('Hang: {s}', { s: E.snd }));
      var step = E.ev ? 2000 : 1000, rows = '';
      for (var r = E.ev ? 0 : 1000; r <= E.redline; r += step) rows += '<tr><td>' + r + '</td><td>' + Math.round(E.tq(r) + E.tqEM(r)) + '</td><td>' + Math.round(E.kwAt(r)) + '</td></tr>';
      return '<div class="card at-panel"><h3>' + esc(E.ev ? T('📈 A villanymotor nyomatéka és teljesítménye') : T('📈 Nyomaték- és teljesítménygörbe')) + '</h3>' + curveCharts(E, pe) +
        '<ul class="at-facts2">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<details class="at-data"><summary>' + esc(T('Táblázat')) + '</summary><table class="at-table"><thead><tr><th>1/min</th><th>Nm</th><th>kW</th></tr></thead><tbody>' + rows + '</tbody></table></details></div>';
    }
    function paintOut() {
      var c = car(), mode = st.act, m = model(c, mode), prev = last && last.car === mode ? last.before : null;
      var ts = m.ts;
      var eTxt = m.E.ev ? T('villany, {k} kWh', { k: c.bat }) : m.E.L.n + ' ' + S.fmtNum(c.disp, 1, 'fix') + ' l ' + byId(PTS, c.pt).n.toLowerCase();
      outEl.innerHTML = '<div class="card at-view"><div class="at-vh"><b>' + CARS[mode].ico + ' ' + esc(CARS[mode].n) + '</b><small>' + esc(byId(BODIES, c.body).n) + ' · ' + esc(ts.label) + ' · ' + esc(eTxt) + '</small></div>' + carSvg(c, m, { flow: part === 'aero' }) +
        '<div class="at-legend"><span><i class="at-lg disc"></i>' + esc(T('féktárcsa')) + '</span><span><i class="at-lg cal" style="background:' + (c.f.type === 'dob' ? '#6b7280' : c.f.mat !== 'vas' ? '#eab308' : c.f.pist >= 4 ? '#dc2626' : '#6b7280') + '"></i>' + esc(T('féknyereg')) + '</span><span><i class="at-lg rimc" style="background:' + byId(WHEELS, c.wheel).col + '"></i>' + esc(byId(WHEELS, c.wheel).n) + '</span>' +
          (part === 'aero' ? '<span><i class="at-lg fl"></i>' + esc(T('áramvonal')) + '</span><span><i class="at-lg dn"></i>' + esc(T('leszorítás 200 km/h-n')) + '</span><span><i class="at-lg up"></i>' + esc(T('felhajtóerő')) + '</span>' : (m.E.ev ? '<span><i class="at-lg bat"></i>' + esc(T('akkumulátor')) + '</span><span><i class="at-lg emot"></i>' + esc(T('villanymotor')) + '</span>' : '<span><i class="at-lg eng"></i>' + esc(T('motor')) + (m.E.hyb ? ' + ' + esc(T('akkumulátor')) : '') + '</span>')) + '</div></div>' +
        (part === 'aero' ? fitPanel(c, m) + aeroPanel(c, m, prev) : part === 'motor' ? fitPanel(c, m) + motorPanel(c, m, prev) : '') +
        changeText(m) +
        '<div class="card at-metrics">' + METRICS.filter(function (d) { return d[6].indexOf(TAG) >= 0 && has(d, m); }).map(function (d) {
          return '<div class="at-mt" data-m="' + d[0] + '"><span>' + esc(d[1]) + '</span><b>' + mval(d, m) + delta(d, prev, m) + '</b></div>';
        }).join('') +
        '<p class="at-sub muted">' + esc(mode === 'kozut' ? T('Fékpróba: 10 × 100→0 km/h, rövid szünetekkel. Szerviz: közúti használat.') : T('Fékpróba: 10 × 180→70 km/h (egy pályás kör fékezései). Szerviz: pályás használat, ≈ {p} / pályanap (~250 km).', { p: ft(m.perDay) })) + '</p>' +
        '<p class="at-sub muted">' + esc(T('Fékek kopása – elöl: betét ~{a} km, tárcsa ~{b} km; hátul: betét/pofa ~{c} km, tárcsa/dob ~{d} km.', { a: S.fmtNum(Math.round(m.wF.padLife / 500) * 500, 0), b: S.fmtNum(Math.round(m.wF.discLife / 500) * 500, 0), c: S.fmtNum(Math.round(m.wR.padLife / 500) * 500, 0), d: S.fmtNum(Math.round(m.wR.discLife / 500) * 500, 0) })) +
          ' ' + esc(m.limH === 'fek' ? T('A 10. fékezés után már a FÉK a szűk keresztmetszet (nem a gumi).') : T('A féktávot most a GUMI tapadása korlátozza – a fék bírja.')) + '</p>' +
        '</div>' + rulesHtml(m, mode) + formulas(c, m);
      /* csoport-szintű gyors visszajelzés */
      optsEl.querySelectorAll('[data-gd]').forEach(function (el) {
        if (!last || last.car !== mode || last.g !== el.dataset.gd) { el.innerHTML = ''; return; }
        var keyM = { alap: ['mass', 'unspr', 'stopH', 'latG', 'lap', 'price'], aero: ['df200', 'cda', 'fuel130', 'vcF', 'lap', 'score'], motor: ['kw', 'nm', 'mass', 'fuel', 'acc', 'price'] }[part];
        el.innerHTML = '<small>' + esc(T('Hatás:')) + '</small> ' + METRICS.filter(function (d) { return keyM.indexOf(d[0]) >= 0; }).map(function (d) { var x = delta(d, last.before, m); return x ? '<span class="at-gdi">' + esc(d[1]) + x + '</span>' : ''; }).join('');
      });
      main.querySelectorAll('[data-car]').forEach(function (b) { var on = b.dataset.car === mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      var u = outEl.querySelector('#at-undo');
      if (u) u.addEventListener('click', function () { st.cars[last.car] = last.snap; last = null; save(); paintOpts(); paintOut(); });
      paintCmp();
    }
    function paintCmp() {
      var a = model(st.cars.kozut, 'kozut'), b = model(st.cars.palya, 'palya');
      main.querySelector('#at-cmp').innerHTML = '<h2>' + esc(T('⚖️ A két autó egymás mellett')) + '</h2><div class="at-tw"><table class="at-table"><thead><tr><th></th><th>' + CARS.kozut.ico + ' ' + esc(CARS.kozut.sh) + '</th><th>' + CARS.palya.ico + ' ' + esc(CARS.palya.sh) + '</th></tr></thead><tbody>' +
        '<tr><td>' + esc(T('Karosszéria / alváz')) + '</td><td>' + esc(byId(BODIES, st.cars.kozut.body).n + ' · ' + byId(CHASSIS, st.cars.kozut.chassis).n) + '</td><td>' + esc(byId(BODIES, st.cars.palya.body).n + ' · ' + byId(CHASSIS, st.cars.palya.chassis).n) + '</td></tr>' +
        '<tr><td>' + esc(T('Kerék')) + '</td><td>' + esc(byId(WHEELS, st.cars.kozut.wheel).n + ', ' + a.ts.label + ', ' + byId(TIRES, st.cars.kozut.tire).n) + '</td><td>' + esc(byId(WHEELS, st.cars.palya.wheel).n + ', ' + b.ts.label + ', ' + byId(TIRES, st.cars.palya.tire).n) + '</td></tr>' +
        '<tr><td>' + esc(T('Fék elöl / hátul')) + '</td><td>' + esc(brakeTxt(st.cars.kozut)) + '</td><td>' + esc(brakeTxt(st.cars.palya)) + '</td></tr>' +
        '<tr><td>' + esc(T('Aerodinamika')) + '</td><td>' + esc(aeroTxt(st.cars.kozut)) + '</td><td>' + esc(aeroTxt(st.cars.palya)) + '</td></tr>' +
        '<tr><td>' + esc(T('Motor / hajtás')) + '</td><td>' + esc(engTxt(st.cars.kozut, a)) + '</td><td>' + esc(engTxt(st.cars.palya, b)) + '</td></tr>' +
        '<tr><td>' + esc(T('Használat')) + '</td><td>' + esc(byId(USES, st.cars.kozut.use).n) + '</td><td>' + esc(byId(USES, st.cars.palya.use).n) + '</td></tr>' +
        METRICS.filter(function (d) { return has(d, a) || has(d, b); }).map(function (d) {
          var x = a[d[0]], y = b[d[0]], wa = '', wb = '';
          if (d[4] && has(d, a) && has(d, b) && !(EKEYS[d[0]] && a.eu !== b.eu) && Math.abs(x - y) > 1e-9) { if ((x - y) * d[4] > 0) wa = ' class="win"'; else wb = ' class="win"'; }
          return '<tr><td>' + esc(d[1]) + '</td><td' + wa + '>' + mval(d, a) + '</td><td' + wb + '>' + mval(d, b) + '</td></tr>';
        }).join('') +
        '<tr><td>' + esc(T('Szabályok')) + '</td><td>' + ruleCount(a) + '</td><td>' + ruleCount(b) + '</td></tr>' +
        '</tbody></table></div><p class="muted">' + esc(T('Zölddel a jobb érték. Vigyázat: a két autó fékpróbája és szervizköltsége a saját használatára vonatkozik (közút, illetve pálya).')) + '</p>';
    }
    function ruleCount(m) { var f = m.rules.filter(function (r) { return r.lvl === 'fail'; }).length, w = m.rules.filter(function (r) { return r.lvl === 'warn'; }).length; return (f ? '⛔ ' + f + ' ' : '✅ ') + (w ? '⚠️ ' + w : ''); }
    function aeroTxt(c) {
      var p = [];
      if (c.wing !== 'nincs') p.push(byId(WINGS, c.wing).n + (c.wing === 'allithato' ? ' ' + c.wingAng + '°' : ''));
      if (c.front !== 'gyari') p.push(byId(FRONTS, c.front).n);
      if (c.diff !== 'nincs') p.push(byId(DIFFS, c.diff).n);
      if (c.cool !== 'normal') p.push(byId(COOLS, c.cool).n);
      if (c.mirror !== 'normal') p.push(byId(MIRRORS, c.mirror).n);
      return p.length ? p.join(', ') : T('gyári (nincs külön elem)');
    }
    function engTxt(c, m) {
      if (c.pt === 'ev') return T('elektromos, {k} kWh {c}, {m}, {p} kW', { k: c.bat, c: byId(CELLS, c.cell).n.split(' ')[0], m: byId(MOTS, c.mot).n.toLowerCase(), p: Math.round(m.kw) });
      return byId(PTS, c.pt).n + ', ' + byId(LAYOUTS, c.lay).n + ' ' + S.fmtNum(c.disp, 1, 'fix') + ' l, ' + Math.round(m.kw) + ' kW' + (c.exh !== 'gyari' ? ', ' + byId(EXHS, c.exh).n.toLowerCase() : '');
    }
    function brakeTxt(c) {
      function one(b) { return b.type === 'dob' ? T('dob {d} mm', { d: b.d }) : byId(BTYPES, b.type).n.toLowerCase() + ' ' + b.d + ' mm, ' + byId(BMATS, b.mat).n.toLowerCase() + ', ' + b.pist + T(' dug.'); }
      return one(c.f) + ' / ' + one(c.r) + ' · ' + byId(PADS, c.pad).n.toLowerCase();
    }

    /* ---------- Teszteld magad ---------- */
    var QUIZ_ALL = { alap: [
      { q: T('Melyik tárcsaanyag fog a leggyengébben hidegen (pl. reggel, az első fékezésnél)?'), o: [T('Öntöttvas'), T('Szén-szén (karbon)'), T('Karbon-kerámia'), T('Mindegyik egyformán')], a: 1, e: T('A szén-szén fék kb. 400 °C fölött működik jól – hidegen alig fog, ezért közútra nem való.') },
      { q: T('Mit csökkent leginkább a könnyebb (kovácsolt vagy magnézium) felni?'), o: [T('A rugózatlan tömeget'), T('A légellenállási tényezőt'), T('Az autó fordulókörét'), T('A gumi beszerzési árát')], a: 0, e: T('A felni a rugó alatt van: könnyebb felnivel a kerék jobban követi az utat, és a forgó tömeg is kisebb.') },
      { q: T('Mi történik, ha hosszabb a tengelytáv?'), o: [T('Kisebb fordulókör, idegesebb egyenes'), T('Nagyobb fordulókör, stabilabb egyenes'), T('Csak a belső tér nő, semmi más nem változik'), T('Minden sebességnél rövidebb lesz a féktáv')], a: 1, e: T('D ≈ 2·L / sin δ: a tengelytávval nő a fordulókör, cserébe nyugodtabb az egyenesfutás.') },
      { q: T('Miért nem lehet slick gumival közúton járni?'), o: [T('Mert a slick gumi mindig nehezebb a nyárinál'), T('Mert nincs rajta mintázat, vízen felúszik'), T('Mert csak 14 colos felnire gyártják'), T('Mert közúton gyorsabban melegszik a kelleténél')], a: 1, e: T('A mintázat (barázdák) vezeti el a vizet; sima gumi vizes úton felúszik (aquaplaning), és közúti jóváhagyása sincs.') },
      { q: T('Hol van tipikusan dobfék egy mai kisautón?'), o: [T('Elöl, mert ott nagyobb a fékerő-igény'), T('Hátul, mert ott kisebb a fékerő-igény'), T('Mindkét tengelyen, a jobb hűtés miatt'), T('Sehol, dobféket ma már egyáltalán nem gyártanak')], a: 1, e: T('Fékezéskor a súly előre kerül, ezért elöl kell az erősebb, jobban hűlő tárcsafék; hátra az olcsó dobfék is elég.') }
    ], aero: [
      { q: T('Hányszorosára nő a leszorítóerő, ha a sebesség a kétszeresére nő?'), o: [T('A kétszeresére'), T('A négyszeresére'), T('Ugyanannyi marad'), T('A nyolcszorosára')], a: 1, e: T('F = cz · ½ρv²: a sebesség négyzetével nő, tehát kétszer akkora sebességnél négyszer akkora.') },
      { q: T('Mit okoz egy nagy hátsó szárny autópályán, 130 km/h-val?'), o: [T('Kisebb fogyasztást, mert simábban áramlik a levegő'), T('Nagyobb fogyasztást a több légellenállás miatt'), T('Semmit, a szárny csak 200 km/h fölött hat'), T('Kisebb gördülési ellenállást')], a: 1, e: T('A leszorítóerő ára a légellenállás: autópályán a szárny többletfogyasztás, a stabilitáson kívül kevés haszonnal.') },
      { q: T('Miért kell egy nagy hátsó szárny mellé első splitter is?'), o: [T('Mert a szárny egyedül nem rögzíthető'), T('Hogy kisebb legyen a légellenállás'), T('Az elöl-hátul egyensúly miatt'), T('Mert a vizsgán mindkettő kötelező')], a: 2, e: T('Ha csak hátul van leszorítás, gyors kanyarban az autó alulkormányzott („tolja az orrát”); ha csak elöl, a far kicsúszik. Mindkét tengelyre kell.') },
      { q: T('Mitől működik igazán a diffúzor?'), o: [T('Magas hasmagasságtól, nyitott alváztól'), T('A nagy hűtőnyílástól'), T('A széles gumiktól'), T('Sima hastól, alacsony hasmagasságtól')], a: 3, e: T('Az autó alatt felgyorsuló levegő ad leszorítást (talajhatás) – sima has és alacsony hasmagasság mellett a legerősebb.') },
      { q: T('Városban, 40 km/h-val mennyi leszorítóerőt ad egy pályás szárny?'), o: [T('Szinte semennyit'), T('Annyit, mint pályán 200 km/h-val'), T('A 200 km/h-s érték felét'), T('Pont az autó súlyával egyenlőt')], a: 0, e: T('(40/200)² = 1/25: a 200 km/h-s érték 4%-a – városban a szárny csak tömeg és ár.') }
    ], motor: [
      { q: T('Melyik motor tökéletesen kiegyensúlyozott (szinte rezgésmentes)?'), o: [T('Soros 4'), T('Soros 3'), T('Soros 6'), T('V6 (90°-os hengerszöggel)')], a: 2, e: T('A soros 6-osban az első- és másodrendű erők és nyomatékok kioltják egymást (ahogy a V12-ben és a boxer 6-osban is).') },
      { q: T('Miért nagy a dízel nyomatéka már alacsony fordulaton?'), o: [T('Mert a gázolaj gyorsabban párolog a benzinnél'), T('Turbó és nagy sűrítés miatt'), T('Mert magasabb a fordulathatára'), T('Mert erősebb szikra gyújtja')], a: 1, e: T('A mai dízel mindig turbós, nagy sűrítéssel, öngyulladással működik: nagy középnyomás már 1500–2000/min-nél. A fordulathatára viszont alacsony.') },
      { q: T('Mi a turbólyuk?'), o: [T('A turbóház repedése miatti szivárgás'), T('Egy nyílás a kipufogócsőben a jobb hang miatt'), T('A töltőlevegő-hűtő másik neve'), T('Késleltetett nyomaték alacsony fordulaton')], a: 3, e: T('A turbinának idő kell, míg a kipufogógáz felpörgeti: addig a motor kevesebb levegőt kap, a nyomaték késve „jön”.') },
      { q: T('Miért kisebb télen a villanyautó hatótávja?'), o: [T('Fűtés kell, és a hideg akku kevesebbet ad le'), T('Mert hidegben összehúzódnak a kerekek, kisebb az átmérő'), T('Mert télen tilos 80%-nál jobban tölteni'), T('Mert a villanymotor hidegen lassabban forog')], a: 0, e: T('A fűtés sok áramot visz (a hőszivattyú kevesebbet), a hideg cellákból kevesebb energia vehető ki, és a gördülési ellenállás is nagyobb.') },
      { q: T('Mi az LFP akkucella előnye az NMC-hez képest?'), o: [T('Kisebb tömeg ugyanannyi kWh-hoz'), T('Több töltési ciklus, olcsóbb'), T('Jobb hidegtűrés'), T('Gyorsabb gyorstöltés')], a: 1, e: T('Az LFP olcsóbb és sokkal több ciklust bír, cserébe nehezebb, és hidegben jobban veszít, mint az NMC.') }
    ] };
    var QUIZ = QUIZ_ALL[part];
    function paintQuiz() {
      var ans = {};
      var el = main.querySelector('#at-quiz');
      el.innerHTML = '<h2>' + esc(T('🧠 Teszteld magad')) + '</h2>' + QUIZ.map(function (x, i) {
        return '<div class="at-q" data-q="' + i + '"><p><b>' + (i + 1) + '. ' + esc(x.q) + '</b></p><div class="at-qo">' + x.o.map(function (o, j) { return '<button type="button" class="btn" data-qa="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="at-qe" hidden></p></div>';
      }).join('') + '<p class="at-qs muted" id="at-qs"></p>';
      el.querySelectorAll('[data-qa]').forEach(function (b) {
        b.addEventListener('click', function () {
          var box = b.closest('.at-q'), i = +box.dataset.q, j = +b.dataset.qa, x = QUIZ[i];
          if (ans[i] != null) return;
          ans[i] = j === x.a;
          box.querySelectorAll('[data-qa]').forEach(function (bb) { var k = +bb.dataset.qa; bb.disabled = true; if (k === x.a) bb.classList.add('ok'); else if (k === j) bb.classList.add('no'); });
          var e = box.querySelector('.at-qe'); e.hidden = false; e.textContent = (ans[i] ? '✓ ' : '✗ ') + x.e;
          var n = Object.keys(ans).length, ok = Object.keys(ans).filter(function (k) { return ans[k]; }).length;
          el.querySelector('#at-qs').textContent = T('Eredmény: {a} / {b}', { a: ok, b: n }) + (n === QUIZ.length ? ' – ' + (ok === n ? T('hibátlan, igazi autótervező vagy!') : T('nézd meg a „Mi ez?” magyarázatokat, és próbáld újra!')) : '');
        });
      });
    }

    /* ---------- Tervlap ---------- */
    function printSheet() {
      var w = window.open('', '_blank'); if (!w) return;
      function sheet(k) {
        var c = st.cars[k], m = model(c, k);
        var rows = [[T('Karosszéria'), byId(BODIES, c.body).n], [T('Alváz'), byId(CHASSIS, c.chassis).n], [T('Elemek'), byId(PANELS, c.panels).n], [T('Has'), byId(UNDER, c.under).n], [T('Ketrec'), byId(CAGES, c.cage).n],
          [T('Tengelytáv'), c.wb + ' cm'], [T('Hasmagasság'), c.ride + ' mm'], [T('Nyomtávszélesítés'), c.spacer + ' mm'], [T('Felni'), byId(WHEELS, c.wheel).n + ', ' + c.rim + '"'], [T('Gumi'), byId(TIRES, c.tire).n + ' ' + m.ts.label],
          [T('Fék elöl / hátul'), brakeTxt(c)], [T('Rögzítőfék'), byId(HBS, c.hb).n], [T('Aerodinamika'), aeroTxt(c)], [T('Motor / hajtás'), engTxt(c, m)], [T('Használat'), byId(USES, c.use).n]];
        return '<h2>' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</h2><table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Mutatók')) + '</h3><table>' + METRICS.filter(function (d) { return has(d, m); }).map(function (d) { return '<tr><td>' + esc(d[1]) + '</td><td>' + mval(d, m) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Szabályellenőrzés')) + '</h3><ul>' + (m.rules.length ? m.rules.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') : '<li>✅</li>') + '</ul>';
      }
      w.document.write('<!doctype html><html lang="' + (S.lang || 'hu') + '"><head><meta charset="utf-8"><title>' + esc(T('Tervlap')) + '</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#111}table{width:100%;border-collapse:collapse;margin-bottom:8px}td{border-bottom:1px solid #ccc;padding:4px 6px}td:last-child{text-align:right}h1{margin:0}h2{margin-top:28px;border-bottom:2px solid #111}@media print{button{display:none}h2{break-before:auto}}</style></head><body>' +
        '<h1>' + esc(T('📄 Tervlap – Autótervező műhely')) + '</h1><p>' + esc(T('MiTudi Autótervező műhely, 1–3. rész (oktatási modell). Dátum:')) + ' ' + esc(S.fmtDate ? S.fmtDate(new Date()) : new Date().toLocaleDateString()) + '</p>' +
        sheet('kozut') + sheet('palya') + '<h3>' + esc(T('Megjegyzések')) + '</h3><div style="height:110px;border:1px solid #ccc"></div><p><button data-print="1">' + esc(T('🖨 Nyomtatás')) + '</button></p></body></html>');
      w.document.close(); if (S.printBind) S.printBind(w);
    }

    /* ---------- események ---------- */
    optsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.k) { var v = b.dataset.v; if (b.dataset.k.slice(-4) === 'pist') v = +v; change(b.dataset.k, v, true); var nb = optsEl.querySelector('[data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]'); if (nb) nb.focus(); return; }
      var k = b.dataset.inc || b.dataset.dec;
      if (k) { var fi = findItem(k), r = rangeFor(car(), fi.it), cur = getK(car(), k); change(k, clamp(cur + (b.dataset.inc ? 1 : -1) * fi.it.step, r.min, r.max), false); }
    });
    optsEl.addEventListener('input', function (e) { var r = e.target; if (r.dataset && r.dataset.rk) change(r.dataset.rk, +r.value, false); });
    optsEl.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('at-group')) open[d.dataset.g] = d.open; }, true);
    main.querySelectorAll('[data-car]').forEach(function (b) { b.addEventListener('click', function () { st.act = b.dataset.car; save(); paintOpts(); paintOut(); }); });
    main.querySelector('#at-reset').addEventListener('click', function () { var snap = clone(car()), before = model(car(), st.act); st.cars[st.act] = clone(DEFAULTS[st.act]); last = { car: st.act, k: 'body', g: 'kaszni', it: GROUPS[0].items[0], from: snap.body, to: st.cars[st.act].body, before: before, snap: snap }; save(); paintOpts(); paintOut(); });
    var b2 = main.querySelector('#at-copy');
    b2.addEventListener('click', function () {
      var other = st.act === 'kozut' ? 'palya' : 'kozut';
      if (!window.confirm(T('Felülírod a(z) „{x}” autót ennek a beállításaival?', { x: CARS[other].n }))) return;
      st.cars[other] = clone(car()); save(); paintCmp(); b2.textContent = T('✓ Átmásolva'); setTimeout(function () { b2.textContent = T('⇄ Másold a másik autóba'); }, 1800);
    });
    main.querySelector('#at-print').addEventListener('click', printSheet);
    paintOpts(); paintOut(); paintQuiz();
    return true;
  }

  function soonPage(main, p) {
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/autotervezo">Autótervező műhely</a><span>›</span><span>') + esc(p.n) + '</span></nav>' +
      '<h1>' + p.ico + ' ' + esc(p.n) + '</h1><p class="lead">' + esc(p.s) + '</p><div class="note"><b class="t">' + esc(T('🛠 Hamarosan')) + '</b><p>' + esc(T('Ez a rész még készül. Addig tervezd meg a karosszériát, az alvázat, a kerekeket és a fékeket az 1. részben!')) + '</p></div>' +
      partsStrip(p.id) + '<p><a class="btn primary" href="#/autotervezo">' + esc(T('← Vissza az 1. részhez')) + '</a></p>';
    return true;
  }

  S.addRoute('autotervezo', {
    title: T('Autótervező műhely'), nav: 'sport',
    page: function (main, rest) {
      var id = rest && rest[0];
      if (!id || id === 'alap') return page(main, 'alap');
      if (PART_GROUPS[id]) return page(main, id);
      var p = PARTS.filter(function (x) { return x.id === id; })[0];
      if (!p) return false;
      return p.page ? p.page(main) : soonPage(main, p);
    }
  });
  /* keresőhöz (js/app.js: S.searchPages) */
  (S.searchPages = S.searchPages || []).push({ icon: '🚗', title: T('Autótervező műhely'), sub: T('Karosszéria, alváz, felni, gumi, fék – közúti és pályás autó tervezése'), href: '#/autotervezo',
    tags: 'autotervezo autó tervezés karosszéria alváz felni gumi fék féktárcsa dobfék karbon kerámia magnézium tengelytáv slick' });
  /* tesztekhez és a későbbi részekhez */
  (S.searchPages = S.searchPages || []).push({ icon: '🌬️', title: T('Autótervező: aerodinamika'), sub: T('Szárny, splitter, diffúzor: leszorítóerő, légellenállás, fogyasztás'), href: '#/autotervezo/aero',
    tags: 'autotervezo aerodinamika szárny spoiler splitter diffúzor leszorítóerő légellenállás cd fogyasztás' });
  (S.searchPages = S.searchPages || []).push({ icon: '🔥', title: T('Autótervező: motor és villanyhajtás'), sub: T('Soros, V, W, boxer; szívó, turbó, dízel, hibrid, elektromos – nyomatékgörbe, hatótáv'), href: '#/autotervezo/motor',
    tags: 'autotervezo motor hengerelrendezés soros v6 v8 v12 w12 boxer turbó szívó dízel hibrid elektromos villanyautó akkumulátor lfp nmc hatótáv nyomaték' });
  /* tesztekhez és a későbbi (4–5.) részekhez: a motor-modell (engine → tq(rpm), kwAt, redline, boost, ecu), a menetellenállás és az aerodinamika */
  S.autoterv = { model: model, engine: engine, cruiseRpm: cruiseRpm, iceFuelKw: iceFuelKw, aeroOf: aeroOf, DEFAULTS: DEFAULTS, PARTS: PARTS, BODIES: BODIES, WHEELS: WHEELS, TIRES: TIRES, BMATS: BMATS, PADS: PADS,
    LAYOUTS: LAYOUTS, PTS: PTS, CELLS: CELLS, fixUp: fixUp, clone: clone };
})();
