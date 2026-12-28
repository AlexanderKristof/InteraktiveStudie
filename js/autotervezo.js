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
    { id: 'ferde', ico: '🚗', n: T('Városi ferdehátú'), s: T('Kicsi, fordulékony, olcsó'), m: 1030, wb: 255, ride: 140, A: 2.15, cd: 0.31, h: 540, wf: 0.61, tr: 1.52, dt: 620, price: 9000000, cf: 6, ov: [85, 55],
      pro: [T('Kis tömeg és ár, könnyű parkolni'), T('Rövid tengelytáv → kis fordulókör'), T('Nagy csomagtérajtó, praktikus')],
      con: [T('Kisebb belső tér és csomagtér'), T('Hosszú úton zajosabb, rázósabb'), T('A levágott far miatt nem a legjobb Cd')] },
    { id: 'szedan', ico: '🚘', n: T('Szedán (lépcsőshátú)'), s: T('Csendes, kényelmes, jó Cd'), m: 1200, wb: 275, ride: 135, A: 2.20, cd: 0.27, h: 520, wf: 0.58, tr: 1.56, dt: 650, price: 11600000, cf: 7.5, ov: [90, 105],
      pro: [T('Áramvonalas: kis légellenállás, autópályán takarékos'), T('Merev, zárt utastér: csendes'), T('Hosszú tengelytáv: nyugodt egyenesfutás')],
      con: [T('Nehezebb és drágább, mint a ferdehátú'), T('Kisebb csomagtér-nyílás'), T('Nagyobb fordulókör')] },
    { id: 'kombi', ico: '🚙', n: T('Kombi'), s: T('Nagy csomagtér, családi'), m: 1260, wb: 275, ride: 140, A: 2.25, cd: 0.29, h: 535, wf: 0.56, tr: 1.56, dt: 650, price: 12400000, cf: 7.5, ov: [90, 110],
      pro: [T('Nagy, szögletes csomagtér'), T('Jobb tömegeloszlás (több tömeg hátul)'), T('A hosszú tető a légáramlásnak sem rossz')],
      con: [T('Nehezebb a szedánnál'), T('A nagy hátsó tér zúghat (dobhatás)'), T('Hosszabb, nehezebb parkolni')] },
    { id: 'kupe', ico: '🏎️', n: T('Kupé'), s: T('Alacsony, sportos'), m: 1160, wb: 262, ride: 120, A: 2.00, cd: 0.29, h: 480, wf: 0.55, tr: 1.56, dt: 640, price: 13500000, cf: 5.5, ov: [88, 85],
      pro: [T('Alacsony tömegközéppont: jobb kanyarstabilitás'), T('Kis homlokfelület'), T('Két ajtó: merevebb karosszéria')],
      con: [T('Kicsi hátsó ülés, nehéz beszállni'), T('Rosszabb kilátás hátra'), T('Drágább, a biztosítás is')] },
    { id: 'suv', ico: '🚐', n: T('SUV (szabadidő-autó)'), s: T('Magas, tágas, nehéz'), m: 1420, wb: 268, ride: 190, A: 2.65, cd: 0.34, h: 640, wf: 0.57, tr: 1.60, dt: 720, price: 14800000, cf: 7, ov: [92, 88],
      pro: [T('Magas üléspozíció, könnyű beszállás'), T('Nagy hasmagasság: földút, padka, kátyú'), T('Tágas belső tér')],
      con: [T('Magas tömegközéppont: többet dől, hamarabb csúszik'), T('Nagy homlokfelület: többet fogyaszt'), T('Nehéz: a fék jobban melegszik, gyorsabban kopik')] },
    { id: 'roadster', ico: '🛻', n: T('Roadster (nyitott, kétüléses)'), s: T('Könnyű, élményautó'), m: 990, wb: 232, ride: 120, A: 1.90, cd: 0.35, h: 450, wf: 0.51, tr: 1.50, dt: 600, price: 14000000, cf: 5, ov: [72, 54],
      pro: [T('Nagyon könnyű, alacsony, jó tömegeloszlás'), T('Rövid tengelytáv: fürge'), T('Nyitott tető: élmény')],
      con: [T('Tető nélkül kevésbé merev a karosszéria'), T('Nyitva nagy a légellenállás és a zaj'), T('Borulásvédelem: bukókeret kell')] }
  ];
  /* Alváz / szerkezet. biw: a „fehér karosszéria” (a teljes alap tömeg ~28%-a) tömegszorzója; st: csavarómerevség (kNm/°, tető nélkül ×0,6);
   * cr: ütközésvédelem 0–5; fix: egy kisebb koccanás javítása (Ft); price: felár (Ft) */
  var CHASSIS = [
    { id: 'acel', ico: '🔩', n: T('Acél önhordó'), s: T('Olcsó, jól javítható'), biw: 1.00, st: 18, cr: 4, fix: 280000, price: 0, cor: 2,
      pro: [T('Olcsó, sorozatgyártásra kitalálva'), T('Bármelyik karosszériás meg tudja javítani'), T('Kiszámítható gyűrődő zónák')],
      con: [T('A legnehezebb'), T('Rozsdásodhat, ha sérül a horganyzás / festék')], sz: T('Ponthegesztés, ragasztás; javításnál húzópad, sima hegesztés.') },
    { id: 'nsza', ico: '🛡️', n: T('Nagy szilárdságú acél'), s: T('Könnyebb, biztonságosabb'), biw: 0.82, st: 24, cr: 5, fix: 380000, price: 450000, cor: 2,
      pro: [T('Kb. 15–20% tömegcsökkenés a karosszérián'), T('Erős utascella, jó ütközésvédelem'), T('Merevebb: pontosabb futómű')],
      con: [T('Nem szabad melegíteni / egyengetni: a sérült elemet cserélni kell'), T('Speciális hegesztés, drágább javítás')], sz: T('Egyes elemek csak gyári eljárással (pl. adott hegesztési mód, szegecs) cserélhetők.') },
    { id: 'alu', ico: '✈️', n: T('Alumínium'), s: T('Könnyű (a repülőgépek anyaga), nem rozsdásodik'), biw: 0.62, st: 26, cr: 5, fix: 750000, price: 1300000, cor: 4,
      pro: [T('Kb. 35–40% tömegcsökkenés a karosszérián'), T('Nem rozsdásodik vörös rozsdával'), T('Jó energiaelnyelés ütközéskor')],
      con: [T('Drága anyag és gyártás'), T('Javítás csak külön alumíniumműhelyben (szennyeződés, galvánkorrózió acéllal)'), T('Fáradásra érzékenyebb')], sz: T('Szegecselés, ragasztás; acélszerszám nem érhet hozzá (vasszennyeződés → korrózió).') },
    { id: 'cso', ico: '🕸️', n: T('Csővázas (pályára)'), s: T('Merev, könnyű, egyedi'), biw: 0.55, st: 32, cr: 1, fix: 220000, price: 4000000, cor: 3, track: true,
      pro: [T('Nagyon merev és könnyű, ha jól háromszögelt'), T('Hegesztéssel olcsón javítható'), T('A ketrec a váz része: jó borulásvédelem')],
      con: [T('Nincs gyűrődő zóna: közúti ütközésvédelem gyenge'), T('Zajos, nincs hang- és hőszigetelés'), T('Egyedi gyártás, sok munkaóra')], sz: T('Hegesztett acélcsövek (pl. krómmolibdén), a burkolat csavarozott műanyag/kompozit.') },
    { id: 'szen', ico: '⬛', n: T('Szénszálas monocoque'), s: T('Egyedi gyártás: a legkönnyebb és legmerevebb'), biw: 0.45, st: 40, cr: 5, fix: 3000000, price: 18000000, custom: true, cor: 5,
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
      pro: [T('Egyszerű, olcsó, nincs külön alkatrész')], con: [T('Általában csak dobféknél vagy 1–2 dugattyús úszónyeregnél oldható meg')] },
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
  var WANCH = { ferde: [-12, 140], szedan: [90, 100], kombi: [98, 147], kupe: [76, 94], suv: [68, 160], roadster: [44, 82] };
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
      pro: [T('Nagy leszorítóerő hátul: stabil gyors kanyarban és fékezéskor'), T('A dőlésszöggel hangolható a pályához')], con: [T('Nő a légellenállás → nagyobb fogyasztás, kisebb végsebesség'), T('Rontja a hátra látást; közúton szigorú szabályok'), T('Túl nagy szögnél „leválik” az áramlás: sok ellenállás, kevesebb leszorítás')] },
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
      pro: [T('Nagy nyomaték már 1500–2000/min-nél: jó vontatásra, autópályára'), T('A legjobb hatásfok a belsőégésűek közt: kevesebb fogyasztás'), T('Hosszú utakon nagyon gazdaságos')], con: [T('Alacsony fordulathatár (kb. 4500–5000/min)'), T('Nehezebb, drágább; részecskeszűrő, AdBlue (NOx-csökkentés)'), T('Városban, rövid utakon eltömődhet a részecskeszűrő!')] },
    { id: 'hibrid', ico: '🔋', n: T('Hibrid (benzin + villany)'), s: T('Városban a legtakarékosabb benzines'), bmep: 11.5, boost: 0, kc: 1, eta: 0.41, pk: 0.20, shape: 'na', fuel: 'b',
      pro: [T('Fékezéskor visszatölt, városban sokszor villannyal megy'), T('A benzinmotor többnyire jó hatásfokú pontban jár (Atkinson-ciklus)'), T('Nincs töltőkábel: magától töltődik')], con: [T('+90–100 kg (villanymotor, kis akku, inverter)'), T('Autópályán alig takarékosabb a sima benzinesnél'), T('Bonyolultabb, drágább')] },
    { id: 'ev', ico: '⚡', n: T('Elektromos'), s: T('Nyomaték 0-tól, helyben nincs kibocsátás'), fuel: 'e',
      pro: [T('Teljes nyomaték 0 fordulattól, csendes, nincs váltás'), T('Nagyon jó hatásfok (~85–90%), visszatöltés fékezéskor'), T('Kevés kopó alkatrész, olcsó szerviz')], con: [T('Nehéz akkumulátor (több száz kg)'), T('Autópályán és télen jóval kisebb a hatótáv'), T('Töltés: tankolás (pár perc) helyett gyorstöltőn is kb. 20–40 perc; drága akku')] }
  ];
  /* Hengerelrendezések. rng: hengerűrtartalom (l); bal: kiegyensúlyozottság 0–10; len×wid: méret (cm); ma + mb·V: alapmotor-tömeg (kg, alu blokk, szívó);
   * p0 + pl·V: ár (Ft); fk: súrlódás-szorzó; spark: gyertyacsere munkaóra; tr: keresztben beépíthető?; size: motortér-igény; fr: tömeg elöl (arány); hs: tömegközéppont a hasmagasság felett (mm) */
  var LAYOUTS = [
    { id: 'r3', ico: '⚪', cyl: 3, n: T('Soros 3'), s: T('Kicsi, könnyű, olcsó'), rng: [0.9, 1.5], def: 1.0, bal: 4, len: 45, wid: 60, ma: 55, mb: 30, p0: 600000, pl: 500000, fk: 0.92, spark: 0.4, tr: 'igen', size: 1, fr: 0.92, hs: 330, snd: T('berregő, kicsit rázós alapjáraton'),
      pro: [T('A legkisebb súrlódás és tömeg: városban takarékos'), T('Olcsó, rövid, könnyen elfér keresztben')], con: [T('Elsőrendű billegő nyomaték: rezeg (kiegyensúlyozó tengely segít)'), T('Nagyobb hengerenkénti térfogat: kevésbé pörgős')], sz: T('3 gyertya, könnyen hozzáférhető; kevés alkatrész.') },
    { id: 'r4', ico: '⚪', cyl: 4, n: T('Soros 4'), s: T('A leggyakoribb'), rng: [1.2, 2.5], def: 1.4, bal: 5, len: 55, wid: 60, ma: 50, mb: 32, p0: 900000, pl: 600000, fk: 1.0, spark: 0.5, tr: 'igen', size: 1.5, fr: 0.92, hs: 330, snd: T('egyszerű, zümmögő; magas fordulaton „búg”'),
      pro: [T('Olcsó, egyszerű, mindenhol szerelik'), T('Keresztben elfér, rövid motortér')], con: [T('Másodrendű rezgés (kétszeres fordulatszámmal): kb. 2 l fölött gyakran kiegyensúlyozó tengely kell'), T('Nagy térfogatnál érdes, ezért ritka 2,5 l fölött')], sz: T('Minden egy sorban, felülről elérhető – a legolcsóbb szerelni.') },
    { id: 'r5', ico: '⚪', cyl: 5, n: T('Soros 5'), s: T('Ritka, jellegzetes hang'), rng: [2.0, 2.5], def: 2.5, bal: 7, len: 65, wid: 60, ma: 70, mb: 38, p0: 2600000, pl: 800000, fk: 1.05, spark: 0.8, tr: 'szuk', size: 2, fr: 0.9, hs: 335, snd: T('jellegzetes, kissé „aszimmetrikus” hörgés'),
      pro: [T('Simább, mint a soros 4, rövidebb, mint a soros 6'), T('Nagyon jellegzetes hang')], con: [T('Keresztben csak szűkösen fér el'), T('Kis billegő nyomaték marad; ritka, drága alkatrészek')], sz: T('Felülről elérhető, de hosszú: a hátsó henger a válaszfal közelében van.') },
    { id: 'r6', ico: '⚪', cyl: 6, n: T('Soros 6'), s: T('Tökéletesen kiegyensúlyozott'), rng: [2.5, 3.5], def: 3.0, bal: 10, len: 80, wid: 60, ma: 80, mb: 35, p0: 3500000, pl: 1000000, fk: 1.08, spark: 1.0, tr: 'nem', size: 2.5, fr: 0.82, hs: 340, snd: T('selymes, egyenletes, „turbinaszerű”'),
      pro: [T('Első- és másodrendben is kiegyensúlyozott: nincs rezgés'), T('Egy hengerfej: egyszerűbb, mint a V6')], con: [T('Hosszú: szinte mindig hosszában építik be (keresztben csak nagyon szűkösen fér el)'), T('Hosszú orr, a tömeg előre kerül')], sz: T('Egy sorban, felülről jól elérhető; hosszú főtengely.') },
    { id: 'v6', ico: '🔺', cyl: 6, n: 'V6', s: T('Rövid, 6 henger'), rng: [2.5, 4.0], def: 3.0, bal: 7, len: 55, wid: 70, ma: 70, mb: 30, p0: 2800000, pl: 1000000, fk: 1.1, spark: 2.5, tr: 'igen', size: 2, fr: 0.9, hs: 330, snd: T('mély, kicsit érdes'),
      pro: [T('Rövid: keresztben is elfér'), T('6 henger simasága kis helyen')], con: [T('Nem tökéletesen kiegyensúlyozott: gyakran kiegyensúlyozó tengely kell'), T('Két hengerfej, két vezérlés: drágább'), T('A hátsó hengersor gyertyái nehezen érhetők el')], sz: T('A hátsó (válaszfal felőli) sor gyertyáihoz keresztbe építve gyakran a szívócsövet is le kell szerelni.') },
    { id: 'v8', ico: '🔺', cyl: 8, n: 'V8', s: T('Nagy nyomaték, mély hang'), rng: [3.5, 6.5], def: 5.0, bal: 8, len: 65, wid: 75, ma: 100, mb: 25, p0: 8000000, pl: 1500000, fk: 1.15, spark: 2.0, tr: 'nem', size: 3, fr: 0.82, hs: 330, snd: T('mély, dübörgő „bugyogás”'),
      pro: [T('Nagy teljesítmény és nyomaték, viszonylag rövid'), T('Keresztsíkú főtengellyel jól kiegyensúlyozott')], con: [T('Nehéz, sokat fogyaszt, drága'), T('Széles: szinte mindig hosszában építik be')], sz: T('8 gyertya, két hengerfej; a motortér zsúfolt, sok munkaóra.') },
    { id: 'v10', ico: '🔺', cyl: 10, n: 'V10', s: T('Magas fordulat, sikító hang'), rng: [4.5, 6.0], def: 5.2, bal: 8, len: 75, wid: 75, ma: 120, mb: 22, p0: 15000000, pl: 2000000, fk: 1.2, spark: 3.0, tr: 'nem', size: 3.5, fr: 0.8, hs: 330, snd: T('magas, éles, „sikoltó”'),
      pro: [T('Kis hengerek: magas fordulat, nagy teljesítmény'), T('Különleges hang')], con: [T('Hosszú, nehéz, nagyon drága'), T('Kis billegő nyomaték marad'), T('Nagy fogyasztás')], sz: T('Sportautókban; drága, szakműhelyi szerviz.') },
    { id: 'v12', ico: '🔺', cyl: 12, n: 'V12', s: T('A legsimább'), rng: [5.0, 7.0], def: 6.5, bal: 10, len: 85, wid: 75, ma: 140, mb: 22, p0: 25000000, pl: 2500000, fk: 1.25, spark: 4.0, tr: 'nem', size: 3.5, fr: 0.8, hs: 335, snd: T('nagyon sima, magas „sikoltás”'),
      pro: [T('Tökéletesen kiegyensúlyozott, selymes'), T('Hatalmas teljesítmény')], con: [T('Nagyon hosszú és nehéz'), T('Rengeteg alkatrész, nagyon drága szerviz'), T('A legnagyobb fogyasztás')], sz: T('12 gyertya, két hengerfej, négy vezérműtengely: sok munkaóra.') },
    { id: 'w12', ico: '🔻', cyl: 12, n: 'W12', s: T('12 henger rövid helyen'), rng: [5.5, 6.5], def: 6.0, bal: 9, len: 55, wid: 78, ma: 150, mb: 16, p0: 22000000, pl: 2500000, fk: 1.3, spark: 6.0, tr: 'nem', size: 3, fr: 0.85, hs: 340, snd: T('tompa, egyenletes „suhogás”'),
      pro: [T('12 henger egy V8 hosszán (két szűk V egymás mellett)'), T('Sima járás, nagy nyomaték')], con: [T('Nagyon bonyolult, nehéz, széles'), T('Sok hő egy kis helyen'), T('A szerelés gyakran a motor kiemelésével jár')], sz: T('A gyertyák, tekercsek egy része csak nagy bontással érhető el.') },
    { id: 'b4', ico: '↔️', cyl: 4, n: T('Boxer 4'), s: T('Lapos, alacsony súlypont'), rng: [1.6, 2.5], def: 2.0, bal: 8, len: 50, wid: 80, ma: 55, mb: 32, p0: 1600000, pl: 700000, fk: 1.05, spark: 2.0, tr: 'nem', size: 1.5, fr: 0.95, hs: 250, snd: T('jellegzetes, egyenetlen „brummogás”'),
      pro: [T('Lapos: alacsony tömegközéppont'), T('Az első- és másodrendű erők kioltják egymást (csak kis billegés marad)')], con: [T('Széles: a gyertyákhoz, fékekhez nehéz hozzáférni'), T('Két hengerfej: drágább, mint a soros 4')], sz: T('A gyertyák oldalt, a hossztartók mellett vannak: szűk hely.') },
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
  var FUEL = { b: { ft: 600, co2: 2.31, lhv: 32.0 }, d: { ft: 615, co2: 2.64, lhv: 35.9 }, e: { ft: 85, home: 68, pub: 180, pubShare: 0.15, grid: 180 } };   /* áram: 85% otthoni + 15% nyilvános töltés ≈ 85 Ft/kWh */
  var KM_YEAR = 15000;

  /* ======================================================================
   * 4. rész – hajtáslánc és váltó (adatok)
   * eta: hatásfok gyorsításkor (váltó + véghajtás), etaC: állandó sebességnél (az automata nyomatékváltója ilyenkor zárva),
   * etaCity: városi araszolásnál; tsh: egy felváltás „nyomatékkiesése” (s, egyenértékű teljes megszakítás); dm: tömeg a 6 fokozatú kézihez képest (kg);
   * p: felár (Ft); tq: tartósan átvihető legnagyobb nyomaték (Nm, fokozatszám szerint); ng: választható fokozatszám [min, max]
   * ====================================================================== */
  var GBOX = [
    { id: 'kezi', ico: '🕹️', n: T('Kézi váltó'), s: T('Kuplungpedál, H-kapu'), ng: [4, 6], def: '6', eta: 0.935, etaC: 0.935, etaCity: 0.92, tsh: 0.40, dm: 0, p: 0, tq: { 4: 300, 5: 350, 6: 420 }, kup: 150000, kupP: 230000, kupH: 4.5, oil: [120000, 45000],
      pro: [T('A legjobb hatásfok, a legkönnyebb és legolcsóbb'), T('A vezető dönt: motorfék, váltási pont'), T('Egyszerű, tartós, olcsó javítani')], con: [T('Váltáskor megszakad a nyomaték (lassabb gyorsulás)'), T('Dugóban fárasztó, a kuplung kopik'), T('Rossz váltással a motor túlpöröghet')],
      sz: T('Kuplungcsere: a váltót le kell venni (keresztbe épített motornál kb. 4–6 munkaóra). Váltóolaj: sok gyártónál „élettartam”, ajánlott ~120 000 km-enként.') },
    { id: 'auto', ico: '🅰️', n: T('Hagyományos automata'), s: T('Nyomatékváltó + bolygóművek'), ng: [4, 8], def: '8', eta: 0.89, etaC: 0.925, etaCity: 0.85, tsh: 0.15, dm: 30, p: 700000, tq: { 4: 350, 5: 450, 6: 600, 7: 750, 8: 750 }, conv: true, oil: [60000, 110000],
      pro: [T('Kényelmes, finom váltás, nincs kopó kuplung'), T('A nyomatékváltó elinduláskor megsokszorozza a nyomatékot'), T('Nagy nyomatékot is bír (vontatás)')], con: [T('Nehezebb, drágább; a nyomatékváltó veszteséges (városban többet fogyaszt)'), T('Pályán az olaj túlmelegedhet'), T('Olajcsere ~60 000 km-enként, drága javítás')],
      sz: T('A nyomatékváltó (folyadékos tengelykapcsoló) elinduláskor csúszik, menet közben „zár” (lock-up). Olaj- és szűrőcsere kb. 60 000 km-enként, gépi átmosással.') },
    { id: 'dct', ico: '⚡', n: T('Duplakuplungos (DCT)'), s: T('Két kuplung, villámgyors váltás'), ng: [6, 8], def: '7', eta: 0.925, etaC: 0.93, etaCity: 0.90, tsh: 0.04, dm: 22, p: 900000, tq: { 6: 400, 7: 550, 8: 750 }, kup: 180000, kupP: 550000, kupH: 5, oil: [60000, 80000],
      pro: [T('Váltás kb. 0,05 s alatt, szinte nyomatékmegszakítás nélkül'), T('Jó hatásfok, mint a kézinél'), T('Sport- és pályaautókban is elterjedt')], con: [T('Bonyolult, drága (mechatronika, két kuplung)'), T('Araszolásnál rángathat, a kuplung melegszik'), T('Drága javítás, ha a vezérlőegység hibásodik')],
      sz: T('Két tengely: az egyik a páratlan, a másik a páros fokozatoké – a következő fokozat már be van kapcsolva, csak a kuplungok cserélnek. Olajcsere (nedves kuplungnál) ~60 000 km-enként.') },
    { id: 'cvt', ico: '➰', n: T('Fokozatmentes (CVT)'), s: T('Szíj vagy lánc két kúpos tárcsán'), ng: null, eta: 0.87, etaC: 0.89, etaCity: 0.88, tsh: 0, dm: 18, p: 500000, tq: { 0: 380 }, oil: [60000, 70000],
      pro: [T('Nincs fokozat: a motor mindig a legjobb fordulaton járhat'), T('Nincs nyomatékmegszakítás, sima'), T('Hibridben (bolygóműves e-CVT) nagyon takarékos')], con: [T('Veszteségesebb (szíj, olajszivattyú)'), T('Gyorsításkor „bőg” a motor, a sebesség később jön („gumiszalag-érzés”)'), T('Nagy nyomatékot nem bír (~350–400 Nm), pályán túlmelegszik')],
      sz: T('A két tárcsa átmérője folyamatosan változik, így az áttétel is. Speciális olaj kell, csere ~60 000 km-enként.') },
    { id: 'szekv', ico: '🏁', n: T('Szekvenciális versenyváltó'), s: T('Előre-hátra kar, kutyakörmös'), ng: [5, 6], def: '6', eta: 0.95, etaC: 0.95, etaCity: 0.92, tsh: 0.06, dm: -6, p: 6500000, tq: { 5: 800, 6: 800 }, kup: 25000, kupP: 650000, kupH: 3, oil: [3000, 60000], track: true, rebuild: [8000, 1000000],
      pro: [T('Villámgyors, biztos váltás: csak előre vagy hátra kell húzni'), T('Sűrű (közeli) áttételek: a motor mindig a csúcsteljesítmény közelében'), T('Nagy nyomatékot bír, könnyű')], con: [T('Nagyon drága, néhány ezer pálya-km után felújítás'), T('Egyenes fogazás: hangos „fütyülés”, rángat, közútra kényelmetlen'), T('Nincs szinkron: alacsony fordulaton nehéz finoman indulni')],
      sz: T('Kutyakörmös (dog ring) kapcsolás szinkrongyűrű nélkül; a fogaskerekek és a kapcsolóelemek gyorsan kopnak – rendszeres bontás, felújítás.') }
  ];
  var EVG = [
    { id: 'red1', ico: '1️⃣', n: T('Egysebességes reduktor'), s: T('Egy fix áttétel (~9:1)'), dm: 0, p: 0, tsh: 0,
      pro: [T('Egyszerű, könnyű, szinte karbantartásmentes'), T('A villanymotor nagy fordulattartománya miatt elég egy fokozat')], con: [T('Nagy sebességnél a motor nagyon gyorsan forog (kisebb hatásfok, korlátozott végsebesség)')] },
    { id: 'red2', ico: '2️⃣', n: T('Kétfokozatú váltó'), s: T('Rövid 1. és hosszú 2. fokozat'), dm: 14, p: 600000, tsh: 0.15,
      pro: [T('Erősebb indulás (rövid 1.), és autópályán alacsonyabb motorfordulat (hosszú 2.)'), T('Nagyobb végsebesség, ha a motor fordulata korlátoz')], con: [T('Drágább, nehezebb, bonyolultabb'), T('Kis haszon a hétköznapokban')] }
  ];
  var NGS = [
    { id: '4', ico: '4', n: T('4 fokozat'), s: T('Régi, egyszerű'), pro: [T('Egyszerű, olcsó, könnyű'), T('Kevés váltás')], con: [T('Nagy fordulatugrás váltáskor: a motor kiesik a jó tartományból'), T('Autópályán magas fordulat: zajos, többet fogyaszt')] },
    { id: '5', ico: '5', n: T('5 fokozat'), s: T('Klasszikus kompromisszum'), pro: [T('Kisebb ugrások, mint a 4 fokozatnál'), T('Az 5. már takarékossági fokozat')], con: [T('130 km/h-n még elég magas a fordulat')] },
    { id: '6', ico: '6', n: T('6 fokozat'), s: T('Ma a leggyakoribb'), pro: [T('Jobb rugalmasság és fogyasztás'), T('Alacsonyabb fordulat autópályán: csendesebb')], con: [T('Kicsit drágább, többet kell váltani'), T('A 6. fokozatban gyenge a gyorsulás (rugalmasság)')] },
    { id: '7', ico: '7', n: T('7 fokozat'), s: T('Főleg duplakuplungos'), pro: [T('Kis ugrások: a motor mindig a jó tartományban'), T('Hosszú utolsó fokozat: takarékos')], con: [T('Bonyolultabb, nehezebb, drágább')] },
    { id: '8', ico: '8', n: T('8 fokozat'), s: T('Modern automata'), pro: [T('Nagyon alacsony fordulat 130 km/h-n'), T('Nagy áttételi tartomány: erős indulás és takarékos utazás')], con: [T('Sok váltás, a vezérlés „keresgélhet”'), T('Csak automatában vagy duplakuplungosban, drága')] }
  ];
  var RATIOS = [
    { id: 'rovid', ico: '⏩', n: T('Rövid áttétel'), s: T('Fürge, de pörög'), f: 1.13, pro: [T('Erősebb gyorsulás, jobb rugalmasság'), T('Pályán a motor a csúcsteljesítmény közelében marad')], con: [T('Autópályán magas fordulat: zajos, többet fogyaszt'), T('Előbb éri el a fordulathatárt: alacsonyabb végsebesség lehet'), T('Több váltás')] },
    { id: 'kozep', ico: '⏺️', n: T('Közepes (gyári)'), s: T('Kiegyensúlyozott'), f: 1, pro: [T('Jó kompromisszum gyorsulás és fogyasztás között')], con: [T('Egyikben sem a legjobb')] },
    { id: 'hosszu', ico: '⏪', n: T('Hosszú áttétel'), s: T('Takarékos, csendes'), f: 0.88, pro: [T('Alacsony fordulat: takarékos, csendes'), T('Ritkábban kell váltani')], con: [T('Lomhább gyorsulás, gyengébb rugalmasság'), T('Indulásnál jobban csúszik (kopik) a kuplung'), T('Ha túl hosszú, a végsebesség is csökkenhet (a motor nem éri el a csúcsteljesítményt)')] },
    { id: 'egyedi', ico: '🎛️', n: T('Egyedi végáttétel (haladó)'), s: T('Csúszkán állítod'), pro: [T('Pontosan a pályához / a használathoz hangolható')], con: [T('Könnyű elrontani: ellenőrizd a végsebességet és a fordulatot 130-nál')] }
  ];
  /* hajtott tengely: dm kg, p Ft, eta / etaC hatásfok-szorzó, sh: a hajtott tengely tapadási része (0–1, súlyeloszlásból számolva, ha null) */
  var DRIVES = [
    { id: 'fwd', ico: '⬆️', n: T('Elsőkerék-hajtás'), s: T('A motor és a váltó elöl, egy egységben'), dm: 0, p: 0, eta: 1, etaC: 1,
      pro: [T('Könnyű, olcsó, sok hely az utastérben'), T('Csúszós úton kiszámítható (húzza az autót)'), T('Keresztben beépített motorral a legkompaktabb')], con: [T('Gyorsításkor a súly hátra kerül: kevés a tapadás elöl, kipörög'), T('Erős motornál a kormány „rángat” (nyomatékkormányzás)'), T('Az első gumi kormányoz ÉS hajt: gyorsabban kopik')] },
    { id: 'rwd', ico: '⬇️', n: T('Hátsókerék-hajtás'), s: T('Kardántengely hátra'), dm: 15, p: 200000, eta: 0.985, etaC: 0.985,
      pro: [T('Gyorsításkor a súly a hajtott kerékre kerül: jobb tapadás'), T('Tisztább kormányzás, jobb tömegeloszlás'), T('Erős motorhoz, sportautóhoz ideális')], con: [T('Csúszós úton a far kicsúszhat'), T('Kardánalagút: kevesebb hely bent'), T('Kicsit nehezebb, drágább')] },
    { id: 'awd', ico: '🔄', n: T('Összkerék – állandó'), s: T('Mindig mind a négy kerék hajt'), dm: 75, p: 1300000, eta: 0.955, etaC: 0.96, sh: 0.98,
      pro: [T('A legjobb tapadás: erős motorral a leggyorsabb indulás'), T('Hóban, sárban, vizes úton biztos')], con: [T('+70–80 kg, drágább'), T('Több súrlódás: kb. 3–5%-kal több fogyasztás'), T('A fékezésen és a kanyar közepén nem segít (csak gyorsításkor)!')] },
    { id: 'awdk', ico: '🔀', n: T('Összkerék – kapcsolható'), s: T('Elöl hajt, csúszáskor kapcsol hátra'), dm: 58, p: 900000, eta: 0.97, etaC: 0.99, sh: 0.94,
      pro: [T('Ha nem kell, szinte elsőkerekesként fogyaszt'), T('Induláskor, csúszós úton összkerekes')], con: [T('A hátsó tengely kicsit késve kapcsol'), T('+55–60 kg, a tengelykapcsoló szervizigényes')] }
  ];
  var LDIFFS = [
    { id: 'nyitott', ico: '⚪', n: T('Nyitott differenciálmű'), s: T('Gyári, olcsó'), dm: 0, p: 0, fS: 0.98, fL: 0.90,
      pro: [T('Olcsó, könnyű, nem kopik'), T('Kanyarban a két kerék szabadon eltérő sebességgel forog')], con: [T('A kisebb tapadású kerék kipörög: kanyarból kigyorsítva a belső kerék „elviszi” a nyomatékot')] },
    { id: 'lsd', ico: '🔒', n: T('Önzáró (LSD)'), s: T('Mechanikus, lamellás vagy csigás'), dm: 3, p: 350000, fS: 1, fL: 1,
      pro: [T('Kanyarból kigyorsítva mindkét kerék hajt: gyorsabb köridő'), T('Erős elsőkerekes autónál a kipörgést is csökkenti')], con: [T('Drágább, saját (adalékos) olaj kell'), T('Szűk fordulóban kicsit „tol”, parkoláskor kattoghat')] },
    { id: 'elektr', ico: '🧠', n: T('Elektronikus (aktív)'), s: T('Vezérelt tengelykapcsoló / nyomatékelosztás'), dm: 6, p: 900000, fS: 0.995, fL: 0.98,
      pro: [T('Helyzettől függően zár: közúton finom, pályán erős'), T('Nyomatékelosztással segíti a befordulást')], con: [T('A legdrágább, bonyolult, szervizigényes'), T('A szoftver beavatkozása néha érezhető')] }
  ];
  /* fokozatszám szerinti tipikus értékek: fordulat 130 km/h-n a legfelső fokozatban (1/min), áttételi tartomány (1. / utolsó), az utolsó belső áttétel */
  var RPM130 = { 4: 3900, 5: 3300, 6: 2800, 7: 2500, 8: 2200 }, SPREAD = { 4: 3.6, 5: 4.3, 6: 5.6, 7: 6.6, 8: 7.4 }, GTOP = { 4: 1.0, 5: 0.8, 6: 0.7, 7: 0.62, 8: 0.67 };

  /* ======================================================================
   * 5. rész – motorvezérlés (ECU) – oktatási modell kitalált motorhoz
   * A térképek fordulat × terhelés rácsok (8 × 8). A mentésben csak a gyáritól való ELTÉRÉS van (null = gyári), így motorcsere után is értelmes.
   * ====================================================================== */
  var LOADS = [1, 0.85, 0.7, 0.55, 0.4, 0.3, 0.2, 0.1], RFR = [0.15, 0.25, 0.35, 0.45, 0.58, 0.7, 0.85, 1.0];
  var OCTS = [
    { id: '95', ico: '⛽', n: T('95-ös benzin'), s: T('Erre hangolták gyárilag'), ron: 95, ft: 600, pro: [T('Olcsó, mindenhol kapható')], con: [T('A legkisebb kopogási tartalék')] },
    { id: '98', ico: '⛽', n: T('98-as benzin'), s: T('Prémium'), ron: 98, ft: 680, pro: [T('Kb. 2–3°-kal nagyobb kopogási határ'), T('A kopogásszabályozás kicsit előrébb engedi a gyújtást')], con: [T('Drágább; gyári térképpel alig érezhető a különbség')] },
    { id: '100', ico: '⛽', n: T('100-as benzin'), s: T('A legjobb közúti'), ron: 100, ft: 720, pro: [T('Kb. 4–5°-kal nagyobb kopogási határ: sportos térképhez')], con: [T('Drága, nem minden kúton kapható')] },
    { id: 'verseny', ico: '🏁', n: T('Versenybenzin'), s: T('~102 oktán, pályára'), ron: 102, ft: 2500, track: true, pro: [T('A legnagyobb kopogási tartalék: agresszív előgyújtás és töltőnyomás')], con: [T('Nagyon drága, csak külön beszerezhető'), T('Nem közúti szabványú üzemanyag; az ólmos fajta a katalizátort és a lambdaszondát is tönkreteszi')] }
  ];
  var PEDALS = [
    { id: 'lin', ico: '📏', n: T('Lineáris'), s: T('Gyári'), city: 1, road: 1, pro: [T('Kiszámítható: a pedál útjával arányos a nyomaték')], con: [T('Sem különösen finom, sem különösen „éles”')] },
    { id: 'prog', ico: '🐢', n: T('Progresszív'), s: T('Eleje finom'), city: 0.97, road: 0.99, pro: [T('Finom adagolás városban, csúszós úton'), T('Nyugodtabb vezetés: kicsit kevesebb fogyasztás')], con: [T('Lomhábbnak érződik (a teljesítmény ugyanannyi!)')] },
    { id: 'sport', ico: '🐇', n: T('Sport'), s: T('Kis pedálútra sok nyomaték'), city: 1.03, road: 1.01, pro: [T('Élénk, „éles” gázreakció')], con: [T('Csak érzet: a legnagyobb teljesítmény nem nő'), T('Rángatósabb, többet fogyaszt (élénkebb vezetés)')] }
  ];
  var LAUNCHES = [
    { id: 'ki', ico: '—', n: T('Nincs rajtautomatika'), s: T('A vezető indul'), pro: [T('Kíméli a kuplungot és a hajtásláncot')], con: [T('Lassabb, kevésbé egyenletes rajt')] },
    { id: 'be', ico: '🚦', n: T('Rajtautomatika (launch control)'), s: T('Optimális rajtfordulat'), pro: [T('Ismételhetően gyors rajt, turbónál előre felépül a töltőnyomás')], con: [T('Nagy terhelés a kuplungnak, féltengelyeknek: gyorsabb kopás')] }
  ];
  var TCS = [
    { id: 'be', ico: '🛡️', n: T('Kipörgésgátló: normál'), s: T('Gyári, óvatos'), fS: 0.97, fL: 0.97, pro: [T('Biztonságos: korán visszaveszi a nyomatékot')], con: [T('Pályán túl korán avatkozik be: lassít')] },
    { id: 'sport', ico: '🏎️', n: T('Kipörgésgátló: sport'), s: T('Több csúszást enged'), fS: 1, fL: 1, pro: [T('Pályán a leggyorsabb: a gumi az optimális csúszás közelében')], con: [T('Csúszós úton kevesebb tartalék')] },
    { id: 'ki', ico: '⚠️', n: T('Kikapcsolva'), s: T('Csak tapasztalt vezetőnek'), fS: 0.96, fL: 0.985, pro: [T('Driftnél, sárban, hóban elakadva hasznos lehet')], con: [T('Könnyen kipörög, megcsúszik: közúton veszélyes'), T('Általában lassabb, mint a jól hangolt sport mód')] }
  ];
  var PROFILES = [
    { id: 'gyari', ico: '🏭', n: T('Gyári'), s: T('Az eredeti beállítás'), pro: [T('Hosszú élettartam, garancia, kibocsátás rendben'), T('Biztonsági tartalék minden üzemanyagra és hőmérsékletre')], con: [T('Nem a legnagyobb teljesítmény')] },
    { id: 'eco', ico: '🌱', n: T('Takarékos'), s: T('Kicsit kevesebb erő'), pro: [T('Finomabb pedál, kisebb töltőnyomás / adagolás: kicsit kevesebb fogyasztás'), T('Kíméli a motort')], con: [T('Kisebb teljesítmény, a megtakarítás csak néhány %')] },
    { id: 'sport', ico: '🔥', n: T('Sport (közúti, mérsékelt)'), s: T('98-as benzinnel'), pro: [T('Turbós motornál kb. 10–15% több teljesítmény (szívónál csak néhány %), élénkebb pedál')], con: [T('Rövidebb élettartam, több hő; 98-as benzin kell'), T('Közúton a műszaki adatok módosítását általában be kell jelenteni')] },
    { id: 'palya', ico: '🏁', n: T('Pálya (agresszív)'), s: T('100-as / versenybenzinnel'), track: true, pro: [T('A legnagyobb teljesítmény, rajtautomatika, sport kipörgésgátló')], con: [T('Sokkal nagyobb hő- és mechanikai terhelés, rövid élettartam'), T('Kibocsátás és zaj: közútra nem való')] }
  ];

  /* A további részek: ide kerülnek, ha elkészülnek (ready: true, és egy page függvény) */
  var PARTS = [
    { id: 'alap', no: 1, ico: '🧱', n: T('Karosszéria, alváz, kerék és fék'), s: T('Forma, szerkezet, tengelytáv, felni, gumi, fékrendszer'), ready: true },
    { id: 'aero', no: 2, ico: '🌬️', n: T('Aerodinamika'), s: T('Szárny, diffúzor, leszorítóerő vs. légellenállás, fogyasztás – városra és pályára'), ready: true },
    { id: 'motor', no: 3, ico: '🔥', n: T('Motor és elektromos hajtás'), s: T('Soros, V, W, boxer; szívó, turbó, dízel; hengerűrtartalom; elektromos motor és akkumulátor'), ready: true },
    { id: 'hajtas', no: 4, ico: '⚙️', n: T('Hajtáslánc és váltó'), s: T('4–5–6 fokozat, rövid és hosszú áttétel, hajtott tengely, differenciálmű'), ready: true },
    { id: 'ecu', no: 5, ico: '💻', n: T('Motorprogramozás'), s: T('Gyújtás, befecskendezés, töltőnyomás, határok – hogyan „programozzák” a motort'), ready: true }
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
    ecu: { prof: 'gyari', ign: null, lam: null, bst: null, iq: null, soi: null, smoke: 1.25, drev: 0, pedal: 'lin', oct: '95', launch: 'ki', tc: 'be', evp: 100, regen: 60, batT: 50 } };
  /* 4. rész alapértékei: 6 fokozatú kézi váltó, közepes áttétel, elsőkerék-hajtás – a régi mentésekbe a load() tölti be
   * (a hajtott tengelyt a régi mentésben a motor elhelyezéséből: lásd load()) */
  var DEF4 = { gbox: 'kezi', ng: '6', ratio: 'kozep', fd: 3.7, drv: 'fwd', ldiff: 'nyitott', evg: 'red1' };
  Object.keys(DEFAULTS).forEach(function (k) { Object.keys(DEF23).forEach(function (x) { DEFAULTS[k][x] = clone(DEF23[x]); }); Object.keys(DEF4).forEach(function (x) { DEFAULTS[k][x] = DEF4[x]; }); });
  DEFAULTS.palya.ldiff = 'lsd';
  var CARS = { kozut: { ico: '🛣', n: T('Közúti (forgalomba helyezhető)'), sh: T('Közúti') }, palya: { ico: '🏁', n: T('Csak pályára'), sh: T('Pályás') } };

  function byId(list, id, strict) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return strict ? null : list[0]; }
  function capF(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function sq(x) { return x * x; }
  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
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
  function fadeRun(c, mTot, bias, axle, mode, reg) {
    var b = c[axle], dm = discMass(b), ty = byId(BTYPES, b.type), U = byId(UNDER, c.under), W = byId(WHEELS, c.wheel);
    var v1 = mode === 'palya' ? 180 / 3.6 : 100 / 3.6, v2 = mode === 'palya' ? 70 / 3.6 : 0;
    var share = axle === 'f' ? bias : 1 - bias;
    var E = 0.5 * mTot * (v1 * v1 - v2 * v2) * share / 2 * 0.9 * (1 - (reg || 0)); /* J egy tárcsába (a hő ~90%-a a tárcsába megy; a visszatöltött rész nem) */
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
    var R = E.rlS || E.redline, x = rpm / R, f;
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
  /* 📈 a nyomatékgörbe mintavétele: UGYANAZ a rács (50/min lépés) rajzolódik ki a görbén (curveCharts) és ebből számoljuk a kiírt
   * „@ … /min” csúcstartományt is. A csúcstartomány: ahol a nyomaték ≥ 98% × a görbe legnagyobb értéke (az első és az utolsó ilyen
   * mintapont) – így a kiírt határokon a görbe ≥ 98%, egy lépéssel kívül már < 98%. */
  var TQ_STEP = 50, TQ_BAND = 0.98;
  function tqX1(E) { return E.ev ? 16000 : Math.ceil((E.redline + 600) / 1000) * 1000; }
  function tqBand(E, a, b) {
    var mx = 0, lo = null, hi = null, pts = [], r, y;
    for (r = 0; r <= b + 1; r += TQ_STEP) if (r >= a - 1) { y = E.tq(r) + E.tqEM(r); pts.push([r, y]); if (y > mx) mx = y; }
    pts.forEach(function (p) { if (p[1] >= TQ_BAND * mx) { if (lo == null) lo = p[0]; hi = p[0]; } });
    return { lo: lo == null ? a : lo, hi: hi == null ? a : hi, max: mx };
  }
  function peaks(E, a, b) {
    var tm = 0, pm = 0, pr = a;
    for (var r = Math.max(a, 300); r <= b; r += 25) { var t = E.tq(r) + E.tqEM(r), p = E.kwAt(r); if (t > tm) tm = t; if (p > pm) { pm = p; pr = r; } }
    var bd = tqBand(E, a, b);
    E.nm = tm; E.kw = pm; E.pRpm = pr; E.tLo = bd.lo; E.tHi = bd.hi;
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
    E.rlS = E.rlBase;                                                              /* a görbe „mechanikai” alakja a gyári fordulathatárhoz igazodik */
    E.redline = Math.round(clamp(E.rlBase + (+ecu.drev || 0), E.rlBase - 1000, E.rlBase + 800) / 100) * 100;   /* 5. rész: fordulathatár a motorvezérlőben */
    E.idle = E.dz ? 800 : (z <= 3 ? 850 : 750);
    E.boost = P.boost || 0;                                                        /* gyári töltőnyomás; az 5. rész a térképpel módosítja */
    /* turbó: a beszívott levegő sűrűsége ~ (1 + túlnyomás), a töltőlevegő-hűtés és a kopogási határ miatt kc szorzóval */
    E.bmep = P.bmep * (1 + E.boost) * P.kc * X.fp;
    /* nagy turbós benzinmotor: gyárilag kisebb fajlagos terhelést kap (hő, kopogás, a váltó és a hajtáslánc bírása) – 2 l fölött a BMEP csökken:
     * 2 l ~22,6 bar (pl. 1,4–2,0 l-es sorozatmotorok), 4–5 l ~20–21 bar → 4–5 l-es gyári turbó V8: kb. 650–800 Nm */
    if (P.id === 'turbo' && d > 2) E.bmep *= Math.pow(2 / d, 0.12);
    E.eta = P.eta;
    E.fk = L.fk * (E.dz ? 1.12 : 1);
    E.Tpk = E.bmep * 1e5 * (d / 1000) / (4 * Math.PI);                          /* T = BMEP · V / (4π) */
    if (E.shape === 'tb') { E.spool = 1500 + 400 * (E.boost - 1) + (vc > 0.45 ? 100 : 0); E.f0 = 0.5; E.plat = 0.56; }
    if (E.shape === 'd') { E.spool = 1750 + 300 * (E.boost - 1.3); E.f0 = 0.45; E.plat = 0.55; }
    var tq0 = function (rpm) { return E.Tpk * shapeF(E, rpm); };
    E.tq = tq0;
    E.em = E.hyb ? { kw: 40, nm: 160 } : null;                                 /* hibrid: villanymotor-rásegítés, a főtengelyre átszámolva (az akku ~40 kW-ot ad) */
    E.tqEM = function (rpm) { return E.em ? Math.min(E.em.nm, E.em.kw * 1000 / Math.max(1, rpm * Math.PI / 30)) : 0; };
    E.kwAt = function (rpm) { return (E.tq(rpm) + E.tqEM(rpm)) * rpm * Math.PI / 30 / 1000; };
    peaks(E, E.idle, E.rlBase);
    E.kwF = E.kw; E.nmF = E.nm; E.pRpmF = E.pRpm;                                  /* gyári értékek (a tömeg, az ár és a váltó ezekhez igazodik) */
    /* 5. rész: a motorvezérlő térképei a teljes terhelésű görbét fordulatonként szorozzák (táblázatból interpolálva – gyors) */
    E.ecu = ecuEval(c, E);
    var TS = 25, TT = E.redline + 1200, tab = [];
    for (var rr = 0; rr <= TT + TS; rr += TS) tab.push(tq0(rr) * E.ecu.fm(rr));
    E.tq = function (rpm) { var x = clamp(rpm, 0, TT) / TS, i = Math.floor(x); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };
    peaks(E, E.idle, E.redline);
    E.kwIce = E.hyb ? E.kw - 40 : E.kw;
    /* tömeg: motor (dízel ×1,18 – erősebb blokk) + turbó/töltőlevegő-hűtő + kipufogógáz-utókezelés + váltó, kipufogó, tank+üzemanyag, hűtés, segédberendezések */
    E.engM = (L.ma + L.mb * d) * (E.dz ? 1.18 : 1) + (P.boost ? 14 : 0) + (E.dz ? 18 : 0) + X.dm + O.dm;
    var hybM = E.hyb ? 95 : 0;
    E.sys = E.engM + hybM + 35 + 0.04 * E.Tpk + 14 + 1.5 * z + 45 + 8 + 0.06 * E.kwF + 18 + 0.5 * z;
    E.front = (E.sys - hybM) * L.fr + hybM * 0.45;
    E.hm = (E.sys - hybM) * (L.hs + (O.hs || 0)) + hybM * 200;                   /* kg·mm a hasmagasság fölött */
    E.price = L.p0 + L.pl * d + (P.boost && !E.dz ? 450000 + 80000 * d : 0) + (E.dz ? 1300000 + 150000 * d : 0) + (E.hyb ? 1900000 : 0) + X.p + O.p;
    E.drive = L.tr === 'nem' ? (L.id === 'w12' ? 'awd' : 'rwd') : (E.kwF > 220 ? 'awd' : 'fwd');   /* javaslat (régi mentésekhez); a 4. részben c.drv dönt */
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
    var ecu = c.ecu || {}, evp = clamp(+ecu.evp || 100, 60, 110) / 100;             /* 5. rész: teljesítménykorlát (a motor/inverter áramkorlátja) */
    E.kwF = Math.min(sumKw, E.batKw); E.evp = evp; E.regen = clamp(ecu.regen != null ? +ecu.regen : 60, 0, 100); E.batT = clamp(+ecu.batT || 50, 40, 60);
    var kw = Math.min(sumKw * evp, E.batKw);
    E.nmF0 = E.nm0; E.nm0 *= evp;
    E.ecu = { ev: true, mod: evp !== 1 || E.batT !== 50, fm: function () { return 1; }, emAt: function () { return 1; } };
    E.redline = 16000; E.idle = 0; E.ratio = MO.units.length >= 3 ? 7.5 : MO.units.length === 2 ? 8.5 : 9.0; E.eta = MT.eta;
    E.tq = function (rpm) { return Math.min(E.nm0, kw * 1000 / Math.max(1, rpm * Math.PI / 30)); };
    E.tqEM = function () { return 0; };
    E.kwAt = function (rpm) { return E.tq(rpm) * rpm * Math.PI / 30 / 1000; };
    peaks(E, 0, 16000);
    E.kw = kw; E.pavg = kw; E.nmF = E.nmF0;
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
  /* ---------- 4. rész: a váltó áttételei ----------
   * összáttétel a legfelső fokozatban: i = n₁₃₀ · π · r / (30 · v₁₃₀) (a fokozatszámra jellemző fordulatból 130 km/h-n), végáttétel = i / (utolsó belső áttétel);
   * a fokozatok „progresszív” lépcsőzéssel (alul nagyobb ugrás): i_k = i₁ · (tartomány)^(−((k−1)/(n−1))^0,85) */
  function gearsOf(c, E, rW) {
    var ecu = c.ecu || {}, G = { rW: rW, c30: 30 / (Math.PI * rW), cap: 1e9 };
    if (E.ev) {
      var EG = byId(EVG, c.evg); G.B = EG; G.ev = true;
      G.r = EG.id === 'red2' ? [E.ratio * 1.6, E.ratio * 0.85] : [E.ratio]; G.g = G.r; G.n = G.r.length; G.fd = G.r[G.n - 1]; G.fd0 = G.fd; G.rf = 1;
      G.eta = 1; G.etaC = EG.id === 'red2' ? 1.015 : 1; G.etaCity = 1; G.tsh = EG.tsh; G.dm = EG.dm; G.p = EG.p; G.tq = 1e9; G.oil = null; G.launch = 0; G.stall = 0;
      return G;
    }
    var B = byId(GBOX, c.gbox), cvt = B.id === 'cvt', n = cvt ? 0 : clamp(+c.ng || +B.def, B.ng[0], B.ng[1]);
    G.B = B; G.cvt = cvt; G.n = n; G.conv = !!B.conv;
    var ef = clamp(Math.pow(250 / E.Tpk, 0.2), 0.75, 1.15) * (E.dz ? 0.86 : 1) * Math.pow(E.rlBase / 6500, 0.5);
    var rpm130 = (B.id === 'szekv' ? 4300 : cvt ? 2300 : RPM130[n]) * ef;
    var gTop = B.id === 'szekv' ? 1.0 : cvt ? 0.45 : GTOP[n], spread = B.id === 'szekv' ? (n === 5 ? 2.9 : 3.2) : cvt ? 6.5 : SPREAD[n];
    G.fd0 = rpm130 / (130 / 3.6) / G.c30 / gTop;
    G.fd = c.ratio === 'egyedi' ? clamp(+c.fd || G.fd0, 2.2, 5.5) : G.fd0 * byId(RATIOS, c.ratio).f;
    G.rf = G.fd / G.fd0; G.spread = spread;
    var g1 = gTop * spread;
    G.g = []; G.r = [];
    if (cvt) { G.lo = g1 * G.fd; G.hi = gTop * G.fd; G.g = [g1, gTop]; G.r = [G.lo, G.hi]; }
    else for (var k = 0; k < n; k++) { var gk = g1 * Math.pow(spread, -Math.pow(k / (n - 1), 0.85)); G.g.push(gk); G.r.push(gk * G.fd); }
    G.eta = B.eta; G.etaC = B.etaC; G.etaCity = B.etaCity; G.tsh = B.tsh; G.oil = B.oil;
    G.tq = B.tq[n] || B.tq[0];
    if (cvt && !E.hyb) G.cap = G.tq;
    G.dm = B.dm + (B.id === 'kezi' ? { 4: -6, 5: -3, 6: 0 }[n] : B.id === 'auto' ? (n >= 7 ? 6 : n <= 5 ? -4 : 0) : B.id === 'dct' ? (n === 8 ? 4 : n === 6 ? -3 : 0) : 0);
    G.p = B.p + (B.id === 'kezi' ? { 4: -150000, 5: -80000, 6: 0 }[n] : B.id === 'auto' ? (n >= 7 ? 100000 : n <= 5 ? -250000 : 0) : B.id === 'dct' && n === 8 ? 150000 : 0);
    if (E.hyb) { G.eta = 0.92; G.etaC = 0.93; G.etaCity = 0.92; G.tq = 1e9; G.dm = 0; G.p = 0; }   /* hibrid: bolygóműves e-CVT (a hibridrendszer része) */
    G.cityRpm = cvt ? 1700 : 1900 * Math.pow(G.rf, 0.6) * { 4: 1.08, 5: 1.03, 6: 1, 7: 0.98, 8: 0.97 }[n];
    G.stall = clamp(0.35 * E.rlBase, 2000, 2800);                                   /* nyomatékváltó „megfogási” fordulata */
    G.lc = ecu.launch === 'be';
    if (G.lc) { var best = 0, br = 2500; for (var r = 2000; r <= 0.7 * E.redline; r += 100) { var t = E.tq(r) + E.tqEM(r); if (t > best * 1.02) { best = t; br = r; } } G.launch = br; }
    else G.launch = E.dz ? 2000 : E.hyb ? 1500 : clamp(0.42 * E.redline, 2500, 3500);   /* rajtfordulat: a vezető kb. ennyivel engedi fel a kuplungot */
    return G;
  }
  /* belsőégésű motor üzemanyag-teljesítménye (kW) adott fékteljesítménynél (kW) és fordulatnál:
   * P_üa = (P_fék + (FMEP + PMEP) · V · n / 120) / η_indikált; FMEP: súrlódás, PMEP: fojtási veszteség (szívó benzinesnél nagy, dízelnél kicsi) */
  function iceFuelKw(E, Pb, rpm) {
    var Vd = E.disp / 1000, kr = rpm / 1000, cyc = 1e5 * Vd * rpm / 120 / 1000;
    var fmep = E.fk * (0.42 + 0.085 * kr + 0.012 * kr * kr);
    var load = clamp(Pb / Math.max(1, E.tq(rpm) * rpm * Math.PI / 30000), 0, 1);  /* terhelés = kért / teljes terhelésű teljesítmény ezen a fordulaton */
    return (Pb + (fmep + E.P.pk * (1 - load)) * cyc) / (E.eta * (E.ecu ? E.ecu.emAt(rpm, load) : 1));
  }

  /* ======================================================================
   * 5. rész – a motorvezérlő (ECU) modellje. Oktatási, egyszerűsített: az irányok valósak, a számok becslések.
   *   MBT („legjobb nyomatékhoz tartozó előgyújtás”): MBT = 14 + 18·x^0,7 + 14·(1 − L)  [°]  (x = fordulat / fordulathatár, L = terhelés 0–1)
   *   kopogási határ: KL = MBT + KM(x, L) + 0,9·(RON − 95) − 9·Δp_töltő + 25·(λ_gyári − λ) (dúsabb keverék hűt) − 20·(λ − λ_gyári)
   *   gyári előgyújtás: min(MBT, KL − 2,5°) – teljes terhelésen a kopogás korlátozza, részterhelésen MBT
   *   nyomaték-szorzó: f = 1 − 0,0005·(θ − MBT)²; ha θ > KL: a kopogásérzékelő θ = KL − 3°-ra veszi vissza
   *   keverék: lambdaF(λ).p (teljesítmény, csúcs λ ≈ 0,9), .e (hatásfok, csúcs λ ≈ 1,05); töltőnyomás: ((1 + p)/(1 + p_gyári))^0,9
   *   dízel: a nyomatékot a befecskendezett mennyiség adja, a levegő (töltőnyomás) és a füstkorlát (λ_min) határolja
   * ====================================================================== */
  function ecuAxes(E) { return RFR.map(function (f) { return Math.round(Math.max(E.idle + 150, f * E.rlBase) / 100) * 100; }); }
  /* a turbó által az adott fordulaton elérhető legnagyobb töltőnyomás (a gyári + 0,7 bar a kompresszor határa) */
  function achB(E, r) { if (!E.boost) return 0; return (E.boost + 0.7) * Math.pow(clamp((r - E.idle) / Math.max(200, E.spool - E.idle), 0, 1), 1.3); }
  function ecuF(E) {
    var R = ecuAxes(E), tb = !!E.boost, F = { R: R, ign: [], lam: [], mbt: [], km: [], bst: [], iq: [], soi: [] };
    R.forEach(function (r) { F.bst.push(tb ? Math.round(Math.min(E.boost, achB(E, r)) * 20) / 20 : 0); });
    for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
      var x = R[j] / E.rlBase, l = LOADS[i];
      if (E.dz) { F.iq.push(Math.round(55 * E.vcyl / 0.5 * shapeF(E, R[j]) * l)); F.soi.push(Math.round((2 + 12 * x + 5 * (1 - l)) * 2) / 2); continue; }
      var mbt = 14 + 18 * Math.pow(x, 0.7) + 14 * (1 - l), km;
      if (tb) km = l > 0.55 ? -11 * (l - 0.55) / 0.45 * (1 - 0.5 * x) : 3 + 30 * (0.55 - l);
      else km = (l > 0.6 ? -6 * (l - 0.6) / 0.4 * (1 - 0.6 * x) : 3 + 30 * (0.6 - l)) * (E.hyb ? 0.7 : 1);
      F.mbt.push(mbt); F.km.push(km);
      F.ign.push(Math.round(Math.min(mbt, mbt + km - 2.5) * 2) / 2);
      F.lam.push(l >= 0.85 ? (tb ? (x > 0.6 ? 0.82 : 0.86) : 0.88) + (l < 1 ? 0.06 : 0) : 1);
    }
    return F;
  }
  var DEF_ECU = DEF23.ecu;                                                         /* 5. rész: null térkép = gyári */
  function ecuEval(c, E) {
    var ecu = c.ecu || {}, F = ecuF(E), R = F.R, tb = !!E.boost, Z = { F: F, R: R, cells: [], fmR: [], em: [], egtMax: 0, egtFMax: 0, ksev: 0, kn: 0, kmin: 99, lean: 0, emis: 0, rich: 0, soot: 0, nox: 0, tover: 0, lmin: 9, smokeLim: false };
    var ron = E.dz ? 95 : byId(OCTS, ecu.oct).ron, dI = ecu.ign || [], dL = ecu.lam || [], dB = ecu.bst || [], dQ = ecu.iq || [], dS = ecu.soi || [];
    Z.bU = R.map(function (r, j) { return clamp(F.bst[j] + (+dB[j] || 0), 0, E.boost + 1.0); });
    Z.bE = R.map(function (r, j) { var a = achB(E, r); return [Math.min(F.bst[j], a), Math.min(Z.bU[j], a)]; });
    Z.bU.forEach(function (b) { Z.tover = Math.max(Z.tover, b - (E.boost + 0.7)); });
    var lsm = clamp(ecu.smoke != null ? +ecu.smoke : 1.25, 1.0, 1.45);
    function effD(L) { return 1 - sq(Math.max(0, 1.3 - L)); }
    for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
      var k = i * 8 + j, l = LOADS[i], x = R[j] / E.rlBase, egt, egtF;
      if (E.dz) {
        var dq = clamp(+dQ[k] || 0, -30, 40), d = clamp(+dS[k] || 0, -6, 8), fs = 1 + 0.006 * d - 0.0012 * d * d;
        Z.cells.push({ v: F.iq[k] * (1 + dq / 100), f: F.iq[k], d: dq, soi: F.soi[k] + d, soiF: F.soi[k], ds: d });
        Z.em[k] = fs;
        if (l >= 0.4) Z.nox = Math.max(Z.nox, d);
        if (i === 0) {
          var a = (1 + Z.bE[j][1]) / (1 + Z.bE[j][0]), lam0 = 1.32, lreq = lam0 * a / (1 + dq / 100), leff = Math.max(lreq, lsm);
          if (lreq < lsm - 0.005) Z.smokeLim = true;
          Z.fmR[j] = lam0 * a / leff * effD(leff) / effD(lam0) * fs;
          egt = 720 + 650 * (lam0 / leff - 1) - 6 * d + 40 * x; egtF = 720 + 40 * x;
          Z.soot = Math.max(Z.soot, 1.25 - leff); Z.lmin = Math.min(Z.lmin, leff);
          Z.egtMax = Math.max(Z.egtMax, egt); Z.egtFMax = Math.max(Z.egtFMax, egtF);
        }
        continue;
      }
      var mbt = F.mbt[k], adv = F.ign[k] + clamp(+dI[k] || 0, -10, 12), lamF = F.lam[k], lam = clamp(lamF + (+dL[k] || 0), 0.7, 1.1);
      var wB = l >= 1 ? 1 : l >= 0.85 ? 0.5 : 0, db = wB * (Z.bE[j][1] - Z.bE[j][0]);
      var kl = mbt + F.km[k] + 0.9 * (ron - 95) - 9 * db + 25 * Math.max(0, lamF - lam) - 20 * Math.max(0, lam - lamF);
      var knock = adv > kl + 0.05, eff = knock ? kl - 3 : adv + (ron > 95 ? clamp(Math.min(mbt, kl - 2.5) - adv, 0, 1.5) : 0);
      var fI = 1 - 0.0005 * sq(eff - mbt), fIF = 1 - 0.0005 * sq(F.ign[k] - mbt);
      Z.cells.push({ v: adv, f: F.ign[k], lam: lam, lamF: lamF, kl: kl, mbt: mbt, knock: knock, eff: eff });
      if (l >= 0.55) { Z.kmin = Math.min(Z.kmin, kl - adv); if (knock) { Z.ksev = Math.max(Z.ksev, adv - kl); Z.kn++; } }
      Z.em[k] = fI / fIF * lambdaF(lam).e / lambdaF(lamF).e;
      if (l <= 0.7) Z.emis = Math.max(Z.emis, Math.abs(lam - 1));                 /* zárt hurok: a háromutas katalizátornak λ ≈ 1 kell */
      if (l >= 0.85 && lam > 0.95) Z.lean = Math.max(Z.lean, lam - 0.95);
      if (i === 0) {
        Z.fmR[j] = fI / fIF * lambdaF(lam).p / lambdaF(lamF).p * (tb ? Math.pow((1 + Z.bE[j][1]) / (1 + Z.bE[j][0]), 0.9) : 1);
        /* kipufogógáz a turbina előtt: gyárilag teljes terhelésen ~900–950 °C (a gyári határ jellemzően ~950–980 °C) */
        egt = 790 + 300 * (Math.min(lam, 1.05) - 0.85) + 10 * (mbt - eff) + 200 * (Z.bE[j][1] - Z.bE[j][0]) + 60 * x + (tb ? 0 : 20);
        egtF = 790 + 300 * (Math.min(lamF, 1.05) - 0.85) + 10 * (mbt - F.ign[k]) + 60 * x + (tb ? 0 : 20);
        Z.rich = Math.max(Z.rich, lamF - lam);
        Z.egtMax = Math.max(Z.egtMax, egt); Z.egtFMax = Math.max(Z.egtFMax, egtF);
      }
    }
    Z.fm = function (rpm) {
      if (rpm <= R[0]) return Z.fmR[0];
      for (var j = 1; j < 8; j++) if (rpm <= R[j]) return Z.fmR[j - 1] + (Z.fmR[j] - Z.fmR[j - 1]) * (rpm - R[j - 1]) / (R[j] - R[j - 1]);
      return Z.fmR[7];
    };
    /* részterhelésű hatásfok-szorzó (bilineáris interpoláció a rácson) – a fogyasztásra hat */
    Z.emAt = function (rpm, load) {
      var l = clamp(load, 0.1, 1), i = 0, j = 0;
      while (i < 6 && LOADS[i + 1] >= l) i++;
      while (j < 6 && R[j + 1] <= rpm) j++;
      var tl = clamp((LOADS[i] - l) / (LOADS[i] - LOADS[i + 1]), 0, 1), tr = clamp((rpm - R[j]) / (R[j + 1] - R[j]), 0, 1);
      function g(a, b) { return Z.em[a * 8 + b]; }
      return (g(i, j) * (1 - tr) + g(i, j + 1) * tr) * (1 - tl) + (g(i + 1, j) * (1 - tr) + g(i + 1, j + 1) * tr) * tl;
    };
    function nz(a) { return a && a.some(function (v) { return Math.abs(+v || 0) > 1e-9; }); }
    Z.mod = (E.dz ? nz(ecu.iq) || nz(ecu.soi) || Math.abs(lsm - 1.25) > 0.004 : nz(ecu.ign) || nz(ecu.lam) || ecu.oct !== '95') || (tb && nz(ecu.bst)) || (+ecu.drev || 0) !== 0;
    return Z;
  }
  /* profil → motorvezérlő-beállítás (a gyári térképhez képest) */
  function profileEcu(c, id) {
    var e = clone(DEF_ECU); e.prof = id;
    if (id === 'gyari') return e;
    var cc = clone(c); cc.ecu = clone(DEF_ECU);
    var E = engine(cc), F = ecuF(E), tb = !!E.boost, lvl = { eco: -1, sport: 1, palya: 2 }[id];
    e.pedal = id === 'eco' ? 'prog' : 'sport';
    if (id === 'palya') { e.launch = 'be'; e.tc = 'sport'; }
    if (E.ev) { e.evp = { eco: 85, sport: 105, palya: 110 }[id]; e.regen = { eco: 100, sport: 50, palya: 30 }[id]; e.batT = id === 'palya' ? 56 : 50; return e; }
    e.drev = { eco: -300, sport: 200, palya: 400 }[id];
    if (tb) e.bst = F.R.map(function (r, j) { return r >= E.spool ? { eco: -0.1, sport: 0.2, palya: 0.4 }[id] : 0; });
    if (E.dz) {
      e.iq = []; e.soi = [];
      for (var i = 0; i < 8; i++) for (var j = 0; j < 8; j++) {
        var w = i === 0 ? 1 : i === 1 ? 0.5 : 0;
        e.iq.push(Math.round({ eco: -5, sport: 12, palya: 25 }[id] * w / 2) * 2);
        e.soi.push(id === 'eco' ? (i >= 3 ? 0.5 : 0) : w * (id === 'sport' ? 1 : 2));
      }
      e.smoke = { eco: 1.25, sport: 1.20, palya: 1.10 }[id];
      return e;
    }
    e.oct = { eco: '95', sport: '98', palya: '100' }[id];
    e.lam = [];
    for (i = 0; i < 64; i++) { var l = LOADS[Math.floor(i / 8)]; e.lam.push(l >= 0.85 ? Math.round({ eco: Math.min(0.03, 0.92 - F.lam[i]), sport: -0.01, palya: -0.03 }[id] * 100) / 100 : 0); }
    /* előgyújtás: teljes terhelés közelében a kopogási határig, tartalékkal (sport 2,5°, pálya 1,5°); takarékos: gyári */
    e.ign = zeros(64);
    if (lvl > 0) {
      cc.ecu = clone(e); var Z = engine(cc).ecu;
      for (i = 0; i < 64; i++) { var cl = Z.cells[i]; if (LOADS[Math.floor(i / 8)] >= 0.55) e.ign[i] = clamp(Math.floor((Math.min(cl.mbt, cl.kl - (lvl === 1 ? 2.5 : 1.5)) - cl.f) * 2) / 2, -10, 12); }
    }
    return e;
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
      /* szárny: CL ≈ 0,25 + 0,075·α (12°-ig); fölötte az áramlás leválik (átesés): a felhajtóerő-tényező nem nő tovább, inkább csökken,
       * a légellenállás viszont ugrik. cz = S · CL · beépítési hatásfok (a karosszéria mögötti zavart áramlásban ~0,8);
       * ellenállás: alap (tartók, véglapok) + indukált rész (~cz²) + leválási többlet; S = 0,45 m² (kb. 150 × 30 cm).
       * Nagyságrend: közúti utólagos szárnynál a Cd néhány századdal nő, 130 km/h-n ez néhány tized l/100 km. */
      var al = c.wingAng, CL = al <= 12 ? 0.25 + 0.075 * al : 1.15 - 0.02 * (al - 12);
      a.wcz = 0.45 * CL * 0.8; a.wcda = 0.010 + 0.03 * a.wcz + 0.20 * a.wcz * a.wcz + (al > 12 ? 0.006 * (al - 12) : 0);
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
    /* 4. rész: váltó, hajtott tengely, differenciálmű (a 6 fokozatú kézi, elsőkerekes, nyitott diffis alaphoz képest) */
    var GB = gearsOf(c, E, ts.dt / 2000), DRV = E.ev ? { id: E.drive, dm: 0, p: 0, eta: 1, etaC: 1 } : byId(DRIVES, c.drv), LD = byId(LDIFFS, c.ldiff);
    m.GB = GB; m.DRV = DRV; m.LD = LD;
    var dlM = GB.dm + DRV.dm + LD.dm, dlF = GB.dm * 0.9 + DRV.dm * 0.35 + LD.dm * (DRV.id === 'fwd' ? 1 : DRV.id === 'rwd' ? 0 : 0.5);
    /* hátsókerekesnél a váltó a kardánalagútba, a differenciálmű a hátsó tengelyre kerül (~40 kg „hátra”); hosszmotor elsőkerék-hajtással: a motor az első tengely elé kerül */
    if (!E.ev) dlF += (DRV.id === 'rwd' ? -40 : DRV.id === 'awd' || DRV.id === 'awdk' ? -15 : 0) + (DRV.id === 'fwd' && E.L.tr === 'nem' ? 30 : 0);
    var dM = E.sys - BS.sys + AE.m + (m.rebuild ? 25 : 0) + dlM, mOld = m.mass, Ms = B.m - saveB - saveP + CG.dm + U.dm;
    m.mass = mOld + dM; mTot = m.mass + DRIVER;
    m.wf = clamp((m.wf * mOld + E.front - BS.front + AE.mf + (m.rebuild ? 20 : 0) + dlF) / m.mass, 0.35, 0.72);
    m.h = (m.h * Ms + (E.hm - BS.hm) + (E.sys - BS.sys) * c.ride + AE.m * (c.ride + 450) + dlM * (c.ride + 150)) / (Ms + dM);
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
    /* hosszirányban (fékezés, gyorsítás) a gumi kicsit többet bír (ABS-sel). Tapadáskorlátos fékezésnél F = μ·m·g és a = F/m = μ·g:
     * a tömeg kiesik, a féktáv első közelítésben tömegfüggetlen (d = v²/(2·μ·g)). Csak a gumi terhelésérzékenysége marad (nagyobb
     * terhelésnél kicsit kisebb μ): ez néhány tized méter. A karosszéria merevsége, a tömegközéppont magassága (oldalirányú hatások) itt nem számít. */
    var muLong = 1.053 * TI.mu * rimF * unF * (1 - 0.00002 * (mTot - 1275));
    /* --- fék: ideális első arány φ = wf + (h/L)·a; tényleges arány a nyomaték-képességekből --- */
    var capF = capOf(c.f, PD), capR = capOf(c.r, PD, true);
    m.bias = capF / (capF + capR);
    var L = c.wb / 100;
    m.ideal = m.wf + (m.h / 1000 / L) * 1.0;
    var eta = Math.max(0.88, 1 - 0.15 * Math.max(0, Math.abs(m.bias - m.ideal) - 0.05));   /* az ABS/EBD a rossz fékerő-elosztást nagyrészt kiegyenlíti; csak nagy eltérésnél nő a féktáv */
    m.eta = eta;
    /* a fékrendszer által elérhető lassulás (g), referencia: alap közúti autó. Egy épp ép, hideg fékrendszer bőven blokkolni tudná a kereket
     * (a hidraulika, a rásegítő erősebb a gumi tapadásánál), ezért hidegen a gumi korlátoz – a nagyobb tárcsa hidegen nem rövidít.
     * A tárcsaméret a hőkapacitáson keresztül számít: kevésbé melegszik → kevésbé fárad (lásd fadeRun). */
    var brakeG = 2.0 * (capF + capR) / REF.cap * (REF.mass / mTot);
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
    /* villanyautó / hibrid: kemény fékezésnél a villanymotor a fékenergia egy részét visszatölti (a teljesítménye korlátozza) – ennyivel kevesebb hő jut a tárcsába */
    var vB1 = mode === 'palya' ? 180 / 3.6 : 100 / 3.6, vB2 = mode === 'palya' ? 70 / 3.6 : 0, pBrk = 0.5 * mTot * (vB1 * vB1 - vB2 * vB2) / ((vB1 - vB2) / (G * 1.0));   /* átlagos fékteljesítmény (W) ~1 g-vel */
    var regKw = E.ev ? 0.8 * E.kwF * clamp((E.regen != null ? E.regen : 60) / 60, 0, 1.5) : E.hyb ? 30 : 0;
    m.regShare = clamp(regKw * 1000 / pBrk, 0, mode === 'palya' ? 0.35 : 0.85);
    var ff = fadeRun(c, mTot, m.bias, 'f', mode, m.regShare), fr = fadeRun(c, mTot, m.bias, 'r', mode, m.regShare);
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
    /* --- 4. rész: hajtáslánc. Vonóerő fokozatonként: F = T(n) · i · η / r, ahol n = v · i · 30 / (π · r) --- */
    var rW = GB.rW, c30 = GB.c30, etaA = GB.eta * DRV.eta, etaC = GB.etaC * DRV.etaC, ecu = c.ecu || {};
    m.etaDL = (E.ev ? E.eta * GB.etaC : etaA) * 100;                            /* villanyautó: akkutól a kerékig (inverter, motor, áttétel) ~85–92% */
    function roadF(v) { return qq(v) * cdaAt(v) + m.crr * mTot * G; }
    function fG(k, v) {                                                          /* vonóerő a k. fokozatban (N); −1 = itt nem használható */
      var i = GB.r[k], rpm = v * i * c30, re = rpm, mult = 1;
      if (rpm > E.redline + 1) return -1;
      if (k === 0) { if (GB.conv && rpm < GB.stall) { mult = 1 + 0.9 * (1 - rpm / GB.stall); re = GB.stall; } else if (rpm < GB.launch) re = GB.launch; }   /* kuplungcsúszás / nyomatékváltó-sokszorozás */
      else if (rpm < E.idle * 1.15) return -1;
      return Math.min(E.tq(re) + E.tqEM(re), GB.cap) * mult * i * etaA / rW;
    }
    function fCvt(v) {                                                           /* CVT: a motor a csúcsteljesítmény fordulatán, amíg az áttételi tartomány engedi */
      var vv = Math.max(v, 0.3), re = clamp(E.pRpm, vv * c30 * GB.hi, vv * c30 * GB.lo);
      if (re > E.redline + 1) return -1;
      var ratio = Math.min(GB.lo, re / (vv * c30)); if (re < GB.launch) { re = GB.launch; ratio = GB.lo; }
      return Math.min(E.tq(re) + E.tqEM(re), GB.cap) * ratio * etaA / rW;
    }
    var Pa = E.kw * 1000 * 0.92;
    function evK(v) { return GB.n > 1 && v * GB.r[0] * c30 > E.redline * 0.97 ? 1 : 0; }
    function fEV(v) { return Math.min(E.nm0 * GB.r[evK(v)] * 0.92 / rW, Pa / Math.max(v, 3)); }
    function fBest(v) {
      if (E.ev) return { f: fEV(v), k: evK(v) };
      if (GB.cvt) return { f: Math.max(0, fCvt(v)), k: 0 };
      var b = -1, kb = 0; for (var k = 0; k < GB.n; k++) { var f = fG(k, v); if (f > b) { b = f; kb = k; } }
      return { f: Math.max(0, b), k: kb };
    }
    m.fG = fG; m.fCvt = fCvt; m.fBest = fBest; m.roadF = roadF;
    /* --- végsebesség: villanyautó P·η = (½ρ·CdA·v² + Crr·m·g)·v; belsőégésű: fokozatonként ahol a vonóerő = menetellenállás (vagy a fordulathatár) --- */
    var lo = 10, hi = 150, vmx = 0, v; m.vgear = 0; m.vlimG = 'ell';
    if (E.ev) { var P = E.kw * 1000 * 0.9; for (var k = 0; k < 40; k++) { v = (lo + hi) / 2; if ((qq(v) * cdaAt(v) + m.crr * mTot * G) * v > P) hi = v; else lo = v; } vmx = lo; m.vgear = GB.n; }
    else if (GB.cvt) { for (v = 110; v > 5; v -= 0.25) if (fCvt(v) >= roadF(v)) break; vmx = v; m.vlimG = fCvt(v + 0.3) < 0 ? 'ford' : 'ell'; }
    else for (k = 0; k < GB.n; k++) {
      var vr = (E.redline - 1) / (GB.r[k] * c30);
      if (fG(k, vr) >= roadF(vr)) { if (vr > vmx) { vmx = vr; m.vgear = k + 1; m.vlimG = 'ford'; } continue; }
      for (v = vr; v > 3; v -= 0.25) if (fG(k, v) >= roadF(v)) { if (v > vmx) { vmx = v; m.vgear = k + 1; m.vlimG = 'ell'; } break; }
    }
    m.vmaxAero = vmx * 3.6; m.vlim = '';
    var vcap = 999;
    if (E.ev) { var vMot = E.redline / GB.r[GB.n - 1] / c30 * 3.6; vcap = Math.min(vMot, E.lim); m.vlimTxt = vMot < E.lim ? 'mot' : 'el'; }
    else if (mode === 'kozut') { vcap = 250; m.vlimTxt = 'el'; }
    if (vcap < m.vmaxAero) { m.vmax = vcap; m.vlim = m.vlimTxt; } else m.vmax = m.vmaxAero;
    lo = m.vmax / 3.6;
    /* forgó tömeg (kerék + gumi + tárcsa) a gyorsításnál „látszólagos tömegként” hat: m_eff = m + Σ 0,6·m_forgó */
    var rot = 2 * (wheelM + tireM + discMass(c.f).total) + 2 * (wheelM + tireM + discMass(c.r).total);
    m.meff = mTot * 1.04 + 0.6 * rot;
    /* hajtott tengely: gyorsításkor a súly hátra tolódik, ΔF/(m·g) ≈ (a/g)·h/L – a tengelytáv (1. rész) is számít */
    m.drive = DRV.id;
    var wt = 0.28 * (m.h / 1000) / L; m.wt = wt;
    /* a tapadási határon a súlyátadás a valódi gyorsulással nő: hátsókerekes a = μ(1−φ)/(1 − μ·h/L), elsőkerekes a = μφ/(1 + μ·h/L) */
    var hL = (m.h / 1000) / L, aRw = muLong * (1 - m.wf) / Math.max(0.3, 1 - muLong * hL), aFw = muLong * m.wf / (1 + muLong * hL);
    var dShare = m.drive === 'awd' ? 0.98 : m.drive === 'awdk' ? 0.94 : m.drive === 'rwd' ? Math.min(0.98, 1 - m.wf + aRw * hL) : m.wf - aFw * hL;
    /* hátsó- és összkerékhajtásnál a hajtott hátsó gumi egyenesben, optimális csúszással (~10%) kicsit többet ad, mint fékezéskor ABS-sel (×1,12);
     * elsőkerekesnél a kormányzott, gyorsításkor tehermentesülő első kerék ezt nem tudja kihasználni (nyomatékkormányzás) */
    var drive = mTot * G * dShare * muLong * (m.drive === 'fwd' ? 1 : 1.12), TCx = byId(TCS, ecu.tc), awdF = m.drive === 'awd' || m.drive === 'awdk';
    var tracS = drive * LD.fS * TCx.fS, tracL = drive * (awdF ? Math.min(1, LD.fL + 0.06) : LD.fL) * TCx.fL;   /* egyenesben / kanyarból kigyorsítva (differenciálmű, kipörgésgátló) */
    m.tracLim = drive; m.tracS = tracS;
    function accel(v, tr) { return (Math.min(fBest(v).f, tr || tracL) - roadF(v)) / m.meff; }
    /* gyorsítás időlépésekkel (dt = 0,01 s): felvált, ahol a következő fokozat vonóereje már nagyobb (vagy a fordulathatárnál); közben tsh ideig nincs vonóerő */
    function run(v0, v1, o) {
      var t = 0, vv = Math.max(0.3, v0), k = o.k || 0, sh = o.sh || 0, dt = 0.01, ns = 0, tTr = 0;
      while (vv < v1 && t < 60) {
        var F, inSh = sh > 0;
        if (inSh) { F = 0; sh -= dt; }
        else if (E.ev) { var b = fBest(vv); if (b.k > k) { k = b.k; sh = GB.tsh; ns++; continue; } F = b.f; }
        else if (GB.cvt) F = Math.max(0, fCvt(vv));
        else if (o.fixed) F = Math.max(0, fG(k, vv));
        else { var fc = fG(k, vv), fn = k < GB.n - 1 ? fG(k + 1, vv) : -1; if (fn >= 0 && (fc < 0 || fn >= fc)) { k++; sh = GB.tsh; ns++; continue; } F = Math.max(0, fc); }
        var a = (Math.min(F, o.tr) - roadF(vv)) / m.meff;
        if (F > o.tr) tTr += dt;                                                    /* a motor többet tudna, a hajtott kerék kipörögne */
        if (a <= 0 && !inSh) return { t: 99, n: ns, tr: tTr };
        vv += a * dt; t += dt;
      }
      return { t: t, n: ns, tr: tTr };
    }
    var r0 = run(0, v100, { tr: tracS });
    /* tapadáskorlátos-e a gyorsulás: tapadási határ nélkül mennyivel lenne gyorsabb (ha ≥ 1 s és ≥ 25%, kiírjuk az okát) */
    m.accFree = r0.tr > 0.3 ? run(0, v100, { tr: 1e9 }).t : r0.t; m.accTrac = r0.t - m.accFree >= 1 && r0.t > 1.25 * m.accFree;
    m.acc = r0.t + (E.ev ? E.shift : 0) + (ecu.launch === 'be' ? Math.min(E.lag, 0.05) : E.lag); m.nShift = r0.n;   /* + turbólyuk (rajtautomatikával előre felépül a töltőnyomás) */
    /* rugalmasság 80 → 120 km/h: kézi / versenyváltónál a legfelső fokozatban, automatánál visszaváltással (kickdown) */
    var kd = E.ev || !(GB.B.id === 'kezi' || GB.B.id === 'szekv');
    var r8 = kd ? run(80 / 3.6, 120 / 3.6, { k: fBest(80 / 3.6).k, sh: E.ev || GB.cvt ? 0 : GB.tsh, tr: tracS }) : run(80 / 3.6, 120 / 3.6, { k: GB.n - 1, fixed: true, tr: tracS });
    m.el80 = r8.t; m.el80kd = kd;
    m.gstep = E.ev || GB.cvt || GB.n < 2 ? null : Math.max.apply(null, GB.r.slice(1).map(function (r, k) { return E.redline * (1 - r / GB.r[k]); }));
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
    /* előre-számolás: gyorsítás a kanyar után, a felváltások idejével (tsh) */
    var gk = fBest(vel[0]).k, gsh = 0, shiftOn = !E.ev && !GB.cvt && GB.tsh > 0;
    function accLap(v, want) {
      if (!shiftOn) return accel(v);
      if (gsh > 0) { gsh -= ds / Math.max(v, 3); return -roadF(v) / m.meff; }
      /* fokozatválasztás hiszterézissel: lefelé (ingyen) ha a motor túl lassan forog, vagy az alacsonyabb fokozat sokkal erősebb; felfelé (tsh idő) ha a következő már erősebb vagy a fordulathatárnál */
      var fc = fG(gk, v);
      while (gk > 0 && (fc < 0 ? v * GB.r[gk] * c30 < E.redline : fG(gk - 1, v) > 1.15 * fc)) { gk--; fc = fG(gk, v); }
      while (fc < 0 && gk < GB.n - 1 && v * GB.r[gk] * c30 >= E.redline) { gk++; fc = fG(gk, v); }   /* (pl. a kör elején) */
      if (gk < GB.n - 1) { var fn = fG(gk + 1, v); if (fn >= 0 && (fc < 0 || fn >= fc)) { gk++; if (want) { gsh = GB.tsh - ds / Math.max(v, 3); return -roadF(v) / m.meff; } fc = fn; } }
      return (Math.min(Math.max(0, fc), tracL) - roadF(v)) / m.meff;
    }
    for (var i = 0; i < N - 1; i++) vel[i + 1] = Math.min(lim[i + 1], Math.sqrt(Math.max(0, vel[i] * vel[i] + 2 * accLap(vel[i], vel[i] < Math.min(lim[i + 1], lo) - 0.05) * ds)), lo);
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
      if (E.ev) return (Pw / (eta * (vk >= 100 ? GB.etaC : 1)) + 0.5 + (heat || 0)) * 1000 * 100000 / v / 3.6e6;
      var f = iceFuelKw(E, Pw / etaC + PACC, cruiseOp(vk, Pw).rpm) * (E.hyb && vk <= 60 ? 0.8 : 1);
      return f * 1000 * 100000 / v / lhv;
    }
    /* állandó sebességnél: a legmagasabb fokozat, amelyben a motor még bírja (≤ 80% terhelés); CVT: a legalacsonyabb ilyen fordulat */
    function cruiseOp(vk, Pw) {
      var v = vk / 3.6, minR = E.dz ? 1150 : 1250, need = Pw / etaC + PACC;
      if (E.ev) return { rpm: v * GB.r[GB.n - 1] * c30, k: GB.n - 1 };
      if (GB.cvt) { for (var r = Math.max(minR, v * c30 * GB.hi); r < E.redline; r += 50) { if (r / (v * c30) > GB.lo) break; if (E.kwAt(r) * 0.7 >= need) return { rpm: r, k: 0 }; } return { rpm: Math.max(minR, v * c30 * GB.hi), k: 0 }; }
      for (var k = GB.n - 1; k >= 0; k--) { var rp = v * GB.r[k] * c30; if (rp < minR || rp > E.redline) continue; if (E.kwAt(rp) * 0.8 >= need) return { rpm: rp, k: k }; }
      return { rpm: Math.max(minR, v * GB.r[0] * c30), k: 0 };
    }
    m.cruiseOp = cruiseOp;
    var rec = Math.min(0.75, 0.65 * Math.sqrt((E.regen != null ? E.regen : 60) / 60));   /* villanyautó: a mozgási energia visszatöltött része (5. rész: rekuperáció) */
    function city(heat) {                                                      /* városi ciklus: km-enként 3 gyorsítás 0→50, átlag 30 km/h, 40 s állás */
      var vc = 50 / 3.6, Ek = 3 * 0.5 * m.meff * vc * vc, Er = (m.crr * mTot * G + qq(8.3) * 1.3 * m.cda) * 1000, tD = 120, tI = 40, J;
      if (E.ev) return ((Ek * (1 - rec) + Er) / eta / 0.97 + (0.5 + (heat || 0)) * 1000 * (tD + tI)) * 100 / 3.6e6;   /* 65% visszatöltés */
      if (E.hyb) J = iceFuelKw(E, (Ek * 0.5 + Er) / 0.92 / tD / 1000 + PACC, 1800) * 1000 * tD * 0.85;              /* 50% visszatöltés, állva leáll */
      else J = iceFuelKw(E, (Ek + Er) / (GB.etaCity * DRV.etaC) / tD / 1000 + PACC, GB.cityRpm) * 1000 * tD + iceFuelKw(E, PACC + (GB.conv ? 0.6 : 0), E.idle) * 1000 * tI * 0.5; /* start-stop: az állás felében leáll; nyomatékváltó D-ben: +0,6 kW */
      return J * 100 / lhv;
    }
    m.eu = E.ev ? 'kWh' : 'l';
    var PDL = byId(PEDALS, ecu.pedal);                                          /* gázpedál-görbe: csak a vezetési stílusra (érzetre) hat */
    m.fuel50 = cruise(50); m.fuel90 = cruise(90); m.fuel130 = cruise(130); m.fuelCity = city() * PDL.city;
    /* vegyes: 30% város, 40% országút (~90 km/h, előzésekkel), 30% autópálya (130 km/h) */
    /* erős autóval a valós vezetés dinamikusabb (erősebb gyorsítások, előzések, gyakrabban teljes gáz): 100 W/kg fölött országúton és
     * autópályán legfeljebb +35% (300 W/kg-nál) – így egy ~500 LE-s turbó V8 vegyes fogyasztása ~11 l/100 km, a valós ~11–14 l nagyságrendjében */
    m.dynF = 1 + 0.35 * clamp((E.kw * 1000 / m.mass - 100) / 200, 0, 1);
    m.fuel = 0.3 * m.fuelCity + (0.4 * m.fuel90 * 1.12 + 0.3 * m.fuel130 * 1.04) * PDL.road * m.dynF;
    m.rpm130 = GB.cvt ? cruiseOp(130, roadF(130 / 3.6) * 130 / 3.6 / 1000).rpm : 130 / 3.6 * GB.r[GB.n - 1] * c30;   /* a legfelső fokozatban */
    m.rpm130use = cruiseOp(130, roadF(130 / 3.6) * 130 / 3.6 / 1000).rpm;
    var price1 = E.ev ? FUEL.e.ft * 1.1 : E.fuel === 'b' ? byId(OCTS, ecu.oct).ft : FUEL[E.fuel].ft;   /* villanyautó: +10% töltési veszteség; benzin: az oktánszám szerint */
    m.price1 = price1;
    m.cCity = m.fuelCity * price1; m.c130 = m.fuel130 * price1; m.c100 = m.fuel * price1;
    m.cost = m.fuel / 100 * KM_YEAR * price1;
    m.co2 = E.ev ? 0 : m.fuel * FUEL[E.fuel].co2 * 10;                         /* g/km = l/100 km · kg/l · 10 */
    m.co2grid = E.ev ? m.fuel * 1.1 * FUEL.e.grid / 100 : null;
    /* egy pályakör energiája: hajtó munka / hatásfok (teljes terhelésen a motor hatásfoka jobb, a hajtásláncé ~92%) */
    m.lapE = E.ev ? (eW / 0.9 - eB * 0.25 * 0.85) / 3.6e6 : eW / etaA / (eta * 0.82 * E.ecu.emAt(0.8 * E.redline, 1)) / lhv;
    m.dbPass = E.db;
    if (E.ev) {
      var heat = 4.0 / E.H.cop;                                                /* −5 °C: ~4 kW fűtési igény, hőszivattyúval COP-szor kevesebb áram */
      var wint = (0.5 * city(heat) + 0.5 * cruise(90, heat)) * 1.1;            /* hideg gumi, sűrűbb levegő, akkufűtés: +10% */
      m.fuelWinter = wint;
      m.rC = E.usable / m.fuelCity * 100; m.rH = E.usable / m.fuel130 * 100; m.rW = E.usable * E.CE.cold / wint * 100; m.rMix = E.usable / m.fuel * 100;
      m.chg = E.chg; m.evLaps = E.usable / m.lapE;
      /* pályán: az akku és a motor melegszik (veszteség ~ 8% + 3%·C-szám), a hűtés ~4 kW-ot visz el; 50 °C fölött a vezérlés visszaveszi a teljesítményt */
      var Pb = m.lapE * 3.6e6 / lap, Cr = Pb / 1000 / c.bat, Q = (0.08 + 0.03 * Cr) * (1 + 2 * Math.max(0, E.evp - 1)) * m.lapE * 3.6e6 - 4000 * lap;   /* 5. rész: 100% fölötti teljesítménykorlát → több hő */
      var Cth = E.packM * 900 * 0.3 + E.MO.units.length * E.MT.m * 450, Tb = 35, pf = 1, dl = null;
      for (var lp = 1; lp <= 10; lp++) { Tb += Q * pf / Cth; if (Tb > E.batT) { if (dl == null) dl = lp; pf = Math.max(0.5, 1 - (Tb - E.batT) / 15 * 0.5); } if (lp === 5) m.avail5 = pf * 100; }
      m.derateLap = dl; m.batT5 = 35 + 5 * Q / Cth;
    }
    /* --- fordulókör: D = 2·(L / sin δ + nyomtáv/2); a nagy felni / széles gumi / távtartó kisebb kormányszöget enged --- */
    var dl = 37 - 0.8 * Math.max(0, c.rim - 16) - 0.05 * c.spacer;
    m.turn = 2 * (L / Math.sin(dl * Math.PI / 180) + m.track / 2);
    /* --- kényelem (0–10) és zaj (dB, 100 km/h, utastér) --- */
    var cf = B.cf + 0.025 * (ts.sw - 95) - 0.08 * Math.max(0, m.unspr - 42) - (TI.id === 'felslick' ? 1 : TI.id === 'slick' ? 1.5 : 0) -
      (c.chassis === 'cso' ? 2 : c.chassis === 'szen' ? 0.5 : 0) - (c.cage === 'ketrec' ? 1 : c.cage === 'kered' ? 0.3 : 0) - Math.max(0, (B.ride - c.ride) / 30) - (PD.id === 'verseny' ? 0.3 : 0) +
      (E.ev ? 0.4 : (E.L.bal - 5) * 0.08 - (E.dz ? 0.2 : 0)) +
      (E.ev ? 0 : GB.B.id === 'auto' || GB.B.id === 'dct' || GB.B.id === 'cvt' ? 0.3 : GB.B.id === 'szekv' ? -1 : GB.n === 4 ? -0.2 : 0);   /* 4. rész: kuplungpedál nélkül kényelmesebb, a versenyváltó rángat */                  /* motor: rezgés (kiegyensúlyozottság), dízel-zörgés; villany: néma, rezgésmentes */
    m.comfort = clamp(cf, 0, 10);
    m.noise = 67 + TI.nz + 0.2 * (c.rim - 16) + (c.under === 'nyitott' ? 1 : c.under === 'teljes' ? -0.5 : 0) + (c.chassis === 'cso' ? 5 : c.chassis === 'szen' ? 2 : c.chassis === 'alu' ? 0.5 : 0) +
      (c.panels === 'komp' ? 1 : 0) + (c.cage === 'ketrec' ? 1 : 0) + (B.id === 'roadster' ? 3 : 0) + (B.id === 'suv' ? 0.5 : 0) +
      (E.ev ? -2 : E.dz ? 1 : 0) + (c.exh === 'sport' ? 1 : c.exh === 'verseny' ? 4 : 0) + (c.mirror === 'kamera' ? -0.5 : c.mirror === 'kicsi' ? -0.3 : 0) + (c.wing === 'allithato' ? 0.5 : 0) +
      (E.ev ? 0 : 3 * Math.log(Math.max(800, m.rpm130 * 100 / 130) / 2180) / Math.LN2 + (GB.B.id === 'szekv' ? 3 : 0)) + (awdF ? 0.3 : 0);   /* motorfordulat 100 km/h-n: +3 dB / kétszeres fordulat; egyenes fogazású versenyváltó fütyül */
    /* --- kopás és szerviz (Ft / 10 000 km): alkatrész + munkadíj, osztva az élettartammal --- */
    var trk = mode === 'palya'; m.trk = trk;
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
      var life = PD.life * (rear ? 1.7 : 1) * (pc.pa / 55) * (trk ? (b.mat === 'vas' ? PD.tf : b.mat === 'cc' ? 0.2 : 0.5) : (E.ev ? 1 + 1.2 * Math.min(1.5, E.regen / 60) : E.hyb ? 1.6 : 1)); /* közúton a visszatöltő fékezés kíméli a betétet */
      if (pk > fw.hi) life *= 0.5;                                              /* hőablak fölött gyorsan ég a betét */
      var dLife;
      if (b.mat === 'vas') dLife = (b.type === 'tomor' ? 70000 : b.type === 'perf' ? 55000 : 80000) / PD.dw * (rear ? 1.5 : 1) * (trk ? 0.06 : 1);
      else if (b.mat === 'cc') dLife = (trk ? 30000 : 200000);
      else dLife = trk ? 3000 : 6000;                                           /* szén-szén: oxidáció */
      var padP = b.mat === 'vas' ? PD.p : b.mat === 'cc' ? 180000 : 350000;
      var discP = b.mat === 'vas' ? 32000 * (b.type === 'tomor' ? 0.7 : b.type === 'perf' ? 1.7 : 1) * sq(b.d / 280) : (b.mat === 'cc' ? 3000000 : 4500000) * sq(b.d / 350);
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
        (E.P.boost ? 8000 * (trk ? 6 : 1) : 0) + (E.dz ? 3600 + (c.use === 'varos' && !trk ? 32000 : 8000) : 0) +
        (E.hyb ? 6000 : 0) + (c.oil === 'szaraz' ? 8000 : 0) + (c.exh !== 'gyari' ? 2000 : 0) + (trk ? E.kw * 120 : 0);
    }
    m.svcEng = svcE + AE.svc;
    /* --- 4. rész: váltóolaj, kuplung, differenciálmű (Ft / 10 000 km) --- */
    var svD = 0, gbOver = E.ev ? 0 : Math.max(0, Math.min(E.nm, GB.cap) / GB.tq - 1);
    m.clutch = null;
    if (E.ev) svD = GB.B.id === 'red2' ? 2500 : 600;
    else {
      svD = GB.oil[1] / (GB.oil[0] / (trk ? 5 : 1)) * 10000;
      if (GB.B.kup && !E.hyb) {
        var clF = clamp(Math.pow(GB.tq / Math.max(1, E.nm), 1.2), 0.35, 1.3) * Math.pow(GB.rf, 0.9) * (ecu.launch === 'be' ? (trk ? 0.75 : 0.85) : 1);   /* rövid áttétel: kevesebb csúsztatás induláskor */
        m.clutch = GB.B.kup * (trk ? 0.1 : 1) * clF;
        svD += (GB.B.kupP + GB.B.kupH * LABOR * (awdF ? 1.3 : 1)) / m.clutch * 10000;
      }
      if (GB.B.rebuild) svD += GB.B.rebuild[1] / (GB.B.rebuild[0] * (trk ? 1 : 5)) * 10000;
      svD *= 1 + 1.5 * gbOver;
    }
    svD += (LD.id === 'lsd' ? 3000 : LD.id === 'elektr' ? 5000 : 0) + (awdF ? 9000 : 0);
    m.svcDL = svD; m.gbOver = gbOver;
    m.service = wear.tire + m.wF.cost + m.wR.cost + misc + m.svcEng + m.svcDL;
    m.serviceTire = wear.tire;
    m.perDay = m.service / 10000 * 250;                                         /* pályanap ≈ 250 km */
    /* --- összár --- */
    function brakePrice(b) {
      if (b.type === 'dob') return 2 * 26000 * sq(b.d / 228) + 2 * 25000;
      var discP = b.mat === 'vas' ? 32000 * (b.type === 'tomor' ? 0.7 : b.type === 'perf' ? 1.7 : 1) * sq(b.d / 280) : (b.mat === 'cc' ? 3000000 : 4500000) * sq(b.d / 350);
      return discP + 2 * PISTONS[b.pist].p + (b.mat === 'vas' ? PD.p : 200000);
    }
    m.price = B.price + CH.price + PN.price + U.price + CG.price + 30000 * (c.wb - B.wb) +
      4 * W.p17 * (1 + 0.12 * (c.rim - 17)) + 4 * tirePrice() + brakePrice(c.f) + brakePrice(c.r) + (c.hb === 'kulon' ? HB.price : 0) + (c.spacer ? 60000 : 0) +
      (E.price - BS.price) + AE.p + (m.rebuild ? 1500000 : 0) + GB.p + DRV.p + LD.p;   /* + váltó, hajtás, differenciálmű felára (4. rész) */                 /* motor-felár a gyári alapmotorhoz képest, aero elemek, motortér-átépítés */
    m.fix = CH.fix * (c.panels === 'alu' ? 1.3 : c.panels === 'komp' ? 0.85 : 1);
    m.ts = ts;
    m.maxF = maxBrake(c, c.f); m.maxR = maxBrake(c, c.r);
    m.brakeNoFit = c.f.d > m.maxF || c.r.d > m.maxR;                            /* a fék nem fér be a felnibe: a fékmutatók érvénytelenek (nem számolunk „jobb” értéket) */
    m.hbOk = c.hb === 'kulon' || (c.hb === 'integr' && (c.r.type === 'dob' || c.r.pist <= 2));
    /* hűtés pályán: a hőigény ~ teljesítmény, a gyári hűtő a motorhoz méretezett (0,6 + 0,4·P/110); a nyílás mérete szoroz */
    m.heat = E.ev ? 0 : E.cool / (130 * AE.cool * (0.6 + 0.4 * E.cool / 110));
    m.clear = c.ride - (c.front === 'splitter' || c.front === 'canard' ? 25 : c.front === 'ajak' ? 10 : 0) - (c.diff === 'verseny' ? 10 : 0);
    /* --- mennyire illik a használathoz (0–100, súlyozott pontszám) --- */
    function lin(x, bad, good) { return clamp((x - bad) / (good - bad), 0, 1) * 100; }
    m.fit = {
      varos: 0.3 * lin(m.cCity, 4500, 1200) + 0.2 * lin(m.price, 25e6, 7e6) + 0.15 * lin(m.turn, 12.5, 9.5) + 0.15 * lin(m.comfort, 3, 8) + 0.2 * lin(m.clear, 70, 140),
      autopalya: 0.35 * lin(m.c130, 7000, 2000) + 0.2 * lin(-m.ost130, -0.025, 0.01) + 0.15 * lin(m.noise, 72, 63) + 0.15 * lin(m.comfort, 3, 8) + 0.15 * lin(m.vmax, 150, 210),
      palya: 0.4 * lin(m.lap, 92, 74) + 0.15 * lin(m.vcF, 125, 165) + 0.2 * (m.brakeNoFit ? 0 : lin(m.stopH, 45, 30)) + 0.1 * lin(-Math.abs(m.ost200 + 0.01), -0.06, 0) +
        0.15 * (E.ev ? (m.derateLap && m.derateLap <= 3 ? 30 : m.derateLap && m.derateLap <= 6 ? 65 : 100) : m.heat > 1 ? 30 : 100)
    };
    m.score = m.fit[c.use] != null ? m.fit[c.use] : m.fit.varos;
    risks(c, mode, m);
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

  /* ---------- 5. rész: kockázatmérő (0–100; becslés) és élettartam ----------
   * élettartam ~ (nyomaték_gyári / nyomaték)³ · (fordulathatár_gyári / fordulathatár)² – a mechanikai terhelés hatványaival nő a kopás */
  function risks(c, mode, m) {
    var E = m.E, Z = E.ecu, r = { knock: 0, heat: 0, life: 0, emis: 0 };
    if (E.ev) {
      r.heat = clamp((E.evp - 1) * 300 + (E.batT - 50) * 7 + (m.derateLap && m.derateLap <= 6 ? 20 : 0), 0, 100);
      m.lifePct = clamp(100 / (1 + 3 * Math.max(0, E.evp - 1) + 0.07 * Math.max(0, E.batT - 50)), 20, 100);
    } else {
      if (!E.dz) r.knock = Z.kn ? clamp(55 + 10 * Z.ksev + 3 * Z.kn, 0, 100) : clamp((3 - Z.kmin) / 3 * 45, 0, 45);
      var egtO = Math.max(0, Z.egtMax - Math.max(Z.egtFMax, 900));
      r.heat = clamp(egtO / 1.6 + Z.lean * 600 + Z.tover * 80 + Math.max(0, E.redline - E.rlBase) / 20, 0, 100);
      var tqR = Math.max(1, E.nm / E.nmF), rv = Math.max(1, E.redline / E.rlBase);
      m.lifePct = clamp(100 / (Math.pow(tqR, 3) * rv * rv * (1 + 0.3 * Z.ksev) * (1 + 4 * Z.lean) * (1 + egtO / 250)), 5, 100);   /* a gyári térképpel 100%; a váltó túlterhelése a váltót koptatja (4. rész), nem a motort */
      r.emis = E.dz ? clamp(Math.max(0, Z.soot) * 400 + Math.max(0, Z.nox) * 6, 0, 100)
        : clamp(Z.emis * 700 + Z.rich * 150 + (c.ecu && c.ecu.oct === 'verseny' ? 30 : 0), 0, 100);
    }
    r.life = clamp(100 - m.lifePct, 0, 100);
    m.risk = r; m.egt = E.ev ? null : Z.egtMax; m.kmarg = E.ev || E.dz ? null : Z.kmin;
  }
  /* ---------- 4–5. rész szabályai (általános, óvatos megfogalmazás) ---------- */
  function rules45(c, mode, m, add) {
    var road = mode === 'kozut', E = m.E, GB = m.GB, Z = E.ecu, ecu = c.ecu || {}, gn = GB.B.n;
    if (!E.ev) {
      if (m.gbOver > 0.3) add('fail', T('💥 A(z) {g} tartósan kb. {t} Nm-t bír, a motor {n} Nm-et ad: a váltó (kuplung, fogaskerekek) hamar tönkremegy – erősebb váltó vagy kisebb nyomaték kell.', { g: gn, t: Math.round(GB.tq), n: Math.round(E.nm) }));
      else if (m.gbOver > 0) add('warn', T('⚠️ A(z) {g} kb. {t} Nm-re méretezett, a motor {n} Nm-et ad: gyorsabban kopik a kuplung és a váltó.', { g: gn, t: Math.round(GB.tq), n: Math.round(E.nm) }));
      if (GB.cap < E.nm) add('info', T('➰ A CVT legfeljebb kb. {t} Nm-t bír: a vezérlés ennél többet nem enged át (a motor nyomatékát levágja).', { t: Math.round(GB.cap) }));
      if (GB.B.id === 'szekv' && road) add('warn', T('🏁 Szekvenciális versenyváltó közúton: hangos, rángat, alacsony fordulaton nehéz finoman indulni, és néhány ezer km-enként felújítás kell – ez pályára való.'));
      if (!road && (GB.B.id === 'auto' || GB.B.id === 'cvt') && !E.hyb) add('warn', T('🌡️ {g} pályán: tartós teljes terhelésnél a váltóolaj túlmelegszik – külön olajhűtő kell, a vezérlés teljesítményt vehet vissza.', { g: gn }));
      if (!road && GB.B.id === 'kezi' && GB.n < 5) add('info', T('🔢 4 fokozat pályán: nagy fordulatugrás váltáskor, a motor kiesik a csúcsteljesítmény környékéről.'));
      if (m.vlimG === 'ford' && m.vmaxAero < (road ? 250 : 999) && !GB.cvt) add('info', T('⏱️ A végsebességet a fordulathatár korlátozza ({g}. fokozatban): hosszabb áttétellel (vagy több fokozattal) gyorsabb lehetne.', { g: m.vgear }));
      else if (m.vgear && m.vgear < GB.n && !GB.cvt) add('info', T('🛣️ A legnagyobb sebességet a(z) {g}. fokozatban éri el; a legfelső fokozat „takarékossági” (overdrive): alacsony fordulat, de abban már nem gyorsul tovább.', { g: m.vgear }));
      if (road && m.rpm130 > 3600) add('warn', T('🔊 130 km/h-n a legfelső fokozatban {r}/perc: zajos, többet fogyaszt, a motor jobban kopik – hosszabb áttétel vagy több fokozat kellene.', { r: Math.round(m.rpm130 / 50) * 50 }));
      if (m.accTrac) add('info', T('🛞 A gyorsulást a tapadás korlátozza: a hajtott kerekek kipörögnek, a motor többet tudna (tapadási határ nélkül 0→100 kb. {t} s lenne). Segít: összkerékhajtás, hátsókerék-hajtás jobb súlyelosztással, önzáró, szélesebb vagy tapadósabb gumi.', { t: num(m.accFree, 1) }));
      if (m.drive === 'fwd' && c.ldiff === 'nyitott' && E.nm > 330) add('info', T('🛞 Erős elsőkerekes autó nyitott differenciálművel: kanyarból kigyorsítva a belső kerék kipörög – önzáró (LSD) sokat segít.'));
    }
    if (ecu.prof === 'palya' && road) add('fail', T('⛔ „Pálya” motorvezérlő-profil közúti autón: ez a beállítás csak pályára való (a teljesítmény, a kibocsátás és a zaj eltér a jóváhagyott közúti adatoktól) – így közúton nem használható, forgalomba nem helyezhető. Közútra a gyári, a takarékos vagy a mérsékelt sport profil való.'));
    if (ecu.launch === 'be' && road) add('info', T('🚦 Rajtautomatika közúton: a gyakori teljes gázas rajt a kuplungot, a féltengelyeket és a gumit gyorsan koptatja.'));
    if (ecu.tc === 'ki' && road) add('warn', T('⚠️ Kikapcsolt kipörgésgátló közúton: vizes, havas úton könnyen kipörög, megcsúszik az autó.'));
    if (E.ev) {
      if (E.evp > 1 && road) add('warn', T('📝 A villanyautó teljesítményének növelése a műszaki adatok módosítása: közúton általában be kell jelenteni, a garancia és a biztosítás szempontjából is számít.'));
      if (E.evp > 1) add('warn', T('🌡️ 100% fölötti teljesítménykorlát: a motor, az inverter és az akku jobban melegszik – pályán hamarabb visszaszabályoz.'));
      if (E.batT > 55) add('warn', T('🔋 {t} °C-os akku-hőhatár: tovább megy teljes erővel, de a magas hőmérséklet gyorsítja az akku öregedését.', { t: E.batT }));
      return;
    }
    if (Z.kn) add(Z.ksev > 4 ? 'fail' : 'warn', T('💥 Kopogás {n} cellában (legfeljebb {d}°-kal a határ fölött): a kopogásérzékelő visszaveszi az előgyújtást – a teljesítmény nem nő, sőt csökken; ismétlődő erős kopogás dugattyút, hengerfejtömítést tör.', { n: Z.kn, d: num(Z.ksev, 1) }));
    if (Z.lean > 0.005) add('warn', T('🔥 Szegény keverék teljes terhelésen (λ > 0,95): nincs „hűtő” üzemanyag-többlet, a dugattyú és a szelepek túlmelegedhetnek.'));
    if (Z.egtMax > Math.max(950, Z.egtFMax + 40)) add('warn', T('🌡️ Kb. {t} °C kipufogógáz-hőmérséklet: a turbina, a kipufogószelepek és a katalizátor élettartama gyorsan csökken.', { t: Math.round(Z.egtMax / 10) * 10 }));
    if (Z.tover > 0.01) add('warn', T('🌀 A kért töltőnyomást a turbó nem tudja előállítani (a kompresszor határán túl van): csak a hő és a fordulat nő.'));
    if (Z.smokeLim) add('info', T('💨 A füstkorlát levágja a befecskendezett mennyiséget: kevés a levegő ennyi gázolajhoz (több töltőnyomás kellene).'));
    if (E.dz && Z.soot > 0.08) add(road ? 'warn' : 'info', T('💨 Füstös beállítás (λ ≈ {l}): sok korom, a részecskeszűrő gyorsan telítődik.', { l: num(Z.lmin, 2) }));
    if (ecu.oct === 'verseny' && road) add('warn', T('⛽ Versenybenzin közúton: nem közúti szabványú üzemanyag (az ólmos fajta a katalizátort, lambdaszondát is tönkreteszi), és nagyon drága.'));
    if (Z.mod) {
      if (road) {
        add('warn', T('📝 Módosított motorvezérlés: a teljesítmény (és a kibocsátás) változása a műszaki adatok módosítása – közúton általában be kell jelenteni, vizsgáltatni; a gyári garancia elveszhet, a biztosítónak is jelezni kell.'));
        if (m.risk.emis >= 30) add('fail', T('⛔ Ez a beállítás rontja a kibocsátást (részterhelésen nem λ ≈ 1, vagy sok korom / NOx). Közúton tilos a kibocsátás-csökkentő rendszerek (katalizátor, részecskeszűrő, EGR, AdBlue) kiiktatása vagy működésük rontása.'));
      } else add('info', T('🏁 Pályán: több teljesítmény = több hő. Figyelni kell a hűtést (víz, olaj, töltőlevegő), és rövidebb a motor, a turbó és a váltó élettartama – rendszeres ellenőrzés kell.'));
    }
    if (m.lifePct < 50) add('warn', T('⏳ A motor várható élettartama kb. a gyári {p}%-a: ekkora terhelésnél gyakoribb felújítás kell.', { p: Math.round(m.lifePct) }));
  }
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
      if (!m.hbOk && c.hb === 'integr') add('fail', T('⛔ Nincs működő rögzítőfék (kézifék): a 4–6 dugattyús fix nyeregben általában nincs kézifék-mechanika, külön egység kell.'));
      if (c.hb === 'nincs') add('fail', T('⛔ Közúti autóban kötelező a működő rögzítőfék.'));
      if (c.f.mat === 'szsz' || c.r.mat === 'szsz') add('fail', T('⛔ Szén-szén fék: hidegen alig fog, közúti jóváhagyása általában nincs – utcán veszélyes.'));
      if (c.chassis === 'szen') add('warn', T('🧪 Szénszálas monocoque közúti autóban: egyedi gyártásnál az ütközési (töréstesztes) megfelelőség igazolása és az egyedi forgalomba helyezés nehéz és drága; sérülés után csak gyártói szakműhely vizsgálhatja (ultrahang), gyakran csak cserélhető.'));
      if (c.chassis === 'cso') add('fail', T('⛔ Csővázas, egyedi építésű váz: nincs gyűrődő zónája, az ütközésvédelmi követelményeket ebben a formában nem teljesíti – így forgalomba nem helyezhető.'));
      if (c.spacer > 25) add('fail', T('⛔ Kilógó kerék: {s} mm-es nyomtávszélesítésnél a kerék valószínűleg kilóg a sárvédő alól – közúton a futófelületet a sárvédőnek takarnia kell.', { s: c.spacer }));
      if (c.ride < 90) add('fail', T('⛔ Túl alacsony hasmagasság ({r} mm): fekvőrendőrön, kátyún felül, a műszaki vizsgán valószínűleg gond lesz. (A 90 mm itt becsült határ, nem jogszabályi szám.)', { r: c.ride }));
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
      if (c.cage === 'nincs' && B.id === 'roadster') add('fail', T('⛔ Nyitott autó borulásvédelem nélkül pályán: sok rendezvényen nem engedik rajthoz.'));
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
    rules45(c, mode, m, add);
    return R;
  }

  /* ---------- 2–3. rész szabályai (általános, óvatos megfogalmazás; konkrét jogszabályi számok nélkül) ---------- */
  function rules23(c, mode, m, add) {
    var road = mode === 'kozut', E = m.E, AE = m.AE, kmh = function (x) { return Math.round(x); };
    /* aerodinamika */
    if (m.ost200 > 0.035) add('warn', T('🌬️ Nagy sebességnél túlkormányzott: elöl sokkal több a leszorítóerő, mint hátul – gyors kanyarban, fékezéskor a far könnyen kicsúszik. Tegyél hátra szárnyat / spoilert, vagy vegyél vissza elöl.'));
    if (m.ost200 < -0.09) add('warn', T('🌬️ Nagy sebességnél erősen alulkormányzott: hátul sokkal több a leszorítás – az autó stabil, de gyors kanyarban „tolja az orrát”. Kisebb szárnyszög vagy több első leszorítás kell.'));
    if (c.wing === 'allithato' && c.wingAng > 12) add('info', T('📐 {a}°-os szárnyszög: 12° fölött az áramlás leválik a szárnyról (átesés) – a leszorítás már nem nő, inkább csökken, a légellenállás viszont ugrik. Állítsd vissza 12° alá!', { a: c.wingAng }));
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
    if (!E.ev && E.L.tr === 'nem' && m.drive !== 'fwd') add('info', T('↕️ A(z) {l} motort hosszában szokás beépíteni: többnyire hátsó- vagy összkerékhajtás jár hozzá, de hosszmotoros elsőkerék-hajtás is létezik (a hajtást a 4. részben választhatod).', { l: E.L.n }));
    if (!E.ev && E.L.tr === 'nem' && m.drive === 'fwd') add('info', T('⬆️ Hosszmotor elsőkerék-hajtással: létezik ilyen megoldás (a motor az első tengely előtt, a váltó mögötte), de az orr nehéz lesz, és gyorsításkor kevés a tapadás elöl.'));
    if (!E.ev && E.L.tr === 'szuk') add('info', T('↔️ A soros 5 keresztben csak szűkösen fér el – nagyobb autóban szokás.'));
    if (m.drive === 'fwd' && E.kw > 180) add('warn', T('🛞 {k} kW elsőkerék-hajtással: gyorsításkor kipörög a kerék, a kormány „rángat” (nyomatékkormányzás). Ekkora teljesítményhez összkerékhajtás való (4. rész).', { k: Math.round(E.kw) }));
    if (E.kw / m.mass > 0.15 && c.f.d < 320) add('warn', T('🛑 Erős motor kis első fékkel: {w} W/kg teljesítménysűrűséghez nagyobb (legalább ~320 mm-es) első tárcsa ajánlott (1. rész).', { w: Math.round(E.kw / m.mass * 1000) }));
    if (E.dz && c.use === 'varos' && road) add('warn', T('🛢️ Dízel városi, rövid utakra: a részecskeszűrő gyakran nem tud kiégni (regenerálni) – eltömődhet, ami drága javítás. Dízel inkább sok hosszú úthoz való.'));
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
    if (m.vlim === 'el' && E.ev) add('info', T('⚡ A végsebességet a gyártó elektronikusan {v} km/h-ra korlátozza (az akku és a motor kímélése, a hatótáv miatt).', { v: kmh(m.vmax) }));
  }

  /* ======================================================================
   * SVG ábrák
   * ====================================================================== */
  /* ---------- oldalnézeti autó (1 egység = 1 cm; az autó balra néz) ----------
   * A karosszéria sima görbe (Catmull–Rom → köbös Bézier) a SHAPES pontjain át: [x, magasság, élesség 0–1]; az x az első tengelytől
   * mérve, 'R' előtaggal a hátsó tengelytől – így a tengelytáv változásakor az utastér nyúlik, az orr és a far nem torzul.
   * Alul a küszöbvonal és a kerékívek (körív a kerék körül) zárják. */
  var SHAPES = {
    /* ferdehátú: rövid tető, a C-oszlop után meredeken eső csomagtérajtó, rövid hátsó túlnyúlás (nem kombi!) */
    ferde: { top: [[-80, 20, .6], [-86, 34, .8], [-87, 52, .8], [-81, 68, .5], [-45, 79], [6, 88, .35], [62, 138, .45], ['R', -88, 147], ['R', -38, 145, .6], ['R', -10, 140, .3], ['R', 18, 121, .4], ['R', 40, 99, .45], ['R', 52, 82, .6], ['R', 55, 55, .8], ['R', 51, 20, .6]],
      win: [[16, 94, .2], [60, 132, .3], ['R', -86, 140], ['R', -40, 139, .6], ['R', -20, 134, .25], ['R', -12, 108, .2]], pil: [.52], doors: 4, hl: [-84, 66], tl: ['R', 50, 92] },
    /* szedán: külön csomagtartó-lépcső – a hátsó ablak a vízszintes csomagtartófedélre fut (éles törés), utána függőleges far */
    szedan: { top: [[-85, 20, .6], [-91, 36, .8], [-92, 54, .8], [-85, 70, .5], [-40, 80], [18, 88, .35], [80, 139, .45], ['R', -55, 146], ['R', -14, 142, .5], ['R', 14, 122, .35], ['R', 34, 103, .12], ['R', 62, 102, .5], ['R', 94, 100, .12], ['R', 104, 92, .3], ['R', 106, 60, .8], ['R', 100, 20, .6]],
      win: [[30, 93, .2], [78, 134, .3], ['R', -50, 140], ['R', -18, 138, .6], ['R', 2, 124, .25], ['R', 10, 104, .2]], pil: [.52], doors: 4, hl: [-89, 68], tl: ['R', 102, 90] },
    /* kombi: egyenes, hosszú tető egészen hátra, függőleges hátfal */
    kombi: { top: [[-85, 20, .6], [-91, 36, .8], [-92, 54, .8], [-85, 70, .5], [-40, 80], [18, 88, .35], [80, 140, .45], ['R', -30, 148], ['R', 60, 148], ['R', 100, 146, .2], ['R', 109, 136, .25], ['R', 111, 100, .6], ['R', 111, 56, .8], ['R', 105, 20, .6]],
      win: [[30, 94, .2], [78, 135, .3], ['R', -20, 142], ['R', 80, 141, .5], ['R', 97, 137, .25], ['R', 101, 106, .2]], pil: [.5, ['R', 22]], doors: 4, hl: [-89, 68], tl: ['R', 107, 104] },
    kupe: { top: [[-83, 18, .6], [-89, 32, .8], [-90, 48, .8], [-83, 62, .5], [-40, 72], [18, 82, .35], [92, 128, .5], ['R', -60, 134], ['R', -20, 128, .7], ['R', 35, 108, .6], ['R', 72, 96, .4], ['R', 84, 90, .5], ['R', 85, 56, .8], ['R', 80, 18, .6]],
      win: [[28, 87, .2], [90, 123, .3], ['R', -60, 129], ['R', -24, 123, .5], ['R', 6, 108, .25], ['R', 14, 99, .2]], pil: [], doors: 2, hl: [-87, 60], tl: ['R', 82, 86] },
    suv: { top: [[-86, 28, .6], [-93, 45, .8], [-95, 68, .8], [-88, 90, .5], [-45, 99], [10, 106, .35], [62, 158, .45], ['R', -20, 166], ['R', 55, 164, .6], ['R', 74, 160, .4], ['R', 84, 140, .6], ['R', 88, 100, .7], ['R', 88, 62, .8], ['R', 82, 28, .6]],
      win: [[22, 112, .2], [60, 152, .3], ['R', -15, 159], ['R', 58, 157, .5], ['R', 72, 152, .25], ['R', 78, 118, .2]], pil: [.5, ['R', 22]], doors: 4, hl: [-91, 86], tl: ['R', 85, 122] },
    /* roadster: rövid túlnyúlások, szoros kerékívek (a kerék ne hasson kicsinek) */
    roadster: { top: [[-68, 18, .6], [-73, 30, .8], [-74, 46, .8], [-68, 60, .5], [-32, 72], [30, 80, .4], [60, 84, .3], ['R', -48, 85], ['R', -30, 90, .6], ['R', 22, 87], ['R', 44, 81, .5], ['R', 53, 62, .7], ['R', 54, 40, .8], ['R', 50, 18, .6]],
      win: null, pil: [], doors: 2, hl: [-72, 58], tl: ['R', 52, 74], open: true, arch: 2 }
  };
  var CAR_GID = 0;
  /* sima görbe a pontokon át (Catmull–Rom, élesség szerint rövidített érintővel) */
  function smoothD(P, closed) {
    var n = P.length, d = '';
    function at(i) { return closed ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]; }
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), s1 = p1[2] == null ? 1 : p1[2], s2 = p2[2] == null ? 1 : p2[2];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6 * s1, c1y = p1[1] + (p2[1] - p0[1]) / 6 * s1, c2x = p2[0] - (p3[0] - p1[0]) / 6 * s2, c2y = p2[1] - (p3[1] - p1[1]) / 6 * s2;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1) + d + (closed ? 'Z' : '');
  }
  /* a karosszéria pontjai SVG-koordinátákban */
  function bodyGeom(B, xF, xR, G0, dy) {
    var SH = SHAPES[B.id] || SHAPES.ferde;
    function P(p) { var r = p[0] === 'R'; return [r ? xR + p[1] : xF + p[0], G0 - (r ? p[2] : p[1]) - dy, r ? p[3] : p[2]]; }
    /* méretarány: 1 egység = 1 cm (a kerék, a tengelytáv és a hasmagasság is) – a karosszéria alja pontosan a hasmagasságon */
    var tr = B.dt / 20, sill = B.ride / 10;
    return { SH: SH, top: SH.top.map(P), win: SH.win ? SH.win.map(P) : null, P: P, tr: tr, sill: sill, ra: tr + (SH.arch || 4), sillY: G0 - sill - dy, acy: G0 - tr - dy };
  }
  function carSvg(c, m, opt) {
    opt = opt || {};
    var B = byId(BODIES, c.body), W = byId(WHEELS, c.wheel), wb = c.wb, len = B.ov[0] + wb + B.ov[1];
    var Wd = Math.max(480, Math.ceil(len + 24)), G0 = 185, xF = (Wd - len) / 2 + B.ov[0], xR = xF + wb, dy = (c.ride - B.ride) / 10;
    var ts = m ? m.ts : tireSize(c), tr = ts.dt / 20, rr = c.rim * 2.54 / 2, gid = 'atc' + (++CAR_GID);
    var g = bodyGeom(B, xF, xR, G0, dy), SH = g.SH, ra = g.ra, sy = g.sillY, acy = g.acy;
    var dx = Math.sqrt(Math.max(1, ra * ra - sq(acy - sy)));
    /* karosszéria: felső sziluett + küszöb + két kerékív (körív a kerék fölött) */
    var last = g.top[g.top.length - 1], first = g.top[0];
    var arch = function (x, dir) { return dir ? ' L' + (x + dx).toFixed(1) + ' ' + sy.toFixed(1) + ' A' + ra + ' ' + ra + ' 0 1 0 ' + (x - dx).toFixed(1) + ' ' + sy.toFixed(1) : ''; };
    var bodyD = smoothD(g.top) + ' L' + last[0].toFixed(1) + ' ' + sy.toFixed(1) + arch(xR, 1) + arch(xF, 1) + ' L' + first[0].toFixed(1) + ' ' + sy.toFixed(1) + 'Z';
    var well = function (x) { return '<path class="at-well" d="M' + (x + dx).toFixed(1) + ' ' + sy.toFixed(1) + ' A' + ra + ' ' + ra + ' 0 1 0 ' + (x - dx).toFixed(1) + ' ' + sy.toFixed(1) + 'Z"/>'; };
    var defs = '<defs><linearGradient id="' + gid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="at-gb0"/><stop offset=".42" class="at-gb1"/><stop offset="1" class="at-gb2"/></linearGradient>' +
      '<linearGradient id="' + gid + 'g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" class="at-gg0"/><stop offset="1" class="at-gg1"/></linearGradient>' +
      (g.win ? '<clipPath id="' + gid + 'w"><path d="' + smoothD(g.win, true) + '"/></clipPath>' : '') + '</defs>';
    var body = well(xF) + well(xR) + '<path class="at-body" style="fill:url(#' + gid + 'b)" d="' + bodyD + '"/>';
    /* részletek: ablakok (B/C-oszlop), ajtók, kilincs, küszöb, lökhárítók, lámpák, tükör */
    var det = '', beltF = g.win ? g.win[0] : g.P([30, 80]), beltR = g.win ? g.win[g.win.length - 1] : g.P(['R', -48, 85]);
    if (g.win) {
      det += '<path class="at-win" style="fill:url(#' + gid + 'g)" d="' + smoothD(g.win, true) + '"/>';
      (SH.pil || []).forEach(function (p) {
        var x = typeof p === 'number' ? xF + 14 + (xR - xF - 40) * p : xR + p[1];
        det += '<rect class="at-pillar" clip-path="url(#' + gid + 'w)" x="' + (x - 3).toFixed(1) + '" y="' + (G0 - 220) + '" width="6" height="200"/>';
      });
      det += '<path class="at-glint" clip-path="url(#' + gid + 'w)" d="M' + (beltF[0] + 20).toFixed(1) + ' ' + (beltF[1] + 4) + ' l26 -48 l9 0 l-26 48z"/>';
    } else {
      /* roadster: szélvédő kerettel, bukókeret, fejtámla */
      var a = g.P([34, 81]), b = g.P([64, 112]), b2 = g.P([70, 112]), a2 = g.P([44, 82]);
      det += '<path class="at-win" style="fill:url(#' + gid + 'g)" d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + ' L' + b2[0] + ' ' + b2[1] + ' L' + a2[0] + ' ' + a2[1] + 'Z"/>';
      var h1 = g.P(['R', -52, 86]), h2 = g.P(['R', -44, 106]), h3 = g.P(['R', -34, 106]), h4 = g.P(['R', -30, 90]);
      det += '<path class="at-hoop" d="M' + h1[0] + ' ' + h1[1] + ' Q' + h2[0] + ' ' + (h2[1] - 4) + ' ' + ((h2[0] + h3[0]) / 2) + ' ' + h2[1] + ' T' + h4[0] + ' ' + h4[1] + '"/>';
      var hs = g.P(['R', -62, 100]); det += '<rect class="at-seat" x="' + (hs[0] - 4) + '" y="' + hs[1] + '" width="9" height="14" rx="4"/>';
    }
    /* ajtóvonalak a küszöbtől az övvonalig; kilincs az ajtó hátsó részén */
    var doorTop = Math.max(beltF[1], beltR[1]) + 1, dF = xF + ra + 6, dR = SH.doors === 4 ? xR - ra - 2 : xF + (xR - xF) * 0.62, mid = xF + 14 + (xR - xF - 40) * ((SH.pil && SH.pil[0]) || .52);
    [dF, dR].concat(SH.doors === 4 ? [mid] : []).forEach(function (x) { det += '<line class="at-dl" x1="' + x.toFixed(1) + '" y1="' + (sy - 2).toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + (doorTop + 4).toFixed(1) + '"/>'; });
    (SH.doors === 4 ? [mid - 16, dR - 14] : [dR - 16]).forEach(function (x) { det += '<rect class="at-handle" x="' + x.toFixed(1) + '" y="' + (doorTop + 7).toFixed(1) + '" width="9" height="2.2" rx="1.1"/>'; });
    det += '<path class="at-dl" d="M' + (xF + dx + 3).toFixed(1) + ' ' + (sy - 5).toFixed(1) + ' L' + (xR - dx - 3).toFixed(1) + ' ' + (sy - 5).toFixed(1) + '"/>';     /* küszöb */
    var fb = g.P([B.ov[0] * -1 + 4, B.id === 'suv' ? 50 : 40]), fb2 = g.P([-ra - 4, B.id === 'suv' ? 52 : 42]), rb = g.P(['R', B.ov[1] - 4, B.id === 'suv' ? 56 : 46]), rb2 = g.P(['R', ra + 4, B.id === 'suv' ? 56 : 46]);
    det += '<path class="at-dl" d="M' + fb[0] + ' ' + fb[1] + ' L' + fb2[0] + ' ' + fb2[1] + ' M' + rb2[0] + ' ' + rb2[1] + ' L' + rb[0] + ' ' + rb[1] + '"/>';      /* lökhárító-vonal */
    var hl = g.P(SH.hl), tl = g.P(SH.tl);
    det += '<path class="at-hl" d="M' + hl[0] + ' ' + hl[1] + ' q2 -5 16 -6 l4 4 q-10 3 -19 6z"/>' + '<path class="at-tl" d="M' + tl[0] + ' ' + tl[1] + ' q-10 0 -14 3 l1 5 q8 -2 14 -2z"/>';
    if (g.win) { var mr = g.P([B.id === 'suv' ? 20 : 16, (SH.win[0][1]) + 2]); det += '<path class="at-mirror" d="M' + mr[0] + ' ' + mr[1] + ' q-9 -1 -10 4 q1 4 10 3z"/>'; }
    if (B.id === 'suv') {                                                          /* SUV: fekete műanyag kerékív- és küszöbborítás, tetősín */
      det += '<path class="at-clad" d="M' + (xF + dx).toFixed(1) + ' ' + sy.toFixed(1) + ' A' + ra + ' ' + ra + ' 0 1 0 ' + (xF - dx).toFixed(1) + ' ' + sy.toFixed(1) + ' M' + (xR + dx).toFixed(1) + ' ' + sy.toFixed(1) + ' A' + ra + ' ' + ra + ' 0 1 0 ' + (xR - dx).toFixed(1) + ' ' + sy.toFixed(1) + '"/>' +
        '<rect class="at-cladb" x="' + (xF + dx).toFixed(1) + '" y="' + (sy - 7).toFixed(1) + '" width="' + (xR - xF - 2 * dx).toFixed(1) + '" height="7"/>';
      var r1 = g.P(['R', -95, 169]), r2 = g.P(['R', 60, 167]);
      det += '<path class="at-rail" d="M' + r1[0] + ' ' + (r1[1] + 2) + ' L' + r1[0] + ' ' + r1[1] + ' L' + r2[0] + ' ' + r2[1] + ' L' + r2[0] + ' ' + (r2[1] + 2) + '"/>';
    }
    var shY = SH.hl[1] + 4;
    det += '<path class="at-dl soft" d="M' + (xF - 40) + ' ' + (g.P([0, shY])[1]) + ' Q' + ((xF + xR) / 2) + ' ' + (g.P([0, shY - 5])[1]) + ' ' + (xR + B.ov[1] * 0.75) + ' ' + (g.P([0, shY + 6])[1]) + '"/>';   /* oldalsó él (fénytörés) */
    function wheel(x, b, ax) {
      var cy = G0 - tr, s = '<circle cx="' + x + '" cy="' + cy + '" r="' + tr + '" class="at-tire"/>' +
        '<circle cx="' + x + '" cy="' + cy + '" r="' + ((tr + rr) / 2).toFixed(1) + '" class="at-side" stroke-width="' + ((tr - rr) * 0.55).toFixed(1) + '"/>' +
        '<circle cx="' + x + '" cy="' + cy + '" r="' + (rr + 0.6).toFixed(1) + '" class="at-bead"/>';
      var br = b.d / 20, fit = b.d <= (ax === 'f' ? (m ? m.maxF : 999) : (m ? m.maxR : 999));
      /* fék a küllők mögött */
      if (b.type === 'dob') s += '<circle cx="' + x + '" cy="' + cy + '" r="' + br + '" class="at-drum' + (fit ? '' : ' at-nofit') + '"/>';
      else {
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + br + '" class="at-disc at-m-' + b.mat + (fit ? '' : ' at-nofit') + '"/><circle cx="' + x + '" cy="' + cy + '" r="' + (br * 0.55).toFixed(1) + '" class="at-hat"/>';
        if (b.type === 'perf') for (var i = 0; i < 12; i++) { var a0 = i / 12 * Math.PI * 2; s += '<circle cx="' + (x + Math.cos(a0) * br * 0.78).toFixed(1) + '" cy="' + (cy + Math.sin(a0) * br * 0.78).toFixed(1) + '" r="0.8" class="at-hole"/>'; }
        var ca = -2.2, cr = br - 2.5, cw = 3 + b.pist * 0.9;
        s += '<path class="at-cal' + (b.pist >= 4 ? ' big' : '') + (b.mat !== 'vas' ? ' cc' : '') + '" d="M' + (x + Math.cos(ca - 0.5) * (cr - 3)).toFixed(1) + ',' + (cy + Math.sin(ca - 0.5) * (cr - 3)).toFixed(1) +
          ' A' + (cr - 3) + ',' + (cr - 3) + ' 0 0 1 ' + (x + Math.cos(ca + 0.5) * (cr - 3)).toFixed(1) + ',' + (cy + Math.sin(ca + 0.5) * (cr - 3)).toFixed(1) +
          ' L' + (x + Math.cos(ca + 0.5) * (cr + cw)).toFixed(1) + ',' + (cy + Math.sin(ca + 0.5) * (cr + cw)).toFixed(1) +
          ' A' + (cr + cw) + ',' + (cr + cw) + ' 0 0 0 ' + (x + Math.cos(ca - 0.5) * (cr + cw)).toFixed(1) + ',' + (cy + Math.sin(ca - 0.5) * (cr + cw)).toFixed(1) + 'Z"/>';
      }
      /* felni: küllőnként sokszög (agynál keskenyebb), a fajtára jellemző számmal és vastagsággal */
      function spokes(n, w1, w2, rot, cls, pair) {
        var o = '', r0 = rr * 0.22, r1 = rr * 0.9;
        for (var k = 0; k < n; k++) {
          [pair ? -pair : 0].concat(pair ? [pair] : []).forEach(function (pp) {
            var a = k / n * Math.PI * 2 + rot + pp, p = [[r0, a - w1 / r0], [r1, a - w2 / r1], [r1, a + w2 / r1], [r0, a + w1 / r0]];
            o += '<path class="' + cls + '" d="M' + p.map(function (q) { return (x + Math.cos(q[1]) * q[0]).toFixed(1) + ' ' + (cy + Math.sin(q[1]) * q[0]).toFixed(1); }).join(' L') + 'Z"/>';
          });
        }
        return o;
      }
      var col = W.col, st = ' style="--rim:' + col + '"';
      s += '<g class="at-rim at-rim-' + W.id + '"' + st + '>';
      if (W.id === 'acel') {
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + (rr * 0.94).toFixed(1) + '" class="at-rim-steel"/>';
        /* a lemezfelni zárt – a fék a valóságban is alig látszik; a szellőzőréseken át mégis kivillan a tárcsa / dob */
        var shc = 'at-steelhole' + (br >= rr * 0.56 ? ' at-shd ' + (b.type === 'dob' ? 'at-m-dob' : 'at-m-' + b.mat) : '');
        for (var k = 0; k < 8; k++) { var aa = k / 8 * Math.PI * 2; s += '<ellipse cx="' + (x + Math.cos(aa) * rr * 0.64).toFixed(1) + '" cy="' + (cy + Math.sin(aa) * rr * 0.64).toFixed(1) + '" rx="' + (rr * 0.15).toFixed(1) + '" ry="' + (rr * 0.09).toFixed(1) + '" transform="rotate(' + Math.round(aa * 180 / Math.PI + 90) + ' ' + (x + Math.cos(aa) * rr * 0.64).toFixed(1) + ' ' + (cy + Math.sin(aa) * rr * 0.64).toFixed(1) + ')" class="' + shc + '"/>'; }
        s += '<circle cx="' + x + '" cy="' + cy + '" r="' + (rr * 0.42).toFixed(1) + '" class="at-rim-steel2"/>';
      } else if (W.id === 'ontott') s += spokes(5, 2.2, 3.4, -Math.PI / 2, 'at-spk');
      else if (W.id === 'kovacs') s += spokes(5, 0.7, 1.0, -Math.PI / 2, 'at-spk', 0.16);
      else if (W.id === 'magn') s += spokes(6, 1.4, 2.4, -Math.PI / 2, 'at-spk');
      else s += spokes(7, 1.2, 1.7, -Math.PI / 2, 'at-spk');
      s += '<circle cx="' + x + '" cy="' + cy + '" r="' + (rr * 0.94).toFixed(1) + '" class="at-lip"/><circle cx="' + x + '" cy="' + cy + '" r="' + (rr * 0.22).toFixed(1) + '" class="at-hub"/>';
      for (var n = 0; n < 5; n++) { var an = n / 5 * Math.PI * 2 - Math.PI / 2; s += '<circle cx="' + (x + Math.cos(an) * rr * 0.12).toFixed(1) + '" cy="' + (cy + Math.sin(an) * rr * 0.12).toFixed(1) + '" r="0.7" class="at-nut"/>'; }
      return s + '</g>';
    }
    var dim = opt.thumb ? '' : '<g class="at-dim"><line x1="' + xF + '" y1="' + (G0 + 7) + '" x2="' + xR + '" y2="' + (G0 + 7) + '"/><line x1="' + xF + '" y1="' + (G0 + 3) + '" x2="' + xF + '" y2="' + (G0 + 11) + '"/><line x1="' + xR + '" y1="' + (G0 + 3) + '" x2="' + xR + '" y2="' + (G0 + 11) + '"/>' +
      '<text x="' + ((xF + xR) / 2) + '" y="' + (G0 + 21) + '" text-anchor="middle">' + esc(T('tengelytáv {x} cm', { x: wb })) + '</text>' +
      /* hasmagasság: a hézag a valós mm szerint (a kerékátmérőhöz viszonyítva méretarányos) */
      '<g class="at-ridedim"><line x1="' + (xF - B.ov[0] * 0.45).toFixed(1) + '" y1="' + G0 + '" x2="' + (xF - B.ov[0] * 0.45).toFixed(1) + '" y2="' + sy.toFixed(1) + '"/><text x="' + (xF - B.ov[0] + 2).toFixed(1) + '" y="' + (G0 + 21) + '">' + esc(T('hasmagasság {r} mm', { r: c.ride })) + '</text></g></g>';
    var ex = opt.thumb ? { s: '', top: '' } : extrasSvg(c, m, B, xF, xR, G0, dy, opt);
    return '<svg class="at-car' + (opt.thumb ? ' thumb' : '') + (opt.flow ? ' flow' : '') + '" viewBox="0 ' + (opt.thumb ? 10 : opt.flow ? -75 : 0) + ' ' + Wd + ' ' + (opt.thumb ? 180 : opt.flow ? 285 : 210) + '" role="img" aria-label="' + esc(T('Az autó oldalnézetből: {b}, {r}" felni', { b: B.n, r: c.rim })) + '">' + defs +
      '<ellipse class="at-shadow" cx="' + ((xF + xR) / 2) + '" cy="' + G0 + '" rx="' + (len / 2 + 4) + '" ry="3.5"/><line x1="0" y1="' + G0 + '" x2="' + Wd + '" y2="' + G0 + '" class="at-ground"/>' + body + det + ex.s + wheel(xF, c.f, 'f') + wheel(xR, c.r, 'r') + '<g class="at-xray">' + ex.top + '</g>' + dim + '</svg>';
  }
  /* ---------- 2–3. rész a rajzon: szárny, splitter, diffúzor, a motor / akku helye, áramvonalak ---------- */
  function extrasSvg(c, m, B, xF, xR, G0, dy, opt) {
    var s = '', yb = G0 - B.ride / 10 - dy, wa = WANCH[B.id] || [40, 100], xa = xR + wa[0], ya = G0 - wa[1] - dy;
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
    /* spoiler-ajak: a far tetején felfelé hajló kis él (oldalról jól látható ék) */
    if (c.wing === 'ajak') s += '<path class="at-aero fill at-spoil" d="M' + (xa - 16) + ' ' + (ya + 1) + ' Q' + (xa - 2) + ' ' + (ya - 1) + ' ' + (xa + 8) + ' ' + (ya - 8) + ' L' + (xa + 9) + ' ' + (ya - 5) + ' Q' + (xa + 4) + ' ' + (ya + 1) + ' ' + (xa - 4) + ' ' + (ya + 2) + ' Z"><title>' + esc(T('spoiler-ajak')) + '</title></path>';
    if (c.wing === 'aktiv') s += '<path class="at-aero fill" d="M' + (xa - 9) + ' ' + ya + ' L' + (xa + 5) + ' ' + (ya - 3) + ' L' + (xa + 5) + ' ' + ya + ' Z"/><path class="at-aero dash" d="M' + (xa - 6) + ' ' + (ya - 2) + ' L' + (xa - 2) + ' ' + (ya - 12) + ' L' + (xa + 14) + ' ' + (ya - 16) + '"/>';
    /* állítható hátsó szárny oldalról: két tartó (pilon) a csomagtartón, rajtuk a szárnyprofil (vastag elülső él, vékony kilépő él,
     * Gurney-perem) és mögötte a véglemez körvonala. Méret: ~36 cm húr, ~22 cm magasan – a profil a beállított szöggel dől. */
    if (c.wing === 'allithato') {
      var hgt = 22, cx = xa + 4, cy = ya - hgt, ang = -(+c.wingAng || 0);
      s += '<g class="at-wing"><title>' + esc(T('állítható hátsó szárny, {a}°', { a: c.wingAng })) + '</title>' +
        '<path class="at-wpl" transform="translate(' + cx + ',' + cy + ') rotate(' + ang + ')" d="M-20,-9 L19,-11 Q22,-11 22,-8 L22,7 Q22,9 19,9 L-18,8 Q-21,8 -21,5 L-21,-6 Q-21,-9 -20,-9 Z"/>' +
        '<path class="at-aero at-wst" d="M' + (cx - 10) + ' ' + (ya + 1) + ' L' + (cx - 7) + ' ' + (cy + 2) + ' L' + (cx - 3) + ' ' + (cy + 2) + ' L' + (cx - 4) + ' ' + (ya + 1) + ' Z M' + (cx + 6) + ' ' + (ya + 1) + ' L' + (cx + 7) + ' ' + (cy + 2) + ' L' + (cx + 11) + ' ' + (cy + 2) + ' L' + (cx + 12) + ' ' + (ya + 1) + ' Z"/>' +
        '<path class="at-aero fill at-wfoil" transform="translate(' + cx + ',' + cy + ') rotate(' + ang + ')" d="M-18,1 C-18,-3.5 -12,-4.5 -4,-4.2 C6,-3.8 14,-2.6 18,-1.4 L18,-4.5 L19.6,-4.5 L19.6,0.8 C10,1.6 -2,2.6 -10,3.4 C-15,3.8 -18,3.2 -18,1 Z"/></g>';
    }
    if (opt.flow && m) s += flowSvg(c, m, B, xF, xR, G0, dy, yb, xn, xt);
    /* a motor „röntgenképként” a kerék fölé kerül (különben a kerék eltakarja) */
    return { s: s, top: top };
  }
  function flowSvg(c, m, B, xF, xR, G0, dy, yb, xn, xt) {
    var pts0 = bodyGeom(B, xF, xR, G0, dy).top;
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
    var xs = [], n = o.n || 80, ymin = 0, ymax = 0;
    for (var i = 0; i <= n; i++) xs.push(o.x0 + (o.x1 - o.x0) * i / n);
    o.series.forEach(function (sr) { xs.forEach(function (x) { var y = sr.f(x); if (y == null) return; if (y > ymax) ymax = y; if (y < ymin) ymin = y; }); });
    (o.hl || []).forEach(function (h) { if (h[0] > ymax) ymax = h[0] * 1.04; });
    var st = niceStep(Math.max(1, ymax - ymin)); ymax = Math.ceil(ymax / st) * st || st; ymin = Math.floor(ymin / st) * st;
    function X(x) { return L + (x - o.x0) / (o.x1 - o.x0) * pw; }
    function Y(y) { return Tt + (ymax - y) / (ymax - ymin) * ph; }
    var s = '<svg class="at-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.aria) + '">';
    (o.zones || []).forEach(function (z) { s += '<rect class="at-zone ' + z[2] + '" x="' + X(z[0]).toFixed(1) + '" y="' + Tt + '" width="' + (X(z[1]) - X(z[0])).toFixed(1) + '" height="' + ph + '"><title>' + esc(z[3]) + '</title></rect>'; if (z[3] && X(z[1]) - X(z[0]) > 40) s += '<text class="at-zt" x="' + ((X(z[0]) + X(z[1])) / 2).toFixed(1) + '" y="' + (Tt + 11) + '" text-anchor="middle">' + esc(z[3]) + '</text>'; });
    for (var y = ymin; y <= ymax + 1e-9; y += st) s += '<line class="at-cgrid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(y).toFixed(1) + '" y2="' + Y(y).toFixed(1) + '"/><text class="at-ax" x="' + (L - 4) + '" y="' + (Y(y) + 3).toFixed(1) + '" text-anchor="end">' + S.fmtNum(y, st < 1 ? 1 : 0) + '</text>';
    (o.hl || []).forEach(function (h) { s += '<line class="at-hl ' + h[1] + '" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(h[0]).toFixed(1) + '" y2="' + Y(h[0]).toFixed(1) + '"/><text class="at-zt" x="' + (W - R - 4) + '" y="' + (Y(h[0]) - 3).toFixed(1) + '" text-anchor="end">' + esc(h[2]) + '</text>'; });
    if (ymin < 0) s += '<line class="at-zero" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '"/>';
    for (var x = o.x0; x <= o.x1 + 1e-9; x += o.xs) s += '<text class="at-ax" x="' + X(x).toFixed(1) + '" y="' + (H - Bt + 13) + '" text-anchor="middle">' + S.fmtNum(x, 0) + '</text>';
    s += '<text class="at-ax b" x="' + (L + pw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(o.xl) + '</text><text class="at-ax b" x="4" y="' + (Tt + 2) + '" transform="rotate(-90 4 ' + (Tt + 2) + ')" text-anchor="end" dy="8">' + esc(o.yl) + '</text>';
    /* null érték = nincs adat (pl. alapjárat alatt, fordulathatár fölött): ott megszakad a vonal */
    o.series.forEach(function (sr) { var pen = false, d = ''; xs.forEach(function (x) { var y = sr.f(x); if (y == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1) + ' '; pen = true; }); s += '<path class="at-ln ' + sr.cls + '" d="' + d + '"/>'; });
    /* a pont felirata ne lógjon ki az ábrából: a becsült szélesség szerint jobbra, balra vagy középre igazítva */
    (o.marks || []).forEach(function (mk) {
      var xm = X(mk[0]), tw = String(mk[2]).length * 6.3, an = xm + 6 + tw <= W - 2 ? '' : xm - 6 - tw >= 2 ? 'end' : 'middle';
      var tx = an === 'end' ? xm - 6 : an === 'middle' ? Math.max(tw / 2 + 2, Math.min(W - tw / 2 - 2, xm)) : xm + 6;
      s += '<circle class="at-mk" cx="' + xm.toFixed(1) + '" cy="' + Y(mk[1]).toFixed(1) + '" r="4"/><text class="at-mkt" x="' + tx.toFixed(1) + '" y="' + (Y(mk[1]) - 7).toFixed(1) + '"' + (an ? ' text-anchor="' + an + '"' : '') + '>' + esc(mk[2]) + '</text>';
    });
    /* rámutatás: átlátszó oszlopok, mindegyik a saját értékeivel */
    var hn = o.hn || 20;
    if (o.hov) for (i = 0; i < hn; i++) { var xa = o.x0 + (o.x1 - o.x0) * (i + 0.5) / hn; s += '<rect class="at-hit" x="' + X(o.x0 + (o.x1 - o.x0) * i / hn).toFixed(1) + '" y="' + Tt + '" width="' + (pw / hn).toFixed(1) + '" height="' + ph + '"><title>' + esc(o.hov(xa)) + '</title></rect>'; }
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
  function curveCharts(E, prevE, ghostLab) {
    var x1 = tqX1(E), x0 = 0, xs = E.ev ? 4000 : 1000, nS = Math.round((x1 - x0) / TQ_STEP);   /* ugyanaz a mintavétel, mint a kiírt csúcstartományé (tqBand) */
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
    var zT = E.ev ? zones : zones.concat([[E.tLo, E.tHi, 'plat', T('≥ 98% (csúcs)')]]);
    return '<div class="at-curves">' + chartSvg({ x0: x0, x1: x1, xs: xs, xl: xl, yl: T('nyomaték (Nm)'), series: s1, zones: zT, h: 160, n: nS, hn: 40, aria: T('Nyomatékgörbe a fordulatszám függvényében'),
        marks: [[tMid, E.ev ? E.nm0 : E.tq(tMid) + E.tqEM(tMid), T('{n} Nm', { n: Math.round(E.nm) })]],
        hov: function (r) { r = Math.round(r / 100) * 100; return T('{r}/min: {t} Nm, {p} kW', { r: r, t: Math.round(tq(E)(r) || 0), p: Math.round(kw(E)(r) || 0) }); } }) +
      chartSvg({ x0: x0, x1: x1, xs: xs, xl: xl, yl: T('teljesítmény (kW)'), series: s2, zones: zones, h: 160, n: nS, hn: 40, aria: T('Teljesítménygörbe a fordulatszám függvényében'),
        marks: [[E.pRpm, E.kw, T('{k} kW ({l} LE)', { k: Math.round(E.kw), l: Math.round(E.kw * 1.36) })]],
        hov: function (r) { r = Math.round(r / 100) * 100; return T('{r}/min: {t} Nm, {p} kW', { r: r, t: Math.round(tq(E)(r) || 0), p: Math.round(kw(E)(r) || 0) }); } }) +
      legend([['s1', E.hyb ? T('nyomaték (benzin + villany)') : T('nyomaték')], ['s2', T('teljesítmény')]].concat(E.hyb ? [['s1 dash', T('csak a benzinmotor')]] : []).concat(gh ? [['ghost', ghostLab || T('előző beállítás')]] : []).concat(E.ev ? [] : [['plat', T('nyomatékcsúcs-tartomány: ahol a nyomaték ≥ 98% × a legnagyobb ({a}–{b}/min)', { a: E.tLo, b: E.tHi })]])) + '</div>';
  }
  /* ---------- 4. rész: fűrészfog- és vonóerő-diagram ---------- */
  function gearCharts(m, prev) {
    var E = m.E, GB = m.GB, c30 = GB.c30, vx = Math.max(150, Math.ceil((m.vmax + 15) / 50) * 50), ser = [], ser2 = [], mk = [];
    function kmh(v) { return v / 3.6; }
    if (GB.cvt) {
      ser.push({ f: function (vk) { var r = kmh(vk) * c30 * GB.lo; return r <= E.redline ? r : null; }, cls: 'g0 dash' });
      ser.push({ f: function (vk) { var r = kmh(vk) * c30 * GB.hi; return r <= E.redline && r >= E.idle ? r : null; }, cls: 'g3 dash' });
      ser.push({ f: function (vk) { var v = kmh(vk); if (v > m.vmax / 3.6 + 0.1) return null; return clamp(E.pRpm, v * c30 * GB.hi, v * c30 * GB.lo); }, cls: 'g1' });
      ser2.push({ f: function (vk) { var f = m.fCvt(kmh(vk)); return f < 0 ? null : f / 1000; }, cls: 'g1' });
    } else GB.r.forEach(function (r, k) {
      ser.push({ f: function (vk) { var rpm = kmh(vk) * c30 * r; return rpm > E.redline + 1 || (k && rpm < E.idle * 1.15) ? null : Math.max(rpm, E.ev ? 0 : k ? 0 : GB.launch * 0); }, cls: 'g' + Math.min(k, 7) });
      ser2.push({ f: function (vk) { var v = kmh(vk), f = E.ev ? (k === m.fBest(v).k || GB.n === 1 ? m.fBest(v).f : null) : m.fG(k, v); return f == null || f < 0 ? null : f / 1000; }, cls: 'g' + Math.min(k, 7) });
    });
    ser2.push({ f: function (vk) { return m.roadF(kmh(vk)) / 1000; }, cls: 'road' });
    ser2.push({ f: function () { return m.tracS / 1000; }, cls: 'trac' });
    if (prev && prev.fBest && prev.E.ev === E.ev) ser2.unshift({ f: function (vk) { var b = prev.fBest(kmh(vk)); return b.f > 0 ? b.f / 1000 : null; }, cls: 'ghost' });
    /* 130 km/h: a pont a LEGFELSŐ fokozat vonalán van (utazás) – a felirat ezt a fokozatot is megnevezi */
    var r130 = m.rpm130, nTop = GB.cvt || E.ev ? 0 : GB.n;
    if (!E.ev && r130 && r130 <= E.redline) mk.push([130, r130, nTop ? T('130 km/h, {g}. (legfelső) fokozat: {r}/min', { g: nTop, r: Math.round(r130 / 50) * 50 }) : T('130 km/h: {r}/min', { r: Math.round(r130 / 50) * 50 })]);
    /* a legfelső fokozat a fordulathatáron: ennyi km/h érhető el benne legfeljebb */
    var vTopLim = !GB.cvt && !E.ev ? E.redline / (c30 * GB.r[GB.n - 1]) * 3.6 : 0;
    var hov = function (vk) {
      var vv = Math.round(vk / 5) * 5, v = kmh(vv), b = m.fBest(v), kk = b.k, over = vv > m.vmax + 2;
      /* a legjobb fokozat a fordulathatáron belül. Határ fölötti (és a határra kerekített) fordulatot SOHA nem írunk ki:
       * ha egyik fokozatban sem marad a határ alatt, azt írjuk ki, hogy a legfelső fokozat a fordulathatáron kb. hány km/h-t ér el */
      function ok(j) { return Math.round(v * c30 * GB.r[j] / 50) * 50 < E.redline && vv < Math.floor(E.redline / (c30 * GB.r[j]) * 3.6); }
      if (!GB.cvt && !ok(kk)) { kk = -1; for (var j = GB.n - 1; j >= 0; j--) if (ok(j)) { kk = j; break; } }
      if (kk < 0 && !GB.cvt) return T('{v} km/h: egyik fokozatban sem érhető el – a {g}. fokozat a fordulathatáron ({r}/min) legfeljebb kb. {x} km/h-t ér el', { v: vv, g: GB.n, r: E.redline, x: Math.floor(vTopLim) }) + (over ? ' ' + T('(végsebesség: {m} km/h)', { m: Math.round(m.vmax) }) : '');
      if (GB.cvt && v * c30 * GB.hi > E.redline + 1) return T('{v} km/h: nem érhető el – a fordulathatár fölött lenne', { v: vv });
      b = { k: kk, f: GB.cvt || E.ev ? b.f : Math.max(0, m.fG(kk, v)) };
      var rp = GB.cvt ? clamp(E.pRpm, v * c30 * GB.hi, v * c30 * GB.lo) : v * c30 * GB.r[b.k];
      if (over) return T('{v} km/h: a végsebesség fölött ({m} km/h) – nem érhető el; itt a {g}. fokozatban {r}/min lenne', { v: vv, m: Math.round(m.vmax), g: GB.cvt ? '–' : b.k + 1, r: Math.round(rp / 50) * 50 });
      /* gyorsításkor a legerősebb fokozat; ha az nem a legfelső, a legfelső fokozat (utazás) fordulata is */
      var top = !GB.cvt && !E.ev && b.k !== GB.n - 1 && v * c30 * GB.r[GB.n - 1] >= E.idle ? T(' · a {n}. (legfelső) fokozatban {r}/min', { n: GB.n, r: Math.round(v * c30 * GB.r[GB.n - 1] / 50) * 50 }) : '';
      return T('{v} km/h: {g}. fokozat, {r}/min, vonóerő {f} kN, menetellenállás {w} kN', { v: vv, g: GB.cvt ? '–' : b.k + 1, r: Math.round(rp / 50) * 50, f: num(b.f / 1000, 1), w: num(m.roadF(v) / 1000, 2) }) + (GB.cvt || E.ev ? '' : T(' (gyorsításkor)')) + top;
    };
    var leg = (GB.cvt ? [['g0 dash', T('legrövidebb áttétel')], ['g3 dash', T('leghosszabb áttétel')], ['g1', T('gyorsításkor')]] : GB.r.map(function (r, k) { return ['g' + Math.min(k, 7), (k + 1) + '.']; }));
    return '<div class="at-curves">' + chartSvg({ x0: 0, x1: vx, xs: 50, n: 240, xl: T('sebesség (km/h)'), yl: T('motorfordulat (1/min)'), series: ser, h: 170, aria: T('Fűrészfog-diagram: motorfordulat a sebesség függvényében, fokozatonként'),
        hl: E.ev ? [] : [[E.redline, 'red', T('fordulathatár {r}/min', { r: E.redline })]], marks: mk, hov: hov }) + legend(leg) +
      chartSvg({ x0: 0, x1: vx, xs: 50, n: 240, xl: T('sebesség (km/h)'), yl: T('vonóerő (kN)'), series: ser2, h: 170, dec: 1, aria: T('Vonóerő fokozatonként és a menetellenállás a sebesség függvényében'),
        marks: [[m.vmax, m.roadF(m.vmax / 3.6) / 1000, T('végsebesség {v} km/h', { v: Math.round(m.vmax) })]], hov: hov }) +
      legend([['road', T('menetellenállás (lég + gördülés)')], ['trac', T('tapadási határ (hajtott kerék)')]].concat(prev ? [['ghost', T('előző beállítás')]] : [])) + '</div>';
  }

  /* hengerelrendezés felülnézetben (kártyára és magyarázathoz) */
  /* ---------- motorblokk felülnézetben, „röntgenképként” (a hengerelrendezés-kártyákon kicsiben, a 3. rész ábráján nagyban, feliratokkal) ----------
   * Bal oldalon a vezérlés (szíj/lánc), jobb oldalon a lendkerék és a váltó; középen szaggatott vonal a főtengely.
   * Soros: egy sor henger; V: két hengerpad egymás mellett (eltolva, mert a hajtókarok egymás mellett ülnek a csapon); W: négy keskeny sor (két VR-pad);
   * boxer: két szemközti sor, a dugattyúk kifelé mozognak (felülről a fekvő hengereket látjuk). */
  var ENG_GID = 0, VANG = { v6: 60, v8: 90, v10: 90, v12: 60, w12: 72 };
  function layoutSvg(id, big, o) {
    o = o || {};
    var L = byId(LAYOUTS, id), z = L.cyl, gid = 'ate' + (++ENG_GID), W = 160, H = 96, cy = 48, s = '', cyls = [], box = /^b/.test(id), vee = /^v/.test(id), w12 = id === 'w12';
    function f(x) { return x.toFixed(1); }
    var pitch, r, x0, rows = [];
    if (/^r/.test(id)) { pitch = Math.min(22, 112 / z); r = pitch * 0.4; rows = [{ y: cy, n: z, dx: 0 }]; }
    else if (vee) { pitch = Math.min(24, 112 / (z / 2)); r = pitch * 0.38; rows = [{ y: cy - r * 1.35, n: z / 2, dx: -pitch * 0.2 }, { y: cy + r * 1.35, n: z / 2, dx: pitch * 0.2 }]; }
    else if (w12) { pitch = 30; r = 5.6; rows = [{ y: cy - 20, n: 3, dx: -6 }, { y: cy - 8, n: 3, dx: 6 }, { y: cy + 8, n: 3, dx: -6 }, { y: cy + 20, n: 3, dx: 6 }]; }
    else { pitch = Math.min(30, 100 / (z / 2)); r = 8; rows = [{ y: cy - 22, n: z / 2, dx: -pitch * 0.2, side: -1 }, { y: cy + 22, n: z / 2, dx: pitch * 0.2, side: 1 }]; }
    var span = rows[0].n * pitch, xc = 80;
    x0 = xc - span / 2 + pitch / 2;
    var halfH = box ? 36 : w12 ? 30 : vee ? r * 2.6 + 5 : r + 7, bx = xc - span / 2 - 9, bw = span + 18;
    var defs = '<defs><radialGradient id="' + gid + 'p" cx=".4" cy=".35" r=".75"><stop offset="0" class="at-xp0"/><stop offset="1" class="at-xp1"/></radialGradient>' +
      '<linearGradient id="' + gid + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="at-xb0"/><stop offset="1" class="at-xb1"/></linearGradient>' +
      '<filter id="' + gid + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    /* blokk (áttetsző) + belső vonalak */
    s += '<rect class="at-xblk" x="' + f(bx) + '" y="' + f(cy - halfH) + '" width="' + f(bw) + '" height="' + f(2 * halfH) + '" rx="9" style="fill:url(#' + gid + 'b)" filter="url(#' + gid + 'f)"/>';
    if (vee || w12) s += '<path class="at-xin" d="M' + f(bx + 4) + ' ' + cy + ' L' + f(bx + bw - 4) + ' ' + cy + '"/>';
    /* vezérlés (bal) – szíj/lánc hurok a főtengelytől a vezérműtengely(ek)ig; lendkerék (jobb) */
    var tx = bx - 7, camY = vee || w12 ? [cy - halfH + 8, cy + halfH - 8] : box ? [cy - 26, cy + 26] : [cy - r - 2];
    s += '<g class="at-xtim">' + camY.map(function (y) { return '<circle cx="' + f(tx) + '" cy="' + f(y) + '" r="3.6"/>'; }).join('') + '<circle cx="' + f(tx) + '" cy="' + cy + '" r="2.6"/>' +
      '<path d="M' + f(tx - 4) + ' ' + f(Math.min.apply(null, camY.concat([cy]))) + ' L' + f(tx - 4) + ' ' + f(Math.max.apply(null, camY.concat([cy]))) + ' M' + f(tx + 4) + ' ' + f(Math.min.apply(null, camY.concat([cy]))) + ' L' + f(tx + 4) + ' ' + f(Math.max.apply(null, camY.concat([cy]))) + '"/></g>';
    var fx = bx + bw + 4;
    s += '<rect class="at-xfly" x="' + f(fx) + '" y="' + f(cy - 20) + '" width="4" height="40" rx="1.5"/><rect class="at-xgb" x="' + f(fx + 5) + '" y="' + f(cy - 13) + '" width="' + f(Math.max(4, W - fx - 8)) + '" height="26" rx="4"/>';
    s += '<line class="at-crank" x1="' + f(tx) + '" y1="' + cy + '" x2="' + f(fx + 4) + '" y2="' + cy + '"/>';
    /* hengerek és dugattyúk */
    rows.forEach(function (rw, ri) {
      for (var i = 0; i < rw.n; i++) {
        var x = x0 + i * pitch + rw.dx;
        if (box) {
          /* fekvő henger: a hajtókar a főtengelytől kifelé, a dugattyú a henger külső végén */
          var yIn = cy + rw.side * 6, yOut = cy + rw.side * 34, y1 = Math.min(yIn, yOut), hh = Math.abs(yOut - yIn);
          s += '<rect class="at-xcyl" x="' + f(x - r) + '" y="' + f(y1) + '" width="' + f(2 * r) + '" height="' + f(hh) + '" rx="2"/>' +
            '<line class="at-xrod" x1="' + f(x) + '" y1="' + cy + '" x2="' + f(x) + '" y2="' + f(cy + rw.side * 22) + '"/>' +
            '<rect class="at-xpis" x="' + f(x - r + 1.2) + '" y="' + f(rw.side > 0 ? cy + 20 : cy - 30) + '" width="' + f(2 * r - 2.4) + '" height="10" rx="2" style="fill:url(#' + gid + 'p)"/>';
          cyls.push([x, cy + rw.side * 34]);
        } else {
          s += '<circle class="at-xcyl" cx="' + f(x) + '" cy="' + f(rw.y) + '" r="' + f(r) + '"/><circle class="at-xpis" cx="' + f(x) + '" cy="' + f(rw.y) + '" r="' + f(r * 0.8) + '" style="fill:url(#' + gid + 'p)"/>';
          if (o.diesel) s += '<circle class="at-xglow" cx="' + f(x + r * 0.45) + '" cy="' + f(rw.y - r * 0.45) + '" r="' + f(Math.max(0.9, r * 0.13)) + '"/>';
          else s += '<circle class="at-xspk" cx="' + f(x) + '" cy="' + f(rw.y) + '" r="' + f(Math.max(0.8, r * 0.12)) + '"/>';
          cyls.push([x, rw.y]);
        }
      }
    });
    /* turbó (csiga) + töltőlevegő-hűtő jelzés */
    if (o.turbo) {
      var tX = xc + span / 2 - 4, tY = cy + halfH + 6;
      s += '<path class="at-xturbo" d="M' + f(tX) + ' ' + f(tY) + ' m-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 m5 -2 a2 2 0 1 1 0 4"/><rect class="at-xic" x="' + f(xc - span / 2) + '" y="' + f(tY - 3) + '" width="' + f(Math.min(40, span * 0.5)) + '" height="7" rx="2"/>';
    }
    var lab = '';
    if (vee || w12) lab += '<text class="at-xt" x="' + f(bx + 3) + '" y="' + f(cy - halfH - 3) + '">' + esc((w12 ? 'W ' : 'V ') + VANG[id] + '°') + '</text>';
    var vbX = 0, vbY = 0, vbW = W, vbH = H;
    if (big) {
      var y1 = cy + halfH + (o.turbo ? 19 : 10), y2 = y1 + 9;
      vbX = -12; vbW = W + 24; vbY = -18; vbH = y2 + 5 - vbY;
      lab += '<text class="at-xt s" x="' + xc + '" y="' + f(cy - halfH - (vee || w12 ? 12 : 4)) + '" text-anchor="middle">' + esc(L.n + ' · ' + T('{n} henger', { n: z }) + (o.disp ? ' · ' + num(o.disp, 1) + ' l' : '')) + '</text>' +
        '<text class="at-xt s dim" x="' + xc + '" y="' + f(y1) + '" text-anchor="middle">' + esc(T('- - - főtengely') + (o.turbo ? ' · ' + T('turbó + töltőlevegő-hűtő') : '') + (o.diesel ? ' · ' + T('izzítógyertyák') : '')) + '</text>' +
        '<text class="at-xt s" x="' + f(tx - 6) + '" y="' + f(y2) + '">' + esc(T('◂ vezérlés')) + '</text>' +
        '<text class="at-xt s" x="' + f(W + 10) + '" y="' + f(y2) + '" text-anchor="end">' + esc(T('lendkerék → váltó ▸')) + '</text>';
    }
    return '<svg class="at-lay at-xray-eng' + (big ? ' big' : '') + '" viewBox="' + vbX + ' ' + vbY + ' ' + vbW + ' ' + vbH + '" role="img" aria-label="' + esc(T('{l} hengerelrendezés felülnézetből', { l: L.n })) + '">' + defs + s + lab + '</svg>';
  }
  /* villanyautó felülnézetben: akkupakk a padlóban (modulok) + villanymotor(ok) a tengelyeken */
  function evTopSvg(c, E) {
    var gid = 'atv' + (++ENG_GID), units = E.MO.units, nMod = clamp(Math.round(c.bat / 7.5), 4, 16), cols = Math.ceil(nMod / 2), s = '';
    s += '<defs><linearGradient id="' + gid + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="at-xp0"/><stop offset="1" class="at-xp1"/></linearGradient>' +
      '<filter id="' + gid + 'f" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    s += '<rect class="at-xblk" x="20" y="14" width="280" height="96" rx="40" filter="url(#' + gid + 'f)"/>';
    [[62, 8], [62, 108], [252, 8], [252, 108]].forEach(function (w) { s += '<rect class="at-xwheel" x="' + (w[0] - 14) + '" y="' + w[1] + '" width="28" height="10" rx="3"/>'; });
    s += '<line class="at-crank" x1="62" y1="18" x2="62" y2="106"/><line class="at-crank" x1="252" y1="18" x2="252" y2="106"/>';
    var px = 92, pw = 132, mw = pw / cols;
    s += '<rect class="at-xpack" x="' + px + '" y="30" width="' + pw + '" height="64" rx="5"/>';
    for (var i = 0; i < cols; i++) for (var j = 0; j < 2; j++) if (i * 2 + j < nMod) s += '<rect class="at-xmod" x="' + (px + 3 + i * mw).toFixed(1) + '" y="' + (34 + j * 29) + '" width="' + (mw - 4).toFixed(1) + '" height="26" rx="2" style="fill:url(#' + gid + 'c)"/>';
    var rearI = 0;
    units.forEach(function (u) { var x = u === 'e' ? 62 : 252, y = u === 'e' ? 62 : units.filter(function (q) { return q === 'h'; }).length > 1 ? (rearI++ ? 78 : 46) : 62; s += '<circle class="at-xmot" cx="' + x + '" cy="' + y + '" r="11"/><circle class="at-xspk" cx="' + x + '" cy="' + y + '" r="3"/>'; });
    s += '<text class="at-xt s" x="158" y="128" text-anchor="middle">' + esc(T('akkupakk: {k} kWh, {n} modul a padlóban', { k: c.bat, n: nMod })) + '</text>' +
      '<text class="at-xt s" x="62" y="-2" text-anchor="middle">' + esc(T('elöl')) + '</text><text class="at-xt s" x="252" y="-2" text-anchor="middle">' + esc(T('hátul')) + '</text>';
    return '<svg class="at-lay at-xray-eng big ev" viewBox="0 -12 320 146" role="img" aria-label="' + esc(T('Villanyautó felülnézetből: akkupakk és villanymotorok')) + '">' + s + '</svg>';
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
      return s + svgT(10, 18, T('kipufogógáz útja (dízel): oxidáló kat. → részecskeszűrő → SCR + AdBlue (NOx)'), 's') + svgT(10, 82, T('rövid városi úton nem melegszik fel eléggé: a szűrő nem ég ki, eltömődhet'), 's') + '</svg>';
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
  /* ---------- 4–5. rész magyarázó ábrái (saját SVG-k) ---------- */
  function gearSvg(cx, cy, r, n, cls) {                                          /* egyszerű fogaskerék */
    var d = '', k;
    for (k = 0; k < n * 2; k++) { var a = k * Math.PI / n, rr = k % 2 ? r : r + 4; d += (k ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' '; }
    return '<path class="' + (cls || 'at-i-gear') + '" d="' + d + 'Z"/><circle class="at-i-hub" cx="' + cx + '" cy="' + cy + '" r="' + Math.max(3, r * 0.25).toFixed(1) + '"/>';
  }
  var ILL4 = {
    gbox: function () {
      var s = SV + '420 150" role="img" aria-label="' + esc(T('Váltótípusok vázlatosan: kézi, automata, duplakuplungos, CVT, szekvenciális')) + '">';
      /* kézi: H-kapu */
      s += '<g transform="translate(10,10)"><path class="at-i-line" d="M10 20 L10 60 M40 20 L40 60 M70 20 L70 60 M10 40 L70 40"/><circle class="at-i-dot" cx="40" cy="40" r="5"/>' + svgT(40, 82, T('kézi (H-kapu)'), 's', 'middle') + svgT(6, 14, '1', 's') + svgT(36, 14, '3', 's') + svgT(66, 14, '5', 's') + svgT(6, 72, '2', 's') + svgT(36, 72, '4', 's') + svgT(66, 72, '6', 's') + '</g>';
      /* automata: bolygómű */
      s += '<g transform="translate(95,10)">' + gearSvg(40, 40, 30, 22, 'at-i-ring2') + gearSvg(40, 40, 9, 10) + gearSvg(40, 21, 7, 8) + gearSvg(56, 49, 7, 8) + gearSvg(24, 49, 7, 8) + svgT(40, 82, T('automata (bolygómű)'), 's', 'middle') + '</g>';
      /* DCT: két kuplung */
      s += '<g transform="translate(180,10)"><rect class="at-i-box" x="8" y="14" width="18" height="52" rx="3"/><rect class="at-i-box hot" x="28" y="22" width="12" height="36" rx="3"/><path class="at-i-line" d="M40 32 L78 32 M40 48 L78 48"/>' + gearSvg(56, 32, 6, 8) + gearSvg(70, 48, 6, 8) + svgT(42, 82, T('DCT: 2 kuplung, 2 tengely'), 's', 'middle') + '</g>';
      /* CVT: két kúpos tárcsa szíjjal */
      s += '<g transform="translate(265,10)"><path class="at-i-fill" d="M14 22 L30 40 L14 58 Z M46 22 L30 40 L46 58 Z" opacity=".7"/><path class="at-i-fill" d="M58 30 L68 40 L58 50 Z M78 30 L68 40 L78 50 Z" opacity=".7"/><path class="at-i-tube" d="M30 26 L68 33 M30 54 L68 47"/>' + svgT(46, 82, T('CVT: szíj, kúpos tárcsák'), 's', 'middle') + '</g>';
      /* szekvenciális: előre-hátra kar */
      s += '<g transform="translate(345,10)"><path class="at-i-line" d="M30 14 L30 66"/><circle class="at-i-dot" cx="30" cy="40" r="5"/>' + svgT(40, 22, '+', 'big') + svgT(40, 66, '−', 'big') + svgT(30, 82, T('szekvenciális'), 's', 'middle') + '</g>';
      return s + svgT(10, 112, T('Mindegyik ugyanazt teszi: a motor gyors forgását lassabb, de erősebb (nagyobb nyomatékú) kerékforgássá alakítja.'), 's') +
        svgT(10, 128, T('Különbség: hogyan vált (kuplung, folyadék, két kuplung, fokozatmentesen), mennyi idő alatt, mennyi veszteséggel.'), 's') + '</svg>';
    },
    ratio: function () {
      return SV + '420 130" role="img" aria-label="' + esc(T('Áttétel: kis fogaskerék hajt nagyot')) + '">' +
        gearSvg(70, 60, 16, 10) + gearSvg(118, 60, 30, 18) + svgT(70, 108, T('motor oldal'), 's', 'middle') + svgT(118, 108, T('kerék oldal'), 's', 'middle') +
        svgT(190, 38, T('áttétel i = fogszám₂ / fogszám₁ = 18 / 10 = 1,8'), '') + svgT(190, 58, T('fordulat a keréken: n / i  (lassabb)'), 's') + svgT(190, 74, T('nyomaték a keréken: T · i · η  (nagyobb)'), 's') +
        svgT(190, 94, T('rövid áttétel = nagy i: fürge, de pörög'), 's') + svgT(190, 110, T('hosszú áttétel = kis i: csendes, takarékos, lomhább'), 's') + '</svg>';
    },
    saw: function () {
      function teeth(x0, n, lab) {
        var s = '<g transform="translate(' + x0 + ',0)"><line class="at-i-line" x1="0" y1="110" x2="180" y2="110"/><line class="at-i-line" x1="0" y1="20" x2="0" y2="110"/><line class="at-i-red" x1="0" y1="30" x2="180" y2="30"/>';
        var w = 170 / n, top = 30, x = 0, low;
        for (var k = 0; k < n; k++) { low = k === 0 ? 100 : 30 + 70 * (1 - Math.pow(0.62, 4 / n)) * 0.9 + (n === 4 ? 18 : 0); s += '<path class="at-i-tube" d="M' + x.toFixed(1) + ' ' + (k ? low : 100).toFixed(1) + ' L' + (x + w).toFixed(1) + ' ' + top + '"/>'; if (k < n - 1) s += '<path class="at-i-dimline" d="M' + (x + w).toFixed(1) + ' ' + top + ' L' + (x + w).toFixed(1) + ' ' + low.toFixed(1) + '" stroke-dasharray="3 2"/>'; x += w; }
        return s + svgT(90, 126, lab, 's', 'middle') + '</g>';
      }
      return SV + '420 135" role="img" aria-label="' + esc(T('Fűrészfog-diagram 4 és 6 fokozattal')) + '">' + teeth(30, 4, T('4 fokozat: nagy fordulatesés váltáskor')) + teeth(230, 6, T('6 fokozat: kisebb ugrások')) +
        svgT(8, 14, T('fordulat ↑ (piros: fordulathatár), sebesség →'), 's') + '</svg>';
    },
    drives: function () {
      function car(x, lab, fr, rr, eng) {
        var s = '<g transform="translate(' + x + ',8)"><rect class="at-i-box" x="18" y="10" width="64" height="100" rx="14"/>';
        [[10, 22], [74, 22], [10, 82], [74, 82]].forEach(function (p, i) { var on = i < 2 ? fr : rr; s += '<rect class="at-i-tire' + (on ? ' drv' : '') + '" x="' + p[0] + '" y="' + p[1] + '" width="16" height="22" rx="3"/>'; });
        s += '<rect class="at-i-fill" x="38" y="' + (eng === 'f' ? 16 : 76) + '" width="24" height="18" rx="3"/>';
        if (rr && fr) s += '<path class="at-i-tube" d="M50 34 L50 82 M26 33 L74 33 M26 93 L74 93"/>'; else if (rr) s += '<path class="at-i-tube" d="M50 34 L50 92 M26 93 L74 93"/>'; else s += '<path class="at-i-tube" d="M26 33 L74 33"/>';
        return s + svgT(50, 126, lab, 's', 'middle') + '</g>';
      }
      return SV + '420 140" role="img" aria-label="' + esc(T('Elsőkerék-, hátsókerék- és összkerékhajtás felülnézetből')) + '">' + car(20, T('elsőkerék'), true, false, 'f') + car(160, T('hátsókerék'), false, true, 'f') + car(300, T('összkerék'), true, true, 'f') + '</svg>';
    },
    diff: function () {
      return SV + '420 140" role="img" aria-label="' + esc(T('Differenciálmű kanyarban: a külső kerék többet fordul')) + '">' +
        '<path class="at-i-ring" d="M40 130 A150 150 0 0 1 190 -20"/><path class="at-i-ring" d="M110 130 A80 80 0 0 1 190 50"/>' +
        '<rect class="at-i-tire drv" x="148" y="10" width="14" height="24" rx="3" transform="rotate(30 155 22)"/><rect class="at-i-tire drv" x="120" y="68" width="14" height="24" rx="3" transform="rotate(42 127 80)"/>' +
        svgT(176, 30, T('külső kerék: hosszabb ív → gyorsabban forog'), 's') + svgT(150, 92, T('belső kerék: rövidebb ív'), 's') +
        svgT(210, 116, T('nyitott diff: mindkét kerék ugyanannyi nyomatékot kap –'), 's') + svgT(210, 130, T('ha az egyik kipörög, a másik sem hajt. Az önzáró ezt korlátozza.'), 's') + '</svg>';
    },
    wt: function () {
      return SV + '420 140" role="img" aria-label="' + esc(T('Súlyátadás gyorsításkor: a súly hátra kerül')) + '">' +
        '<path class="at-i-fill" d="M70 70 Q90 40 160 38 L260 38 Q320 42 340 70 L350 92 L60 92 Z"/><circle class="at-i-tire" cx="110" cy="96" r="18"/><circle class="at-i-tire" cx="300" cy="96" r="18"/><line class="at-i-line" x1="20" y1="114" x2="400" y2="114"/>' +
        '<circle class="at-i-dot" cx="205" cy="62" r="5"/>' + arr(205, 62, 140, 62, 'at-i-arrow') + svgT(150, 56, T('tehetetlenség'), 's') + arr(300, 70, 300, 104, 'at-i-down') + svgT(306, 60, T('+ terhelés hátul'), 's') + svgT(56, 60, T('− elöl'), 's') +
        '<path class="at-i-dimline" d="M110 126 L300 126"/>' + svgT(205, 138, T('L = tengelytáv; ΔF = m · a · h / L'), 's', 'middle') + svgT(10, 14, T('rövidebb tengelytáv vagy magasabb tömegközéppont → több súly kerül hátra'), 's') + '</svg>';
    },
    ecu: function () {
      var sens = [T('fordulat (főtengely)'), T('levegő (MAP / MAF)'), T('lambdaszonda (O₂)'), T('kopogásérzékelő'), T('hőmérsékletek'), T('gázpedál')];
      var act = [T('befecskendezők'), T('gyújtás'), T('fojtószelep'), T('töltőnyomás (wastegate)'), T('vezérműállítás (VVT)')];
      var s = SV + '420 170" role="img" aria-label="' + esc(T('Motorvezérlő: érzékelők → vezérlő → beavatkozók')) + '">';
      sens.forEach(function (t, i) { var y = 14 + i * 24; s += '<rect class="at-i-box cool" x="4" y="' + y + '" width="126" height="18" rx="4"/>' + svgT(10, y + 13, t, 's') + arr(132, y + 9, 160, 82, 'at-i-arrow'); });
      s += '<rect class="at-i-fill" x="162" y="54" width="96" height="58" rx="8"/>' + svgT(210, 80, T('ECU'), 'big', 'middle') + svgT(210, 100, T('térképek + szabályozás'), 's', 'middle');
      act.forEach(function (t, i) { var y = 20 + i * 28; s += arr(260, 83, 290, y + 9, 'at-i-arrow') + '<rect class="at-i-box hot" x="292" y="' + y + '" width="124" height="18" rx="4"/>' + svgT(298, y + 13, t, 's'); });
      return s + svgT(4, 166, T('A vezérlő másodpercenként sokszor (minden égéshez) kiszámolja, mennyi üzemanyag és mikor szikra kell.'), 's') + '</svg>';
    },
    map: function () {
      var s = SV + '420 150" role="img" aria-label="' + esc(T('Térkép: fordulat × terhelés táblázat')) + '">', k = 0;
      for (var i = 0; i < 5; i++) for (var j = 0; j < 8; j++) { var v = 0.3 + 0.7 * (j / 7) * 0.6 + (i / 4) * 0.4; s += '<rect x="' + (60 + j * 34) + '" y="' + (10 + i * 22) + '" width="32" height="20" rx="3" style="fill:hsl(' + Math.round(220 - 200 * v) + ',70%,60%)" opacity=".8"/>'; k++; }
      s += svgT(196, 132, T('fordulat (1/min) →'), 's', 'middle') + svgT(6, 64, T('terhelés'), 's') + svgT(6, 78, T('↑'), 's');
      return s + svgT(60, 146, T('minden cella egy üzemállapot: a vezérlő a szomszédos cellák között interpolál'), 's') + '</svg>';
    },
    loop: function () {
      return SV + '420 120" role="img" aria-label="' + esc(T('Zárt és nyitott szabályozási kör')) + '">' +
        '<rect class="at-i-box" x="10" y="20" width="80" height="30" rx="5"/>' + svgT(50, 40, T('ECU'), '', 'middle') + arr(90, 35, 140, 35) + '<rect class="at-i-box hot" x="142" y="20" width="90" height="30" rx="5"/>' + svgT(187, 40, T('motor'), '', 'middle') + arr(232, 35, 282, 35) +
        '<rect class="at-i-box cool" x="284" y="20" width="126" height="30" rx="5"/>' + svgT(347, 40, T('lambdaszonda'), '', 'middle') + '<path class="at-i-arrow" d="M347 50 L347 72 L50 72 L50 52"/>' + svgT(200, 86, T('zárt kör: mér és javít (részterhelés, λ = 1)'), 's', 'middle') +
        svgT(200, 106, T('nyitott kör: csak a térkép szerint (teljes terhelés, dúsítás)'), 's', 'middle') + '</svg>';
    },
    ign: function () {
      var s = SV + '420 160" role="img" aria-label="' + esc(T('Nyomaték az előgyújtás függvényében: MBT és kopogási határ')) + '">';
      s += '<line class="at-i-line" x1="40" y1="130" x2="400" y2="130"/><line class="at-i-line" x1="40" y1="20" x2="40" y2="130"/>';
      var d = '';
      for (var x = 0; x <= 40; x += 1) { var y = 120 - 90 * (1 - 0.0016 * sq(x - 26)); d += (x ? 'L' : 'M') + (40 + x * 9) + ' ' + y.toFixed(1) + ' '; }
      s += '<path class="at-i-tube" d="' + d + '"/><rect class="at-i-hot2" x="' + (40 + 21 * 9) + '" y="20" width="' + (19 * 9) + '" height="110"/>' + '<line class="at-i-red" x1="' + (40 + 21 * 9) + '" y1="20" x2="' + (40 + 21 * 9) + '" y2="130"/>' +
        '<line class="at-i-dimline" x1="' + (40 + 26 * 9) + '" y1="25" x2="' + (40 + 26 * 9) + '" y2="130" stroke-dasharray="3 2"/>' + svgT(40 + 26 * 9 + 4, 36, T('MBT (legjobb nyomaték)'), 's') +
        svgT(40 + 21 * 9 - 4, 120, T('kopogási határ'), 's', 'end') + svgT(40 + 31 * 9, 110, T('kopogás!'), 's', 'middle') + svgT(220, 150, T('előgyújtás (° a felső holtpont előtt) →'), 's', 'middle') + svgT(4, 14, T('nyomaték ↑ – teljes terhelésen a kopogás előbb jön, mint az MBT'), 's') + '</svg>';
      return s;
    },
    knock: function () {
      function trace(x0, kn, lab) {
        var d = 'M' + x0 + ' 110 ', k;
        for (k = 0; k <= 60; k++) { var t = k / 60, y = 110 - 80 * Math.exp(-sq((t - 0.45) / 0.18)); if (kn && t > 0.42 && t < 0.75) y += 14 * Math.sin(k * 2.4) * Math.exp(-(t - 0.42) * 6); d += 'L' + (x0 + k * 3) + ' ' + y.toFixed(1) + ' '; }
        return '<path class="at-i-tube' + (kn ? ' bad' : '') + '" d="' + d + '"/>' + svgT(x0 + 90, 128, lab, 's', 'middle');
      }
      return SV + '420 140" role="img" aria-label="' + esc(T('Hengernyomás: normál égés és kopogás')) + '">' + trace(20, false, T('normál égés: egyenletes nyomás')) + trace(230, true, T('kopogás: rezgő nyomáscsúcsok')) +
        svgT(8, 14, T('hengernyomás a főtengely-elfordulás függvényében'), 's') + '</svg>';
    },
    lambda: function () {
      var s = SV + '420 160" role="img" aria-label="' + esc(T('Teljesítmény, hatásfok és kibocsátás a lambda függvényében')) + '">';
      s += '<line class="at-i-line" x1="40" y1="130" x2="400" y2="130"/>';
      function X(l) { return 40 + (l - 0.75) / 0.4 * 360; }
      function curve(f, cls) { var d = ''; for (var l = 0.75; l <= 1.151; l += 0.01) d += (l > 0.751 ? 'L' : 'M') + X(l).toFixed(1) + ' ' + (130 - 100 * f(l)).toFixed(1) + ' '; return '<path class="' + cls + '" d="' + d + '"/>'; }
      s += curve(function (l) { return lambdaF(l).p - 0.05; }, 'at-i-tube') + curve(function (l) { return (lambdaF(l).e - 0.85) * 5; }, 'at-i-air') + '<rect class="at-i-swept" x="' + X(0.99) + '" y="20" width="' + (X(1.01) - X(0.99)) + '" height="110"/>';
      [0.8, 0.9, 1, 1.1].forEach(function (l) { s += svgT(X(l), 144, num(l, 1), 's', 'middle'); });
      return s + svgT(X(0.86), 22, T('teljesítmény (csúcs λ ≈ 0,88)'), 's', 'middle') + svgT(X(1.05), 60, T('hatásfok'), 's', 'middle') + svgT(X(1), 156, T('λ = 1: itt tisztít a katalizátor'), 's', 'middle') + svgT(6, 14, T('dús ← λ → szegény'), 's') + '</svg>';
    },
    boost: function () {
      return SV + '420 130" role="img" aria-label="' + esc(T('Turbó és lefúvószelep (wastegate)')) + '">' +
        '<circle class="at-i-box hot" cx="120" cy="60" r="30"/>' + svgT(120, 64, T('turbina'), 's', 'middle') + '<circle class="at-i-box cool" cx="230" cy="60" r="30"/>' + svgT(230, 64, T('kompresszor'), 's', 'middle') + '<line class="at-i-line" x1="150" y1="60" x2="200" y2="60"/>' +
        arr(20, 60, 88, 60, 'at-i-arrow') + svgT(16, 50, T('kipufogógáz'), 's') + '<path class="at-i-arrow" d="M60 60 L60 100 L180 100"/>' + svgT(70, 116, T('wastegate: a gáz egy része a turbina mellett megy el'), 's') +
        arr(262, 60, 330, 60, 'at-i-arrow') + svgT(268, 50, T('sűrített levegő'), 's') + svgT(260, 92, T('a vezérlő a wastegate-tel'), 's') + svgT(260, 106, T('szabályozza a töltőnyomást'), 's') + '</svg>';
    },
    smoke: function () {
      var s = SV + '420 150" role="img" aria-label="' + esc(T('Dízel füstkorlát: kevés levegőhöz kevés gázolaj')) + '">';
      s += '<line class="at-i-line" x1="40" y1="120" x2="400" y2="120"/><line class="at-i-line" x1="40" y1="20" x2="40" y2="120"/>';
      s += '<path class="at-i-tube" d="M40 110 L180 60 L400 40"/><path class="at-i-red" d="M40 100 L180 50 L400 28" stroke-dasharray="4 3"/>' + svgT(230, 26, T('füstkorlát (λ_min)'), 's') + svgT(250, 70, T('gyári mennyiség'), 's');
      return s + svgT(220, 138, T('levegő a hengerben (töltőnyomás) →'), 's', 'middle') + svgT(4, 14, T('gázolaj / löket ↑ – a korlát fölött kormos füst, túlmelegedés'), 's') + '</svg>';
    },
    regen: function () {
      return SV + '420 120" role="img" aria-label="' + esc(T('Rekuperáció: fékezéskor a villanymotor generátorként tölt')) + '">' +
        '<rect class="at-i-cell" x="20" y="40" width="90" height="40" rx="6"/>' + svgT(65, 64, T('akku'), 's', 'middle') + '<circle class="at-i-box cool" cx="210" cy="60" r="26"/>' + svgT(210, 64, T('motor'), 's', 'middle') + '<circle class="at-i-tire" cx="340" cy="60" r="28"/>' +
        arr(310, 50, 240, 50, 'at-i-down') + arr(182, 50, 112, 50, 'at-i-down') + svgT(150, 30, T('fékezés: energia vissza'), 's', 'middle') + arr(112, 72, 182, 72, 'at-i-arrow') + arr(240, 72, 310, 72, 'at-i-arrow') + svgT(210, 108, T('erősebb rekuperáció: több visszatöltés, „egypedálos” vezetés'), 's', 'middle') + '</svg>';
    },
    pedal: function () {
      var s = SV + '420 150" role="img" aria-label="' + esc(T('Gázpedál-görbék: lineáris, progresszív, sport')) + '">';
      s += '<line class="at-i-line" x1="40" y1="120" x2="240" y2="120"/><line class="at-i-line" x1="40" y1="20" x2="40" y2="120"/>';
      function c(f, cls, t, ty) { var d = ''; for (var x = 0; x <= 1.001; x += 0.05) d += (x ? 'L' : 'M') + (40 + x * 200).toFixed(1) + ' ' + (120 - 100 * f(x)).toFixed(1) + ' '; return '<path class="' + cls + '" d="' + d + '"/>' + svgT(250, ty, t, 's'); }
      s += c(function (x) { return x; }, 'at-i-tube', T('lineáris'), 66) + c(function (x) { return x * x; }, 'at-i-air', T('progresszív: eleje finom'), 106) + c(function (x) { return Math.sqrt(x); }, 'at-i-red', T('sport: kis pedálútra sok nyomaték'), 30);
      return s + svgT(140, 138, T('pedálállás →'), 's', 'middle') + svgT(4, 14, T('kért nyomaték ↑ – a csúcsteljesítmény mindhárom görbénél ugyanannyi'), 's') + '</svg>';
    }
  };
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
      { k: 'f.d', kind: 'range', min: 240, max: 400, step: 2, unit: 'mm', label: T('Elöl: tárcsaátmérő'), dir: [T('nagyobb tárcsa: több hőtároló tömeg → kevesebb fékfáradás (hidegen a féktávot a gumi szabja meg) – de nehezebb, drágább, nagyobb felni kell'), T('kisebb tárcsa: könnyebb, olcsóbb – de hamarabb túlmelegszik')] },
      { k: 'f.pist', kind: 'pist', label: T('Elöl: féknyereg') },
      { k: 'r.type', kind: 'opt', list: BTYPES, label: T('Hátul: fék típusa') },
      { k: 'r.mat', kind: 'opt', list: BMATS, label: T('Hátul: tárcsa anyaga') },
      { k: 'r.d', kind: 'range', min: 180, max: 380, step: 2, unit: 'mm', label: T('Hátul: tárcsa- / dobátmérő'), dir: [T('nagyobb: több fékerő hátul – vigyázat, a hátsó kerék nem blokkolhat elsőként!'), T('kisebb: könnyebb, olcsóbb; hátul kisebb a fékerő-igény')] },
      { k: 'r.pist', kind: 'pist', label: T('Hátul: féknyereg') },
      { k: 'pad', kind: 'opt', list: PADS, label: T('Fékbetét (mindkét tengely)') },
      { k: 'hb', kind: 'opt', list: HBS, label: T('Rögzítőfék (kézifék)') }],
      info: function () {
        return ILL.brake() + '<p>' + esc(T('Fékezéskor a mozgási energia (½·m·v²) hővé alakul a tárcsában (dobban). Egy 1300 kg-os autó 100 km/h-ról megállva kb. 0,5 MJ hőt termel – ennek nagy része az első tárcsákba megy, mert fékezéskor a súly előre kerül. Ha a következő fékezésig nem hűl le, a tárcsa egyre melegebb lesz: ez a fékfáradás.')) + '</p>' +
          '<p>' + esc(T('Miért nem lesz hosszabb hidegen a féktáv egy nehezebb autónál? Amíg a gumi tapadása a határ (ABS-sel), a fékerő a tömeggel arányos (F = μ·m·g), így a lassulás a = μ·g ugyanannyi: d = v²/(2·μ·g). A tömeg és a tárcsaméret a fékfáradásban számít: több tömeg több hőt termel, a nagyobb (nehezebb) tárcsa több hőt tárol – kevésbé melegszik, ezért 10 fékezés után is jobban fog.')) + '</p>' +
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
          ILL2.ats() + P(T('A dízel részecskéket (kormot) és nitrogén-oxidokat (NOx) bocsát ki: a részecskeszűrő a kormot fogja meg, és időnként „kiégeti” – ehhez hosszabb, gyorsabb út kell. Városi rövid utakon nem melegszik fel eléggé, és eltömődhet. A NOx-ot az SCR-katalizátor alakítja át AdBlue (karbamidoldat) segítségével. A szűrő eltávolítása közúton tilos.')) +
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
          ILL2.balance() + P(T('Rezgés: a soros 4 hengeresben a dugattyúk mozgásából fordulatonként kétszer rezgés marad (másodrendű) – nagyobb (kb. 2 l fölötti) motorba ezért gyakran kiegyensúlyozó tengelyt építenek. A soros 3-as billeg. A soros 6, a V12 és a boxer 6 tökéletesen kiegyensúlyozott. A V6 a kettő között: gyakran kiegyensúlyozó tengely kell.')) +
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
  /* ---------- 4. rész választói ---------- */
  var HGROUPS = [USEGROUP,
    { id: 'valto', ico: '⚙️', n: T('Váltó és áttétel'),
      sum: function (c) { if (c.pt === 'ev') return byId(EVG, c.evg).n; var B = byId(GBOX, c.gbox); return B.n + (B.ng ? ' · ' + c.ng + T(' fokozat') : '') + ' · ' + byId(RATIOS, c.ratio).n; },
      items: [
        { k: 'gbox', kind: 'opt', list: GBOX, label: T('Váltó típusa'), when: function (c) { return c.pt !== 'ev'; } },
        { k: 'ng', kind: 'opt', list: NGS, label: T('Fokozatok száma'), when: function (c) { return c.pt !== 'ev' && !!byId(GBOX, c.gbox).ng; } },
        { k: 'ratio', kind: 'opt', list: RATIOS, label: T('Áttétel (végáttétel)'), when: function (c) { return c.pt !== 'ev'; } },
        { k: 'fd', kind: 'range', min: 2.2, max: 5.5, step: 0.05, unit: '', label: T('Végáttétel (haladó)'), when: function (c) { return c.pt !== 'ev' && c.ratio === 'egyedi'; },
          dir: [T('nagyobb szám = rövidebb áttétel: erősebb gyorsulás, de magasabb fordulat, több fogyasztás, korábban éri el a fordulathatárt'), T('kisebb szám = hosszabb áttétel: alacsony fordulat, takarékos, de lomhább; túl hosszú áttételnél a végsebesség is csökken')] },
        { k: 'evg', kind: 'opt', list: EVG, label: T('Villanyautó: áttétel'), when: function (c) { return c.pt === 'ev'; } }],
      info: function () {
        return ILL4.gbox() + P(T('A belsőégésű motor csak egy fordulattartományban ad jó nyomatékot (kb. 1500–6500/min), az autónak viszont 0-tól 200 km/h fölöttig kell mennie. A váltó ezért több áttételt kínál: induláskor rövidet (nagy nyomatéksokszorozás), gyorsan hosszút (alacsony fordulat). A kézi váltónál a vezető vált kuplunggal; az automata nyomatékváltóval és bolygóművekkel; a duplakuplungos a következő fokozatot előre bekapcsolja, és csak a két kuplung cserél; a CVT fokozatmentes; a szekvenciális versenyváltó kutyakörmös, előre-hátra kapcsolt.')) +
          ILL4.ratio() + P(T('Az összáttétel a váltó fokozatának és a végáttételnek (differenciálmű) a szorzata. A kerék nyomatéka T·i·η, a fordulata n/i, a sebesség v = n · π · r / (30 · i). Rövid áttétel (nagy i): fürgébb, de 130 km/h-n magasabb fordulat → több fogyasztás és zaj; hosszú áttétel: fordítva.')) +
          ILL4.saw() + P(T('A fűrészfog-diagram mutatja, mi történik váltáskor: felváltásnál a fordulat leesik. Kevés fokozatnál (4) nagy az esés, a motor kiesik a legjobb tartományból; sok fokozatnál (6–8) kisebb, és az utolsó fokozat lehet „takarékossági” (overdrive): abban a motor 130 km/h-n is alacsony fordulaton jár, de már nem éri el benne a csúcsteljesítményt – a végsebességet gyakran egy fokozattal lejjebb éri el.')) +
          P(T('Villanyautónál a motor 0-tól kb. 16 000/min-ig jól működik, ezért általában egy fix áttétel (reduktor) elég; kétfokozatú váltót főleg nagy teljesítményű autók használnak a gyorsabb indulásért és a nagyobb végsebességért.'));
      } },
    { id: 'hajtott', ico: '🛞', n: T('Hajtott tengely és differenciálmű'),
      sum: function (c) { return (c.pt === 'ev' ? T('a motorok helye szerint') : byId(DRIVES, c.drv).n) + ' · ' + byId(LDIFFS, c.ldiff).n; },
      items: [
        { k: 'drv', kind: 'opt', list: DRIVES, label: T('Hajtott kerék'), when: function (c) { return c.pt !== 'ev'; } },
        { k: 'evdrv', kind: 'note', html: function (c) { return '<p class="muted">' + esc(T('Villanyautónál a hajtott tengelyt a motorok helye adja (3. rész: „Motorok száma és helye”).')) + '</p>'; }, when: function (c) { return c.pt === 'ev'; } },
        { k: 'ldiff', kind: 'opt', list: LDIFFS, label: T('Differenciálmű (a hajtott tengelyen)') },
        { k: 'wbref', kind: 'note', html: function (c) { return '<p class="at-ref">📏 ' + esc(T('Tengelytáv: {w} cm – az 1. részben állítod. A gyorsításkori súlyátadás ~ h / L: rövidebb tengelytávnál több súly kerül hátra (hátsókerekesnél jó, elsőkerekesnél rossz).', { w: c.wb })) + ' <a href="#/autotervezo">' + esc(T('→ 1. rész')) + '</a></p>'; } }],
      info: function () {
        return ILL4.drives() + P(T('Elsőkerék-hajtásnál a motor, a váltó és a differenciálmű egy egységben, elöl van: könnyű, olcsó, sok hely marad bent. Gyorsításkor viszont a súly hátra kerül, az első kerék tapadása csökken – erős motornál kipörög. Hátsókerék-hajtásnál fordítva: gyorsításkor több súly jut a hajtott kerékre, de kell kardántengely. Összkerékhajtással mind a négy kerék húz: erős motorral a leggyorsabb indulás és csúszós úton a legjobb tapadás – de nehezebb, drágább, többet fogyaszt, és a fékezésen nem segít.')) +
          ILL4.wt() + P(T('A súlyátadás nagysága ΔF = m · a · h / L: a tömegközéppont magasságától (h) és a tengelytávtól (L) függ. Ezért a hosszú tengelytávú autó gyorsításkor kevésbé „ül le” hátul.')) +
          ILL4.diff() + P(T('A differenciálmű kanyarban engedi, hogy a külső kerék gyorsabban forogjon a belsőnél. A nyitott differenciálmű mindkét kerékre ugyanakkora nyomatékot ad: ha az egyik (a tehermentesült belső) kipörög, a másik sem tud többet átvinni. Az önzáró (LSD) belső súrlódással korlátozza a különbséget, az elektronikus tengelykapcsolóval, szoftverrel vezérelve.'));
      } }
  ];
  /* ---------- 5. rész választói ---------- */
  function isPetrol(c) { return c.pt !== 'ev' && c.pt !== 'dizel'; }
  var MAPDEF = {
    ign: { n: T('Előgyújtás'), u: '°', st: 0.5, d: 1, lo: -10, hi: 12, rows: 8, when: isPetrol,
      dir: [T('több előgyújtás: az MBT-ig több nyomaték – a kopogási határ fölött kopogás, a kopogásérzékelő visszaveszi'), T('kevesebb előgyújtás: biztonságosabb, de kevesebb nyomaték és forróbb kipufogógáz')] },
    lam: { n: T('Cél-lambda (λ)'), u: '', st: 0.01, d: 2, lo: -0.2, hi: 0.1, rows: 8, when: isPetrol,
      dir: [T('szegényebb (nagyobb λ): kevesebb fogyasztás részterhelésen – teljes terhelésen túlmelegedés, részterhelésen λ ≠ 1 → a katalizátor nem tisztít'), T('dúsabb (kisebb λ): hűti a hengert, kevesebb kopogás, λ ≈ 0,88-ig több teljesítmény – de több fogyasztás, CO és korom')] },
    bst: { n: T('Töltőnyomás'), u: 'bar', st: 0.05, d: 2, lo: -1.5, hi: 1.0, rows: 1, when: function (c) { return c.pt === 'turbo' || c.pt === 'dizel'; },
      dir: [T('több töltőnyomás: több levegő → több nyomaték, de több hő (kipufogógáz), nagyobb kopogásveszély, nagyobb terhelés a turbónak, a hajtásláncnak'), T('kevesebb töltőnyomás: kíméletesebb, takarékosabb, de kevesebb erő')] },
    iq: { n: T('Befecskendezett mennyiség'), u: '%', st: 2, d: 0, lo: -30, hi: 40, rows: 8, when: function (c) { return c.pt === 'dizel'; },
      dir: [T('több gázolaj: több nyomaték – amíg van hozzá levegő; a füstkorlát fölött korom, hő'), T('kevesebb gázolaj: kevesebb erő, kevesebb korom')] },
    soi: { n: T('Befecskendezés kezdete (előbefecskendezés)'), u: '°', st: 0.5, d: 1, lo: -6, hi: 8, rows: 8, when: function (c) { return c.pt === 'dizel'; },
      dir: [T('korábbi befecskendezés: jobb hatásfok egy határig, de nagyobb égési csúcshőmérséklet → több NOx, hangosabb'), T('későbbi befecskendezés: kevesebb NOx, de rosszabb hatásfok, forróbb kipufogógáz')] }
  };
  var PGROUPS = [USEGROUP,
    { id: 'ecuprof', ico: '💻', n: T('Profil és üzemanyag'),
      sum: function (c) { var p = byId(PROFILES, c.ecu.prof, true); return (p ? p.n : T('Egyedi (módosított)')) + (isPetrol(c) ? ' · ' + byId(OCTS, c.ecu.oct).n : ''); },
      items: [
        { k: 'ecu.prof', kind: 'opt', list: PROFILES, label: T('Térképprofil (a gyárihoz képest; a „Gyári” mindent visszaállít)') },
        { k: 'ecu.oct', kind: 'opt', list: OCTS, label: T('Üzemanyag (oktánszám)'), when: isPetrol }],
      info: function () {
        return ILL4.ecu() + P(T('A motorvezérlő (ECU) egy kis számítógép. Érzékelőkből tudja a fordulatot (főtengely-jeladó), a beszívott levegő mennyiségét (MAP: szívócső-nyomás, MAF: légtömegmérő), a keverék összetételét (lambdaszonda), a kopogást (kopogásérzékelő – egy „mikrofon” a blokkon), a hőmérsékleteket és a gázpedál állását. Ebből számolja ki minden égéshez, mennyi üzemanyagot fecskendezzen be és mikor adjon szikrát, mennyire nyissa a fojtószelepet és a turbó wastegate-jét, és hogyan állítsa a vezérműtengelyt (VVT).')) +
          ILL4.map() + P(T('A „motorprogramozás” lényege a térképek (táblázatok) beállítása: minden fordulat × terhelés cellához egy érték tartozik (előgyújtás, lambda, töltőnyomás, befecskendezett mennyiség). A gyári térkép kompromisszum: minden üzemanyag-minőségre, hőségre, magasságra, hosszú élettartamra és a kibocsátási előírásokra hangolják. Ezért van benne tartalék – ezt használja el a sportosabb térkép, cserébe kockázatért.')) +
          ILL4.loop() + P(T('Részterhelésen a vezérlő zárt körben dolgozik: a lambdaszonda méri az oxigént, és a befecskendezést λ = 1-re javítja – csak így tud a háromutas katalizátor tisztítani. Teljes terhelésen nyitott kör: a térkép szerint dúsít (λ ≈ 0,8–0,9), mert a többlet üzemanyag párolgása hűti a hengert és a kipufogószelepet.')) +
          P(T('Az oktánszám a benzin kopogásállósága: nagyobb oktánszámmal később kezd kopogni a keverék, így több előgyújtás és töltőnyomás fér bele. A gyári térkép 95-re készül; magasabb oktánnal a kopogásszabályozás magától is enged egy kicsit, de igazán csak a hozzáhangolt térkép használja ki.'));
      } },
    { id: 'terkep', ico: '🗺️', n: T('Térképek (fordulat × terhelés)'), empty: T('Villanyautónál nincs gyújtás és befecskendezés – a villanyhajtás beállításait lent, a „Villanyhajtás vezérlése” csoportban találod.'),
      sum: function (c) { return c.pt === 'ev' ? T('villanyautó') : c.pt === 'dizel' ? T('mennyiség, kezdet, töltőnyomás') : T('előgyújtás, lambda') + (c.pt === 'turbo' ? T(', töltőnyomás') : ''); },
      items: ['ign', 'lam', 'iq', 'soi', 'bst'].map(function (k) { return { k: 'ecu.' + k, map: k, kind: 'map', label: MAPDEF[k].n, when: MAPDEF[k].when, dir: MAPDEF[k].dir }; }),
      info: function () {
        return ILL4.ign() + P(T('Előgyújtás: a szikra még a felső holtpont előtt pattan, mert az égésnek idő kell. Az optimális (MBT) szöget fordulat és terhelés szerint keresik meg a fékpadon. Ha túl korán gyújt, a nyomás még a dugattyú felfelé mozgása közben nő meg: kopogás. Nagy terhelésen (és turbónál) a kopogási határ az MBT előtt van, ott a gyári térkép tartalékkal a határ alatt marad.')) +
          ILL4.knock() + P(T('Kopogáskor a keverék egy része nem a szikrától égve, hanem magától robban fel: éles nyomáslökés, fémes „csörgés”. Tartósan dugattyút, hengerfejtömítést tör. A kopogásérzékelő ezt hallja, és hengerenként visszaveszi az előgyújtást – a motor védi magát, de a teljesítmény csökken.')) +
          ILL4.lambda() + P(T('λ = levegő / sztöchiometrikus levegő. λ = 1 (benzinnél ~14,7 kg levegő / 1 kg benzin) kell a katalizátornak; λ ≈ 0,88 körül a legnagyobb a teljesítmény; λ ≈ 1,05 körül a legjobb a hatásfok. Teljes terhelésen szegény keveréknél a henger túlmelegszik.')) +
          ILL4.boost() + P(T('Turbónál a töltőnyomást a wastegate szabályozza: ha nyitva van, a kipufogógáz egy része elkerüli a turbinát. Több töltőnyomás = több levegő = több nyomaték – de forróbb kipufogógáz, nagyobb kopogásveszély, nagyobb terhelés a turbónak, a dugattyúknak és a váltónak. A turbónak is van határa: a kompresszor egy nyomás fölött már csak melegíti a levegőt.')) +
          ILL4.smoke() + P(T('Dízelnél nincs fojtószelep és szikra: a nyomatékot a befecskendezett gázolaj mennyisége adja. A vezérlő füstkorláttal védi a motort: ha kevés a levegő (pl. alacsony fordulaton, mielőtt a turbó felpörög), nem enged több gázolajat, mert kormos füst és túlmelegedés lenne. A befecskendezés kezdete a hatásfokot és a NOx-ot befolyásolja.')) +
          P(T('Szerkesztés: kattints egy cellára (Shift + kattintás: tartomány), vagy a táblázaton a nyilakkal mozogj, Shift + nyíl: kijelölés, + / − (vagy PageUp / PageDown): érték, S: simítás, Delete: gyári érték. A piros keretes cellában kopog a motor, a pötty a módosított cellát jelöli, a kék sarok a mostani üzemállapotot 130 km/h-n, a sávozott sorok zárt körben (λ = 1) működnek.'));
      } },
    { id: 'hatar', ico: '🚦', n: T('Határok és vezetéstámogatás'),
      sum: function (c) { return (c.pt === 'ev' ? '' : (c.ecu.drev >= 0 ? '+' : '') + c.ecu.drev + '/min · ') + byId(PEDALS, c.ecu.pedal).n + ' · ' + byId(TCS, c.ecu.tc).n; },
      items: [
        { k: 'ecu.drev', kind: 'range', min: -1000, max: 800, step: 100, unit: '/min', label: T('Fordulathatár (a gyárihoz képest)'), when: function (c) { return c.pt !== 'ev'; },
          dir: [T('magasabb fordulathatár: tovább lehet húzni egy fokozatot (ha a motor ott még erős), de a dugattyúk, hajtókarok, szelepek terhelése a fordulat négyzetével nő'), T('alacsonyabb: kíméletesebb, takarékos – kevesebb csúcsteljesítmény, ha az a határ közelében van')] },
        { k: 'ecu.smoke', kind: 'range', min: 1.0, max: 1.45, step: 0.05, unit: 'λ', label: T('Füstkorlát (legkisebb lambda)'), when: function (c) { return c.pt === 'dizel'; },
          dir: [T('nagyobb λ: tisztább, kevesebb korom – de alacsony fordulaton kevesebb nyomaték'), T('kisebb λ: több nyomaték alul, de kormos füst, a részecskeszűrő hamar telítődik')] },
        { k: 'ecu.pedal', kind: 'opt', list: PEDALS, label: T('Gázpedál-görbe') },
        { k: 'ecu.launch', kind: 'opt', list: LAUNCHES, label: T('Rajtautomatika') },
        { k: 'ecu.tc', kind: 'opt', list: TCS, label: T('Kipörgésgátló') }],
      info: function () {
        return ILL4.pedal() + P(T('A mai autóban a gázpedál nincs közvetlenül összekötve a fojtószeleppel („drive-by-wire”): a vezérlő a pedálállásból kért nyomatékot számol. A sport görbe kis pedálútra sok nyomatékot kér – élénkebbnek érződik, de a csúcsteljesítmény nem nő. A progresszív görbe az elején finom.')) +
          P(T('A fordulathatárt a vezérlő szikra- vagy befecskendezés-elvétellel tartja. A rajtautomatika álló helyzetben egy beállított fordulaton tartja a motort (turbónál felépíti a töltőnyomást), és a kipörgésgátlóval együtt adagolja a nyomatékot. A kipörgésgátló a kerekek fordulatát figyeli, és ha a hajtott kerék kipörög, visszaveszi a nyomatékot.'));
      } },
    { id: 'evecu', ico: '🔌', n: T('Villanyhajtás vezérlése'), empty: T('Ez a csoport villanyautóhoz tartozik.'),
      sum: function (c) { return c.pt === 'ev' ? c.ecu.evp + '% · ' + T('rekuperáció {r}%', { r: c.ecu.regen }) + ' · ' + c.ecu.batT + ' °C' : T('nem villanyautó'); },
      items: [
        { k: 'ecu.evp', kind: 'range', min: 60, max: 110, step: 5, unit: '%', label: T('Teljesítménykorlát (a motor és az inverter áramkorlátja)'), when: function (c) { return c.pt === 'ev'; },
          dir: [T('nagyobb: gyorsabb, de több hő a motorban, az inverterben és az akkuban; pályán hamarabb visszaszabályoz'), T('kisebb: kíméli az akkut, hidegben, pályán tovább bírja')] },
        { k: 'ecu.regen', kind: 'range', min: 0, max: 100, step: 10, unit: '%', label: T('Rekuperáció erőssége'), when: function (c) { return c.pt === 'ev'; },
          dir: [T('erősebb: több visszatöltött energia városban, kevesebb fékbetét-kopás, „egypedálos” vezetés'), T('gyengébb: inkább gurul, finomabb – a fék több hőt kap')] },
        { k: 'ecu.batT', kind: 'range', min: 40, max: 60, step: 1, unit: '°C', label: T('Akku hőhatár (efölött visszaveszi a teljesítményt)'), when: function (c) { return c.pt === 'ev'; },
          dir: [T('magasabb: pályán tovább megy teljes erővel, de gyorsabban öregszik az akku'), T('alacsonyabb: kíméli az akkut, de hamarabb lassul pályán')] }],
      info: function () { return ILL4.regen() + P(T('A villanyautó vezérlője az inverter áramát szabályozza: ebből lesz a motor nyomatéka. A teljesítménykorlátot a motor, az inverter és az akku hőterhelése szabja meg. Fékezéskor a motor generátorként működik (rekuperáció), és visszatölti az akkut. Az akku hőhatára fölött a vezérlő visszaveszi a teljesítményt, hogy a cellák ne öregedjenek túl gyorsan.')); } }
  ];
  var PART_GROUPS = { alap: GROUPS, aero: AGROUPS, motor: MGROUPS, hajtas: HGROUPS, ecu: PGROUPS };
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
    if (!c.ecu || typeof c.ecu !== 'object') c.ecu = clone(DEF23.ecu);
    /* 4–5. rész */
    var e = c.ecu;
    ['ign', 'lam', 'bst', 'iq', 'soi'].forEach(function (x) {
      var n = x === 'bst' ? 8 : 64;
      if (!Array.isArray(e[x]) || e[x].length !== n) e[x] = null;
      else e[x] = e[x].map(function (v) { v = +v; return isFinite(v) ? v : 0; });
    });
    ['boost', 'lambda', 'rev'].forEach(function (x) { delete e[x]; });          /* a régi (3. részbeli) egyszerű mezők */
    e.drev = clamp(Math.round((+e.drev || 0) / 100) * 100, -1000, 800);
    e.smoke = clamp(+e.smoke || 1.25, 1.0, 1.45);
    e.evp = clamp(Math.round(+e.evp || 100), 60, 110); e.regen = clamp(Math.round(e.regen != null ? +e.regen : 60), 0, 100); e.batT = clamp(Math.round(+e.batT || 50), 40, 60);
    if (!byId(OCTS, e.oct, true)) e.oct = '95';
    if (!byId(PEDALS, e.pedal, true)) e.pedal = 'lin';
    if (!byId(LAUNCHES, e.launch, true)) e.launch = 'ki';
    if (!byId(TCS, e.tc, true)) e.tc = 'be';
    if (!byId(PROFILES, e.prof, true)) e.prof = 'egyedi';
    if (!byId(GBOX, c.gbox, true)) c.gbox = 'kezi';
    var GBx = byId(GBOX, c.gbox);
    if (c.pt === 'hibrid') c.gbox = 'cvt', GBx = byId(GBOX, 'cvt');
    if (GBx.ng) c.ng = String(clamp(+c.ng || +GBx.def, GBx.ng[0], GBx.ng[1]));
    if (!byId(RATIOS, c.ratio, true)) c.ratio = 'kozep';
    c.fd = Math.round(clamp(+c.fd || 3.7, 2.2, 5.5) * 20) / 20;
    if (!byId(DRIVES, c.drv, true)) c.drv = 'fwd';
    if (!byId(LDIFFS, c.ldiff, true)) c.ldiff = 'nyitott';
    if (!byId(EVG, c.evg, true)) c.evg = 'red1';
  }
  function disabledWhy(c, k, o) {
    if ((k === 'f.mat' || k === 'r.mat') && o.id !== 'vas') {
      var b = c[k.charAt(0)];
      if (b.type === 'dob') return T('dobfék csak öntöttvas');
      if (b.type === 'tomor') return T('tömör tárcsa csak öntöttvas');
    }
    if (k === 'pad' && c.f.mat !== 'vas' && c.r.mat !== 'vas') return T('karbon tárcsához saját betét jár');
    if (k === 'lay' && c.pt === 'dizel' && (o.id === 'w12' || o.id === 'b6')) return T('ilyen dízelmotor sorozatban nem készült');
    if (k === 'gbox' && c.pt === 'hibrid' && o.id !== 'cvt') return T('itt a hibridhez bolygóműves e-CVT tartozik');
    if (k === 'ecu.oct' && o.id !== '95' && false) return '';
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
    if (it.k === 'fd') return S.fmtNum(v, 2, 'fix') + ' : 1';
    if (it.k === 'ecu.drev') return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v) + '/min';
    if (it.k === 'ecu.smoke') return 'λ ≥ ' + S.fmtNum(v, 2, 'fix');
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
    ['score', T('Mennyire illik a választott használatra'), '/100', 0, 1, function (m) { return Math.round(m.score) + ' / 100'; }, 'EMHP'],
    ['mass', T('Tömeg (menetkész)'), 'kg', 0, -1, null, 'AEMH'],
    ['wf', T('Tömegeloszlás elöl / hátul'), '%', 0, 0, function (m) { var f = Math.round(m.wf * 100); return f + ' / ' + (100 - f); }, 'AMH'],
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
    ['lap', T('Köridő a mintapályán'), '', 1, -1, function (m) { return lapStr(m.lap); }, 'AEMHP'],
    ['kw', T('Legnagyobb teljesítmény'), 'kW', 0, 1, function (m) { return Math.round(m.kw) + ' kW (' + Math.round(m.kw * 1.36) + T(' LE') + ')'; }, 'MP'],
    ['nm', T('Legnagyobb nyomaték'), 'Nm', 0, 1, function (m) { return Math.round(m.nm) + ' Nm' + (m.E.ev ? T(' (0/min-tól)') : ' @ ' + m.E.tLo + (m.E.tHi - m.E.tLo > 200 ? '–' + m.E.tHi : '') + '/min'); }, 'MP'],
    ['nm15', T('Nyomaték 1500/min-nél'), 'Nm', 0, 1, null, 'M'],
    ['spec', T('Fajlagos teljesítmény'), 'kW/l', 0, 1, null, 'M'],
    ['wkw', T('Tömeg / teljesítmény'), 'kg/kW', 1, -1, null, 'M'],
    ['acc', T('0→100 km/h'), 's', 1, -1, function (m) { return num(m.acc, 1) + ' s' + (m.accTrac ? T(' (a hajtott kerekek kipörögnek)') : ''); }, 'AMHP'],
    ['el80', T('Rugalmasság 80→120 km/h'), 's', 1, -1, function (m) { return num(m.el80, 1) + ' s' + (m.E.ev ? '' : m.el80kd ? T(' (visszaváltással)') : T(' (legfelső fokozatban)')); }, 'H'],
    ['rpm130', T('Motorfordulat 130 km/h-n (legfelső fokozat)'), '1/min', 0, -1, function (m) { return S.fmtNum(Math.round(m.rpm130 / 50) * 50, 0) + '/min'; }, 'H'],
    ['gstep', T('Legnagyobb fordulatesés felváltáskor'), '1/min', 0, -1, function (m) { return S.fmtNum(Math.round(m.gstep / 50) * 50, 0) + '/min'; }, 'H'],
    ['etaDL', T('Hajtáslánc hatásfoka gyorsításkor'), '%', 1, 1, function (m) { return num(m.etaDL, 1) + ' %' + (m.E.ev ? T(' (akkutól a kerékig)') : ''); }, 'H'],
    ['clutch', T('Kuplung várható élettartama'), 'km', -1, 1, function (m) { return S.fmtNum(Math.round(m.clutch / 1000) * 1000, 0) + ' km' + (m.trk ? T(' (≈ {n} pályanap)', { n: Math.round(m.clutch / 250) }) : ''); }, 'H', 'nod'],
    ['svcDL', T('Váltó, kuplung, hajtás szervize / 10 000 km'), 'Ft', -1, -1, function (m) { return ft(m.svcDL); }, 'H'],
    ['lifePct', T('Motor várható élettartama (a gyárihoz képest)'), '%', 0, 1, null, 'P'],
    ['egt', T('Kipufogógáz-hőmérséklet teljes terhelésen'), '°C', 0, -1, function (m) { return S.fmtNum(Math.round(m.egt / 10) * 10, 0) + ' °C'; }, 'P'],
    ['kmarg', T('Legkisebb kopogási tartalék'), '°', 1, 1, function (m) { return m.E.ecu.kn ? T('kopog ({n} cella)', { n: m.E.ecu.kn }) : num(m.kmarg, 1) + '°'; }, 'P'],
    ['vmax', T('Végsebesség'), 'km/h', 0, 1, function (m) { return num(m.vmax, 0) + ' km/h' + (m.vlim ? T(' (korlátozva)') : ''); }, 'AEMHP'],
    ['fuel', T('Fogyasztás (vegyes, becslés)'), 'l/100 km', 1, -1, fE('fuel'), 'AEMHP'],
    ['fuelCity', T('Fogyasztás városban'), 'l/100 km', 1, -1, fE('fuelCity'), 'MHP'],
    ['fuel50', T('Fogyasztás 50 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel50'), 'E'],
    ['fuel90', T('Fogyasztás 90 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel90'), 'E'],
    ['fuel130', T('Fogyasztás 130 km/h-val (állandó)'), 'l/100 km', 1, -1, fE('fuel130'), 'EMHP'],
    ['co2', T('CO₂ a kipufogón'), 'g/km', 0, -1, function (m) { return m.E.ev ? T('0 g/km (áramtermeléssel ~{x})', { x: Math.round(m.co2grid) }) : Math.round(m.co2) + ' g/km'; }, 'MP'],
    ['cost', T('Energiaköltség / év (15 000 km)'), 'Ft', -1, -1, function (m) { return ft(m.cost); }, 'MHP'],
    ['rC', T('Hatótáv városban'), 'km', 0, 1, null, 'M'],
    ['rH', T('Hatótáv autópályán (130 km/h)'), 'km', 0, 1, null, 'M'],
    ['rW', T('Hatótáv télen (−5 °C, vegyes)'), 'km', 0, 1, null, 'M'],
    ['chg', T('Gyorstöltés 10 → 80%'), T('perc'), 0, -1, null, 'M'],
    ['lapE', T('Energia egy pályakörre'), 'l', 2, -1, fE('lapE', 2), 'M'],
    ['avail5', T('Teljesítmény 5 pályakör után'), '%', 0, 1, null, 'MP'],
    ['dbPass', T('Elhaladási zaj gyorsításkor (becslés)'), 'dB', 0, -1, null, 'MP'],
    ['turn', T('Fordulókör'), 'm', 1, -1, null, 'A'],
    ['comfort', T('Kényelem'), '/10', 1, 1, null, 'AMH'],
    ['noise', T('Belső zaj 100 km/h-nál'), 'dB', 0, -1, null, 'AEMH'],
    ['stiff', T('Csavarómerevség'), 'kNm/°', 0, 1, null, 'A'],
    ['crash', T('Ütközésvédelem'), '', 0, 1, function (m) { return '★★★★★'.slice(0, Math.round(m.crash)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(m.crash)); }, 'A'],
    ['service', T('Kopás + szerviz / 10 000 km'), 'Ft', -1, -1, function (m) { return ft(m.service) + (m.trk ? T(' (≈ {p} / pályanap, ~250 km)', { p: ft(m.perDay) }) : ''); }, 'AMHP'],
    ['price', T('Összár'), 'Ft', -1, -1, function (m) { return ft(m.price); }, 'AEMH']
  ];
  var BRKEYS = { stopC: 1, stopH: 1, tpeak: 1 };                                /* ha a fék nem fér be a felnibe, ezek nem értelmezhetők */
  function has(def, m) { return m[def[0]] != null && isFinite(m[def[0]]) && !(m.brakeNoFit && BRKEYS[def[0]]); }
  function mval(def, m) { if (!has(def, m)) return m.brakeNoFit && BRKEYS[def[0]] ? esc(T('— (a fék nem szerelhető)')) : '—'; return def[5] ? def[5](m) : num(m[def[0]], def[3]) + (def[2] ? ' ' + def[2] : ''); }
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
      var d = DEFAULTS[k], c = st.cars[k] || clone(d), oldDrv = c.drv == null;
      Object.keys(d).forEach(function (x) { if (c[x] == null) c[x] = clone(d[x]); });
      ['f', 'r', 'ecu'].forEach(function (ax) { if (!c[ax] || typeof c[ax] !== 'object') c[ax] = clone(d[ax]); Object.keys(d[ax]).forEach(function (x) { if (!(x in c[ax])) c[ax][x] = d[ax][x]; }); });
      fixUp(c);
      if (oldDrv) { c.drv = engine(c).drive; fixUp(c); }                        /* 4. rész előtti mentés: a hajtás a motor elhelyezéséből (ahogy eddig számoltuk) */
      st.cars[k] = c;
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
    hajtas: [T('⚙️ Autótervező műhely – hajtáslánc és váltó'), T('Kézi, automata, duplakuplungos, CVT vagy szekvenciális? 4, 5, 6 vagy 8 fokozat, rövid vagy hosszú áttétel? Elsőkerék-, hátsókerék- vagy összkerékhajtás, nyitott vagy önzáró differenciálmű? Nézd meg a fűrészfog- és a vonóerő-diagramot, a gyorsulást, a rugalmasságot, a fordulatot 130 km/h-n, a fogyasztást és a kuplung kopását.')],
    ecu: [T('💻 Autótervező műhely – motorprogramozás'), T('Hogyan „programozzák” a motort? Érzékelők, beavatkozók, térképek: előgyújtás, lambda, töltőnyomás, fordulathatár, gázpedál, rajtautomatika, kipörgésgátló – dízelnél a befecskendezés, villanyautónál a teljesítménykorlát és a rekuperáció. Oktatási modell kitalált motorral: látod a nyereséget és a kockázatot (kopogás, hő, élettartam, kibocsátás).')],
    motor: [T('🔥 Autótervező műhely – motor és villanyhajtás'), T('Soros, V, W vagy boxer? Szívó, turbó, dízel, hibrid vagy elektromos? Hány literes legyen? Nézd meg a nyomaték- és teljesítménygörbét, a tömeget, a fogyasztást, a CO₂-t, az éves költséget – villanyautónál a hatótávot nyáron és télen, a töltési időt és a pályás melegedést is.')]
  };
  function page(main, part) {
    part = PART_GROUPS[part] ? part : 'alap';
    var GR = PART_GROUPS[part], TAG = { alap: 'A', aero: 'E', motor: 'M', hajtas: 'H', ecu: 'P' }[part], curM = null;
    var st = load(), last = null, open = { kaszni: true, hasznalat: true, szarny: true, hajtas: true, henger: true, akku: true, valto: true, hajtott: true, ecuprof: true, terkep: true, evecu: true }, uni = S.level === 'egyetem';
    function car() { return st.cars[st.act]; }
    function save() { S.store.set(KEY, st); }
    main.innerHTML = S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span><a href="#/sport">Sport</a><span>›</span><span>Autótervező műhely</span></nav>') +
      '<section class="learn-hero at-hero' + (part !== 'alap' ? ' at-hero-' + part : '') + '"><h1>' + esc(HEAD[part][0]) + '</h1><p class="lead">' + esc(HEAD[part][1]) + '</p></section>' +
      partsStrip(part) +
      '<div class="at-top"><div class="seg at-carsel" role="tablist" aria-label="' + esc(T('Melyik autót tervezed?')) + '">' + Object.keys(CARS).map(function (k) {
        return '<button type="button" role="tab" data-car="' + k + '">' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</button>';
      }).join('') + '</div><div class="at-acts"><button type="button" class="btn sm" id="at-copy">' + esc(T('⇄ Másold a másik autóba')) + '</button><button type="button" class="btn sm" id="at-reset">' + esc(T('↺ Alaphelyzet (ez az autó)')) + '</button><button type="button" class="btn sm" id="at-print">' + esc(T('📄 Tervlap')) + '</button></div></div>' +
      '<p class="muted at-note">' + esc(T('Egyszerűsített oktatási modell kitalált, átlagos autókra: az irányok és arányok a valóságot követik, a pontos számok típusonként eltérnek. Mind az öt rész ugyanazt a két autót alakítja: a karosszériát az 1., az aerodinamikát a 2., a motort a 3., a váltót és a hajtást a 4., a motorvezérlést az 5. részben választod.')) + '</p>' +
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
      var c = car(), mode = st.act; curM = null;
      optsEl.innerHTML = GR.map(function (g) {
        var body = g.items.map(function (it) { return itemHtml(it, c, mode); }).join('');
        return '<details class="card at-group" data-g="' + g.id + '"' + (open[g.id] ? ' open' : '') + '><summary><span>' + g.ico + ' ' + esc(g.n) + '</span><small class="at-gsum">' + esc(groupSummary(g, c)) + '</small></summary><div class="at-gbody">' +
          (body || '<p class="muted at-empty">' + esc(g.empty || '') + '</p>') +
          '<details class="at-info"><summary>' + esc(T('ℹ️ Mi ez? Mi a különbség?')) + '</summary><div class="at-infob">' + g.info(c) + compareList(g) + '</div></details>' +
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
      if (k === 'chassis') f = [T('karosszéria-tömeg ×{x}', { x: num(o.biw, 2) }), T('merevség ~{x} kNm/°', { x: o.st }), (o.custom ? T('felár {p} (egyedi gyártás, kis szériában – sorozatgyártott kisautóban nincs ilyen)', { p: ft(o.price) }) : T('felár {p}', { p: ft(o.price) })), T('koccanás javítása ~{p}', { p: ft(o.fix) })];
      if (k === 'wheel') f = [T('~{m} kg/db 17"-ban', { m: num(o.m17, 1) }), T('~{p}/db', { p: ft(o.p17) })];
      if (k === 'tire') f = [T('élettartam: {a}', { a: o.life[0] ? S.fmtNum(o.life[0], 0) + ' km ' + T('közúton') : T('közúton nem használható') }) + ', ' + S.fmtNum(o.life[1], 0) + ' km ' + T('pályán'), T('~{p}/db 17"-ban', { p: ft(o.p17) })];
      if (k === 'pad') f = [T('hőablak {a}–{b} °C', { a: o.lo, b: o.hi }), T('élettartam ~{x} km közúton (elöl)', { x: S.fmtNum(o.life, 0) }), T('por: {x}', { x: o.dust }), T('zaj: {x}', { x: o.noise }), T('~{p}/tengely', { p: ft(o.p) })];
      if (k === 'f.mat') f = [T('üzemi határ ~{x} °C', { x: o.max }), T('sűrűség {x} g/cm³', { x: num(o.rho, 1) })];
      if (k === 'lay') f = [T('{a}–{b} l', { a: num(o.rng[0], 1), b: num(o.rng[1], 1) }), T('kiegyensúlyozottság {x}/10', { x: o.bal }), T('~{l} × {w} cm', { l: o.len, w: o.wid }), o.tr === 'igen' ? T('keresztben is elfér') : o.tr === 'szuk' ? T('keresztben szűkösen') : T('általában hosszában'), T('hang: {x}', { x: o.snd })];
      if (k === 'cell') f = [T('~{x} Wh/kg (pakk)', { x: Math.round(o.wh * 1000) }), T('~{x} töltési ciklus', { x: S.fmtNum(o.cyc, 0) }), T('télen ~{x}% kapacitás', { x: Math.round(o.cold * 100) }), T('~{p}/kWh', { p: ft(o.ft) })];
      if (k === 'mtype') f = [T('{k} kW, {n} Nm motoronként', { k: o.kw, n: o.nm }), T('hatásfok ~{x}%', { x: Math.round(o.eta * 100) }), T('~{m} kg hajtásegység', { m: o.m })];
      if (k === 'wing' || k === 'front' || k === 'diff' || k === 'mirror' || k === 'cool' || k === 'exh' || k === 'oil') f = [T('ár ~{p}', { p: ft(o.p || 0) })].concat(o.m || o.dm ? [T('{m} kg', { m: (o.m || o.dm) > 0 ? '+' + (o.m || o.dm) : (o.m || o.dm) })] : []);
      return f.length ? '<small class="at-facts">' + f.map(esc).join(' · ') + '</small>' : '';
    }
    function itemHtml(it, c, mode) {
      var v = getK(c, it.k);
      if (it.when && !it.when(c)) return '';
      if (it.kind === 'map') return mapHtml(it, c);
      if (it.kind === 'note') return '<div class="at-item">' + it.html(c) + '</div>';
      if (it.kind === 'opt') {
        var ax = it.k.charAt(1) === '.' ? it.k.charAt(0) : '';
        if ((it.k === 'f.mat' || it.k === 'r.mat') && c[ax].type === 'dob') return '';
        if (it.k === 'hb' && !(c.r.type === 'dob' || c.r.pist <= 2) && c.hb === 'integr') { /* jelezzük, hogy az integrált nem működik */ }
        var list = optList(it.list, c, it.k, mode);
        if (it.k === 'ng') { var NB = byId(GBOX, c.gbox).ng; list = list.filter(function (o) { return +o.id >= NB[0] && +o.id <= NB[1]; }); }
        return '<div class="at-item"><div class="at-il">' + esc(it.label) + '</div><div class="at-cards' + (it.thumb ? ' thumbs' : '') + '" role="radiogroup" aria-label="' + esc(it.label) + '">' + list.map(function (o) {
          var why = disabledWhy(c, it.k, o), on = o.id === v;
          return '<button type="button" class="at-opt' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-k="' + it.k + '" data-v="' + o.id + '"' + (why ? ' disabled title="' + esc(why) + '"' : '') + '>' +
            (it.thumb ? (typeof it.thumb === 'function' ? it.thumb(o.id) : bodyThumb(o.id)) : '<span class="ico">' + o.ico + '</span>') + '<b>' + esc(o.n) + '</b><small>' + esc(why || o.s) + '</small>' +
            (o.track ? '<span class="at-badge">' + esc(T('🏁 csak pályára')) + '</span>' : '') + '</button>';
        }).join('') + '</div>' + (it.k === 'hb' && !(c.r.type === 'dob' || c.r.pist <= 2) && c.hb === 'integr' ? '<p class="at-warnline">' + esc(T('⚠️ A 4–6 dugattyús fix nyeregben általában nincs kézifék-mechanika: válassz külön kézifék-egységet!')) + '</p>' : '') + '</div>';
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
      [GR, GROUPS, AGROUPS, MGROUPS, HGROUPS, PGROUPS].forEach(function (list) { if (f) return; list.forEach(function (g) { g.items.forEach(function (it) { if (!f && it.k === k) f = { g: g, it: it }; }); }); });
      return f;
    }

    function change(k, val, redraw) {
      var c = car(), before = model(c, st.act), fi = findItem(k), old = getK(c, k);
      if (k === 'disp') val = Math.round(val * 10) / 10;
      if (k === 'fd' || k === 'ecu.smoke') val = Math.round(val * 100) / 100;
      if (String(old) === String(val)) return;
      var snap = clone(c);
      setK(c, k, val);
      if (k === 'body') { var B = byId(BODIES, val); c.wb = B.wb; c.ride = B.ride; }
      if (k === 'lay') { c.disp = byId(LAYOUTS, val).def; if (byId(LAYOUTS, val).tr === 'nem' && c.drv === 'fwd' && c.pt !== 'ev') c.drv = 'rwd'; }   /* hosszmotorhoz a szokásos hátsókerék-hajtás (elsőkerék is választható) */
      if (k === 'pt' && val === 'dizel' && (c.lay === 'w12' || c.lay === 'b6')) { c.lay = 'r4'; c.disp = 2.0; }
      if (k === 'r.type' && val === 'dob') c.r.d = 228;
      if (k === 'r.type' && old === 'dob') c.r.d = 260;
      if ((k === 'f.mat' || k === 'r.mat') && val !== 'vas' && getK(c, k.charAt(0) + '.type') === 'tomor') setK(c, k.charAt(0) + '.type', 'hutott');
      if (k === 'gbox') { var GBn = byId(GBOX, val); if (GBn.ng) c.ng = GBn.def; }
      if (k === 'ratio' && val === 'egyedi') c.fd = Math.round((before.GB ? before.GB.fd : 3.7) * 20) / 20;
      if (k === 'ecu.prof') { c.ecu = profileEcu(c, val); }
      else if (k.slice(0, 4) === 'ecu.') c.ecu.prof = 'egyedi';
      fixUp(c); curM = null;
      last = { car: st.act, k: k, g: fi.g.id, it: fi.it, from: old, to: getK(c, k), before: before, snap: snap };
      save();
      if (redraw) paintOpts(); else syncRanges();
      paintOut();
    }
    function syncRanges() {
      var c = car();
      optsEl.querySelectorAll('[data-rv]').forEach(function (b) { var fi = findItem(b.dataset.rv); b.innerHTML = fmtVal(fi.it, getK(c, fi.it.k)); });
      optsEl.querySelectorAll('input[data-rk]').forEach(function (r) { var v = getK(c, r.dataset.rk); if (+r.value !== v) r.value = v; });
      /* a csoportok fejlécének összegzése (pl. „60 kWh” → „120 kWh”) is kövesse a csúszkát */
      optsEl.querySelectorAll('details.at-group').forEach(function (d) { var g = GR.filter(function (x) { return x.id === d.dataset.g; })[0], sm = d.querySelector('.at-gsum'); if (g && sm) sm.textContent = groupSummary(g, c); });
    }
    /* ---------- 5. rész: térképszerkesztő (8 × 8 rács; a töltőnyomás 1 × 8) ---------- */
    var msel = {};
    function selOf(name) { if (!msel[name]) msel[name] = { ar: 0, ac: 4, r0: 0, c0: 4, r1: 0, c1: 4 }; return msel[name]; }
    function mapVals(name, c, E) {
      var F = E.ecu.F, Z = E.ecu, dl = c.ecu[name] || [], out = [];
      var n = MAPDEF[name].rows * 8;
      for (var k = 0; k < n; k++) {
        var d = +dl[k] || 0, f, v;
        if (name === 'ign') { f = F.ign[k]; v = f + d; }
        else if (name === 'lam') { f = F.lam[k]; v = clamp(f + d, 0.7, 1.1); }
        else if (name === 'bst') { f = F.bst[k]; v = Z.bU[k]; }
        else if (name === 'iq') { f = F.iq[k]; v = f * (1 + d / 100); }
        else { f = F.soi[k]; v = f + d; }
        out.push({ f: f, v: v, d: d });
      }
      return out;
    }
    function mapHtml(it, c) {
      var name = it.map, D = MAPDEF[name], E = engine(c), Z = E.ecu, R = Z.R, V = mapVals(name, c, E), sl = selOf(name), rows = D.rows;
      var lo = Infinity, hi = -Infinity; V.forEach(function (x) { lo = Math.min(lo, x.f, x.v); hi = Math.max(hi, x.f, x.v); });
      if (hi - lo < 1e-6) hi = lo + 1;
      /* üzemállapot 130 km/h-n (a legfelső használt fokozatban) */
      var mm = curM || (curM = model(c, st.act)), op = mm.cruiseOp ? mm.rpm130use : 0, Pw = mm.roadF(130 / 3.6) * 130 / 3.6 / 1000, ld = op ? clamp(Pw / Math.max(1, E.kwAt(op)), 0.1, 1) : 0;
      var oc = 0, orr = 7; R.forEach(function (r, j) { if (Math.abs(r - op) < Math.abs(R[oc] - op)) oc = j; }); LOADS.forEach(function (l, i) { if (Math.abs(l - ld) < Math.abs(LOADS[orr] - ld)) orr = i; });
      var r0 = Math.min(sl.r0, sl.r1), r1 = Math.max(sl.r0, sl.r1), c0 = Math.min(sl.c0, sl.c1), c1 = Math.max(sl.c0, sl.c1);
      var unit = name === 'iq' ? 'mg' : D.u, dec = name === 'iq' ? 0 : D.d;
      var h = '<div class="at-item at-mapw" data-mapw="' + name + '"><div class="at-il">' + esc(it.label) + (unit ? ' <small>(' + esc(unit) + ')</small>' : '') + '</div>' +
        '<div class="at-map' + (rows === 1 ? ' row1' : '') + '" role="grid" tabindex="0" data-map="' + name + '" aria-label="' + esc(T('{n} térkép: nyilak = mozgás, Shift + nyíl = kijelölés, + / − = érték, S = simítás, Delete = gyári', { n: D.n })) + '" aria-activedescendant="at-mc-' + name + '-' + sl.ar + '-' + sl.ac + '">' +
        '<div class="at-mr hd" role="row"><span class="at-mh" role="columnheader">' + esc(rows === 1 ? '' : T('terh.')) + '</span>' + R.map(function (r) { return '<span class="at-mh" role="columnheader">' + (r >= 1000 ? S.fmtNum(r / 1000, 1, 'fix') + 'k' : r) + '</span>'; }).join('') + '</div>';
      for (var i = 0; i < rows; i++) {
        h += '<div class="at-mr' + (name === 'lam' && LOADS[i] <= 0.7 ? ' cl' : '') + '" role="row"><span class="at-mh" role="rowheader">' + (rows === 1 ? esc(T('bar')) : Math.round(LOADS[i] * 100) + '%') + '</span>';
        for (var j = 0; j < 8; j++) {
          var k = i * 8 + j, x = V[k], t = (x.v - lo) / (hi - lo), cls = 'at-mc', cell = name === 'ign' || name === 'lam' ? Z.cells[k] : null;
          if (i >= r0 && i <= r1 && j >= c0 && j <= c1) cls += ' sel';
          if (i === sl.ar && j === sl.ac) cls += ' act';
          if (Math.abs(x.d) > 1e-9) cls += ' md';
          if (name === 'ign' && cell && cell.knock) cls += ' kn';
          if (rows > 1 && i === orr && j === oc && op) cls += ' op';
          var tip = R[j] + '/min' + (rows > 1 ? ', ' + T('{l}% terhelés', { l: Math.round(LOADS[i] * 100) }) : '') + ': ' + num(x.v, dec) + (unit ? ' ' + unit : '') + ' (' + T('gyári {f}', { f: num(x.f, dec) }) + ')';
          if (name === 'ign' && cell) tip += ' · ' + T('MBT {m}°, kopogási határ {k}°', { m: num(cell.mbt, 1), k: num(cell.kl, 1) }) + (cell.knock ? ' · ' + T('KOPOG – a kopogásérzékelő {e}°-ra veszi vissza', { e: num(cell.eff, 1) }) : '');
          if (name === 'lam' && LOADS[i] <= 0.7) tip += ' · ' + T('zárt kör (a katalizátornak λ ≈ 1 kell)');
          if (name === 'bst' && Z.bE[j][1] < x.v - 0.01) tip += ' · ' + T('ezen a fordulaton a turbó csak {b} bar-t tud', { b: num(Z.bE[j][1], 2) });
          h += '<span class="' + cls + '" role="gridcell" id="at-mc-' + name + '-' + i + '-' + j + '" data-cell="' + i + ',' + j + '" aria-selected="' + (cls.indexOf(' sel') >= 0) + '" style="--h:' + Math.round(220 - 200 * t) + '" title="' + esc(tip) + '">' + num(x.v, dec) + '</span>';
        }
        h += '</div>';
      }
      h += '</div><div class="at-mbtn">' +
        '<button type="button" class="btn sm" data-mop="dec" data-mname="' + name + '" aria-label="' + esc(T('a kijelölt cellák csökkentése')) + '">− ' + num(D.st, D.st < 1 ? 2 : 0) + '</button>' +
        '<button type="button" class="btn sm" data-mop="inc" data-mname="' + name + '" aria-label="' + esc(T('a kijelölt cellák növelése')) + '">+ ' + num(D.st, D.st < 1 ? 2 : 0) + '</button>' +
        (rows > 1 || true ? '<button type="button" class="btn sm" data-mop="smooth" data-mname="' + name + '">' + esc(T('Simítás')) + '</button>' : '') +
        '<button type="button" class="btn sm" data-mop="fact" data-mname="' + name + '">' + esc(T('Gyári (kijelölés)')) + '</button>' +
        '<button type="button" class="btn sm" data-mop="all" data-mname="' + name + '">' + esc(T('Mind kijelöl')) + '</button></div>' +
        '<small class="muted">↑ ' + esc(it.dir[0]) + '<br>↓ ' + esc(it.dir[1]) + '</small>' +
        (name === 'ign' ? '<p class="at-mleg"><span class="at-mc kn sw"></span>' + esc(T('kopog')) + ' <span class="at-mc md sw"></span>' + esc(T('módosítva')) + ' <span class="at-mc op sw"></span>' + esc(T('130 km/h')) + '</p>' : '') + '</div>';
      return h;
    }
    function redrawMap(name) {
      var w = optsEl.querySelector('[data-mapw="' + name + '"]'); if (!w) return;
      var fi = findItem('ecu.' + name); w.outerHTML = mapHtml(fi.it, car());
      var g = optsEl.querySelector('[data-map="' + name + '"]'); if (g) g.focus();
    }
    function mapOp(name, op) {
      var c = car(), D = MAPDEF[name], sl = selOf(name), n = D.rows * 8, E = engine(c), V = mapVals(name, c, E);
      if (op === 'all') { sl.r0 = 0; sl.c0 = 0; sl.r1 = D.rows - 1; sl.c1 = 7; redrawMap(name); return; }
      var before = model(c, st.act), snap = clone(c), dl = (c.ecu[name] || zeros(n)).slice(), cnt = 0;
      var r0 = Math.min(sl.r0, sl.r1), r1 = Math.max(sl.r0, sl.r1), c0 = Math.min(sl.c0, sl.c1), c1 = Math.max(sl.c0, sl.c1);
      for (var i = r0; i <= r1; i++) for (var j = c0; j <= c1; j++) {
        var k = i * 8 + j, nv = dl[k];
        if (op === 'inc') nv = dl[k] + D.st; else if (op === 'dec') nv = dl[k] - D.st; else if (op === 'fact') nv = 0;
        else if (op === 'smooth') {
          /* a szomszédos cellák (3 × 3) átlaga – abszolút értékben, majd vissza eltérésre */
          var sum = 0, w = 0;
          for (var a = Math.max(0, i - 1); a <= Math.min(D.rows - 1, i + 1); a++) for (var b = Math.max(0, j - 1); b <= Math.min(7, j + 1); b++) { var kk = a * 8 + b, vv = name === 'iq' ? V[kk].f * (1 + dl[kk] / 100) : V[kk].f + dl[kk]; sum += vv; w++; }
          var avg = sum / w; nv = name === 'iq' ? (V[k].f > 0 ? (avg / V[k].f - 1) * 100 : 0) : avg - V[k].f;
        }
        nv = Math.round(clamp(nv, D.lo, D.hi) / D.st * (op === 'smooth' ? 2 : 1)) * D.st / (op === 'smooth' ? 2 : 1);
        if (Math.abs(nv - dl[k]) > 1e-9) cnt++;
        dl[k] = Math.round(nv * 1000) / 1000;
      }
      if (!cnt) return;
      c.ecu[name] = dl.some(function (x) { return Math.abs(x) > 1e-9; }) ? dl : null; c.ecu.prof = 'egyedi';
      fixUp(c); save(); curM = null;
      var opn = { inc: T('+{s} {u} ({n} cella)', { s: num(D.st, D.st < 1 ? 2 : 1), u: D.u, n: cnt }), dec: T('−{s} {u} ({n} cella)', { s: num(D.st, D.st < 1 ? 2 : 1), u: D.u, n: cnt }), smooth: T('simítás ({n} cella)', { n: cnt }), fact: T('gyári érték ({n} cella)', { n: cnt }) }[op];
      last = { car: st.act, k: 'ecu.' + name, g: 'terkep', it: { kind: 'map', label: D.n + T(' térkép'), dir: D.dir }, from: '', to: opn, up: op === 'inc', before: before, snap: snap };
      redrawMap(name); paintOut();
      var g = optsEl.querySelector('[data-map="' + name + '"]'); if (g) g.focus();
    }
    optsEl.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('[data-map]'); if (!g || e.target !== g) return;
      var name = g.dataset.map, D = MAPDEF[name], sl = selOf(name), key = e.key, mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[key];
      if (mv) {
        e.preventDefault();
        sl.ar = clamp(sl.ar + mv[0], 0, D.rows - 1); sl.ac = clamp(sl.ac + mv[1], 0, 7);
        if (e.shiftKey) { sl.r1 = sl.ar; sl.c1 = sl.ac; } else { sl.r0 = sl.r1 = sl.ar; sl.c0 = sl.c1 = sl.ac; }
        redrawMap(name); return;
      }
      var op = key === '+' || key === '=' || key === 'PageUp' ? 'inc' : key === '-' || key === 'PageDown' ? 'dec' : key === 's' || key === 'S' ? 'smooth' : key === 'Delete' || key === 'Backspace' ? 'fact' : (key === 'a' || key === 'A') && (e.ctrlKey || e.metaKey) ? 'all' : '';
      if (op) { e.preventDefault(); mapOp(name, op); }
    });
    function changeText(m) {
      if (!last || last.car !== st.act) return '';
      if (last.reset) return '<div class="at-change"><b>' + esc(T('↺ Visszaállítva alaphelyzetbe.')) + '</b><p class="muted">' + esc(T('Ennek az autónak minden beállítása a kiinduló értékre állt. A következő változtatás hatását már ehhez képest mutatjuk.')) + '</p>' +
        '<button type="button" class="btn sm" id="at-undo">' + esc(T('↶ Visszavonás')) + '</button></div>';
      var it = last.it, name = it.label, from, to, pro = [], con = [], note = '';
      if (it.kind === 'map') { name = it.label; from = ''; to = last.to; note = last.up != null ? (last.up ? it.dir[0] : last.to.indexOf(T('simítás').split(' ')[0]) === 0 ? '' : it.dir[1]) : ''; }
      else if (it.kind === 'opt') { var a = byId(it.list, last.from, true), b = byId(it.list, last.to); from = a ? a.n : T('Egyedi (módosított)'); to = b.n; pro = b.pro; con = b.con; }
      else if (it.kind === 'pist') { from = PISTONS[last.from].n; to = PISTONS[last.to].n; pro = last.to > last.from ? [T('Merevebb nyereg, egyenletesebb betétnyomás, nagyobb betét (lassabban kopik, jobban bírja a hőt)')] : [T('Olcsóbb, egyszerűbb; a kézifék beépíthető')]; con = last.to > last.from ? [T('Drágább; a kéziféket külön kell megoldani')] : [T('Kisebb betét, hajlamosabb a melegedésre')]; }
      else { from = fmtVal(it, last.from); to = fmtVal(it, last.to); note = last.to > last.from ? it.dir[0] : it.dir[1]; }
      var parts = METRICS.map(function (d) { var x = delta(d, last.before, m); return x ? '<li>' + esc(d[1]) + ':' + x + '</li>' : ''; }).join('');
      return '<div class="at-change"><b>' + esc(T('Mit változtattál:')) + '</b> ' + esc(name) + ': ' + (it.kind === 'map' ? esc(to) : (it.kind === 'range' ? from : esc(from)) + ' → ' + (it.kind === 'range' ? to : esc(to))) +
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
        (m.brakeNoFit ? '<li>' + esc(T('Féktáv: a fék nem fér be a felnibe – nem számolható.')) + '</li>' :
        '<li>' + esc(T('Féktáv: d = v² / (2·a), a = μ_eff·g = {g} · 9,81 m/s² = {a} m/s² → d = ({v} m/s)² / (2 · {a} m/s²) = {d} m', { v: num(v, 2), g: num(m.aHot, 3), a: num(m.aHot * G, 2), d: num(m.stopH, 1) })) + '</li>' +
        '<li>' + esc(T('Miért nem függ a tömegtől? Tapadáskorlátos fékezésnél a fékerő F = μ·m·g, a lassulás a = F/m = μ·g – a tömeg kiesik. A nehezebb autónak viszont több mozgási energiát (½·m·v²) kell hővé alakítania: ezért melegszik és fárad jobban a fék.')) + '</li>') +
        '<li>' + esc(T('Hőemelkedés fékezésenként: ΔT = E / (m·c) ≈ {dt} K, hűlés két fékezés közt: maradék {r}%', { dt: Math.round(m.fade.dT), r: Math.round(m.fade.r * 100) })) + '</li>' +
        '<li>' + esc(T('Fékerő-elosztás elöl: {b}% (ideális ~{i}% = tömegarány + h/L · a)', { b: Math.round(m.bias * 100), i: Math.round(m.ideal * 100) })) + '</li>' +
        '<li>' + esc(T('Oldalgyorsulás: a = μ · tényezők · g = {g} · 9,81 m/s² = {a} m/s²; kanyarsebesség v = √(a·R) (a m/s²-ben, R m-ben)', { g: num(m.latG, 2), a: num(m.latG * G, 1) })) + '</li>' +
        '<li>' + esc(T('Légellenállás: F = ½·ρ·Cd·A·v², Cd = {cd}, Cd·A = {cda} m²', { cd: num(m.cd, 3), cda: num(m.cda, 3) })) + '</li>' +
        '<li>' + esc(T('Végsebesség: P·η = (½·ρ·Cd·A·v² + Crr·m·g)·v, P = {p} kW', { p: Math.round(m.kw) })) + '</li>' +
        '<li>' + esc(T('Tömegközéppont magassága: {h} mm, nyomtáv {t} m, h/nyomtáv = {x}', { h: Math.round(m.h), t: num(m.track, 2), x: num(m.h / 1000 / m.track, 3) })) + '</li>' +
        '<li>' + esc(T('Fordulókör: D = 2·(L / sin δ + nyomtáv/2) = {d} m', { d: num(m.turn, 1) })) + '</li>' + (part === 'aero' ? formAero(m) : part === 'motor' ? formMotor(c, m) : part === 'hajtas' ? formGear(m) : part === 'ecu' ? formEcu(m) : '') + '</ul></details>';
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
        '<li>' + esc(T('Töltés 10 → 80%: t = 0,7·E / (0,68·P_csúcs) · 60 perc/óra (E kWh-ban, P kW-ban) = {t} perc', { t: Math.round(E.chg) })) + '</li>';
      return '<li>' + esc(T('Nyomaték (négyütemű): T = BMEP·V / (4π) = {b}·10⁵ Pa · {v}·10⁻³ m³ / (4π) = {t} Nm', { b: num(E.bmep, 1), v: num(E.disp, 1), t: Math.round(E.Tpk) })) + '</li>' +
        '<li>' + esc(T('Teljesítmény: P = T·ω = T·2π·n/60 → {p} kW @ {n}/min ({l} LE; 1 kW = 1,36 LE)', { p: Math.round(E.kw), n: E.pRpm, l: Math.round(E.kw * 1.36) })) + '</li>' +
        '<li>' + esc(T('Fogyasztás: P_üa = (P_fék + (FMEP + PMEP)·V·n/120) / η; η_ind = {e}%', { e: Math.round(E.eta * 100) })) + '</li>' +
        '<li>' + esc(T('CO₂: 1 l benzin ≈ 2,31 kg, 1 l gázolaj ≈ 2,64 kg → {c} g/km', { c: Math.round(m.co2) })) + '</li>';
    }
    function gearPanel(c, m, prev) {
      var E = m.E, GB = m.GB, facts = [], rows = '';
      if (E.ev) facts.push(T('{g}: összáttétel {r}; a motor 130 km/h-n {n}/min-en forog (határ {h}/min).', { g: GB.B.n, r: GB.r.map(function (x) { return num(x, 2); }).join(' / '), n: Math.round(m.rpm130 / 100) * 100, h: E.redline }));
      else {
        facts.push(GB.cvt ? T('CVT: áttételi tartomány {a} … {b} (összáttétel), a motor gyorsításkor a csúcsteljesítmény fordulatán ({p}/min) „bőg”.', { a: num(GB.lo, 2), b: num(GB.hi, 2), p: E.pRpm })
          : T('{g}, {n} fokozat; végáttétel {f}{x}. Legfelső fokozatban 130 km/h = {r}/min.', { g: GB.B.n, n: GB.n, f: num(GB.fd, 2), x: c.ratio === 'egyedi' ? '' : ', ' + byId(RATIOS, c.ratio).n.toLowerCase(), r: Math.round(m.rpm130 / 50) * 50 }));
        if (m.vgear) facts.push(m.vlimG === 'ford' ? T('Végsebesség a(z) {g}. fokozatban – a fordulathatár korlátozza.', { g: m.vgear }) : T('Végsebesség a(z) {g}. fokozatban – ott egyenlő a vonóerő a menetellenállással.', { g: m.vgear }));
        if (m.gstep) facts.push(T('Legnagyobb fordulatesés felváltáskor: {d}/min (fordulathatárról).', { d: Math.round(m.gstep / 50) * 50 }));
        facts.push(T('Egy felváltás nyomatékkiesése ~{t} s; 0→100 közben {n} váltás.', { t: num(GB.tsh, 2), n: m.nShift }));
        if (GB.tq < 1e8) facts.push(T('A váltó tartósan ~{t} Nm-t bír; a motor {n} Nm-et ad ({p}%).', { t: Math.round(GB.tq), n: Math.round(E.nm), p: Math.round(E.nm / GB.tq * 100) }));
        if (m.clutch) facts.push(T('Kuplung várható élettartama ~{k} km{x}.', { k: S.fmtNum(Math.round(m.clutch / 1000) * 1000, 0), x: st.act === 'palya' ? T(' (pályás használatnál)') : '' }));
        if (GB.oil) facts.push(T('Váltóolaj-csere ~{k} km-enként (~{p}).', { k: S.fmtNum(Math.round(GB.oil[0] / (st.act === 'palya' ? 5 : 1) / 1000) * 1000, 0), p: ft(GB.oil[1]) }));
      }
      facts.push(T('Hajtott kerék: {d}; súlyátadás gyorsításkor (0,28 g-nél) {w}% – a tengelytáv {l} cm.', { d: { fwd: T('elöl'), rwd: T('hátul'), awd: T('mind a négy (állandó)'), awdk: T('mind a négy (kapcsolható)') }[m.drive] || m.drive, w: num(m.wt * 100, 1), l: c.wb }));
      if (!GB.cvt) GB.r.forEach(function (r, k) { var per = 1000 / (r * GB.c30) * 3.6; rows += '<tr><td>' + (k + 1) + '.</td><td>' + num(GB.g[k] || r, 2) + '</td><td>' + num(r, 2) + '</td><td>' + num(per, 1) + '</td><td>' + Math.round(per * E.redline / 1000) + '</td></tr>'; });
      return '<div class="card at-panel"><h3>' + esc(T('⚙️ Fokozatok: fordulat és vonóerő')) + '</h3>' + gearCharts(m, prev) +
        '<ul class="at-facts2">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        (rows ? '<details class="at-data"><summary>' + esc(T('Áttételi táblázat')) + '</summary><table class="at-table"><thead><tr><th>' + esc(T('fokozat')) + '</th><th>' + esc(T('váltó')) + '</th><th>' + esc(T('összesen')) + '</th><th>' + esc(T('km/h / 1000/min')) + '</th><th>' + esc(T('km/h a határon')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></details>' : '') + '</div>';
    }
    function factoryCar(c) { var f = clone(c); f.ecu = clone(DEF23.ecu); fixUp(f); return f; }
    function riskBar(lab, v, txt) {
      var cls = v >= 60 ? 'hi' : v >= 30 ? 'mid' : 'lo';
      return '<div class="at-risk ' + cls + '"><span>' + esc(lab) + '</span><span class="at-fb" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(v) + '" aria-label="' + esc(lab) + '"><i style="width:' + Math.max(2, Math.round(v)) + '%"></i></span><b>' + esc(txt) + '</b></div>';
    }
    function ecuPanel(c, m, prev) {
      var E = m.E, fc = factoryCar(c), mf = model(fc, st.act), Ef = mf.E, r = m.risk, lv = function (v) { return v >= 60 ? T('magas') : v >= 30 ? T('közepes') : T('alacsony'); };
      var facts = [];
      function dd(a, b, d, u, inv) { var x = a - b; if (Math.abs(x) < Math.pow(10, -d) / 2) return T('ugyanannyi'); return (x > 0 ? '+' : '−') + num(Math.abs(x), d) + (u ? ' ' + u : ''); }
      facts.push(T('Legnagyobb teljesítmény: {k} kW (gyári {f} kW, {d}); nyomaték {n} Nm (gyári {g} Nm).', { k: Math.round(E.kw), f: Math.round(Ef.kw), d: dd(E.kw, Ef.kw, 0, 'kW'), n: Math.round(E.nm), g: Math.round(Ef.nm) }));
      facts.push(T('0→100: {a} s (gyári {b} s) · köridő: {l} (gyári {k}) · fogyasztás: {f} (gyári {g}).', { a: num(m.acc, 1), b: num(mf.acc, 1), l: lapStr(m.lap), k: lapStr(mf.lap), f: num(m.fuel, 1) + ' ' + eUnit(m, 'fuel'), g: num(mf.fuel, 1) }));
      if (!E.ev) {
        facts.push(T('Kipufogógáz teljes terhelésen ~{t} °C (gyári ~{f} °C).', { t: Math.round(E.ecu.egtMax / 10) * 10, f: Math.round(E.ecu.egtFMax / 10) * 10 }));
        if (!E.dz) facts.push(E.ecu.kn ? T('Kopogás {n} cellában: a kopogásérzékelő visszaveszi az előgyújtást (piros keret a térképen).', { n: E.ecu.kn }) : T('Legkisebb kopogási tartalék (≥ 55% terhelés): {k}°.', { k: num(E.ecu.kmin, 1) }));
        if (E.boost) facts.push(T('Töltőnyomás: gyári {b} bar, legnagyobb kért {u} bar (a turbó határa ~{h} bar).', { b: num(E.boost, 2), u: num(Math.max.apply(null, E.ecu.bU), 2), h: num(E.boost + 0.7, 1) }));
        if (m.GB && m.GB.tq < 1e8 && E.nm > m.GB.tq) facts.push(T('⚠️ A nyomaték ({n} Nm) több, mint amit a váltó tartósan bír ({t} Nm) – 4. rész.', { n: Math.round(E.nm), t: Math.round(m.GB.tq) }));
      } else facts.push(T('Teljesítménykorlát {p}%, rekuperáció {r}%, akku hőhatár {t} °C; pályán ~{d}. körtől lassul.', { p: c.ecu.evp, r: c.ecu.regen, t: c.ecu.batT, d: m.derateLap || '10+' }));
      /* profilok összevetése */
      var rows = PROFILES.map(function (p) {
        var cc = clone(c); cc.ecu = profileEcu(c, p.id); fixUp(cc); var mm = model(cc, st.act), on = c.ecu.prof === p.id;
        var f = mm.rules.filter(function (x) { return x.lvl === 'fail'; }).length;
        return '<tr' + (on ? ' class="on"' : '') + '><td>' + p.ico + ' ' + esc(p.n) + '</td><td>' + Math.round(mm.E.kw) + '</td><td>' + num(mm.acc, 1) + '</td><td>' + lapStr(mm.lap) + '</td><td>' + num(mm.fuel, 1) + '</td><td>' + Math.round(mm.lifePct) + '%</td><td>' + (f ? '⛔' : '✅') + '</td></tr>';
      }).join('');
      return '<div class="card at-panel"><h3>' + esc(T('📈 Gyári és módosított görbe')) + '</h3>' + curveCharts(E, Ef, T('gyári')) +
        '<h3>' + esc(T('🌡️ Kockázatmérő')) + '</h3><div class="at-risks">' +
        (E.ev ? '' : riskBar(T('Kopogás'), r.knock, E.dz ? T('nincs (dízel)') : lv(r.knock))) + riskBar(T('Hőterhelés'), r.heat, lv(r.heat)) + riskBar(T('Élettartam-csökkenés'), r.life, T('~{p}% marad', { p: Math.round(m.lifePct) })) + (E.ev ? '' : riskBar(T('Kibocsátás'), r.emis, lv(r.emis))) + '</div>' +
        '<ul class="at-facts2">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<details class="at-data" open><summary>' + esc(T('Profilok összevetése')) + '</summary><div class="at-tw"><table class="at-table"><thead><tr><th>' + esc(T('profil')) + '</th><th>kW</th><th>0→100</th><th>' + esc(T('kör')) + '</th><th>' + esc(eUnit(m, 'fuel')) + '</th><th>' + esc(T('élettartam')) + '</th><th>' + esc(T('szabály')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div></details>' +
        '<p class="at-sub muted">' + esc(T('Oktatási modell kitalált motorral: megmutatja, mit miért állítanak a térképeken és milyen kockázattal. Nem tuning-útmutató – valódi autó vezérlőjének átírása szakértelmet, mérőpadot igényel, és közúton jogi következményei vannak.')) + '</p></div>';
    }
    function formGear(m) {
      var GB = m.GB, E = m.E;
      if (!GB) return '';
      var r = GB.r[GB.n - 1] || GB.hi;
      return '<li>' + esc(T('Sebesség és fordulat: v = n · π · r / (30 · i); r = {r} m, i(legfelső) = {i} → 130 km/h-n {n}/min', { r: num(GB.rW, 3), i: num(r, 2), n: Math.round(m.rpm130) })) + '</li>' +
        '<li>' + esc(T('Vonóerő: F = T(n) · i · η / r; η = {e}% (váltó × hajtás)', { e: num(m.etaDL, 1) })) + '</li>' +
        '<li>' + esc(T('Tapadási határ: F ≤ μ · m · g · (φ_hajtott ± a·h/(g·L)) = {f} kN', { f: num(m.tracS / 1000, 2) })) + '</li>' +
        '<li>' + esc(T('Végsebesség: F_vonó(v) = ½·ρ·Cd·A·v² + Crr·m·g → {v} km/h ({g}. fokozat)', { v: Math.round(m.vmaxAero), g: m.vgear || 1 })) + '</li>' +
        '<li>' + esc(T('Gyorsulás: a = (F − F_ellenállás) / m_eff; m_eff = {m} kg (a forgó tömegekkel)', { m: Math.round(m.meff) })) + '</li>';
    }
    function formEcu(m) {
      var E = m.E;
      if (E.ev) return '<li>' + esc(T('Villanymotor: P = min(P_max · korlát, U · I); korlát = {p}%', { p: Math.round(E.evp * 100) })) + '</li>';
      if (E.dz) return '<li>' + esc(T('Dízel: T ∝ befecskendezett mennyiség, amíg λ ≥ λ_füst; λ = levegő / (14,5 · gázolaj); legkisebb λ = {l}', { l: num(E.ecu.lmin, 2) })) + '</li>';
      return '<li>' + esc(T('MBT ≈ 14 + 18·x^0,7 + 14·(1 − L) °; nyomaték-szorzó f = 1 − 0,0005·(θ − MBT)²')) + '</li>' +
        '<li>' + esc(T('Kopogási határ: KL = MBT + KM(x, L) + 0,9·(RON − 95) − 9·Δp + 25·(λ_gy − λ); legkisebb tartalék {k}°', { k: num(E.ecu.kmin, 1) })) + '</li>' +
        '<li>' + esc(T('Töltőnyomás: T ∝ ((1 + p) / (1 + p_gyári))^0,9; élettartam ~ (T_gyári / T)³ · (n_gyári / n)² → {p}%', { p: Math.round(m.lifePct) })) + '</li>';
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
      var dr = { fwd: T('elsőkerék'), rwd: T('hátsókerék'), awd: T('összkerék'), awdk: T('kapcsolható összkerék') }[m.drive];
      if (E.ev) {
        facts.push(T('Akku: {k} kWh ({u} kWh használható), ~{m} kg – {c}', { k: c.bat, u: Math.round(E.usable), m: Math.round(E.packM), c: E.CE.n }));
        facts.push(T('Töltés: DC 10 → 80% ~{t} perc (csúcs ~{p} kW); AC {a} kW-tal 0 → 100% ~{h} óra', { t: Math.round(E.chg), p: Math.round(E.chgPeak), a: num(E.AC.kw, 1), h: num(E.acH, 1) }));
        facts.push(T('Télen (−5 °C) kb. {x}%-kal kisebb a hatótáv; hidegen a gyorstöltés is lassabb.', { x: Math.round((1 - m.rW / m.rMix) * 100) }));
        facts.push(T('Pályán egy töltéssel ~{n} kör; az akku ~{d}. körtől melegszik túl ({p}% teljesítmény az 5. körben).', { n: Math.round(m.evLaps), d: m.derateLap || '10+', p: Math.round(m.avail5) }));
      } else {
        facts.push(T('Fordulathatár {r}/min, alapjárat {i}/min; hengerenként {v} cm³', { r: E.redline, i: E.idle, v: Math.round(E.vcyl * 1000) }));
        facts.push(T('Nyomatékcsúcs-tartomány (a kiírt „@ … /min”): ahol a nyomaték legalább a legnagyobb érték 98%-a – {n} Nm × 0,98 ≈ {m} Nm fölött, {a}–{b}/min. A görbén a halvány sáv jelöli; a határokat a kirajzolt görbe 50/min-es pontjaiból számoljuk.', { n: Math.round(E.nm), m: Math.round(E.nm * 0.98), a: E.tLo, b: E.tHi }));
        facts.push(T('Középnyomás (BMEP) {b} bar', { b: num(E.bmep, 1) }) + (E.boost ? T(' · töltőnyomás {p} bar túlnyomás', { p: num(E.boost, 1) }) : ''));
        facts.push(T('Motor ~{m} kg, a teljes hajtásrendszer ~{s} kg (váltóval, kipufogóval, tankkal)', { m: Math.round(E.engM), s: Math.round(E.sys) }));
        facts.push(T('2000 m magasan: ~{x}% teljesítmény (ritkább levegő)', { x: Math.round(E.alt * 100) }));
      }
      facts.push(T('Hajtás: {d} (a 4. részben választható)', { d: dr }));
      facts.push(T('Hang: {s}', { s: E.snd }));
      var step = E.ev ? 2000 : 1000, rows = '', rl = [];
      for (var r = E.ev ? 0 : 1000; r <= E.redline; r += step) rl.push(r);
      if (!E.ev) [E.tLo, E.tHi, E.pRpm, E.redline].forEach(function (x) { if (rl.indexOf(x) < 0) rl.push(x); });   /* a kiírt csúcsok (nyomatékplató eleje/vége, teljesítménycsúcs) is a táblázatban */
      rl.sort(function (a, b) { return a - b; }).forEach(function (r) { var pk = !E.ev && (r === E.tLo || r === E.tHi || r === E.pRpm); rows += '<tr' + (pk ? ' class="on"' : '') + '><td>' + r + '</td><td>' + Math.round(E.tq(r) + E.tqEM(r)) + '</td><td>' + Math.round(E.kwAt(r)) + '</td></tr>'; });
      var fig = '<figure class="at-engfig">' + (E.ev ? evTopSvg(c, E) : layoutSvg(c.lay, true, { turbo: !!E.boost, diesel: E.dz, disp: E.disp })) + '<figcaption>' + esc(E.ev ? T('Felülnézet („röntgen”): az akkumulátor a padlóban, a motor(ok) a tengelyeken.') : T('A motorblokk felülnézetből („röntgen”): a hengerekben a dugattyúk, alattuk a főtengely.')) + '</figcaption></figure>';
      return '<div class="card at-panel"><h3>' + esc(E.ev ? T('🔋 Akkumulátor és villanymotorok') : T('🔍 A motor felülről')) + '</h3>' + fig + '<h3>' + esc(E.ev ? T('📈 A villanymotor nyomatéka és teljesítménye') : T('📈 Nyomaték- és teljesítménygörbe')) + '</h3>' + curveCharts(E, pe) +
        '<ul class="at-facts2">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
        '<details class="at-data"><summary>' + esc(T('Táblázat')) + '</summary><table class="at-table"><thead><tr><th>1/min</th><th>Nm</th><th>kW</th></tr></thead><tbody>' + rows + '</tbody></table></details></div>';
    }
    function paintOut() {
      var c = car(), mode = st.act, m = model(c, mode), prev = last && last.car === mode && !last.reset ? last.before : null;   /* alaphelyzet után nincs „előző állapot”: az összehasonlítás alapja az alaphelyzet */
      var ts = m.ts;
      var eTxt = m.E.ev ? T('villany, {k} kWh', { k: c.bat }) : m.E.L.n + ' ' + S.fmtNum(c.disp, 1, 'fix') + ' l ' + byId(PTS, c.pt).n.toLowerCase();
      outEl.innerHTML = '<div class="card at-view"><div class="at-vh"><b>' + CARS[mode].ico + ' ' + esc(CARS[mode].n) + '</b><small>' + esc(byId(BODIES, c.body).n) + ' · ' + esc(ts.label) + ' · ' + esc(eTxt) + '</small></div>' + carSvg(c, m, { flow: part === 'aero' }) +
        '<div class="at-legend"><span><i class="at-lg disc"></i>' + esc(T('féktárcsa')) + '</span><span><i class="at-lg cal" style="background:' + (c.f.type === 'dob' ? '#6b7280' : c.f.mat !== 'vas' ? '#eab308' : c.f.pist >= 4 ? '#dc2626' : '#6b7280') + '"></i>' + esc(T('féknyereg')) + '</span><span><i class="at-lg rimc" style="background:' + byId(WHEELS, c.wheel).col + '"></i>' + esc(byId(WHEELS, c.wheel).n) + '</span>' +
          (part === 'aero' ? '<span><i class="at-lg fl"></i>' + esc(T('áramvonal')) + '</span><span><i class="at-lg dn"></i>' + esc(T('leszorítás 200 km/h-n')) + '</span><span><i class="at-lg up"></i>' + esc(T('felhajtóerő')) + '</span>' : (m.E.ev ? '<span><i class="at-lg bat"></i>' + esc(T('akkumulátor')) + '</span><span><i class="at-lg emot"></i>' + esc(T('villanymotor')) + '</span>' : '<span><i class="at-lg eng"></i>' + esc(T('motor')) + (m.E.hyb ? ' + ' + esc(T('akkumulátor')) : '') + '</span>')) + '</div></div>' +
        (part === 'aero' ? fitPanel(c, m) + aeroPanel(c, m, prev) : part === 'motor' ? fitPanel(c, m) + motorPanel(c, m, prev) : part === 'hajtas' ? fitPanel(c, m) + gearPanel(c, m, prev) : part === 'ecu' ? ecuPanel(c, m, prev) : '') +
        changeText(m) +
        '<div class="card at-metrics">' + METRICS.filter(function (d) { return d[6].indexOf(TAG) >= 0 && (has(d, m) || (m.brakeNoFit && BRKEYS[d[0]])); }).map(function (d) {
          return '<div class="at-mt" data-m="' + d[0] + '"><span>' + esc(d[1]) + '</span><b>' + mval(d, m) + delta(d, prev, m) + '</b></div>';
        }).join('') +
        (/[MHP]/.test(TAG) ? '<p class="at-sub muted">' + esc(m.E.ev ? T('Energiaár-feltevés (2026): áram ~{a} Ft/kWh = {h}% otthoni töltés (~{b} Ft/kWh) + {p}% nyilvános (gyors)töltés (~{c} Ft/kWh); a töltési veszteség miatt +10% → ~{x} Ft/kWh-val számolunk.', { a: FUEL.e.ft, h: Math.round((1 - FUEL.e.pubShare) * 100), b: FUEL.e.home, p: Math.round(FUEL.e.pubShare * 100), c: FUEL.e.pub, x: Math.round(m.price1) })
          : T('Üzemanyagár-feltevés (2026): {f} ~{x} Ft/l.', { f: m.E.fuel === 'd' ? T('gázolaj') : T('benzin (a választott oktánszám szerint)'), x: Math.round(m.price1) })) + '</p>' : '') +
        '<p class="at-sub muted">' + esc(mode === 'kozut' ? T('Fékpróba: 10 × 100→0 km/h, rövid szünetekkel. Szerviz: közúti használat.') : T('Fékpróba: 10 × 180→70 km/h (egy pályás kör fékezései). Szerviz: pályán a megtett km nem jó mérték (egy pályás km sokszor annyi gumit, betétet, kuplungot visz, mint egy közúti) – a fő mutató a pályanap költsége: ≈ {p} / pályanap (~250 km; gumi, fék, olaj, kuplung, szerviz együtt).', { p: ft(m.perDay) })) + '</p>' +
        '<p class="at-sub muted">' + esc(T('Fékek kopása – elöl: betét ~{a} km, tárcsa ~{b} km; hátul: betét/pofa ~{c} km, tárcsa/dob ~{d} km.', { a: S.fmtNum(Math.round(m.wF.padLife / 500) * 500, 0), b: S.fmtNum(Math.round(m.wF.discLife / 500) * 500, 0), c: S.fmtNum(Math.round(m.wR.padLife / 500) * 500, 0), d: S.fmtNum(Math.round(m.wR.discLife / 500) * 500, 0) })) +
          ' ' + esc(m.brakeNoFit ? T('⛔ A fék nem fér be a felnibe, így nem szerelhető: a féktáv- és tárcsahő-értékek érvénytelenek, amíg nem választasz nagyobb felnit vagy kisebb féket.') : m.limH === 'fek' ? T('A 10. fékezés után már a FÉK a szűk keresztmetszet (nem a gumi).') : T('A féktávot most a GUMI tapadása korlátozza – a fék bírja.')) + '</p>' +
        '</div>' + rulesHtml(m, mode) + formulas(c, m);
      /* csoport-szintű gyors visszajelzés */
      optsEl.querySelectorAll('[data-gd]').forEach(function (el) {
        if (!last || last.car !== mode || last.reset || last.g !== el.dataset.gd) { el.innerHTML = ''; return; }
        var keyM = { alap: ['mass', 'unspr', 'stopH', 'latG', 'lap', 'price'], aero: ['df200', 'cda', 'fuel130', 'vcF', 'lap', 'score'], motor: ['kw', 'nm', 'mass', 'fuel', 'acc', 'price'], hajtas: ['acc', 'el80', 'rpm130', 'fuel', 'lap', 'price'], ecu: ['kw', 'nm', 'acc', 'fuel', 'lifePct', 'lap'] }[part];
        el.innerHTML = '<small>' + esc(T('Hatás:')) + '</small> ' + METRICS.filter(function (d) { return keyM.indexOf(d[0]) >= 0; }).map(function (d) { var x = delta(d, last.before, m); return x ? '<span class="at-gdi">' + esc(d[1]) + x + '</span>' : ''; }).join('');
      });
      main.querySelectorAll('[data-car]').forEach(function (b) { var on = b.dataset.car === mode; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      var u = outEl.querySelector('#at-undo');
      if (u) u.addEventListener('click', function () { st.cars[last.car] = last.snap; last = null; save(); paintOpts(); paintOut(); });
      paintCmp();
    }
    /* keskeny kijelzőn a vízszintesen görgethető táblázatok és a rész-kártyák sora: látható jelzés („↔ húzd oldalra”) + elhalványuló jobb szél */
    function scrHint(el, txt) {
      if (!el) return;
      var over = el.scrollWidth > el.clientWidth + 2, h = el.previousElementSibling && el.previousElementSibling.classList.contains('at-scrh') ? el.previousElementSibling : null;
      el.classList.toggle('scr', over);
      if (over && !h) { h = document.createElement('p'); h.className = 'at-scrh'; h.setAttribute('aria-hidden', 'true'); h.textContent = txt; el.parentNode.insertBefore(h, el); }
      if (h) h.hidden = !over;
      function end() { el.classList.toggle('end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 2); }
      if (!el._scrB) { el._scrB = 1; el.addEventListener('scroll', end, { passive: true }); }
      end();
    }
    function scrHints() {
      main.querySelectorAll('.at-tw').forEach(function (el) { scrHint(el, T('↔ Húzd oldalra: a táblázat szélesebb a képernyőnél')); });
      var ps = main.querySelector('.at-parts');
      if (ps && !ps._init) { ps._init = 1; var on = ps.querySelector('.at-part.on'); if (on && ps.scrollWidth > ps.clientWidth + 2) ps.scrollLeft = Math.max(0, on.offsetLeft - ps.offsetLeft - 8); }
      scrHint(ps, T('↔ Húzd oldalra: további részek'));
    }
    var rzT = null;
    function onRz() { if (!main.isConnected || !main.querySelector('#at-cmp')) { window.removeEventListener('resize', onRz); return; } clearTimeout(rzT); rzT = setTimeout(scrHints, 150); }
    window.addEventListener('resize', onRz);
    function paintCmp() {
      var a = model(st.cars.kozut, 'kozut'), b = model(st.cars.palya, 'palya');
      main.querySelector('#at-cmp').innerHTML = '<h2>' + esc(T('⚖️ A két autó egymás mellett')) + '</h2><div class="at-tw"><table class="at-table"><thead><tr><th></th><th>' + CARS.kozut.ico + ' ' + esc(CARS.kozut.sh) + '</th><th>' + CARS.palya.ico + ' ' + esc(CARS.palya.sh) + '</th></tr></thead><tbody>' +
        '<tr><td>' + esc(T('Karosszéria / alváz')) + '</td><td>' + esc(byId(BODIES, st.cars.kozut.body).n + ' · ' + byId(CHASSIS, st.cars.kozut.chassis).n) + '</td><td>' + esc(byId(BODIES, st.cars.palya.body).n + ' · ' + byId(CHASSIS, st.cars.palya.chassis).n) + '</td></tr>' +
        '<tr><td>' + esc(T('Kerék')) + '</td><td>' + esc(byId(WHEELS, st.cars.kozut.wheel).n + ', ' + a.ts.label + ', ' + byId(TIRES, st.cars.kozut.tire).n) + '</td><td>' + esc(byId(WHEELS, st.cars.palya.wheel).n + ', ' + b.ts.label + ', ' + byId(TIRES, st.cars.palya.tire).n) + '</td></tr>' +
        '<tr><td>' + esc(T('Fék elöl / hátul')) + '</td><td>' + esc(brakeTxt(st.cars.kozut)) + '</td><td>' + esc(brakeTxt(st.cars.palya)) + '</td></tr>' +
        '<tr><td>' + esc(T('Aerodinamika')) + '</td><td>' + esc(aeroTxt(st.cars.kozut)) + '</td><td>' + esc(aeroTxt(st.cars.palya)) + '</td></tr>' +
        '<tr><td>' + esc(T('Motor / hajtás')) + '</td><td>' + esc(engTxt(st.cars.kozut, a)) + '</td><td>' + esc(engTxt(st.cars.palya, b)) + '</td></tr>' +
        '<tr><td>' + esc(T('Váltó / hajtás')) + '</td><td>' + esc(gbTxt(st.cars.kozut, a)) + '</td><td>' + esc(gbTxt(st.cars.palya, b)) + '</td></tr>' +
        '<tr><td>' + esc(T('Motorvezérlés')) + '</td><td>' + esc(ecuTxt(st.cars.kozut)) + '</td><td>' + esc(ecuTxt(st.cars.palya)) + '</td></tr>' +
        '<tr><td>' + esc(T('Használat')) + '</td><td>' + esc(byId(USES, st.cars.kozut.use).n) + '</td><td>' + esc(byId(USES, st.cars.palya.use).n) + '</td></tr>' +
        METRICS.filter(function (d) { return has(d, a) || has(d, b) || ((a.brakeNoFit || b.brakeNoFit) && BRKEYS[d[0]]); }).map(function (d) {
          var x = a[d[0]], y = b[d[0]], wa = '', wb = '';
          if (d[4] && has(d, a) && has(d, b) && !(EKEYS[d[0]] && a.eu !== b.eu) && Math.abs(x - y) > 1e-9) { if ((x - y) * d[4] > 0) wa = ' class="win"'; else wb = ' class="win"'; }
          return '<tr><td>' + esc(d[1]) + '</td><td' + wa + '>' + mval(d, a) + '</td><td' + wb + '>' + mval(d, b) + '</td></tr>';
        }).join('') +
        '<tr><td>' + esc(T('Szabályok')) + '</td><td>' + ruleCount(a) + '</td><td>' + ruleCount(b) + '</td></tr>' +
        '</tbody></table></div><p class="muted">' + esc(T('Zölddel a jobb érték. Vigyázat: a két autó fékpróbája és szervizköltsége a saját használatára vonatkozik (közút, illetve pálya).')) + '</p>';
      scrHints();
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
    function gbTxt(c, m) {
      var dn = { fwd: T('elsőkerék'), rwd: T('hátsókerék'), awd: T('összkerék'), awdk: T('kapcsolható összkerék') }[m.drive] || m.drive;
      if (c.pt === 'ev') return byId(EVG, c.evg).n + ', ' + dn + ', ' + byId(LDIFFS, c.ldiff).n.toLowerCase();
      var B = byId(GBOX, c.gbox);
      return B.n + (B.ng ? ' ' + c.ng + T(' fok.') : '') + ', ' + (c.ratio === 'egyedi' ? T('végáttétel {f}', { f: num(c.fd, 2) }) : byId(RATIOS, c.ratio).n.toLowerCase()) + ', ' + dn + ', ' + byId(LDIFFS, c.ldiff).n.toLowerCase();
    }
    function ecuTxt(c) {
      var p = byId(PROFILES, c.ecu.prof, true);
      return (p ? p.n : T('Egyedi (módosított)')) + (isPetrol(c) ? ', ' + byId(OCTS, c.ecu.oct).n : '') + (c.ecu.launch === 'be' ? ', ' + T('rajtautomatika') : '') + (c.ecu.tc !== 'be' ? ', ' + byId(TCS, c.ecu.tc).n.toLowerCase() : '');
    }
    function brakeTxt(c) {
      function one(b) { return b.type === 'dob' ? T('dob {d} mm', { d: b.d }) : byId(BTYPES, b.type).n.toLowerCase() + ' ' + b.d + ' mm, ' + byId(BMATS, b.mat).n.toLowerCase() + ', ' + b.pist + T(' dug.'); }
      return one(c.f) + ' / ' + one(c.r) + ' · ' + byId(PADS, c.pad).n.toLowerCase();
    }

    /* ---------- Teszteld magad ---------- */
    var QUIZ_ALL = { alap: [
      { q: T('Melyik tárcsaanyag fog a leggyengébben hidegen (pl. reggel, az első fékezésnél)?'), o: [T('Öntöttvas (szürkeöntvény)'), T('Szén-szén (karbon)'), T('Karbon-kerámia'), T('Mindegyik egyformán')], a: 1, e: T('A szén-szén fék kb. 400 °C fölött működik jól – hidegen alig fog, ezért közútra nem való.') },
      { q: T('Mit csökkent leginkább a könnyebb (kovácsolt vagy magnézium) felni?'), o: [T('A rugózatlan tömeget'), T('A légellenállási tényezőt'), T('Az autó fordulókörét'), T('A gumi beszerzési árát')], a: 0, e: T('A felni a rugó alatt van: könnyebb felnivel a kerék jobban követi az utat, és a forgó tömeg is kisebb.') },
      { q: T('Mi történik, ha hosszabb a tengelytáv?'), o: [T('Kisebb fordulókör, idegesebb egyenesfutás'), T('Nagyobb fordulókör, stabilabb egyenes'), T('Csak a belső tér nő, semmi más nem változik'), T('Minden sebességnél rövidebb lesz a féktáv')], a: 1, e: T('D ≈ 2·L / sin δ: a tengelytávval nő a fordulókör, cserébe nyugodtabb az egyenesfutás.') },
      { q: T('Miért nem lehet slick gumival közúton járni?'), o: [T('Mert a slick gumi mindig nehezebb a nyárinál'), T('Mert nincs rajta mintázat, vízen felúszik'), T('Mert csak 14 colos felnire gyártják'), T('Mert közúton gyorsabban melegszik a kelleténél')], a: 1, e: T('A mintázat (barázdák) vezeti el a vizet; sima gumi vizes úton felúszik (aquaplaning), és közúti jóváhagyása sincs.') },
      { q: T('Hol van tipikusan dobfék egy mai kisautón?'), o: [T('Elöl, mert ott nagyobb a fékerő-igény'), T('Hátul, ott kisebb a fékerő-igény'), T('Mindkét tengelyen, a jobb hűtés miatt'), T('Sehol, dobféket ma már egyáltalán nem gyártanak')], a: 1, e: T('Fékezéskor a súly előre kerül, ezért elöl kell az erősebb, jobban hűlő tárcsafék; hátra az olcsó dobfék is elég.') }
    ], aero: [
      { q: T('Hányszorosára nő a leszorítóerő, ha a sebesség a kétszeresére nő?'), o: [T('Pontosan a kétszeresére'), T('A négyszeresére'), T('Ugyanannyi marad'), T('A nyolcszorosára (köbösen)')], a: 1, e: T('F = cz · ½ρv²: a sebesség négyzetével nő, tehát kétszer akkora sebességnél négyszer akkora.') },
      { q: T('Mit okoz egy nagy hátsó szárny autópályán, 130 km/h-val?'), o: [T('Kisebb fogyasztást, mert simábban áramlik a levegő'), T('Több fogyasztást (több légellenállás)'), T('Semmit, a szárny csak 200 km/h fölött hat'), T('Kisebb gördülési ellenállást, mert leszorít')], a: 1, e: T('A leszorítóerő ára a légellenállás: autópályán a szárny többletfogyasztás, a stabilitáson kívül kevés haszonnal.') },
      { q: T('Miért kell egy nagy hátsó szárny mellé első splitter is?'), o: [T('Mert a szárny egyedül nem rögzíthető'), T('Hogy kisebb legyen a légellenállás'), T('Az elöl-hátul egyensúly miatt'), T('Mert a vizsgán mindkettő kötelező')], a: 2, e: T('Ha csak hátul van leszorítás, gyors kanyarban az autó alulkormányzott („tolja az orrát”); ha csak elöl, a far kicsúszik. Mindkét tengelyre kell.') },
      { q: T('Mitől működik igazán a diffúzor?'), o: [T('Magas hasmagasságtól, nyitott alváztól'), T('A nagy, nyitott hűtőnyílástól'), T('A széles, tapadós gumiktól'), T('Sima hastól, kis hasmagasságtól')], a: 3, e: T('Az autó alatt felgyorsuló levegő ad leszorítást (talajhatás) – sima has és alacsony hasmagasság mellett a legerősebb.') },
      { q: T('Városban, 40 km/h-val mennyi leszorítóerőt ad egy pályás szárny?'), o: [T('Szinte semennyit'), T('Annyit, mint pályán 200 km/h-val'), T('A 200 km/h-s érték felét'), T('Pont az autó súlyával egyenlőt')], a: 0, e: T('(40/200)² = 1/25: a 200 km/h-s érték 4%-a – városban a szárny csak tömeg és ár.') }
    ], motor: [
      { q: T('Melyik motor tökéletesen kiegyensúlyozott (szinte rezgésmentes)?'), o: [T('Soros 4'), T('Soros 3'), T('Soros 6'), T('V6 (90°-os hengerszöggel)')], a: 2, e: T('A soros 6-osban az első- és másodrendű erők és nyomatékok kioltják egymást (ahogy a V12-ben és a boxer 6-osban is).') },
      { q: T('Miért nagy a dízel nyomatéka már alacsony fordulaton?'), o: [T('Mert a gázolaj gyorsabban párolog a benzinnél'), T('Turbó és nagy sűrítés miatt'), T('Mert magasabb a fordulathatára'), T('Mert erősebb szikra gyújtja')], a: 1, e: T('A mai dízel mindig turbós, nagy sűrítéssel, öngyulladással működik: nagy középnyomás már 1500–2000/min-nél. A fordulathatára viszont alacsony.') },
      { q: T('Mi a turbólyuk?'), o: [T('A turbóház repedése miatti szivárgás'), T('Egy nyílás a kipufogócsőben a jobb hang miatt'), T('A töltőlevegő-hűtő másik neve'), T('Késve jövő nyomaték kis fordulaton')], a: 3, e: T('A turbinának idő kell, míg a kipufogógáz felpörgeti: addig a motor kevesebb levegőt kap, a nyomaték késve „jön”.') },
      { q: T('Miért kisebb télen a villanyautó hatótávja?'), o: [T('A fűtés és a hideg akku miatt'), T('Mert hidegben összehúzódnak a kerekek, kisebb az átmérő'), T('Mert télen tilos 80%-nál jobban tölteni'), T('Mert a villanymotor hidegen lassabban forog')], a: 0, e: T('A fűtés sok áramot visz (a hőszivattyú kevesebbet), a hideg cellákból kevesebb energia vehető ki, és a gördülési ellenállás is nagyobb.') },
      { q: T('Mi az LFP akkucella előnye az NMC-hez képest?'), o: [T('Kisebb tömeg ugyanannyi kWh-hoz'), T('Több töltési ciklus, olcsóbb'), T('Jobb hidegtűrés, télen is'), T('Gyorsabb gyorstöltés bármikor')], a: 1, e: T('Az LFP olcsóbb és sokkal több ciklust bír, cserébe nehezebb, és hidegben jobban veszít, mint az NMC.') }
    ], hajtas: [
      { q: T('Mi történik 130 km/h-n, ha ugyanaz az autó 4 helyett 6 fokozatú váltót kap (hosszabb utolsó fokozattal)?'), o: [T('Magasabb fordulat, több fogyasztás'), T('Kisebb fordulat, kevesebb fogyasztás'), T('Semmi, csak a gyorsulási idő lesz hosszabb'), T('Nagyobb lesz a gördülési ellenállás')], a: 1, e: T('A hosszabb legfelső fokozatban a motor lassabban forog: kisebb a súrlódási és szívási veszteség, csendesebb az autó.') },
      { q: T('Mire való a differenciálmű?'), o: [T('Hogy a motor ne álljon le megálláskor'), T('Hogy hidegben gyorsabban melegedjen a váltóolaj'), T('Kanyarban eltérő kerékfordulathoz'), T('A fokozatok közti váltáshoz')], a: 2, e: T('Kanyarban a külső kerék hosszabb ívet tesz meg, ezért gyorsabban kell forognia – a differenciálmű ezt engedi.') },
      { q: T('Melyik váltó vált a leggyorsabban, szinte nyomatékmegszakítás nélkül?'), o: [T('Kézi váltó, kuplungpedállal'), T('Hagyományos 4 fokozatú automata'), T('A régi, szinkron nélküli kézi váltó'), T('Duplakuplungos')], a: 3, e: T('A duplakuplungos váltóban a következő fokozat már be van kapcsolva a másik tengelyen, csak a két kuplung cserél – kb. 0,05 s.') },
      { q: T('Mit tesz az önzáró (LSD) differenciálmű kanyarból kigyorsítva?'), o: [T('Mindkét hajtott kerék hajt'), T('Kikapcsolja a hátsó kerekek hajtását'), T('Csökkenti a motor teljesítményét'), T('Automatikusan visszavált egy fokozatot')], a: 0, e: T('A nyitott differenciálműnél a tehermentesült belső kerék kipörög, és „elviszi” a nyomatékot; az önzáró korlátozza ezt, így mindkét kerék húz.') },
      { q: T('Gyorsításkor merre tolódik a súly, és melyik hajtásnak kedvez ez?'), o: [T('Előre – az elsőkerék-hajtásnak'), T('Hátra – a hátsókerék-hajtásnak'), T('Oldalra, a külső kerekekre – az összkerékhajtásnak'), T('Sehova, az autó súlya menet közben is állandó')], a: 1, e: T('ΔF = m·a·h / L: gyorsításkor a hátsó tengely terhelése nő, így a hátsó hajtott kerék jobban tapad, az első kevésbé.') }
    ], ecu: [
      { q: T('Mi a kopogás a benzinmotorban?'), o: [T('A szelepek hangja hideg motornál'), T('A keverék öngyulladása'), T('A turbó felpörgésének hangja'), T('A befecskendezők kattogása alapjáraton')], a: 1, e: T('A keverék egy része nem a szikrától, hanem a nyomás és a hő miatt magától robban fel: éles nyomáslökés, ami dugattyút, hengerfejtömítést tör.') },
      { q: T('Mit tesz a kopogásérzékelő, ha kopogást hall?'), o: [T('Növeli a töltőnyomást'), T('Szegényebbre állítja a keveréket'), T('Leállítja a motort'), T('Visszaveszi az előgyújtást')], a: 3, e: T('A kopogásérzékelő jelére a vezérlő hengerenként későbbre teszi a gyújtást – a motort védi, de a teljesítmény csökken.') },
      { q: T('Milyen keverék kell ahhoz, hogy a háromutas katalizátor jól tisztítson?'), o: [T('λ ≈ 1 (sztöchiometrikus)'), T('Nagyon dús, λ ≈ 0,8'), T('Nagyon szegény, λ ≈ 1,3'), T('Mindegy, a katalizátor mindig tisztít')], a: 0, e: T('A háromutas katalizátor csak λ ≈ 1 körül tudja egyszerre a CO-t, a HC-t és a NOx-ot átalakítani – ezért részterhelésen zárt körben szabályoz a vezérlő.') },
      { q: T('Mit ad a nagyobb oktánszámú benzin?'), o: [T('Több energiát literenként'), T('Kisebb fogyasztást gyári térképpel'), T('Nagyobb kopogási határt'), T('Gyorsabb hidegindítást télen')], a: 2, e: T('Az oktánszám a kopogásállóság: nagyobb oktánnal több előgyújtás és töltőnyomás fér bele kopogás nélkül. Energiát nem ad többet.') },
      { q: T('Mi a motorvezérlő „térképe”?'), o: [T('A navigáció tervezett útvonala'), T('A vezetékek rajza a motortérben'), T('A tárolt hibakódok listája'), T('Fordulat × terhelés táblázat')], a: 3, e: T('Minden fordulat- és terhelés-cellához egy beállítási érték tartozik (pl. előgyújtás, lambda); a vezérlő a cellák között interpolál.') }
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
    /* a tervlap: új ablakban; ha a böngésző a felugró ablakot letiltja (window.open → null), oldalon belüli nyomtatási nézet
     * (átfedő réteg + window.print, csak a tervlap nyomtatódik), és HTML-fájlként le is tölthető */
    var SHEET_CSS = 'body{font-family:system-ui,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#111;background:#fff}table{width:100%;border-collapse:collapse;margin-bottom:8px}td{border-bottom:1px solid #ccc;padding:4px 6px}td:last-child{text-align:right}h1{margin:0}h2{margin-top:28px;border-bottom:2px solid #111}@media print{button{display:none}h2{break-before:auto}}';
    function printSheet() {
      function sheet(k) {
        var c = st.cars[k], m = model(c, k);
        var rows = [[T('Karosszéria'), byId(BODIES, c.body).n], [T('Alváz'), byId(CHASSIS, c.chassis).n], [T('Elemek'), byId(PANELS, c.panels).n], [T('Has'), byId(UNDER, c.under).n], [T('Ketrec'), byId(CAGES, c.cage).n],
          [T('Tengelytáv'), c.wb + ' cm'], [T('Hasmagasság'), c.ride + ' mm'], [T('Nyomtávszélesítés'), c.spacer + ' mm'], [T('Felni'), byId(WHEELS, c.wheel).n + ', ' + c.rim + '"'], [T('Gumi'), byId(TIRES, c.tire).n + ' ' + m.ts.label],
          [T('Fék elöl / hátul'), brakeTxt(c)], [T('Rögzítőfék'), byId(HBS, c.hb).n], [T('Aerodinamika'), aeroTxt(c)], [T('Motor / hajtás'), engTxt(c, m)], [T('Váltó / hajtás'), gbTxt(c, m)], [T('Motorvezérlés'), ecuTxt(c)], [T('Használat'), byId(USES, c.use).n]];
        return '<h2>' + CARS[k].ico + ' ' + esc(CARS[k].n) + '</h2><table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Mutatók')) + '</h3><table>' + METRICS.filter(function (d) { return has(d, m) || (m.brakeNoFit && BRKEYS[d[0]]); }).map(function (d) { return '<tr><td>' + esc(d[1]) + '</td><td>' + mval(d, m) + '</td></tr>'; }).join('') + '</table>' +
          '<h3>' + esc(T('Szabályellenőrzés')) + '</h3><ul>' + (m.rules.length ? m.rules.map(function (r) { return '<li>' + esc(r.t) + '</li>'; }).join('') : '<li>✅</li>') + '</ul>';
      }
      var inner = '<h1>' + esc(T('📄 Tervlap – Autótervező műhely')) + '</h1><p>' + esc(T('MiTudi Autótervező műhely, 1–5. rész (oktatási modell). Dátum:')) + ' ' + esc(S.fmtDate ? S.fmtDate(new Date()) : new Date().toLocaleDateString()) + '</p>' +
        sheet('kozut') + sheet('palya') + '<h3>' + esc(T('Megjegyzések')) + '</h3><div class="at-pnotes" style="height:110px;border:1px solid #ccc"></div>';
      var doc = '<!doctype html><html lang="' + (S.lang || 'hu') + '"><head><meta charset="utf-8"><title>' + esc(T('Tervlap')) + '</title><style>' + SHEET_CSS + '</style></head><body>' + inner;
      var w = null;
      try { w = window.open('', '_blank'); } catch (e) { w = null; }
      if (w && w.document) {
        try {
          /* az új lapon is: 🖨 Nyomtatás és ⬇ Letöltés (HTML) – a letöltött fájlban már nincsenek gombok */
          w.document.write(doc + '<p class="at-pbtns"><button data-print="1">' + esc(T('🖨 Nyomtatás')) + '</button> <button data-dl="1">' + esc(T('⬇ Letöltés (HTML)')) + '</button></p></body></html>');
          w.document.close(); if (S.printBind) S.printBind(w);
          var dlb = w.document.querySelector('[data-dl]');
          if (dlb) dlb.addEventListener('click', function () { sheetDownload(doc + '</body></html>', w.document); });
          return;
        } catch (e2) { /* a böngésző nem engedte írni – oldalon belül mutatjuk */ }
      }
      sheetOverlay(inner, doc + '</body></html>');
    }
    /* a tervlap mentése HTML-fájlként (az oldalon belüli nézetből és az új lapról is) */
    function sheetDownload(html, d) {
      d = d || document;
      var url = URL.createObjectURL(new Blob([html], { type: 'text/html' })), a = d.createElement('a');
      a.href = url; a.download = T('tervlap') + '.html'; d.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }
    function sheetOverlay(inner, doc) {
      var old = document.getElementById('at-pov'); if (old) old.remove();
      var ov = document.createElement('div');
      ov.id = 'at-pov'; ov.className = 'at-pov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', T('Tervlap'));
      ov.innerHTML = '<div class="at-pbar"><p>' + esc(T('ℹ️ A böngésző nem nyitott új ablakot (a felugró ablakok tiltva vannak), ezért a tervlap itt, az oldalon jelenik meg. Kinyomtathatod vagy elmentheted HTML-fájlként.')) + '</p>' +
        '<button type="button" class="btn primary sm" data-pact="print">' + esc(T('🖨 Nyomtatás')) + '</button> <button type="button" class="btn sm" data-pact="dl">' + esc(T('⬇ Letöltés (HTML)')) + '</button> <button type="button" class="btn sm" data-pact="close">' + esc(T('✕ Bezárás')) + '</button></div>' +
        '<div class="at-psheet">' + inner + '</div>';
      document.body.appendChild(ov);
      document.documentElement.classList.add('at-printing');
      function close() { ov.remove(); document.documentElement.classList.remove('at-printing'); document.removeEventListener('keydown', onKey); var pb = main.querySelector('#at-print'); if (pb) pb.focus(); }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      ov.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pact]'); if (!b) return;
        if (b.dataset.pact === 'close') close();
        else if (b.dataset.pact === 'print') { try { window.print(); } catch (er) { /* nincs nyomtatás */ } }
        else sheetDownload(doc);
      });
      window.addEventListener('hashchange', close, { once: true });
      var fb = ov.querySelector('[data-pact="print"]'); if (fb) fb.focus();
    }

    /* ---------- események ---------- */
    optsEl.addEventListener('click', function (e) {
      var cell = e.target.closest('[data-cell]');
      if (cell) {
        var gname = cell.closest('[data-map]').dataset.map, sl = selOf(gname), ij = cell.dataset.cell.split(',');
        sl.ar = +ij[0]; sl.ac = +ij[1];
        if (e.shiftKey) { sl.r1 = sl.ar; sl.c1 = sl.ac; } else { sl.r0 = sl.r1 = sl.ar; sl.c0 = sl.c1 = sl.ac; }
        redrawMap(gname); return;
      }
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.mop) { mapOp(b.dataset.mname, b.dataset.mop); return; }
      if (b.dataset.k) { var v = b.dataset.v; if (b.dataset.k.slice(-4) === 'pist') v = +v; change(b.dataset.k, v, true); var nb = optsEl.querySelector('[data-k="' + b.dataset.k + '"][data-v="' + b.dataset.v + '"]'); if (nb) nb.focus(); return; }
      var k = b.dataset.inc || b.dataset.dec;
      if (k) { var fi = findItem(k), r = rangeFor(car(), fi.it), cur = getK(car(), k); change(k, clamp(cur + (b.dataset.inc ? 1 : -1) * fi.it.step, r.min, r.max), false); }
    });
    optsEl.addEventListener('input', function (e) { var r = e.target; if (r.dataset && r.dataset.rk) change(r.dataset.rk, +r.value, false); });
    optsEl.addEventListener('toggle', function (e) { var d = e.target; if (d.classList && d.classList.contains('at-group')) open[d.dataset.g] = d.open; }, true);
    main.querySelectorAll('[data-car]').forEach(function (b) { b.addEventListener('click', function () { st.act = b.dataset.car; save(); paintOpts(); paintOut(); }); });
    main.querySelector('#at-reset').addEventListener('click', function () { var snap = clone(car()), before = model(car(), st.act); st.cars[st.act] = clone(DEFAULTS[st.act]); last = { car: st.act, reset: true, before: before, snap: snap }; save(); paintOpts(); paintOut(); });
    var b2 = main.querySelector('#at-copy');
    b2.addEventListener('click', function () {
      var other = st.act === 'kozut' ? 'palya' : 'kozut';
      /* kétlépcsős megerősítés (natív confirm helyett): az első kattintás csak kérdez, a második (4 s-on belül) másol */
      if (!b2.dataset.ask) {
        b2.dataset.ask = '1'; b2.textContent = T('⚠️ Felülírod a(z) „{x}” autót? Kattints újra!', { x: CARS[other].sh });
        clearTimeout(b2._t); b2._t = setTimeout(function () { delete b2.dataset.ask; b2.textContent = T('⇄ Másold a másik autóba'); }, 4000);
        return;
      }
      delete b2.dataset.ask; clearTimeout(b2._t);
      st.cars[other] = clone(car()); save(); paintCmp(); b2.textContent = T('✓ Átmásolva'); b2._t = setTimeout(function () { b2.textContent = T('⇄ Másold a másik autóba'); }, 1800);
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
      if (id === 'program') id = 'ecu';                                           /* régi azonosító */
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
  (S.searchPages = S.searchPages || []).push({ icon: '⚙️', title: T('Autótervező: hajtáslánc és váltó'), sub: T('Kézi, automata, DCT, CVT, szekvenciális; áttétel, fokozatok, hajtott tengely, differenciálmű'), href: '#/autotervezo/hajtas',
    tags: 'autotervezo váltó sebességváltó kézi automata dct duplakuplungos cvt szekvenciális fokozat áttétel végáttétel overdrive elsőkerék hátsókerék összkerék differenciálmű önzáró lsd kuplung' });
  (S.searchPages = S.searchPages || []).push({ icon: '💻', title: T('Autótervező: motorprogramozás'), sub: T('ECU: előgyújtás, lambda, töltőnyomás, kopogás, oktánszám, rajtautomatika – oktatási modell'), href: '#/autotervezo/ecu',
    tags: 'autotervezo motorvezérlő ecu motorprogramozás térkép előgyújtás kopogás lambda töltőnyomás turbó oktánszám fordulathatár rajtautomatika kipörgésgátló rekuperáció' });
  /* tesztekhez és a későbbi (4–5.) részekhez: a motor-modell (engine → tq(rpm), kwAt, redline, boost, ecu), a menetellenállás és az aerodinamika */
  S.autoterv = { model: model, engine: engine, cruiseRpm: cruiseRpm, iceFuelKw: iceFuelKw, aeroOf: aeroOf, DEFAULTS: DEFAULTS, PARTS: PARTS, BODIES: BODIES, WHEELS: WHEELS, TIRES: TIRES, BMATS: BMATS, PADS: PADS,
    LAYOUTS: LAYOUTS, PTS: PTS, CELLS: CELLS, fixUp: fixUp, clone: clone, profileEcu: profileEcu, ecuF: ecuF, gearsOf: gearsOf, load: load };
})();
