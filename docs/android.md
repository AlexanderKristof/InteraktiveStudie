# MiTudi Android-alkalmazásként (Google Play) – teendők a tulajdonosnak

A MiTudi már most **telepíthető webalkalmazás (PWA)**: telefonon a böngésző menüjében „Hozzáadás a kezdőképernyőhöz” /
„Alkalmazás telepítése”, és az első megnyitás után offline is működik. A Google Play-be ugyanezt a webalkalmazást lehet
becsomagolni **TWA**-ként (Trusted Web Activity): az alkalmazás valójában a https://mitudi.hu oldalt nyitja meg Chrome-motorral,
címsor nélkül, teljes képernyőn. Külön kódot nem kell írni, és a tartalom frissítése után sem kell új verziót feltölteni.

## Ami már kész a repóban

- `manifest.webmanifest`: név, rövid név, leírás, `display: standalone`, színek, kategóriák (`education`, `kids`…),
  ikonok (SVG + 192/512 px PNG, külön **maskable** ikonok), 3 képernyőkép (`icons/screenshots/`), gyorsindító parancsok.
- Service worker (`sw.js`) az offline működéshez; HTTPS a mitudi.hu domainen (GitHub Pages).
- `.well-known/assetlinks.json` **sablon** – ebbe kell majd beírni a saját aláírókulcs ujjlenyomatát (lásd lent).
  A repó gyökerében lévő `.nojekyll` fájl miatt a GitHub Pages a pont kezdetű mappát is kiszolgálja.
- Megosztási kép és ikonok: `icons/og-image.jpg`, `icons/icon-512.png`, `icons/maskable-512.png`.

## Mi kell hozzá?

1. **Google Play fejlesztői fiók** – egyszeri regisztrációs díj (jelenleg 25 USD), személyazonosság-ellenőrzés.
   Új *magánszemély* fiókoknál a Google a nyilvános megjelenés előtt zárt tesztet is előírhat (bizonyos számú tesztelővel,
   bizonyos ideig) – a pontos aktuális feltételeket a Play Console regisztrációkor mutatja.
2. **Adatvédelmi nyilatkozat** nyilvános URL-en (pl. `https://mitudi.hu/adatvedelem.html`) – a Play Console kötelezően kéri.
   Tartalom: nincs regisztráció, a haladás csak az eszközön tárolódik; névtelen látogatásszámlálás (GoatCounter, kikapcsolható);
   az online párbaj-/osztályterem-funkciók becenevet és pontszámot tárolnak (Supabase); hibajelentés e-mailben.
3. **Adatbiztonsági űrlap** (Data safety) és **tartalombesorolási kérdőív** a Play Console-ban. Mivel gyerekek is használják,
   a „Célközönség” részben a 13 év alattiak megjelölésekor a **Families** (családbarát) irányelvek is vonatkoznak rá
   (pl. nincs reklám, a külső linkek – Ko-fi adomány – szülői kapuhoz köthetők).
4. **Áruházi anyagok:** ikon 512×512 (kész: `icons/icon-512.png`), kiemelt grafika 1024×500 (még el kell készíteni –
   az `icons/og-image.jpg` jó kiindulás), legalább 2 telefonos képernyőkép (kész: `icons/screenshots/`), rövid és hosszú leírás.

## Csomagolás – a legegyszerűbb út: PWABuilder

1. Nyisd meg: <https://www.pwabuilder.com/>, add meg: `https://mitudi.hu/`.
2. Az ellenőrzés után: **Package for stores → Android → Google Play**.
3. Beállítások: *Package ID*: `hu.mitudi.app` (később nem változtatható!), *App name*: MiTudi, *Launcher name*: MiTudi,
   *Theme/Nav color*: `#1f4fd1`, *Background*: `#f6f7fb`, *Signing key*: „Create new” (vagy a sajátod).
4. A letöltött ZIP-ben lesz:
   - `app-release-bundle.aab` → ezt kell feltölteni a Play Console-ba,
   - `signing.keystore` + `signing-key-info.txt` → **biztonságos helyre mentsd** (jelszókezelő + offline másolat). Kulcs nélkül
     a jövőben nem tudsz frissítést kiadni ugyanahhoz az alkalmazáshoz!
   - `assetlinks.json` → ebben már benne van a helyes ujjlenyomat.

Alternatíva parancssorból: Google **Bubblewrap** (`npm i -g @bubblewrap/cli`, majd
`bubblewrap init --manifest https://mitudi.hu/manifest.webmanifest` és `bubblewrap build`) – JDK és Android SDK kell hozzá,
a Bubblewrap fel is ajánlja a telepítésüket.

## Digital Asset Links – hogy ne látsszon címsor az alkalmazásban

A TWA csak akkor fut címsor nélkül, ha a weboldal igazolja, hogy az alkalmazás az övé:

1. Ha a **Play App Signing** be van kapcsolva (alapértelmezés), a Play Console-ban: *Alkalmazás integritása → Alkalmazásaláíró kulcs
   tanúsítványa* → másold ki az **SHA-256 tanúsítvány-ujjlenyomatot**. (Ha a saját feltöltési kulcsod ujjlenyomatát is felveszed,
   a belső tesztverziók is címsor nélkül futnak.)
2. Írd be a `.well-known/assetlinks.json` fájlba az `IDE_JON_…` helyére (több ujjlenyomat is lehet a listában), és ellenőrizd,
   hogy a `package_name` egyezik a csomagnévvel.
3. Töltsd fel (commit + push), majd ellenőrizd: `https://mitudi.hu/.well-known/assetlinks.json` megnyílik-e, és a Google
   ellenőrzője: <https://developers.google.com/digital-asset-links/tools/generator>.

## Frissítések

- A tartalom (leckék, javítások) **magától frissül** az alkalmazásban is, mert a weboldalt tölti be – új Play-verzió nem kell.
- Új Play-verzió csak akkor kell, ha a csomag beállításai változnak (ikon, név, szín) vagy a Google új cél-API-szintet ír elő
  (évente egyszer érdemes ránézni a Play Console figyelmeztetéseire).

## iOS

Az App Store-hoz Apple fejlesztői fiók kell (éves díj), és az Apple a „csak weboldalt mutató” alkalmazásokat gyakran
elutasítja. Addig iPhone-on a Safari „Megosztás → Főképernyőhöz adás” ad hasonló élményt (az `apple-touch-icon` ikon már kész).
