# 🔔 Tanári napló – e-mail-értesítő (Supabase Edge Function)

Összefoglaló levelet küld a napló újdonságairól (új üzenet, elbírált / beküldött igazolás, új naptáresemény, kérésre
jegy, feljegyzés, hiányzás). A levélben **csak darabszámok** vannak, az osztály nevével. Alapból mindenkinél KI van
kapcsolva, a felhasználó a naplóban kapcsolja be: **👤 Fiókom → 🔔 E-mail-értesítések**.

Részei:

| Rész | Mit csinál |
|---|---|
| `supabase/naplo-5.sql` | beállítástábla, küldési napló, a gyűjtő és lefoglaló függvények (csak a `service_role` hívhatja) |
| `supabase/functions/naplo-ertesito/index.ts` | ez a függvény: 15 percenként lefut, leveleket küld Gmailen át, és kezeli a leiratkozó linket |
| `supabase/naplo-7.sql` | 🍎 tanári kérelmek: a főadmin értesítése és a döntésről szóló levél (lefoglaló függvények, csak a `service_role`) |
| Supabase Cron | 15 percenként meghívja a függvényt egy titkos fejléccel |

A titkok (Gmail-jelszó, NOTIFY_SECRET) **soha nem kerülnek** a repóba: a Supabase felületén kell beírni őket.

## Telepítés lépésről lépésre (parancssor nélkül)

### 1. Adatbázis

Supabase → **SQL Editor** → **New query** → másold be a teljes `supabase/naplo-5.sql` fájlt → **Run**.
(A naplo.sql … naplo-4.sql már fut; ez csak új táblákat és függvényeket ad hozzá. Többször is futtatható.)

### 2. Titkos kulcs (NOTIFY_SECRET) készítése

Ugyanitt az SQL Editorban futtasd le ezt az egy sort:

```sql
select encode(extensions.gen_random_bytes(32), 'hex');
```

Egy 64 karakteres szöveget kapsz. Ez lesz a **NOTIFY_SECRET**. Másold ki egy jegyzetbe, a 3. és az 5. lépéshez
kell. Ne küldd el senkinek, és ne mentsd a repóba.

### 3. A függvény titkai

Supabase → **Edge Functions** → **Secrets** (vagy **Manage secrets**) → vedd fel egyenként (Name / Value):

| Name | Value |
|---|---|
| `SMTP_USER` | `mitudi.hibak@gmail.com` |
| `SMTP_PASS` | a Gmail **alkalmazásjelszó** (16 betű, szóközök nélkül). Lehet ugyanaz, amit az Auth SMTP-nél használsz, vagy készíts újat: Google-fiók → Biztonság → Kétlépcsős azonosítás → Alkalmazásjelszavak. |
| `NOTIFY_SECRET` | a 2. lépésben kapott 64 karakteres szöveg |
| `MAIL_FROM_NAME` | (nem kötelező) pl. `MiTudi Tanári napló` |

A `SUPABASE_URL` és a `SUPABASE_SERVICE_ROLE_KEY` értékét a Supabase magától adja, ezeket **nem** kell felvenni.

### 4. A függvény telepítése

1. Supabase → **Edge Functions** → **Deploy a new function** → **Via Editor**.
2. A függvény neve legyen pontosan: `naplo-ertesito`.
3. Töröld ki a mintakódot, és másold be a teljes `index.ts` tartalmát.
4. **Deploy**.
5. A függvény beállításaiban (Details / Settings) **kapcsold KI** a „Verify JWT” / „Enforce JWT verification”
   kapcsolót, majd mentsd. Ez kell, mert a hívást a titkos fejléc védi, a levélben lévő leiratkozó link pedig
   bejelentkezés nélkül nyílik meg (azt az aláírás védi).
6. Jegyezd fel a függvény címét: `https://<projekt-azonosító>.supabase.co/functions/v1/naplo-ertesito`
   (a függvény oldalán is látszik).

### 5. Időzítés (15 percenként)

1. Supabase → **Integrations** → **Cron** → ha kéri, **Enable** (bekapcsolja a `pg_cron`-t). Ugyanígy kapcsold be a
   **pg_net** bővítményt: Database → Extensions → `pg_net` → Enable.
2. SQL Editor → New query. Az első két sorban írd át a `...` részeket a sajátodra (függvénycím, NOTIFY_SECRET), majd
   **Run**. Ezek a titkok a Supabase **Vault**-jába (titkosított tárolóba) kerülnek. Futtatás után a lekérdezést
   NE mentsd el (a szerkesztő ablakát nyugodtan bezárhatod).

```sql
select vault.create_secret('https://...supabase.co/functions/v1/naplo-ertesito', 'naplo_ertesito_url');
select vault.create_secret('...a NOTIFY_SECRET értéke...', 'naplo_notify_secret');

select cron.schedule('naplo-ertesito', '*/15 * * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'naplo_ertesito_url'),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'naplo_notify_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
$$);
```

