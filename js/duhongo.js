/* Tudásműhely – 🔥 „Dühöngő” – vegyes online játékszoba: adatok, körgenerátor, értékelés.
 * A szoba motorja a js/szobak.js (route 'szoba'); ez a fájl csak a játékfajtákat adja:
 *   mc   – feleletválasztós (a tesztközpont kérdésbankjából, mint a klasszikus szoba)
 *   tf   – igaz/hamis (bankkérdés + a helyes vagy egy rossz opció, mint a js/tanulas.js „Igaz vagy hamis?” játéka)
 *   map  – térképes tipp (S.mapGuess motor, js/terkepjatek.js – 64 kérdés)
 *   num  – számtipp / becslés (saját, ellenőrzött számválaszok, NUM lent)
 *   ord  – sorba rendezés (idővonal-események – data/idovonal.js –, válogatott sorok, törtek)
 *   pair – párosítás (ország–főváros, megye–székhely a térképadatból; elem–vegyjel; mértékegység–mennyiség)
 *
 * A válasz a players.answers [{q, k, t}] elemének „k” mezőjébe EGÉSZ SZÁMKÉNT kerül (a supabase/szobak-2.sql
 * őr-triggere a k-t int-re alakítja, így adatbázis-módosítás nélkül működik):
 *   mc/tf: opcióindex · num: a tipp (egész) · map: round((szél+90)·100)·36001 + round((hossz+180)·100)
 *   ord: „1” + a választott sorrend számjegyei (pl. [2,0,1] → 1201) · pair: „1” + bal elemenként a jobb oldali index
 *
 * S.duhongo = { TYPES, ORDER, make(cfg), grade(x, k), encode(x, sel), decode(x, k), secs(x, base), NUM } */
