/* MiTudi – 🚗 Autótervező műhely (oktatási, egyszerűsített modell).
 * Önálló oldal: #/autotervezo  (1. rész: karosszéria, alváz, tengelytáv, kerék, gumi, fék)
 * Két külön autó, külön állapottal: „🛣 Közúti (forgalomba helyezhető)” és „🏁 Csak pályára”.
 * Minden választásnál: mi a különbség, előny / hátrány (szerelés, teljesítmény, kopás, ár), és az autó mutatói
 * azonnal frissülnek (előtte/utána nyíllal). A motor egyelőre rögzített „alapmotor” (110 kW, elsőkerék-hajtás):
 * a 3. részben jön a valódi motorválasztás. Bővítés: a PARTS tömbben a következő részek „hamarosan” állapotban várnak.
 * A számok kitalált, átlagos autókra vonatkozó, REÁLIS TARTOMÁNYÚ becslések: az irányok és arányok a valóságot
 * követik, a pontos értékek típusonként eltérnek. Valós márka- és típusnevek szándékosan nincsenek. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function T(x, v) { return S.t(x, v); }
  var G = 9.81, RHO = 1.2; /* m/s², levegősűrűség kg/m³ */
  var ENGINE_KW = 110, DRIVER = 75; /* alapmotor: 110 kW (~150 LE), elsőkerék-hajtás; vezető 75 kg */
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

  /* A további részek: ide kerülnek, ha elkészülnek (ready: true, és egy page függvény) */
  var PARTS = [
    { id: 'alap', no: 1, ico: '🧱', n: T('Karosszéria, alváz, kerék és fék'), s: T('Forma, szerkezet, tengelytáv, felni, gumi, fékrendszer'), ready: true },
    { id: 'aero', no: 2, ico: '🌬️', n: T('Aerodinamika'), s: T('Szárny, diffúzor, leszorítóerő vs. légellenállás, fogyasztás – városra és pályára'), ready: false },
    { id: 'motor', no: 3, ico: '🔥', n: T('Motor és elektromos hajtás'), s: T('Soros, V, W, boxer; szívó, turbó, dízel; hengerűrtartalom; elektromos motor és akkumulátor'), ready: false },
    { id: 'hajtas', no: 4, ico: '⚙️', n: T('Hajtáslánc és váltó'), s: T('4–5–6 fokozat, rövid és hosszú áttétel, hajtott tengely, differenciálmű'), ready: false },
    { id: 'program', no: 5, ico: '💻', n: T('Motorprogramozás'), s: T('Gyújtás, befecskendezés, töltőnyomás, határok – hogyan „programozzák” a motort'), ready: false }
  ];

  var DEFAULTS = {
    kozut: { body: 'ferde', chassis: 'acel', panels: 'acel', under: 'reszben', cage: 'nincs', wb: 255, ride: 140, spacer: 0, wheel: 'ontott', rim: 16, tire: 'nyari',
      f: { type: 'hutott', mat: 'vas', d: 280, pist: 1 }, r: { type: 'dob', mat: 'vas', d: 228, pist: 1 }, pad: 'felfem', hb: 'integr' },
    palya: { body: 'kupe', chassis: 'nsza', panels: 'alu', under: 'teljes', cage: 'kered', wb: 262, ride: 100, spacer: 10, wheel: 'kovacs', rim: 18, tire: 'felslick',
      f: { type: 'perf', mat: 'vas', d: 330, pist: 4 }, r: { type: 'hutott', mat: 'vas', d: 280, pist: 1 }, pad: 'verseny', hb: 'integr' }
  };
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
    m.cd = B.cd + U.dcd + 0.0002 * (c.ride - B.ride) + 0.0003 * c.spacer + (c.panels === 'komp' ? 0 : 0);
    m.cda = m.cd * B.A;
    m.crr = TI.crr * (1 + 0.01 * (c.rim - 16));
    /* --- végsebesség: P·η = (½ρ·CdA·v² + Crr·m·g)·v → felezéses keresés --- */
    var P = ENGINE_KW * 1000 * 0.9, lo = 10, hi = 120;
    for (var k = 0; k < 40; k++) { var v = (lo + hi) / 2; if ((0.5 * RHO * m.cda * v * v + m.crr * mTot * G) * v > P) hi = v; else lo = v; }
    m.vmax = lo * 3.6;
    /* forgó tömeg (kerék + gumi + tárcsa) a gyorsításnál „látszólagos tömegként” hat: m_eff = m + Σ 0,6·m_forgó */
    var rot = 2 * (wheelM + tireM + discMass(c.f).total) + 2 * (wheelM + tireM + discMass(c.r).total);
    m.meff = mTot * 1.04 + 0.6 * rot;
    var drive = mTot * G * (m.wf - 0.06) * muLong;                             /* elsőkerék-hajtás: gyorsításkor a súly hátrább kerül */
    var Pa = ENGINE_KW * 1000 * 0.75; /* gyorsításkor az átlagos leadott teljesítmény a fordulatszám-tartományban kb. 75% */
    function accel(v) {
      var F = Math.min(Pa / Math.max(v, 3), drive) - 0.5 * RHO * m.cda * v * v - m.crr * mTot * G;
      return F / m.meff;
    }
    /* 0→100: lépésenként (dt = 0,02 s) + 2 váltás × 0,5 s */
    var t = 0, vv = 0;
    while (vv < v100 && t < 60) { vv += accel(vv) * 0.02; t += 0.02; }
    m.acc = t + 1.0;
    /* --- mintapálya (≈2,5 km): sebességprofil 2 m-es lépésekkel; kanyarban v = √(g·μ·R), előre-gyorsítás, hátra-fékezés --- */
    var decel = hot.a * G;
    var ds = 2, lim = [];
    TRACK.forEach(function (sg) { var n = Math.round(sg[1] / ds); for (var i = 0; i < n; i++) lim.push(sg[0] === 'S' ? 1e9 : Math.sqrt(m.latG * G * sg[2])); });
    var N = lim.length, vel = new Array(N);
    vel[0] = lim[N - 1] > 1e8 ? 20 : lim[N - 1];
    for (var i = 0; i < N - 1; i++) vel[i + 1] = Math.min(lim[i + 1], Math.sqrt(Math.max(0, vel[i] * vel[i] + 2 * accel(vel[i]) * ds)), lo);
    for (i = N - 2; i >= 0; i--) { var vb = Math.sqrt(vel[i + 1] * vel[i + 1] + 2 * (decel + 0.5 * RHO * m.cda * vel[i + 1] * vel[i + 1] / mTot) * ds); if (vb < vel[i]) vel[i] = vb; }
    var lap = 0; for (i = 0; i < N - 1; i++) lap += 2 * ds / (vel[i] + vel[i + 1]);
    m.lap = lap;
    /* --- fogyasztás (alapmotor, vegyes használat, becslés): l/100 km = 1,2 + 0,0019·m + 2,4·CdA + 100·Crr --- */
    m.fuel = 1.2 + 0.0019 * mTot + 2.4 * m.cda + 100 * m.crr;
    /* --- fordulókör: D = 2·(L / sin δ + nyomtáv/2); a nagy felni / széles gumi / távtartó kisebb kormányszöget enged --- */
    var dl = 37 - 0.8 * Math.max(0, c.rim - 16) - 0.05 * c.spacer;
    m.turn = 2 * (L / Math.sin(dl * Math.PI / 180) + m.track / 2);
    /* --- kényelem (0–10) és zaj (dB, 100 km/h, utastér) --- */
    var cf = B.cf + 0.025 * (ts.sw - 95) - 0.08 * Math.max(0, m.unspr - 42) - (TI.id === 'felslick' ? 1 : TI.id === 'slick' ? 1.5 : 0) -
      (c.chassis === 'cso' ? 2 : c.chassis === 'szen' ? 0.5 : 0) - (c.cage === 'ketrec' ? 1 : c.cage === 'kered' ? 0.3 : 0) - Math.max(0, (B.ride - c.ride) / 30) - (PD.id === 'verseny' ? 0.3 : 0);
    m.comfort = clamp(cf, 0, 10);
    m.noise = 67 + TI.nz + 0.2 * (c.rim - 16) + (c.under === 'nyitott' ? 1 : c.under === 'teljes' ? -0.5 : 0) + (c.chassis === 'cso' ? 5 : c.chassis === 'szen' ? 2 : c.chassis === 'alu' ? 0.5 : 0) +
      (c.panels === 'komp' ? 1 : 0) + (c.cage === 'ketrec' ? 1 : 0) + (B.id === 'roadster' ? 3 : 0) + (B.id === 'suv' ? 0.5 : 0);
    /* --- kopás és szerviz (Ft / 10 000 km): alkatrész + munkadíj, osztva az élettartammal --- */
    var trk = mode === 'palya';
    function tirePrice() { return TI.p17 * (1 + 0.13 * (c.rim - 17)); }
    var tLife = trk ? TI.life[1] : (TI.life[0] || 2000);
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
      var life = PD.life * (rear ? 1.7 : 1) * (pc.pa / 55) * (trk ? (b.mat === 'vas' ? PD.tf : b.mat === 'cc' ? 0.2 : 0.5) : 1);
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
    m.service = wear.tire + m.wF.cost + m.wR.cost + misc;
    m.serviceTire = wear.tire;
    m.perDay = m.service / 10000 * 250;                                         /* pályanap ≈ 250 km */
    /* --- összár --- */
    function brakePrice(b) {
      if (b.type === 'dob') return 2 * 26000 * sq(b.d / 228) + 2 * 25000;
      var discP = b.mat === 'vas' ? 32000 * (b.type === 'tomor' ? 0.7 : b.type === 'perf' ? 1.7 : 1) * sq(b.d / 280) : (b.mat === 'cc' ? 1800000 : 3500000) * sq(b.d / 350);
      return discP + 2 * PISTONS[b.pist].p + (b.mat === 'vas' ? PD.p : 200000);
    }
    m.price = B.price + CH.price + PN.price + U.price + CG.price + 30000 * (c.wb - B.wb) +
      4 * W.p17 * (1 + 0.12 * (c.rim - 17)) + 4 * tirePrice() + brakePrice(c.f) + brakePrice(c.r) + (c.hb === 'kulon' ? HB.price : 0) + (c.spacer ? 60000 : 0);
    m.fix = CH.fix * (c.panels === 'alu' ? 1.3 : c.panels === 'komp' ? 0.85 : 1);
    m.ts = ts;
    m.maxF = maxBrake(c, c.f); m.maxR = maxBrake(c, c.r);
    m.hbOk = c.hb === 'kulon' || (c.hb === 'integr' && (c.r.type === 'dob' || c.r.pist <= 2));
    m.rules = rules(c, mode, m);
    return m;
  }
  /* mintapálya: [S = egyenes, hossz m] vagy [C = kanyar, ívhossz m, sugár m] */
  var TRACK = [['S', 450], ['C', 78, 25], ['S', 220], ['C', 90, 60], ['S', 160], ['C', 150, 120], ['S', 300], ['C', 70, 35], ['S', 120], ['C', 80, 45], ['S', 200], ['C', 160, 200], ['S', 250], ['C', 60, 30]];
  var REF = { cap: 1, mass: 1300 };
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
    return R;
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
    return '<svg class="at-car' + (opt.thumb ? ' thumb' : '') + '" viewBox="0 ' + (opt.thumb ? 10 : 0) + ' ' + Wd + ' ' + (opt.thumb ? 180 : 210) + '" role="img" aria-label="' + esc(T('Az autó oldalnézetből: {b}, {r}" felni', { b: B.n, r: c.rim })) + '">' +
      '<line x1="0" y1="' + G0 + '" x2="' + Wd + '" y2="' + G0 + '" class="at-ground"/>' + body + wheel(xF, c.f, 'f') + wheel(xR, c.r, 'r') + dim + '</svg>';
  }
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
  }
  function disabledWhy(c, k, o) {
    if ((k === 'f.mat' || k === 'r.mat') && o.id !== 'vas') {
      var b = c[k.charAt(0)];
      if (b.type === 'dob') return T('dobfék csak öntöttvas');
      if (b.type === 'tomor') return T('tömör tárcsa csak öntöttvas');
    }
    if (k === 'pad' && c.f.mat !== 'vas' && c.r.mat !== 'vas') return T('karbon tárcsához saját betét jár');
    return '';
  }
  function rangeFor(c, it) {
    if (it.k === 'r.d' && c.r.type === 'dob') return { min: 180, max: 260 };
    if (it.k === 'r.d') return { min: 230, max: 380 };
    return { min: it.min, max: it.max };
  }
  function fmtVal(it, v) {
    if (it.k === 'f.d' || it.k === 'r.d') return v + ' mm <small>(' + S.fmtNum(v / 10, 1, 'fix') + ' cm)</small>';
    if (it.k === 'rim') return v + '"';
    return v + ' ' + it.unit;
  }

  /* ======================================================================
   * Mutatók
   * ====================================================================== */
  /* [kulcs, név, egység, tizedes, jobb irány: −1 kisebb jobb, +1 nagyobb jobb, 0 semleges, formázó] */
  var METRICS = [
    ['mass', T('Tömeg (menetkész)'), 'kg', 0, -1],
    ['wf', T('Tömegeloszlás elöl / hátul'), '%', 0, 0, function (m) { var f = Math.round(m.wf * 100); return f + ' / ' + (100 - f); }],
    ['unspr', T('Rugózatlan tömeg kerekenként'), 'kg', 1, -1],
    ['stopC', T('Féktáv 100→0 hidegen'), 'm', 1, -1],
    ['stopH', T('Féktáv 10 kemény fékezés után'), 'm', 1, -1],
    ['tpeak', T('Első tárcsa hője a 10. fékezés végén'), '°C', 0, -1],
    ['latG', T('Max. oldalgyorsulás'), 'g', 2, 1],
    ['lap', T('Köridő a mintapályán'), '', 1, -1, function (m) { return lapStr(m.lap); }],
    ['acc', T('0→100 km/h (alapmotor)'), 's', 1, -1],
    ['vmax', T('Végsebesség (alapmotor)'), 'km/h', 0, 1],
    ['fuel', T('Fogyasztás (alapmotor, becslés)'), 'l/100 km', 1, -1],
    ['turn', T('Fordulókör'), 'm', 1, -1],
    ['comfort', T('Kényelem'), '/10', 1, 1],
    ['noise', T('Belső zaj 100 km/h-nál'), 'dB', 0, -1],
    ['stiff', T('Csavarómerevség'), 'kNm/°', 0, 1],
    ['crash', T('Ütközésvédelem'), '', 0, 1, function (m) { return '★★★★★'.slice(0, Math.round(m.crash)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(m.crash)); }],
    ['service', T('Kopás + szerviz / 10 000 km'), 'Ft', -1, -1, function (m) { return ft(m.service); }],
    ['price', T('Összár'), 'Ft', -1, -1, function (m) { return ft(m.price); }]
  ];
  function mval(def, m) { return def[5] ? def[5](m) : num(m[def[0]], def[3]) + (def[2] ? ' ' + def[2] : ''); }
  function delta(def, a, b) {
    if (!a) return '';
    var d = b[def[0]] - a[def[0]], eps = def[3] < 0 ? Math.max(500, Math.abs(a[def[0]]) * 0.002) : Math.pow(10, -def[3]) / 2;
    if (def[0] === 'lap') eps = 0.05;
    if (def[0] === 'wf') { d = Math.round(b.wf * 100) - Math.round(a.wf * 100); eps = 0.5; }
    if (Math.abs(d) < eps) return '';
    var good = def[4] === 0 ? null : (d * def[4] > 0);
    var txt = def[0] === 'service' || def[0] === 'price' ? ft(Math.abs(d)) : def[0] === 'wf' ? Math.abs(d) + '%' : num(Math.abs(d), def[0] === 'lap' ? 1 : Math.max(0, def[3])) + (def[0] === 'lap' ? ' s' : def[2] && def[2].charAt(0) !== '/' ? ' ' + def[2] : '');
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
      ['f', 'r'].forEach(function (ax) { Object.keys(d[ax]).forEach(function (x) { if (c[ax][x] == null) c[ax][x] = d[ax][x]; }); });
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

  function page(main) {
    var st = load(), last = null, open = { kaszni: true }, uni = S.level === 'egyetem';
    function car() { return st.cars[st.act]; }
    function save() { S.store.set(KEY, st); }
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/sport">Sport</a><span>›</span><span>Autótervező műhely</span></nav>') +
      '<section class="learn-hero at-hero"><h1>' + esc(T('🚗 Autótervező műhely')) + '</h1><p class="lead">' + esc(T('Tervezz meg két autót: egy közúti, forgalomba helyezhetőt és egy csak pályára valót. Minden választásnál megmutatjuk, mi a különbség, mi az előnye és a hátránya – szerelésben, teljesítményben, kopásban és árban –, és azonnal látod, mi változik az autón.')) + '</p></section>' +
      partsStrip('alap') +
      '<div class="at-top"><div class="seg at-carsel" role="tablist" aria-label="' + esc(T('Melyik autót tervezed?')) + '">' + Object.keys(CARS).map(function (k) {
        return '<button type="button" role="tab" data-car="' + k + '">' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</button>';
      }).join('') + '</div><div class="at-acts"><button type="button" class="btn sm" id="at-copy">' + esc(T('⇄ Másold a másik autóba')) + '</button><button type="button" class="btn sm" id="at-reset">' + esc(T('↺ Alaphelyzet (ez az autó)')) + '</button><button type="button" class="btn sm" id="at-print">' + esc(T('📄 Tervlap')) + '</button></div></div>' +
      '<p class="muted at-note">' + esc(T('Egyszerűsített oktatási modell kitalált, átlagos autókra: az irányok és arányok a valóságot követik, a pontos számok típusonként eltérnek. A motor egyelőre egy rögzített „alapmotor” (110 kW, elsőkerék-hajtás) – a 3. részben választhatsz majd motort.')) + '</p>' +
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
      optsEl.innerHTML = GROUPS.map(function (g) {
        return '<details class="card at-group" data-g="' + g.id + '"' + (open[g.id] ? ' open' : '') + '><summary><span>' + g.ico + ' ' + esc(g.n) + '</span><small class="at-gsum">' + esc(groupSummary(g, c)) + '</small></summary><div class="at-gbody">' +
          g.items.map(function (it) { return itemHtml(it, c, mode); }).join('') +
          '<details class="at-info"><summary>' + esc(T('ℹ️ Mi ez? Mi a különbség?')) + '</summary><div class="at-infob">' + g.info() + compareList(g) + '</div></details>' +
          '<div class="at-gdelta" data-gd="' + g.id + '"></div></div></details>';
      }).join('');
    }
    function groupSummary(g, c) {
      return g.items.filter(function (it) { return it.kind === 'opt'; }).slice(0, 3).map(function (it) { return byId(it.list, getK(c, it.k)).n; }).join(' · ');
    }
    /* az opciók részletes összevetése (a „Mi ez?” alatt) */
    function compareList(g) {
      return g.items.filter(function (it) { return it.kind === 'opt' && it.k.charAt(0) !== 'r'; }).map(function (it) {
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
      return f.length ? '<small class="at-facts">' + f.map(esc).join(' · ') + '</small>' : '';
    }
    function itemHtml(it, c, mode) {
      var v = getK(c, it.k);
      if (it.kind === 'opt') {
        var ax = it.k.charAt(1) === '.' ? it.k.charAt(0) : '';
        if ((it.k === 'f.mat' || it.k === 'r.mat') && c[ax].type === 'dob') return '';
        if (it.k === 'hb' && !(c.r.type === 'dob' || c.r.pist <= 2) && c.hb === 'integr') { /* jelezzük, hogy az integrált nem működik */ }
        var list = optList(it.list, c, it.k, mode);
        return '<div class="at-item"><div class="at-il">' + esc(it.label) + '</div><div class="at-cards' + (it.thumb ? ' thumbs' : '') + '" role="radiogroup" aria-label="' + esc(it.label) + '">' + list.map(function (o) {
          var why = disabledWhy(c, it.k, o), on = o.id === v;
          return '<button type="button" class="at-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-k="' + it.k + '" data-v="' + o.id + '"' + (why ? ' disabled title="' + esc(why) + '"' : '') + '>' +
            (it.thumb ? bodyThumb(o.id) : '<span class="ico">' + o.ico + '</span>') + '<b>' + esc(o.n) + '</b><small>' + esc(why || o.s) + '</small>' +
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
    function findItem(k) { var f = null; GROUPS.forEach(function (g) { g.items.forEach(function (it) { if (it.k === k) f = { g: g, it: it }; }); }); return f; }

    function change(k, val, redraw) {
      var c = car(), before = model(c, st.act), fi = findItem(k), old = getK(c, k);
      if (String(old) === String(val)) return;
      var snap = clone(c);
      setK(c, k, val);
      if (k === 'body') { var B = byId(BODIES, val); c.wb = B.wb; c.ride = B.ride; }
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
        '<li>' + esc(T('Végsebesség: P·η = (½·ρ·Cd·A·v² + Crr·m·g)·v, P = {p} kW', { p: ENGINE_KW })) + '</li>' +
        '<li>' + esc(T('Tömegközéppont magassága: {h} mm, nyomtáv {t} m, h/nyomtáv = {x}', { h: Math.round(m.h), t: num(m.track, 2), x: num(m.h / 1000 / m.track, 3) })) + '</li>' +
        '<li>' + esc(T('Fordulókör: D = 2·(L / sin δ + nyomtáv/2) = {d} m', { d: num(m.turn, 1) })) + '</li></ul></details>';
    }
    function paintOut() {
      var c = car(), mode = st.act, m = model(c, mode), prev = last && last.car === mode ? last.before : null;
      var ts = m.ts;
      outEl.innerHTML = '<div class="card at-view"><div class="at-vh"><b>' + CARS[mode].ico + ' ' + esc(CARS[mode].n) + '</b><small>' + esc(byId(BODIES, c.body).n) + ' · ' + esc(ts.label) + '</small></div>' + carSvg(c, m) +
        '<div class="at-legend"><span><i class="at-lg disc"></i>' + esc(T('féktárcsa')) + '</span><span><i class="at-lg cal" style="background:' + (c.f.type === 'dob' ? '#6b7280' : c.f.mat !== 'vas' ? '#eab308' : c.f.pist >= 4 ? '#dc2626' : '#6b7280') + '"></i>' + esc(T('féknyereg')) + '</span><span><i class="at-lg rimc" style="background:' + byId(WHEELS, c.wheel).col + '"></i>' + esc(byId(WHEELS, c.wheel).n) + '</span></div></div>' +
        changeText(m) +
        '<div class="card at-metrics">' + METRICS.map(function (d) {
          return '<div class="at-mt" data-m="' + d[0] + '"><span>' + esc(d[1]) + '</span><b>' + mval(d, m) + delta(d, prev, m) + '</b></div>';
        }).join('') +
        '<p class="at-sub muted">' + esc(mode === 'kozut' ? T('Fékpróba: 10 × 100→0 km/h, rövid szünetekkel. Szerviz: közúti használat.') : T('Fékpróba: 10 × 180→70 km/h (egy pályás kör fékezései). Szerviz: pályás használat, ≈ {p} / pályanap (~250 km).', { p: ft(m.perDay) })) + '</p>' +
        '<p class="at-sub muted">' + esc(T('Fékek kopása – elöl: betét ~{a} km, tárcsa ~{b} km; hátul: betét/pofa ~{c} km, tárcsa/dob ~{d} km.', { a: S.fmtNum(Math.round(m.wF.padLife / 500) * 500, 0), b: S.fmtNum(Math.round(m.wF.discLife / 500) * 500, 0), c: S.fmtNum(Math.round(m.wR.padLife / 500) * 500, 0), d: S.fmtNum(Math.round(m.wR.discLife / 500) * 500, 0) })) +
          ' ' + esc(m.limH === 'fek' ? T('A 10. fékezés után már a FÉK a szűk keresztmetszet (nem a gumi).') : T('A féktávot most a GUMI tapadása korlátozza – a fék bírja.')) + '</p>' +
        '</div>' + rulesHtml(m, mode) + formulas(c, m);
      /* csoport-szintű gyors visszajelzés */
      optsEl.querySelectorAll('[data-gd]').forEach(function (el) {
        if (!last || last.car !== mode || last.g !== el.dataset.gd) { el.innerHTML = ''; return; }
        var keyM = ['mass', 'unspr', 'stopH', 'latG', 'lap', 'price'];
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
        METRICS.map(function (d) {
          var x = a[d[0]], y = b[d[0]], wa = '', wb = '';
          if (d[4] && Math.abs(x - y) > 1e-9) { if ((x - y) * d[4] > 0) wa = ' class="win"'; else wb = ' class="win"'; }
          return '<tr><td>' + esc(d[1]) + '</td><td' + wa + '>' + mval(d, a) + '</td><td' + wb + '>' + mval(d, b) + '</td></tr>';
        }).join('') +
        '<tr><td>' + esc(T('Szabályok')) + '</td><td>' + ruleCount(a) + '</td><td>' + ruleCount(b) + '</td></tr>' +
        '</tbody></table></div><p class="muted">' + esc(T('Zölddel a jobb érték. Vigyázat: a két autó fékpróbája és szervizköltsége a saját használatára vonatkozik (közút, illetve pálya).')) + '</p>';
    }
    function ruleCount(m) { var f = m.rules.filter(function (r) { return r.lvl === 'fail'; }).length, w = m.rules.filter(function (r) { return r.lvl === 'warn'; }).length; return (f ? '⛔ ' + f + ' ' : '✅ ') + (w ? '⚠️ ' + w : ''); }
    function brakeTxt(c) {
      function one(b) { return b.type === 'dob' ? T('dob {d} mm', { d: b.d }) : byId(BTYPES, b.type).n.toLowerCase() + ' ' + b.d + ' mm, ' + byId(BMATS, b.mat).n.toLowerCase() + ', ' + b.pist + T(' dug.'); }
      return one(c.f) + ' / ' + one(c.r) + ' · ' + byId(PADS, c.pad).n.toLowerCase();
    }

    /* ---------- Teszteld magad ---------- */
    var QUIZ = [
      { q: T('Melyik tárcsaanyag fog a leggyengébben hidegen (pl. reggel, az első fékezésnél)?'), o: [T('Öntöttvas'), T('Szén-szén (karbon)'), T('Karbon-kerámia'), T('Mindegyik egyformán')], a: 1, e: T('A szén-szén fék kb. 400 °C fölött működik jól – hidegen alig fog, ezért közútra nem való.') },
      { q: T('Mit csökkent leginkább a könnyebb (kovácsolt vagy magnézium) felni?'), o: [T('A rugózatlan tömeget'), T('A légellenállási tényezőt'), T('Az autó fordulókörét'), T('A gumi beszerzési árát')], a: 0, e: T('A felni a rugó alatt van: könnyebb felnivel a kerék jobban követi az utat, és a forgó tömeg is kisebb.') },
      { q: T('Mi történik, ha hosszabb a tengelytáv?'), o: [T('Kisebb fordulókör, idegesebb egyenes'), T('Nagyobb fordulókör, stabilabb egyenes'), T('Csak a belső tér nő, semmi más nem változik'), T('Minden sebességnél rövidebb lesz a féktáv')], a: 1, e: T('D ≈ 2·L / sin δ: a tengelytávval nő a fordulókör, cserébe nyugodtabb az egyenesfutás.') },
      { q: T('Miért nem lehet slick gumival közúton járni?'), o: [T('Mert a slick gumi mindig nehezebb a nyárinál'), T('Mert nincs rajta mintázat, vízen felúszik'), T('Mert csak 14 colos felnire gyártják'), T('Mert közúton gyorsabban melegszik a kelleténél')], a: 1, e: T('A mintázat (barázdák) vezeti el a vizet; sima gumi vizes úton felúszik (aquaplaning), és közúti jóváhagyása sincs.') },
      { q: T('Hol van tipikusan dobfék egy mai kisautón?'), o: [T('Elöl, mert ott nagyobb a fékerő-igény'), T('Hátul, mert ott kisebb a fékerő-igény'), T('Mindkét tengelyen, a jobb hűtés miatt'), T('Sehol, dobféket ma már egyáltalán nem gyártanak')], a: 1, e: T('Fékezéskor a súly előre kerül, ezért elöl kell az erősebb, jobban hűlő tárcsafék; hátra az olcsó dobfék is elég.') }
    ];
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
          [T('Fék elöl / hátul'), brakeTxt(c)], [T('Rögzítőfék'), byId(HBS, c.hb).n]];
        return '<h2>' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</h2><table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Mutatók')) + '</h3><table>' + METRICS.map(function (d) { return '<tr><td>' + esc(d[1]) + '</td><td>' + mval(d, m) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Szabályellenőrzés')) + '</h3><ul>' + (m.rules.length ? m.rules.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') : '<li>✅</li>') + '</ul>';
      }
      w.document.write('<!doctype html><html lang="' + (S.lang || 'hu') + '"><head><meta charset="utf-8"><title>' + esc(T('Tervlap')) + '</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#111}table{width:100%;border-collapse:collapse;margin-bottom:8px}td{border-bottom:1px solid #ccc;padding:4px 6px}td:last-child{text-align:right}h1{margin:0}h2{margin-top:28px;border-bottom:2px solid #111}@media print{button{display:none}h2{break-before:auto}}</style></head><body>' +
        '<h1>' + esc(T('📄 Tervlap – Autótervező műhely')) + '</h1><p>' + esc(T('MiTudi Autótervező műhely, 1. rész (oktatási modell, alapmotorral). Dátum:')) + ' ' + esc(S.fmtDate ? S.fmtDate(new Date()) : new Date().toLocaleDateString()) + '</p>' +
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
      if (!id || id === 'alap') return page(main);
      var p = PARTS.filter(function (x) { return x.id === id; })[0];
      if (!p) return false;
      return p.page ? p.page(main) : soonPage(main, p);
    }
  });
  /* keresőhöz (js/app.js: S.searchPages) */
  (S.searchPages = S.searchPages || []).push({ icon: '🚗', title: T('Autótervező műhely'), sub: T('Karosszéria, alváz, felni, gumi, fék – közúti és pályás autó tervezése'), href: '#/autotervezo',
    tags: 'autotervezo autó tervezés karosszéria alváz felni gumi fék féktárcsa dobfék karbon kerámia magnézium tengelytáv slick' });
  /* tesztekhez és a későbbi részekhez */
  S.autoterv = { model: model, DEFAULTS: DEFAULTS, PARTS: PARTS, BODIES: BODIES, WHEELS: WHEELS, TIRES: TIRES, BMATS: BMATS, PADS: PADS, fixUp: fixUp, clone: clone };
})();