Ha később a NOTIFY_SECRET-et cseréled: a 3. lépésben a Secrets-ben, és a Vaultban is
(`select vault.update_secret((select id from vault.secrets where name = 'naplo_notify_secret'), 'új érték');`).
Az időzítés leállítása: `select cron.unschedule('naplo-ertesito');`

A felületen is felvehető a feladat (Integrations → Cron → Create job → Supabase Edge Function, POST, fejléc:
`x-cron-secret`), de akkor a titok olvasható formában a feladat leírásába kerül – a fenti Vaultos SQL biztonságosabb.

### 6. Próba

1. Lépj be a naplóba, és kapcsold be magadnak: 👤 Fiókom → 🔔 E-mail-értesítések → ⚡ Hamar → ✔ Mentés.
2. Egy másik fiókkal (pl. szülői tesztfiók) küldj neked üzenetet. **Ne nyisd meg** a naplóban (az olvasott üzenetről
   nem jön levél).
3. Várj legalább 1 percet, majd vagy várd ki a következő negyedórát, vagy indítsd el kézzel (SQL Editor):

```sql
select net.http_post(
  url := (select decrypted_secret from vault.decrypted_secrets where name = 'naplo_ertesito_url'),
  headers := jsonb_build_object('Content-Type', 'application/json',
    'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'naplo_notify_secret')),
  body := '{}'::jsonb, timeout_milliseconds := 120000);
```

4. Néhány másodperc múlva nézd meg a választ:

```sql
select status_code, content from net._http_response order by created desc limit 3;
```

   Jó válasz: `200` és `{"ok":true,"claimed":1,"sent":1,"failed":0}`. Megjött a levél (nézd a spam mappát is)?
5. Kattints a levél alján a **Leiratkozás egy kattintással** linkre: a mitudi.hu „Leiratkoztál” üzenetére kell jutnod,
   és a Fiókomban a beállítás „Kikapcsolva” lesz.

Hibakeresés: Edge Functions → naplo-ertesito → **Logs**. Gyakori hibák:

| Válasz / napló | Ok |
|---|---|
| `401 Nincs jogosultság` | a Vaultban és a Secrets-ben nem ugyanaz a NOTIFY_SECRET |
| `401` a JWT miatt (nem a mi szövegünk) | a „Verify JWT” még be van kapcsolva (4/5. lépés) |
| `500 … NOTIFY_SECRET` | nincs felvéve, vagy 32 karakternél rövidebb |
| `küldési hiba … Invalid login: 535` | rossz Gmail-alkalmazásjelszó (SMTP_PASS) |
| `rpc naplo_notify_claim: HTTP 404` | a naplo-5.sql nincs lefuttatva |
| `claimed: 0` | nincs újdonság, nincs bekapcsolt értesítés, vagy a napi korlát betelt |

Statisztika (tartalom nélkül): `select day, status, count(*) from naplo_notify_log group by 1, 2 order by 1 desc;`

## Működés, korlátok

- **Összefoglaló, nem eseményenkénti levél.** Címzettenként legfeljebb negyedóránként egy (vagy naponta egy, a
  választott órában, budapesti idő szerint). A legutóbbi 1 perc újdonságai a következő körbe kerülnek.
- **Gmail-korlát:** a Gmail naponta kb. 500 levelet enged, és ebből fogynak az Auth-levelek (regisztráció, jelszó) is.
  Ezért a kód naponta összesen legfeljebb **300** értesítőt küld (az SQL-ben a plafon 450), címzettenként legfeljebb
  **6**-ot, egy futásban legfeljebb **25**-öt. A korlát feletti újdonságok nem vesznek el: a következő levélbe kerülnek.
  (Módosítás: az `index.ts` elején a `LIMITS`.)
- **Nincs dupla levél:** a `naplo_notify_claim` egy tranzakcióban, zár alatt foglalja le a küldést; párhuzamos futás
  üres eredményt kap. Ha a levél nem megy el, a lefoglalás visszaáll, és a következő negyedórában újra próbálja.
  Ha a függvény a küldés UTÁN, a lezárás előtt állna le, abból legfeljebb egy kimaradt levél lesz, dupla nem.
- **Leiratkozás:** a link HMAC-SHA256-tal aláírt (NOTIFY_SECRET), nem jár le. A `List-Unsubscribe` és
  `List-Unsubscribe-Post` fejléc miatt a Gmail / Outlook saját „Leiratkozás” gombja is működik.
- **Port:** a Supabase Edge Functions a 25-ös és 587-es kimenő portot tiltja; a függvény a 465-öst használja (TLS).
- SMTP-könyvtár: `npm:nodemailer@9.1.1` (a Supabase saját SMTP-példája is nodemailert használ).

## 🍎 Tanári kérelmek levelei (frissítés a naplo-7.sql-hez)

A függvény ugyanabban a 15 perces futásban a tanári jogosultság-kérelmek leveleit is elküldi:

