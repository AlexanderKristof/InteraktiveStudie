/* Tantárgy: Digitális készségek (felnőtt élet – fiataloknak, felnőtteknek, időseknek is)
 * Okostelefon, fájlok és felhő, jelszavak, e-mail, videóhívás, online vásárlás, Ügyfélkapu+ és DÁP, szövegszerkesztés, táblázatkezelés.
 * Interaktív gyakorlók: js/digi-widgets.js (saját oldal: #/digi). A hivatalos ügyintézés részletei: felnott-elet/ugyintezes-online.
 * Állapot: 2026. november. A menük neve programonként és verziónként kicsit eltérhet. */
STUDIE.addSubject({
  id: 'digitalis',
  stage: 'elet',
  title: 'Digitális készségek',
  icon: '🖱️',
  color: '#2b7a9e',
  description: 'Okostelefon, fájlok és felhő, erős jelszó, e-mail, videóhívás, biztonságos online vásárlás, Ügyfélkapu+ és DÁP, Word és Excel alapjai – egyszerűen, lépésről lépésre, időseknek is.',
  intro: 'Ez a tantárgy **mindenkinek** szól: diáknak, aki most írja az első hivatalos e-mailjét, felnőttnek, aki szeretne végre rendet a táblázataiban, és **nagyszülőnek**, aki biztonságosan szeretne videózni az unokáival vagy online intézni az ügyeit.\n\nNem kell hozzá előismeret. Rövid, érthető mondatokkal, **lépésről lépésre** haladunk, és mindent ki is próbálhatsz: a [[#/digi|Digitális gyakorló]] oldalon van egy igazi kis **táblázatkezelő**, egy **e-mail-író** gyakorló, egy **jelszómérő** és egy **„Adathalász vagy valódi?”** kvíz. Ezekkel semmit nem lehet elrontani, és semmi nem megy el az internetre.\n\n**Nagyobb betű kell?** A Beállítások → Megjelenés részben az egész oldal betűméretét nagyíthatod.\n\nA számítógép működéséről az [[#/lecke/informatika/szamitogep|Informatika]], a hivatalos ügyekről a [[#/lecke/felnott-elet/ugyintezes-online|Hivatalos ügyek]], a csalásokról a [[#/lecke/tulelotudas/csalasok|Túlélőtudás]], a mesterséges intelligenciáról az [[#/tantargy/mi|MI]] tantárgy szól bővebben – itt a **gyakorlati használaton** van a hangsúly.',
  lessons: [
    /* ───────────────────────── 1. OKOSTELEFON ───────────────────────── */
    {
      id: 'okostelefon',
      title: 'Okostelefon alapok: beállítások, frissítés, könnyebb használat',
      level: 1, minutes: 12,
      summary: 'Hogyan állítsd be a telefont, hogy kényelmes és biztonságos legyen: képernyőzár, nagyobb betű, frissítés, alkalmazások telepítése, segélyhívás és a kisegítő lehetőségek idősebbeknek.',
      tags: ['okostelefon', 'Android', 'iPhone', 'beállítások', 'frissítés', 'képernyőzár', 'PIN-kód', 'betűméret', 'kisegítő lehetőségek', 'nagyító', 'alkalmazás', 'Google Play', 'App Store', 'SOS', 'segélyhívás', 'idősek'],
      sections: [
        {
          title: 'A két nagy „család”: Android és iPhone',
          text: 'A legtöbb okostelefon kétféle **operációs rendszerrel** működik (ez a telefon „alapprogramja”):\n\n- **Android** – sok gyártó telefonján (Samsung, Xiaomi, Motorola stb.),\n- **iOS** – csak az Apple **iPhone** készülékein.\n\nA kettő nagyon hasonlít: mindkettőn van **Beállítások** (fogaskerék ikon ⚙️), **alkalmazásbolt** és **értesítések**. A menük neve kicsit eltérhet – ha valamit nem találsz, a Beállítások tetején lévő **keresőbe** írd be (például „betűméret”).',
          tip: 'Nem tudod, milyen telefonod van? Nézd meg: Beállítások → **A telefonról** (Android) vagy Beállítások → Általános → **Névjegy** (iPhone).'
        },
        {
          title: 'Képernyőzár: az első és legfontosabb beállítás',
          text: 'A telefonodon ott vannak a fényképeid, üzeneteid, akár a bankod alkalmazása is. Ha elveszted, a **képernyőzár** véd meg.\n\n1. Nyisd meg a **Beállítások**at.\n2. Keresd meg: **Biztonság** / **Képernyőzár** (Android) vagy **Face ID és jelkód** (iPhone).\n3. Állíts be legalább **6 számjegyű PIN-kódot**. A „1234”, „0000” vagy a születési éved könnyen kitalálható!\n4. Ha szeretnéd, kapcsold be az **ujjlenyomatot** vagy az **arcfelismerést** is – így gyorsabb a feloldás, de a PIN marad a tartalék.',
          warn: 'A PIN-kódodat ne írd fel a telefon tokjára vagy egy cetlire a telefon mellé. Ha nehezen jegyzed meg, írd egy füzetbe, amit otthon tartasz.'
        },
        {
          title: 'Nagyobb betű, jobb láthatóság',
          text: 'Nem kell hunyorogni! A telefon szinte minden része nagyítható.\n\n- **Betűméret**: Beállítások → **Kijelző** → **Betűméret** (Android), vagy Beállítások → **Kijelző és fényerő** → **Szövegméret** (iPhone). Itt **félkövér** betűt is kérhetsz.\n- **Kijelző nagyítása**: az ikonok és gombok is nagyobbak lesznek (Android: „Kijelző mérete” / „Képernyőnagyítás”).\n- **Fényerő**: húzd le a képernyő tetejéről a gyorsmenüt, ott egy csúszkával állíthatod.\n- **Sötét mód**: este kíméli a szemet.\n\nA **Kisegítő lehetőségek** menüben (mindkét rendszeren így hívják) még több segítség van:\n\n- **Nagyító**: háromszor koppintva felnagyíthatod a képernyő egy részét,\n- **Felolvasás** (Android: TalkBack, iPhone: VoiceOver): a telefon felolvassa, mi van a képernyőn,\n- **Hallókészülék-támogatás**, feliratok, erősebb rezgés, villogó értesítés.',
          tip: 'Egyszerűsített kezdőképernyő: sok Android telefonon van **„Egyszerű mód”** vagy „Könnyű mód”: kevesebb, de nagyobb ikon. Keresd a Beállítások keresőjében!'
        },
        {
          title: 'Frissítések: miért ne halaszd el?',
          text: 'A gyártók rendszeresen küldenek **frissítéseket**. Ezek nemcsak új funkciókat hoznak, hanem **biztonsági hibákat javítanak** ki, amelyeken keresztül a csalók be tudnának jutni.\n\n- **Rendszerfrissítés**: Beállítások → **Szoftverfrissítés** / Rendszer → Frissítés (Android), Beállítások → Általános → **Szoftverfrissítés** (iPhone).\n- **Alkalmazások frissítése**: a **Google Play Áruházban** vagy az **App Store**-ban.\n- Kapcsold be az **automatikus frissítést**, és hagyd, hogy éjjel, töltés közben, Wi-Fi-n fusson le.\n\nRégi telefonokra egy idő után **már nem jön frissítés**. Ha a telefonod 5–7 évesnél idősebb, és a banki alkalmazás „nem támogatott” üzenetet ír, érdemes lehet újabb készülékre váltani.',
          warn: 'Frissítést csak a telefon **saját Beállításaiból** vagy a hivatalos alkalmazásboltból telepíts. Ha egy weboldal vagy SMS írja, hogy „frissítsd a telefonod ezzel a linkkel”, az csalás.'
        },
        {
          title: 'Alkalmazás telepítése biztonságosan',
          text: 'Alkalmazást (appot) **csak a hivatalos boltból** tölts le: Androidon a **Google Play Áruház**, iPhone-on az **App Store**.\n\nTelepítés előtt nézd meg:\n\n1. **Ki készítette?** A bank appját a bank neve alatt találod – vigyázz a hasonló nevű utánzatokra!\n2. **Hányan töltötték le, milyenek az értékelések?**\n3. **Milyen engedélyeket kér?** Egy zseblámpa appnak nem kell hozzáférés a névjegyeidhez és az SMS-eidhez.\n\nAz engedélyeket később is megnézheted: Beállítások → **Alkalmazások** → az app neve → **Engedélyek**.',
          tip: 'Amit nem használsz, töröld le. Kevesebb app = kevesebb értesítés, több hely, kisebb kockázat.'
        },
        {
          title: 'Vészhelyzetre: SOS és orvosi adatok',
          text: 'A telefon vészhelyzetben életet menthet.\n\n- A **112** segélyhívó zárolt képernyőről, SIM-kártya nélkül is hívható.\n- **SOS-funkció**: sok telefonon a bekapcsológomb többszöri gyors megnyomása segélyhívást indít, és üzenetet küldhet a megadott hozzátartozóknak (Beállítások → **Biztonság és vészhelyzet** / **Vészhelyzeti SOS**).\n- **Orvosi adatok**: megadhatod a vércsoportodat, allergiáidat, gyógyszereidet és egy értesítendő személyt. Ezt a mentős a zárolt képernyőről is láthatja.\n\nA rosszullétek felismeréséről a [[#/lecke/tulelotudas/rosszullet|Rosszullétek felismerése]] lecke szól.'
        }
      ],
      quiz: [
        { q: 'Mi a legfontosabb első beállítás egy új telefonon a biztonság miatt?', options: ['A háttérkép kiválasztása', 'A csengőhang beállítása', 'A képernyőzár (PIN-kód)', 'A sötét mód bekapcsolása'], answer: 2, explain: 'A képernyőzár védi a fényképeidet, üzeneteidet és banki adataidat, ha a telefon elveszik.' },
        { q: 'Melyik a legjobb PIN-kód?', options: ['1234, mert könnyű megjegyezni', 'A születési éved négy számjegye', '0000, mert gyors beírni', 'Egy 6 számjegyű, véletlen szám'], answer: 3, explain: 'A sorozatokat és a születési évet könnyű kitalálni.' },
        { q: 'Miért fontos frissíteni a telefont?', options: ['Mert a frissítés biztonsági hibákat is javít', 'Mert különben lemerül', 'Mert a frissítés a telefon színét is megváltoztatja', 'Nem fontos, csak lassítja a telefont'], answer: 0, explain: 'A frissítések bezárják azokat a réseket, amelyeken keresztül a támadók be tudnának jutni.' },
        { q: 'Honnan biztonságos alkalmazást telepíteni?', options: ['Bármely weboldalról, ha a program ingyenes és sokan letöltötték már', 'Csak a hivatalos alkalmazásboltból (Google Play, App Store)', 'Egy SMS-ben kapott letöltési linkről, ha ismerős', 'Egy ismeretlen feladótól jött e-mail mellékletéből'], answer: 1, explain: 'A hivatalos boltok ellenőrzik az alkalmazásokat; a máshonnan letöltött app gyakran kártevő.' },
        { q: 'Melyik menüben található a nagyító és a felolvasás?', options: ['Kisegítő lehetőségek', 'Hangerő és rezgés', 'Naptár és emlékeztetők', 'Galéria és fotók'], answer: 0, explain: 'A Kisegítő lehetőségek menü Androidon és iPhone-on is a látást, hallást, mozgást segítő beállításokat gyűjti össze.' }
      ]
    },

    /* ───────────────────────── 2. FÁJLOK, FELHŐ, MENTÉS ───────────────────────── */
    {
      id: 'fajlok-felho',
      title: 'Fájlok, mappák, felhő és biztonsági mentés',
      level: 1, minutes: 14,
      summary: 'Mi a fájl és a mappa, mit jelent a kiterjesztés, hogyan tarts rendet, hogyan működik a felhő (Google Drive, iCloud, OneDrive), és hogyan ments, hogy a családi fotók soha ne vesszenek el.',
      tags: ['fájl', 'mappa', 'kiterjesztés', 'PDF', 'JPG', 'DOCX', 'XLSX', 'ZIP', 'letöltések', 'felhő', 'Google Drive', 'iCloud', 'OneDrive', 'biztonsági mentés', '3-2-1 szabály', 'pendrive', 'külső merevlemez', 'megosztás'],
      sections: [
        {
          title: 'Fájl és mappa: mint a papírok és a dossziék',
          text: 'A számítógépen és a telefonon minden adat **fájlokban** van: egy fénykép, egy levél, egy számla, egy dal mind egy-egy fájl.\n\nA fájlokat **mappákba** rendezzük – ahogy a papírokat dossziékba. Egy mappában lehet újabb mappa is (például: Dokumentumok → Számlák → 2026).\n\nA fájl neve után egy pont és pár betű áll: ez a **kiterjesztés**. Ebből tudja a gép, melyik program nyissa meg:\n\n- `.pdf` – nyomtatható dokumentum (számla, nyomtatvány),\n- `.jpg`, `.png`, `.heic` – fénykép, kép,\n- `.docx` – Word-dokumentum (szöveg), `.xlsx` – Excel-táblázat,\n- `.mp4` – videó, `.mp3` – hang,\n- `.zip` – „becsomagolt” fájlok egyben (például sok fénykép),\n- `.exe` – **program** Windowson: ilyet csak megbízható helyről indíts el!',
          warn: 'Ha egy e-mailben „szamla.pdf.exe” vagy hasonló, kettős kiterjesztésű fájl érkezik, **ne nyisd meg**: ez programnak álcázott kártevő.',
          widget: { type: 'parositas', options: { title: 'Melyik kiterjesztés mit jelent?', pairs: [['.pdf', 'Nyomtatható dokumentum, például számla'], ['.jpg', 'Fénykép'], ['.docx', 'Szövegszerkesztővel írt levél'], ['.xlsx', 'Táblázat'], ['.mp4', 'Videó'], ['.zip', 'Sok fájl egy csomagban'], ['.exe', 'Windows-program – csak megbízható helyről!']] } }
        },
        {
          title: 'Hová kerülnek a letöltött fájlok?',
          text: 'A legtöbben itt akadnak el: „letöltöttem, de nem találom”.\n\n- **Számítógépen**: a böngészőből letöltött fájlok a **Letöltések** mappába kerülnek. A Fájlkezelőben (Windows) vagy a Finderben (Mac) a bal oldalon találod.\n- **Androidon**: a **Fájlok** (vagy „Saját fájlok”) alkalmazásban, a **Letöltések** alatt.\n- **iPhone-on**: a **Fájlok** alkalmazásban, a „Letöltések” mappában.\n- A **fényképek** a telefonon a **Galéria** vagy **Fotók** alkalmazásban vannak.\n\nKeresni is lehet: a Fájlkezelő keresőjébe írd be a fájl nevének egy részét (például „szamla”).',
          tip: 'Fontos fájlt **nevezz át** beszédes névre azonnal: a „IMG_20261128_140233.jpg” helyett „Tavaszi kirándulás – Balaton.jpg”, a „document(3).pdf” helyett „Villanyszámla 2026-11.pdf”.'
        },
        {
          title: 'Rend a gépen: egyszerű mappaszerkezet',
          text: 'Nem kell bonyolult rendszer. Egy jól bevált minta:\n\n- **Dokumentumok** → Számlák → 2026 · Egészség · Hivatalos ügyek · Garancia\n- **Képek** → 2026 → 2026-07 Nyaralás\n- **Letöltések**: ez csak átmeneti hely – amit megtartasz, tedd át a jó mappába, a többit töröld.\n\nAlapműveletek (Windows):\n\n- **Új mappa**: jobb egérgomb → Új → Mappa.\n- **Átnevezés**: jobb egérgomb → Átnevezés (vagy F2).\n- **Másolás és beillesztés**: Ctrl+C, majd Ctrl+V. **Áthelyezés**: húzd át egérrel a másik mappába.\n- **Törlés**: Delete. A törölt fájl a **Lomtárba** kerül – onnan még visszaállíthatod.',
          tip: 'A dátumot a fájlnévben írd **év-hónap-nap** sorrendben (2026-11-28): így a fájlok maguktól időrendbe rendeződnek.'
        },
        {
          title: 'Mi a „felhő”?',
          text: 'A **felhő** egyszerűen azt jelenti: a fájljaid **egy cég távoli számítógépén** (szerverén) is tárolódnak, és az interneten keresztül bárhonnan elérheted őket – telefonról, gépről, akár egy új készülékről is.\n\nA legismertebbek:\n\n- **Google Drive** és **Google Fotók** – ingyen **15 GB**, amin a Gmail és a Google Fotók is osztozik,\n- **iCloud** (Apple) – ingyen **5 GB**,\n- **OneDrive** (Microsoft) – ingyen **5 GB**.\n\nTöbb hely havidíjért vásárolható. A fényképek gyorsan megtöltik az ingyenes helyet: egy telefonnal készült fotó általában néhány megabájt, vagyis 15 GB-ba nagyjából néhány ezer fénykép fér.',
          tip: 'Ha a telefon fotói automatikusan a felhőbe mentődnek („biztonsági mentés és szinkronizálás”), egy elveszett vagy összetört telefonnal **nem vesznek el** a családi képek.'
        },
        {
          title: 'Megosztás a felhőből',
          text: 'A felhőből egy **linket** küldhetsz a családnak, és ők megnézhetik a képeket – nem kell mindet e-mailben csatolni.\n\n1. A Google Drive-ban vagy Fotókban jelöld ki a fájlt vagy albumot.\n2. Válaszd a **Megosztás** gombot.\n3. Add meg a címzett e-mail-címét, **vagy** kérj egy linket.\n4. Állítsd be, hogy a másik csak **megtekinthesse**, vagy **szerkeszthesse** is.\n\nA „**bárki, aki ismeri a linket**” beállítás kényelmes, de akkor tényleg bárki megnézheti, akihez a link eljut.',
          warn: 'Személyes iratokat (személyi igazolvány, orvosi lelet, bankszámlakivonat) **ne** ossz meg „bárki, aki ismeri a linket” beállítással.'
        },
        {
          title: 'Biztonsági mentés: a 3-2-1 szabály',
          text: 'Egy telefon elveszhet, egy gép elromolhat, egy zsarolóvírus titkosíthatja a fájlokat. A **biztonsági mentés** (backup) azt jelenti, hogy a fontos fájljaidról **másolat** van máshol is.\n\nA bevált **3-2-1 szabály**:\n\n- **3** példány legyen a fontos adatokról,\n- **2** különböző eszközön (például a gépen és egy külső merevlemezen),\n- **1** másik helyen (például a felhőben, vagy a gyerekednél egy pendrive-on).\n\nMit ments mindenképp? **Családi fotók és videók**, hivatalos iratok másolata, szerződések, számlák és garanciajegyek, jelszókezelő vészhelyzeti kódjai.\n\nA szabályról és a kártevőkről bővebben: [[#/lecke/informatika/adatbiztonsag|Adatbiztonság]]. Mit meddig érdemes megőrizni: [[#/lecke/tulelotudas/papirmunka|Papírmunka és határidők]].',
          tip: 'Állíts be egy **naptári emlékeztetőt** havonta egyszer: „mentés a külső lemezre”. És néha nézd meg, hogy a mentett fájlok tényleg megnyílnak-e!'
        }
      ],
      quiz: [
        { q: 'Mit jelent egy fájlnév végén a „.pdf”?', options: ['Hogy a fájl vírusos', 'Hogy a fájl nyomtatható dokumentum', 'Hogy a fájl tömörített, több fájlt tartalmazó csomag', 'Hogy a fájl törölve van'], answer: 1, explain: 'A .pdf kiterjesztés nyomtatható dokumentumot jelöl, például számlát vagy nyomtatványt.' },
        { q: 'Hová kerül általában a böngészőből letöltött fájl a számítógépen?', options: ['A Lomtárba', 'A Dokumentumok mappába', 'A Letöltések mappába', 'A nyomtatóba'], answer: 2, explain: 'A böngészők alapértelmezés szerint a Letöltések mappába mentenek.' },
        { q: 'Mit jelent a 3-2-1 mentési szabály?', options: ['3 jelszó, 2 fiók, 1 e-mail', '3 példány, 2 eszközön, 1 másik helyen', '3 naponta mentés, 2 jelszóval, 1 felhőben', '3 fotó, 2 videó, 1 album'], answer: 1, explain: 'Így egy eszköz elvesztése vagy egy betörés sem viszi el az összes adatot.' },
        { q: 'E-mailben érkezik egy „szamla.pdf.exe” nevű melléklet. Mi a helyes teendő?', options: ['Megnyitni, hiszen ez egy fontos számla', 'Továbbküldeni a családnak is, hátha ők tudják, mi ez a számla', 'Nem megnyitni: programnak álcázott kártevő lehet', 'Kinyomtatni, és később nyugodtan megnézni'], answer: 2, explain: 'A kettős kiterjesztésű, .exe végű fájl program, nem dokumentum – tipikus kártevő-trükk.' },
        { q: 'Mennyi ingyenes tárhelyet ad a Google (Drive, Gmail, Fotók együtt)?', options: ['15 GB', '1 GB', '100 GB', 'Korlátlant'], answer: 0, explain: 'A 15 GB-on a Google Drive, a Gmail és a Google Fotók osztozik.' }
      ]
    },

    /* ───────────────────────── 3. JELSZAVAK ───────────────────────── */
    {
      id: 'jelszavak',
      widgets: [{ type: 'digi-jelszo' }],
      title: 'Jelszavak és kétlépcsős azonosítás',
      level: 1, minutes: 13,
      summary: 'Milyen a jó jelszó, hogyan jegyezd meg a sokat (jelmondat, jelszókezelő), mi a kétlépcsős azonosítás és az azonosítókulcs (passkey), és mit tegyél, ha feltörték a fiókodat.',
      tags: ['jelszó', 'jelmondat', 'jelszókezelő', 'kétlépcsős azonosítás', '2FA', 'hitelesítő alkalmazás', 'authenticator', 'SMS-kód', 'passkey', 'azonosítókulcs', 'feltört fiók', 'adatszivárgás', 'helyreállító kód'],
      sections: [
        {
          title: 'Miért kell jó jelszó?',
          text: 'A jelszó a digitális **lakáskulcsod**. Ha valaki megszerzi, beléphet az e-mailedbe, a közösségi oldaladra, és onnan a nevedben csalhat a barátaidtól, vagy új jelszót kérhet más fiókjaidhoz is.\n\nA támadók ritkán „kitalálják” a jelszót. Inkább:\n\n- **gépi próbálgatással** másodpercenként milliárdnyi lehetőséget kipróbálnak,\n- a **leggyakoribb jelszavak listáját** próbálják végig (`123456`, `jelszo`, `qwertz`),\n- egy feltört oldalról ellopott jelszavaidat **más oldalakon is kipróbálják**.\n\nEzért a jó jelszó **hosszú**, **kitalálhatatlan** és **minden oldalon más**.'
        },
        {
          title: 'A jelmondat: hosszú, de könnyen megjegyezhető',
          text: 'A legkönnyebb erős jelszó a **jelmondat**: 4–5 **véletlenszerű** szó egymás után, például:\n\n`Lila-zsiráf-kávét-főz-hétfőn`\n\nKönnyű elképzelni (és ezért megjegyezni), de egy gépnek nagyon sokáig tartana kitalálni. **A hossz többet ér a bonyolultságnál**: a 25 karakteres jelmondat sokkal erősebb, mint a 8 karakteres „Ab3$x!9q”.\n\n**Kerüld:**\n\n- a neved, a háziállatod, a gyereked nevét, születési dátumot, évszámot,\n- a billentyűzet-sorokat (`qwertz`, `asdfgh`) és sorozatokat (`123456`),\n- egy ismert szó „átírását” (`J3lsz0!`) – a támadók ezt is ismerik,\n- ugyanazt a jelszót több helyen.\n\nPróbáld ki lent a **jelszómérőt**: helyben számol, semmit nem küld el.',
          warn: 'A valódi jelszavadat soha ne írd be semmilyen „jelszóerősség-ellenőrző” weboldalra. Itt is csak egy hasonló **próbajelszót** használj.'
        },
        {
          title: 'Jelszókezelő: egy kulcs a kulcsokhoz',
          text: 'Senki nem tud fejben tartani 30 különböző, erős jelszót. Erre való a **jelszókezelő**: egy program, amely titkosítva tárolja a jelszavaidat, és belépéskor kitölti őket. Neked csak **egy erős mesterjelszót** kell megjegyezned.\n\n- A böngészők és a telefonok beépített jelszókezelője (például a Google Jelszókezelő vagy az Apple Jelszavak) kezdésnek jó.\n- Vannak külön programok is, ingyenes és fizetős változatban.\n\nHa nem szeretnél programot: írd fel a jelszavakat egy **füzetbe**, amit **otthon**, biztos helyen tartasz – ez is biztonságosabb, mint mindenhol ugyanazt használni. De a füzetet ne vidd magaddal, és ne tárold a géped mellett.',
          tip: 'A legfontosabb az **e-mail-fiókod** jelszava: ezen keresztül minden más fiók jelszavát vissza lehet állítani. Ez legyen a legerősebb, és sehol máshol ne használd!'
        },
        {
          title: 'Kétlépcsős azonosítás: a második zár',
          text: 'A **kétlépcsős** (kétfaktoros, angolul **2FA**) azonosításnál a jelszó mellé még egy bizonyíték kell. Így ha a jelszót el is lopják, a csaló **nem tud belépni**.\n\nA második lépés lehet:\n\n- egy **hitelesítő alkalmazás** (például Google vagy Microsoft Authenticator) **30 másodpercig érvényes** kódja – ez a biztonságosabb,\n- egy **SMS-ben** kapott kód,\n- egy értesítés a telefonodon („Te próbálsz belépni? Igen / Nem”),\n- ujjlenyomat vagy arcfelismerés.\n\nKapcsold be legalább: az **e-mail-fiókodon**, a **közösségi oldalaidon**, a **banki alkalmazásban** (itt általában kötelező) és az **Ügyfélkapu+**-ban (ott kötelező, lásd az [[#/lecke/digitalis/ugyfelkapu-dap|Ügyfélkapu+ és DÁP]] leckét).',
          warn: 'Az SMS-ben vagy appban kapott kódot **soha senkinek ne mondd meg** – se a „banknak”, se a „rendőrségnek”, se a „futárnak”. Aki elkéri, az csaló: a kód csak a te belépésedhez kell.'
        },
        {
          title: 'Azonosítókulcs (passkey): jelszó nélkül',
          text: 'Egyre több oldal (Google, Apple, Microsoft, webáruházak) kínál **azonosítókulcsot** (angolul **passkey**, magyarul jelkulcsnak is hívják). Ilyenkor nem jelszót írsz be, hanem a **telefonod képernyőzárával** (ujjlenyomat, arc, PIN) igazolod magad.\n\nElőnye: **nem lehet ellopni egy hamis oldalon**, mert a kulcs csak a valódi weboldallal működik, és nincs mit „elárulni”. Ha egy oldal felajánlja, nyugodtan kapcsold be.'
        },
        {
          title: 'Ha feltörték a fiókodat',
          text: 'Jelek: nem tudsz belépni, a barátaid furcsa üzenetet kaptak tőled, értesítést kapsz ismeretlen belépésről.\n\n1. **Változtasd meg a jelszót** azonnal (ha még be tudsz lépni), és jelentkeztess ki minden más eszközt („Kijelentkezés mindenhonnan”).\n2. Ha nem tudsz belépni: használd a szolgáltató **fiók-helyreállítás** oldalát (a hivatalos oldalt magad írd be!).\n3. **Kapcsold be a kétlépcsős azonosítást**.\n4. Változtasd meg a jelszót **mindenhol, ahol ugyanazt használtad**.\n5. **Szólj az ismerőseidnek**, hogy ne higgyenek a nevedben érkező pénzkérésnek.\n6. Ha a bankod is érintett lehet, **azonnal hívd** a bankot.\n\nA részletes vészforgatókönyv: [[#/lecke/tulelotudas/atvertek|Ha mégis átvertek]].',
          tip: 'A kétlépcsős azonosítás bekapcsolásakor kapott **helyreállító (tartalék) kódokat** nyomtasd ki vagy írd le, és tedd el a fontos papírok közé. Ha elveszik a telefonod, ezekkel jutsz vissza.'
        }
      ],
      quiz: [
        { q: 'Melyik a legerősebb jelszó?', options: ['Kati1965', 'jelszojelszojelszojelszo123', 'J3lsz0!', 'Kerti-törpe-pizzát-süt-este'], answer: 3, explain: 'A hosszú, véletlen szavakból álló jelmondat a legerősebb; a többiben név, évszám, billentyűsor vagy átírt gyakori szó van.' },
        { q: 'Mi a kétlépcsős azonosítás lényege?', options: ['Két különböző jelszót kell beírni egymás után, ugyanazon a belépési oldalon', 'A jelszó mellé egy második bizonyíték is kell (pl. kód a telefonon)', 'Két különböző e-mail-cím kell a fiók megnyitásához', 'Két ember lép be egyszerre, egymást ellenőrizve'], answer: 1, explain: 'Ha a jelszót el is lopják, a második lépés nélkül nem lehet belépni.' },
        { q: 'Telefonon „a bank biztonsági osztálya” elkéri az SMS-ben most kapott kódot. Mi a helyes teendő?', options: ['Megmondani, hiszen a bank kéri', 'Csak az első három számjegyet megmondani', 'Nem megmondani, letenni, és a kártyán lévő számon hívni a bankot', 'Megkérni, hogy a bank küldje el újra a kódot, és az új kódot lediktálni'], answer: 2, explain: 'A kódot soha senkinek nem szabad megadni; a bank ilyet nem kér.' },
        { q: 'Melyik fiók jelszava a legfontosabb?', options: ['Az e-mail-fióké: azon át a többi jelszó is visszaállítható', 'A közösségi oldalé, mert ott látják a legtöbben, mit posztolsz', 'Egy receptoldalé, mert sokszor használod', 'Mindegyik egyformán lényegtelen, nem számít'], answer: 0, explain: 'Aki az e-mailedet megszerzi, új jelszót kérhet szinte minden más fiókodhoz.' },
        { q: 'Mi a jelszókezelő?', options: ['Egy füzet, amelybe minden jelszavadat felírod, és a gép mellett tartod', 'Program, ami titkosítva tárolja a jelszavaidat egy mesterjelszóval', 'A bank telefonos ügyfélszolgálata, ahol jelszót kérsz', 'Egy jelszavakat lopó vírus a számítógépen'], answer: 1, explain: 'A jelszókezelővel minden oldalon más, erős jelszót használhatsz.' }
      ]
    },

    /* ───────────────────────── 4. E-MAIL ───────────────────────── */
    {
      id: 'email',
      widgets: [{ type: 'digi-email' }],
      title: 'E-mail: címzett, másolat, melléklet, udvarias levél',
      level: 1, minutes: 14,
      summary: 'Hogyan írj és küldj e-mailt: címzett, másolat és titkos másolat, beszédes tárgy, melléklet csatolása, udvarias hivatalos levél, válasz és továbbítás, és mit kezdj a kéretlen levelekkel (spam).',
      tags: ['e-mail', 'Gmail', 'Outlook', 'címzett', 'másolat', 'Cc', 'titkos másolat', 'Bcc', 'tárgy', 'melléklet', 'csatolás', 'válasz', 'mindenkinek válasz', 'továbbítás', 'spam', 'levélszemét', 'hivatalos levél', 'netikett'],
      sections: [
        {
          title: 'Az e-mail-cím felépítése',
          text: 'Egy e-mail-cím két részből áll, a kettő között a **@** jel („kukac”):\n\n`kovacs.anna` **@** `pelda.hu`\n\n- az első rész a **felhasználónév**,\n- a második a **szolgáltató** (például gmail.com, freemail.hu, outlook.com, vagy egy cég saját neve).\n\nA címben **nincs szóköz** és **ékezet**. A kis- és nagybetű mindegy. Egyetlen elírt betű miatt is máshová megy (vagy visszapattan) a levél – ezért a címet mindig ellenőrizd!',
          tip: 'Hivatalos ügyekhez, álláskereséshez legyen egy **komoly** e-mail-címed (például vezeteknev.keresztnev@…), ne „cukimuki88@…”.'
        },
        {
          title: 'Címzett, Másolat, Titkos másolat',
          text: 'Az új levél tetején három címmező van:\n\n- **Címzett** (angolul To): akinek a levél **szól**, akitől választ vársz.\n- **Másolat** (Cc): aki **tudjon róla**, de nem neki szól (például a lányod is lássa, hogy elküldted az orvosnak a leletet). A címzettek **látják**, ki kapott még másolatot.\n- **Titkos másolat** (Bcc): a címzettek **nem látják**, hogy ő is megkapta. **Körlevélhez** ezt használd: ha 30 szomszédnak írsz, és mindenki címét a Címzetthez írod, mindenki megkapja mindenki e-mail-címét – ez adatvédelmi hiba is.\n\nA Másolat és a Titkos másolat mező sokszor rejtve van: kattints a Címzett mező mellett a „**Cc/Bcc**” vagy „Másolat” feliratra.',
          warn: 'Ha olyan levelet kapsz, amelyben sok ismeretlen címzett van, és te **„Válasz mindenkinek”**-et nyomsz, a válaszod mindenkihez eljut. Csak akkor használd, ha tényleg mindenkinek szól!'
        },
        {
          title: 'Tárgy, megszólítás, elköszönés',
          text: 'Egy jó levél felépítése:\n\n1. **Tárgy**: rövid, beszédes. Nem „Kérdés”, hanem „Időpontkérés vérnyomásmérésre” vagy „Panasz – 12345 számú rendelés”.\n2. **Megszólítás**: hivatalosan „Tisztelt Hölgyem/Uram!”, „Tisztelt Doktor Úr!”, „Jó napot kívánok!”; ismerősnek „Kedves Anna!”.\n3. **A lényeg** rövid bekezdésekben: ki vagy, mit szeretnél, mi a fontos adat (rendelésszám, időpont, telefonszám).\n4. **Elköszönés**: „Köszönettel:”, „Üdvözlettel:”, „Tisztelettel:”, családnak „Szeretettel:”.\n5. **Aláírás**: a neved, hivatalos levélnél a telefonszámod is.\n\nNe írj **CSUPA NAGYBETŰVEL**: az interneten ez **kiabálásnak** számít, és nehezebb is olvasni. Elküldés előtt olvasd át még egyszer!',
          tip: 'Az önéletrajzot és a motivációs levelet is e-mailben küldöd – erről bővebben: [[#/lecke/felnott-elet/allaskereses|Álláskeresés]].'
        },
        {
          title: 'Melléklet csatolása',
          text: 'A **melléklet** a levélhez csatolt fájl (fénykép, PDF, dokumentum).\n\n1. Kattints a **gemkapocs** 📎 ikonra („Fájl csatolása”).\n2. Keresd meg a fájlt (például a Letöltések vagy a Dokumentumok mappában), és válaszd ki.\n3. Várd meg, amíg a feltöltés befejeződik (a melléklet neve megjelenik a levél alján).\n\nJó tudni:\n\n- Ha a levélben azt írod, „mellékelem”, **tényleg csatold** – sok levelezőprogram figyelmeztet is, ha elfelejted.\n- A nagy fájlokat (sok fénykép, videó) általában **nem lehet** e-mailben küldeni (a határ jellemzően **20–25 MB**). Ilyenkor a levelezőprogram felajánlja a felhőt (Google Drive, OneDrive), vagy küldj **megosztási linket** (lásd a [[#/lecke/digitalis/fajlok-felho|Fájlok és felhő]] leckét).\n- Elküldés előtt nézd meg, **a jó fájlt** csatoltad-e!'
        },
        {
          title: 'Válasz, továbbítás, rendszerezés',
          text: '- **Válasz**: csak a feladónak válaszolsz. Az eredeti levél alatta marad, így látszik, mire felelsz.\n- **Válasz mindenkinek**: a feladónak és az összes többi címzettnek is.\n- **Továbbítás**: a levelet (a mellékletekkel együtt) elküldöd egy harmadik embernek.\n\nTarts rendet: a fontos leveleket tedd **mappába** vagy jelöld meg **címkével** (például „Számlák”, „Egészség”), a feleslegeset töröld vagy archiváld.\n\nA levelezőprogram **keresője** szinte mindent megtalál: írd be a feladó nevét vagy egy szót a levélből.'
        },
        {
          title: 'Kéretlen levél (spam) és csaló levelek',
          text: 'A **spam** (magyarul **levélszemét**) kéretlen, tömegesen küldött levél: reklám, „csodaszer”, „örökség vár önre”. A levelezőprogramok a legtöbbet maguktól a **Spam** / **Levélszemét** mappába teszik.\n\n- **Ne válaszolj** rá, és ne kattints a „leiratkozás” linkre egy gyanús levélben – ezzel csak azt igazolod, hogy él a címed.\n- Jelöld meg **spamként**: így a program tanul belőle.\n- Néha egy fontos levél is a Spam mappába kerül: ha valamit vársz és nem jön meg, nézd meg ott is.\n\nAz **adathalász** levél ennél veszélyesebb: banknak, NAV-nak, futárnak adja ki magát, hogy elkérje az adataidat. Ezekről az [[#/lecke/digitalis/online-vasarlas|Online vásárlás és banki biztonság]] leckében gyakorolhatsz.',
          warn: 'Ismeretlen feladótól érkező mellékletet ne nyiss meg, különösen ha „számla”, „fizetési felszólítás” vagy „csomagértesítő” a neve, és nem vártál ilyet.'
        }
      ],
      quiz: [
        { q: 'Mi a „Titkos másolat” (Bcc) mező lényege?', options: ['A levél titkosítva megy el, csak a címzett tudja elolvasni', 'A többi címzett nem látja, hogy ő is megkapta', 'A címzett nem tudja kinyitni a levelet', 'A levél egy év múlva érkezik meg'], answer: 1, explain: 'Körlevélnél így nem kerül ki mindenki e-mail-címe mindenkihez.' },
        { q: 'Melyik a legjobb tárgy egy háziorvosnak írt levélhez?', options: ['Egészségügyi kérdés a doktor úrnak', '(nincs tárgy)', 'SÜRGŐS!!! VÁLASZOLJON!!!', 'Időpontkérés vérnyomásmérésre'], answer: 3, explain: 'A beszédes tárgyból a címzett már megnyitás előtt tudja, miről van szó.' },
        { q: 'Miért ne írj csupa nagybetűvel?', options: ['Mert neten ez kiabálásnak számít, és nehezebb olvasni', 'Mert akkor a levél egyáltalán nem megy el a címzetthez', 'Mert a nagybetűs levél küldése drágább', 'Mert a nagybetű az e-mailekben tilos és büntetendő'], answer: 0, explain: 'A csupa nagybetűs szöveg udvariatlannak hat és nehezen olvasható.' },
        { q: 'Mit jelent a „Válasz mindenkinek”?', options: ['Csak a feladó kapja meg a választ', 'A válasz a feladónak és az összes címzettnek is elmegy', 'A levél a Spam mappába kerül', 'A válasz a címjegyzékedben szereplő összes ismerősödhöz elmegy'], answer: 1, explain: 'Csak akkor használd, ha a válaszod tényleg mindenkinek szól.' },
        { q: 'Sok fényképet kellene elküldeni, de túl nagyok az e-mailhez. Mi a jó megoldás?', options: ['Feladni, mert nem lehet elküldeni', 'Megosztási linket küldeni a felhőből (pl. Google Drive)', 'Kinyomtatni, és a papírt újra lefotózni', 'Átnevezni őket rövidebb névre, hogy kisebb legyen a fájlméretük'], answer: 1, explain: 'A felhőből megosztott link nem terheli a levelet, és a címzett minden képet megnézhet.' }
      ]
    },

    /* ───────────────────────── 5. VIDEÓHÍVÁS ───────────────────────── */
    {
      id: 'videohivas',
      title: 'Videóhívás a családdal és az ügyintézőkkel',
      level: 1, minutes: 10,
      summary: 'Hogyan indíts és fogadj videóhívást (WhatsApp, Messenger, FaceTime, Teams, Google Meet, Zoom), mire figyelj a kamera, a mikrofon és a fény miatt, és hogyan csatlakozz egy meghívó linkkel egy megbeszéléshez.',
      tags: ['videóhívás', 'WhatsApp', 'Messenger', 'FaceTime', 'Teams', 'Google Meet', 'Zoom', 'kamera', 'mikrofon', 'némítás', 'meghívó link', 'Wi-Fi', 'mobilinternet', 'képernyőmegosztás', 'távsegítség'],
      sections: [
        {
          title: 'Melyik programot válasszam?',
          text: 'A videóhíváshoz mindkét félnek **ugyanaz** a program kell. A legelterjedtebbek:\n\n- **WhatsApp** és **Messenger**: családi, baráti hívásokhoz; a telefonszám (WhatsApp) vagy a Facebook-ismerős (Messenger) alapján hívsz.\n- **FaceTime**: csak Apple-eszközök (iPhone, iPad, Mac) között.\n- **Microsoft Teams**, **Google Meet**, **Zoom**: munkahelyi, iskolai megbeszélésekhez, orvosi konzultációhoz, ügyintézéshez – általában egy **meghívó linkkel** csatlakozol, sokszor regisztráció nélkül is.\n\nA család megegyezhet egy programban – így mindenki mindig tudja, hol kell felvenni a hívást.',
          tip: 'Egy unoka vagy szomszéd segítségével egyszer próbáljátok ki együtt, „élesben”: hívjátok fel egymást a szoba két végéből. Utána már magabiztosan megy.'
        },
        {
          title: 'Hívás indítása és fogadása',
          text: '**Indítás (például WhatsAppon):**\n\n1. Nyisd meg a beszélgetést azzal, akit hívni szeretnél.\n2. Koppints a **kamera** 📹 ikonra (a telefonkagyló ikon csak hanghívás).\n3. Várd meg, amíg felveszi.\n\n**Fogadás:** a telefon csörög, és megjelenik a hívó neve. Koppints a **zöld** gombra (vagy húzd el felfelé). A **piros** gomb elutasítja vagy befejezi a hívást.\n\nHívás közben a képernyőn:\n\n- 🎤 **mikrofon** – áthúzva: a másik nem hall téged (**némítva** vagy),\n- 📹 **kamera** – áthúzva: a másik nem lát téged,\n- 🔄 **kameraváltás**: az elülső (szelfi) és a hátsó kamera között – így megmutathatod a kertet vagy az unokának a tortát.'
        },
        {
          title: 'Jó kép és jó hang',
          text: '- **Fény elölről**: ülj szemben az ablakkal, ne háttal – különben csak egy sötét sziluett látszik.\n- **Kamera szemmagasságban**: tedd a telefont egy könyvkupacra vagy tartóra, így nem „alulról” látnak.\n- **Csend**: kapcsold ki a tévét, rádiót. Egy fülhallgató vagy headset sokat javít, ha nagyothallasz.\n- **Internet**: a **Wi-Fi** a legjobb. Mobilinternettel is megy, de egy hosszú videóhívás sok adatot fogyaszt.\n- Ha akadozik a kép: kapcsold ki a saját kamerádat egy időre, vagy menj közelebb a routerhez.',
          tip: 'A feliratozás is segíthet: a Teams, a Google Meet és sok telefon a beszédet élőben feliratozni tudja (a hívás menüjében: „Feliratok”).'
        },
        {
          title: 'Csatlakozás meghívó linkkel',
          text: 'Orvosi, iskolai vagy munkahelyi megbeszélésre gyakran egy **linket** kapsz e-mailben vagy SMS-ben (például „Csatlakozás a Teams-értekezlethez”).\n\n1. Néhány perccel előbb kattints a linkre.\n2. A telefon felajánlja, hogy letöltsd az alkalmazást – számítógépen sokszor **a böngészőben** is mehet („Folytatás ebben a böngészőben”).\n3. Írd be a **neved**, hogy tudják, ki csatlakozott.\n4. **Engedélyezd** a kamerát és a mikrofont, amikor a program kéri.\n5. Sokszor egy „**várakozóterembe**” kerülsz: a szervező enged be.\n\nTöbb emberes megbeszélésen, amikor nem te beszélsz, **némítsd a mikrofonod** – így nem hallatszik be a háttérzaj.',
          warn: 'Ismeretlen ember „videóhívásos ellenőrzésre” vagy „segítségre” hivatkozva kérheti, hogy **oszd meg a képernyődet** vagy telepíts egy **távsegítő** programot. Ezt csak olyannak engedd meg, akit személyesen ismersz és akit **te** hívtál – a csalók így látják a banki adataidat.'
        },
        {
          title: 'Biztonság és illem',
          text: '- Csak **ismerős** hívását vedd fel videóban. Az ismeretlen, külföldi számról érkező videóhívás gyakran csalás vagy zsarolási kísérlet.\n- Ne feledd: amit a kamera lát, azt a másik is látja (és rögzítheti). Nézd meg, mi van mögötted!\n- Egy ismerős arca és hangja is **hamisítható** lehet (deepfake) – ha valaki videóban váratlanul **pénzt kér**, tedd le, és hívd vissza a régi, ismert számán. Erről bővebben: [[#/lecke/mi/felelos-hasznalat|Felelős MI-használat]].'
        }
      ],
      quiz: [
        { q: 'Mit jelent, ha a mikrofon ikon át van húzva hívás közben?', options: ['A másik nem hall téged (némítva vagy)', 'Lemerült a telefon akkumulátora', 'A másik nem lát téged (a kamera ki van kapcsolva)', 'A hívás véget ért, bontottak'], answer: 0, explain: 'Az áthúzott mikrofon a némítást jelzi; koppints rá, hogy újra halljanak.' },
        { q: 'Hogyan ülj le, hogy jól lássanak a videóhívásban?', options: ['Háttal az ablaknak', 'Szemben az ablakkal, a fény elölről érjen', 'Teljes sötétben', 'A telefont az asztalra fektetve, felfelé nézve'], answer: 1, explain: 'Ha a fény hátulról jön, csak egy sötét alakot látnak.' },
        { q: 'Melyik program használható csak Apple-eszközök között?', options: ['WhatsApp', 'Zoom', 'FaceTime', 'Google Meet'], answer: 2, explain: 'A FaceTime az Apple saját videóhívó szolgáltatása.' },
        { q: 'Egy ismeretlen hívó azt kéri, hogy telepítsenek távsegítő programot és osszák meg a képernyőt. Mi a helyes teendő?', options: ['Megtenni, ha udvarias és segítőkész', 'Letenni: ez csalás lehet, így látná a banki adatokat', 'Megosztani, de csak 5 percre, és közben végig figyelni, mit csinál', 'A gyorsaság kedvéért a jelszót is megadni neki'], answer: 1, explain: 'Távsegítséget csak olyannak engedj, akit személyesen ismersz, és akit te hívtál.' },
        { q: 'Mit illik tenni egy több emberes online megbeszélésen, amikor valaki éppen nem beszél?', options: ['Kikapcsolni a telefont', 'Némítani a mikrofont', 'Bekapcsolni a tévét', 'Többször ki- és belépni'], answer: 1, explain: 'Így nem hallatszik be a háttérzaj a többieknek.' }
      ]
    },

    /* ───────────────────────── 6. ONLINE VÁSÁRLÁS, BANK ───────────────────────── */
    {
      id: 'online-vasarlas',
      widgets: [{ type: 'digi-adathalasz' }],
      title: 'Online vásárlás és banki biztonság',
      level: 1, minutes: 15,
      summary: 'Hogyan ismerd fel a megbízható webáruházat, hogyan fizess biztonságosan kártyával, mit jelent a vásárlás jóváhagyása a banki appban, és hogyan szúrd ki az adathalász e-mailt és SMS-t – 14 gyakorló helyzettel.',
      tags: ['online vásárlás', 'webáruház', 'webshop', 'bankkártya', 'netbank', 'banki alkalmazás', 'erős ügyfél-hitelesítés', 'vásárlás jóváhagyása', 'virtuális kártya', 'https', 'adathalászat', 'SMS', 'csalás', 'elállás', '14 nap', 'kártyaletiltás'],
      sections: [
        {
          title: 'Megbízható-e a webáruház?',
          text: 'Mielőtt egy ismeretlen webáruházban vásárolsz, nézd meg:\n\n1. **Van-e elérhetőség?** Cégnév, cím, adószám, telefonszám az „Impresszum” vagy „Kapcsolat” oldalon. Ha csak egy e-mail-cím van, legyél óvatos.\n2. **Mennyire „túl jó” az ár?** Ha egy márkás termék a szokásos ár harmadáért kapható, az nagy valószínűséggel csalás.\n3. **Mit írnak róla mások?** Keress rá a bolt nevére és arra, hogy „vélemény”.\n4. **Mióta létezik?** Az egészen új, furcsa nevű oldalak (sok kötőjel, idegen végződés) gyanúsak.\n5. **Lehet-e utánvéttel** fizetni vagy átvenni a csomagot? Ez csökkenti a kockázatot.\n\nA címsorban lévő **lakat** 🔒 (https) csak annyit jelent, hogy a kapcsolat **titkosított** – **azt nem**, hogy a bolt becsületes. Csaló oldalakon is van lakat!',
          tip: 'Az EU-ban az interneten vásárolt terméktől általában **14 napon belül indoklás nélkül elállhatsz**. Ezekről a jogaidról: [[#/lecke/penz-mindennap/fogyasztovedelem|Fogyasztói jogaid]].'
        },
        {
          title: 'Fizetés kártyával: a jóváhagyás',
          text: 'Interneten fizetéskor a kártyaszámot, a lejárati dátumot, a nevet és a kártya hátoldalán lévő **3 jegyű biztonsági kódot (CVC/CVV)** kell megadnod.\n\nUtána a bankod általában **jóváhagyást kér** (ez az „**erős ügyfél-hitelesítés**”): értesítés jön a **banki alkalmazásodba**, vagy egy **SMS-kód**.\n\n**A legfontosabb szabály:** jóváhagyás előtt **olvasd el**, mit hagysz jóvá!\n\n- Annyi-e az **összeg**, amennyit fizetni akarsz?\n- Annak a **boltnak** a neve szerepel-e, ahol vásárolsz?\n- Tényleg **fizetés**t hagysz jóvá, vagy valami mást (például egy új eszköz, egy „digitális kártya” hozzáadását)?\n\nHa nem te kezdeményezted a fizetést, **ne hagyd jóvá**, és hívd a bankot.',
          warn: 'Pénz **fogadásához** (például ha eladtál valamit) soha nem kell megadnod a kártyaszámot, a lejáratot és a CVC-kódot, és nem kell semmit jóváhagynod a banki appban. Aki ezt kéri, csaló.'
        },
        {
          title: 'Biztonságosabb fizetési szokások',
          text: '- **Virtuális kártya**: sok bank appjában létrehozhatsz külön, csak internetes vásárlásra szánt kártyát, kisebb kerettel.\n- **Napi limit**: a banki appban beállíthatod, hogy online naponta legfeljebb mennyit lehessen költeni.\n- **Értesítések**: kapcsold be, hogy minden kártyás fizetésről értesítést kapj – így azonnal észreveszed, ha valami gyanús.\n- **Ne mentsd el** a kártyaadatokat ismeretlen webáruházban.\n- **Nyilvános Wi-Fi-n** (kávézó, pályaudvar) ne intézz banki ügyeket; ilyenkor inkább a mobilinternetet használd.\n- A **netbankot** mindig úgy nyisd meg, hogy **magad írod be** a címét, vagy a hivatalos appot használod – ne e-mailben, SMS-ben kapott linkről.\n\nA bankszámláról és a kártyákról bővebben: [[#/lecke/penz-mindennap/szamlak-kartyak|Bankszámla, kártyák, fintech]].'
        },
        {
          title: 'Az adathalász üzenet árulkodó jelei',
          text: 'Az **adathalász** (angolul phishing) üzenet egy ismert cégnek vagy hivatalnak adja ki magát, hogy megszerezze a jelszavadat, a kártyaadatodat vagy egy kódot.\n\nGyanús, ha az üzenet:\n\n- **váratlan**, és **sürget** vagy **fenyeget** („24 órán belül letiltjuk!”),\n- **kis összeget** kér egy linken („299 Ft vámdíj”, „szállítási díj”),\n- **nyereményt** ígér egy játékon, amin nem is indultál,\n- **jelszót, PIN-t, kártyaadatot vagy SMS-kódot** kér,\n- furcsa **feladótól** jön, vagy a **link címe** csak hasonlít a valódira (`dunabank-ugyfel.net` a `dunabank.hu` helyett),\n- „új számról” ír egy családtag, aki pénzt kér, és **nem lehet felhívni**.\n\nA valódi cégek és hivatalok **soha nem kérnek** jelszót, PIN-kódot vagy SMS-kódot e-mailben, SMS-ben vagy telefonon.\n\nGyakorold lent a **14 helyzettel**! Még több csalási trükk: [[#/lecke/tulelotudas/csalasok|Csalások és átverések felismerése]].',
          tip: 'Az aranyszabály: **ne a kapott linkre kattints**, hanem magad nyisd meg a bank, a posta vagy a webáruház **hivatalos appját vagy oldalát**, és nézd meg ott, tényleg van-e teendőd.'
        },
        {
          title: 'Ha baj történt',
          text: 'Ha megadtad a kártyaadatodat egy gyanús oldalon, vagy ismeretlen terhelést látsz:\n\n1. **Azonnal hívd a bankodat** – a számot a kártyád hátoldalán vagy a bank hivatalos oldalán találod. Kérd a kártya **letiltását**. Sok banki appban egy gombnyomással is letilthatod (vagy ideiglenesen zárolhatod) a kártyát.\n2. Ha a netbank **jelszavát** is megadtad, változtasd meg.\n3. Tegyél **feljelentést** a rendőrségen.\n4. Mentsd el a bizonyítékokat: képernyőkép az üzenetről, az oldalról, a terhelésről.\n\nMinél gyorsabb vagy, annál nagyobb az esély, hogy a pénzt meg lehet állítani. A teljes teendőlista: [[#/lecke/tulelotudas/atvertek|Ha mégis átvertek: az első órák teendői]].'
        }
      ],
      quiz: [
        { q: 'Mit jelent a lakat (https) a böngésző címsorában?', options: ['Hogy a boltot a hatóság ellenőrizte, és biztosan becsületes, megbízható', 'Hogy a kapcsolat titkosított, de a bolt ettől még lehet csaló', 'Hogy itt a legolcsóbb az ár az interneten', 'Hogy ingyenes a szállítás minden rendelésnél'], answer: 1, explain: 'A lakat csak a titkosított kapcsolatot jelzi; csaló oldalaknak is van ilyen.' },
        { q: 'A banki alkalmazás jóváhagyást kér egy 89 990 Ft-os fizetésre, de a tulajdonos nem vásárolt semmit. Mi a helyes teendő?', options: ['Jóváhagyni, hátha fontos', 'Elutasítani (nem jóváhagyni), és felhívni a bankot', 'Megvárni, hátha magától eltűnik', 'Jóváhagyni, majd utána azonnal felhívni a bankot, hogy visszavonják'], answer: 1, explain: 'Csak olyan fizetést hagyj jóvá, amit te kezdeményeztél, és aminek az összege és a bolt neve stimmel.' },
        { q: 'Valaki online elad egy kabátot. A vevő linket küld, ahol a pénz „fogadásához” meg kellene adni a kártyaszámot és a CVC-kódot. Mi ez?', options: ['Szokásos banki biztonsági eljárás az azonnali utalás fogadásához', 'Csalás: pénz fogadásához nem kell kártyaadat', 'A futárcég kötelező szabálya', 'Adóügyi kötelezettség az eladónak'], answer: 1, explain: 'Pénz fogadásához soha nem kell megadni a kártya adatait.' },
        { q: 'Mi az első teendő, ha valaki megadta a kártyaadatait egy csaló oldalon?', options: ['Várni egy hetet, hátha nem lesz baj', 'Azonnal felhívni a bankot, és letiltatni a kártyát', 'Megváltoztatni az e-mail-fiók jelszavát, és figyelni a számlát', 'Gyári állapotra törölni a telefont'], answer: 1, explain: 'A gyors letiltással megakadályozhatod a további terheléseket.' },
        { q: 'Interneten vásárolt terméktől általában hány napon belül lehet elállni indoklás nélkül az EU-ban?', options: ['3 nap', '14 nap', '60 nap', 'Sehogy'], answer: 1, explain: 'Az elállási jog általában 14 nap a termék átvételétől.' }
      ]
    },

    /* ───────────────────────── 7. ÜGYFÉLKAPU+ ÉS DÁP ───────────────────────── */
    {
      id: 'ugyfelkapu-dap',
      title: 'Ügyfélkapu+ és DÁP a gyakorlatban',
      level: 1, minutes: 12,
      summary: 'Lépésről lépésre: hogyan lépj be az állami oldalakra Ügyfélkapu+-szal vagy a DÁP mobilalkalmazással, hogyan kérj segítséget, és hogyan kerüld el a hivatalnak álcázott csalókat (2026-os állapot).',
      tags: ['Ügyfélkapu+', 'DÁP', 'Digitális Állampolgárság', 'hitelesítő alkalmazás', 'authenticator', 'QR-kód', 'magyarorszag.hu', 'kormányablak', '1818', 'KAÜ', 'eSzemélyi', 'helyreállító kód', 'idősek', 'meghatalmazás'],
      sections: [
        {
          title: 'Miért kell két „kulcs”?',
          text: 'Az állami oldalakra (magyarorszag.hu, NAV, EESZT, kormányablak időpontfoglalás stb.) egyetlen azonosítással lépsz be. **2026-ban** ennek két fő módja van:\n\n- **Ügyfélkapu+**: felhasználónév + jelszó + egy **hitelesítő alkalmazás** (authenticator) által adott, fél percig érvényes **kód**.\n- **DÁP** (Digitális Állampolgárság): egy hivatalos **mobilalkalmazás** – belépéskor a telefonoddal beolvasol egy **QR-kódot**, vagy jóváhagysz egy értesítést.\n\nA régi, **csak jelszavas Ügyfélkapu 2025. január 16-án megszűnt**. Ha valaki szerint „elég a régi jelszó”, az elavult.\n\nHogy mit lehet online intézni (adóbevallás, e-recept, okmányok), azt a [[#/lecke/felnott-elet/ugyintezes-online|Online ügyintézés]] lecke részletezi. Itt a **beállítást és a használatot** gyakoroljuk.'
        },
        {
          title: 'Ügyfélkapu+ beállítása lépésről lépésre',
          text: 'Kell hozzá: a meglévő Ügyfélkapu-felhasználóneved és jelszavad (vagy egy új regisztráció a kormányablakban), és egy **okostelefon**.\n\n1. Telepítsd a telefonodra egy **hitelesítő alkalmazást** a hivatalos alkalmazásboltból (például **Google Authenticator** vagy **Microsoft Authenticator**).\n2. Számítógépen nyisd meg az **ugyfelkapu.gov.hu** oldalt (magad írd be a címet!), és lépj be.\n3. A rendszer felajánlja a kétlépcsős azonosítás bekapcsolását, és megjelenít egy **QR-kódot**.\n4. A hitelesítő alkalmazásban válaszd az „új fiók” / „QR-kód beolvasása” lehetőséget, és olvasd be a kódot a telefon kamerájával.\n5. Írd be a gépen az appban megjelenő **6 jegyű kódot**.\n6. **Mentsd el a helyreállító (visszaállító) kódot**: nyomtasd ki vagy írd le, és tedd a fontos papírok közé.\n\nEzután minden belépésnél: felhasználónév → jelszó → a hitelesítő app aktuális kódja.',
          tip: 'A kód **fél percenként** változik. Ha „hibás kód” üzenetet kapsz, várd meg a következőt, és azt írd be gyorsan. Ha mindig hibás, nézd meg, jól jár-e a telefon órája (Beállítások → Dátum és idő → automatikus).'
        },
        {
          title: 'DÁP: belépés a telefonnal',
          text: 'A **DÁP mobilalkalmazás** (a hivatalos neve: Digitális Állampolgárság) **14 éves kortól** használható.\n\n**Regisztráció:**\n\n- **otthonról**: a telefonnal beolvasod a **chipes** okmányodat (újabb személyi igazolvány vagy útlevél) – ehhez **NFC**-képes telefon kell –, és egy arcképes ellenőrzésen („szelfi”) azonosítod magad,\n- vagy **személyesen** a kormányablakban.\n\nA pontos feltételek (milyen okmány, milyen telefon) a hivatalos **dap.gov.hu** oldalon találhatók.\n\n**Belépés egy állami oldalra:** a gépen a belépésnél válaszd a **DÁP**-ot → a képernyőn megjelenik egy QR-kód → a telefonon nyisd meg a DÁP appot, olvasd be a kódot, és erősítsd meg a **PIN-kódoddal** vagy ujjlenyomattal.\n\nA DÁP-pal dokumentumot is **aláírhatsz elektronikusan**, és 2026 folyamán új szolgáltatásokkal bővült (például azzal, hogy a hozzájárulásoddal megoszthatod bizonyos adataidat egy szolgáltatóval).',
          warn: 'A DÁP-ot is **csak a hivatalos alkalmazásboltból** töltsd le. A DÁP-ban jóváhagyott belépés olyan, mint az aláírásod: **ne hagyj jóvá** olyan belépést, amit nem te kezdeményeztél – és soha ne olvass be QR-kódot valaki más kérésére.'
        },
        {
          title: 'Ha elakadsz: hol kapsz segítséget?',
          text: '- **Kormányablak**: személyesen segítenek a regisztrációban; időpontot a magyarorszag.hu-n vagy telefonon foglalhatsz.\n- **1818** – a Kormányzati Ügyfélvonal, ahol telefonon is eligazítanak.\n- **Családtag**: segíthet a beállításban, de a **jelszavadat és a kódjaidat ne add át neki** véglegesen – inkább üljetek le együtt, és te írd be.\n- **Meghatalmazás**: ha valaki rendszeresen helyetted intézne ügyeket, erre hivatalos **meghatalmazás** (rendelkezés) létezik – így nem kell a saját belépésedet odaadnod.\n- Sok **könyvtárban** és közösségi házban ingyenes digitális segítséget, tanfolyamot is tartanak.',
          tip: 'Írd fel egy lapra – **jelszó nélkül** –, melyik oldalra hogyan lépsz be (Ügyfélkapu+ vagy DÁP, melyik app), és hol van a helyreállító kód. Ez a „puska” sokat segít, ha ritkán használod.'
        },
        {
          title: 'Hivatalnak álcázott csalók',
          text: 'A csalók gyakran a **NAV**, a **kormányablak**, a **rendőrség** vagy a **posta** nevében írnak:\n\n- „Adó-visszatérítés jár, add meg a kártyaadatod!”\n- „Lejárt az Ügyfélkapud, frissítsd ezen a linken!”\n- „Tartozásod van, azonnal fizess!”\n\nJegyezd meg:\n\n- Az állami oldalak címe **.gov.hu** végű (például ugyfelkapu.gov.hu, magyarorszag.hu, nav.gov.hu). Mindig **magad írd be** a címet.\n- A hatóság **soha nem kér** jelszót, hitelesítő kódot vagy kártyaadatot e-mailben, SMS-ben vagy telefonon.\n- A NAV az adó-visszatérítést **magától** utalja.'
        }
      ],
      quiz: [
        { q: 'Mi kell az Ügyfélkapu+ belépéshez a felhasználónév és a jelszó mellé?', options: ['A TAJ-szám a kártyáról', 'Egy hitelesítő app rövid ideig érvényes kódja', 'A bankkártya száma és a hátoldalán lévő CVC-kód', 'Semmi más, elég a jelszó'], answer: 1, explain: 'Az Ügyfélkapu+ kétlépcsős: a jelszó mellé a hitelesítő app kódja kell.' },
        { q: 'Mikor szűnt meg a régi, csak jelszavas Ügyfélkapu?', options: ['2025. január 16-án', '2020. március 15-én', '2026. december 31-én', 'Még működik'], answer: 0, explain: '2025. január 16. óta Ügyfélkapu+ vagy DÁP kell.' },
        { q: 'Hogyan lehet a DÁP-pal belépni egy állami oldalra a számítógépen?', options: ['A DÁP appal beolvasni a képernyőn lévő QR-kódot, és megerősíteni', 'Beírni a TAJ-számot és a születési dátumot', 'Felhívni a kormányablakot, és telefonon megadni a DÁP-ban kapott kódot', 'E-mailben elküldeni a jelszót az oldalnak'], answer: 0, explain: 'A DÁP-os belépés QR-kód beolvasásával és PIN-kódos vagy biometrikus megerősítéssel történik.' },
        { q: 'Mit tegyél az Ügyfélkapu+ beállításakor kapott helyreállító kóddal?', options: ['Jegyezd meg fejben, és töröld ki', 'Nyomtasd ki vagy írd le, és tedd el biztos helyre', 'Küldd el e-mailben az ismerőseidnek', 'Mentsd el fotóként a telefonod galériájába, a többi kép közé'], answer: 1, explain: 'Ha elveszik a telefonod, ezzel tudod visszaállítani a belépést.' },
        { q: 'SMS: „Lejárt az Ügyfélkapud, frissítsd a linken!” Mi a helyes teendő?', options: ['Rákattintani, és gyorsan frissíteni az adatokat', 'Nem kattintani: beírni kézzel a hivatalos címet, vagy hívni az 1818-at', 'Megadni az adatokat, de csak a jelszót, a kódot nem', 'Rákattintani, de az oldalon csak a felhasználónevet megadni, a jelszót nem'], answer: 1, explain: 'A hatóság nem küld ilyen linket; a hivatalos oldalt mindig magad nyisd meg.' }
      ]
    },

    /* ───────────────────────── 8. SZÖVEGSZERKESZTÉS ───────────────────────── */
    {
      id: 'szovegszerkesztes',
      title: 'Szövegszerkesztés: stílusok, tartalomjegyzék, táblázat, PDF',
      level: 2, minutes: 14,
      summary: 'Hogyan írj rendezett dokumentumot Wordben vagy más szövegszerkesztőben: formázás, címsorstílusok, automatikus tartalomjegyzék, táblázat, kép, oldalszám, helyesírás-ellenőrzés és mentés PDF-be.',
      tags: ['szövegszerkesztés', 'Word', 'LibreOffice Writer', 'Google Dokumentumok', 'formázás', 'stílus', 'Címsor 1', 'tartalomjegyzék', 'táblázat', 'oldalszám', 'oldaltörés', 'helyesírás', 'PDF', 'mentés másként', 'billentyűparancs', 'Ctrl+Z'],
      sections: [
        {
          title: 'Melyik program?',
          text: 'A legismertebb szövegszerkesztők:\n\n- **Microsoft Word** (a Microsoft 365 része, fizetős; böngészőben korlátozottan ingyen is használható),\n- **LibreOffice Writer** – ingyenes, letölthető,\n- **Google Dokumentumok** – ingyenes, böngészőben, Google-fiókkal.\n\nAz alapok mindháromban ugyanazok. Az alábbi menünevek a **magyar Wordre** vonatkoznak; a többi programban hasonló nevű menüket találsz.\n\n**Mentés:** Wordben a fájl `.docx` lesz. Mentsd **gyakran** (Ctrl+S), és adj beszédes nevet (például „Önéletrajz – Kovács Anna – 2026”).'
        },
        {
          title: 'Formázás és hasznos billentyűk',
          text: 'Jelöld ki a szöveget (egérrel húzva, vagy dupla kattintással egy szót), majd a **Kezdőlap** lapon:\n\n- **F** = félkövér, **D** = dőlt, **A** = aláhúzott (a magyar Wordben így jelölik a gombokat),\n- betűtípus és **betűméret** (levélhez 11–12 pont, idősebb olvasóknak inkább 14),\n- **igazítás**: balra, középre, jobbra, sorkizárt,\n- felsorolás (pontok) és számozott lista.\n\nA legfontosabb billentyűparancsok:',
          widget: { type: 'parositas', options: { title: 'Melyik billentyű mit csinál?', help: 'A Ctrl billentyűt nyomva tartva nyomd meg a másikat. (Macen Ctrl helyett Cmd.)', pairs: [['Ctrl+Z', 'Visszavonás – „hoppá, ezt nem akartam”'], ['Ctrl+C', 'Másolás'], ['Ctrl+V', 'Beillesztés'], ['Ctrl+X', 'Kivágás'], ['Ctrl+S', 'Mentés'], ['Ctrl+P', 'Nyomtatás'], ['Ctrl+A', 'Mindent kijelöl'], ['Ctrl+Enter', 'Új oldal (oldaltörés)']] } },
          tip: 'Ha elrontottál valamit: **Ctrl+Z**! Többször is megnyomhatod, mindig egy lépést vissza.'
        },
        {
          title: 'Stílusok: a rendezett dokumentum titka',
          text: 'Sokan úgy csinálnak címet, hogy a szöveget kézzel nagyobbra és félkövérre állítják. Működik, de a program nem tudja, hogy az **cím**. Jobb a **stílus**:\n\n1. Kattints a cím sorába.\n2. A **Kezdőlap** lap **Stílusok** csoportjában válaszd a **Címsor 1** stílust (alcímhez a **Címsor 2**-t).\n3. A sima szöveg maradjon **Normál** stílusú.\n\nElőnyei:\n\n- minden cím **egyforma** lesz, és egy helyen átállíthatod mindet (jobb gomb a stíluson → **Módosítás**),\n- a bal oldali **Navigációs ablakban** (Nézet → Navigációs ablak) a címekre kattintva ugrálhatsz a dokumentumban,\n- a program **automatikusan tartalomjegyzéket** tud készíteni belőle.'
        },
        {
          title: 'Automatikus tartalomjegyzék és oldalszám',
          text: '**Oldalszám:** **Beszúrás** lap → **Oldalszám** → válaszd ki a helyét (például lap alja, középen).\n\n**Tartalomjegyzék** (ha a címeidet Címsor stílusokkal jelölted):\n\n1. Kattints oda, ahová a tartalomjegyzéket szeretnéd (általában az elejére).\n2. **Hivatkozás** lap → **Tartalomjegyzék** → válassz egy automatikus mintát.\n3. Ha később változik a szöveg: kattints a tartalomjegyzékbe, és válaszd a **Tábla frissítése** gombot (vagy jobb egérgomb → Mező frissítése) → „Teljes tábla frissítése”.\n\nÍgy az oldalszámok mindig pontosak – kézzel ezt szinte lehetetlen naprakészen tartani egy 20 oldalas dolgozatnál.',
          tip: 'Új fejezet új oldalon? Ne nyomkodd az Entert, amíg átugrik: használd a **Ctrl+Enter** oldaltörést – így később sem csúszik el semmi.'
        },
        {
          title: 'Táblázat és kép a szövegben',
          text: '**Táblázat:** **Beszúrás** → **Táblázat** → húzd ki, hány oszlop és sor kell. Egy cellából a következőbe a **Tab** billentyűvel léphetsz; az utolsó cellában a Tab új sort ad. A táblázatra kattintva megjelenő **Táblázattervező** lapon színezheted.\n\nSzámolni a szövegszerkesztő táblázatában nem érdemes – arra a **táblázatkezelő** (Excel) való, lásd a következő leckét.\n\n**Kép:** **Beszúrás** → **Képek** → válaszd ki a fájlt. A kép sarkát húzva méretezd (a sarkot húzd, ne az oldalát, különben torzul). A **Szöveg körbefuttatása** beállítással döntheted el, hogy a szöveg a kép mellett vagy alatta legyen.'
        },
        {
          title: 'Helyesírás, mentés PDF-be, nyomtatás',
          text: '**Helyesírás:** a program **pirossal hullámosan aláhúzza** a valószínű elírásokat. Jobb egérgombbal kattintva javaslatot ad. Ellenőrizd, hogy a nyelv **magyar** legyen (a képernyő alján az állapotsorban látszik). A program sem tökéletes – a neveket és a szakszavakat gyakran hibásnak jelöli.\n\n**PDF:** ha a dokumentumot másnak küldöd (önéletrajz, kérvény), küldd **PDF-ben**: így mindenkinél ugyanúgy néz ki, és nem tudják véletlenül átírni.\n\n- Wordben: **Fájl** → **Mentés másként** → a fájltípusnál válaszd a **PDF**-et (vagy Fájl → Exportálás → PDF/XPS-dokumentum létrehozása).\n- Google Dokumentumokban: Fájl → Letöltés → PDF-dokumentum.\n- LibreOffice-ban: Fájl → Exportálás PDF-be.\n\n**Nyomtatás:** Ctrl+P. Előtte nézd meg a **nyomtatási képet**, és ha csak 1–2 oldal kell, add meg az oldalszámokat.',
          tip: 'Az eredeti `.docx` fájlt is tartsd meg: a PDF-et nehéz szerkeszteni, a Word-fájlt később is javíthatod.'
        }
      ],
      quiz: [
        { q: 'Mire jó a „Címsor 1” stílus?', options: ['Csak a betű színét, méretét és vastagságát változtatja meg, mást nem', 'A program címként ismeri fel, ebből lesz a tartalomjegyzék', 'Kinyomtatja a dokumentumot', 'Törli a kijelölt szöveget'], answer: 1, explain: 'A címsorstílusokból készül a tartalomjegyzék és a navigáció.' },
        { q: 'Melyik billentyűparancs vonja vissza az utolsó műveletet?', options: ['Ctrl+S', 'Ctrl+P', 'Ctrl+Z', 'Ctrl+A'], answer: 2, explain: 'Ctrl+Z = visszavonás, többször is megnyomható.' },
        { q: 'Melyik lapon található Wordben az automatikus tartalomjegyzék?', options: ['Hivatkozás', 'Kezdőlap', 'Nézet', 'Elrendezés'], answer: 0, explain: 'Hivatkozás lap → Tartalomjegyzék.' },
        { q: 'Miért érdemes az önéletrajzot PDF-ben elküldeni?', options: ['Mert benne kisebb és szebb a betű', 'Mindenkinél ugyanúgy néz ki, és nem írják át véletlenül', 'Mert a PDF-et a címzett könnyebben tudja szerkeszteni', 'Mert a PDF-fájlt minden nyomtató automatikusan színesben nyomtatja'], answer: 1, explain: 'A PDF megőrzi a formázást minden gépen.' },
        { q: 'Hogyan érdemes új oldalt kezdeni úgy, hogy később se csússzon el?', options: ['Sok Enterrel', 'Szóközökkel', 'Ctrl+Enter oldaltöréssel', 'Új dokumentum nyitásával'], answer: 2, explain: 'Az oldaltörés mindig új oldalt kezd, akkor is, ha előtte változik a szöveg.' }
      ]
    },

    /* ───────────────────────── 9. TÁBLÁZATKEZELÉS 1 ───────────────────────── */
    {
      id: 'tablazat-alapok',
      title: 'Táblázatkezelés 1: cellák, képletek, SZUM és ÁTLAG',
      level: 1, minutes: 16,
      summary: 'Mi a cella, a sor és az oszlop, hogyan írj képletet, hogyan működik a SZUM, az ÁTLAG, a MAX, a MIN és a DARAB, és mit jelent a „másolás lefelé” – egy működő gyakorló táblázatban, 6 ellenőrzött feladattal.',
      tags: ['táblázatkezelés', 'Excel', 'LibreOffice Calc', 'Google Táblázatok', 'cella', 'sor', 'oszlop', 'képlet', 'függvény', 'SZUM', 'ÁTLAG', 'MAX', 'MIN', 'DARAB', 'tartomány', 'pontosvessző', 'tizedesvessző', 'kitöltés', 'relatív hivatkozás'],
      sections: [
        {
          title: 'Cella, sor, oszlop',
          text: 'A táblázatkezelő (például **Microsoft Excel**, az ingyenes **LibreOffice Calc** vagy a **Google Táblázatok**) egy nagy, kockás lap, ami **számolni is tud**.\n\n- Az **oszlopokat betűk** jelölik: A, B, C…\n- A **sorokat számok**: 1, 2, 3…\n- Egy kocka a **cella**. A neve: oszlop betűje + sor száma. A **B3** cella a B oszlop 3. sorában van – mint a torpedójátékban!\n\nEgy cellába írhatsz **szöveget** („Kenyér”), **számot** (890) vagy **képletet** (ami kiszámol valamit).\n\nMire jó a hétköznapokban? **Háztartási költségvetés**, rezsi nyomon követése, bevásárlólista árakkal, klubtagok befizetései, egy kirándulás költségeinek elosztása, a gyógyszerek beszedésének táblázata.'
        },
        {
          title: 'Az első képlet',
          text: 'Minden képlet **egyenlőségjellel (=)** kezdődik. Utána jöhetnek számok, cellanevek és műveleti jelek:\n\n- összeadás `+`, kivonás `-`, szorzás `*` (csillag), osztás `/` (perjel),\n- zárójel is használható: `=(B2+B3)*2`.\n\nPélda: ha B2-ben 890, B3-ban 420 van, akkor a `=B2+B3` képlet eredménye **1310**.\n\nA nagy előny: ha átírod a B2 értékét, **az eredmény magától újraszámolódik**. Ezért nem a számokat írjuk a képletbe (`=890+420`), hanem a **cellákra hivatkozunk**.\n\nA cellában az **eredmény** látszik, a képletet a felső **szerkesztőlécen** (képletsor, „fx”) látod, ha a cellára kattintasz.',
          tip: 'Képlet írása közben egy cellára **rákattintva** a program magától beírja a nevét a képletbe – nem kell begépelni.'
        },
        {
          title: 'Függvények: SZUM, ÁTLAG, MAX, MIN, DARAB',
          text: 'A **függvény** egy kész „számológép” a táblázatban. Néhány gyakori, a **magyar Excel** neveivel:\n\n- `=SZUM(B2:B7)` – a B2–B7 cellák **összege**,\n- `=ÁTLAG(B2:B7)` – **átlaga**,\n- `=MAX(B2:B7)` – a **legnagyobb** érték,\n- `=MIN(B2:B7)` – a **legkisebb** érték,\n- `=DARAB(B2:B7)` – **hány szám** van a tartományban (az üres és szöveges cellát nem számolja; a nem üres cellákat a `DARAB2` számolja).\n\nA `B2:B7` egy **tartomány**: a kettőspont azt jelenti, „B2-től B7-ig”. Több dolgot **pontosvesszővel** választasz el: `=SZUM(B2:B7;D2)`.\n\nAz **ÁTLAG** az üres és a szöveges cellákat **kihagyja** – az üres cella nem számít nullának!',
          warn: 'A **magyar** Excelben az argumentumokat **pontosvessző** (;) választja el, mert a vessző a **tizedesvessző** (2,5). Az angol nyelvű leírásokban vesszőt és angol függvényneveket látsz (SUM, AVERAGE, IF). A LibreOffice Calc magyarul ugyanezeket a neveket használja, a **Google Táblázatokban** viszont általában az **angol** függvényneveket kell beírni (például `=SUM(B2:B7)`).'
        },
        {
          title: 'Másolás lefelé (kitöltés) és a relatív hivatkozás',
          text: 'Ha egy oszlopban minden sorban ugyanazt kell kiszámolni (például **egységár × darab**), nem kell minden képletet külön beírni:\n\n1. Írd be az első sorba: `=B2*C2`.\n2. Kattints a cellára. A jobb alsó sarkában van egy kis négyzet, a **kitöltőjel**.\n3. Húzd le egérrel az utolsó sorig – vagy **kattints rá duplán**, és magától kitölti az adatok végéig.\n\nA lemásolt képletekben a sorszám **magától nő**: a D3-ban `=B3*C3`, a D4-ben `=B4*C4` lesz. Ezt hívják **relatív hivatkozásnak**: a hivatkozás „ugyanannyit lép”, amennyit a képlet.\n\nA lenti gyakorlóban a **⇊ Kitöltés lefelé** gomb ugyanezt csinálja.',
          tip: 'A cellák tartalmát a **Ctrl+C / Ctrl+V** is ugyanígy másolja: a képlet a beillesztés helyéhez igazodik.'
        },
        {
          title: 'Gyakorold!',
          text: 'Az alábbi táblázat-gyakorló egy **igazi kis táblázatkezelő**: ugyanúgy számol, mint a magyar Excel (pontosvessző, tizedesvessző, magyar függvénynevek). Kattints egy cellára, írd be a képletet, és nyomj **Entert**. Az **Ellenőrzés** gomb azt is megnézi, hogy **képlettel** számoltál-e – ha az adatok megváltoznak, a jó képlet is jó eredményt ad.\n\nAz összes feladat (a haladókkal együtt) a [[#/digi/tablazat|Digitális gyakorló]] oldalon is megtalálható.',
          widget: { type: 'digi-tablazat', options: { set: 'alap' } }
        }
      ],
      quiz: [
        { q: 'Mi a neve annak a cellának, amely a C oszlop 5. sorában van?', options: ['5C', 'C5', 'C:5', 'CE'], answer: 1, explain: 'A cella neve: oszlop betűje + sor száma, tehát C5.' },
        { q: 'Mivel kezdődik minden képlet?', options: ['Egyenlőségjellel (=)', 'Csillaggal (`*`)', 'Zárójellel', 'A cella nevével (pl. A1)'], answer: 0, explain: 'Az = jel jelzi a programnak, hogy számolnia kell.' },
        { q: 'A B2:B6 cellákban sorban 10, 20, 30, 40, 50 áll. Mennyi az =ÁTLAG(B2:B6) eredménye?', options: ['150', '50', '30', '5'], answer: 2, explain: '(10+20+30+40+50)/5 = 150/5 = 30.' },
        { q: 'Mi választja el a függvény argumentumait a magyar Excelben?', options: ['Vessző (,) a számok közt', 'Pontosvessző (;)', 'Pont (.), mint a tizedes', 'Szóköz ( ) a szavak közt'], answer: 1, explain: 'A vessző a tizedesvessző, ezért az elválasztó a pontosvessző: =SZUM(A1;B1).' },
        { q: 'A D2 cellában a `=B2*C2` képlet áll. Mi lesz a D3 cellában, ha lefelé másolják?', options: ['`=B2*C2`', '`=B3*C3`', '`=C2*D2`', '`=B3*C2`'], answer: 1, explain: 'Relatív hivatkozásnál a sorszám a másolással együtt eggyel nő.' },
        { q: 'Mit számol meg a DARAB függvény?', options: ['Az összes cellát, az üreseket is', 'A szöveges cellákat', 'A számot tartalmazó cellákat', 'A sorok számát a táblázatban'], answer: 2, explain: 'A DARAB csak a számokat számolja; a nem üres cellákat a DARAB2.' }
      ]
    },

    /* ───────────────────────── 10. TÁBLÁZATKEZELÉS 2 ───────────────────────── */
    {
      id: 'tablazat-halado',
      title: 'Táblázatkezelés 2: HA függvény, $ jel, szűrés, diagram',
      level: 2, minutes: 18,
      summary: 'A HA függvény döntései, az abszolút hivatkozás ($), DARABTELI és KEREKÍTÉS, rendezés és szűrés, diagram készítése és a gyakori hibaüzenetek – 6 haladó, ellenőrzött feladattal.',
      tags: ['táblázatkezelés', 'Excel', 'HA függvény', 'feltétel', 'abszolút hivatkozás', 'relatív hivatkozás', 'vegyes hivatkozás', '$', 'F4', 'DARABTELI', 'SZUMHA', 'KEREKÍTÉS', 'rendezés', 'szűrés', 'diagram', 'oszlopdiagram', 'kördiagram', '#ÉRTÉK!', '#ZÉRÓOSZTÓ!', '#NÉV?', '#HIV!'],
      sections: [
        {
          title: 'A HA függvény: a táblázat dönt',
          text: 'A **HA** függvény egy feltételtől függően kétféle eredményt ad:\n\n`=HA(feltétel;érték, ha igaz;érték, ha hamis)`\n\nPéldák:\n\n- `=HA(B2>=50;"megfelelt";"nem felelt meg")` – ha a pontszám legalább 50, „megfelelt”, különben „nem felelt meg”,\n- `=HA(B2>=15000;0;1490)` – 15 000 Ft-os kosártól ingyenes a szállítás, alatta 1 490 Ft.\n\nÖsszehasonlító jelek: `=` egyenlő, `<>` nem egyenlő, `>` nagyobb, `<` kisebb, `>=` legalább (nagyobb vagy egyenlő), `<=` legfeljebb.\n\nA **szöveget** idézőjelbe kell tenni („megfelelt”), a számot nem.',
          tip: 'Figyelj a „**legalább**” és a „**több mint**” különbségére: 50 pontnál a `B2>=50` igaz, a `B2>50` hamis!'
        },
        {
          title: 'Abszolút hivatkozás: a $ jel',
          text: 'Néha a lefelé másolt képletnek **mindig ugyanarra a cellára** kell mutatnia – például egy ÁFA-kulcsra vagy árfolyamra, amely egyetlen cellában van (E1).\n\nHa a C2-be `=B2*E1`-et írsz és lemásolod, a C3-ban `=B3*E2` lesz – de az E2 üres, így az eredmény **0**. Hibás!\n\nMegoldás: a **$ jel** „lerögzíti” a hivatkozást:\n\n- `$E$1` – **abszolút**: se az oszlop, se a sor nem változik másoláskor,\n- `E$1` – csak a **sor** rögzített (vegyes hivatkozás),\n- `$E1` – csak az **oszlop** rögzített.\n\nTehát a jó képlet: `=B2*$E$1`. Lemásolva: `=B3*$E$1`, `=B4*$E$1`…\n\nAz Excelben a hivatkozás beírása után az **F4** billentyű ki- és bekapcsolja a dollárjeleket.'
        },
        {
          title: 'DARABTELI, SZUMHA, KEREKÍTÉS',
          text: '- `=DARABTELI(B2:B8;">25")` – **hány** cella felel meg a feltételnek (hány nap volt 25 foknál melegebb),\n- `=SZUMHA(A2:A20;"élelmiszer";B2:B20)` – a feltételnek megfelelő sorok **összege** (mennyit költöttél élelmiszerre),\n- `=KEREKÍTÉS(B7;0)` – egész számra kerekít; a második szám a tizedesjegyek száma (`=KEREKÍTÉS(B7;-2)` százasokra kerekít).\n\nFüggvényt függvénybe is tehetsz: `=KEREKÍTÉS(ÁTLAG(B2:B6);0)`.\n\nA DARABTELI és a SZUMHA feltételét **idézőjelbe** kell tenni, ha összehasonlító jel van benne („>25”).'
        },
        {
          title: 'Rendezés és szűrés',
          text: '**Rendezés:** kattints egy cellára a rendezendő oszlopban → **Adatok** lap → **Rendezés A–Z** (növekvő) vagy **Z–A** (csökkenő). A program a teljes sorokat együtt mozgatja, így a nevek és a számok összetartoznak.\n\n**Szűrés:** **Adatok** lap → **Szűrő**. Az első sor (fejléc) celláiban kis lefelé mutató nyilak jelennek meg. Rájuk kattintva:\n\n- csak bizonyos értékeket mutathatsz (például csak a „Rezsi” sorokat),\n- számszűrőt állíthatsz („nagyobb, mint 10 000”).\n\nA kiszűrt sorok **nem törlődnek**, csak elrejtődnek. A szűrő kikapcsolásával mind visszajön.',
          warn: 'Rendezés előtt **ne jelölj ki egyetlen oszlopot**, különben csak az az oszlop rendeződik, és összekeverednek az adatok (Kovács mellé Nagy száma kerül). Ha mégis megtörtént: **Ctrl+Z**!'
        },
        {
          title: 'Diagram készítése',
          text: 'A számokat egy **diagram** sokkal érthetőbbé teszi.\n\n1. Jelöld ki az adatokat **a feliratokkal együtt** (például A1:B7: a hónapok és az összegek).\n2. **Beszúrás** lap → **Diagramok** → válassz típust.\n3. Adj neki **címet** (kattints a „Diagramcím” feliratra).\n\nMelyiket mikor?\n\n- **Oszlopdiagram**: összehasonlítás (melyik hónapban volt a legnagyobb a villanyszámla),\n- **Vonaldiagram**: változás az időben (testsúly, vérnyomás hétről hétre),\n- **Kördiagram**: egy egész részei (a havi kiadások megoszlása) – csak kevés kategóriával jó.\n\nA lenti gyakorlóban a **📊 Diagram** gomb a kijelölt oszlopból rajzol egyszerű oszlopdiagramot.'
        },
        {
          title: 'Gyakori hibaüzenetek',
          text: 'Ha valami nem stimmel, a cellában egy **#**-tel kezdődő hibaüzenet jelenik meg (a magyar Excel nevei):\n\n- **#ZÉRÓOSZTÓ!** – nullával osztanál (vagy üres cellák átlagát kérted),\n- **#ÉRTÉK!** – számolnál egy szöveggel (például a „majd jövő héten” szöveghez adnál hozzá számot),\n- **#NÉV?** – elírtad a függvény nevét (`=SZUMMA`), vagy lehagytad az idézőjelet egy szöveg körül,\n- **#HIV!** – a képlet nem létező (például törölt) cellára hivatkozik,\n- **######** – nem hiba: csak keskeny az oszlop, húzd szélesebbre.\n\nA program **körkörös hivatkozásnál** (a képlet saját magára mutat, például A1-ben `=A1+1`) figyelmeztet. A lenti gyakorló ezt **#KÖR!** jelzéssel mutatja.',
          widget: { type: 'digi-tablazat', options: { set: 'halado' } }
        }
      ],
      quiz: [
        { q: 'B2-ben 50 áll. Mi az =HA(B2>50;"igen";"nem") eredménye?', options: ['igen', 'nem', '50', '#ÉRTÉK!'], answer: 1, explain: 'Az 50 nem nagyobb 50-nél, ezért a feltétel hamis → „nem”. A „legalább 50” a B2>=50 lenne.' },
        { q: 'C2-ben `=B2*$E$1` áll. Mi lesz a C3-ban, ha lefelé másolják?', options: ['`=B3*$E$2`', '`=B2*$E$1`', '`=B3*$E$1`', '`=C3*$F$1`'], answer: 2, explain: 'A B2 relatív (B3 lesz), a $E$1 abszolút (marad).' },
        { q: 'Melyik billentyű teszi ki a dollárjeleket egy hivatkozásban az Excelben (Windows)?', options: ['F1', 'F4', 'F12', 'Esc'], answer: 1, explain: 'Az F4 körbe váltogatja: $E$1 → E$1 → $E1 → E1.' },
        { q: 'Mit jelent a #ZÉRÓOSZTÓ! hibaüzenet?', options: ['Elírtad a függvény nevét', 'Nullával osztanál', 'Keskeny az oszlop', 'Nem létező cellára hivatkozol'], answer: 1, explain: 'Nullával nem lehet osztani; az üres tartomány átlaga is ezt adja.' },
        { q: 'Melyik diagram való leginkább a vérnyomás hétről hétre történő változásának ábrázolására?', options: ['Kördiagram', 'Vonaldiagram', 'Egyetlen szám', 'Táblázat nélkül semmilyen'], answer: 1, explain: 'Az időbeli változást a vonaldiagram mutatja a legjobban.' },
        { q: 'Mi történik a kiszűrt sorokkal az Excel szűrőjének használatakor?', options: ['Véglegesen törlődnek a fájlból, és csak a Visszavonással hozhatók vissza', 'Csak elrejtődnek, a szűrő kikapcsolásával visszajönnek', 'Átkerülnek egy másik, új munkalapra', 'Automatikusan kinyomtatódnak a nyomtatón'], answer: 1, explain: 'A szűrés csak elrejt, nem töröl.' }
      ]
    }
  ]
});
