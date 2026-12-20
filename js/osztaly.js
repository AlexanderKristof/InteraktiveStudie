/* MiTudi – 🏫 Osztályterem.
 * Bárki létrehoz egy osztálytermet (név) → belépési kód + meghívó link (#/osztaly/KOD) + QR-kód. A tagok becenévvel,
 * fiók nélkül lépnek be (Supabase névtelen munkamenet, ugyanaz, mint a párbajszobáknál: S.sb – js/szobak.js).
 * A tagok eredményei mindenből automatikusan bekerülnek, és az osztályterem minden tagja látja mindenki eredményét.
 *
 * Útvonalak: #/osztaly (hub: létrehozás, belépés kóddal, Osztálytermeim)  ·  #/osztaly/KOD (az osztályterem)
 * Adatbázis: supabase/osztaly.sql (classes, class_members, class_events + RLS + RPC-k).
 *
 * Eseménygyűjtés (S.classEvent): a meglévő naplózási pontok becsomagolásával, a többi fájl érintése nélkül:
 *   - S.logAnswer (lecke-/modell-/egyetemi kvíz, Tesztközpont) → válaszpuffer témánként;
 *   - S.store.set figyelése: 'teszt.history' (teszt / okos ismétlés vége), 'progress' (lecke elvégezve),
 *     'lepesek' (feladatmegoldó), 'szabadulo' (szabadulószoba teljesítve);
 *   - közvetlen hívás: Igaz vagy hamis vége (js/tanulas.js), párbajszoba végeredménye (js/szobak.js).
 * Kvíz- és feladatmegoldó-válaszok témánként összesítve egy eseményt adnak (oldalváltáskor / 2 perc szünet után).
 * Minden esemény MINDEN aktív tagságba megy (a tag osztálytermenként szüneteltetheti a küldést) – így az
 * „eredmények mindenből” elv teljesül, és nem kell minden alkalommal választani. Kivétel: az osztálytermi párbaj
 * eredménye csak abba az osztályterembe megy, amelyikből a párbajt indították.
 * Offline: az események az S.store 'osztaly.sor' sorában várnak, és internetkapcsolatkor feltöltődnek
 * (kliensazonosítóval – duplikáció nélkül).
 *
 * Pontok: a kliens javasolt pontot küld, de a szerver (supabase/osztaly-3.sql) számolja újra / korlátozza fajtánként,
 * szűri az ismétlést, és tagonként óránként 30 000, naponta 100 000 pont a keret. Az eredményt (helyes / összes)
 * továbbra is a kliens jelenti, ezért hivatalos értékeléshez nem, tanórai motivációhoz igen. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  /* eseményből jövő link: csak belső, ártalmatlan hash-útvonal (XSS ellen) */
  function safeHref(h) { h = String(h || ''); return /^#\//.test(h) && !/["'<>\s\\]/.test(h) ? h : '#/osztaly'; }
  var HOME = 'https://mitudi.hu/';
  var MK = 'osztaly.tagsag', QK = 'osztaly.sor', NK = 'osztaly.nick', PK = 'osztaly.parbaj';
  var ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var MAXQ = 600, PAGE = 1000, MAXEV = 20000, POLL = 20000, IDLE = 120000;
  var OFFLINE = S.t('Az osztályteremhez internet kell – nyisd meg a https://mitudi.hu oldalon.');
  var cleanup = null;

  /* ================= segédek ================= */
  function online() { return S.sb ? S.sb.online() : (/^https?:$/.test(location.protocol) && navigator.onLine !== false); }
  function rnd(n) {
    if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  }
  function rid() { var s = ''; for (var i = 0; i < 12; i++) s += ALPHA.charAt(rnd(ALPHA.length)); return s; }
  function fmt(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function pct(c, t) { return t ? Math.round(c / t * 100) : null; }
  /* vezérlő-, láthatatlan és irányváltó jelek (megszemélyesítés ellen; a szerver – osztaly-2.sql – ugyanezeket szűri) */
  var INVIS = /[\u0000-\u001f\u007f<>\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g;
  /* levágás úgy, hogy ne maradjon félbevágott emoji (magányos UTF-16 pótlókód) */
  function cut(s, n) { s = String(s).slice(0, n); return /[\ud800-\udbff]$/.test(s) ? s.slice(0, -1) : s; }
  function cleanNick(s) {
    s = String(s || '').replace(INVIS, '');
    if (S.szoba && S.szoba.cleanNick) return S.szoba.cleanNick(s);
    return cut(s.replace(/\s+/g, ' ').trim(), 20);
  }
  function cleanName(s) { return cut(String(s || '').replace(INVIS, '').replace(/\s+/g, ' ').trim(), 60); }
  function baseUrl() {
    var h = location.hostname;
    if (/^https?:$/.test(location.protocol) && h && h !== 'localhost' && h !== '127.0.0.1' && !/^(192\.168|10)\./.test(h)) return location.origin + location.pathname;
    return HOME;
  }
  function inviteUrl(code) { return baseUrl() + '#/osztaly/' + code; }
  function when(ts) {
    var d = new Date(ts), now = new Date(), t = d.toLocaleTimeString(S.locale || 'hu-HU', { hour: '2-digit', minute: '2-digit' });
    if (!isFinite(d.getTime())) return '';
    if (d.toDateString() === now.toDateString()) return S.t('ma') + ' ' + t;
    var y = new Date(now); y.setDate(y.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return S.t('tegnap') + ' ' + t;
    return d.toLocaleDateString(S.locale || 'hu-HU', { month: 'short', day: 'numeric' }) + ' ' + t;
  }
  function crumbs(last) {
    return '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span>' + (last ? '<a href="#/osztaly">' + S.t('Osztályterem') + '</a><span>›</span><span>' + esc(last) + '</span>' : '<span>' + S.t('Osztályterem') + '</span>') + '</nav>';
  }
  function offlineCard() {
    return '<div class="card pad ot-warn"><p><b>📡 ' + esc(OFFLINE) + '</b></p><p class="muted">' + S.t('Az eredményeid közben is gyűlnek: ha egy osztályterem tagja vagy, internetkapcsolatkor automatikusan feltöltődnek.') + '</p>' +
      '<p><a class="btn primary" href="' + HOME + '#/osztaly">' + S.t('🌐 mitudi.hu megnyitása') + '</a></p></div>';
  }
  var ERR = {
    nincs_ilyen: S.t('Nincs ilyen osztályterem. Ellenőrizd a kódot (a 0 és az O, az 1 és az I nem fordul elő benne).'),
    lezart: S.t('Ebbe az osztályterembe most nem lehet belépni – a létrehozó lezárta a belépést.'),
    archivalt: S.t('Ez az osztályterem archivált – új tag már nem léphet be.'),
    tele: S.t('Ez az osztályterem megtelt (legfeljebb 500 tag).'),
    foglalt_becenev: S.t('Ezt a becenevet már valaki használja ebben az osztályteremben – válassz másikat.'),
    tul_sok_osztaly: S.t('Ma már sok osztálytermet hoztál létre – holnap újra próbálhatod.'),
    ures_nev: S.t('Adj nevet az osztályteremnek.'),
    ures_becenev: S.t('Adj meg egy becenevet.'),
    nem_gazda: S.t('Ezt csak az osztályterem létrehozója teheti meg.'),
    napi_limit: S.t('Ma már nagyon sok eredményed érkezett – a többi holnap töltődik fel.'),
    tul_sok_proba: S.t('Túl sok hibás kódot próbáltál – várj egy órát, és utána próbáld újra (ellenőrizd a kódot a létrehozónál).'),
    nincs_munkamenet: S.t('A névtelen belépés nem sikerült – frissítsd az oldalt, és próbáld újra.'),
    nincs_tanari_fiok: S.t('Ehhez lépj be a Tanári naplóba a tanári fiókoddal (👤 a fejlécben, vagy a Tanári napló oldalán), majd próbáld újra.'),
    nincs_igazolva: S.t('Előbb erősítsd meg a Tanári napló fiókod e-mail-címét (a regisztrációkor kapott levélben).'),
    nincs_profil: S.t('Előbb add meg a neved a Tanári naplóban (👤 Fiókom).'),
    nem_tanar: S.t('Tanári osztályterem csak olyan Tanári napló fiókkal jelölhető, amelyikhez tartozik napló-osztály: hozz létre egyet a Tanári naplóban, vagy fogadj el egy szaktanári meghívót.'),
    lejart_jel: S.t('A tanári igazolás lejárt – próbáld újra.'),
    offline: S.t('Nem sikerült elérni a szervert – ellenőrizd az internetkapcsolatot, és próbáld újra.')
  };
  /* 👥 Baráti csoport / 🏫 Tanári osztályterem (supabase/osztaly-4.sql). A régi sémában nincs kind → nem jelölünk semmit. */
  function isTeacherKind(c) { return !!c && c.kind === 'tanari' && !!c.teacher_name; }
  function kindIcon(c) { return !c || !c.kind ? '🏫' : isTeacherKind(c) ? '🏫' : '👥'; }
  function kindChip(c) {
    if (!c || !c.kind) return '';
    return isTeacherKind(c)
      ? '<span class="chip ot-kind ot-kind-t" title="' + S.esc(S.t('A Tanári naplóba belépett, e-mail-címmel igazolt tanári fiók jelölte tanárinak.')) + '">' + S.t('🏫 Tanári osztályterem') + ' · ' + S.t('tanár:') + ' <b>' + esc(c.teacher_name) + '</b></span>'
      : '<span class="chip ot-kind ot-kind-b" title="' + S.esc(S.t('Bárki létrehozhatja – nem tanári fiók hozta létre.')) + '">' + S.t('👥 Baráti csoport') + '</span>';
  }
  var TIMEOUT = S.t('A szerver nem válaszolt időben. Ellenőrizd az internetkapcsolatot, és próbáld újra.');
  function errText(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (e && e.code === 'TIMEOUT') return TIMEOUT;
    for (var k in ERR) if (m.indexOf(k) >= 0) return ERR[k];
    if (e && (e.code === 'PGRST202' || e.code === 'PGRST205' || e.code === '42883' || e.code === '42P01')) return S.t('Az osztálytermek adatbázisa még nincs telepítve a szerveren – kérjük, próbáld újra később.');
    if (e && e.code === '23505') return ERR.foglalt_becenev;
    if ((e && e.code === '42501') || /row-level security|permission denied/i.test(m)) return S.t('Ehhez nincs jogosultságod ebben az osztályteremben.');
    return S.sb ? S.sb.errText(e) : S.t('Hiba történt: ') + m;
  }
  /* egy kérés legfeljebb ms ideig várhat (különben „lóg” a gomb / a feltöltés) */
  function withTimeout(p, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej({ message: 'timeout', code: 'TIMEOUT' }); }, ms || 20000);
      Promise.resolve(p).then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }
  /* egyszerre csak EGY névtelen belépés fusson: két párhuzamos signInAnonymously két külön felhasználót hozna létre,
   * és az egyik munkamenet tagságai elvesznének */
  var authP = null;
  function auth() {
    if (!authP) authP = withTimeout(S.sb.ensureAuth(), 20000).then(function (id) { authP = null; return id || S.sb.uid(); }, function (e) { authP = null; throw e; });
    return authP;
  }
  function withDb(cb, fail) {
    if (!S.sb || !online()) { fail({ message: OFFLINE }); return; }
    S.sb.ready(function (err) {
      if (err) { fail({ message: OFFLINE }); return; }
      auth().then(function (id) { cb(S.sb.client(), id); }, fail);
    });
  }

  /* ================= tagságok (a saját eszközön) =================
   * { id: osztály, c: kód, n: név, m: tagsági sor id, nick, h: gazda, on: küldés be, gone: már nem tag, arch: archivált,
   *   u: a névtelen munkamenet (felhasználó) azonosítója, amelyikhez a tagság tartozik,
   *   ses: ezen az eszközön már MÁSIK munkamenet van (pl. törölt böngészőadat) – újra be kell lépni a kóddal;
   *        addig a sorban várakozó eredmények megmaradnak, és a belépés után az új tagsághoz töltődnek fel } */
  function mlist() { var l = S.store.get(MK, []); return (Array.isArray(l) ? l : []).filter(function (m) { return m && m.id && m.m; }); }
  function msave(l) { S.store.set(MK, l); }
  function mfind(f) { return mlist().filter(f)[0] || null; }
  function mput(rec) {
    var l = mlist().filter(function (m) { return m.id !== rec.id; }), old = mfind(function (m) { return m.id === rec.id; }) || {};
    l.unshift(Object.assign({ on: true, d: Date.now() }, old, rec));
    msave(l.slice(0, 50));
  }
  function mdrop(id) { msave(mlist().filter(function (m) { return m.id !== id; })); qsave(queue().filter(function (r) { return r.class_id !== id; })); }
  /* újrabelépés után a még fel nem töltött eredmények az új tagsági sorhoz kerülnek */
  function remapQueue(classId, mid) {
    var q = queue(), n = 0;
    q.forEach(function (r) { if (r.class_id === classId && r.member_id !== mid) { r.member_id = mid; n++; } });
    if (n) { qsave(q); schedule(1500); }
  }
  /* a tagság munkamenete eltér a mostanitól → újra be kell lépni (nem dobunk el semmit) */
  function sesLost(m, uid) { return !!(m && m.u && uid && m.u !== uid); }

  /* ================= eseménysor és feltöltés ================= */
  function queue() { var q = S.store.get(QK, []); return Array.isArray(q) ? q : []; }
  function qsave(q) { S.store.set(QK, q.slice(-MAXQ)); }

  /* --- kliensoldali ellenőrzés: a szerver (osztaly.sql, osztaly-2.sql) szabályaival egyező sor, hogy egy hibás
   *     esemény ne akassza meg / ne dobassa el a többit --- */
  var TYPE_RE = /^[a-z_]{2,20}$/, CID_RE = /^[A-Za-z0-9_-]{6,40}$/, ID_RE = /^[A-Za-z0-9_-]{1,64}$/, ROOM_RE = /^[A-Z0-9]{4,8}$/;
  function int(v, lo, hi) { v = Math.round(+v); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; }
  function cleanHref(h) { if (h == null || h === '') return null; h = String(h); return h.length <= 300 && /^#\//.test(h) && !/["'<>\s\\]/.test(h) ? h : null; }
  function byteLen(s) { try { return unescape(encodeURIComponent(s)).length; } catch (e) { return s.length * 3; } }
  function fixPayload(p) {
    var o = {};
    if (!p || typeof p !== 'object' || Array.isArray(p)) return o;
    Object.keys(p).forEach(function (k) { if (k !== '__proto__' && k !== 'constructor' && p[k] != null) o[k] = p[k]; });
    ['rank', 'players', 'best', 'stars', 'raw'].forEach(function (k) {
      if (!(k in o)) return;
      var v = typeof o[k] === 'number' ? o[k] : typeof o[k] === 'string' && /^-?\d+(\.\d+)?$/.test(o[k]) ? +o[k] : NaN;
      if (isFinite(v)) o[k] = v; else delete o[k];
    });
    if ('room' in o && !(typeof o.room === 'string' && ROOM_RE.test(o.room))) delete o.room;
    ['sn', 'tn', 'key', 'mode'].forEach(function (k) { if (k in o) o[k] = cut(o[k], k === 'tn' ? 120 : 80); });
    if (Array.isArray(o.parts)) {
      o.parts = o.parts.slice(0, 20).filter(function (x) { return x && typeof x === 'object'; }).map(function (x) {
        return { g: cut(x.g || '', 80), t: cut(x.t || '', 120), sn: cut(x.sn || '', 80), tn: cut(x.tn || '', 120), c: int(x.c, 0, 1000) || 0, n: int(x.n, 0, 1000) || 0 };
      });
    } else delete o.parts;
    /* a szerver legfeljebb 4000 bájtot enged (jsonb szöveges alakban, ami a JSON.stringify-nál hosszabb) */
    if (byteLen(JSON.stringify(o)) > 3000) delete o.parts;
    if (byteLen(JSON.stringify(o)) > 3000) { o = { sn: cut(o.sn || '', 40), tn: cut(o.tn || '', 40) }; }
    return o;
  }
  function fixRow(r) {
    if (!r || typeof r !== 'object' || !ID_RE.test(r.class_id || '') || !ID_RE.test(r.member_id || '') || !CID_RE.test(r.client_id || '') || !TYPE_RE.test(r.type || '')) return null;
    var t = Date.parse(r.happened_at), o = {
      class_id: r.class_id, member_id: r.member_id, client_id: r.client_id, type: r.type,
      subject: r.subject != null && r.subject !== '' ? cut(r.subject, 80) : null, topic: r.topic != null && r.topic !== '' ? cut(r.topic, 120) : null,
      level: r.level === 'egyetem' ? 'egyetem' : 'iskolai', score: int(r.score, 0, 100000) || 0,
      correct: r.correct == null ? null : int(r.correct, 0, 1000), total: r.total == null ? null : int(r.total, 0, 1000),
      ms: r.ms == null ? null : int(r.ms, 0, 86400000), href: cleanHref(r.href), label: r.label != null && r.label !== '' ? cut(r.label, 160) : null,
      payload: fixPayload(r.payload), happened_at: isFinite(t) ? new Date(t).toISOString() : new Date().toISOString()
    };
    if (o.correct != null && o.total != null && o.correct > o.total) o.correct = o.total;
    return o;
  }

  function names(gid, tid, label) {
    var sn = '', tn = '', sj = (S.subjects || []).filter(function (s) { return s.id === gid; })[0];
    if (sj) {
      sn = (sj.icon ? sj.icon + ' ' : '') + sj.title;
      var l = (sj.lessons || []).filter(function (x) { return x.id === tid; })[0]; if (l) tn = l.title;
    } else if (gid && S.courseById && S.courseById(gid)) {
      var c = S.courseById(gid); sn = (c.icon ? c.icon + ' ' : '🎓 ') + c.title;
    } else if (gid === 'felfedezo') {
      sn = S.t('🔍 Felfedező'); if (S.models && S.models[tid]) tn = S.models[tid].title;
    }
    var p = String(label || '').split(' – ');
    if (!sn) sn = p.length > 1 ? p[0] : (label || '');
    if (!tn && tid && tid !== '_') tn = p.length > 1 ? p.slice(1).join(' – ') : (sj ? '' : label || '');
    return { sn: String(sn).slice(0, 80), tn: String(tn).slice(0, 120) };
  }
  function points(e) {
    var c = +e.correct || 0, t = +e.total || 0;
    switch (e.type) {
      case 'lecke': return 300;
      case 'igazhamis': return c * 30 + (+e.best || 0) * 50;
      case 'szoba': return c * 100 + (e.players > 1 ? ({ 1: 300, 2: 200, 3: 100 })[e.rank] || 0 : 0);
      case 'szabadulo': return 500 + (+e.stars || 0) * 250;
      case 'parbaj': return 0;
      default: return c * 100 + (t >= 5 && c === t ? 200 : 0);
    }
  }
  var EXTRA_KEYS = ['parts', 'best', 'rank', 'players', 'raw', 'room', 'stars', 'key', 'mode'];
  /* Egy esemény felvétele a sorba – minden aktív tagságba (vagy a megadott osztálytermekbe). */
  function enqueue(e, only) {
    var ms = mlist().filter(function (m) { return m.on !== false && !m.gone && !m.arch && (!only || only.indexOf(m.id) >= 0); });
    if (!ms.length) return 0;
    var nm = names(e.gid || '', e.tid || '', e.label), pay = { sn: e.sn || nm.sn, tn: e.tn || nm.tn };
    EXTRA_KEYS.forEach(function (k) { if (e[k] != null) pay[k] = e[k]; });
    if (pay.parts) pay.parts = pay.parts.slice(0, 20);
    var k = rid(), t0 = e.at ? new Date(e.at) : new Date(), at = (isFinite(t0.getTime()) ? t0 : new Date()).toISOString(), q = queue(), n = 0;
    ms.forEach(function (m) {
      var row = fixRow({ class_id: m.id, member_id: m.m, client_id: k, type: e.type, subject: e.gid || null, topic: e.tid || null,
        level: S.level === 'egyetem' ? 'egyetem' : 'iskolai', score: e.score != null ? e.score : points(e),
        correct: e.correct, total: e.total, ms: e.ms, href: e.href, label: e.label, payload: pay, happened_at: at });
      if (row) { q.push(row); n++; }
    });
    qsave(q); schedule(1500);
    return n;
  }
  S.classEvent = function (e) {
    try {
      if (!e || !e.type) return;
      var only = null;
      if (e.room) { var map = S.store.get(PK, {}); if (map[e.room]) only = [map[e.room]]; }
      if (e.key && !e.gid) {
        var kp = String(e.key).replace(/^[gt]:/, '').split('/'), lab = S.szoba && S.szoba.labelFor ? S.szoba.labelFor(e.key) : '';
        e.gid = kp[0] || ''; e.tid = kp.slice(1).join('/') || '';
        if (lab) { var lp2 = lab.split(' – '); e.sn = e.gid ? lp2[0] : ''; e.tn = e.tid ? lp2.slice(1).join(' – ') : ''; }
      }
      enqueue(e, only);
    } catch (x) { /* a gyűjtés sosem akaszthatja meg a játékot */ }
  };
  S.classQueueSize = function () { return queue().length; };

  var flushT = null, flushing = false, retryAt = 0;
  function schedule(ms) { clearTimeout(flushT); flushT = setTimeout(flush, ms == null ? 1500 : ms); }
  function isDataErr(e) { return /^(22|23)|^PGRST1/.test((e && e.code) || ''); } /* hibás adat (nem hálózat / jogosultság) */
  /* Feltöltés: tagságonként legfeljebb 100 sor egy kérésben (upsert, kliensazonosítóval – duplikáció nélkül).
   *   - hibás adat a kötegben → soronként újraküldés, csak a hibás sor esik ki;
   *   - 42501 (nem tag / archivált) → a tagság állapotát lekérdezzük; archiváláskor a sorai kiesnek, egyébként MEGMARADNAK
   *     (új munkamenet vagy eltávolítás után az újrabelépéskor feltöltődnek);
   *   - más munkamenethez tartozó tagság sorait nem küldjük (ses), amíg a kóddal újra be nem lép;
   *   - időtúllépés (20 mp) / hálózati hiba → 30 mp múlva újra. */
  function flush() {
    if (flushing || !queue().length || Date.now() < retryAt || !S.sb || !online()) return;
    flushing = true;
    function later(ms) { retryAt = Date.now() + ms; flushing = false; setTimeout(flush, ms + 500); }
    withDb(function (sb, uid) {
      /* régi (korábbi változatból maradt) sorok javítása / kiszűrése */
      var q0 = queue(), q = [];
      q0.forEach(function (r) { var v = fixRow(r); if (v) q.push(v); });
      if (JSON.stringify(q) !== JSON.stringify(q0)) qsave(q);
      var l = mlist(), by = {}, ch = false;
      l.forEach(function (m) { by[m.m] = m; if (sesLost(m, uid) && !m.ses) { m.ses = 1; ch = true; } });
      if (ch) msave(l);
      var send = q.filter(function (r) { var m = by[r.member_id]; return !m || (!m.ses && !m.gone && !m.arch); });
      if (!send.length) { flushing = false; return; }
      var first = send[0], rec = by[first.member_id], rows = send.filter(function (r) { return r.member_id === first.member_id; }).slice(0, 100);
      function done(drop, again) {
        var gone = {}; drop.forEach(function (r) { gone[r.member_id + '|' + r.client_id] = 1; });
        qsave(queue().filter(function (r) { return !gone[r.member_id + '|' + r.client_id]; }));
        flushing = false;
        if (again && queue().length) schedule(300);
      }
      function up(list) { return withTimeout(sb.from('class_events').upsert(list, { onConflict: 'member_id,client_id', ignoreDuplicates: true }), 20000); }
      /* soronként: a hibás sorok kiesnek, a jók mennek; hálózati hibánál megállunk */
      function oneByOne() {
        var ok = [], i = 0;
        function next() {
          if (i >= rows.length) { done(ok, true); return; }
          var r = rows[i++];
          up([r]).then(function (x) {
            if (!x.error || isDataErr(x.error)) { ok.push(r); next(); return; } /* elküldve, vagy javíthatatlan → eldobjuk */
            done(ok, false); later(30000);
          }, function () { done(ok, false); later(30000); });
        }
        next();
      }
      up(rows).then(function (r) {
        if (!r.error) {
          /* sikeres beküldés: a tagság ehhez a munkamenethez tartozik */
          if (rec && !rec.u) { var l2 = mlist(); l2.forEach(function (mm) { if (mm.m === rec.m && !mm.u) mm.u = uid; }); msave(l2); }
          done(rows, true); return;
        }
        var m = String(r.error.message || '') + ' ' + (r.error.code || '');
        if (/napi_limit/.test(m)) { done([], false); retryAt = Date.now() + 3600000; return; }
        if (/42501|row-level|permission/i.test(m)) {
          withTimeout(sb.from('class_members').select('id,user_id,classes(archived)').eq('id', first.member_id).maybeSingle(), 20000).then(function (x) {
            if (x.error) { later(30000); return; }
            var l3 = mlist(), arch = false;
            l3.forEach(function (mm) {
              if (mm.m !== first.member_id) return;
              if (!x.data) { if (sesLost(mm, uid)) mm.ses = 1; else mm.gone = 1; }       /* eltávolítottak, vagy új munkamenet: a sorok maradnak */
              else { mm.u = x.data.user_id; if (x.data.classes && x.data.classes.archived) { mm.arch = 1; arch = true; } }
            });
            msave(l3);
            if (arch) { done(queue().filter(function (z) { return z.member_id === first.member_id; }), true); return; } /* archivált: új eredmény már nem kerül be */
            if (!x.data) { done([], true); return; }
            later(30000);
          }, function () { later(30000); });
          return;
        }
        if (isDataErr(r.error)) { if (rows.length > 1) oneByOne(); else done(rows, true); return; }
        later(30000);
      }, function () { later(30000); });
    }, function () { flushing = false; });
  }

  /* ================= gyűjtés a meglévő naplózási pontokból ================= */
  var ab = [], lp = {}, idleT = null, testRun = null;
  function touchIdle() { clearTimeout(idleT); idleT = setTimeout(flushBuffers, IDLE); }
  function hasMembership() { return mlist().some(function (m) { return m.on !== false && !m.gone && !m.arch; }); }
  function groupParts(list) {
    var by = {}, out = [];
    list.forEach(function (a) {
      var k = a.gid + '/' + a.tid;
      if (!by[k]) { var nm = names(a.gid, a.tid, a.label); by[k] = { g: a.gid, t: a.tid, sn: nm.sn, tn: nm.tn, c: 0, n: 0, href: a.href, label: a.label }; out.push(by[k]); }
      by[k].n++; if (a.ok) by[k].c++;
    });
    return out;
  }
  /* kvízválaszok (nem teszt) és feladatmegoldó témánként egy-egy eseményként */
  function flushBuffers() {
    clearTimeout(idleT);
    var list = ab; ab = [];
    if (list.length) {
      var bySrc = {};
      list.forEach(function (a) { (bySrc[a.src] = bySrc[a.src] || []).push(a); });
      Object.keys(bySrc).forEach(function (src) {
        groupParts(bySrc[src]).forEach(function (p) {
          S.classEvent({ type: src === 'teszt' ? 'teszt' : 'kviz', gid: p.g === '_' ? '' : p.g, tid: p.t === '_' ? '' : p.t, sn: p.sn, tn: p.tn, correct: p.c, total: p.n,
            label: p.label || p.tn || p.sn, href: p.href });
        });
      });
    }
    var tk = Object.keys(lp);
    if (tk.length) {
      var L = S.lepesek || {}, GR = {};
      (L.GROUPS || []).forEach(function (g) { GR[g[0]] = g[1]; });
      tk.forEach(function (tip) {
        var x = lp[tip], T = (L.TYPES || {})[tip] || {};
        if (x.n > 0 || x.c > 0) S.classEvent({ type: 'lepesek', gid: 'lepesek-' + (T.group || ''), tid: tip, sn: '🧮 ' + (GR[T.group] || S.t('Feladatmegoldó')).replace(/^\S+\s/, '') + ' – feladatok', tn: T.title || tip,
          correct: x.c, total: Math.max(x.n, x.c), score: x.c * 100 + x.p * 100, label: S.t('🧮 Feladatmegoldó: ') + (T.title || tip), href: '#/feladatok' });
      });
      lp = {};
    }
  }
  function onTestHistory(prev, cur) {
    if (!Array.isArray(cur) || !cur[0]) return;
    prev = Array.isArray(prev) ? prev : [];
    if (prev[0] && JSON.stringify(prev[0]) === JSON.stringify(cur[0])) return;   /* nem új teszt (pl. betöltés) */
    if (prev[0] && JSON.stringify(cur[1]) !== JSON.stringify(prev[0])) return;   /* nem „unshift” – fájlból visszatöltés */
    var h = cur[0], mine = ab.filter(function (a) { return a.src === 'teszt'; });
    ab = ab.filter(function (a) { return a.src !== 'teszt'; });
    var parts = groupParts(mine), srs = /^#\/ismetles/.test(location.hash), run = testRun; testRun = null;
    var c = parts.length ? parts.reduce(function (s, p) { return s + p.c; }, 0) : Math.round((+h.pct || 0) * (+h.n || 0) / 100);
    var t = parts.length ? parts.reduce(function (s, p) { return s + p.n; }, 0) : +h.n || 0;
    var lab = (run && run.label) || (srs ? S.t('🔁 Okos ismétlés') : parts.length ? '📝 Teszt: ' + parts.slice(0, 2).map(function (p) { return p.tn || p.sn; }).join(', ') + (parts.length > 2 ? S.t(' és még ') + (parts.length - 2) + ' téma' : '') : '📝 Teszt');
    var one = parts.length === 1 ? parts[0] : null;
    S.classEvent({ type: srs ? 'ismetles' : 'teszt', gid: one ? one.g : (parts[0] ? parts[0].g : ''), tid: one ? one.t : '', sn: parts[0] ? parts[0].sn : '', tn: one ? one.tn : '',
      correct: c, total: t, ms: run ? Date.now() - run.t0 : null, mode: h.mode, label: lab, href: srs ? '#/ismetles' : (one && one.href) || '#/teszt',
      parts: parts.length > 1 ? parts.map(function (p) { return { g: p.g, t: p.t, sn: p.sn, tn: p.tn, c: p.c, n: p.n }; }) : null });
  }
  function onProgress(prev, cur) {
    prev = prev || {}; cur = cur || {};
    var fresh = Object.keys(cur).filter(function (k) { return cur[k] && cur[k].done && !(prev[k] && prev[k].done) && k.indexOf('/') > 0; });
    if (!fresh.length || fresh.length > 3) return; /* több egyszerre: visszatöltés, nem tanulás */
    fresh.forEach(function (k) {
      var p = k.split('/'), nm = names(p[0], p[1], '');
      S.classEvent({ type: 'lecke', gid: p[0], tid: p[1], sn: nm.sn, tn: nm.tn, label: S.t('📗 Lecke kész: ') + (nm.tn || p[1]), href: '#/lecke/' + p[0] + '/' + p[1] });
    });
  }
  function onLepesek(prev, cur) {
    if (!cur || !cur.tipusok) return;
    prev = prev || { pont: 0, tipusok: {} };
    var pt = prev.tipusok || {}, dp = (cur.pont || 0) - (prev.pont || 0), any = null;
    Object.keys(cur.tipusok).forEach(function (tip) {
      var a = cur.tipusok[tip], b = pt[tip] || { jo: 0, ossz: 0 }, dn = a.ossz - b.ossz, dc = a.jo - b.jo;
      if (dn < 0 || dc < 0 || dn > 3 || dc > 3) return;
      if (dn || dc) { var x = lp[tip] = lp[tip] || { c: 0, n: 0, p: 0 }; x.n += dn; x.c += dc; any = x; }
    });
    if (any && dp > 0 && dp <= 3) any.p += dp;
    if (any) touchIdle();
  }
  function onSzabadulo(prev, cur) {
    prev = prev || {}; cur = cur || {};
    var k = Object.keys(cur).filter(function (x) { return cur[x] && (cur[x].plays || 0) === ((prev[x] && prev[x].plays) || 0) + 1; });
    if (k.length !== 1) return;
    var v = cur[k[0]], id = k[0].split('.')[0];
    S.classEvent({ type: 'szabadulo', tid: k[0].slice(0, 120), sn: S.t('🔐 Szabadulószoba'), tn: id, stars: v.stars || 0, ms: (v.t || 0) * 1000, label: S.t('🔐 Szabadulószoba teljesítve: ') + id, href: '#/szabadulo' });
  }
  var WATCH = { 'teszt.history': onTestHistory, 'progress': onProgress, 'lepesek': onLepesek, 'szabadulo': onSzabadulo };
  (function wrapStore() {
    var orig = S.store.set;
    S.store.set = function (k, v) {
      var w = WATCH[k], prev = null;
      if (w && hasMembership()) prev = S.store.get(k, null); else w = null;
      orig.call(S.store, k, v);
      if (w) { try { w(prev, v); } catch (e) { /* nem kritikus */ } }
    };
  })();
  function wrapLater() {
    if (S.logAnswer && !S.logAnswer.ot) {
      var la = S.logAnswer;
      S.logAnswer = function (meta, ok) {
        la.apply(this, arguments);
        try {
          if (!hasMembership()) return;
          meta = meta || {};
          var gid = meta.gid, tid = meta.tid;
          if (!gid && meta.key) {
            var p = String(meta.key).split('/');
            if (p[0] === 'model') { gid = 'felfedezo'; tid = p[1]; } else if (p[0] === 'course') { gid = p[1]; tid = '_'; } else { gid = p[0]; tid = p[1]; }
          }
          ab.push({ gid: gid || '_', tid: tid || '_', ok: !!ok, label: meta.label || '', href: meta.href || '', src: meta.src === 'teszt' ? 'teszt' : 'kviz' });
          if (ab.length > 400) ab = ab.slice(-400);
          touchIdle();
        } catch (e) { /* nem kritikus */ }
      };
      S.logAnswer.ot = 1;
    }
    if (S.runTest && !S.runTest.ot) {
      var rt = S.runTest;
      S.runTest = function (main, items, mode, opts) { testRun = { label: opts && opts.label, t0: Date.now() }; return rt.apply(this, arguments); };
      S.runTest.ot = 1;
    }
  }
  if (window.addEventListener && typeof document !== 'undefined') {
    window.addEventListener('online', function () { retryAt = 0; schedule(1000); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) schedule(1000); else flushBuffers(); });
    window.addEventListener('pagehide', function () { flushBuffers(); });
    window.addEventListener('hashchange', function () { setTimeout(flushBuffers, 0); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wrapLater); else setTimeout(wrapLater, 0);
    window.addEventListener('load', function () { wrapLater(); if (queue().length) schedule(4000); });
    /* ⚡ a fájl a háttérben töltődik (js/lazy.js): ha a „load” már lezajlott, most pótoljuk */
    if (document.readyState === 'complete') setTimeout(function () { if (queue().length) schedule(4000); }, 0);
  }

  /* ================= hub ================= */
  /* egy tagság állapota a listában (c: a szerverről frissített osztály, ha van) */
  function stTxt(m, c) {
    if (m.ses) return S.t('⚠️ új munkamenet ezen az eszközön – lépj be újra a kóddal');
    if (m.gone) return S.t('✕ már nem vagy tag');
    if (m.arch) return S.t('🗄 archivált');
    if (!c) return '';
    return c.locked ? S.t('🔒 belépés lezárva') : S.t('✅ aktív');
  }
  function hub(main) {
    var list = mlist(), nick = S.store.get(NK, '') || S.store.get('szoba.nick', ''), qn = queue().length;
    main.innerHTML = crumbs() + '<h1>' + S.t('🏫 Osztályterem') + '</h1><p class="lead">' + S.t('Hozz létre egy osztálytermet – például a 9.B-nek, az edzéscsoportnak vagy a barátaidnak. A tagok becenévvel lépnek be, és') + ' <b>' + S.t('mindenki látja mindenki eredményét') + '</b>' + S.t(': ranglista, tantárgyak, témák, heti és havi bontásban.') + '</p>' +
      (online() ? '<div class="ot-hub">' +
        '<div class="card pad"><h2>' + S.t('➕ Új csoport') + '</h2><p class="muted ot-kindnote">' + S.t('Az új csoport 👥 Baráti csoportként indul. Tanárként a létrehozás után a 👑 Kezelés fülön egy kattintással 🏫 Tanári osztályteremmé teheted – ehhez a Tanári naplóba is be kell lépned.') + '</p>' +
          '<label class="ot-f"><span>' + S.t('Az osztályterem neve') + '</span><input id="ot-name" maxlength="60" placeholder="' + S.esc(S.t('pl. 9.B fizika')) + '"></label>' +
          '<label class="ot-f"><span>' + S.t('Beceneved') + '</span><input id="ot-nick" maxlength="20" autocomplete="nickname" placeholder="' + S.esc(S.t('pl. Kovács tanár úr / Edző')) + '" value="' + esc(nick) + '"></label>' +
          '<p><button type="button" class="btn primary" id="ot-create">' + S.t('🏫 Létrehozás') + '</button></p><p class="ot-msg" id="ot-cmsg" role="alert"></p></div>' +
        '<div class="card pad"><h2>' + S.t('🔑 Belépés kóddal') + '</h2><p class="muted">' + S.t('Kaptál egy 6 jegyű kódot? Írd be ide – vagy nyisd meg a kapott linket, illetve olvasd be a QR-kódot.') + '</p>' +
          '<label class="ot-f"><span>' + S.t('Belépési kód') + '</span><input id="ot-code" class="ot-codein" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="K7MPXA"></label>' +
          '<p><button type="button" class="btn primary" id="ot-go">' + S.t('▶ Tovább') + '</button></p><p class="ot-msg" id="ot-jmsg" role="alert"></p></div>' +
        '</div>' : offlineCard()) +
      '<div class="card pad ot-mine"><h2>' + S.t('🗂 Osztálytermeim') + '</h2>' + (list.length ? '<ul class="ot-list">' + list.map(function (m) {
        return '<li><a href="#/osztaly/' + esc(m.c) + '">' + (m.k ? (m.k === 't' ? '🏫 ' : '👥 ') : '') + '<b>' + esc(m.n || m.c) + '</b> <span class="ot-mono">' + esc(m.c) + '</span></a> <small class="muted">' + (m.h ? S.t('👑 létrehozó · ') : '') + S.t('becenév: ') + esc(m.nick || '') +
          (m.on === false ? S.t(' · ⏸ küldés szünetel') : '') + '</small> <i class="ot-st" data-id="' + esc(m.id) + '">' + stTxt(m, null) + '</i></li>';
      }).join('') + '</ul>' : '<p class="muted">' + S.t('Még nem vagy egy osztályteremben sem. Hozz létre egyet, vagy lépj be egy kóddal!') + '</p>') +
      (qn ? '<p class="muted">⏳ ' + S.t('{n} eredmény vár feltöltésre (internetkapcsolatkor automatikusan megy).', { n: qn }) + '</p>' : '') + '</div>' +
      '<details class="card pad ot-how"><summary>' + S.t('ℹ️ Mi kerül be az osztályterembe?') + '</summary><ul>' +
        '<li>' + S.t('📝 Tesztek és kvízek: tantárgy, téma, helyes válaszok aránya, pont.') + '</li><li>' + S.t('📗 Elvégzett leckék.') + '</li>' +
        '<li>' + S.t('⚡ Igaz vagy hamis, 🧮 Feladatmegoldó, 🔐 Szabadulószoba, ⚔️ online párbajszobák, 🔁 okos ismétlés.') + '</li>' +
        S.t('<li>Pontok: helyes válaszonként 100, hibátlan tesztért +200, leckéért 300, párbajgyőzelemért +300.</li>') +
        '<li>' + S.t('🔒 Csak a becenevedet és az eredményeidet tároljuk – a valódi teljes nevedet ne add meg. Az osztályterem tagjai látják az eredményeidet. Bármikor kiléphetsz, és törölheted az adataidat.') + '</li>' +
        '<li>' + S.t('Ha több osztályteremnek is tagja vagy, az eredményeid mindegyikbe bekerülnek; osztálytermenként szüneteltetheted a küldést.') + '</li></ul></details>';
    if (!online()) return;
    var code = main.querySelector('#ot-code');
    code.addEventListener('input', function () { code.value = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    function goCode() {
      var c = code.value.trim().toUpperCase(), m = main.querySelector('#ot-jmsg');
      if (!/^[A-Z0-9]{5,8}$/.test(c)) { m.textContent = S.t('A kód 5–8 betű vagy szám (pl. K7MPXA).'); code.focus(); return; }
      location.hash = '#/osztaly/' + c;
    }
    main.querySelector('#ot-go').addEventListener('click', goCode);
    code.addEventListener('keydown', function (e) { if (e.key === 'Enter') goCode(); });
    main.querySelector('#ot-create').addEventListener('click', function () {
      var btn = this, m = main.querySelector('#ot-cmsg'), ni = main.querySelector('#ot-nick'), na = main.querySelector('#ot-name');
      var nm = cleanName(na.value), nk = cleanNick(ni.value);
      if (!nm) { m.textContent = ERR.ures_nev; na.focus(); return; }
      if (!nk) { m.textContent = S.t('Adj meg egy becenevet (legfeljebb 20 karakter).'); ni.focus(); return; }
      S.store.set(NK, nk); btn.disabled = true; m.textContent = S.t('⏳ Létrehozás…');
      withDb(function (sb, uid) {
        withTimeout(sb.rpc('mitudi_class_create', { p_name: nm, p_nick: nk })).then(function (r) {
          if (r.error) throw r.error;
          var d = r.data && r.data[0];
          if (!d) throw { message: 'ures_valasz' };
          mput({ id: d.class_id, c: d.code, n: nm, m: d.member_id, nick: nk, h: 1, gone: 0, arch: 0, ses: 0, u: uid });
          location.hash = '#/osztaly/' + d.code;
        }).catch(function (e) { btn.disabled = false; m.textContent = errText(e); });
      }, function (e) { btn.disabled = false; m.textContent = errText(e); });
    });
    if (list.length) withDb(function (sb, uid) {
      /* nevek, kódok, állapotok frissítése egy-egy lekérdezéssel */
      Promise.all([sb.from('classes').select('*').in('id', list.map(function (m) { return m.id; })),
        sb.from('class_members').select('id,class_id,nick').eq('user_id', uid)]).then(function (r) {
        if (r[0].error || r[1].error) return;
        var by = {}, mem = {}; r[0].data.forEach(function (c) { by[c.id] = c; }); r[1].data.forEach(function (x) { mem[x.id] = x; });
        var l = mlist();
        l.forEach(function (m) {
          var c = by[m.id]; if (c) { m.c = c.code; m.n = c.name; m.arch = c.archived ? 1 : 0; m.h = c.host_id === uid ? 1 : 0; if (c.kind) m.k = isTeacherKind(c) ? 't' : 'b'; }
          if (mem[m.m]) { m.gone = 0; m.ses = 0; m.u = uid; m.nick = mem[m.m].nick; }
          else if (sesLost(m, uid)) m.ses = 1;   /* más munkamenet tagsága: nem dobjuk el, újra kell lépni */
          else m.gone = 1;
        });
        msave(l);
        main.querySelectorAll('.ot-st').forEach(function (el) {
          var m = l.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!m) return;
          var c = by[m.id];
          el.textContent = stTxt(m, c);
          var a = el.parentNode.querySelector('a'); if (a) { a.href = '#/osztaly/' + m.c; a.innerHTML = (m.k ? (m.k === 't' ? '🏫 ' : '👥 ') : '') + '<b>' + esc(m.n) + '</b> <span class="ot-mono">' + esc(m.c) + '</span>'; }
        });
      });
    }, function () {});
  }

  /* ================= egy osztályterem ================= */
  var TYPES = { teszt: '📝', kviz: '❓', lecke: '📗', igazhamis: '⚡', lepesek: '🧮', szoba: '⚔️', parbaj: '⚔️', ismetles: '🔁', szabadulo: '🔐' };
  function periodStart(p) {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    if (p === 'het') { d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }
    if (p === 'ho') { d.setDate(1); return d.getTime(); }
    return 0;
  }
  function evTime(e) { return Date.parse(e.happened_at || e.created_at); }
  function evParts(e) {
    var p = e.payload || {};
    if (Array.isArray(p.parts) && p.parts.length) return p.parts.map(function (x) { return { s: x.g || '_', t: x.t || '_', sn: x.sn || '', tn: x.tn || '', c: +x.c || 0, n: +x.n || 0 }; });
    /* az Igaz vagy hamis 50%-os tippelési esélye torzítaná a pontosságot: ott csak a pont számít */
    if (e.total > 0 && e.type !== 'parbaj' && e.type !== 'igazhamis') return [{ s: e.subject || '_', t: e.topic || '_', sn: p.sn || '', tn: p.tn || '', c: +e.correct || 0, n: +e.total || 0 }];
    return [];
  }
  function compute(members, evs) {
    var M = {}, SUB = {}, TOP = {};
    members.forEach(function (m) { M[m.id] = { m: m, pts: 0, n: 0, c: 0, t: 0, last: 0, lessons: 0, subj: {} }; });
    evs.forEach(function (e) {
      var x = M[e.member_id]; if (!x || e.type === 'parbaj') return;
      x.pts += e.score || 0; x.n++; x.last = Math.max(x.last, evTime(e));
      if (e.type === 'lecke') {
        x.lessons++;
        var sk = e.subject || '_', s0 = SUB[sk] = SUB[sk] || { k: sk, sn: (e.payload || {}).sn || sk, c: 0, t: 0, mem: {}, lv: { iskolai: 0, egyetem: 0 }, lessons: 0, topics: {} };
        s0.lessons++; s0.lv[e.level === 'egyetem' ? 'egyetem' : 'iskolai']++; s0.mem[e.member_id] = s0.mem[e.member_id] || { c: 0, t: 0, n: 0 }; s0.mem[e.member_id].n++;
      }
      evParts(e).forEach(function (p) {
        x.c += p.c; x.t += p.n;
        var s = SUB[p.s] = SUB[p.s] || { k: p.s, sn: p.sn || p.s, c: 0, t: 0, mem: {}, lv: { iskolai: 0, egyetem: 0 }, lessons: 0, topics: {} };
        if (!s.sn || s.sn === s.k) s.sn = p.sn || s.sn;
        s.c += p.c; s.t += p.n; s.lv[e.level === 'egyetem' ? 'egyetem' : 'iskolai'] += p.n;
        var sm = s.mem[e.member_id] = s.mem[e.member_id] || { c: 0, t: 0, n: 0 }; sm.c += p.c; sm.t += p.n; sm.n++;
        var xs = x.subj[p.s] = x.subj[p.s] || { sn: s.sn, c: 0, t: 0 }; xs.c += p.c; xs.t += p.n;
        if (p.t && p.t !== '_') {
          var tk = p.s + '/' + p.t, t = s.topics[tk] = s.topics[tk] || { k: tk, sn: s.sn, tn: p.tn || p.t, c: 0, t: 0, mem: {} };
          t.c += p.c; t.t += p.n; var tm = t.mem[e.member_id] = t.mem[e.member_id] || { c: 0, t: 0 }; tm.c += p.c; tm.t += p.n;
          TOP[tk] = t;
        }
      });
    });
    var rank = Object.keys(M).map(function (k) { return M[k]; }).sort(function (a, b) { return b.pts - a.pts || b.n - a.n || (a.m.nick < b.m.nick ? -1 : 1); });
    var subs = Object.keys(SUB).map(function (k) { return SUB[k]; }).sort(function (a, b) { return b.t - a.t || b.lessons - a.lessons; });
    var tops = Object.keys(TOP).map(function (k) { return TOP[k]; }).filter(function (t) { return t.t >= 4; });
    return { M: M, rank: rank, subs: subs, tops: tops };
  }
  function bar(p) {
    if (p == null) return '<span class="ot-bar"><i style="width:0"></i></span>';
    return '<span class="ot-bar ' + (p >= 75 ? 'ok' : p >= 50 ? 'mid' : 'low') + '"><i style="width:' + p + '%"></i></span>';
  }
  function pctTxt(c, t) { var p = pct(c, t); return p == null ? '–' : p + '%'; }

  function classPage(main, code) {
    main.innerHTML = crumbs(code) + '<div id="ot-room"><div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Osztályterem betöltése…') + '</div></div>';
    var box = main.querySelector('#ot-room');
    if (!S.sb || !online()) { box.innerHTML = offlineCard(); return; }
    S.sb.ready(function (err) {
      /* a könyvtár betöltése alatt máshová léphetett a felhasználó: akkor nem indítunk semmit */
      if (!document.body.contains(box) || location.hash.replace(/\?.*$/, '').toUpperCase() !== '#/OSZTALY/' + code) return;
      if (err) { box.innerHTML = offlineCard(); return; }
      Room(main, box, code);
    });
  }

  function Room(main, box, code) {
    var sb = S.sb.client(), uid = null, info = null, cls = null, members = [], events = [], me = null, ch = null, rtOk = false;
    var dead = false, timer = null, lastPoll = 0, lastCheck = 0, maxId = 0, view = S.store.get('osztaly.nezet', 'rang'), period = S.store.get('osztaly.idoszak', 'het'), prof = null, paintT = null;
    var loadedFrom = null, capped = false, polling = false, ranging = false;
    if (['het', 'ho', 'mind'].indexOf(period) < 0) period = 'het';
    function fail(msg, retry) {
      box.innerHTML = '<div class="card pad ot-warn"><p><b>' + esc(msg) + '</b></p><p class="row" style="gap:8px;flex-wrap:wrap">' + (retry ? '<button type="button" class="btn primary" id="ot-retry">' + S.t('🔄 Újra') + '</button>' : '') + '<a class="btn" href="#/osztaly">' + S.t('🏫 Osztálytermeim') + '</a></p></div>';
      var b = box.querySelector('#ot-retry'); if (b) b.addEventListener('click', function () { box.innerHTML = '<div class="lazy-wait"><span class="spin"></span> ' + S.t('Újrapróbálás…') + '</div>'; start(); });
    }
    /* a helyi tagság megjelölése: más munkamenet (ses) vagy tényleg nem tag (gone) – a várakozó eredmények MARADNAK */
    function markLocal(id) {
      var st = '', l = mlist();
      l.forEach(function (m) { if (m.id === id) { if (sesLost(m, uid)) { m.ses = 1; st = 'ses'; } else { m.gone = 1; st = 'was'; } } });
      msave(l);
      return st;
    }
    function start() {
      auth().then(function (id) {
        uid = id;
        return withTimeout(sb.rpc('mitudi_class_lookup', { p_code: code }));
      }).then(function (r) {
        if (dead) return;
        if (r.error) throw r.error;
        info = r.data && r.data[0];
        if (!info) {
          /* lehet, hogy a gazda új kódot kért: a saját tagságunkból megkeressük */
          var loc = mfind(function (m) { return m.c === code; });
          if (loc) return sb.from('classes').select('code').eq('id', loc.id).maybeSingle().then(function (x) {
            if (dead) return;
            if (x.data && x.data.code && x.data.code !== code) { loc.c = x.data.code; mput(loc); location.replace('#/osztaly/' + x.data.code); return; }
            var st = x.data ? '' : markLocal(loc.id);
            fail(x.data ? ERR.nincs_ilyen : st === 'ses' ? S.t('Ezen az eszközön új munkamenet van, és ezzel a kóddal nem található osztályterem (lehet, hogy a létrehozó új kódot kért). Kérd el az új kódot, és lépj be újra – a még fel nem töltött eredményeid megmaradnak.') : S.t('Ebből az osztályteremből eltávolítottak, vagy már nem létezik.'), false);
          });
          fail(ERR.nincs_ilyen, false); return;
        }
        if (info.is_member || info.is_host) return load();
        var loc2 = mfind(function (m) { return m.id === info.id; });
        joinView(loc2 ? markLocal(info.id) : '');
      }).catch(function (e) { if (!dead) fail(errText(e), true); });
    }
    /* why: '' (új belépő), 'was' (korábban tag volt), 'ses' (ezen az eszközön új munkamenet van) */
    function joinView(why) {
      var nick = S.store.get(NK, '') || S.store.get('szoba.nick', ''), qn = queue().filter(function (r) { return r.class_id === info.id; }).length;
      var can = !info.archived && !info.locked;
      box.innerHTML = '<div class="card pad ot-join"><h1>' + kindIcon(info) + ' ' + esc(info.name) + '</h1><p class="muted">' + S.t('Kód:') + ' <b class="ot-mono">' + esc(info.code) + '</b> · ' + S.t('{n} tag', { n: info.members }) + '</p>' +
        (info.kind ? '<p class="ot-kindline">' + kindChip(info) + '</p>' + (isTeacherKind(info) ? '' : '<p class="ot-note ot-kindwarn">' + S.t('ℹ️ Ezt a csoportot nem tanári fiók hozta létre, akkor sem, ha a neve osztálynak hangzik. Csak akkor lépj be, ha ismered, akitől a kódot kaptad.') + '</p>') : '') +
        (why === 'ses' ? '<p class="ot-note">' + S.t('⚠️ Ezen az eszközön új munkamenet van (például törölted a böngészőadatokat, vagy lejárt a belépés), ezért a korábbi tagságod itt nem érhető el. Lépj be újra a kóddal.') +
            (qn ? ' ' + S.t('A még fel nem töltött {n} eredményed megmaradt, és a belépés után feltöltődik.', { n: qn }) : '') + ' ' +
            S.t('Ha a régi beceneved „foglalt”, az a régi tagságodé: válassz egy kicsit eltérőt, vagy kérd meg a létrehozót, hogy távolítsa el a régi tagságodat.') + '</p>'
          : why === 'was' ? '<p class="ot-note">' + S.t('ℹ️ Korábban tagja voltál ennek az osztályteremnek, de már nem vagy az (kiléptél, a létrehozó eltávolított, vagy ezen az eszközön új munkamenet van). Újra beléphetsz.') +
            (qn ? ' ' + S.t('A még fel nem töltött {n} eredményed megmaradt, és a belépés után feltöltődik.', { n: qn }) : '') + '</p>' : '') +
        (info.archived ? '<p class="ot-note">' + S.t('🗄 Ez az osztályterem archivált – új tag nem léphet be.') + '</p>' : info.locked ? '<p class="ot-note">' + S.t('🔒 A létrehozó lezárta a belépést. Kérd meg, hogy nyissa újra.') + '</p>' : '') +
        (can ? '<label class="ot-f"><span>' + S.t('Beceneved') + '</span><input id="ot-jnick" maxlength="20" autocomplete="nickname" placeholder="' + S.esc(S.t('pl. Villám')) + '" value="' + esc(nick) + '"></label>' +
          '<div class="ot-privacy"><b>' + S.t('🔒 Mielőtt belépsz') + '</b><ul><li>' + S.t('Az osztályterem') + ' <b>' + S.t('tagjai látják a becenevedet és az eredményeidet') + '</b> ' + S.t('(tesztek, leckék, játékok).') + '</li>' +
          '<li>' + S.t('Ne a valódi teljes nevedet add meg – elég egy becenév, amiről a többiek felismernek.') + '</li><li>' + S.t('Bármikor kiléphetsz, és törölheted az eredményeidet.') + '</li></ul>' +
          '<label class="ot-check"><input type="checkbox" id="ot-ok"> ' + S.t('Megértettem, belépek.') + '</label></div>' +
          '<p><button type="button" class="btn primary ot-big" id="ot-join">' + S.t('🏫 Belépés az osztályterembe') + '</button></p><p class="ot-msg" id="ot-jm" role="alert"></p>' : '<p><a class="btn" href="#/osztaly">' + S.t('🏫 Osztálytermeim') + '</a></p>') + '</div>';
      if (!can) return;
      box.querySelector('#ot-join').addEventListener('click', function () {
        var b = this, m = box.querySelector('#ot-jm'), ni = box.querySelector('#ot-jnick'), nk = cleanNick(ni.value);
        if (!nk) { m.textContent = S.t('Adj meg egy becenevet (legfeljebb 20 karakter).'); ni.focus(); return; }
        if (!box.querySelector('#ot-ok').checked) { m.textContent = S.t('Pipáld ki, hogy megértetted: a tagok látják az eredményeidet.'); return; }
        ni.value = nk; S.store.set(NK, nk); b.disabled = true; m.textContent = S.t('⏳ Belépés…');
        auth().then(function (id) {
          uid = id;
          return withTimeout(sb.rpc('mitudi_class_join', { p_code: code, p_nick: nk }));
        }).then(function (r) {
          if (dead) return;
          if (r.error) throw r.error;
          var d = r.data && r.data[0];
          if (!d) throw { message: 'nincs_ilyen' }; /* osztaly-2.sql: nem létező kódra üres válasz */
          mput({ id: d.class_id, c: code, n: d.name, m: d.member_id, nick: nk, h: d.is_host ? 1 : 0, gone: 0, arch: 0, ses: 0, on: true, u: uid });
          remapQueue(d.class_id, d.member_id);
          load();
        }).catch(function (e) { if (dead) return; b.disabled = false; m.textContent = errText(e); });
      });
    }
    /* Események: a kiválasztott időszak (szerveroldali szűrés a happened_at-re), a LEGÚJABBAKTÓL visszafelé,
     * legfeljebb MAXEV darab – így sok esemény mellett is a friss eredmények látszanak. */
    function fetchRecent(fromMs) {
      var acc = [], iso = fromMs ? new Date(fromMs).toISOString() : null;
      function page(before) {
        var q = sb.from('class_events').select('*').eq('class_id', info.id);
        if (iso) q = q.gte('happened_at', iso);
        if (before != null) q = q.lt('id', before);
        return withTimeout(q.order('id', { ascending: false }).limit(PAGE), 30000).then(function (r) {
          if (r.error) throw r.error;
          var d = r.data || []; acc = acc.concat(d);
          if (d.length === PAGE && acc.length < MAXEV) return page(d[d.length - 1].id);
          capped = d.length === PAGE;
          return acc.reverse();
        });
      }
      return page(null);
    }
    /* az utolsó ismert után érkezett események (bármilyen időponttal) */
    function fetchNew(after) {
      var acc = [];
      function page(a) {
        return withTimeout(sb.from('class_events').select('*').eq('class_id', info.id).gt('id', a).order('id', { ascending: true }).limit(PAGE), 30000).then(function (r) {
          if (r.error) throw r.error;
          var d = r.data || []; acc = acc.concat(d);
          if (d.length === PAGE && acc.length < MAXEV) return page(d[d.length - 1].id);
          return acc;
        });
      }
      return page(after || 0);
    }
    function fetchMembers() { return withTimeout(sb.from('class_members').select('*').eq('class_id', info.id).order('joined_at', { ascending: true })); }
    function fetchClass() { return withTimeout(sb.from('classes').select('*').eq('id', info.id).maybeSingle()); }
    function addEvents(list) { (list || []).forEach(function (e) { if (e && e.id > maxId) { events.push(e); maxId = e.id; } }); if (events.length > MAXEV) { events = events.slice(-MAXEV); capped = true; } }
    function prune() { var ids = {}; members.forEach(function (m) { ids[m.id] = 1; }); events = events.filter(function (e) { return ids[e.member_id]; }); }
    /* a kiválasztott időszak eseményei megvannak-e – ha bővebb időszakra váltottunk, újratöltjük */
    function ensureRange() {
      var f = periodStart(period);
      if (ranging || (loadedFrom != null && f >= loadedFrom)) return;
      ranging = true;
      var v = box.querySelector('#ot-view'); if (v) v.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Eredmények betöltése…') + '</div>';
      fetchRecent(f).then(function (list) {
        ranging = false; if (dead) return;
        events = []; maxId = 0; addEvents(list); prune(); loadedFrom = f; paint(true);
      }, function (e) { ranging = false; if (dead) return; var v2 = box.querySelector('#ot-view'); if (v2) v2.innerHTML = '<div class="card pad ot-warn"><p>' + esc(errText(e)) + '</p></div>'; });
    }
    /* a szerver szerint már nem vagyunk tagok: más munkamenet (nem dobunk el semmit), vagy tényleg eltávolítottak */
    function lostMe() {
      destroy();
      S.sb.getUid().then(function (cur) {
        if (cur && cur !== uid) {
          var l = mlist(); l.forEach(function (m) { if (m.id === info.id) { m.ses = 1; if (!m.u) m.u = uid; } }); msave(l);
          box.innerHTML = '<div class="card pad ot-warn"><p><b>' + S.t('Ezen az eszközön új munkamenet van – lépj be újra a kóddal.') + '</b> ' + S.t('A még fel nem töltött eredményeid megmaradnak, és a belépés után feltöltődnek.') + '</p><p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="ot-rejoin">' + S.t('🔑 Belépés újra') + '</button><a class="btn" href="#/osztaly">' + S.t('🏫 Osztálytermeim') + '</a></p></div>';
          box.querySelector('#ot-rejoin').addEventListener('click', function () { box.innerHTML = '<div class="lazy-wait"><span class="spin"></span></div>'; Room(main, box, code); });
          return;
        }
        mdrop(info.id);
        box.innerHTML = '<div class="card pad ot-warn"><p><b>' + S.t('Már nem vagy tagja ennek az osztályteremnek') + '</b> ' + S.t('(kiléptél, vagy a létrehozó eltávolított). Az ide szánt eredményeid már nem kerülnek be.') + '</p><p class="row" style="gap:8px;flex-wrap:wrap"><a class="btn" href="#/osztaly">' + S.t('🏫 Osztálytermeim') + '</a></p></div>';
      }, function () { fail(ERR.nincs_ilyen, true); });
    }
    function setMembers(list) {
      members = list || [];
      var was = me; me = members.filter(function (m) { return m.user_id === uid; })[0] || null;
      if (was && !me && !(cls && cls.host_id === uid)) { lostMe(); return false; }
      if (me) mput({ id: info.id, c: cls ? cls.code : code, n: cls ? cls.name : info.name, m: me.id, nick: me.nick, h: cls && cls.host_id === uid ? 1 : 0, gone: 0, ses: 0, u: uid, arch: cls && cls.archived ? 1 : 0 });
      return true;
    }
    function load() {
      box.innerHTML = '<div class="lazy-wait" role="status"><span class="spin"></span> ' + S.t('Eredmények betöltése…') + '</div>';
      var f = periodStart(period);
      Promise.all([fetchClass(), fetchMembers(), fetchRecent(f)]).then(function (r) {
        if (dead) return;
        if (r[0].error) throw r[0].error; if (r[1].error) throw r[1].error;
        cls = r[0].data; if (!cls) { fail(ERR.nincs_ilyen, false); return; }
        events = []; maxId = 0; addEvents(r[2]); loadedFrom = f; lastCheck = Date.now();
        if (!setMembers(r[1].data)) return;
        if (!me && cls.host_id !== uid) { joinView('was'); return; }
        prune(); subscribe(); paint(); schedule(500);
        timer = setInterval(tick, 5000);
      }).catch(function (e) { if (!dead) fail(errText(e), true); });
    }
    /* Élő frissítés: csak a saját osztályra szűrt csatornák. A törlések (DELETE) a Realtime-ban nem szűrhetők –
     * szűretlen feliratkozás minden osztály törléseit küldené –, ezért azokat a lekérdezéses frissítés veszi észre. */
    function subscribe() {
      var cid = info.id;
      ch = sb.channel('osztaly-' + cid + '-' + rnd(1e6))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'class_events', filter: 'class_id=eq.' + cid }, function (p) { if (p.new && p.new.class_id === cid) { addEvents([p.new]); later(); } })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'class_members', filter: 'class_id=eq.' + cid }, function () { refreshMembers(); })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'classes', filter: 'id=eq.' + cid }, function (p) { if (p.new && p.new.id === cid) { cls = p.new; mput({ id: cid, c: cls.code, n: cls.name, arch: cls.archived ? 1 : 0 }); later(); } })
        .subscribe(function (st) { var was = rtOk; rtOk = st === 'SUBSCRIBED'; if (rtOk && !was) poll(); });
    }
    function refreshMembers() {
      fetchMembers().then(function (r) {
        if (dead || r.error) return;
        if (!setMembers(r.data)) return;
        prune(); later();
      }, function () {});
    }
    /* törölt események (kilépés, „Eredményeim törlése”) észlelése: a betöltött tartomány darabszáma a szerveren */
    function checkDeleted() {
      if (capped || !maxId) return Promise.resolve(false);
      var q = sb.from('class_events').select('id', { count: 'exact', head: true }).eq('class_id', info.id).lte('id', maxId);
      if (loadedFrom) q = q.gte('happened_at', new Date(loadedFrom).toISOString());
      return withTimeout(q).then(function (r) { return !r.error && r.count != null && r.count < events.filter(function (e) { return !loadedFrom || evTime(e) >= loadedFrom; }).length; }, function () { return false; });
    }
    function poll() {
      if (polling) return;
      polling = true; lastPoll = Date.now();
      var chk = Date.now() - lastCheck >= 120000;
      Promise.all([fetchClass(), fetchMembers(), fetchNew(maxId), chk ? checkDeleted() : false]).then(function (r) {
        polling = false;
        if (dead) return;
        if (chk) lastCheck = Date.now();
        if (!r[0].error && r[0].data) cls = r[0].data;
        if (!r[0].error && !r[0].data) { lostMe(); return; }
        if (!r[1].error && !setMembers(r[1].data)) return;
        addEvents(r[2]); prune();
        if (r[3]) { loadedFrom = null; ensureRange(); return; }
        later();
      }, function () { polling = false; /* a következő körben újra */ });
    }
    function tick() {
      if (dead) return;
      if (!document.body.contains(box)) { destroy(); return; }
      if (Date.now() - lastPoll >= (rtOk ? 60000 : POLL)) poll();
    }
    function later() { clearTimeout(paintT); paintT = setTimeout(function () { if (!dead) paint(true); }, 250); }
    function destroy() {
      dead = true; clearInterval(timer); clearTimeout(paintT);
      if (ch) { try { sb.removeChannel(ch); } catch (e) { /* már zárva */ } ch = null; }
      window.removeEventListener('hashchange', onHash); document.removeEventListener('visibilitychange', onVis);
    }
    function onHash() { if (location.hash.replace(/\?.*$/, '').toUpperCase() !== '#/OSZTALY/' + code) destroy(); }
    function onVis() { if (!document.hidden && cls) poll(); }
    window.addEventListener('hashchange', onHash); document.addEventListener('visibilitychange', onVis);
    cleanup = destroy;

    /* --- rajzolás --- */
    function isHost() { return !!cls && cls.host_id === uid; }
    function nickOf(id) { var m = members.filter(function (x) { return x.id === id; })[0]; return m ? m.nick : '?'; }
    function inPeriod() { var t0 = periodStart(period); return events.filter(function (e) { return evTime(e) >= t0; }); }
    function local() { return mfind(function (m) { return m.id === info.id; }) || {}; }
    function paint(soft) {
      if (dead || !cls) return;
      var focus = soft && document.activeElement && box.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      if (focus) { later(); return; } /* ne vegyük ki a mezőt a gépelő kezéből */
      var url = inviteUrl(cls.code), svg = S.qrSvg ? S.qrSvg(url) : null, lm = local(), qn = queue().filter(function (r) { return r.class_id === info.id; }).length;
      var duel = events.filter(function (e) { return e.type === 'parbaj' && Date.now() - evTime(e) < 3 * 3600000; }).slice(-1)[0];
      var tabs = [['rang', '🏆 Ranglista'], ['targy', S.t('📚 Tantárgyak')], ['tagok', '👥 Tagok'], ['ido', S.t('🕒 Idővonal')], ['parbaj', S.t('⚔️ Párbaj')], ['beall', isHost() ? S.t('👑 Kezelés') : S.t('⚙️ Beállítások')]];
      var sy = window.scrollY;
      main.querySelector('.crumbs').outerHTML = crumbs(cls.name);
      box.innerHTML = '<div class="ot-head"><div><h1>' + kindIcon(cls) + ' ' + esc(cls.name) + '</h1>' + (cls.kind ? '<p class="ot-kindline">' + kindChip(cls) + '</p>' : '') + '<p class="muted">' + members.length + ' tag' + (me ? ' · te: <b>' + esc(me.nick) + '</b>' : '') + (isHost() ? S.t(' · 👑 te hoztad létre') : '') +
          (cls.locked ? ' · <span class="chip">' + S.t('🔒 belépés lezárva') + '</span>' : '') + (cls.archived ? ' · <span class="chip">' + S.t('🗄 archivált') + '</span>' : '') + (lm.on === false ? ' · <span class="chip">' + S.t('⏸ küldés szünetel') + '</span>' : '') + '</p></div>' +
          '<div class="ot-codebox"><small>' + S.t('Belépési kód') + '</small><b class="ot-mono">' + esc(cls.code) + '</b></div></div>' +
        (cls.archived ? '<p class="ot-note">' + S.t('🗄 Ez az osztályterem archivált: az eredmények megmaradtak és megnézhetők, de új eredmény már nem kerül be.') + '</p>' : '') +
        (duel && !cls.archived ? '<div class="card pad ot-duel"><b>⚔️ ' + esc(nickOf(duel.member_id)) + S.t(' párbajt indított</b> <span class="muted">') + esc(((duel.payload || {}).tn) || '') + ' · ' + when(evTime(duel)) + '</span> <a class="btn primary" href="' + esc(safeHref(duel.href)) + '" data-duel="' + esc((duel.payload || {}).room || '') + '">' + S.t('Belépés →') + '</a></div>' : '') +
        (!cls.archived && !cls.locked ? '<details class="card pad ot-invite"' + (members.length < 2 ? ' open' : '') + '><summary>' + S.t('📨 Meghívás: kód, link, QR-kód') + '</summary><div class="ot-inv">' +
          '<div><p>' + S.t('Küldd el a linket, vagy mondd be a kódot:') + ' <b class="ot-mono">' + esc(cls.code) + '</b></p><input readonly id="ot-url" class="ot-url" value="' + esc(url) + '" aria-label="' + S.esc(S.t('Meghívó link')) + '">' +
          '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="ot-copy">' + S.t('🔗 Link másolása') + '</button>' + (navigator.share ? '<button type="button" class="btn" id="ot-share">' + S.t('📤 Megosztás') + '</button>' : '') + '</p></div>' +
          (svg ? '<div class="ot-qr">' + svg + '<small class="muted">' + S.t('📷 Olvasd be a kamerával') + '</small></div>' : '') + '</div></details>' : '') +
        '<div class="ot-bar2"><div class="seg ot-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-v="' + t[0] + '" aria-selected="' + (view === t[0]) + '"' + (view === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
        '<div class="seg ot-per">' + [['het', S.t('Ez a hét')], ['ho', S.t('Ez a hónap')], ['mind', S.t('Összes')]].map(function (p) { return '<button type="button" data-p="' + p[0] + '"' + (period === p[0] ? ' class="on"' : '') + '>' + p[1] + '</button>'; }).join('') + '</div></div>' +
        '<div id="ot-view">' + body() + '</div>' +
        (qn ? '<p class="muted">⏳ ' + S.t('{n} saját eredményed vár feltöltésre.', { n: qn }) + '</p>' : '') +
        (capped ? '<p class="muted">' + S.t('ℹ️ Nagyon sok eredmény van: a legutóbbi {n} látszik.', { n: fmt(MAXEV) }) + '</p>' : '') +
        S.t('<p class="muted ot-foot">🔒 Csak beceneveket és eredményeket tárolunk. Az osztályterem tagjai látják egymás eredményeit. ') + (isHost() ? '' : S.t('Kilépés és adattörlés: ⚙️ Beállítások.')) + '</p>';
      if (soft) window.scrollTo(0, sy);
      wire();
    }
    function body() {
      if (prof) return profile(prof);
      var evs = inPeriod(), st = compute(members, evs);
      if (view === 'targy') return subjects(st);
      if (view === 'tagok') return memberGrid(st);
      if (view === 'ido') return timeline(evs);
      if (view === 'parbaj') return duelView();
      if (view === 'beall') return settings();
      return ranking(st, evs);
    }
    function empty(t) { return '<div class="card pad ot-empty"><p>' + t + '</p><p class="muted">Tipp: <a href="#/teszt">' + S.t('📝 tölts ki egy tesztet') + '</a>' + S.t(', végezz el egy') + ' <a href="#/">' + S.t('leckét') + '</a>' + S.t(', vagy játssz egy') + ' <a href="#/tanulas/igazhamis">' + S.t('⚡ Igaz vagy hamist') + '</a> ' + S.t('– az eredmény magától bekerül.') + '</p></div>'; }
    function ranking(st, evs) {
      var medal = ['🥇', '🥈', '🥉'], act = st.rank.filter(function (x) { return x.n; });
      var head = '<div class="ot-kpis"><div><b>' + fmt(evs.filter(function (e) { return e.type !== 'parbaj'; }).length) + '</b><small>' + S.t('eredmény') + '</small></div><div><b>' + act.length + '/' + members.length + '</b><small>' + S.t('aktív tag') + '</small></div>' +
        '<div><b>' + pctTxt(st.rank.reduce(function (a, x) { return a + x.c; }, 0), st.rank.reduce(function (a, x) { return a + x.t; }, 0)) + '</b><small>' + S.t('közös pontosság') + '</small></div>' +
        '<div><b>' + fmt(st.rank.reduce(function (a, x) { return a + x.lessons; }, 0)) + '</b><small>' + S.t('elvégzett lecke') + '</small></div></div>';
      if (!act.length) return head + empty(period === 'mind' ? S.t('Még nincs eredmény ebben az osztályteremben.') : S.t('Ebben az időszakban még nincs eredmény.'));
      return head + '<ol class="ot-rank">' + st.rank.map(function (x, i) {
        var p = pct(x.c, x.t);
        return '<li class="' + (me && x.m.id === me.id ? 'me' : '') + (x.n ? '' : ' idle') + '"><span class="ot-pos">' + (x.n && i < 3 ? medal[i] : (i + 1) + '.') + '</span>' +
          '<button type="button" class="linkish ot-nick" data-prof="' + esc(x.m.id) + '">' + esc(x.m.nick) + (cls.host_id === x.m.user_id ? ' 👑' : '') + '</button>' +
          '<span class="ot-acc">' + bar(p) + '<small>' + (p == null ? '–' : p + '% · ' + x.c + '/' + x.t) + '</small></span>' +
          '<small class="muted ot-meta">' + x.n + S.t(' eredmény') + (x.last ? ' · ' + when(x.last) : '') + '</small><b class="ot-pts">' + fmt(x.pts) + ' pont</b></li>';
      }).join('') + '</ol>';
    }
    function topicList(list, good) {
      if (!list.length) return '<p class="muted">' + (good ? S.t('Még kevés az adat (témánként legalább 4 válasz kell).') : S.t('Nincs közös gyenge pont – vagy még kevés az adat. 👏')) + '</p>';
      return '<ul class="ot-tops">' + list.map(function (t) {
        var p = pct(t.c, t.t), who = Object.keys(t.mem).length;
        return '<li>' + bar(p) + '<span><b>' + esc(t.tn) + '</b><small class="muted"> ' + esc(t.sn) + ' · ' + who + ' tag · ' + t.c + '/' + t.t + '</small></span><b>' + p + '%</b></li>';
      }).join('') + '</ul>';
    }
    function subjects(st) {
      if (!st.subs.length) return empty(S.t('Ebben az időszakban még nincs tantárgyi eredmény.'));
      var best = st.tops.slice().sort(function (a, b) { return pct(b.c, b.t) - pct(a.c, a.t) || b.t - a.t; }).slice(0, 5);
      var weak = st.tops.filter(function (t) { return pct(t.c, t.t) < 70 && (Object.keys(t.mem).length >= 2 || members.length <= 2); }).sort(function (a, b) { return pct(a.c, a.t) - pct(b.c, b.t); }).slice(0, 5);
      return '<div class="ot-two"><div class="card pad"><h3>' + S.t('💪 Az osztály legjobb témái') + '</h3>' + topicList(best, true) + '</div>' +
        '<div class="card pad"><h3>' + S.t('🧩 Közös gyenge pontok') + '</h3>' + topicList(weak, false) + (weak.length ? '<p class="muted">' + S.t('Ezeket érdemes közösen átvenni – vagy indítsatok róluk egy ⚔️ párbajt!') + '</p>' : '') + '</div></div>' +
        st.subs.map(function (s) {
          var p = pct(s.c, s.t), tl = Object.keys(s.topics).map(function (k) { return s.topics[k]; }).sort(function (a, b) { return b.t - a.t; });
          var mem = Object.keys(s.mem).map(function (id) { return { id: id, x: s.mem[id] }; }).sort(function (a, b) { return (pct(b.x.c, b.x.t) || 0) - (pct(a.x.c, a.x.t) || 0); });
          return '<details class="card pad ot-subj"><summary><span class="ot-sn">' + esc(s.sn === '_' ? S.t('Egyéb') : s.sn) + '</span><span class="ot-acc">' + bar(p) + '<small>' + (p == null ? '' : p + '% · ' + s.c + '/' + s.t + S.t(' válasz')) + (s.lessons ? ' · ' + s.lessons + ' lecke' : '') + '</small></span>' +
            '<small class="muted">' + mem.length + ' tag' + (s.lv.iskolai ? ' · 🎒 ' + s.lv.iskolai : '') + (s.lv.egyetem ? ' · 🎓 ' + s.lv.egyetem : '') + '</small></summary>' +
            '<h4>' + S.t('Ki mennyire jó belőle?') + '</h4><ul class="ot-who">' + mem.map(function (m) {
              var q = pct(m.x.c, m.x.t);
              return '<li' + (me && m.id === me.id ? ' class="me"' : '') + '><span>' + esc(nickOf(m.id)) + '</span>' + bar(q) + '<small>' + (q == null ? m.x.n + ' lecke' : q + '% · ' + m.x.c + '/' + m.x.t) + '</small></li>';
            }).join('') + '</ul>' +
            (tl.length ? '<h4>' + S.t('Témánként') + '</h4><div class="ot-tw"><table class="ot-tt"><thead><tr><th>' + S.t('Téma') + '</th><th>' + S.t('Osztály') + '</th><th>Tagok</th></tr></thead><tbody>' + tl.map(function (t) {
              return '<tr><td>' + esc(t.tn) + '</td><td><b>' + pctTxt(t.c, t.t) + '</b> <small class="muted">' + t.c + '/' + t.t + '</small></td><td>' + Object.keys(t.mem).map(function (id) {
                var q = pct(t.mem[id].c, t.mem[id].t);
                return '<span class="ot-pill ' + (q >= 75 ? 'ok' : q >= 50 ? 'mid' : 'low') + '">' + esc(nickOf(id)) + ' ' + q + '%</span>';
              }).join(' ') + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '') + '</details>';
        }).join('') + '<p class="muted">' + S.t('🎒 / 🎓: hány válasz született iskolai, illetve egyetemi szinten.') + '</p>';
    }
    function memberGrid(st) {
      return '<div class="ot-mgrid">' + st.rank.map(function (x) {
        var p = pct(x.c, x.t);
        return '<button type="button" class="card ot-mcard' + (me && x.m.id === me.id ? ' me' : '') + '" data-prof="' + esc(x.m.id) + '"><b>' + esc(x.m.nick) + (cls.host_id === x.m.user_id ? ' 👑' : '') + (me && x.m.id === me.id ? ' (te)' : '') + '</b>' +
          '<span>' + fmt(x.pts) + ' pont · ' + x.n + S.t(' eredmény</span>') + bar(p) + '<small class="muted">' + (p == null ? S.t('még nincs válasz') : p + S.t('% pontosság')) + ' · ' + (x.last ? when(x.last) : S.t('nem volt aktív')) + '</small></button>';
      }).join('') + '</div>';
    }
    function evLine(e, withNick) {
      var p = e.payload || {}, ic = TYPES[e.type] || '', lbl = String(e.label || e.type);
      if (ic && lbl.indexOf(ic) === 0) lbl = lbl.slice(ic.length).trim();
      var res = e.total ? e.correct + '/' + e.total + ' (' + pct(e.correct, e.total) + '%)' : '';
      if (e.type === 'szoba' && p.rank) res = p.rank + '. hely' + (p.players ? ' / ' + p.players : '') + (res ? ' · ' + res : '');
      if (e.type === 'igazhamis' && p.best != null) res += ' · 🔥 ' + p.best + ' sorozat';
      return '<li><span class="ot-ic">' + (ic || '•') + '</span><span class="ot-tl"><b>' + (withNick ? esc(nickOf(e.member_id)) + ': ' : '') + '</b>' + (e.href ? '<a href="' + esc(safeHref(e.href)) + '">' + esc(lbl) + '</a>' : esc(lbl)) +
        '<small class="muted"> ' + (e.level === 'egyetem' ? '🎓' : '🎒') + ' ' + when(evTime(e)) + '</small></span><span class="ot-res">' + esc(res) + (e.score ? ' <b>+' + fmt(e.score) + '</b>' : '') + '</span></li>';
    }
    function timeline(evs) {
      var l = evs.slice().sort(function (a, b) { return evTime(b) - evTime(a); }).slice(0, 200);
      if (!l.length) return empty(S.t('Ebben az időszakban még nincs eredmény.'));
      return '<ul class="ot-tline">' + l.map(function (e) { return evLine(e, true); }).join('') + '</ul>' + (evs.length > 200 ? '<p class="muted">' + S.t('Az utolsó 200 eredmény látszik.') + '</p>' : '');
    }
    function profile(id) {
      var m = members.filter(function (x) { return x.id === id; })[0];
      if (!m) { prof = null; return body(); }
      var evs = inPeriod().filter(function (e) { return e.member_id === id; }), st = compute([m], evs), x = st.M[id], p = pct(x.c, x.t);
      var days = {}; evs.forEach(function (e) { var d = new Date(evTime(e)); d.setHours(0, 0, 0, 0); days[d.getTime()] = (days[d.getTime()] || 0) + (e.score || 0); });
      var dk = [], t0 = new Date(); t0.setHours(0, 0, 0, 0);
      for (var i = 13; i >= 0; i--) dk.push(t0.getTime() - i * 864e5);
      var mx = Math.max.apply(null, dk.map(function (d) { return days[d] || 0; }).concat([1]));
      return '<p><button type="button" class="btn" id="ot-back">' + S.t('← Vissza') + '</button></p><div class="card pad ot-prof"><h2>' + esc(m.nick) + (cls.host_id === m.user_id ? ' 👑' : '') + (me && me.id === id ? ' (te)' : '') + '</h2>' +
        '<p class="muted">Tag ' + new Date(m.joined_at).toLocaleDateString(S.locale || 'hu-HU') + S.t(' óta</p>') +
        '<div class="ot-kpis"><div><b>' + fmt(x.pts) + '</b><small>' + S.t('pont') + '</small></div><div><b>' + x.n + '</b><small>' + S.t('eredmény') + '</small></div><div><b>' + (p == null ? '–' : p + '%') + '</b><small>' + S.t('pontosság') + '</small></div><div><b>' + x.lessons + '</b><small>' + S.t('lecke') + '</small></div></div>' +
        '<h3>' + S.t('📅 Az utolsó 14 nap') + '</h3><div class="ot-days" role="img" aria-label="' + S.esc(S.t('Napi pontok az utolsó 14 napban')) + '">' + dk.map(function (d) {
          var v = days[d] || 0; return '<span title="' + new Date(d).toLocaleDateString(S.locale || 'hu-HU') + ': ' + fmt(v) + ' pont"><i style="height:' + Math.round(v / mx * 100) + '%"></i><small>' + new Date(d).getDate() + '</small></span>';
        }).join('') + '</div>' +
        (Object.keys(x.subj).length ? '<h3>' + S.t('📚 Tantárgyak') + '</h3><ul class="ot-who">' + Object.keys(x.subj).map(function (k) { return x.subj[k]; }).sort(function (a, b) { return b.t - a.t; }).map(function (s) {
          var q = pct(s.c, s.t); return '<li><span>' + esc(s.sn === '_' ? S.t('Egyéb') : s.sn) + '</span>' + bar(q) + '<small>' + q + '% · ' + s.c + '/' + s.t + '</small></li>';
        }).join('') + '</ul>' : '') +
        '<h3>' + S.t('🕒 Mit csinált, mikor?') + '</h3>' + (evs.length ? '<ul class="ot-tline">' + evs.slice().sort(function (a, b) { return evTime(b) - evTime(a); }).slice(0, 150).map(function (e) { return evLine(e, false); }).join('') + '</ul>' : '<p class="muted">' + S.t('Ebben az időszakban nincs eredménye.') + '</p>') +
        (isHost() && m.user_id !== uid ? '<p><button type="button" class="btn ot-danger" data-kick="' + esc(m.id) + '">✕ ' + esc(m.nick) + ' eltávolítása</button></p>' : '') + '</div>';
    }
    function duelView() {
      var list = events.filter(function (e) { return e.type === 'parbaj'; }).slice(-10).reverse();
      var res = events.filter(function (e) { return e.type === 'szoba'; });
      var can = !cls.archived && S.szoba && S.testGroups;
      return '<div class="card pad ot-dnew"><h2>' + S.t('⚔️ Osztálytermi párbaj') + '</h2><p>' + S.t('Egy gombbal online párbajszobát nyitsz – az osztályterem tagjai itt, a ranglista fölött látják, és egy kattintással beléphetnek. Az eredmény bekerül az osztályterembe.') + '</p>' +
        (can ? '<label class="ot-f"><span>' + S.t('Téma') + '</span>' + S.szoba.topicSelect(S.store.get('osztaly.ptema', '')) + '</label>' + (S.szoba.modeField ? S.szoba.modeField() : '') +
          '<label class="ot-f"><span>' + S.t('Kérdések száma') + '</span><select id="ot-dn">' + [5, 10, 15].map(function (n) { return '<option' + (n === 10 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
          '<p><button type="button" class="btn primary ot-big" id="ot-dgo">' + S.t('⚔️ Párbaj indítása') + '</button></p><p class="ot-msg" id="ot-dm" role="alert"></p>'
          : '<p class="muted">' + (cls.archived ? S.t('Archivált osztályteremben nem indítható párbaj.') : S.t('A párbajszobák most nem érhetők el.')) + '</p>') + '</div>' +
        (list.length ? '<div class="card pad"><h3>' + S.t('Korábbi párbajok') + '</h3><ul class="ot-tline">' + list.map(function (e) {
          var room = (e.payload || {}).room, rs = res.filter(function (r) { return (r.payload || {}).room === room; }).sort(function (a, b) { return (+a.payload.rank || 99) - (+b.payload.rank || 99); });
          return '<li><span class="ot-ic">⚔️</span><span class="ot-tl"><a href="' + esc(safeHref(e.href)) + '" data-duel="' + esc(room || '') + '">' + esc(e.label || S.t('Párbaj')) + '</a><small class="muted"> ' + esc(nickOf(e.member_id)) + ' · ' + when(evTime(e)) + '</small>' +
            (rs.length ? '<br><small>' + rs.map(function (r) { return (+r.payload.rank === 1 ? '🥇 ' : (+r.payload.rank || '?') + '. ') + esc(nickOf(r.member_id)) + ' (' + r.correct + '/' + r.total + ')'; }).join(' · ') + '</small>' : '') + '</span></li>';
        }).join('') + '</ul></div>' : '');
    }
    function settings() {
      var lm = local(), h = '';
      if (isHost()) {
        h += '<div class="card pad ot-admin"><h2>' + S.t('👑 Kezelés') + '</h2>' +
          '<label class="ot-f"><span>' + S.t('Az osztályterem neve') + '</span><input id="ot-rn" maxlength="60" value="' + esc(cls.name) + '"></label><p><button type="button" class="btn" id="ot-rnb">' + S.t('💾 Átnevezés') + '</button></p>' +
          '<div class="ot-acts"><button type="button" class="btn" id="ot-lock">' + (cls.locked ? S.t('🔓 Belépés újranyitása') : S.t('🔒 Belépés lezárása')) + '</button>' +
          '<button type="button" class="btn" id="ot-newcode">' + S.t('🔁 Új belépési kód') + '</button>' +
          '<button type="button" class="btn' + (cls.archived ? '' : ' ot-danger') + '" id="ot-arch">' + (cls.archived ? S.t('♻️ Visszaállítás az archívumból') : S.t('🗄 Archiválás')) + '</button></div>' +
          '<p class="muted">' + S.t('Lezárás: új tag nem léphet be, a meglévők maradnak. Új kód: a régi kód és link azonnal érvénytelen. Archiválás: az eredmények megmaradnak, de új eredmény és tag már nem kerül be.') + '</p>' +
          (cls.kind ? '<h3>' + S.t('🏫 Tanári osztályterem vagy 👥 baráti csoport?') + '</h3><p>' + kindChip(cls) + '</p>' +
            (isTeacherKind(cls)
              ? '<p class="muted">' + S.t('A tagok a csoport fejlécében látják a tanár nevét (a Tanári napló profilnevét).') + '</p><p><button type="button" class="btn" id="ot-kindb">' + S.t('👥 Visszaállítás baráti csoportra') + '</button></p>'
              : '<p class="muted">' + S.t('Tanár vagy? A Tanári naplóba belépett, e-mail-címmel igazolt fiókoddal (amelyikhez napló-osztály tartozik) tanárivá teheted ezt a csoportot. A neved (a napló profilneved) megjelenik a tagoknak.') + '</p><p><button type="button" class="btn primary" id="ot-kindt">' + S.t('🏫 Tanári osztályteremmé teszem') + '</button></p>') +
            '<p class="ot-msg" id="ot-km" role="alert"></p>' : '') +
          '<h3>👥 Tagok (' + members.length + ')</h3><ul class="ot-mlist">' + members.map(function (m) {
            return '<li><span>' + esc(m.nick) + (m.user_id === uid ? ' (te)' : '') + '</span><small class="muted">' + new Date(m.joined_at).toLocaleDateString(S.locale || 'hu-HU') + '</small>' +
              (m.user_id !== uid ? '<button type="button" class="btn ot-danger ot-sm" data-kick="' + esc(m.id) + '">' + S.t('✕ Eltávolítás') + '</button>' : '') + '</li>';
          }).join('') + '</ul><p class="ot-msg" id="ot-am" role="alert"></p></div>';
      }
      if (me) {
        h += '<div class="card pad ot-admin"><h2>' + S.t('⚙️ Saját beállítások') + '</h2>' +
          '<label class="ot-f"><span>' + S.t('Beceneved ebben az osztályteremben') + '</span><input id="ot-nn" maxlength="20" value="' + esc(me.nick) + '"></label><p><button type="button" class="btn" id="ot-nnb">' + S.t('💾 Becenév mentése') + '</button></p>' +
          '<label class="ot-check"><input type="checkbox" id="ot-on"' + (lm.on !== false ? ' checked' : '') + '> ' + S.t('Az eredményeim automatikusan bekerülnek ebbe az osztályterembe') + '</label>' +
          '<p class="muted">' + S.t('Ha több osztályteremnek is tagja vagy, mindegyikbe bekerülnek – itt osztálytermenként kikapcsolhatod.') + '</p>' +
          '<h3>' + S.t('🔒 Adataim') + '</h3><p class="muted">' + (loadedFrom ? S.t('Ebben az osztályteremben a kiválasztott időszakban ennyi eredményed van:') : S.t('Ebben az osztályteremben ennyi eredményed van:')) + ' <b>' + inPeriod().filter(function (e) { return e.member_id === me.id; }).length + '</b>' + S.t('. A tagok látják a becenevedet és az eredményeidet.') + '</p>' +
          '<div class="ot-acts"><button type="button" class="btn ot-danger" id="ot-wipe">' + S.t('🗑 Eredményeim törlése') + '</button>' +
          (isHost() ? '' : '<button type="button" class="btn ot-danger" id="ot-leave">' + S.t('🚪 Kilépés (az adataim törlésével)') + '</button>') + '</div>' +
          (isHost() ? '<p class="muted">' + S.t('Létrehozóként nem léphetsz ki – ha már nincs rá szükség, archiváld az osztálytermet.') + '</p>' : '') + '<p class="ot-msg" id="ot-sm" role="alert"></p></div>';
      }
      return h;
    }
    function msg(id, t) { var el = box.querySelector(id); if (el) el.textContent = t; }
    function wire() {
      box.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { view = b.dataset.v; prof = null; S.store.set('osztaly.nezet', view); paint(); }); });
      box.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { period = b.dataset.p; S.store.set('osztaly.idoszak', period); paint(true); ensureRange(); }); });
      box.querySelectorAll('[data-prof]').forEach(function (b) { b.addEventListener('click', function () { prof = b.dataset.prof; paint(); window.scrollTo(0, box.querySelector('#ot-view').offsetTop - 80); }); });
      box.querySelectorAll('[data-duel]').forEach(function (a) { a.addEventListener('click', function () { joinDuel(a.dataset.duel); }); });
      var bk = box.querySelector('#ot-back'); if (bk) bk.addEventListener('click', function () { prof = null; paint(); });
      var cp = box.querySelector('#ot-copy');
      if (cp) cp.addEventListener('click', function () {
        var inp = box.querySelector('#ot-url'), url = inp.value;
        function ok() { cp.textContent = S.t('✓ Másolva'); setTimeout(function () { cp.textContent = S.t('🔗 Link másolása'); }, 1800); }
        function legacy() { inp.select(); try { document.execCommand('copy'); } catch (e) { /* nincs vágólap */ } ok(); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, legacy); else legacy();
      });
      var sh = box.querySelector('#ot-share');
      if (sh) sh.addEventListener('click', function () { navigator.share({ title: cls.name, text: S.t('Lépj be az osztálytermünkbe: ') + cls.name + S.t(' (kód: ') + cls.code + ')', url: inviteUrl(cls.code) }).catch(function () {}); });
      box.querySelectorAll('[data-kick]').forEach(function (b) {
        b.addEventListener('click', function () {
          var nk = nickOf(b.dataset.kick);
          if (!confirm(nk + S.t(' eltávolítása az osztályteremből? Az eredményei is törlődnek ebből az osztályteremből. (Ha a belépés nyitva van, újra beléphet – zárd le, vagy kérj új kódot.)'))) return;
          b.disabled = true;
          run(sb.from('class_members').delete().eq('id', b.dataset.kick), b, '#ot-am', function () {
            if (prof === b.dataset.kick) prof = null;
            refreshMembers();
          });
        });
      });
      /* gombos művelet: időkorláttal, hálózati hibánál is visszaadja a gombot és kiírja a hibát */
      function run(p, btn, id, ok) {
        withTimeout(p).then(function (r) {
          if (dead) return;
          if (btn) btn.disabled = false;
          if (r.error) { msg(id, errText(r.error)); return; }
          ok(r);
        }, function (e) { if (dead) return; if (btn) btn.disabled = false; msg(id, errText(e)); });
      }
      function upd(patch, btn) {
        if (btn) btn.disabled = true;
        run(sb.from('classes').update(patch).eq('id', info.id).select().maybeSingle(), btn, '#ot-am', function (r) {
          if (!r.data) { msg('#ot-am', ERR.nem_gazda); return; }
          cls = r.data; mput({ id: info.id, c: cls.code, n: cls.name, arch: cls.archived ? 1 : 0 }); paint();
        });
      }
      var rn = box.querySelector('#ot-rnb');
      if (rn) rn.addEventListener('click', function () { var v = cleanName(box.querySelector('#ot-rn').value); if (!v) { msg('#ot-am', ERR.ures_nev); return; } upd({ name: v }, rn); });
      var lk = box.querySelector('#ot-lock'); if (lk) lk.addEventListener('click', function () { upd({ locked: !cls.locked }, lk); });
      var ar = box.querySelector('#ot-arch');
      if (ar) ar.addEventListener('click', function () {
        if (!cls.archived && !confirm(S.t('Archiválod az osztálytermet? Az eredmények megmaradnak, de új eredmény és új tag már nem kerül be. Később visszaállíthatod.'))) return;
        upd({ archived: !cls.archived }, ar);
      });
      var nc = box.querySelector('#ot-newcode');
      if (nc) nc.addEventListener('click', function () {
        if (!confirm(S.t('Új belépési kódot kérsz? A régi kód és link azonnal érvénytelen lesz (a tagok maradnak).'))) return;
        nc.disabled = true;
        run(sb.rpc('mitudi_class_new_code', { p_class: info.id }), nc, '#ot-am', function (r) {
          cls.code = r.data; mput({ id: info.id, c: r.data }); destroy(); location.replace('#/osztaly/' + r.data);
        });
      });
      function setKind(token, btn) {
        btn.disabled = true;
        run(sb.rpc('mitudi_class_set_kind', { p_class: info.id, p_token: token }), btn, '#ot-km', function (r) {
          var d = r.data && r.data[0]; if (!d) { msg('#ot-km', ERR.nem_gazda); return; }
          cls.kind = d.kind; cls.teacher_name = d.teacher_name; mput({ id: info.id, k: isTeacherKind(cls) ? 't' : 'b' }); paint();
          if (S.toast) S.toast(isTeacherKind(cls) ? S.t('🏫 Tanári osztályterem lett.') : S.t('👥 Baráti csoport lett.'));
        });
      }
      var kt = box.querySelector('#ot-kindt');
      if (kt) kt.addEventListener('click', function () {
        if (!S.naploTeacherToken) { msg('#ot-km', ERR.nincs_tanari_fiok); return; }
        kt.disabled = true; msg('#ot-km', S.t('⏳ Tanári fiók ellenőrzése…'));
        S.naploTeacherToken(function (err, d) {
          if (dead) return;
          if (err || !d || !d.token) {
            kt.disabled = false;
            var el = box.querySelector('#ot-km');
            if (el) el.innerHTML = esc(errText(err || {})) + (err && /nincs_tanari_fiok/.test(String(err.message || err.code || '')) ? ' <a href="#/naplo">' + S.t('📒 Belépés a Tanári naplóba →') + '</a>' : '');
            return;
          }
          if (!confirm(S.t('Tanári osztályteremmé teszed a(z) „{c}” csoportot? A tagok látni fogják a nevedet: {n}.', { c: cls.name, n: d.name }))) { kt.disabled = false; msg('#ot-km', ''); return; }
          setKind(d.token, kt);
        });
      });
      var kb = box.querySelector('#ot-kindb');
      if (kb) kb.addEventListener('click', function () {
        if (!confirm(S.t('Visszaállítod baráti csoportra? A tanár neve eltűnik a csoportból.'))) return;
        setKind(null, kb);
      });
      var nn = box.querySelector('#ot-nnb');
      if (nn) nn.addEventListener('click', function () {
        var v = cleanNick(box.querySelector('#ot-nn').value); if (!v) { msg('#ot-sm', ERR.ures_becenev); return; }
        nn.disabled = true;
        run(sb.from('class_members').update({ nick: v }).eq('id', me.id).select().maybeSingle(), nn, '#ot-sm', function () {
          S.store.set(NK, v); refreshMembers(); msg('#ot-sm', S.t('✓ Mentve.'));
        });
      });
      var on = box.querySelector('#ot-on');
      if (on) on.addEventListener('change', function () { mput({ id: info.id, on: on.checked }); paint(true); });
      var wp = box.querySelector('#ot-wipe');
      if (wp) wp.addEventListener('click', function () {
        if (!confirm(S.t('Biztosan törlöd az összes eredményedet ebből az osztályteremből? Ez nem vonható vissza.'))) return;
        wp.disabled = true;
        qsave(queue().filter(function (r) { return r.member_id !== me.id; }));
        run(sb.from('class_events').delete().eq('member_id', me.id), wp, '#ot-sm', function () {
          events = events.filter(function (e) { return e.member_id !== me.id; }); paint(); msg('#ot-sm', S.t('✓ Az eredményeid törölve.'));
        });
      });
      var lv = box.querySelector('#ot-leave');
      if (lv) lv.addEventListener('click', function () {
        if (!confirm(S.t('Kilépsz az osztályteremből? A becenevedet és az összes itteni eredményedet töröljük. Később a kóddal újra beléphetsz.'))) return;
        lv.disabled = true;
        run(sb.from('class_members').delete().eq('id', me.id), lv, '#ot-sm', function () {
          lv.disabled = true;
          mdrop(info.id); destroy(); location.hash = '#/osztaly';
        });
      });
      var dg = box.querySelector('#ot-dgo');
      if (dg) {
        var sel = box.querySelector('#szb-topic');
        if (sel && S.searchableSelect) S.searchableSelect(sel, S.t('🔎 Keresd a tantárgyat vagy a témát…'));
        dg.addEventListener('click', function () {
          var k = box.querySelector('#szb-topic').value, n = +box.querySelector('#ot-dn').value;
          S.store.set('osztaly.ptema', k); dg.disabled = true; msg('#ot-dm', S.t('⏳ Párbajszoba nyitása…'));
          S.szoba.create({ k: k, n: n, s: 30, x: 10, nick: cleanNick(me ? me.nick : S.store.get(NK, 'Gazda')) }).then(function (room) {
            var map = S.store.get(PK, {}); map[room] = info.id; S.store.set(PK, map);
            var lab = S.szoba.labelFor(k);
            enqueue({ type: 'parbaj', room: room, tn: lab, label: S.t('⚔️ Párbaj: ') + lab, href: '#/szoba/' + room, score: 0 }, [info.id]);
            flush();
            destroy(); location.hash = '#/szoba/' + room;
          }, function (e) { dg.disabled = false; msg('#ot-dm', errText(e)); });
        });
      }
    }
    function joinDuel(room) {
      if (!room) return;
      var map = S.store.get(PK, {}); map[room] = info.id; S.store.set(PK, map);
      if (me && !S.store.get('szoba.nick', '')) S.store.set('szoba.nick', me.nick);
    }
    start();
  }

  S.addRoute('osztaly', { title: S.t('Osztályterem'), nav: '', page: function (main, rest) {
    if (cleanup) { try { cleanup(); } catch (e) { /* már lezárva */ } cleanup = null; }
    var code = String((rest && rest[0]) || '').toUpperCase();
    if (!code) { hub(main); return true; }
    if (!/^[A-Z0-9]{5,8}$/.test(code)) {
      main.innerHTML = crumbs(S.t('Hibás kód')) + S.t('<div class="card pad ot-warn"><p><b>Ez nem osztályterem-kód: „') + esc(code) + '”.</b> ' + S.t('A kód 5–8 betűből vagy számból áll.') + '</p><p><a class="btn primary" href="#/osztaly">' + S.t('🏫 Osztályterem') + '</a></p></div>';
      return true;
    }
    if (!online()) { main.innerHTML = crumbs(code) + offlineCard(); return true; }
    classPage(main, code);
    return true;
  } });
})();