- **a főadminnak** (mitudi.hibak@gmail.com): ha új kérelem érkezett – futásonként EGY összesítő levél, benne csak a
  kérelmező **neve és iskolája**, és egy gomb a `https://mitudi.hu/#/naplo/admin` oldalra (a tantárgyakat, a
  megjegyzést és az e-mail-címet belépés után ott látod);
- **a kérelmezőnek**: amikor a kérelmét jóváhagyod, elutasítod, vagy a jogát visszavonod – az indoklással, ha írtál.

Korlát: naponta legfeljebb **60** ilyen levél, és a napló értesítőivel együtt legfeljebb **450** (Gmail-keret).
Ha a levél nem megy el, a következő futás újra próbálja. Ha a `naplo-7.sql` még nincs lefuttatva, ez a rész csendben
kimarad (az összefoglalók ettől még mennek).

### Frissítés lépésről lépésre (ha a függvény már fut)

1. **Előtte:** a Tanári naplóban (https://mitudi.hu/#/naplo) regisztrálj a **mitudi.hibak@gmail.com** címmel, és
   kattints a megerősítő levél linkjére. A főadmin jog csak megerősített címmel él.
2. Supabase → **SQL Editor** → New query → a teljes `supabase/naplo-7.sql` → **Run**.
   (Ha az `osztaly-5.sql` még nincs lefuttatva, azt is: ugyanígy.)
3. Supabase → **Edge Functions** → `naplo-ertesito` → **Code** (vagy *Edit*) → töröld a régi kódot, másold be a teljes
   új `index.ts`-t → **Deploy**.
4. Ellenőrizd, hogy a függvény beállításaiban a „Verify JWT” továbbra is **KI** van kapcsolva.
   Új titok (Secret) **nem** kell: ugyanazt az `SMTP_USER`, `SMTP_PASS` és `NOTIFY_SECRET` értéket használja.
5. Próba: egy másik (nem főadmin) fiókkal a naplóban kérj tanári jogot (🍎 Tanári jogosultság kérése). Legfeljebb
   15 perc múlva (vagy a fenti „Próba” rész kézi indításával) megjön a levél a mitudi.hibak@gmail.com címre.
   A kézi indítás válaszában a `"teacher":{"claimed":1,"sent":1,"failed":0}` mutatja a tanári leveleket.
6. A Főadmin oldalon (Tanári napló → 🛡 Főadmin) hagyd jóvá vagy utasítsd el: a kérelmező a következő futásban kapja
   meg a levelet.

Statisztika (tartalom nélkül): `select day, kind, status, count(*) from naplo_teacher_mail_log group by 1, 2, 3 order by 1 desc;`

| Válasz / napló | Ok |
|---|---|
| `"teacher":null` | a `naplo-7.sql` még nincs lefuttatva (vagy a lefoglalás hibát adott – lásd Logs) |
| nem jön levél a főadminnak | a kérelem már nem függő (közben elbíráltad), vagy a napi keret betelt |
| nem jön levél a kérelmezőnek | a kérelmező e-mail-címe nincs megerősítve |

## 💬 Írj nekünk – felhasználói üzenetek levélben (frissítés a visszajelzes.sql-hez)

A belépett felhasználók a 👤 Fiók menüből (vagy a Tanári naplóból) hosszú, levélszerű üzenetet írhatnak
(`https://mitudi.hu/#/naplo/uzenet`). A függvény ugyanabban a 15 perces futásban minden új üzenetet **egyenként**
elküld a főadmin(ok)nak (mitudi.hibak@gmail.com): a levélben a teljes szöveg, a feladó neve és e-mail-címe, és a
levelezőben a **Válasz** gomb közvetlenül a feladónak ír (Reply-To). Az üzenetek a Főadmin oldalon is olvashatók
(Tanári napló → 🛡 Főadmin → 💬 Üzenetek).

Korlát: felhasználónként 2 percenként 1 és naponta 5 üzenet; levélből naponta legfeljebb **100**, és a többi levéllel
együtt legfeljebb **450** (Gmail-keret). Sikertelen küldést a következő futás újra próbál (legfeljebb háromszor).
Ha a `visszajelzes.sql` még nincs lefuttatva, ez a rész csendben kimarad.

### Frissítés lépésről lépésre

1. Supabase → **SQL Editor** → New query → a teljes `supabase/visszajelzes.sql` → **Run**.
2. Supabase → **Edge Functions** → `naplo-ertesito` → **Code** → töröld a régi kódot, másold be a teljes új
   `index.ts`-t → **Deploy**. A „Verify JWT” maradjon **KI**. Új titok (Secret) nem kell.
3. Próba: egy másik (nem főadmin) fiókkal a 👤 Fiók → 💬 Írj nekünk oldalon küldj egy üzenetet. Legfeljebb 15 perc
   múlva megjön a mitudi.hibak@gmail.com címre; a kézi indítás válaszában a `"feedback":{"claimed":1,"sent":1,...}`.

Statisztika: `select day, status, count(*) from mitudi_feedback_mail_log group by 1, 2 order by 1 desc;`