(function () {
  'use strict';
  var S = window.STUDIE;

  var TYPES = {
    mc: { ico: '📝', t: 'Feleletválasztós', min: 0 },
    tf: { ico: '⚖️', t: 'Igaz vagy hamis', min: 0 },
    map: { ico: '🗺️', t: 'Térképes tipp', min: 30 },
    num: { ico: '🔢', t: 'Számtipp', min: 20 },
    ord: { ico: '↕️', t: 'Sorba rendezés', min: 30 },
    pair: { ico: '🔗', t: 'Párosítás', min: 30 }
  };
  var ORDER = ['mc', 'tf', 'map', 'num', 'ord', 'pair'];

  /* ---------------------------------------------------------------- számtipp
   * a: a helyes (egész) érték, u: mértékegység, w: abszolút tűrés (évszámoknál), i: rövid magyarázat.
   * Pont: közelség = 1 − eltérés / tűrés (évszám: |tipp − év| / w; egyébként relatív eltérés / 50%). */
  var NUM = [
    /* földrajz, csillagászat */
    { q: 'Hány méter magas a Föld legmagasabb hegye, a Mount Everest (a 2020-as közös kínai–nepáli mérés szerint)?', a: 8849, u: 'm', i: 'A 2020-as mérés szerint 8848,86 m – kerekítve 8849 m.' },
    { q: 'Hány méter magas Magyarország legmagasabb pontja, a Kékes?', a: 1014, u: 'm', i: 'A Kékes a Mátrában van, 1014 m magas.' },
    { q: 'Hány méter magas Afrika legmagasabb hegye, a Kilimandzsáró?', a: 5895, u: 'm', i: 'A Kilimandzsáró legmagasabb csúcsa, az Uhuru 5895 m.' },
    { q: 'Hány méter magas a Kaukázusban álló Elbrusz?', a: 5642, u: 'm', i: 'Az Elbrusz nyugati csúcsa 5642 m.' },
    { q: 'Hány méter mély a Föld legmélyebb tava, a Bajkál-tó a legmélyebb pontján?', a: 1642, u: 'm', i: 'A Bajkál legnagyobb mélysége 1642 m.' },
    { q: 'Hány négyzetkilométer a Balaton felszíne (kb.)?', a: 594, u: 'km²', i: 'A Balaton kb. 594 km² – Közép-Európa legnagyobb tava.' },
    { q: 'Hány négyzetkilométer Magyarország területe (kb.)?', a: 93030, u: 'km²', i: 'Magyarország területe kb. 93 030 km².' },
    { q: 'Hány kilométer hosszú a Duna (kb.)?', a: 2850, u: 'km', i: 'A Duna kb. 2850 km hosszú – Európa második leghosszabb folyója a Volga után.' },
    { q: 'Hány kilométer hosszú a Nílus (kb.)?', a: 6650, u: 'km', i: 'A Nílus kb. 6650 km hosszú.' },
    { q: 'Hány kilométer a Föld kerülete az Egyenlítő mentén (kb.)?', a: 40075, u: 'km', i: 'Az Egyenlítő hossza kb. 40 075 km.' },
    { q: 'Hány kilométer a Föld átlagos sugara (kb.)?', a: 6371, u: 'km', i: 'A Föld átlagos sugara kb. 6371 km.' },
    { q: 'Hány kilométer a Föld és a Hold átlagos távolsága (kb.)?', a: 384400, u: 'km', i: 'A Hold átlagosan kb. 384 400 km-re kering a Földtől.' },
    { q: 'Hány millió kilométerre van a Föld a Naptól átlagosan (kb.)?', a: 150, u: 'millió km', i: 'Kb. 150 millió km (149,6 millió km) – ez a csillagászati egység.' },
    { q: 'Hány másodperc alatt ér a Nap fénye a Földre (kb.)?', a: 499, u: 's', i: 'Kb. 499 másodperc, azaz kb. 8 perc 19 másodperc.' },
    { q: 'Hány kilométert tesz meg a fény vákuumban egy másodperc alatt (kb.)?', a: 299792, u: 'km', i: 'A fénysebesség 299 792,458 km/s.' },
    { q: 'Hány bolygója van a Naprendszernek?', a: 8, u: 'db', i: 'Nyolc: Merkúr, Vénusz, Föld, Mars, Jupiter, Szaturnusz, Uránusz, Neptunusz.' },
    { q: 'Hány megye van Magyarországon (Budapest nélkül)?', a: 19, u: 'db', i: 'Magyarországon 19 megye van, a főváros, Budapest külön közigazgatási egység.' },
    { q: 'Hány országgal határos Magyarország?', a: 7, u: 'db', i: 'Ausztria, Szlovákia, Ukrajna, Románia, Szerbia, Horvátország és Szlovénia.' },
    { q: 'Hány tagállama van az Európai Uniónak (2026-ban)?', a: 27, u: 'db', i: 'Az Egyesült Királyság 2020-as kilépése óta 27 tagállama van.' },
    { q: 'Hány tagállama van az ENSZ-nek?', a: 193, u: 'db', i: 'Az ENSZ-nek 193 tagállama van (Dél-Szudán 2011-ben lett a legújabb).' },
    { q: 'Hány csillag van az Európai Unió zászlaján?', a: 12, u: 'db', i: 'Tizenkét arany csillag, körben – a szám nem a tagállamok számát jelöli.' },
    { q: 'Hány csillag van az Amerikai Egyesült Államok zászlaján?', a: 50, u: 'db', i: 'Ötven – minden tagállamnak egy.' },
    /* épületek, sport, kultúra */
    { q: 'Hány méter magas a dubaji Burdzs Kalifa, a világ legmagasabb épülete?', a: 828, u: 'm', i: 'A Burdzs Kalifa 828 m magas (2010-ben adták át).' },
    { q: 'Hány méter magas a budapesti Országház (a kupola csúcsáig)?', a: 96, u: 'm', i: '96 m – ugyanolyan magas, mint a Szent István-bazilika; a szám a honfoglalás 896-os ezredévére utal.' },
    { q: 'Hány méter hosszú a maratoni futás távja?', a: 42195, u: 'm', i: '42,195 km = 42 195 m.' },
    { q: 'Hány játékos van egy labdarúgócsapatból egyszerre a pályán (kapussal)?', a: 11, u: 'fő', i: 'Tizenegy, közülük egy a kapus.' },
    { q: 'Hány mező van egy sakktáblán?', a: 64, u: 'db', i: '8 × 8 = 64 mező.' },
    { q: 'Hány billentyűje van egy szabványos zongorának?', a: 88, u: 'db', i: '88 billentyű: 52 fehér és 36 fekete.' },
    { q: 'Hány színes négyzet (matrica) van összesen egy klasszikus 3×3-as Rubik-kocka hat oldalán?', a: 54, u: 'db', i: '6 oldal × 9 négyzet = 54.' },
    { q: 'Hány versszakból áll Kölcsey Ferenc Himnusza?', a: 8, u: 'versszak', i: 'Nyolc versszakból; ünnepségeken általában csak az elsőt éneklik.' },
    /* test, élővilág */
    { q: 'Hány csontja van egy felnőtt embernek (általában)?', a: 206, u: 'db', i: 'Egy felnőttnek általában 206 csontja van; egy újszülöttnek több, mert később egyes csontok összenőnek.' },
    { q: 'Hány foga van egy felnőtt embernek a bölcsességfogakkal együtt?', a: 32, u: 'db', i: 'A maradó fogazat 32 fogból áll (bölcsességfogakkal).' },
    { q: 'Hány kromoszóma van egy emberi testi sejtben?', a: 46, u: 'db', i: '46, azaz 23 pár.' },
    { q: 'Hány lába van egy póknak?', a: 8, u: 'db', i: 'Nyolc – a rovaroknak hat van, ezért a pók nem rovar.' },
    { q: 'Hány lába van egy rovarnak?', a: 6, u: 'db', i: 'Minden rovarnak hat lába van.' },
    { q: 'Hány szíve van egy polipnak?', a: 3, u: 'db', i: 'Három: kettő a kopoltyúkhoz pumpálja a vért, egy a test többi részébe.' },
    /* fizika, kémia, matematika */
    { q: 'Hány kémiai elemet ismerünk ma (a periódusos rendszer elemeinek száma)?', a: 118, u: 'db', i: '118 elemet ismerünk; a legutóbbiakat 2016-ban nevezték el.' },
    { q: 'Hány Celsius-fok az abszolút nulla fok (egészre kerekítve)?', a: -273, u: '°C', i: '0 K = −273,15 °C, kerekítve −273 °C.' },
    { q: 'Hány méter per másodperc a hang sebessége 20 °C-os levegőben (kb.)?', a: 343, u: 'm/s', i: 'Kb. 343 m/s – ezért kb. 3 másodperc alatt tesz meg 1 km-t.' },
    { q: 'Hány kilogramm 1 köbméter tiszta víz (4 °C-on, kb.)?', a: 1000, u: 'kg', i: 'Kb. 1000 kg, mert a víz sűrűsége kb. 1000 kg/m³.' },
    { q: 'Hány köbcentiméter egy liter?', a: 1000, u: 'cm³', i: '1 l = 1 dm³ = 1000 cm³.' },
    { q: 'Hány másodpercből áll egy nap?', a: 86400, u: 's', i: '24 × 60 × 60 = 86 400 másodperc.' },
    { q: 'Hány órából áll egy nem szökőév?', a: 8760, u: 'óra', i: '365 × 24 = 8760 óra.' },
    { q: 'Mennyi 2 a tizedik hatványon (2¹⁰)?', a: 1024, u: '', i: '2¹⁰ = 1024 – ezért volt régen 1 kilobájt 1024 bájt.' },
    { q: 'Hány prímszám van 1 és 100 között?', a: 25, u: 'db', i: '25 prímszám: 2, 3, 5, 7, 11, … 89, 97.' },
    { q: 'Hány fok egy háromszög belső szögeinek összege (síkban)?', a: 180, u: '°', i: 'Bármely síkháromszög belső szögeinek összege 180°.' },
    { q: 'Mennyi 25 négyzete (25²)?', a: 625, u: '', i: '25 × 25 = 625.' },
    { q: 'Hány perc van egy hétben?', a: 10080, u: 'perc', i: '7 × 24 × 60 = 10 080 perc.' },
    /* történelem – évszámok */
    { q: 'Melyik évben volt a mohácsi csata?', a: 1526, ev: 1, i: '1526. augusztus 29-én.' },
    { q: 'Melyik évben volt a tatárjárás idején a muhi csata?', a: 1241, ev: 1, i: '1241 áprilisában, a Sajó mellett.' },
    { q: 'Melyik évben aratott győzelmet Hunyadi János Nándorfehérvárnál?', a: 1456, ev: 1, i: '1456 júliusában – ennek emlékére szól a déli harangszó.' },
    { q: 'Melyik évben választották királlyá Hunyadi Mátyást?', a: 1458, ev: 1, i: '1458 januárjában, a Duna jegén – a hagyomány szerint.' },
    { q: 'Melyik évben érte el Kolumbusz Amerikát (első útján)?', a: 1492, ev: 1, i: '1492. október 12-én.' },
    { q: 'Melyik évben tette közzé Luther Márton a 95 tételét?', a: 1517, ev: 1, i: '1517-ben – ezt tekintjük a reformáció kezdetének.' },
    { q: 'Melyik évben védte meg Dobó István Eger várát a török ostrom ellen?', a: 1552, ev: 1, i: '1552 őszén – erről szól Gárdonyi Géza Egri csillagok című regénye.' },
    { q: 'Melyik évben foglalták vissza Budát a töröktől?', a: 1686, ev: 1, i: '1686. szeptember 2-án.' },
    { q: 'Melyik évben kötötték a Rákóczi-szabadságharcot lezáró szatmári békét?', a: 1711, ev: 1, i: '1711-ben.' },
    { q: 'Melyik évben kezdődött a francia forradalom (a Bastille ostroma)?', a: 1789, ev: 1, i: '1789. július 14-én.' },
    { q: 'Melyik évben írta Kölcsey Ferenc a Himnuszt?', a: 1823, ev: 1, i: '1823. január 22-én – ezért ez a magyar kultúra napja.' },
    { q: 'Melyik évben született Petőfi Sándor?', a: 1823, ev: 1, i: '1823. január 1-jén, Kiskőrösön.' },
    { q: 'Melyik évben adták át a forgalomnak a budapesti Széchenyi lánchidat?', a: 1849, ev: 1, i: '1849. november 20-án.' },
    { q: 'Melyik évben jött létre az osztrák–magyar kiegyezés?', a: 1867, ev: 1, i: '1867-ben.' },
    { q: 'Melyik évben egyesült Pest, Buda és Óbuda Budapestté?', a: 1873, ev: 1, i: '1873-ban.' },
    { q: 'Melyik évben rendezték az első újkori olimpiát Athénban?', a: 1896, ev: 1, i: '1896-ban.' },
    { q: 'Melyik évben süllyedt el a Titanic?', a: 1912, ev: 1, i: '1912. április 15-én, első útján.' },
    { q: 'Melyik évben tört ki az első világháború?', a: 1914, ev: 1, i: '1914 júliusában.' },
    { q: 'Melyik évben írták alá a trianoni békeszerződést?', a: 1920, ev: 1, i: '1920. június 4-én.' },
    { q: 'Melyik évben ért véget a második világháború Európában?', a: 1945, ev: 1, i: '1945 májusában (Németország feltétel nélküli megadása).' },
    { q: 'Melyik évben tört ki a magyar forradalom és szabadságharc október 23-án?', a: 1956, ev: 1, i: '1956. október 23-án.' },
    { q: 'Melyik évben léptek először emberek a Holdra?', a: 1969, ev: 1, i: '1969. július 20-án (Apollo–11: Neil Armstrong és Buzz Aldrin).' },
    { q: 'Melyik évben történt a csernobili atomerőmű-baleset?', a: 1986, ev: 1, i: '1986. április 26-án.' },
    { q: 'Melyik évben omlott le a berlini fal?', a: 1989, ev: 1, i: '1989. november 9-én.' },
    { q: 'Melyik évben lett Magyarország az Európai Unió tagja?', a: 2004, ev: 1, i: '2004. május 1-jén.' },
    { q: 'Melyik évben volt a hastingsi csata, amely után Hódító Vilmos Anglia királya lett?', a: 1066, ev: 1, i: '1066. október 14-én.' },
    { q: 'Melyik évben szenvedett végső vereséget Napóleon Waterloonál?', a: 1815, ev: 1, i: '1815. június 18-án.' },
    { q: 'Melyik évben halt meg I. (Szent) István király?', a: 1038, ev: 1, i: '1038. augusztus 15-én.' },
    { q: 'Melyik évben bukott meg a Nyugatrómai Birodalom (a hagyományos dátum szerint)?', a: 476, ev: 1, i: '476-ban, amikor Romulus Augustulust letették.' }
  ];

  /* ---------------------------------------------------------------- sorba rendezés – válogatott sorok (helyes sorrendben) */
  var ORD_SETS = [
    { q: 'Rendezd a bolygókat a Naptól mért távolságuk szerint – a legközelebbitől!', o: ['Merkúr', 'Vénusz', 'Föld', 'Mars', 'Jupiter', 'Szaturnusz', 'Uránusz', 'Neptunusz'] },
    { q: 'Rendezd a bolygókat méret (átmérő) szerint – a legnagyobbtól!', o: ['Jupiter', 'Szaturnusz', 'Uránusz', 'Neptunusz', 'Föld', 'Vénusz', 'Mars', 'Merkúr'] },
    { q: 'Rendezd a kontinenseket terület szerint – a legnagyobbtól!', o: ['Ázsia', 'Afrika', 'Észak-Amerika', 'Dél-Amerika', 'Antarktisz', 'Európa', 'Ausztrália'] },
    { q: 'Rendezd az óceánokat terület szerint – a legnagyobbtól!', o: ['Csendes-óceán', 'Atlanti-óceán', 'Indiai-óceán', 'Déli-óceán', 'Északi-sarki-óceán'] },
    { q: 'Rendezd a hosszúság-mértékegységeket – a legkisebbtől!', o: ['milliméter', 'centiméter', 'deciméter', 'méter', 'kilométer'] },
    { q: 'Rendezd a mértékegység-előtagokat nagyság szerint – a legkisebbtől!', o: ['mikro (µ)', 'milli (m)', 'kilo (k)', 'mega (M)', 'giga (G)'] },
    { q: 'Rendezd a hegyeket magasság szerint – a legmagasabbtól!', o: ['Mount Everest', 'Kilimandzsáró', 'Elbrusz', 'Kékes'] },
    { q: 'Rendezd az épületeket magasság szerint – a legmagasabbtól!', o: ['Burdzs Kalifa', 'Eiffel-torony', 'Országház (Budapest)'] },
    { q: 'Rendezd a földtörténeti időket – a legrégebbitől!', o: ['Ősidő (prekambrium)', 'Óidő (paleozoikum)', 'Középidő (mezozoikum)', 'Újidő (kainozoikum)'] }
  ];

  /* ---------------------------------------------------------------- párosítás – saját sorok */
  var ELEM = [['Hidrogén', 'H'], ['Hélium', 'He'], ['Szén', 'C'], ['Nitrogén', 'N'], ['Oxigén', 'O'], ['Nátrium', 'Na'], ['Magnézium', 'Mg'], ['Alumínium', 'Al'],
    ['Szilícium', 'Si'], ['Foszfor', 'P'], ['Kén', 'S'], ['Klór', 'Cl'], ['Kálium', 'K'], ['Kalcium', 'Ca'], ['Vas', 'Fe'], ['Réz', 'Cu'], ['Cink', 'Zn'],
    ['Ezüst', 'Ag'], ['Ón', 'Sn'], ['Arany', 'Au'], ['Higany', 'Hg'], ['Ólom', 'Pb'], ['Urán', 'U'], ['Neon', 'Ne']];
  var SI = [['newton (N)', 'erő'], ['joule (J)', 'energia, munka'], ['watt (W)', 'teljesítmény'], ['pascal (Pa)', 'nyomás'], ['volt (V)', 'feszültség'],
    ['amper (A)', 'áramerősség'], ['ohm (Ω)', 'ellenállás'], ['hertz (Hz)', 'frekvencia'], ['kelvin (K)', 'hőmérséklet'], ['coulomb (C)', 'elektromos töltés']];

  /* ---------------------------------------------------------------- segédek */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuf(a) { return S.shuffle ? S.shuffle(a.slice()) : a.slice().sort(function () { return Math.random() - 0.5; }); }
  function yearTxt(y) { y = Math.floor(y); return y < 0 ? 'Kr. e. ' + (-y) : String(y); }
  function fmtN(n) { var s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return (n < 0 ? '−' : '') + s; }

  function mkOrd(o, q, det) { /* o: helyes sorrendben; véletlen megjelenítési sorrend */
    var idx = shuf(o.map(function (x, i) { return i; }));
    return { y: 'ord', q: q, o: idx.map(function (i) { return o[i]; }), d: det ? idx.map(function (i) { return det[i]; }) : null,
      a: o.map(function (x, i) { return idx.indexOf(i); }) };
  }
  function ordTimeline(n) {
    var ev = ((S.idovonal && S.idovonal.esemenyek) || []).filter(function (e) { return e.y >= -3000 && e.t && !/\d{3,4}/.test(e.t) && e.t.length <= 70; });
    for (var tries = 0; tries < 30; tries++) {
      var pick = [], list = shuf(ev);
      for (var i = 0; i < list.length && pick.length < n; i++) {
        var e = list[i];
        if (pick.every(function (p) { return Math.abs(Math.floor(p.y) - Math.floor(e.y)) >= 25 && p.t !== e.t; })) pick.push(e);
      }
      if (pick.length === n) {
        pick.sort(function (a, b) { return a.y - b.y; });
        return mkOrd(pick.map(function (e) { return e.t; }), 'Tedd időrendbe – a legkorábbitól a legkésőbbiig!', pick.map(function (e) { return e.l || yearTxt(e.y); }));
      }
    }
    return null;
  }
  function ordSet(n) {
    var s = ORD_SETS[rnd(ORD_SETS.length)], keep = shuf(s.o.map(function (x, i) { return i; })).slice(0, Math.min(n, s.o.length)).sort(function (a, b) { return a - b; });
    return mkOrd(keep.map(function (i) { return s.o[i]; }), s.q, null);
  }
  function ordFrac(n) {
    var D = [2, 3, 4, 5, 8, 10], vals = [], guard = 0;
    while (vals.length < n && guard++ < 200) {
      var d = D[rnd(D.length)], z = 1 + rnd(d * 2 - 1), v = z / d;
      if (z % d === 0) continue;
      if (vals.some(function (x) { return Math.abs(x.v - v) < 0.04; })) continue;
      var kind = rnd(3), lab = kind === 0 && z % d ? z + '/' + d : kind === 1 && d !== 3 ? String(+v.toFixed(3)).replace('.', ',') : kind === 2 && d !== 3 && d !== 8 && v <= 2 ? Math.round(v * 100) + '%' : z + '/' + d;
      vals.push({ v: v, l: lab });
    }
    vals.sort(function (a, b) { return a.v - b.v; });
    return mkOrd(vals.map(function (x) { return x.l; }), 'Rendezd növekvő sorrendbe – a legkisebbtől!', vals.map(function (x) { return '≈ ' + String(+x.v.toFixed(3)).replace('.', ','); }));
  }
  function makeOrd() {
    var n = 3 + rnd(3), r = Math.random(), x = null; /* 3–5 elem */
    if (r < 0.5) x = ordTimeline(n);
    if (!x && r < 0.8) x = ordSet(n);
    if (!x) x = ordFrac(Math.min(n, 4));
    return x;
  }

  function mkPair(q, rows) { /* rows: [[bal, jobb], …] */
    var R = shuf(rows.map(function (r, i) { return i; }));
    return { y: 'pair', q: q, l: rows.map(function (r) { return r[0]; }), r: R.map(function (i) { return rows[i][1]; }), a: rows.map(function (r, i) { return R.indexOf(i); }) };
  }
  function capRows(mapId) {
    var M = S.mapGuess; if (!M || !S.terkepGeo) return [];
    var seen = {};
    return M.pool(mapId).filter(function (o) { if (!o.cap || o.tiny || seen[o.cap] || /koszov/i.test(o.n)) return false; /* vitatott státuszú terület nélkül */ seen[o.cap] = 1; return o.cap !== o.n; }).map(function (o) { return [o.n, o.cap]; });
  }
  function makePair() {
    var n = 3 + rnd(2), r = rnd(4), rows;
    if (r === 0) { rows = capRows('europa'); if (rows.length >= n) return mkPair('Párosítsd az országokat a fővárosukkal!', shuf(rows).slice(0, n)); }
    if (r === 1) { rows = capRows('magyarorszag'); if (rows.length >= n) return mkPair('Párosítsd a megyéket a megyeszékhelyükkel!', shuf(rows).slice(0, n)); }
    if (r === 2) return mkPair('Párosítsd a mértékegységet azzal a mennyiséggel, amelyet mér!', shuf(SI).slice(0, n));
    return mkPair('Párosítsd a kémiai elemeket a vegyjelükkel!', shuf(ELEM).slice(0, n));
  }

  /* cfg: { pool: [{q, g, t}] (a szoba bankkérdései), n, types: ['mc', …], mcq: function (it) → mc-kérdés, seconds } */
  function make(cfg) {
    var bank = shuf(cfg.pool || []), types = (cfg.types || ORDER).filter(function (t) { return TYPES[t]; });
    if (bank.length < 2) types = types.filter(function (t) { return t !== 'mc' && t !== 'tf'; });
    if (!S.mapGuess || !S.terkepGeo) types = types.filter(function (t) { return t !== 'map'; });
    if (!types.length) types = ['num', 'ord', 'pair'];
    var seq = [], n = Math.max(1, cfg.n | 0), best = null;
    for (var tr = 0; tr < 60; tr++) { /* véletlen keverés: mindegyik fajta legalább egyszer (ha a körszám engedi), és ne jöjjön kétszer egymás után ugyanaz */
      seq = [];
      while (seq.length < n) seq = seq.concat(shuf(types));
      seq = shuf(seq.slice(0, n));
      var rep = 0; for (var i = 1; i < n; i++) if (seq[i] === seq[i - 1]) rep++;
      if (!best || rep < best.rep) best = { seq: seq, rep: rep };
      if (!rep) break;
    }
    seq = best.seq;
    var maps = shuf((S.mapGuess && S.mapGuess.questions) || []), nums = shuf(NUM), bi = 0;
    var out = seq.map(function (t) {
      var x = null;
      if ((t === 'mc' || t === 'tf') && bi < bank.length) {
        var it = bank[bi++];
        if (t === 'mc') { x = cfg.mcq(it); x.y = 'mc'; }
        else {
          var q = it.q, truth = Math.random() < 0.5, wrong = q.options.map(function (o, k) { return k; }).filter(function (k) { return k !== q.answer; });
          var shown = truth ? q.answer : wrong[rnd(wrong.length)];
          x = { y: 'tf', q: q.q, st: String(q.options[shown]), o: ['Igaz', 'Hamis'], a: truth ? 0 : 1, real: String(q.options[q.answer]),
            x: String(q.explain || '').slice(0, 600), s: (it.g.icon ? it.g.icon + ' ' : '') + it.t.title };
        }
      } else if (t === 'map' && maps.length) {
        var m = maps.pop(), mp = S.mapGuess.maps[m.m] || {};
        x = { y: 'map', q: m.q, m: m.m, p: m.p, km: mp.maxKm || 1000, i: m.i, s: '🗺️ ' + (mp.t || 'Térkép') };
      } else if (t === 'num' && nums.length) {
        var u = nums.pop();
        x = { y: 'num', q: u.q, a: u.a, u: u.u || '', i: u.i || '', s: '🔢 Számtipp' };
        if (u.ev) { x.ev = 1; x.w = u.a >= 1700 ? 60 : 150; x.u = ''; }
      } else if (t === 'ord') { x = makeOrd(); if (x) x.s = '↕️ Sorba rendezés'; }
      else if (t === 'pair') { x = makePair(); x.s = '🔗 Párosítás'; }
      if (!x) { var u2 = nums.pop() || NUM[rnd(NUM.length)]; x = { y: 'num', q: u2.q, a: u2.a, u: u2.ev ? '' : (u2.u || ''), i: u2.i || '', s: '🔢 Számtipp' }; if (u2.ev) { x.ev = 1; x.w = u2.a >= 1700 ? 60 : 150; } }
      x.sec = secs(x, cfg.seconds);
      return x;
    });
    return out;
  }
  function secs(x, base) { var t = TYPES[x.y || 'mc'] || TYPES.mc; return Math.max(base || 20, t.min); }

  /* ---------------------------------------------------------------- kódolás (egész k) */
  function digits(arr) { return +('1' + arr.join('')); }
  function undigits(k, n) { var s = String(Math.round(Math.abs(+k))).slice(1), a = []; for (var i = 0; i < s.length; i++) a.push(+s.charAt(i)); return n != null && a.length !== n ? null : a; }
  function encode(x, sel) {
    var y = x.y || 'mc';
    if (y === 'map') { var la = Math.round((Math.max(-90, Math.min(90, sel[1])) + 90) * 100), lo = Math.round((((sel[0] + 180) % 360 + 360) % 360) * 100); return la * 36001 + lo; }
    if (y === 'num') return Math.max(-2e9, Math.min(2e9, Math.round(+sel)));
    if (y === 'ord' || y === 'pair') return digits(sel);
    return +sel;
  }
  function decode(x, k) {
    var y = x.y || 'mc'; k = +k;
    if (y === 'map') { var la = Math.floor(k / 36001), lo = k - la * 36001; return [lo / 100 - 180, la / 100 - 90]; }
    if (y === 'ord') return undigits(k, x.o.length);
    if (y === 'pair') return undigits(k, x.l.length);
    return k;
  }
  /* Egy beküldés értékelése: { c: 0–1 közelség, ok: „talált”, km / diff / pos } */
  function grade(x, k) {
    var y = x.y || 'mc', v = decode(x, k), i, n;
    if (y === 'map') {
      if (!v || !isFinite(v[0])) return { c: 0, ok: false, km: Infinity };
      var km = S.mapGuess ? S.mapGuess.distanceKm(v, x.p) : Infinity, sc = S.mapGuess ? S.mapGuess.score(km, x.km) : 0;
      return { c: sc / 1000, ok: sc >= 700, km: km, ll: v };
    }
    if (y === 'num') {
      var d = v - x.a, e = x.w ? Math.abs(d) / x.w : Math.abs(d) / Math.max(1, Math.abs(x.a)) / 0.5, c = Math.max(0, 1 - e);
      return { c: c, ok: c >= 0.7 || d === 0, diff: d, g: v };
    }
    if (y === 'ord') {
      if (!v) return { c: 0, ok: false, pos: 0 };
      n = v.length; var r = {}, good = 0, tot = 0, pos = 0;
      x.a.forEach(function (di, place) { r[di] = place; });
      if (v.some(function (di) { return r[di] == null; }) || v.filter(function (di, j) { return v.indexOf(di) === j; }).length !== n) return { c: 0, ok: false, pos: 0, seq: v };
      for (i = 0; i < n; i++) { if (r[v[i]] === i) pos++; for (var j = i + 1; j < n; j++) { tot++; if (r[v[i]] < r[v[j]]) good++; } }
      var cc = tot ? good / tot : 1;
      return { c: cc, ok: pos === n, pos: pos, seq: v };
    }
    if (y === 'pair') {
      if (!v) return { c: 0, ok: false, m: 0 };
      n = x.l.length; var m = 0; for (i = 0; i < n; i++) if (v[i] === x.a[i]) m++;
      return { c: m / n, ok: m === n, m: m, arr: v };
    }
    var ok = +k === x.a; return { c: ok ? 1 : 0, ok: ok };
  }

  S.duhongo = { TYPES: TYPES, ORDER: ORDER, NUM: NUM, ORD_SETS: ORD_SETS, ELEM: ELEM, SI: SI, make: make, grade: grade, encode: encode, decode: decode, secs: secs, fmtN: fmtN, yearTxt: yearTxt };
})();
