/* Tantárgy: Kritikus gondolkodás – forráskritika, tényellenőrzés, érvelési hibák, statisztikai csapdák,
 * reklámtrükkök, tudományos módszer, összeesküvés-elméletek, saját torzításaink, jó kérdések, vitakultúra.
 * Nem duplikál: a dezinformáció fajtáit az Állampolgári ismeretek „Médiatudatosság” leckéje, a hangulatrontó
 * gondolati csapdákat és a manipulációt a Pszichológia „Gondolkodási csapdák” leckéje, a deepfake-et az MI tantárgy
 * „Képek” és „Felelős használat” leckéje tárgyalja – ezekre linkelünk.
 * Interaktív elemek: js/kritikus-widgets.js (kg-alhir, kg-erveles, kg-grafikon, kg-reklam); saját oldal: #/kritikus.
 * Ellenőrzött tények (2026. november): az akciós árak „30 napos szabálya” 2022. május 28. óta él (4/2009. NGM–SZMM
 * együttes rendelet módosítása); a GVH gyakorlata szerint a fizetett influenszertartalmat magyarul, a bejegyzés
 * elején kell jelölni (#reklám, #hirdetés vagy a platform „fizetett partnerség” címkéje). */
STUDIE.addSubject({
  id: 'kritikus',
  stage: 'elet',
  title: 'Kritikus gondolkodás',
  icon: '🔍',
  color: '#0e7c86',
  description: 'Forráskritika, álhírek és tényellenőrzés, érvelési hibák, statisztikai csapdák, reklámtrükkök, tudományos módszer, összeesküvés-elméletek, saját torzításaink, jó kérdések és vitakultúra.',
  intro: 'Naponta több száz állítás jut el hozzád: hírek, posztok, reklámok, videók, egy osztálytárs „biztos információja”. Ez a tantárgy nem azt mondja meg, **mit gondolj**, hanem azt, **hogyan** gondolkodj el egy állításon, mielőtt elhiszed vagy továbbküldöd.\n\nA kritikus gondolkodás nem azt jelenti, hogy mindent tagadunk vagy mindenkiben hazugot látunk. Azt jelenti, hogy **jó kérdéseket** teszünk fel: Ki mondja? Honnan tudja? Mi a bizonyíték? Mi más magyarázhatja? – és hogy ugyanezt **saját magunkkal** is megtesszük.\n\nGyakorolj a **🔎 Álhír-felismerővel**, az **🧩 Érvelésihiba-kvízzel**, a **📊 Grafikonjavítóval** és a **🏷️ Reklámtrükk-vadásszal** – mind egy helyen: [[#/kritikus|Kritikus gondolkodás műhely]].\n\nKapcsolódó leckék: [[#/lecke/allampolgari/mediatudatossag|Médiatudatosság]] (az álhírek fajtái, algoritmusok, buborék), [[#/lecke/pszichologia/gondolkodasi-csapdak|Gondolkodási csapdák és manipuláció]], [[#/lecke/mi/felelos-hasznalat|Az MI felelős használata]] (deepfake).',
  lessons: [
    /* ------------------------------------------------------------------ 1 */
    {
      id: 'forraskritika',
      title: 'Forráskritika: ki, mikor, miért, honnan tudja?',
      level: 1, minutes: 13,
      summary: 'Négy kérdés, amellyel bármilyen információt gyorsan felmérhetsz – és a források megbízhatósági „létrája” a pletykától a tudományos áttekintésig.',
      tags: ['forráskritika', 'forrás', 'szerző', 'impresszum', 'dátum', 'cél', 'érdek', 'elsődleges forrás', 'másodlagos forrás', 'hírügynökség', 'Wikipédia', 'MI-csevegő', 'megbízhatóság'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Minden információ **valahonnan jön**: valaki leírta, lefotózta, kiszámolta vagy kitalálta. A forráskritika azt jelenti, hogy mielőtt elfogadod az állítást, megnézed a **forrását** is.\n\nNégy egyszerű kérdés:\n\n1. **Ki** mondja?\n2. **Mikor** mondta?\n3. **Miért** mondja?\n4. **Honnan tudja?**\n\nA hamis tartalmak fajtáiról (dezinformáció, félretájékoztatás, szatíra, kattintásvadász cím) az [[#/lecke/allampolgari/mediatudatossag|Állampolgári ismeretek – Médiatudatosság]] leckében olvashatsz; itt a **módszerre** koncentrálunk.'
        },
        {
          title: '1. Ki mondja?',
          text: '- Van-e **név** a szöveg alatt? Létező ember vagy szervezet?\n- **Ért-e hozzá?** Egy híres színész nem orvos, egy Nobel-díjas fizikus sem táplálkozási szakértő. A szakértelem **témához kötött**.\n- Van-e az oldalon **impresszum** (ki a kiadó, hol érhető el), „Rólunk” oldal, elérhetőség?\n- Mit írnak **mások** erről a forrásról? (Erről szól a laterális olvasás a következő leckében.)\n\nA névtelenség önmagában nem bizonyítja, hogy valami hamis – de **kevesebb okunk van megbízni** benne, mert senki nem vállal érte felelősséget.'
        },
        {
          title: '2. Mikor mondta?',
          text: 'Sok félrevezető tartalom **régi, de igaz** hír, amelyet újra megosztanak, mintha ma történt volna. Egy 2015-ös árvízfotó egy mai vihar idején egészen mást sugall.\n\n- Nézd meg a **dátumot** – a cikk elején vagy végén, a kép leírásában.\n- Ha nincs dátum, az **gyanús jel**.\n- Gondold végig: **változott-e azóta** a helyzet? Egy 10 évvel ezelőtti árlista vagy szabály ma már nem biztos, hogy érvényes.'
        },
        {
          title: '3. Miért mondja?',
          text: 'Minden szövegnek van **célja**: tájékoztat, szórakoztat, meggyőz, elad valamit, vagy egyszerűen **kattintást** akar (mert a kattintás reklámbevételt hoz).\n\n- Ki **jár jól**, ha elhiszed?\n- Van-e a szöveg végén **„vásárold meg”** gomb, adománygyűjtés, kuponkód?\n- **Érzelmeket** akar kelteni (félelmet, haragot), vagy inkább információt ad?\n\nFontos: az, hogy valakinek **érdeke** fűződik valamihez, még **nem jelenti**, hogy hazudik. Egy cég is mondhat igazat a termékéről. Az érdek csak azt jelzi, hogy **érdemes jobban ellenőrizni**.',
          tip: 'Ha csak 30 másodperced van: nézd meg, **ki** mondja, és **honnan tudja**. Ez a két kérdés kiszűri a hamis tartalmak nagy részét.'
        },
        {
          title: '4. Honnan tudja?',
          text: '- **Elsődleges forrás:** aki a saját szemével látta, maga mérte, maga végezte a kutatást (pl. egy tanulmány, egy hivatalos statisztika, egy szemtanú).\n- **Másodlagos forrás:** aki az elsődlegesről beszámol (pl. egy újságcikk egy kutatásról).\n- **Harmadlagos:** összefoglalók, lexikonok, tankönyvek.\n\nMinél **hosszabb a lánc** („egy ismerősöm ismerőse mondta, hogy olvasta…”), annál több helyen torzulhat az információ – mint a „süketteléfon” játékban.\n\nGyanús, ha az állítás csak ennyi: **„kutatók szerint”**, **„tudósok bebizonyították”** – de nem derül ki, **kik**, **mikor**, **hol** közölték.'
        },
        {
          title: 'A források „létrája”',
          text: 'Nagyjából így nő a megbízhatóság (de minden fokon van jobb és rosszabb):\n\n1. **Pletyka, névtelen poszt, továbbküldött üzenet** – senki nem vállal felelősséget.\n2. **Blog, vélemény, influenszer** – lehet hasznos, de ez egy ember nézőpontja.\n3. **Szerkesztett hírportál, újság** – van szerkesztőség, és a jók **helyesbítést** közölnek, ha hibáztak.\n4. **Hírügynökség, hivatalos statisztika** – nyers, ellenőrzött tények.\n5. **Lektorált tudományos cikk, szisztematikus áttekintés** – szakértők ellenőrizték a módszert.\n\nA **Wikipédia** jó kiindulópont: a lap alján lévő **hivatkozásokat** érdemes megnyitni. Egy **MI-csevegő** válasza nem forrás: kitalálhat adatot és hivatkozást is – erről az [[#/lecke/mi/felelos-hasznalat|MI felelős használata]] leckében olvashatsz.'
        }
      ],
      quiz: [
        { q: 'Melyik a forráskritika négy alapkérdése?', options: ['Ki, mikor, miért, honnan tudja?', 'Hány like, hány megosztás, hány komment, hány követő?', 'Milyen hosszú, milyen színes, milyen nyelvű, milyen betűtípusú?', 'Tetszik-e, egyetértek-e, vicces-e, rövid-e?'], answer: 0, explain: 'A szerző, az időpont, a cél és a forrás (honnan tudja) együtt mutatja meg, mennyire bízhatunk egy állításban.' },
        { q: 'Egy híres sportoló egy videóban azt állítja, hogy egy gyógytea gyógyítja a cukorbetegséget. Mi a fő probléma a forrással?', options: ['A sportolók mindig hazudnak a reklámokban, pénzért bármit mondanak', 'A videó túl rövid ahhoz, hogy igaz legyen', 'A sportoló nem orvos: a szakértelme nem erre vonatkozik', 'A gyógyteák soha nem egészségesek'], answer: 2, explain: 'A szakértelem témához kötött. Egészségügyi állításnál orvosi, kutatási forrás kell.' },
        { q: 'Melyik ELSŐDLEGES forrás egy kutatási eredményről?', options: ['Egy újságcikk a kutatásról', 'Maga a kutatók által közölt tanulmány', 'Egy barátod összefoglalója', 'Egy poszt, amely egy cikket idéz a kutatásról'], answer: 1, explain: 'Az elsődleges forrás az eredeti tanulmány; a róla szóló cikkek másodlagos források.' }
      ]
    },
    /* ------------------------------------------------------------------ 2 */
    {
      id: 'alhirek-tenyellenorzes',
      title: 'Álhírek felismerése és a tényellenőrzés lépései',
      level: 1, minutes: 16,
      summary: 'Állj meg – vizsgáld meg a forrást – keress jobb forrást – kövesd vissza az eredetit. Laterális olvasás, fordított képkeresés és egy 16 példás álhír-felismerő.',
      tags: ['álhír', 'tényellenőrzés', 'laterális olvasás', 'fordított képkeresés', 'SIFT', 'gyanús jelek', 'kattintásvadász', 'domain', 'képaláírás', 'kontextus', 'deepfake', 'megosztás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Az álhírek fajtáit és azt, hogy miért terjednek ilyen gyorsan, a [[#/lecke/allampolgari/mediatudatossag|Médiatudatosság]] lecke mutatja be. Ebben a leckében **lépésről lépésre** megtanulod, mit csinálnak a profi tényellenőrzők – és gyakorolhatsz is.'
        },
        {
          title: 'Négy lépés: állj meg, vizsgáld, keress, kövesd vissza',
          text: 'Egy amerikai médiaoktató, Mike Caulfield négylépéses módszere (angol rövidítése **SIFT**):\n\n1. **Állj meg!** Ha egy hír erős érzelmet vált ki belőled (düh, félelem, „ezt mindenkinek látnia kell!”), az a legjobb pillanat egy mély lélegzetre. Ne oszd meg azonnal.\n2. **Vizsgáld meg a forrást!** Ki tette közzé? Mit tudunk róla?\n3. **Keress jobb forrást!** Megírta-e más, megbízható oldal is? Ha egy „óriási” hírről csak egyetlen ismeretlen oldal tud, az gyanús.\n4. **Kövesd vissza az eredetit!** Hol jelent meg először az idézet, a kép, a szám? Mi volt az eredeti **szövegkörnyezet**?',
          tip: 'A legtöbb hamis hír nem a te ellenőrzéseden bukik el, hanem azon, hogy **senki nem ellenőrzi**. Már az első lépés („Állj meg!”) is rengeteget számít.'
        },
        {
          title: 'Laterális olvasás: olvass „oldalra”',
          text: 'Amerikai egyetemi kutatók összehasonlították, hogyan ítélnek meg weboldalakat **egyetemi oktatók**, **diákok** és **profi tényellenőrzők**. A tényellenőrzők sokkal gyorsabban és pontosabban döntöttek – mert mást csináltak:\n\n- A diákok és oktatók az oldalt **lefelé olvasták**: nézték a dizájnt, a logót, a „Rólunk” részt. Ezeket viszont bárki szépre csinálhatja.\n- A tényellenőrzők szinte azonnal **új lapot nyitottak**, és **más forrásokban** néztek utána, mit írnak az oldalról és a szerzőről. Ezt hívják **laterális (oldalirányú) olvasásnak**.\n\nGyakorlatban: írd be a keresőbe az oldal vagy a szerző nevét, és nézd meg, mit írnak róla **mások** – például egy lexikon, egy tényellenőrző oldal vagy egy ismert hírportál.'
        },
        {
          title: 'Képek és videók: fordított képkeresés',
          text: 'Egy kép lehet **valódi**, mégis félrevezető: más helyen, más időben készült, mint amit a felirat állít. A **fordított képkeresés** ilyenkor sokat segít:\n\n1. Mentsd el a képet, vagy készíts róla képernyőképet.\n2. Töltsd fel egy fordított képkeresőbe (pl. Google Lens, Bing Képkereső, TinEye).\n3. Nézd meg, **hol és mikor** jelent meg először a kép, és mi volt az eredeti leírása.\n\nVideónál egy-egy jellegzetes **képkockát** kereshetsz így. Figyeld a részleteket is: feliratok, rendszámtáblák, időjárás, évszak – illik-e mindez a leírt helyhez és időhöz?\n\nA **mesterséges intelligenciával** készített hamis képekről és videókról (deepfake) az [[#/lecke/mi/kepek|MI – Képek]] és az [[#/lecke/mi/felelos-hasznalat|MI felelős használata]] lecke szól.'
        },
        {
          title: 'Gyanús jelek – gyakorolj!',
          text: 'Egy-egy jel még nem bizonyíték, de ha **több is** összegyűlik, nagyon óvatosnak kell lenni:\n\n- **CSUPA NAGYBETŰ**, sok felkiáltójel, „SOKKOLÓ”, „hihetetlen”.\n- **Nincs szerző**, nincs dátum, nincs forrás.\n- **Utánzó webcím**: egy ismert oldal nevére hasonlít, de furcsa végződéssel vagy elírással.\n- **„Ezt eltitkolják előled!”**, **„Oszd meg, mielőtt törlik!”**\n- **„Egy orvos”**, **„a kutatók”** – név és hivatkozás nélkül.\n- **Túl szép, hogy igaz legyen** (ingyen telefon, csodaszer), vagy túl ijesztő.\n- A kép **nem illik** a szöveghez, vagy régebbi, mint a hír.\n\nAz alábbi gyakorlóban minden példa **kitalált**. Kattints a gyanús részekre, aztán döntsd el: megbízható, félrevezető vagy hamis?',
          widget: { type: 'kg-alhir' }
        },
        {
          title: 'Ha mégis bedőltél',
          text: 'Mindenkivel előfordul. A jó hír: lehet javítani.\n\n- **Töröld** a megosztást, vagy írd mellé, hogy tévedés volt.\n- Ha egy csoportba küldted, **írd meg ott is**, hogy kiderült: nem igaz. Ez nem szégyen, hanem felelősség.\n- Ne bántsd azt, aki továbbküldte – valószínűleg ő is jóhiszemű volt.'
        }
      ],
      quiz: [
        { q: 'Mit jelent a laterális olvasás?', options: ['Az oldal szövegét lassan, többször, soronként figyelmesen elolvasni', 'Új lapon más forrásokban utánanézni az oldalnak és a szerzőnek', 'Csak a címet és az első bekezdést elolvasni', 'A cikk alatti kommenteket elolvasni'], answer: 1, explain: 'A profi tényellenőrzők nem az oldal dizájnja alapján döntenek, hanem kívülről, más forrásokból ellenőriznek.' },
        { q: 'Mire jó a fordított képkeresés?', options: ['Megmutatja, hol és mikor jelent meg korábban ugyanaz a kép', 'Kijavítja a kép színeit', 'Megmondja, ki van a képen, név szerint', 'Minden képről biztosan eldönti, hogy mesterséges intelligencia készítette-e'], answer: 0, explain: 'Így kiderül, ha egy régi vagy más helyen készült képet új hírhez használnak.' },
        { q: 'Egy hír nagyon feldühít valakit, és azonnal továbbküldené. Mi a teendő a tényellenőrzés első lépése szerint?', options: ['Gyorsan továbbküldeni, mielőtt törlik az oldalról, és csak utána ellenőrizni', 'Dühös, határozott kommentet írni alá', 'Megállni, és nem megosztani, amíg a forrását meg nem nézte', 'Lájkolni, de még nem megosztani a barátokkal'], answer: 2, explain: 'Az erős érzelem a legjobb jel arra, hogy álljunk meg, mielőtt cselekszünk.' }
      ]
    },
    /* ------------------------------------------------------------------ 3 */
    {
      id: 'ervelesi-hibak',
      title: 'Érvelési hibák',
      level: 2, minutes: 17,
      summary: 'Szalmabáb, ad hominem, csúszós lejtő, hamis dilemma, körkörös érvelés, tekintélyre hivatkozás, post hoc és társaik – felismerés 22 példán.',
      tags: ['érvelési hiba', 'érv', 'szalmabáb', 'ad hominem', 'csúszós lejtő', 'hamis dilemma', 'körkörös érvelés', 'tekintélyre hivatkozás', 'post hoc', 'tömegre hivatkozás', 'te is', 'elterelés', 'elhamarkodott általánosítás', 'természetességre hivatkozás', 'tudatlanságra hivatkozás', 'érzelmekre hivatkozás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Egy **érv** egy állításból és az azt alátámasztó **indoklásból** áll: „Vigyél esernyőt (állítás), mert esőt jósolnak (indoklás).”\n\nAz **érvelési hiba** olyan indoklás, amely **jónak tűnik, de valójában nem támasztja alá** az állítást. Gyakran észre sem vesszük – sem másoknál, sem magunknál.\n\nFontos: ha egy érv hibás, attól **az állítás még lehet igaz**. Csak éppen ez az indoklás nem bizonyítja.'
        },
        {
          title: 'Ha nem a gondolatot, hanem mást támadnak',
          text: '- **Ad hominem (személyeskedés):** a beszélő személyét támadja a gondolata helyett. „Te csak egy kilencedikes vagy, mit tudsz te a klímáról?”\n- **Szalmabáb:** eltorzítja, eltúlozza a másik álláspontját, aztán ezt a torz változatot cáfolja. „Azt mondod, kevesebb húst kéne enni? Szóval mindenkit vegetáriánussá akarsz tenni!”\n- **„Te is!” (whataboutism):** a kritikára egy másik hibára mutogatással felel. „Miért szólsz rám a szemetelés miatt, amikor te is késtél tegnap?”\n- **Elterelés:** egy másik, érzelmesebb témára vált, hogy ne kelljen válaszolni.'
        },
        {
          title: 'Hamis választás, lejtők és körök',
          text: '- **Hamis dilemma:** úgy tesz, mintha csak két lehetőség lenne, pedig több is van. „Vagy velünk vagy, vagy ellenünk.”\n- **Csúszós lejtő:** egy kis lépésből bizonyíték nélkül katasztrófát jósol. „Ha ma megengedjük a telefont a szünetben, jövőre már senki nem fog tanulni.”\n- **Körkörös érvelés:** a bizonyítandó állítást használja indoklásként. „Ez az újság megbízható, mert ő maga írja, hogy megbízható.”'
        },
        {
          title: 'Hamis bizonyítékok',
          text: '- **Tekintélyre hivatkozás (hibás):** valaki híres vagy fontos, de **nem ért** a témához, vagy csak névtelen „szakértő”. (Egy valódi szakértő véleménye a saját területén jó érv lehet – de nem tévedhetetlen.)\n- **Tömegre hivatkozás:** „Mindenki ezt csinálja, tehát jó.”\n- **Post hoc („utána, tehát miatta”):** mert B az A után történt, A okozta B-t. „Felvettem a szerencsezoknimat, és nyertünk – a zokni hozta a győzelmet.”\n- **Elhamarkodott általánosítás:** egy-két esetből általános szabályt alkot. „Két bicikliző néni nekem jött, a nénik nem tudnak biciklizni.”\n- **Természetességre hivatkozás:** „Természetes, tehát biztosan egészséges.” (A gyilkos galóca is természetes.)\n- **Tudatlanságra hivatkozás:** „Senki nem bizonyította, hogy nem létezik, tehát létezik.”\n- **Érzelmekre hivatkozás:** érv helyett sajnálatot, félelmet, bűntudatot kelt.\n- **Hagyományra hivatkozás:** „Mindig is így csináltuk, tehát így jó.”',
          widget: { type: 'kg-erveles' }
        },
        {
          title: 'Hogyan reagálj, ha érvelési hibát hallasz?',
          text: '- **Ne kiabáld**, hogy „Ez szalmabáb!” – a címkézés ritkán győz meg bárkit.\n- **Kérdezz vissza:** „Szerinted tényleg csak ez a két lehetőség van?” „Honnan tudjuk, hogy az egyik okozta a másikat?”\n- **Fogalmazd meg újra** a másik álláspontját a legerősebb formájában, és arra válaszolj. Erről a [[#/lecke/kritikus/vitakultura|Vitakultúra]] leckében lesz szó.\n- **Nézz magadba is:** a saját érveinkben a legnehezebb észrevenni ezeket a hibákat.'
        }
      ],
      quiz: [
        { q: '„Azt mondod, szigorúbb ellenőrzés kell a menzán? Szóval éheztetni akarod a gyerekeket!” Melyik érvelési hiba ez?', options: ['Körkörös érvelés', 'Post hoc', 'Szalmabáb', 'Tudatlanságra hivatkozás'], answer: 2, explain: 'A válaszoló eltorzítja a másik álláspontját, és a torz változatot támadja.' },
        { q: 'Mit állít a post hoc érvelési hiba?', options: ['Hogy amit sokan hisznek, az igaz', 'Hogy ha B az A után történt, akkor A okozta B-t', 'Hogy csak két lehetőség van', 'Hogy ha két dolog együtt jár, akkor az egyik okozza a másikat'], answer: 1, explain: 'Az időbeli sorrend önmagában nem bizonyítja az ok-okozati kapcsolatot.' },
        { q: 'Ha egy érvben érvelési hibát találunk, mit mondhatunk biztosan az állításról?', options: ['Hogy az állítás biztosan hamis, és a beszélő tévedett vagy hazudott', 'Hogy az állítás ettől biztosan igaz', 'Hogy a beszélő szándékosan hazudik nekünk', 'Ez az indoklás nem bizonyítja, de az állítás lehet igaz'], answer: 3, explain: 'A hibás érv nem cáfolja az állítást, csak nem támasztja alá.' }
      ]
    },
    /* ------------------------------------------------------------------ 4 */
    {
      id: 'statisztikai-csapdak',
      title: 'Statisztikai csapdák',
      level: 2, minutes: 18,
      summary: 'Korreláció vagy ok-okozat? Átlag vagy medián? Levágott tengely, kis minta, szelekciós torzítás, relatív és abszolút kockázat – és egy grafikon, amit te javíthatsz meg.',
      tags: ['statisztika', 'korreláció', 'ok-okozat', 'harmadik tényező', 'átlag', 'medián', 'félrevezető grafikon', 'levágott tengely', 'skála', 'kis minta', 'szelekciós torzítás', 'túlélési torzítás', 'relatív kockázat', 'abszolút kockázat', 'százalékpont'],
      terms: ['valszam/korrelacio-oksag', 'valszam/median-kvantilis'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A számok **pontosnak és tárgyilagosnak** tűnnek – ezért különösen meggyőzőek. Pedig egy igaz szám is lehet félrevezető, ha rosszul mutatják be, vagy ha fontos információ hiányzik mellőle. Nézzük a leggyakoribb csapdákat!'
        },
        {
          title: 'Korreláció nem ok-okozat',
          text: 'Két dolog **együtt mozgása** (korreláció) nem jelenti, hogy az egyik **okozza** a másikat.\n\nPélda: nyáron több fagyit esznek, és nyáron több a vízbefúlás is. A fagyi mégsem okoz fulladást – mindkettőt egy **harmadik tényező**, a **meleg idő** okozza (több ember fürdik és fagyizik).\n\nHa két dolog együtt jár, gondolj végig legalább négy lehetőséget:\n\n1. A okozza B-t.\n2. **Fordítva:** B okozza A-t.\n3. Egy **harmadik dolog** okozza mindkettőt.\n4. **Véletlen egybeesés** – ha elég sok adatot nézünk, mindig találunk furcsa párhuzamokat.\n\nAz ok-okozatot leginkább **kísérlettel** lehet kimutatni – erről a [[#/lecke/kritikus/tudomanyos-modszer|Tudományos módszer]] leckében lesz szó.'
        },
        {
          title: 'Átlag vagy medián?',
          text: 'Egy kis cégnél 9 ember havi 300 000 Ft-ot keres, a tulajdonos 10 000 000 Ft-ot.\n\n- Az **átlagfizetés**: (9 × 300 000 + 10 000 000) / 10 = **1 270 000 Ft**.\n- A **medián** (a sorba rendezett értékek közepe): **300 000 Ft**.\n\nMindkettő „igaz”, de a hirdetés, hogy „nálunk átlagosan 1,27 millió a fizetés”, **félrevezető**. Ha néhány nagyon kiugró érték van (fizetések, lakásárak, vagyon), a **medián** jobban mutatja, mi a jellemző.'
        },
        {
          title: 'Félrevezető grafikonok',
          text: '- **Levágott tengely:** ha a függőleges tengely nem nullától indul, egy kis különbség óriásinak látszik. (71% és 74% között 3 százalékpont a különbség – de ha a tengely 70-től indul, az egyik oszlop négyszer olyan magasnak tűnik.)\n- **Nyújtott vagy összenyomott skála:** ugyanaz az adat lehet „meredek zuhanás” vagy „enyhe ingadozás”.\n- **Egyenetlen időtengely:** ha a 2000 és 2020 közötti 20 év ugyanakkora helyet kap, mint 2022 és 2023, az alakzat torzul.\n- **Terület-trükk:** ha egy kétszer nagyobb értéket kétszer szélesebb **és** kétszer magasabb ikonnal rajzolnak, az **négyszer** akkorának látszik.\n\nPróbáld ki: a csúszkával hozd helyre a grafikonokat!',
          widget: { type: 'kg-grafikon' }
        },
        {
          title: 'Kis minta és szelekciós torzítás',
          text: '- **Kis minta:** „A megkérdezettek 80%-a imádja!” – de ha csak 5 embert kérdeztek, ez 4 ember. Mindig kérdezd meg: **hány emberből?**\n- **Szelekciós torzítás:** ha nem véletlenszerűen választják ki, kit kérdeznek. Egy horgászmagazin olvasói szavazása nem mutatja meg, mit gondol az egész ország a horgászatról.\n- **Túlélési torzítás:** csak a „túlélőket” látjuk. „A régi házak sokkal tartósabbak voltak!” – lehet, de a rosszul megépült régi házak már rég összedőltek, így csak a jók maradtak meg.\n- **Önkiválasztás:** az online értékeléseket főleg a nagyon elégedett és a nagyon dühös vásárlók írják.'
        },
        {
          title: 'Relatív és abszolút kockázat, százalék és százalékpont',
          text: '„Ez az étel **50%-kal** növeli a betegség kockázatát!” – ijesztően hangzik. De ha a kockázat **10 000 emberből 2** helyett **10 000 emberből 3**, akkor:\n\n- **relatív** növekedés: 2 → 3, ez valóban +50%;\n- **abszolút** növekedés: 10 000 emberből **1 emberrel** több, azaz 0,01 százalékpont.\n\nMindig kérdezd meg: **„Hányból hány?”**\n\n**Százalék és százalékpont:** ha egy kamat 10%-ról 12%-ra nő, az **2 százalékpontos**, de **20%-os** növekedés. Mindkettő igaz, de nem ugyanazt jelenti – és a hírekben könnyen összekeverik.',
          tip: 'Három kérdés minden statisztikához: **Kihez képest?** **Hány emberből?** **Ki gyűjtötte, és hogyan?**'
        }
      ],
      quiz: [
        { q: 'Azokban a városokban, ahol több tűzoltó van, több tűzeset is van. Mi a legvalószínűbb magyarázat?', options: ['A tűzoltók okozzák a tüzek egy részét', 'Egy harmadik tényező: a nagyobb városban több a tűzoltó és a tűz', 'A tüzek miatt költöznek oda a tűzoltók, más ok nincs', 'Ez csak véletlen egybeesés, a két adat között semmilyen összefüggés nincs'], answer: 1, explain: 'A város mérete mindkettőt növeli – klasszikus harmadik tényező.' },
        { q: 'Mikor mutatja jobban a „jellemző” értéket a medián, mint az átlag?', options: ['Ha minden érték pontosan egyforma', 'Ha nagyon kevés adatunk van, és azok szorosan egy érték körül szóródnak', 'Ha néhány nagyon kiugró érték van (pl. pár nagyon magas fizetés)', 'Ha az adatok szimmetrikusan, harang alakban oszlanak el'], answer: 2, explain: 'A kiugró értékek elhúzzák az átlagot, a mediánt alig.' },
        { q: 'Egy kockázat 1000 emberből 4-ről 6-ra nő. Mekkora ez relatív és abszolút értelemben?', options: ['Relatív: +50%, abszolút: 1000-ből 2-vel több', 'Relatív: +2%, abszolút: 1000-ből 50-nel több', 'Relatív és abszolút is pontosan +50%', 'Relatív: +6%, abszolút: 1000-ből 4-gyel több'], answer: 0, explain: '4 → 6 ötven százalékos relatív növekedés; abszolút értelemben 1000 emberből 2-vel több (0,2 százalékpont).' }
      ]
    },
    /* ------------------------------------------------------------------ 5 */
    {
      id: 'reklamtrukkok',
      title: 'Reklámtrükkök',
      level: 1, minutes: 15,
      summary: 'Csali ár, áthúzott ár, „akár” szó, apró betű, hamis sürgetés, társadalmi bizonyíték, jelöletlen influenszer-reklám – és mit mond a szabály.',
      tags: ['reklám', 'marketing', 'csali ár', 'horgonyár', 'áthúzott ár', '30 napos szabály', 'akár', 'apró betű', 'előfizetés', 'hamis sürgetés', 'szűkösség', 'társadalmi bizonyíték', 'értékelések', 'influenszer', '#reklám', 'GVH', 'fogyasztóvédelem', 'zöldre mosás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A reklám **nem rossz dolog**: így tudjuk meg, milyen termékek vannak. De sok reklám olyan **lélektani trükköket** használ, amelyek gondolkodás helyett gyors döntésre ösztönöznek.\n\nMagyarországon **tilos** a fogyasztót megtévesztő kereskedelmi gyakorlat. A reklámok és webshopok ellen a **Gazdasági Versenyhivatal (GVH)** és a **fogyasztóvédelmi hatóság** (a kormányhivatalok) léphet fel. A fogyasztói jogaidról a [[#/lecke/penz-mindennap/fogyasztovedelem|Fogyasztóvédelem]] lecke, a manipuláció lélektanáról a [[#/lecke/pszichologia/gondolkodasi-csapdak|Gondolkodási csapdák]] lecke szól.'
        },
        {
          title: 'Ártrükkök',
          text: '- **Csali ár (decoy):** a mozi pattogatott kukoricája: kicsi 990 Ft, közepes 1890 Ft, nagy 1990 Ft. A közepes azért van ott, hogy a nagy „szinte ugyanannyiért” jó vételnek tűnjön.\n- **Horgonyár, áthúzott ár:** egy magas „eredeti” ár mellett az akciós ár olcsónak hat. Magyarországon **2022. május 28. óta** az árcsökkentésnél a korábbi árnak az akciót megelőző **30 nap legalacsonyabb árának** kell lennie – így nehezebb előbb felemelni, aztán „leakciózni” az árat.\n- **„Akár” és „-tól”:** „**akár** 70% kedvezmény” – lehet, hogy csak egyetlen termékre vonatkozik. „5990 Ft-**tól**” – a legolcsóbb, legegyszerűbb változat ára.\n- **990-es árak:** a 9990 Ft „inkább 9 ezernek” érződik, mint 10 ezernek.'
        },
        {
          title: 'Apró betű és rejtett feltételek',
          text: '- **„Ingyenes próbaidő”** – de bankkártyát kérnek, és a próbaidő után **automatikusan fizetős előfizetés** indul.\n- **Csillag a szöveg végén:** a feltételek a lap alján, apró, halvány betűvel.\n- **„0 Ft-os telefon”** – kétéves, drágább havidíjas szerződéssel.\n- **„Ingyenes szállítás”** – csak 30 000 Ft felett.\n\nSzabály: ha valami nagy betűvel szerepel, keresd meg a hozzá tartozó **kis betűt** is.'
        },
        {
          title: 'Nyomásgyakorlás és mások véleménye',
          text: '- **Hamis sürgetés:** visszaszámláló, amely minden frissítéskor újraindul; „csak ma!”, amely minden nap ott van.\n- **Szűkösség:** „Már csak 2 db raktáron!” – ha igaz, rendben, de gyakran csak nyomásgyakorlás.\n- **Társadalmi bizonyíték:** „1243-an nézik most ezt a terméket!”, „Vásárlóink 97%-a elégedett!” – kit kérdeztek? Hány embert? Az értékelések között lehetnek **vásárolt, hamis** vélemények is.\n- **Hírességek, „szakértők”:** egy fehér köpenyes színész a reklámban nem orvos.',
          tip: 'A nyomás elleni legjobb fegyver: **aludj rá egyet**. Ami holnap is jó ajánlat, az ma sem szalad el – és ha elszalad, valószínűleg nem is volt olyan fontos.'
        },
        {
          title: 'Influenszer-reklám: jelölni kell!',
          text: 'Ha egy tartalomgyártó **bármilyen ellenszolgáltatást** kap egy termék bemutatásáért – pénzt, ingyen terméket, utazást, jutalékot –, akkor az **reklám**, és ezt **egyértelműen jelölnie kell**.\n\nA GVH gyakorlata szerint a jelölésnek:\n\n- **magyar nyelvűnek** kell lennie (pl. **#reklám**, **#hirdetés**), vagy a platform beépített „fizetett partnerség” címkéjét kell használni;\n- **a bejegyzés elején**, azonnal látható helyen kell állnia – nem a sokadik hashtag között elrejtve;\n- a „köszönöm a csomagot”, egy kuponkód vagy a márka megjelölése önmagában **nem elég**.\n\nA GVH több influenszert és hirdetőt is megbírságolt már jelöletlen reklám miatt.'
        },
        {
          title: 'Egészség- és „zöld” állítások',
          text: '- **„Klinikailag igazolt”**, **„bőrgyógyászok ajánlják”** – melyik vizsgálat? Hány emberen? Ki fizette?\n- **„Természetes”**, **„vegyszermentes”** – minden anyag „vegyszer”, a víz is; a természetes sem jelenti, hogy egészséges.\n- **„Környezetbarát”**, **„zöld”** homályos állítással: ezt hívják **zöldre mosásnak**. Kérdezd meg: pontosan mi benne a környezetbarát?\n\nGyakorolj: keresd meg a trükköket a kitalált hirdetésekben!',
          widget: { type: 'kg-reklam' }
        }
      ],
      quiz: [
        { q: 'Mit jelent a 2022. május 28. óta érvényes „30 napos szabály” az akcióknál?', options: ['Egy akció legfeljebb 30 napig tarthat', 'Az áthúzott ár az előző 30 nap legalacsonyabb ára legyen', 'Minden akciós termék 30 napon belül indoklás nélkül visszavihető', 'A boltnak 30 naponta kötelező akciót tartania'], answer: 1, explain: 'Így nem lehet a „korábbi” árat előbb felemelni, majd látványosan „leakciózni”.' },
        { q: 'Egy influenszer ingyen kap egy cipőt, és bemutatja a videójában. Kell-e reklámként jelölnie?', options: ['Nem, mert nem kapott pénzt', 'Csak ha több mint 10 000 követője van az oldalának', 'Igen, mert az ingyen termék is ellenszolgáltatás', 'Csak angolul kell jelölnie'], answer: 2, explain: 'Bármilyen ellenszolgáltatás – pénz, termék, utazás – esetén jelölni kell, magyarul, a bejegyzés elején.' },
        { q: '„Akár 70% kedvezmény mindenre!” Mire kell figyelni?', options: ['Az „akár” miatt a 70% csak a legnagyobb, talán csak pár terméknél', 'Minden egyes termék pontosan 70%-kal olcsóbb', 'A 70% a legkisebb kedvezmény, ennél több is lehet', 'A mondat semmit nem jelent, ezért nyugodtan figyelmen kívül hagyható'], answer: 0, explain: 'Az „akár” a legjobb esetet mutatja, nem a jellemzőt.' }
      ]
    },
    /* ------------------------------------------------------------------ 6 */
    {
      id: 'tudomanyos-modszer',
      title: 'A tudományos módszer és a bizonyítékok szintjei',
      level: 2, minutes: 16,
      summary: 'Hipotézis, kísérlet, kontrollcsoport, placebó, vak vizsgálat – miért ér többet egy metaanalízis egy anekdotánál, és miért nem „a” kutatás dönt.',
      tags: ['tudományos módszer', 'hipotézis', 'cáfolhatóság', 'kísérlet', 'kontrollcsoport', 'véletlen besorolás', 'placebó', 'vak vizsgálat', 'kettős vak', 'lektorálás', 'replikáció', 'bizonyítékszintek', 'metaanalízis', 'anekdota', 'konszenzus', 'preprint'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A tudomány nem egy vastag könyv „igaz tényekkel”, hanem egy **módszer**: hogyan tudjuk kideríteni, mi igaz, úgy, hogy közben **a saját tévedéseinket is kiszűrjük**. Ebben a leckében megnézzük, hogyan működik, és hogyan ítélheted meg, mennyire erős egy bizonyíték.'
        },
        {
          title: 'A módszer lépései',
          text: '1. **Megfigyelés:** észreveszel valamit („A növényem az ablaknál jobban nő.”).\n2. **Kérdés és hipotézis:** egy **ellenőrizhető** feltevés („A több fény gyorsítja a növekedést.”).\n3. **Előrejelzés:** ha igaz, mit kellene látnunk? („A sötétben tartott palánták lassabban nőnek.”)\n4. **Kísérlet vagy megfigyelés:** gyűjtsünk adatot, **előre rögzített** szabályok szerint.\n5. **Elemzés:** mit mutatnak az adatok? Lehet-e véletlen?\n6. **Közlés és ellenőrzés:** más szakértők átnézik (**lektorálás**), és mások is megismétlik (**replikáció**).\n\nA jó hipotézis **cáfolható**: meg tudjuk mondani, milyen eredmény bizonyítaná, hogy téves. A „valami láthatatlan erő mindent befolyásol, de mérni nem lehet” nem cáfolható – ezért nem is tudományos állítás.'
        },
        {
          title: 'Hogyan ne csapjuk be magunkat?',
          text: '- **Kontrollcsoport:** egy csoport megkapja a kezelést, a másik nem – így látszik, mi lett volna nélküle.\n- **Véletlen besorolás:** sorsolással döntjük el, ki melyik csoportba kerül, hogy a csoportok hasonlók legyenek.\n- **Placebó:** a kontrollcsoport „ál-kezelést” kap (pl. hatóanyag nélküli tablettát), mert már az is javíthat a közérzeten, hogy kezelést kapunk.\n- **Vak és kettős vak vizsgálat:** a résztvevő (vak), sőt a vizsgáló sem (kettős vak) tudja, ki kapta a valódi kezelést – így az elvárásaik nem torzítják az eredményt.\n\nEgy híres példa: a 20. század elején egy „számolni tudó” ló, **Okos Hans** helyesen dobbantott a feladványokra. Egy pszichológus kimutatta: a ló a kérdezők **apró, akaratlan testjelzéseit** olvasta le. Ha a kérdező sem tudta a választ, a ló sem.'
        },
        {
          title: 'A bizonyítékok „piramisa”',
          text: 'Alulról felfelé nagyjából így nő egy bizonyíték ereje (főleg az orvostudományban):\n\n1. **Anekdota, személyes tapasztalat, vélemény** – „Nekem bevált.” Érdekes, de nem bizonyíték.\n2. **Esettanulmány** – egy-egy beteg vagy eset alapos leírása.\n3. **Megfigyeléses vizsgálatok** – sok ember adatait figyelik meg (pl. kik dohányoznak és kik betegszenek meg). Összefüggést mutatnak, ok-okozatot nehezebben.\n4. **Randomizált kontrollált vizsgálat** – véletlen besorolás, kontrollcsoport, lehetőleg kettős vak.\n5. **Szisztematikus áttekintés és metaanalízis** – az összes jó minőségű vizsgálat eredményét összegzik.\n\nA piramis csak durva útmutató: egy rosszul elvégzett kísérlet kevesebbet ér egy gondos megfigyeléses vizsgálatnál. Állati vagy sejtkísérlet eredménye pedig még nem biztos, hogy emberen is igaz.'
        },
        {
          title: 'Egy kutatás nem kutatás',
          text: '- A hír szerint „**egy új kutatás** kimutatta…” – de egyetlen vizsgálat **tévedhet**. A tudományos tudás sok, egymást megerősítő vizsgálatból áll össze.\n- **Sajtóközlemény ≠ tanulmány:** a címek gyakran túloznak („a csoki fogyaszt!”), a tanulmány maga óvatosabb.\n- **Előzetes közlés (preprint):** még nem lektorált kézirat.\n- **Tudományos konszenzus:** amikor a terület szakértőinek túlnyomó többsége a bizonyítékok alapján egyetért. Nem szavazás, de erős jel.\n- Hogy a tudomány **változtat** az álláspontján, ha új bizonyíték jön, az **nem gyengeség, hanem a lényege**.'
        }
      ],
      quiz: [
        { q: 'Miért fontos a kontrollcsoport egy gyógyszerkísérletben?', options: ['Hogy több ember kapjon gyógyszert', 'Hogy olcsóbb legyen a kísérlet', 'Hogy a kutatók mindig pontosan tudják, ki melyik csoportban van', 'Hogy össze lehessen hasonlítani: mi történik a kezelés nélkül'], answer: 3, explain: 'Kontroll nélkül nem tudjuk, a javulás a kezelésnek köszönhető-e, vagy magától is bekövetkezett volna.' },
        { q: 'Mit jelent a kettős vak vizsgálat?', options: ['Sem a résztvevő, sem a vizsgáló nem tudja, ki kapta a kezelést', 'A résztvevők bekötött szemmel vesznek részt', 'Csak a résztvevő nem tudja, hogy valódi kezelést vagy placebót kap', 'Az eredményt a végén senki nem nézi meg'], answer: 0, explain: 'Így sem a résztvevők, sem a vizsgálók elvárásai nem torzítják az eredményt.' },
        { q: 'Melyik a legerősebb bizonyíték egy kezelés hatásáról?', options: ['Egy híresség lelkes beszámolója', 'Egyetlen beteg részletes, orvos által írt esettanulmánya', 'Sok jó randomizált vizsgálat szisztematikus áttekintése', 'Egy nagy létszámú egérkísérlet'], answer: 2, explain: 'A szisztematikus áttekintés és metaanalízis sok vizsgálat eredményét összegzi.' }
      ]
    },
    /* ------------------------------------------------------------------ 7 */
    {
      id: 'osszeeskuves-elmeletek',
      title: 'Összeesküvés-elméletek',
      level: 2, minutes: 14,
      summary: 'Mitől összeesküvés-elmélet egy magyarázat, miért vonzó, miben más a jogos gyanakvás – és hogyan beszélgess tisztelettel valakivel, aki hisz benne.',
      tags: ['összeesküvés-elmélet', 'cáfolhatatlanság', 'szkepszis', 'bizalom', 'mintázatkeresés', 'csoportidentitás', 'valódi összeesküvés', 'Watergate', 'előzetes védőoltás', 'beszélgetés', 'tisztelet'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Az **összeesküvés-elmélet** olyan magyarázat, amely szerint egy eseményt vagy jelenséget titokban, rossz szándékkal egy kis, hatalmas csoport irányít, és ezt a nyilvánosság elől eltitkolja.\n\nEz a lecke **nem gúnyolódik** senkin. Az összeesküvés-elméletekben hívők nem buták: sokszor **valódi** bizalmatlanság, félelem vagy rossz tapasztalat áll a háttérben. Azt nézzük meg, **miről lehet felismerni** az ilyen gondolkodást – nálunk is.'
        },
        {
          title: 'Valódi összeesküvések is voltak',
          text: 'Fontos tisztázni: **léteztek és léteznek** valódi titkos összejátszások. Az amerikai **Watergate-ügy** (1972–1974) végül az elnök lemondásához vezetett; dohánygyártók évtizedekig **elhallgatták és vitatták** azt, amit a dohányzás ártalmairól tudtak.\n\nDe ezek **bizonyítékok alapján** derültek ki: dokumentumok, tanúvallomások, oknyomozó újságírók, bíróságok által. Vagyis a kérdés nem az, hogy „létezhet-e összeesküvés”, hanem az, hogy **mi a bizonyíték** egy adott állításra.'
        },
        {
          title: 'Tipikus jellemzők',
          text: '- **Cáfolhatatlan:** minden ellenbizonyíték csak „még jobban bizonyítja”, mennyire ügyesen titkolják. Ha semmi nem győzhetné meg az embert az ellenkezőjéről, az figyelmeztető jel.\n- **Nincs véletlen:** minden egybeesés szándékos „jel”.\n- **Túl sok titoktartó:** ezreknek kellene évtizedekig hallgatniuk – kiszivárgás nélkül.\n- **Mozgó célkapu:** ha egy előrejelzés nem teljesül, gyorsan új magyarázat születik.\n- **A hiány a bizonyíték:** „Azért nincs nyoma, mert eltüntették.”\n- **Mi és ők:** „Mi felébredtünk, a többiek birkák” – a hit egy közösséghez tartozás része lesz.\n- **Bizalmatlanság minden szakértővel szemben**, de feltétlen bizalom a „beavatott” forrásban.'
        },
        {
          title: 'Miért vonzóak?',
          text: '- **Kontroll és rend:** egy szörnyű, véletlen esemény nehezebben elviselhető, mint az, hogy „valaki tudatosan tette” – ez legalább érthető.\n- **Mintázatkereső agy:** az agyunk ott is mintát lát, ahol nincs (felhőben arcot, véletlen számokban sorozatot).\n- **Különlegesség érzése:** „Én tudom az igazat, amit mások nem.”\n- **Valós sérelmek:** ha valakit becsaptak már intézmények, érthető, hogy bizalmatlan.\n- **Bizonytalan helyzetek:** járványok, válságok idején megnő a magyarázatok iránti igény.'
        },
        {
          title: 'Hogyan beszélgess valakivel, aki hisz benne?',
          text: '- **Ne nevesd ki, és ne alázd meg** – ettől csak jobban ragaszkodik majd a véleményéhez.\n- **Kérdezz kíváncsian:** „Honnan hallottad? Mi győzött meg?” „Mi az, ami meggyőzne az ellenkezőjéről?”\n- **Keresd a közöset:** a félelem, a gondoskodás, az igazságérzet érthető.\n- **Egy-egy konkrét állítással** foglalkozz, ne az egész világképpel.\n- **A kapcsolat fontosabb a vitánál.** Egy beszélgetés ritkán változtat meg egy véleményt – de egy jó kapcsolat hosszú távon sokat számít.\n\nKutatások szerint az **„előzetes védőoltás”** is működik: aki előre megismeri a manipulációs trükköket (pl. egy játékban, ahol neki kell álhírt gyártania), később könnyebben felismeri őket. Ez a tantárgy is ilyen „védőoltás”.'
        }
      ],
      quiz: [
        { q: 'Melyik figyelmeztető jele az összeesküvés-gondolkodásnak?', options: ['Ha valaki forrásokat keres', 'Ha minden ellenbizonyítékot a titkolózás újabb bizonyítékának tekint', 'Ha valaki megváltoztatja a véleményét, amikor új, ellenőrzött adatokat lát', 'Ha valaki hivatalos dokumentumokat olvas'], answer: 1, explain: 'A cáfolhatatlanság – hogy semmi nem győzhetné meg az ellenkezőjéről – tipikus jel.' },
        { q: 'Miben különbözik a Watergate-ügy egy összeesküvés-elmélettől?', options: ['Bizonyítékok alapján derült ki és bizonyosodott be', 'Semmiben, az is csak egy elmélet', 'Abban, hogy kevesebb ember vett részt benne, így titokban maradt', 'Abban, hogy régen történt'], answer: 0, explain: 'A valódi összeesküvéseket dokumentumok, tanúk, bíróságok bizonyítják.' },
        { q: 'Mi a leghasznosabb hozzáállás, ha egy barát egy összeesküvés-elméletről beszél?', options: ['Kinevetni, hogy belássa, milyen nevetséges', 'Megszakítani vele a kapcsolatot azonnal', 'Kíváncsian kérdezni, egy-egy állításról tisztelettel beszélni', 'Mindenben egyetérteni vele a béke kedvéért, aztán témát váltani'], answer: 2, explain: 'A megalázás ellenállást szül; a tiszteletteljes, kérdező beszélgetés többet ér.' }
      ]
    },
    /* ------------------------------------------------------------------ 8 */
    {
      id: 'sajat-torzitasaink',
      title: 'Saját torzításaink',
      level: 2, minutes: 15,
      summary: 'Megerősítési torzítás, motivált érvelés, vakfolt-torzítás, Dunning–Kruger-hatás (árnyaltan), utólagos bölcsesség, túlzott magabiztosság – és mit tehetünk ellenük.',
      tags: ['kognitív torzítás', 'megerősítési torzítás', 'motivált érvelés', 'vakfolt-torzítás', 'Dunning–Kruger-hatás', 'túlzott magabiztosság', 'utólagos bölcsesség', 'elsüllyedt költség', 'csordahatás', 'kalibráció', '2-4-6 feladat', 'Wason'],
      terms: ['valszam/bayes-tetel'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'Eddig leginkább mások hibáit vizsgáltuk: álhíreket, rossz érveket, trükkös reklámokat. A legnehezebb feladat azonban **saját magunkat** ellenőrizni.\n\nA leggyakoribb döntési torzítások (megerősítési torzítás, elérhetőségi torzítás, horgonyhatás) és a hangulatrontó gondolati csapdák alapjairól a [[#/lecke/pszichologia/gondolkodasi-csapdak|Pszichológia – Gondolkodási csapdák]] lecke szól. Itt azt nézzük meg, **hogyan hatnak a gondolkodásunkra**, amikor információt értékelünk.'
        },
        {
          title: 'Megerősítési torzítás és motivált érvelés',
          text: 'Peter **Wason** angol pszichológus 1960-ban egy egyszerű feladatot adott: „A 2–4–6 számhármas megfelel egy szabálynak. Találd ki a szabályt úgy, hogy újabb számhármasokat mondasz, és én megmondom, megfelelnek-e!”\n\nA legtöbben olyan hármasokat mondtak, amelyek a **saját sejtésüket igazolták** (8–10–12, 20–22–24), és magabiztosan kijelentették: „Kettesével növő páros számok!” A valódi szabály ennél sokkal egyszerűbb volt: **„bármilyen három, növekvő szám”**. Aki **cáfolni** próbálta a sejtését (pl. 1–2–3 vagy 5–20–100), az találta meg.\n\nA **motivált érvelés** ennek erősebb formája: ha egy kérdés **fontos nekünk** (a csapatunk, a csoportunk, az önképünk miatt), akkor a kedvező bizonyítékot elfogadjuk, a kedvezőtlent pedig keményen bíráljuk.',
          tip: 'Próbáld ki: ha egy hír **tetszik** neked, kérdezd meg magadtól: „Ha ugyanezt a másik oldalról olvasnám, ugyanilyen könnyen elhinném?”'
        },
        {
          title: 'Dunning–Kruger-hatás – árnyaltan',
          text: 'David **Dunning** és Justin **Kruger** 1999-es kutatásában a résztvevők logikai, nyelvtani és humorérzéket mérő feladatokat oldottak meg, és meg kellett becsülniük a saját teljesítményüket. A leggyengébben teljesítők **jelentősen túlbecsülték** magukat: mivel egy terület ismerete kell ahhoz is, hogy **észrevegyük a saját hibáinkat**.\n\nDe vigyázat, a hatást gyakran **leegyszerűsítik**:\n\n- **Nem** azt jelenti, hogy „a buták magabiztosak, az okosak bizonytalanok”. A legjobbak is nagyjából jól, sőt kissé **alá** becsülték magukat.\n- Az interneten keringő görbe („a butaság csúcsa”, majd „a kétségbeesés völgye”) **nem** az eredeti kutatásból származik.\n- Későbbi kutatók rámutattak, hogy a hatás egy része **statisztikai jelenség** is lehet, és hogy szinte **mindenki** hajlamos kissé átlag felettinek hinni magát.\n\nA tanulság nem az, hogy másokat lebutázzunk, hanem hogy **egy új területen mi magunk** is könnyen túlbecsülhetjük a tudásunkat.'
        },
        {
          title: 'További torzítások, amelyek az ítéletünket befolyásolják',
          text: '- **Vakfolt-torzítás:** másoknál könnyen észrevesszük a torzításokat, magunknál alig. („Én tárgyilagos vagyok, ők elfogultak.”)\n- **Utólagos bölcsesség:** utólag úgy érezzük, „előre tudtuk”, hogy így lesz.\n- **Túlzott magabiztosság:** ha 90%-ban biztosak vagyunk valamiben, sokszor jóval ritkábban van igazunk.\n- **Elsüllyedt költség:** „Már annyi pénzt beletettem, nem hagyhatom abba” – pedig a döntésnek a jövőről kellene szólnia.\n- **Csordahatás:** ha sokan hisznek valamiben, mi is hajlamosabbak vagyunk elhinni.'
        },
        {
          title: 'Mit tehetünk?',
          text: '- **Keress ellenpéldát:** mi bizonyítaná, hogy tévedek?\n- **Kérdezz meg valakit, aki nem ért egyet** – és hallgasd meg tényleg.\n- **Mondd ki számmal**, mennyire vagy biztos („70%-ban”), és később nézd meg, igazad lett-e. Ezt **kalibrációnak** hívják.\n- **Aludj rá:** a fáradt, sietős, dühös döntések a legtorzabbak.\n- **Mondd ki bátran: „Lehet, hogy tévedtem.”** Ez nem gyengeség, hanem a gondolkodó ember ismertetőjele.'
        }
      ],
      quiz: [
        { q: 'Wason 2–4–6 feladatában mi vezetett a helyes szabályhoz?', options: ['Olyan számhármasok mondása, amelyek a saját sejtést alátámasztják', 'Minél több páros szám kipróbálása', 'Olyan számhármasok mondása, amelyek a saját sejtést cáfolhatják', 'A feladat kihagyása'], answer: 2, explain: 'Aki cáfolni próbálta a sejtését, hamarabb rájött, hogy a szabály csak „három növekvő szám”.' },
        { q: 'Mit mutatott ki valójában Dunning és Kruger 1999-es kutatása?', options: ['A leggyengébben teljesítők jelentősen túlbecsülték magukat', 'Hogy az okos emberek mindig bizonytalanok, a buták mindig magabiztosak', 'Hogy mindenki pontosan becsüli a saját tudását', 'Hogy a magabiztosság a tudás biztos jele'], answer: 0, explain: 'A gyenge teljesítők túlbecsülték magukat; a népszerű „butaság csúcsa” görbe nem az eredeti kutatásból való.' },
        { q: 'Mi a vakfolt-torzítás?', options: ['Ha nem látunk jól sötétben, az autóban', 'Ha a régi dolgokat jobbnak gondoljuk', 'Ha mindig az elsőként hallott információra emlékszünk a legjobban', 'Másoknál könnyebben látjuk a torzítást, mint magunknál'], answer: 3, explain: 'A saját elfogultságunk a legnehezebben látható.' }
      ]
    },
    /* ------------------------------------------------------------------ 9 */
    {
      id: 'jo-kerdesek',
      title: 'Jó kérdések feltevése',
      level: 1, minutes: 12,
      summary: 'Tisztázó, bizonyítékkereső, alternatívát és következményt firtató kérdések; vezető és csapdakérdések – és hogyan kérdezz egy MI-csevegőtől.',
      tags: ['kérdezés', 'szókratészi kérdezés', 'tisztázó kérdés', 'nyitott kérdés', 'zárt kérdés', 'vezető kérdés', 'csapdakérdés', 'bizonyíték', 'alternatív magyarázat', 'MI-csevegő', 'kíváncsiság'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A kritikus gondolkodás nagy része **kérdezés**. Nem azért, hogy zavarba hozzunk valakit, hanem hogy **jobban megértsük**, mit állít, és mennyire alapos az állítás. Már az ókori görög filozófus, **Szókratész** is kérdésekkel segítette a beszélgetőtársait, hogy végiggondolják, mit is gondolnak valójában.'
        },
        {
          title: 'Öt kérdéstípus, amely szinte mindig beválik',
          text: '1. **Tisztázó:** „Mit értesz pontosan ez alatt?” „Tudnál példát mondani?”\n2. **Bizonyíték:** „Honnan tudjuk ezt?” „Mi a forrás?”\n3. **Alternatíva:** „Mi más magyarázhatja ugyanezt?” „Hogyan látná ezt valaki, aki nem ért egyet?”\n4. **Következmény:** „Ha ez igaz, mi következik még belőle? Azt is látjuk?”\n5. **Mérték:** „Mennyivel? Kihez képest? Hány emberből?”',
          widget: { type: 'parositas', options: { title: 'Melyik kérdés melyik típus?', pairs: [
            ['„Mit értesz pontosan »egészséges« alatt?”', 'Tisztázó kérdés'],
            ['„Melyik kutatás mutatta ki ezt?”', 'Bizonyítékkereső kérdés'],
            ['„Lehet, hogy egészen más okozta a javulást?”', 'Alternatívát kereső kérdés'],
            ['„Ha ez igaz, akkor a többi iskolában is látnunk kellene?”', 'Következményt firtató kérdés'],
            ['„Kétszer annyi – de mihez képest?”', 'Mértéket firtató kérdés']
          ] } }
        },
        {
          title: 'Vigyázz: vezető és csapdakérdések',
          text: '- **Vezető kérdés:** a választ is magában hordozza. „Ugye te is úgy gondolod, hogy ez igazságtalan?” Kérdőívekben az ilyen kérdés torzítja az eredményt.\n- **Csapdakérdés (betöltött kérdés):** olyan feltételezést rejt, amelyet a válaszadó nem fogadott el. „Abbahagytad már a puskázást?” – akár igen, akár nem a válasz, elismered, hogy puskáztál.\n- **Nyitott és zárt kérdés:** a zárt kérdésre igen/nem a válasz („Tetszett?”), a nyitott többet mond („Mi tetszett benne a legjobban?”). Megértéshez a nyitott kérdés jobb, pontos tényhez a zárt.'
        },
        {
          title: 'Kérdezni MI-től',
          text: 'Egy MI-csevegő **mindig magabiztosan válaszol** – akkor is, ha téved. Ezért:\n\n- **Kérj forrást**, és nyisd meg, nézd meg, létezik-e, és tényleg azt írja-e.\n- **Kérdezz rá** a bizonytalanságra: „Mennyire biztos ez? Mi szól ellene?”\n- **Ne vezető kérdést** tegyél fel („Ugye igaz, hogy…?”), mert a csevegők hajlamosak egyetérteni a kérdezővel.\n- Fontos ügyben (egészség, pénz, jog) **mindig ellenőrizd** megbízható forrásból vagy szakembernél.\n\nBővebben: [[#/lecke/mi/felelos-hasznalat|Az MI felelős használata]].'
        }
      ],
      quiz: [
        { q: 'Melyik egy alternatívát kereső kérdés?', options: ['„Pontosan mit értesz ezen a szón?”', '„Mi más magyarázhatja ugyanezt?”', '„Ki írta, és mikor?”', '„Tetszett neked az egész?”'], answer: 1, explain: 'Az alternatív magyarázatok keresése megóv az elhamarkodott ok-okozati következtetéstől.' },
        { q: 'Miért csapdakérdés az, hogy „Abbahagytad már a puskázást?”', options: ['Mert túl hosszú és bonyolult', 'Mert nyitott, kifejtős kérdés, amire nem lehet röviden felelni', 'Mert idegen szót tartalmaz', 'Mert bármelyik válasz elismeri a puskázást'], answer: 3, explain: 'A kérdés olyan feltételezést rejt, amelyet a válaszadó nem fogadott el.' },
        { q: 'Mi a legjobb, amit egy MI-csevegő hivatkozásával tenni lehet?', options: ['Megnyitni, és ellenőrizni, létezik-e, és tényleg azt írja-e', 'Elhinni, mert a gép nem téved', 'Ellenőrzés nélkül bemásolni a dolgozatba', 'Figyelmen kívül hagyni az összes MI-választ, és csak könyvből dolgozni'], answer: 0, explain: 'A csevegők kitalálhatnak forrásokat, ezért mindig ellenőrizni kell.' }
      ]
    },
    /* ------------------------------------------------------------------ 10 */
    {
      id: 'vitakultura',
      title: 'Vitakultúra',
      level: 1, minutes: 14,
      summary: 'Tény, vélemény, érv; a vita célja; hogyan építs fel egy érvet, hogyan cáfolj tisztességesen, és mikor érdemes abbahagyni egy online vitát.',
      tags: ['vita', 'vitakultúra', 'tény', 'vélemény', 'érv', 'állítás', 'indoklás', 'bizonyíték', 'ellenvetés', 'acélember', 'tisztességes vita', 'online vita', 'troll', 'véleményváltoztatás'],
      sections: [
        {
          title: 'Miről lesz szó?',
          text: 'A vita nem veszekedés. Egy jó vitában **két ember együtt próbál közelebb jutni az igazsághoz** – vagy legalább megérteni, miért gondolják másképp. Ehhez szabályok és egy kis gyakorlás kell.'
        },
        {
          title: 'Tény, vélemény, érv',
          text: '- **Tény:** ellenőrizhető állítás. „A Balaton Közép-Európa legnagyobb tava.” (Ellenőrizhető: igaz vagy hamis.)\n- **Vélemény:** értékítélet, ízlés, álláspont. „A Balaton a legszebb tó.” Erről lehet vitatkozni, de bizonyítani nem.\n- **Érv:** egy állítás **indoklással** és lehetőleg **bizonyítékkal**.\n\nGyakori hiba, hogy tényről úgy vitatkozunk, mintha vélemény lenne („szerintem nem igaz” – ilyenkor **utána kell nézni**), vagy véleményt úgy adunk elő, mintha tény lenne.'
        },
        {
          title: 'Hogyan építs fel egy érvet?',
          text: '1. **Állítás:** mit gondolsz? („Az iskolában legyen több testnevelés.”)\n2. **Indoklás:** miért? („Mert a mozgás javítja a koncentrációt.”)\n3. **Bizonyíték:** honnan tudod? (kutatás, adat, példa)\n4. **Ellenvetés kezelése:** mi szól ellene, és mit felelsz rá? („Igaz, hogy kevesebb idő marad más tárgyakra, de…”)\n\nAz az érv a legerősebb, amelyik **előre számol** a lehetséges ellenvetésekkel.'
        },
        {
          title: 'A tisztességes vita szabályai',
          text: '- **A gondolatot támadd, ne az embert.** (Lásd: [[#/lecke/kritikus/ervelesi-hibak|ad hominem]].)\n- **Az „acélember”** a szalmabáb ellentéte: fogalmazd meg a másik álláspontját **a legerősebb formájában** – úgy, hogy ő maga is azt mondja: „Igen, pontosan ezt gondolom.” Csak utána válaszolj.\n- **Hallgasd végig**, ne szakítsd félbe.\n- **Ismerd el**, amiben igaza van: „Ebben egyetértünk.”\n- **Kérdezz**, mielőtt cáfolsz: lehet, hogy félreértetted.\n- **Változtass a véleményeden**, ha jobb érvet hallasz – ez a vita **sikere**, nem a vereséged.'
        },
        {
          title: 'Online viták',
          text: '- Az írott szövegből **hiányzik** a hanglejtés és az arckifejezés: amit viccnek szánsz, sértésnek tűnhet.\n- **Kiragadott képernyőkép** – mindig nézd meg a teljes beszélgetést.\n- **Troll:** aki szándékosan provokál, hogy reakciót váltson ki. Vele nem érdemes vitatkozni: ne etesd.\n- **Nem kell mindenre reagálni.** Egy kommentháborút ritkán „nyer” meg bárki.\n- Ha **bántanak**, zaklatnak: képernyőkép, jelentés a platformon, tiltás, és szólj egy felnőttnek.',
          warn: 'A vita nem jelenti, hogy el kell tűrnöd a sértegetést vagy a zaklatást. Ha valaki fenyeget vagy rendszeresen bánt online, szólj egy felnőttnek; a Kék Vonal (116-111) ingyenesen hívható.'
        }
      ],
      quiz: [
        { q: 'Melyik TÉNYállítás (ellenőrizhető)?', options: ['„A matek a legunalmasabb tantárgy.”', '„Ez a dal túl hangos ahhoz, hogy ebédnél hallgassuk.”', '„Ma reggel 7 órakor 3 °C volt az udvaron.”', '„Ő a legjobb énekes a világon.”'], answer: 2, explain: 'A mért hőmérséklet ellenőrizhető; a többi értékítélet, vélemény.' },
        { q: 'Mit jelent az „acélember” a vitában?', options: ['A másik álláspontját a legerősebb formában fogalmazod meg, arra felelsz', 'Hangosabban és határozottabban beszélsz a másiknál', 'Soha, semmilyen érvre nem változtatsz a véleményeden', 'A másik gyenge pontját emeled ki gúnyosan, nyilvánosan, hogy nevetségessé tedd'], answer: 0, explain: 'A szalmabáb ellentéte: a legerősebb ellenérvvel foglalkozol.' },
        { q: 'Mi a teendő egy szándékosan provokáló trollal?', options: ['Minél hosszabb, részletes, tényekkel alátámasztott választ írni neki', 'Ugyanúgy, keményen visszasértegetni', 'Megosztani a kommentjét mindenhol', 'Nem etetni: nem reagálni, ha kell, jelenteni, letiltani'], answer: 3, explain: 'A troll a reakcióból él; a figyelem megvonása a leghatékonyabb.' }
      ]
    }
  ]
});
