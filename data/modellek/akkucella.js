/* Modell: Lítiumion akkucella (tasakcella / pouch) – rétegenként, izometrikus nézetben. */
(function () {
  var I = STUDIE.draw.iso(300, 300, 1);
  var shade = STUDIE.draw.shade;
  var NS = ' pointer-events="none"';
  function B(x, y, z) { var p = I.pt(x, y, z); return [Math.round(p[0]), Math.round(p[1]) + 8]; }

  // Egy vékony „lap” a helper box()-ával, és egy kis fül (lug), ami kilóg a jobb első élen.
  function sheet(x, y, w, d, z, h, color, extra) { return I.box(x, y, z, w, d, h, color, extra); }
  function dots(x0, y0, w, d, z, step, fill, r) {
    var s = '';
    for (var x = x0 + step / 2; x < x0 + w; x += step) for (var y = y0 + step / 2; y < y0 + d; y += step) {
      var p = I.pt(x + ((y * 7) % 5) - 2, y + ((x * 3) % 5) - 2, z);
      s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + fill + '"' + NS + '/>';
    }
    return s;
  }
  function text(p, str, cls, anchor, dy) {
    return '<text class="' + cls + '" x="' + p[0].toFixed(1) + '" y="' + (p[1] + (dy || 0)).toFixed(1) + '" text-anchor="' + (anchor || 'middle') + '">' + str + '</text>';
  }

  // Tasak alsó fele: mélyhúzott „tálca” peremmel
  var bottom = sheet(-122, -82, 244, 164, 0, 12, '#aeb7c4') +
    I.face(-112, -72, 12.05, 224, 144, '#7f8999', ' stroke="rgba(0,0,0,.3)" stroke-width="0.8"') +
    I.face(-122, -82, 12.1, 244, 10, 'rgba(255,255,255,.25)', ' stroke="none"');

  // Alumíniumfólia (+ áramgyűjtő) a fülcsonkkal
  var al = sheet(-104, -66, 208, 132, 3, 1.5, '#d7dce4') + sheet(104, -50, 16, 26, 3, 1.5, '#d7dce4');

  // Katód: fekete-szürke NMC bevonat, apró szemcsékkel
  var cathode = sheet(-100, -62, 200, 124, 4.5, 3, '#4f5d7e') + dots(-100, -62, 200, 124, 7.6, 14, '#8a98bd', 1.6);

  // Elektrolit: átlátszó kék „folyadék” lítiumionokkal
  var elec = I.face(-100, -62, 8, 200, 124, 'rgba(64,166,226,.38)', ' stroke="#3d9ad6" stroke-width="1" stroke-dasharray="5 3"');
  [[60, 48], [85, 18], [22, 54], [-28, 56], [90, -22], [48, 12], [-62, 48], [-88, 34], [5, 30], [-40, 20]].forEach(function (c) {
    var p = I.pt(c[0], c[1], 8);
    elec += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5.5" fill="#f2c14e" stroke="#b07f10" stroke-width="1"/>' +
      '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 3).toFixed(1) + '" text-anchor="middle" font-size="8" font-weight="700" font-family="sans-serif" fill="#5a3d00">+</text>';
  });

  // Szeparátor: fehér, likacsos műanyag fólia
  var sep = sheet(-106, -68, 212, 136, 9, 1, '#e6e9ee') + dots(-106, -68, 212, 136, 10.05, 12, 'rgba(120,130,150,.45)', 1);

  // Anód: grafit bevonat
  var anode = sheet(-102, -64, 204, 128, 10, 3, '#6a6f78');
  for (var gx = -96; gx < 100; gx += 16) anode += I.poly([I.pt(gx, -64, 13.05), I.pt(gx + 8, -64, 13.05), I.pt(gx + 8, 64, 13.05), I.pt(gx, 64, 13.05)], 'rgba(255,255,255,.08)', NS + ' stroke="none"');

  // Rézfólia (− áramgyűjtő) a fülcsonkkal
  var cu = sheet(-104, -66, 208, 132, 13, 1.5, '#c97a45') + sheet(104, 24, 16, 26, 13, 1.5, '#c97a45');

  // Pólusfülek: + alumínium, − nikkelezett réz, rajtuk a tömítő műanyag csík
  var tabs = sheet(112, -50, 58, 26, 8, 2, '#cfd5de') + I.box(118, -53, 7.5, 9, 32, 3.5, '#e8c35a') +
    sheet(112, 24, 58, 26, 8, 2, '#b9bec6') + I.box(118, 21, 7.5, 9, 32, 3.5, '#e8c35a');
  tabs += text(I.pt(176, -37, 10), '+', 'lbl" style="font-size:20px', 'start', 7) + text(I.pt(176, 37, 10), '−', 'lbl" style="font-size:20px', 'start', 7);

  // Tasak felső fele: átlátszónak rajzolva, hogy lásd, mi van alatta
  var lid = I.box(-122, -82, 15, 244, 164, 3, 'rgba(190,200,214,.42)', ' stroke="#8d99ab" stroke-width="1.2" stroke-linejoin="round"') +
    I.face(-112, -72, 18.05, 224, 144, 'rgba(255,255,255,.18)', ' stroke="#8d99ab" stroke-width="0.8" stroke-dasharray="4 3"');
  var lp = I.pt(-20, 0, 18);
  lid += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="13" font-family="sans-serif" font-weight="700" fill="#6b7686" transform="rotate(0)">Li-ion 3,7 V</text>';

  STUDIE.addModel({
    id: 'akkucella',
    title: 'Lítiumion akkucella',
    icon: '🔋',
    color: '#3d9ad6',
    category: 'Energia',
    keywords: 'akkumulátor akku cella lítium Li-ion ion tasakcella pouch 21700 18650 hengeres anód katód grafit NMC LFP elektrolit szeparátor töltés kisütés elektromos autó',
    summary: 'Egy villanyautó akkujában több ezer ilyen cella van: vékony rétegek, köztük vándorló lítiumionokkal.',
    scale: 'tasakcella kb. 10 × 30 cm, 1 cm vastag; egy réteg vékonyabb egy hajszálnál',
    viewBox: '0 -70 640 600',
    intro: 'Az akkucella kémiai energiát tárol, és elektromos áramként adja vissza. Belül egyszerű a felépítése: két elektróda (**anód** és **katód**), köztük egy szigetelő **szeparátor**, és minden át van itatva **elektrolittal**.\n\n**Töltéskor** a töltő „áttolja” a lítiumionokat a katódból a grafit anódba. **Használat (kisütés) közben** az ionok maguktól visszavándorolnak a katódba, az elektronok pedig közben a külső áramkörön keresztül mennek át: ez az áram hajtja a motort vagy a telefonodat.\n\nA rajzon egyetlen rétegsort látsz. Egy valódi cellában ez a „szendvics” több tucatszor ismétlődik egymás fölött.',
    parts: [
      {
        id: 'lid', z: 8, name: 'Tasak (felső fólia)', svg: lid, explode: [110, -235], badge: B(-70, -50, 18),
        en: 'pouch foil (aluminium laminate), top',
        uni: 'A tasakfólia fő feladata a **nedvességzárás**: a bejutó víz a vezetősóval reagál (`LiPF₆ + H₂O → LiF + POF₃ + 2 HF`), a keletkező HF pedig megtámadja a katódot és az SEI-réteget. A kb. 40 µm-es alumíniumréteg gyakorlatilag nulla vízgőzáteresztést ad, ezért a gyenge pont a **hegesztett perem**, ahol a polipropilén rétegen át oldalról diffundálhat be nedvesség. Öregedés vagy túltöltés során az elektrolit bomlásából gázok (CO₂, CO, szénhidrogének) keletkeznek: a tasakcella ettől **felfúvódik**, ami a hengeres cellák merev házánál nem látható, ott a nyomás nő.',
        what: 'A cella „csomagolása”. Légmentesen zár, hogy se nedvesség ne jusson be, se elektrolit ki. A tasakcella onnan kapta a nevét, hogy a rétegeket egy hajlékony tasakba hegesztik.',
        madeOf: 'Többrétegű **laminált fólia**: kívül nejlon (mechanikai védelem), középen vékony **alumínium** réteg (ez a vízzáró gát), belül polipropilén, ami hőre olvad, így össze lehet hegeszteni.',
        how: 'A fóliát tekercsből vágják, az alsó felébe szerszámmal mélyedést húznak, belerakják a rétegköteget, majd három oldalon hővel összehegesztik. Az elektrolit betöltése után vákuumban zárják le a negyedik oldalt is.',
        fact: 'A hengeres celláknak (pl. 18650, 21700) acél házuk van, a tetejükön **biztonsági szeleppel**: ha túlhevül a cella, és nő benne a nyomás, a szelep kinyit, és megszakítja az áramot. A tasakcellánál ezt a modul és a BMS védelme pótolja.'
      },
      {
        id: 'cu', z: 6, name: 'Rézfólia (− áramgyűjtő)', svg: cu, explode: [88, -180], badge: B(-80, 66, 14),
        en: 'copper current collector (negative)',
        uni: 'Az anód potenciálja működés közben kb. 0,05–0,25 V a Li/Li⁺ referenciához képest. Ilyen alacsony potenciálon az alumínium kb. 0,3 V alatt **LiAl ötvözetet** képezne, a réz viszont nem ötvöződik a lítiummal, ezért réz az anódoldali áramgyűjtő. Fordított irányban a réz a veszélyes: **mélykisütéskor** az anód potenciálja megemelkedhet, és kb. 3,3 V fölött a réz oxidálódva oldatba megy, majd töltéskor fémréz dendritekként válik ki, ami belső zárlatot okozhat. A réz fajlagos ellenállása 1,68·10⁻⁸ Ω·m, sűrűsége 8,96 g/cm³: a fólia vékonyítása (6 µm alá) közvetlenül növeli a cella fajlagos energiáját.',
        terms: ['kemia-bsc/elektrodpotencial'],
        what: 'Erre a nagyon vékony fémfóliára viszik fel az anód grafitját. Ez gyűjti össze az elektronokat, és vezeti el őket a negatív pólusig.',
        madeOf: 'Tiszta **réz**, mindössze kb. 6–10 mikrométer vastag (egy hajszál kb. 70 µm).',
        how: 'Elektrolitikus úton gyártják: egy forgó hengerre rezet választanak le oldatból, majd lehúzzák róla a vékony fóliát, és tekercsre csévélik.',
        fact: 'Az anódhoz rezet használnak, mert az alumínium az anód alacsony feszültségén ötvözetet képezne a lítiummal, és tönkremenne.'
      },
      {
        id: 'anode', terms: ['e-mobilitas/cellakemia'], z: 5, name: 'Anód (grafit)', svg: anode, explode: [66, -128], badge: B(-50, 64, 13),
        en: 'graphite anode (negative electrode)',
        uni: 'A grafit a lítiumot a grafénrétegek közé **interkalálja**, a végállapot `LiC₆`, ami **372 mAh/g** elméleti fajlagos kapacitásnak felel meg. Az interkaláció lépcsőzetesen (stage-ek szerint) megy végbe, a rétegtávolság kb. 10%-kal nő. Az első töltéskor az elektrolit az anódfelületen redukálódik, és kialakul a **SEI-réteg** (solid electrolyte interphase: LiF, Li₂CO₃, szerves lítiumsók). Ez ionvezető, de elektronszigetelő, így megállítja a további bomlást; kialakulása azonban az aktív lítium 5–10%-át elfogyasztja. Mivel az anód potenciálja közel van a fémlítiuméhoz, hidegben vagy nagy C-rátájú töltésnél a felületen **fémlítium válhat ki** (lithium plating), ami kapacitásvesztést és dendritképződést okoz. A szilícium (Li₁₅Si₄ esetén kb. 3600 mAh/g) sokkal többet tárol, de térfogata kb. 300%-kal nő, ezért csak néhány százalékban keverik a grafithoz.',
        what: 'A negatív elektróda. **Töltéskor** ide vándorolnak be a lítiumionok, és a grafit rétegei közé „bújnak” be, mint könyvek közé tett lapok. Minél több ion fér el itt, annál több energiát tud tárolni a cella.',
        madeOf: '**Grafit** (természetes vagy mesterséges szén) por, kevés kötőanyaggal és vezetőképes korommal. Újabb cellákban egy kis **szilícium** is van benne, mert az még több lítiumot tud befogadni.',
        how: 'A grafitport vízzel és kötőanyaggal sűrű pasztává keverik, vékony rétegben a rézfóliára kenik (mindkét oldalára), kiszárítják, majd hengerek között tömörre préselik (kalanderezés).'
      },
      {
        id: 'sep', z: 4, name: 'Szeparátor', svg: sep, explode: [44, -82], badge: B(-20, 68, 10),
        en: 'separator (microporous polyolefin membrane)',
        uni: 'A szeparátor jellemzően 40% körüli **porozitású** (ε), pórusmérete 0,03–0,1 µm. Ionvezetése a csavarulatosság (τ) miatt kisebb, mint a szabad elektrolité; ezt a **MacMullin-szám** fejezi ki: `N_M = σ_0/σ_eff = τ²/ε`, tipikusan 5–15. A háromrétegű PP/PE/PP szeparátorban a polietilén kb. 130–135 °C-on megolvad és lezárja a pórusokat (**shutdown**), a magasabb olvadáspontú (kb. 165 °C) polipropilén pedig még megtartja a mechanikai épséget. Az Al₂O₃ vagy böhmit kerámiabevonat csökkenti a hőzsugorodást, és javítja a nedvesíthetőséget.',
        what: 'Vékony szigetelő hártya az anód és a katód között. Az ionokat átengedi, az elektronokat nem. Ha a két elektróda összeérne, rövidzár lenne, és a cella felforrósodhatna.',
        madeOf: 'Mikroszkopikus **lyukacsos műanyag fólia** (polietilén vagy polipropilén), gyakran vékony kerámia bevonattal, ami hőállóbbá teszi.',
        how: 'Megolvasztott műanyagból fóliát húznak, majd nyújtással vagy oldószerrel milliónyi apró pórust alakítanak ki benne. Kb. 10–25 µm vastag.',
        fact: 'Sok szeparátor „biztosítékként” is működik: ha kb. 130 °C fölé melegszik, a pórusai összezáródnak, és leáll az ionok áramlása.'
      },
      {
        id: 'elec', terms: ['e-mobilitas/belso-ellenallas', 'e-mobilitas/c-rata'], z: 3, name: 'Elektrolit', svg: elec, explode: [22, -40], badge: B(10, 62, 8),
        en: 'liquid electrolyte (LiPF₆ in organic carbonates)',
        uni: 'A tipikus elektrolit 1 mol/dm³ LiPF₆ etilén-karbonát (EC) és lineáris karbonátok (DMC, EMC) keverékében; vezetőképessége szobahőmérsékleten kb. 10 mS/cm, a Li⁺ **átviteli száma** csak kb. 0,3–0,4. **Elektrokémiai stabilitási ablaka** nem fedi le a cella teljes tartományát: kb. 0,8 V alatt (Li/Li⁺-hoz képest) redukálódik, ebből épül az SEI, kb. 4,5 V felett oxidálódik. Az elektrolit és a pórusos elektródák ionvezetése adja a **belső ellenállás** jelentős részét; a kapocsfeszültség `U = U_OCV − I·R_i`, a hőtermelés `P = I²·R_i`. Hidegben a viszkozitás nő és a vezetés romlik, ezért kisebb a megengedett C-ráta.',
        what: 'Az a folyadék, amelyben a lítiumionok úsznak az elektródák között. Valójában mindent átitat: a pórusokat, a szeparátort és az elektródák belsejét is. Itt külön rétegként rajzoltuk, hogy látszódjon.',
        madeOf: 'Szerves oldószerek keveréke (pl. etilén-karbonát, dimetil-karbonát), benne oldott **lítiumsó** (LiPF₆). Ez gyúlékony, ezért fontos, hogy a cella ne sérüljön meg.',
        how: 'Vegyi üzemben keverik, nagyon száraz környezetben, mert a víz tönkretenné. A cellába vákuumban töltik be, hogy minden pórusba beszivárogjon.',
        fact: 'A kutatók **szilárdtest-akkumulátorokon** dolgoznak, amelyekben a folyadék helyett szilárd elektrolit van. Ez biztonságosabb lehet, és több energiát tárolhat.'
      },
      {
        id: 'cathode', terms: ['e-mobilitas/cellakemia', 'e-mobilitas/hofutas'], z: 2, name: 'Katód (NMC vagy LFP)', svg: cathode, explode: [0, 2], badge: B(40, 62, 7), link: 'atom',
        en: 'cathode (positive electrode): layered NMC or olivine LFP',
        uni: 'Az **NMC** (`LiNi_xMn_yCo_zO₂`) rétegszerkezetű oxid: átlagos potenciálja kb. 3,7 V (Li/Li⁺-hoz képest), gyakorlati kapacitása 160–200+ mAh/g, a nikkeltartalommal nő. Erősen delitiált állapotban a rács **oxigént szabadíthat fel**, ami a gyúlékony elektrolittal együtt **hőfutáshoz** vezethet. Az **LFP** (`LiFePO₄`) olivinszerkezetű, potenciálja egy lapos platón kb. 3,4 V, elméleti kapacitása 170 mAh/g. Az erős P–O kovalens kötés miatt nem ad le oxigént, ezért termikusan sokkal stabilabb. A lapos plató hátránya, hogy a nyugalmi feszültségből (OCV) nehéz pontosan becsülni a töltöttséget. Az elektród potenciálját a **Nernst-egyenlet** és az interkalációs fokkal változó Gibbs-energia határozza meg.',
        what: 'A pozitív elektróda: ez határozza meg leginkább a cella feszültségét és kapacitását. Kisütött állapotban itt vannak a lítiumatomok. **Használat közben** a lítiumionok ide térnek vissza az anódból, az elektronok pedig a külső áramkörön (a motoron) keresztül érkeznek meg.',
        madeOf: 'Lítium-fémoxid por, kötőanyaggal és korommal:\n\n- **NMC**: lítium-nikkel-mangán-kobalt-oxid, sok energia kis tömegben (nagy hatótávú autók)\n- **LFP**: lítium-vas-foszfát, olcsóbb, tartósabb és biztonságosabb, de nehezebb\n\nEzek a fémek bányákból érkeznek, ezért fontos az akkuk **újrahasznosítása**.',
        how: 'A fémsókból kicsapással és több száz fokos hevítéssel apró kristályos szemcséket gyártanak. Ezt pasztává keverik, az alufólia mindkét oldalára kenik, szárítják és préselik, akárcsak az anódot.'
      },
      {
        id: 'al', z: 1, name: 'Alumíniumfólia (+ áramgyűjtő)', svg: al, explode: [-22, 48], badge: B(70, 66, 4),
        en: 'aluminium current collector (positive)',
        uni: 'A katódoldalon a potenciál 3–4,3 V (Li/Li⁺-hoz képest), itt a réz oxidálódna, az alumíniumot viszont egy vékony **passzív réteg** védi: a natív Al₂O₃-ot a LiPF₆-ból származó fluorid **AlF₃-dá** alakítja, ami nem oldódik. Ezért korrodálja az alumíniumot néhány más vezetősó (pl. a LiTFSI) nagy potenciálon: azok nem képeznek ilyen fluoridos réteget. Érdekesség, hogy a **lítium-titanát (LTO) anódú** cellákban, ahol az anód kb. 1,55 V-on dolgozik, mindkét oldalon alumínium áramgyűjtő használható. Az alumínium fajlagos ellenállása 2,65·10⁻⁸ Ω·m, sűrűsége csak 2,70 g/cm³.',
        terms: ['kemia-bsc/elektrodpotencial'],
        what: 'A katód hordozója és áramgyűjtője. Ezen keresztül jut el az áram a pozitív pólusig.',
        madeOf: '**Alumínium** fólia, kb. 10–15 µm vastag. A katód magas feszültségén az alumínium nem korrodálódik, és könnyű.',
        how: 'Alumínium tömbökből sok lépésben, egyre vékonyabbra hengerlik, akárcsak a konyhai alufóliát, csak sokkal tisztább anyagból és pontosabb vastagságra.'
      },
      {
        id: 'tabs', z: 7, name: 'Pólusfülek (+ és −)', svg: tabs, explode: [95, 60], badge: B(160, 37, 8),
        en: 'cell tabs (terminals) with sealant film',
        uni: 'A fóliacsonkokat **ultrahangos hegesztéssel** (20–40 kHz-es rezgés, nyomás alatt) kötik a fülhöz: ez szilárdfázisú kötés, az anyag nem olvad meg, így nem keletkeznek rideg Al–Cu intermetallikus fázisok. A fülek és a hegesztési varratok ellenállása tized mΩ nagyságrendű, de nagy C-rátánál a `P = I²·R` hő itt koncentrálódik, ezért a fülek környéke a cella egyik legmelegebb pontja (a **fülhűtés** ezt használja ki). Nagy felületű celláknál a fülek elhelyezése befolyásolja az **áramsűrűség-eloszlást**: a fülhöz közeli részek jobban terhelődnek, ami helyi töltöttség- és hőmérséklet-különbségekhez vezet.',
        what: 'A cella két kivezetése. A **pozitív** fül az alufóliákhoz, a **negatív** a rézfóliákhoz csatlakozik. Ezeket hegesztik össze a szomszédos cellák füleivel a modulban.',
        madeOf: 'Pozitív: **alumínium**. Negatív: **nikkelezett réz** vagy nikkel. A sárga csík műanyag tömítés, ezen keresztül hegesztik bele a fület a tasak szélébe.',
        how: 'A sok fólia kilógó csonkját egy kötegbe fogják, és **ultrahangos hegesztéssel** a fülhöz hegesztik: a rezgés hőt termel, és összeolvasztja a fémeket.'
      },
      {
        id: 'bottom', z: 0, name: 'Tasak (alsó, mélyhúzott rész)', svg: bottom, explode: [-44, 108], badge: B(-118, 60, 12),
        en: 'pouch foil (deep-drawn tray)',
        uni: 'A **mélyhúzás** határát az alumíniumréteg alakíthatósága szabja meg: a sarkokban a fólia elvékonyodik, és ha az Al réteg megreped, a tasak elveszíti zárását; ezért lágyított (O-állapotú) alumíniumötvözetet használnak, és a húzásmélység jellemzően néhány mm-től kb. 10 mm-ig terjed. A tasakcella csomagolási hatásfoka nagy (kevés holt tömeg), de nincs merev háza, ezért a modulban **külső összeszorításra** van szüksége: ez biztosítja a rétegek közti egyenletes kontaktust, és ellensúlyozza az elektródák töltéskori térfogatváltozását (a grafit kb. 10%-kal tágul).',
        what: 'A tasak alsó fele, amelybe mélyedést húztak. Ebbe kerül a rétegköteg. A széle (perem) körben össze van hegesztve a felső fóliával.',
        madeOf: 'Ugyanaz a nejlon–alumínium–polipropilén laminált fólia, mint a felső rész.',
        how: 'Hideg mélyhúzással formázzák: egy bélyeg belenyomja a fóliát egy szerszámüregbe, de úgy, hogy az alumíniumréteg ne repedjen meg.'
      }
    ],
    uni: {
      text: 'Egyetemi szinten a lítiumion-cella **interkalációs galvánelem**: mindkét elektróda rétegrácsos vagy csatornás gazdaszerkezet, amelybe a Li⁺ ionok be- és kiépülnek, miközben a rács lényegében változatlan marad. Kisütéskor az anódon `LiC₆ → C₆ + Li⁺ + e⁻`, a katódon (NMC-re) `Li₁₋ₓMO₂ + x·Li⁺ + x·e⁻ → LiMO₂` játszódik le. A cellafeszültség a két elektród **elektródpotenciáljának** különbsége, termodinamikailag `U = −ΔG/(n·F)`: NMC/grafit cellánál kb. 3,6–3,7 V, LFP/grafitnál kb. 3,2–3,3 V névleges érték. Terhelés alatt a kapocsfeszültség `U = U_OCV − I·R_i`, ahol R_i a **belső ellenállás** (ohmos, töltésátlépési és diffúziós tagok). Az áramot a **C-rátával** adják meg (`I = C · Q_n`: 1C egy óra alatt sütné ki a cellát). Cellaszinten a fajlagos energia NMC-nél kb. 250–300 Wh/kg, LFP-nél kb. 160–200 Wh/kg.',
      terms: ['kemia-bsc/galvanelem', 'kemia-bsc/elektrodpotencial', 'kemia-bsc/redoxi', 'kemia-bsc/gibbs', 'e-mobilitas/cellakemia', 'e-mobilitas/c-rata', 'e-mobilitas/belso-ellenallas', 'e-mobilitas/soh']
    },
    steps: [
      { icon: '⛏️', title: 'Nyersanyagok', text: 'A lítiumot sós tavak vizéből (Dél-Amerika) vagy kőzetből (Ausztrália) nyerik, a nikkel, kobalt, mangán és grafit is bányákból érkezik. Vegyi üzemekben tisztítják őket **akkuminőségűre**, ami nagyon tiszta anyagot jelent.' },
      { icon: '🥣', title: 'Keverés és bevonás', text: 'Az elektróda-porokat kötőanyaggal és oldószerrel sűrű, festékszerű **pasztává** keverik. Hosszú, gyorsan futó fóliákra kenik: a grafitot a **rézfóliára**, a katódanyagot az **alufóliára**, mindkét oldalukra. Egy hosszú kemencében szárítják.', parts: ['anode', 'cu', 'cathode', 'al'] },
      { icon: '🗜️', title: 'Préselés és vágás', text: 'A bevont fóliákat acélhengerek között egyenletes vastagságúra préselik (**kalanderezés**), majd lapokra vágják, a kilógó fülcsonkokkal együtt.', parts: ['anode', 'cathode'] },
      { icon: '🥪', title: 'Rétegezés', text: 'Robotok rakják egymásra: katód, **szeparátor**, anód, szeparátor, katód… akár 30–60 rétegpárt. A rétegek közé soha nem kerülhet por vagy fémszilánk, mert az átszúrhatja a szeparátort. Ezért **száraz, tiszta teremben** dolgoznak.', parts: ['sep', 'anode', 'cathode'] },
      { icon: '🔩', title: 'Fülek hegesztése és tasakolás', text: 'A fóliacsonkokat ultrahanggal a **pólusfülekhez** hegesztik. A köteget a mélyhúzott **tasakba** teszik, és három oldalát lehegesztik.', parts: ['tabs', 'bottom', 'lid'] },
      { icon: '💧', title: 'Elektrolit betöltése', text: 'Vákuumban betöltik az **elektrolitot**, hagyják beszívódni, majd lezárják az utolsó oldalt is.', parts: ['elec'] },
      { icon: '⚡', title: 'Formázás (első töltés)', text: 'Az első, lassú töltéskor az anód felületén vékony védőréteg (**SEI**) alakul ki. Ez nélkülözhetetlen a hosszú élettartamhoz. A formázás és pihentetés **napokig** is tarthat, és közben gáz keletkezik, amit kiszívnak, mielőtt végleg lezárják a tasakot.' },
      { icon: '🏷️', title: 'Mérés és válogatás', text: 'Minden cellát megmérnek (kapacitás, belső ellenállás, önkisülés), és a nagyon hasonlóakat csoportosítják. Egy akkupakkba csak egymáshoz illő cellák kerülhetnek, különben a leggyengébb cella határozná meg az egészet.' }
    ],
    history: [
      { year: '1800', text: 'Alessandro Volta megépíti az első **elemet** (Volta-oszlop) cink- és rézlemezekből.' },
      { year: '1859', text: 'Gaston Planté feltalálja az **ólomakkumulátort**: ez az első újratölthető akku, ma is ott van a legtöbb autóban.' },
      { year: '1976', text: 'Stanley Whittingham bemutatja az első lítiumos akkut, amelyben az ionok rétegek közé „bújnak”.' },
      { year: '1980', text: 'John Goodenough rájön, hogy a **lítium-kobalt-oxid** katód sokkal nagyobb feszültséget ad.' },
      { year: '1985', text: 'Josino Akira (Akira Yoshino) a lítiumfém helyett **szén anódot** használ: ettől lesz biztonságos az akku.' },
      { year: '1991', text: 'A Sony piacra dobja az első **lítiumion-akkut** egy videokamerában.' },
      { year: '2019', text: 'Goodenough, Whittingham és Yoshino **kémiai Nobel-díjat** kap a lítiumion-akkumulátorért.' },
      { year: 'ma', text: 'A cellák ára 1991 óta több mint **97%-kal** csökkent. Terjednek az olcsóbb **LFP** cellák, és fejlesztik a nátriumion- és a szilárdtest-akkukat.' }
    ],
    quiz: [
      { q: 'Merre mozognak a lítiumionok töltés közben?', options: ['A katódból az anódba', 'Az anódból a katódba', 'A pólusfülekből a tasakba', 'Sehova, csak az elektronok mozognak'], answer: 0, explain: 'Töltéskor a töltő az ionokat a grafit anódba „tolja”, kisütéskor maguktól visszavándorolnak a katódba.' },
      { q: 'Mi a szeparátor feladata?', options: ['Átengedi az ionokat, de elválasztja az elektródákat', 'Elektromos áramot termel a két elektróda között, kémiai reakcióval', 'Hűti a cellát, és elvezeti a hőt a házhoz', 'Tárolja a lítiumot töltés közben'], answer: 0, explain: 'Ha az anód és a katód összeérne, rövidzár lenne. A szeparátor likacsos, így az ionok átjutnak rajta.' },
      { q: 'Melyik fémfóliára kerül az anód grafitja?', options: ['Rézfóliára', 'Alumíniumfóliára', 'Aranyfóliára', 'Acéllemezre'], answer: 0, explain: 'Az anód a rézfólián, a katód az alufólián van.' },
      { q: 'Miben különbözik az LFP katód az NMC-től?', options: ['Olcsóbb és tartósabb, de kevesebb energiát tárol egy kilogrammban', 'Drágább és rövidebb életű, de kilogrammonként több energiát tárol', 'Nincs benne lítium, ezért nem gyúlékony', 'Sokkal gyorsabban lemerül, és kevesebbszer tölthető'], answer: 0, explain: 'Az LFP-ben vas és foszfát van, nincs benne drága kobalt és nikkel.' }
    ]
  });
})();
