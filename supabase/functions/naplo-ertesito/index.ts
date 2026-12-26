// MiTudi – 📒 Tanári napló: E-MAIL-ÉRTESÍTŐ (Supabase Edge Function, Deno, egyetlen fájl).
//
// MIT CSINÁL?
//   1) Időzített futás (POST, „x-cron-secret” fejléccel – a Supabase Cron hívja 15 percenként):
//      a naplo_notify_claim adatbázis-függvény (supabase/naplo-5.sql) kigyűjti és LEFOGLALJA a küldendő
//      összefoglalókat (címzettenként EGY sor, osztályonkénti darabszámokkal), a függvény levelet küld Gmailen át
//      (smtp.gmail.com:465, TLS), majd a naplo_notify_done-nal lezárja (hiba esetén visszaadja a lefoglalást).
//   2) Leiratkozás (a levélben lévő, HMAC-cel aláírt link): GET ?leiratkozas=<token> → kikapcsolja az értesítést, és
//      átirányít a https://mitudi.hu/#/naplo?leiratkozas=ok oldalra (a Supabase alapdomainje HTML-t nem szolgál ki,
//      ezért nem itt jelenítünk meg oldalt). POST ugyanerre a címre: „egy kattintásos” leiratkozás (RFC 8058,
//      List-Unsubscribe-Post) – a levelezőprogramok „Leiratkozás” gombja.
//   3) Tanári kérelmek (ugyanabban az időzített futásban, supabase/naplo-7.sql): a naplo_teacher_mail_claim lefoglalja
//      a küldendő leveleket – a főadminnak EGY összesítő az új tanári kérelmekről (név, iskola, link a
//      #/naplo/admin oldalra), a kérelmezőnek a döntés (jóváhagyva / elutasítva / visszavonva, az indoklással) –, és
//      a naplo_teacher_mail_done zárja le őket. Ha a naplo-7.sql még nincs lefuttatva, ez a rész csendben kimarad.
//
// ADATVÉDELEM: a levélben csak darabszámok és az osztály neve szerepel (pl. „9.B: 2 új üzenet, 1 elfogadott
//   igazolás”) – üzenetszöveg, jegy, feljegyzés, gyermeknév, tanárnév NEM. A naplóba (console) sem írunk e-mail-címet.
//   A tanári kérelmek leveleiben: a főadminnak csak a kérelmező neve és iskolája (a többi adatot belépés után látja),
//   a kérelmezőnek csak a döntés és a főadmin indoklása.
//
// TITKOK (Supabase → Edge Functions → Secrets; a kódban csak a nevük szerepel):
//   SMTP_USER       – a Gmail-cím (pl. mitudi.hibak@gmail.com)
//   SMTP_PASS       – a Gmail alkalmazásjelszó (16 karakter)
//   NOTIFY_SECRET   – hosszú véletlen szöveg (legalább 32 karakter): a cron-hívás jelszava és a leiratkozó link kulcsa
//   MAIL_FROM_NAME  – (nem kötelező) a feladó neve, alap: „MiTudi Tanári napló”
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY – ezeket a Supabase MAGÁTÓL adja, nem kell beállítani.
// A függvényt „Verify JWT” KIKAPCSOLVA kell telepíteni (a hívást a titkos fejléc, a leiratkozást az aláírás védi).
// Részletes telepítés: README.md ebben a mappában.

import nodemailer from 'npm:nodemailer@9.1.1';

// ============================================================ beállítások

export const LIMITS = {
  batch: 25,            // egy futásban legfeljebb ennyi levél (a többi a következő negyedórában megy)
  globalPerDay: 300,    // naponta összesen (a Gmail kb. 500-at enged, és az Auth-levelek is ebből fogynak)
  perUserPerDay: 6,     // címzettenként naponta
  timeBudgetMs: 100_000, // ennyi idő után a maradékot visszaadjuk (a következő futás küldi)
  maxFailStreak: 3,     // ennyi egymás utáni SMTP-hiba után a többit meg sem próbáljuk (pl. rossz jelszó)
};
export const APP_URL = 'https://mitudi.hu/#/naplo';
export const ADMIN_URL = 'https://mitudi.hu/#/naplo/admin';
export const TEACHER_LIMITS = { batch: 20, perDay: 60 }; // tanári kérelmek levelei (a napló értesítőivel együtt legfeljebb 450/nap)
export const LOGO_URL = 'https://mitudi.hu/icons/maskable-192.png';

// ============================================================ tiszta segédek (tesztelhetők)

const enc = new TextEncoder();

export function b64url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function hmac(secret: string, msg: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}

// időben állandó összehasonlítás (a hossz eltérése önmagában nem titok)
export function safeEqual(a: string, b: string): boolean {
  const x = enc.encode(a), y = enc.encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return d === 0;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// leiratkozó token: <felhasználó-azonosító>.<aláírás> – az aláírás HMAC-SHA256(NOTIFY_SECRET, 'naplo-leiratkozas:' + id),
// 128 bitre vágva. Nem jár le (a régi levél linkje is működjön); más célra (cron) nem használható.
export async function signToken(secret: string, userId: string): Promise<string> {
  const sig = b64url((await hmac(secret, 'naplo-leiratkozas:' + userId)).slice(0, 16));
  return userId + '.' + sig;
}

export async function verifyToken(secret: string, token: string | null): Promise<string | null> {
  if (!secret || !token || token.length > 100) return null;
  const i = token.indexOf('.');
  const id = token.slice(0, i).toLowerCase(), sig = token.slice(i + 1);
  if (i < 0 || !UUID_RE.test(id)) return null;
  const want = b64url((await hmac(secret, 'naplo-leiratkozas:' + id)).slice(0, 16));
  return safeEqual(sig, want) ? id : null;
}

export function escHtml(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

// egy osztály darabszámai (a naplo_notify_collect kimenete)
export type ClassCounts = { o: string; uz?: number; ie?: number; ir?: number; ib?: number; es?: number; je?: number; fe?: number; hi?: number; kp?: number };
export type Digest = { n: number; classes: ClassCounts[] };

const LABELS: [keyof ClassCounts, string, string][] = [
  ['uz', '✉️', 'új üzenet'],
  // 📷 naplo-14.sql: az új üzenetekhez csatolt képek száma – a képet nem küldjük, csak megemlítjük („📷 1 kép”)
  ['kp', '📷', 'kép'],
  ['ib', '📨', 'új, elbírálandó igazolás'],
  ['ie', '✅', 'elfogadott igazolás'],
  ['ir', '❌', 'elutasított igazolás'],
  ['es', '🗓', 'új naptáresemény (a következő 2 hétben)'],
  ['je', '🔢', 'új jegy'],
  ['fe', '📝', 'új feljegyzés'],
  ['hi', '🕐', 'rögzített hiányzás / késés'],
];

// egy osztály tételei szövegesen: ['✉️ 2 új üzenet', …] – csak darabszám, tartalom nélkül
export function classItems(c: ClassCounts): string[] {
  const out: string[] = [];
  for (const [k, ico, label] of LABELS) {
    const v = Number(c[k] ?? 0);
    if (Number.isFinite(v) && v > 0) out.push(ico + ' ' + Math.floor(v) + ' ' + label);
  }
  return out;
}

// a nevet csak a megszólításhoz használjuk; vezérlőjel, túl hosszú név nélkül
export function cleanName(s: unknown): string {
  return String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

export function freqText(freq: string): string {
  return freq === 'napi' ? 'naponta legfeljebb egy összefoglaló levél' : 'legfeljebb negyedóránként egy összefoglaló levél';
}

export type Mail = { subject: string; text: string; html: string };

// a teljes levél (tárgy, szöveges és HTML-változat) – a MiTudi Auth-levelek stílusában
export function buildDigest(o: { name: string; freq: string; data: Digest; unsubUrl: string; appUrl?: string }): Mail {
  const app = o.appUrl || APP_URL;
  const name = cleanName(o.name);
  const classes = (o.data?.classes || []).map((c) => ({ o: cleanName(c.o) || '–', items: classItems(c) })).filter((c) => c.items.length);
  // a kép (kp) nem külön újdonság: az üzenetéhez tartozik
  const total = (o.data?.classes || []).reduce((a, c) => a + LABELS.reduce((b, [k]) => b + (k === 'kp' ? 0 : Math.max(0, Math.floor(Number(c[k] ?? 0)) || 0)), 0), 0);
  const subject = '🔔 ' + total + ' újdonság a Tanári naplóban – MiTudi';
  const hello = name ? 'Kedves ' + name + '!' : 'Kedves Felhasználó!';
  const intro = 'Az előző értesítés óta ez történt a MiTudi Tanári naplóban:';
  const privacy = 'Adatvédelmi okból a levélben nincs benne az üzenetek, igazolások, jegyek és feljegyzések tartalma – ezeket belépés után a naplóban látod.';
  const why = 'Azért kapod ezt a levelet, mert a Tanári naplóban bekapcsoltad az e-mail-értesítést (' + freqText(o.freq) + '). ' +
    'Módosítás: Tanári napló → 👤 Fiókom → 🔔 E-mail-értesítések.';

  const text = [
    hello, '', intro, '',
    ...classes.flatMap((c) => [c.o + ':', ...c.items.map((i) => '  - ' + i.replace(/^\S+ /, '')), '']),
    'Megnyitás: ' + app, '', privacy, '', why,
    'Leiratkozás egy kattintással: ' + o.unsubUrl, '',
    '— MiTudi · https://mitudi.hu · Ez egy automatikus levél, kérjük, ne válaszolj rá. Kérdés esetén: mitudi.hibak@gmail.com',
  ].join('\n');

  const rows = classes.map((c) =>
    '<tr><td style="padding:10px 12px;border-top:1px solid #e3e8f5;vertical-align:top;font-weight:700;color:#1f50d2;white-space:nowrap;">' + escHtml(c.o) + '</td>' +
    '<td style="padding:10px 12px;border-top:1px solid #e3e8f5;font-size:15px;line-height:1.7;color:#1b2440;">' + c.items.map(escHtml).join('<br>') + '</td></tr>').join('');
  const u = escHtml(o.unsubUrl), a = escHtml(app);
  const html = `<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${escHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#eef2fb;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#eef2fb;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 18px rgba(31,79,209,.12);font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
<tr><td align="center" style="background:#1f50d2;padding:26px 20px 22px;">
<img src="${LOGO_URL}" width="64" height="64" alt="MiTudi" style="display:block;border:0;border-radius:14px;">
<div style="color:#ffffff;font-size:22px;font-weight:700;margin-top:10px;letter-spacing:.3px;">MiTudi</div>
<div style="color:#c9d6ff;font-size:13px;margin-top:2px;">Tanári napló</div>
</td></tr>
<tr><td style="padding:30px 30px 8px;color:#1b2440;">
<h1 style="margin:0 0 12px;font-size:21px;line-height:1.3;color:#1b2440;">🔔 Újdonságok a naplóban</h1>
<p style="margin:0 0 6px;font-size:15px;line-height:1.6;color:#3a4566;">${escHtml(hello)}</p>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3a4566;">${escHtml(intro)}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;border:1px solid #e3e8f5;border-radius:12px;border-collapse:separate;overflow:hidden;">${rows}</table>
<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr><td align="center" style="border-radius:12px;background:#f2a516;">
<a href="${a}" style="display:inline-block;padding:14px 30px;font-size:16px;font-weight:700;color:#1b2440;text-decoration:none;border-radius:12px;">📒 Megnyitom a naplót</a>
</td></tr></table>
<div style="margin:24px 0 0;padding:12px 14px;background:#eef2fb;border-left:4px solid #1f50d2;border-radius:8px;font-size:13.5px;line-height:1.5;color:#3a4566;">🔒 ${escHtml(privacy)}</div>
<p style="margin:20px 0 24px;font-size:12.5px;line-height:1.5;color:#7a84a3;">${escHtml(why)}<br><a href="${u}" style="color:#1f50d2;">Leiratkozás egy kattintással</a></p>
</td></tr>
<tr><td align="center" style="background:#f6f8fd;padding:16px 20px;border-top:1px solid #e3e8f5;font-size:12px;line-height:1.5;color:#8a93ad;">
<a href="https://mitudi.hu" style="color:#1f50d2;text-decoration:none;font-weight:600;">mitudi.hu</a> · Interaktív tanulás, ingyen<br>
${escHtml(bottom)}
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject, text, html };
}

// ============================================================ futtatás (függőségek kívülről, hogy tesztelhető legyen)

export type ClaimRow = { r_log: number; r_user: string; r_email: string; r_name: string; r_freq: string; r_items: number; r_data: Digest };
export type OutMail = { from: string; to: string; subject: string; text: string; html: string; headers: Record<string, string>; replyTo?: string };
export type Deps = {
  env: (k: string) => string | undefined;
  fetch: typeof fetch;
  makeSender: () => { send: (m: OutMail) => Promise<void>; close: () => void };
  now?: () => number;
};

function functionUrl(env: Deps['env']): string {
  return (env('NOTIFY_FUNCTION_URL') || (String(env('SUPABASE_URL') || '').replace(/\/+$/, '') + '/functions/v1/naplo-ertesito'));
}

async function rpc(deps: Deps, name: string, args: Record<string, unknown>): Promise<unknown> {
  const url = String(deps.env('SUPABASE_URL') || '').replace(/\/+$/, '') + '/rest/v1/rpc/' + name;
  const key = deps.env('SUPABASE_SERVICE_ROLE_KEY') || '';
  const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: key };
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key; // régi (JWT) kulcs; az új sb_secret_ kulcs csak az apikey fejlécben
  const r = await deps.fetch(url, { method: 'POST', headers, body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + name + ': HTTP ' + r.status);
  return await r.json();
}

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const plain = (t: string, status = 200) => new Response(t, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function runDigest(deps: Deps): Promise<{ claimed: number; sent: number; failed: number }> {
  const env = deps.env, now = deps.now || Date.now, t0 = now();
  const secret = env('NOTIFY_SECRET') || '', user = env('SMTP_USER') || '';
  const rows = (await rpc(deps, 'naplo_notify_claim', {
    p_limit: LIMITS.batch, p_global_cap: LIMITS.globalPerDay, p_user_cap: LIMITS.perUserPerDay,
  }) || []) as ClaimRow[];
  let sent = 0, failed = 0, streak = 0;
  if (!rows.length) return { claimed: 0, sent, failed };
  const fromName = cleanName(env('MAIL_FROM_NAME')).replace(/"/g, '') || 'MiTudi Tanári napló';
  const base = functionUrl(env);
  const sender = deps.makeSender();
  try {
    for (const row of rows) {
      let ok = false;
      if (streak < LIMITS.maxFailStreak && now() - t0 < LIMITS.timeBudgetMs) {
        try {
          const unsubUrl = base + '?leiratkozas=' + encodeURIComponent(await signToken(secret, row.r_user));
          const m = buildDigest({ name: row.r_name, freq: row.r_freq, data: row.r_data, unsubUrl });
          await sender.send({
            from: '"' + fromName + '" <' + user + '>', to: row.r_email, subject: m.subject, text: m.text, html: m.html,
            headers: {
              'List-Unsubscribe': '<' + unsubUrl + '>',
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
              'Auto-Submitted': 'auto-generated',
              'X-Auto-Response-Suppress': 'All',
            },
          });
          ok = true; streak = 0;
        } catch (e) {
          streak++;
          console.error('küldési hiba (log ' + row.r_log + '):', e instanceof Error ? e.message.slice(0, 200) : 'ismeretlen');
        }
      }
      if (ok) sent++; else failed++;
      try { await rpc(deps, 'naplo_notify_done', { p_log: row.r_log, p_ok: ok }); }
      catch (e) { console.error('lezárási hiba (log ' + row.r_log + '):', e instanceof Error ? e.message : 'ismeretlen'); }
    }
  } finally {
    sender.close();
  }
  return { claimed: rows.length, sent, failed };
}

// ============================================================ tanári kérelmek levelei (supabase/naplo-7.sql)

export type TeacherMailRow = { r_log: number; r_kind: 'admin' | 'dontes'; r_to: string; r_data: Record<string, unknown> };

// egyszerű levél a MiTudi-stílusban: cím, bekezdések (sima szöveg), opcionális tétellista és gomb
export function simpleMail(o: { subject: string; title: string; paras: string[]; items?: string[]; button?: [string, string]; footer?: string; bottom?: string }): Mail {
  const bottom = o.bottom || 'Ez egy automatikus levél, kérjük, ne válaszolj rá. Kérdés esetén: mitudi.hibak@gmail.com';
  const items = (o.items || []).filter(Boolean);
  const text = [
    ...o.paras.flatMap((p) => [p, '']),
    ...(items.length ? [...items.map((i) => '  - ' + i), ''] : []),
    ...(o.button ? [o.button[0].replace(/^\S+ /, '') + ': ' + o.button[1], ''] : []),
    ...(o.footer ? [o.footer, ''] : []),
    '— MiTudi · https://mitudi.hu · ' + bottom,
  ].join('\n');
  const ps = o.paras.map((p) => '<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3a4566;">' + escHtml(p).replace(/\n/g, '<br>') + '</p>').join('');
  const list = items.length ? '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:4px 0 20px;border:1px solid #e3e8f5;border-radius:12px;border-collapse:separate;overflow:hidden;">' +
    items.map((i, n) => '<tr><td style="padding:10px 12px;' + (n ? 'border-top:1px solid #e3e8f5;' : '') + 'font-size:15px;line-height:1.5;color:#1b2440;">' + escHtml(i) + '</td></tr>').join('') + '</table>' : '';
  const btn = o.button ? '<table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:8px auto 0;"><tr><td align="center" style="border-radius:12px;background:#f2a516;">' +
    '<a href="' + escHtml(o.button[1]) + '" style="display:inline-block;padding:14px 30px;font-size:16px;font-weight:700;color:#1b2440;text-decoration:none;border-radius:12px;">' + escHtml(o.button[0]) + '</a></td></tr></table>' : '';
  const foot = o.footer ? '<p style="margin:20px 0 24px;font-size:12.5px;line-height:1.5;color:#7a84a3;">' + escHtml(o.footer) + '</p>' : '<div style="height:24px"></div>';
  const html = `<!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${escHtml(o.subject)}</title></head>
<body style="margin:0;padding:0;background:#eef2fb;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#eef2fb;">
<tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 18px rgba(31,79,209,.12);font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
<tr><td align="center" style="background:#1f50d2;padding:26px 20px 22px;">
<img src="${LOGO_URL}" width="64" height="64" alt="MiTudi" style="display:block;border:0;border-radius:14px;">
<div style="color:#ffffff;font-size:22px;font-weight:700;margin-top:10px;letter-spacing:.3px;">MiTudi</div>
<div style="color:#c9d6ff;font-size:13px;margin-top:2px;">Tanári napló</div>
</td></tr>
<tr><td style="padding:30px 30px 8px;color:#1b2440;">
<h1 style="margin:0 0 12px;font-size:21px;line-height:1.3;color:#1b2440;">${escHtml(o.title)}</h1>
${ps}${list}${btn}${foot}
</td></tr>
<tr><td align="center" style="background:#f6f8fd;padding:16px 20px;border-top:1px solid #e3e8f5;font-size:12px;line-height:1.5;color:#8a93ad;">
<a href="https://mitudi.hu" style="color:#1f50d2;text-decoration:none;font-weight:600;">mitudi.hu</a> · Interaktív tanulás, ingyen<br>
Ez egy automatikus levél, kérjük, ne válaszolj rá. Kérdés esetén: mitudi.hibak@gmail.com
</td></tr>
</table>
</td></tr></table>
</body></html>`;
  return { subject: o.subject, text, html };
}

// a főadminnak: új tanári kérelmek (csak név és iskola; a többit belépés után látja)
export function buildAdminMail(data: { n?: number; items?: { name?: string; school?: string }[] }, adminUrl = ADMIN_URL): Mail {
  const items = (data?.items || []).map((x) => {
    const nm = cleanName(x?.name) || '–', sc = cleanName(String(x?.school ?? '')).slice(0, 160);
    return sc ? nm + ' – ' + sc : nm;
  });
  const n = Math.max(Math.floor(Number(data?.n) || 0), items.length);
  const more = n > items.length ? ['… és még ' + (n - items.length) + ' kérelem'] : [];
  return simpleMail({
    subject: '🍎 ' + (n === 1 ? 'Új tanári kérelem' : n + ' új tanári kérelem') + ' – MiTudi',
    title: '🍎 Új tanári jogosultság-kérelem',
    paras: [n === 1 ? 'Új tanári jogosultság-kérelem érkezett a Tanári naplóban:' : n + ' új tanári jogosultság-kérelem érkezett a Tanári naplóban:'],
    items: items.concat(more),
    button: ['🛡 Kérelmek elbírálása', adminUrl],
    footer: 'Azért kapod ezt a levelet, mert a MiTudi Tanári napló főadminja vagy. A kérelmek részleteit (tantárgyak, megjegyzés, e-mail-cím) belépés után a Főadmin oldalon látod.',
  });
}

// a kérelmezőnek: a döntés (jóváhagyva / elutasítva / visszavonva) a főadmin indoklásával
export function buildDecisionMail(data: { name?: string; status?: string; reason?: string | null }, appUrl = APP_URL): Mail {
  const name = cleanName(data?.name);
  const reason = String(data?.reason ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, 500);
  const hello = name ? 'Kedves ' + name + '!' : 'Kedves Felhasználó!';
  const st = data?.status;
  const t = st === 'approved'
    ? { s: '✅ Tanári jogosultság jóváhagyva – MiTudi', h: '✅ Jóváhagytuk a kérelmedet', p: 'A MiTudi Tanári naplóban kért tanári jogosultságodat jóváhagytuk. Mostantól létrehozhatsz osztályt, és elfogadhatsz szaktanári meghívót.' }
    : st === 'revoked'
      ? { s: 'Tanári jogosultság visszavonva – MiTudi', h: 'Tanári jogosultság visszavonva', p: 'A MiTudi Tanári naplóban a tanári jogosultságodat visszavontuk: új osztályt nem hozhatsz létre, és új szaktanári meghívót nem fogadhatsz el. A meglévő osztályaidat továbbra is eléred.' }
      : { s: 'Tanári kérelmed elbírálva – MiTudi', h: 'A kérelmedet nem hagytuk jóvá', p: 'A MiTudi Tanári naplóban beküldött tanári jogosultság-kérelmedet most nem hagytuk jóvá. Ha szerinted tévedés történt, a naplóban módosíthatod és újra beküldheted.' };
  return simpleMail({
    subject: t.s, title: t.h,
    paras: [hello, t.p, ...(reason ? ['Indoklás: ' + reason] : [])],
    button: ['📒 Megnyitom a naplót', appUrl],
    footer: 'Azért kapod ezt a levelet, mert a MiTudi Tanári naplóban tanári jogosultságot kértél.',
  });
}

// ============================================================ 💬 Írj nekünk (supabase/visszajelzes.sql)

export const FEEDBACK_LIMITS = { batch: 20, perDay: 100 };
export const FEEDBACK_TOPICS: Record<string, string> = { otlet: '💡 Ötlet', hiba: '🐞 Hibajelzés', kerdes: '❓ Kérdés', dicseret: '👍 Dicséret', tanari: '🍎 Tanári kérés', egyeb: '✉️ Egyéb' };
export type FeedbackRow = { r_log: number; r_to: string; r_data: Record<string, unknown> };
const EMAIL_RE = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[^\s@<>"',;]{2,}$/;
export function cleanEmail(s: unknown): string { const e = String(s ?? '').trim(); return EMAIL_RE.test(e) ? e : ''; }

// a főadminnak: a felhasználó teljes üzenete; „Válasz” a küldő címére (Reply-To)
export function buildFeedbackMail(d: Record<string, unknown>, adminUrl = ADMIN_URL + '?f=uzenet'): Mail & { replyTo: string } {
  const topic = FEEDBACK_TOPICS[String(d?.topic ?? '')] || FEEDBACK_TOPICS.egyeb;
  const subj = String(d?.subject ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120) || '(tárgy nélkül)';
  const body = String(d?.body ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').trim().slice(0, 8000);
  const name = cleanName(d?.name), email = cleanEmail(d?.email);
  const page = String(d?.page ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 200);
  const when = (() => { try { return new Date(String(d?.created_at)).toLocaleString('hu-HU', { timeZone: 'Europe/Budapest' }); } catch (_) { return ''; } })();
  const m = simpleMail({
    subject: topic.replace(/^\S+ /, '💬 ') + ': ' + subj + ' – MiTudi',
    title: topic + ': ' + subj,
    paras: [body],
    items: [
      'Feladó: ' + (name ? name + ' – ' : '') + (email || 'ismeretlen cím'),
      ...(when ? ['Küldve: ' + when] : []),
      ...(page ? ['Oldal: ' + page] : []),
    ],
    button: ['🛡 Összes üzenet a Főadmin oldalon', adminUrl],
    footer: 'Az üzenetet a MiTudi „💬 Írj nekünk” oldalán küldték, belépett, megerősített e-mail-címmel. A „Válasz” gombbal közvetlenül a feladónak írsz.',
    bottom: 'Felhasználói üzenet a MiTudi weboldaláról (💬 Írj nekünk).',
  });
  return { ...m, replyTo: email };
}

export async function runFeedbackMails(deps: Deps): Promise<{ claimed: number; sent: number; failed: number }> {
  const env = deps.env, now = deps.now || Date.now, t0 = now();
  const user = env('SMTP_USER') || '';
  const rows = (await rpc(deps, 'mitudi_feedback_mail_claim', { p_limit: FEEDBACK_LIMITS.batch, p_global_cap: FEEDBACK_LIMITS.perDay }) || []) as FeedbackRow[];
  let sent = 0, failed = 0, streak = 0;
  if (!rows.length) return { claimed: 0, sent, failed };
  const sender = deps.makeSender();
  try {
    for (const row of rows) {
      let ok = false;
      if (streak < LIMITS.maxFailStreak && now() - t0 < LIMITS.timeBudgetMs && row.r_to) {
        try {
          const m = buildFeedbackMail(row.r_data);
          await sender.send({
            from: '"MiTudi – Írj nekünk" <' + user + '>', to: row.r_to, subject: m.subject, text: m.text, html: m.html,
            ...(m.replyTo ? { replyTo: m.replyTo } : {}),
            headers: { 'Auto-Submitted': 'auto-generated', 'X-Auto-Response-Suppress': 'All' },
          });
          ok = true; streak = 0;
        } catch (e) {
          streak++;
          console.error('küldési hiba (üzenet log ' + row.r_log + '):', e instanceof Error ? e.message.slice(0, 200) : 'ismeretlen');
        }
      }
      if (ok) sent++; else failed++;
      try { await rpc(deps, 'mitudi_feedback_mail_done', { p_log: row.r_log, p_ok: ok }); }
      catch (e) { console.error('lezárási hiba (üzenet log ' + row.r_log + '):', e instanceof Error ? e.message : 'ismeretlen'); }
    }
  } finally {
    sender.close();
  }
  return { claimed: rows.length, sent, failed };
}

export async function runTeacherMails(deps: Deps): Promise<{ claimed: number; sent: number; failed: number }> {
  const env = deps.env, now = deps.now || Date.now, t0 = now();
  const user = env('SMTP_USER') || '';
  const rows = (await rpc(deps, 'naplo_teacher_mail_claim', { p_limit: TEACHER_LIMITS.batch, p_global_cap: TEACHER_LIMITS.perDay }) || []) as TeacherMailRow[];
  let sent = 0, failed = 0, streak = 0;
  if (!rows.length) return { claimed: 0, sent, failed };
  const fromName = cleanName(env('MAIL_FROM_NAME')).replace(/"/g, '') || 'MiTudi Tanári napló';
  const sender = deps.makeSender();
  try {
    for (const row of rows) {
      let ok = false;
      if (streak < LIMITS.maxFailStreak && now() - t0 < LIMITS.timeBudgetMs && row.r_to) {
        try {
          const m = row.r_kind === 'admin' ? buildAdminMail(row.r_data as never) : buildDecisionMail(row.r_data as never);
          await sender.send({
            from: '"' + fromName + '" <' + user + '>', to: row.r_to, subject: m.subject, text: m.text, html: m.html,
            headers: { 'Auto-Submitted': 'auto-generated', 'X-Auto-Response-Suppress': 'All' },
          });
          ok = true; streak = 0;
        } catch (e) {
          streak++;
          console.error('küldési hiba (tanári log ' + row.r_log + '):', e instanceof Error ? e.message.slice(0, 200) : 'ismeretlen');
        }
      }
      if (ok) sent++; else failed++;
      try { await rpc(deps, 'naplo_teacher_mail_done', { p_log: row.r_log, p_ok: ok }); }
      catch (e) { console.error('lezárási hiba (tanári log ' + row.r_log + '):', e instanceof Error ? e.message : 'ismeretlen'); }
    }
  } finally {
    sender.close();
  }
  return { claimed: rows.length, sent, failed };
}

export async function handle(req: Request, deps: Deps): Promise<Response> {
  const env = deps.env, url = new URL(req.url);
  const secret = env('NOTIFY_SECRET') || '';
  if (secret.length < 32) return plain('A függvény nincs beállítva (NOTIFY_SECRET).', 500);

  // --- leiratkozás (GET: link a levélben; POST: egy kattintásos, RFC 8058)
  const tok = url.searchParams.get('leiratkozas');
  if (tok !== null) {
    if (req.method !== 'GET' && req.method !== 'POST') return plain('Nem támogatott kérés.', 405);
    const id = await verifyToken(secret, tok);
    let ok = false;
    if (id) {
      try { ok = (await rpc(deps, 'naplo_notify_unsubscribe', { p_user: id })) === true; }
      catch (e) { console.error('leiratkozási hiba:', e instanceof Error ? e.message : 'ismeretlen'); }
    }
    if (req.method === 'POST') return plain(ok ? 'Leiratkoztál.' : 'Érvénytelen vagy lejárt link.', ok ? 200 : 400);
    return new Response(null, { status: 303, headers: { Location: APP_URL + '?leiratkozas=' + (ok ? 'ok' : 'hiba'), 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  }

  // --- időzített futás (csak a titkos fejléccel)
  if (req.method !== 'POST') return plain('Nem található.', 404);
  if (!safeEqual(req.headers.get('x-cron-secret') || '', secret)) return plain('Nincs jogosultság.', 401);
  if (!env('SMTP_USER') || !env('SMTP_PASS')) return json({ ok: false, error: 'SMTP_USER / SMTP_PASS nincs beállítva' }, 500);
  let r: { claimed: number; sent: number; failed: number };
  try {
    r = await runDigest(deps);
    console.log('naplo-ertesito: lefoglalva ' + r.claimed + ', elküldve ' + r.sent + ', hiba ' + r.failed);
  } catch (e) {
    console.error('naplo-ertesito hiba:', e instanceof Error ? e.message : 'ismeretlen');
    return json({ ok: false, error: 'belső hiba' }, 500);
  }
  // tanári kérelmek levelei: ha a naplo-7.sql még nincs fent (HTTP 404), csendben kimarad – az összefoglalókat nem zavarja
  let teacher: { claimed: number; sent: number; failed: number } | null = null;
  try {
    teacher = await runTeacherMails(deps);
    if (teacher.claimed) console.log('naplo-ertesito (tanári kérelmek): lefoglalva ' + teacher.claimed + ', elküldve ' + teacher.sent + ', hiba ' + teacher.failed);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'ismeretlen';
    if (!/HTTP 404/.test(msg)) console.error('naplo-ertesito (tanári kérelmek) hiba:', msg);
  }
  // 💬 Írj nekünk üzenetek: ha a visszajelzes.sql még nincs fent (HTTP 404), csendben kimarad
  let feedback: { claimed: number; sent: number; failed: number } | null = null;
  try {
    feedback = await runFeedbackMails(deps);
    if (feedback.claimed) console.log('naplo-ertesito (üzenetek): lefoglalva ' + feedback.claimed + ', elküldve ' + feedback.sent + ', hiba ' + feedback.failed);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'ismeretlen';
    if (!/HTTP 404/.test(msg)) console.error('naplo-ertesito (üzenetek) hiba:', msg);
  }
  return json({ ok: true, ...r, teacher, feedback });
}

// ============================================================ valódi futtatókörnyezet (Supabase Edge Runtime)

export function gmailSender(env: Deps['env']) {
  const t = nodemailer.createTransport({
    host: env('SMTP_HOST') || 'smtp.gmail.com',
    port: Number(env('SMTP_PORT') || 465),
    secure: true, // 465: TLS a kapcsolat elejétől (a Supabase a 25-ös és 587-es portot tiltja)
    auth: { user: env('SMTP_USER') || '', pass: env('SMTP_PASS') || '' },
    pool: true, maxConnections: 1, maxMessages: 100,
    connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000,
  });
  return {
    send: async (m: OutMail) => { await t.sendMail(m); },
    close: () => { try { t.close(); } catch (_) { /* */ } },
  };
}

if (typeof Deno !== 'undefined' && !Deno.env.get('NAPLO_TEST')) {
  const env = (k: string) => Deno.env.get(k);
  Deno.serve((req) => handle(req, { env, fetch, makeSender: () => gmailSender(env) }));
}
