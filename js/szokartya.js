/* 🖼️ Képes szókártyák – angol szavak saját rajzzal és kiejtéssel, 1–8. évfolyam (tanároknak és diákoknak).
 * Útvonalak: #/szokartyak (témák, évfolyam- és szókereső) · #/szokartyak/<téma>[?g=évfolyam&w=kártya]
 *            #/szokartyak/gyujtemenyek (tanári gyűjtemények) · #/szokartyak/gy/<gyűjtemény-id>
 *            #/szokartyak/osztaly/<gyűjtemény-id>[?c=osztály] (osztályhoz rendelt gyűjtemény a diáknak / szülőnek, csak olvasva)
 * Osztályhoz rendelés: supabase/szokartya-2.sql (szokartya_gyujtemeny_osztaly); a napló kezdőlapjára: S.szkClassCards(elem, osztályok).
 * Adat: data/szokartya/<téma>.js – STUDIE.addSzokartya({ id, title, en, icon, g:[tól, ig], cards:[{ id, en, uk?, hu, g, svg }] }).
 *   A témalista és a szókereső a generált data/szokartya/index.js-ből jön (tools/szokartya.js); egy téma rajzai csak a
 *   megnyitásakor töltődnek le („téma.js?v=hash” – a service worker ezután internet nélkül is adja).
 * Kiejtés: előre felvett hangfájlok (tools/szokartya-hang.py, Piper TTS): audio/szokartya/us/… (amerikai női „HFC”),
 *   uk-poppy/… és uk-prudence/… (két választható brit női hang, brit írásmóddal); ha a fájl nem érhető el (pl. egyfájlos változat), a böngésző felolvasója szól.
 * Gyűjtemények: belépett, jóváhagyott tanárnak a fiókjában (supabase/szokartya.sql), mindenki másnak ezen az eszközön
 *   (S.store 'szokartya'.cols). A kártyák azonosítója „téma/kártya”, pl. 'haziallatok/cow'.
 * Tárolás: S.store 'szokartya' = { acc:'us'|'uk'|'uk2' (uk = brit Poppy, uk2 = brit Prudence), hu:bool, g:0–8, cols:[{ id, name, cards:[…] }] }. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc, KEY = 'szokartya';
  var DATA = {}, loading = {};
  S.addSzokartya = function (t) { if (t && t.id) DATA[t.id] = t; };

  function st() { return S.store.get(KEY, {}) || {}; }
  function setSt(k, v) { var o = st(); o[k] = v; S.store.set(KEY, o); }
  /* kiejtés: 'us' = amerikai (HFC), 'uk' = brit – Poppy, 'uk2' = brit – Prudence (a brit írásmód mindkét brit hangnál) */
  function accRaw() { var a = st().acc; return a === 'uk' || a === 'uk2' ? a : 'us'; }
  function acc() { return accRaw() === 'us' ? 'us' : 'uk'; }
  function audDir() { var a = accRaw(); return a === 'uk' ? 'uk-poppy' : a === 'uk2' ? 'uk-prudence' : 'us'; }
  function showHu() { return st().hu !== false; }
  function idx() { return S.szkIndex || { topics: [], words: [] }; }
  function topicMeta(id) { return idx().topics.filter(function (t) { return t.id === id; })[0] || null; }
  function word(c) { return acc() === 'uk' && c.uk ? c.uk : c.en; }
  /* 🇬🇧→🇭🇺 irány: 'en' = angolt tanulok (alap), 'hu' = magyart tanulok (angol anyanyelvűeknek: a magyar szó van elöl; a hang mindig az angol kiejtés) */
  /* a „Magyart tanulok” irányt a megrendelő kérésére kivettük: mindig angolt tanulunk (a 'hu' ágak maradnak, de nem érhetők el) */
  function dir() { return 'en'; }
  /* a kimondható magyar alak: a kártya hs mezője, vagy a jelentés első tagja zárójeles megjegyzés nélkül */
  function huWord(c) {
    if (c.hs) return c.hs;
    var x = String(c.hu || '').split(',')[0].replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    return x || String(c.hu || '');
  }
  function front(c) { return dir() === 'hu' ? huWord(c) : word(c); }
  function back(c) { return dir() === 'hu' ? word(c) : c.hu; }
  function fLang() { return dir() === 'hu' ? 'hu' : 'en'; }
  function bLang() { return dir() === 'hu' ? 'en' : 'hu'; }
  /* magyart tanulóknak a kezelőfelület angolul (a fordítás nélküli felületen is) */
  function L(hu, en, v) { return dir() === 'hu' ? (v ? en.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : en) : T(hu, v); }
  /* kép: saját kártyánál a feltöltött kép (csak „data:image/…” – más forrás nem), egyébként a beépített SVG-rajz */
  function pic(c) {
    if (c.img) return /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+\/=]+$/.test(c.img) ? '<img class="szk-img" src="' + c.img + '" alt="" draggable="false">' : '';
    return svgOf(c.svg);
  }
  /* 🔉 hangerő (0–1, eszközönként megjegyezve) – a hangfájlra és a gépi felolvasóra is */
  function vol() { var v = st().vol; return v == null || !isFinite(+v) ? 1 : Math.max(0, Math.min(1, +v)); }
  function volHtml() {
    var v = Math.round(vol() * 100);
    return '<label class="szk-vol" title="' + esc(T('Hangerő')) + '"><span aria-hidden="true">' + (v ? '🔉' : '🔇') + '</span>' +
      '<input type="range" min="0" max="100" step="5" value="' + v + '" aria-label="' + esc(T('Hangerő')) + '" aria-valuetext="' + v + '%"></label>';
  }
  function tEn(t) { return acc() === 'uk' && t.uk ? t.uk : t.en; }
  function alive(main, at) { return main.isConnected && location.hash === at; }
  function T(s, v) { return S.t(s, v); }

  /* a rajzok gradiens-azonosítói kártyánként egyediek legyenek (egy oldalon sok rajz van) */
  var uid = 0;
  function svgOf(s) {
    var n = 'k' + (++uid) + '_';
    return String(s || '').replace(/\bid="([\w-]+)"/g, 'id="' + n + '$1"').replace(/url\(#([\w-]+)\)/g, 'url(#' + n + '$1)')
      .replace(/href="#([\w-]+)"/g, 'href="#' + n + '$1"').replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  }

  function loadTopic(id, cb) {
    if (DATA[id]) { cb(DATA[id]); return; }
    var m = topicMeta(id); if (!m) { cb(null); return; }
    if (loading[id]) { loading[id].push(cb); return; }
    loading[id] = [cb];
    var s = document.createElement('script');
    s.src = 'data/szokartya/' + id + '.js' + (m.v ? '?v=' + m.v : '');
    function fin() { var w = loading[id] || []; delete loading[id]; w.forEach(function (f) { f(DATA[id] || null); }); }
    s.onload = fin; s.onerror = fin;
    document.head.appendChild(s);
  }
  function loadMany(ids, cb) {
    var left = ids.length; if (!left) { cb(); return; }
    ids.forEach(function (id) { loadTopic(id, function () { if (--left === 0) cb(); }); });
  }
  /* más tanár saját kártyái egy osztályhoz rendelt gyűjteményből (csak olvasásra, a memóriában): id → kártya */
  var EXTRA = {};
  function cardByKey(k) {
    var p = String(k).split('/'), t = DATA[p[0]];
    if (!t) return null;
    var c = t.cards.filter(function (x) { return x.id === p[1]; })[0];
    if (!c && p[0] === 'sajat') c = EXTRA[p[1]];
    return c ? { t: t, c: c, k: k } : null;
  }

  /* ---------- 🔊 kiejtés ---------- */
  var au = null, playEl = null;
  function mark(el, on) { if (el) el.classList.toggle('szk-playing', !!on); }
  function ttsSay(text, done) {
    if (!('speechSynthesis' in window)) { if (done) done(); return; }
    /* magyar irányban sincs magyar felolvasás: mindig az angol szó szól */
    var want = acc() === 'uk' ? /^en[-_]GB/i : /^en[-_]US/i;
    var vs = speechSynthesis.getVoices().filter(function (v) { return want.test(v.lang); });
    var best = vs.filter(function (v) { return /natural|neural|online|google|samantha|serena|libby|sonia|aria|jenny/i.test(v.name); })[0] || vs[0];
    var u = new SpeechSynthesisUtterance(text);
    u.lang = acc() === 'uk' ? 'en-GB' : 'en-US'; u.rate = 0.85; u.volume = vol(); if (best) u.voice = best;
    u.onend = u.onerror = function () { if (done) done(); };
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function say(k, el, done) {
    var x = cardByKey(k); if (!x) { if (done) done(); return; }
    if (au) { au.onended = au.onerror = null; au.pause(); }
    mark(playEl, false); playEl = el; mark(el, true);
    var fin = function () { mark(el, false); if (playEl === el) playEl = null; if (done) { var d = done; done = null; d(); } };
    /* mindkét irányban az angol kiejtés szól (a „Magyart tanulok” irányban is) */
    var own = x.t.id === 'sajat', src = own ? x.c.aud_en : 'audio/szokartya/' + audDir() + '/' + x.t.id + '/' + x.c.id + '.mp3';
    /* saját kártya felvétel nélkül: a böngésző / telefon angol felolvasója */
    if (!src || (own && !/^data:audio\//.test(src))) { au = null; ttsSay(x.c.en, fin); return; }
    var a = new Audio(src), fb = false;
    au = a; a.volume = vol();
    a.onended = fin;
    /* a hibát az onerror és a play() elutasítása is jelezheti – a tartalék felolvasás csak egyszer szóljon */
    var tts = function () { if (au === a && !fb) { fb = true; ttsSay(x.c.en, fin); } };
    a.onerror = tts;
    var p = a.play(); if (p && p.catch) p.catch(function (e) { if (!(e && e.name === 'AbortError')) tts(); });
  }
  function stopAll() { seqTok++; if (au) { au.onended = au.onerror = null; au.pause(); } mark(playEl, false); playEl = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  var seqTok = 0;
  /* a hangerő-csúszka (eszköztár, kivetítő, kvíz): azonnal hat a szóló hangra is */
  if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('input', function (e) {
    var r = e.target; if (!r || !r.closest || !r.closest('.szk-vol')) return;
    var v = Math.max(0, Math.min(100, +r.value || 0)); setSt('vol', v / 100);
    if (au) au.volume = v / 100;
    r.setAttribute('aria-valuetext', v + '%');
    [].forEach.call(document.querySelectorAll('.szk-vol'), function (l) { var i = l.querySelector('input'); if (i !== r) i.value = v; l.querySelector('span').textContent = v ? '🔉' : '🔇'; });
  });
  /* ⏹ más oldalra lépve, vagy ha a lap a háttérbe kerül / bezárul, a felolvasás magától leáll */
  var lastHash = window.location ? location.hash : '';
  window.addEventListener('hashchange', function () { if (location.hash !== lastHash) { lastHash = location.hash; stopAll(); } });
  window.addEventListener('pagehide', stopAll);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stopAll(); });
  }
  function playSeq(keys, root) {
    var tok = ++seqTok, i = 0;
    (function next() {
      if (tok !== seqTok || i >= keys.length || !root.isConnected) return;
      var el = root.querySelector('[data-k="' + keys[i] + '"]');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      say(keys[i++], el, function () { setTimeout(next, 650); });
    })();
  }

  /* a napló kliense (js/naplo.js): mélylinkkel nyitva a napló modul még a háttérben töltődhet – megvárjuk (legfeljebb ~10 mp) */
  function naploClient(cb) {
    if (S.naploClient) { S.naploClient(cb); return; }
    if (!S.afterLazy) { cb(null, null); return; }
    var done = false, fin = function () { if (done) return; done = true; if (S.naploClient) S.naploClient(cb); else cb(null, null); };
    S.afterLazy(fin); setTimeout(fin, 10000);
  }
  /* ---------- ⭐ gyűjtemények (fiók vagy eszköz) ---------- */
  var COL = { mode: 'local', list: [], ready: false, note: '', sb: null, uid: null, wait: [] };
  function localCols() { var c = st().cols; return Array.isArray(c) ? c : []; }
  function saveLocal() { if (COL.mode === 'local') setSt('cols', COL.list); }
  function colInit(cb, force) {
    if (COL.ready && !force) { cb(); return; }
    COL.wait.push(cb); if (COL.wait.length > 1) return;
    function done(mode, list, note, sb, uid) {
      COL.mode = mode; COL.list = list; COL.note = note || ''; COL.sb = sb || null; COL.uid = uid || null;
      if (mode === 'cloud') S.store.set('naplo.tanar', true);
      var left = 2, fin = function () { if (--left) return;
        COL.ready = true;
        var w = COL.wait; COL.wait = []; w.forEach(function (f) { f(); });
      };
      sajLoad(fin);
      clsLoad(fin);
    }
    var local = function (note) { done('local', localCols(), note); };
    if (navigator.onLine === false) { local('offline'); return; }
    naploClient(function (sb, ses) {
      if (!sb) { local('offline'); return; }
      if (!ses || !ses.user || ses.user.is_anonymous) { local('guest'); return; }
      sb.rpc('naplo_is_approved_teacher').then(function (r) {
        if (r.error || r.data !== true) { local('notTeacher'); return; }
        /* csak a SAJÁT gyűjtemények (az osztályhoz rendelt, más tanártól származók is olvashatók – szokartya-2.sql –, azok nem ide valók) */
        return sb.from('szokartya_gyujtemeny').select('id,name,cards,updated_at').eq('owner_id', ses.user.id).order('updated_at', { ascending: false }).then(function (q) {
          if (q.error) { local('noTable'); return; }
          done('cloud', (q.data || []).map(function (x) { return { id: x.id, name: x.name, cards: x.cards || [] }; }), '', sb, ses.user.id);
        });
      }).catch(function () { local('offline'); });
    });
  }
  /* ---------- 📸 saját kártyák: a tanár feltöltött képe + szava (fiókban: szokartya_sajat; különben ezen az eszközön, IndexedDB) ---------- */
  var SAJ = { mode: 'local', list: [], note: '' };
  DATA.sajat = { id: 'sajat', title: 'Saját kártyáim', en: 'My own cards', icon: '📸', g: [1, 8], cards: SAJ.list };
  function sajSet(list) { SAJ.list = list; DATA.sajat.cards = list; }
  var IDB = {
    db: null,
    open: function (cb) {
      if (IDB.db) { cb(IDB.db); return; }
      try {
        var r = indexedDB.open('mitudi-szokartya', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('sajat', { keyPath: 'id' }); };
        r.onsuccess = function () { IDB.db = r.result; cb(IDB.db); };
        r.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    },
    all: function (cb) { IDB.open(function (db) { if (!db) { cb([]); return; } var q = db.transaction('sajat').objectStore('sajat').getAll(); q.onsuccess = function () { cb((q.result || []).sort(function (a, b) { return (a.t || 0) - (b.t || 0); })); }; q.onerror = function () { cb([]); }; }); },
    put: function (o, cb) { IDB.open(function (db) { if (!db) { cb(false); return; } var tx = db.transaction('sajat', 'readwrite'); tx.objectStore('sajat').put(o); tx.oncomplete = function () { cb(true); }; tx.onerror = tx.onabort = function () { cb(false); }; }); },
    del: function (id, cb) { IDB.open(function (db) { if (!db) { cb(false); return; } var tx = db.transaction('sajat', 'readwrite'); tx.objectStore('sajat').delete(id); tx.oncomplete = function () { cb(true); }; tx.onerror = function () { cb(false); }; }); }
  };
  var SAJ_SEL = 'id,en,hu,img,aud_en,aud_hu,created_at';
  function sajLoad(cb) {
    var local = function (note) { SAJ.mode = 'local'; SAJ.note = note || ''; IDB.all(function (l) { sajSet(l); cb(); }); };
    if (COL.mode !== 'cloud') { local(COL.note); return; }
    COL.sb.from('szokartya_sajat').select(SAJ_SEL).eq('owner_id', COL.uid).order('created_at', { ascending: true }).then(function (q) {
      if (q.error) { local('noTable'); return; }
      SAJ.mode = 'cloud'; SAJ.note = ''; sajSet(q.data || []); cb();
    }, function () { local('offline'); });
  }
  function sajErr(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (/tul_sok_kartya/.test(m)) return T('Legfeljebb 300 saját kártyád lehet.');
    if (/check constraint|img_check|aud_/.test(m)) return T('A kép vagy a hangfelvétel túl nagy vagy nem megfelelő formátumú.');
    return errMsg(e);
  }
  function sajSave(o, cb) {
    var row = { en: o.en, hu: o.hu, img: o.img, aud_en: o.aud_en || null, aud_hu: o.aud_hu || null };
    if (SAJ.mode === 'cloud') {
      var p = o.id ? COL.sb.from('szokartya_sajat').update(row).eq('id', o.id).select(SAJ_SEL).single() : COL.sb.from('szokartya_sajat').insert(row).select(SAJ_SEL).single();
      p.then(function (r) {
        if (r.error) { flash(sajErr(r.error)); cb(null); return; }
        var l = SAJ.list.filter(function (x) { return x.id !== r.data.id; }); if (o.id) l = SAJ.list.map(function (x) { return x.id === r.data.id ? r.data : x; }); else l.push(r.data);
        sajSet(l); cb(r.data);
      }, function (e) { flash(sajErr(e)); cb(null); });
      return;
    }
    if (!o.id && SAJ.list.length >= 300) { flash(T('Legfeljebb 300 saját kártyád lehet.')); cb(null); return; }
    var c = { id: o.id || ('h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), en: row.en, hu: row.hu, img: row.img, aud_en: row.aud_en, aud_hu: row.aud_hu, t: o.t || Date.now() };
    IDB.put(c, function (ok) {
      if (!ok) { flash(T('Nem sikerült menteni ezen az eszközön (lehet, hogy betelt a tárhely).')); cb(null); return; }
      var l = SAJ.list.filter(function (x) { return x.id !== c.id; }); if (o.id) l = SAJ.list.map(function (x) { return x.id === c.id ? c : x; }); else l.push(c);
      sajSet(l); cb(c);
    });
  }
  function sajDelete(id, cb) {
    var fin = function () {
      sajSet(SAJ.list.filter(function (x) { return x.id !== id; }));
      /* a gyűjteményekből is kikerül */
      COL.list.forEach(function (c) { var i = c.cards.indexOf('sajat/' + id); if (i >= 0) { c.cards.splice(i, 1); colSave(c); } });
      cb();
    };
    if (SAJ.mode === 'cloud') { COL.sb.from('szokartya_sajat').delete().eq('id', id).then(function (r) { if (r.error) flash(sajErr(r.error)); else fin(); }, function (e) { flash(sajErr(e)); }); return; }
    IDB.del(id, function () { fin(); });
  }
  /* kép kicsinyítése a böngészőben: legfeljebb 480 px, WebP (vagy JPEG), ~90 KB alatt */
  function shrinkImg(file, cb) {
    if (!file || !/^image\//.test(file.type || '')) { cb(null); return; }
    var u = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var M = 480, w = im.naturalWidth || M, h = im.naturalHeight || M, r = Math.min(1, M / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      var q = 0.85, d = '';
      for (var n = 0; n < 6; n++) {
        d = c.toDataURL('image/webp', q); if (d.indexOf('data:image/webp') !== 0) d = c.toDataURL('image/jpeg', q);
        if (d.length <= 110000) break;
        q -= 0.12; if (n === 3) { c.width = Math.round(c.width * 0.7); c.height = Math.round(c.height * 0.7); x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); }
      }
      cb(d.length <= 110000 ? d : null);
    };
    im.onerror = function () { URL.revokeObjectURL(u); cb(null); };
    im.src = u;
  }
  /* 🎙️ kiejtés felvétele (legfeljebb 4 mp) → „data:audio/…” */
  function recordAudio(onStart, cb) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { cb(null, 'nem'); return null; }
    var ctl = { stop: function () {} };
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mr; try { mr = new MediaRecorder(stream, { audioBitsPerSecond: 32000 }); } catch (e) { mr = new MediaRecorder(stream); }
      var ch = [];
      mr.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      mr.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var b = new Blob(ch, { type: (mr.mimeType || 'audio/webm').split(';')[0] }), fr = new FileReader();
        fr.onload = function () { var d = String(fr.result || ''); cb(/^data:audio\//.test(d) && d.length <= 95000 ? d : null, d.length > 95000 ? 'nagy' : ''); };
        fr.readAsDataURL(b);
      };
      mr.start(); onStart();
      var tm = setTimeout(function () { if (mr.state !== 'inactive') mr.stop(); }, 4000);
      ctl.stop = function () { clearTimeout(tm); if (mr.state !== 'inactive') mr.stop(); };
    }, function () { cb(null, 'tiltva'); });
    return ctl;
  }
  function sajNoteHtml() {
    if (SAJ.mode === 'cloud') return '<p class="szk-note ok">' + T('☁️ A saját kártyáid a tanári fiókodban vannak – bármelyik gépen belépve elérheted őket.') + '</p>';
    var n = SAJ.note;
    return '<p class="szk-note">' + (n === 'noTable' ? T('💾 A fiókos tárolás még nincs bekapcsolva a szerveren, ezért a saját kártyáid most ezen az eszközön vannak.')
      : n === 'notTeacher' ? T('💾 A saját kártyáid ezen az eszközön vannak. A fiókban tároláshoz tanári jogosultság kell – kérd a <a href="#/naplo">Tanári napló</a> kezdőlapján.')
      : n === 'guest' ? T('💾 A saját kártyáid most ezen az eszközön vannak. Ha tanári fiókkal belépsz (👤 fent jobbra), bármelyik gépen elérheted őket.')
      : T('💾 A saját kártyáid ezen az eszközön vannak.')) + '</p>';
  }
  function sajPage(main) {
    var at = location.hash;
    main.innerHTML = crumbs([[T('Saját kártyáim')]]) + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Betöltés…') + '</div>';
    colInit(function () {
      if (!alive(main, at)) return;
      var ed = null; /* a szerkesztett kártya (új: {}) */
      function items() { return SAJ.list.map(function (c) { return { t: DATA.sajat, c: c, k: 'sajat/' + c.id }; }); }
      function formHtml() {
        if (!ed) return '<p><button type="button" class="btn primary" id="sz-new">' + T('＋ Új saját kártya') + '</button></p>';
        return '<form class="card pad szk-own" id="sz-form" novalidate><h2>' + (ed.id ? T('✏️ Kártya szerkesztése') : T('＋ Új saját kártya')) + '</h2>' +
          '<div class="szk-own-grid"><div class="szk-own-pic"><label class="szk-own-drop" for="sz-file">' + (ed.img ? '<img src="' + ed.img + '" alt="">' : '<span>' + T('🖼️ Kép kiválasztása<br><small>(fotó, rajz – bármilyen kép)</small>') + '</span>') + '</label>' +
          '<input type="file" id="sz-file" accept="image/*" class="szk-own-file"></div>' +
          '<div class="szk-own-f"><label>' + T('Angol szó / kifejezés') + '<input id="sz-en" maxlength="80" lang="en" value="' + esc(ed.en || '') + '" placeholder="pl. sharpener"></label>' +
          '<label>' + T('Magyar jelentés') + '<input id="sz-hu" maxlength="80" value="' + esc(ed.hu || '') + '" placeholder="pl. hegyező"></label>' +
          '<p class="szk-own-rec">' + T('Kiejtés (nem kötelező; enélkül a böngésző felolvasója szól):') + '<br>' +
          '<button type="button" class="btn sm" data-rec="aud_en">' + (ed.aud_en ? T('🎙️ Angol újra') : T('🎙️ Angol felvétele')) + '</button>' + (ed.aud_en ? ' <button type="button" class="btn sm" data-pl="aud_en">▶</button> <button type="button" class="btn sm" data-clr="aud_en">✕</button>' : '') + ' ' +
          '</p>' +
          '<p class="szk-msg" id="sz-msg" role="alert"></p>' +
          '<p><button type="submit" class="btn primary" id="sz-save">' + T('💾 Mentés') + '</button> <button type="button" class="btn" id="sz-cancel">' + T('Mégse') + '</button>' +
          (ed.id ? ' <button type="button" class="btn" id="sz-del">' + T('🗑️ Törlés') + '</button>' : '') + '</p></div></div></form>';
      }
      function render() {
        var its = items();
        main.innerHTML = crumbs([[T('Saját kártyáim')]]) + '<h1>' + T('📸 Saját kártyáim') + '</h1>' +
          '<p class="lead">' + T('Készíts kártyát bármiről: tölts fel egy képet (fotót, rajzot), írd be az angol szót és a magyar jelentést, és ha szeretnéd, mondd fel a kiejtést. A saját kártyák ugyanúgy kivetíthetők, kinyomtathatók, kvízben játszhatók, és a ♥ gombbal a gyűjteményeidbe is tehetők.') + '</p>' +
          sajNoteHtml() + formHtml() +
          (its.length ? toolHtml(its.length) + '<div class="szk-grid">' + its.map(function (x) { return cardHtml(x, { edit: true }); }).join('') + '</div>'
            : (ed ? '' : '<p class="muted">' + T('Még nincs saját kártyád.') + '</p>')) +
          '<p><a href="#/szokartyak">' + T('← Vissza a témákhoz') + '</a> · <a href="#/szokartyak/gyujtemenyek">' + T('⭐ Gyűjteményeim') + '</a></p>';
        if (ed) { var f = main.querySelector(ed.id ? '#sz-en' : '#sz-file'); if (f && !ed._painted) { ed._painted = true; main.querySelector('#sz-form').scrollIntoView({ block: 'start' }); } }
      }
      function msg(t) { var m = main.querySelector('#sz-msg'); if (m) m.textContent = t || ''; }
      function keep() { if (!ed) return; var e1 = main.querySelector('#sz-en'), h1 = main.querySelector('#sz-hu'); if (e1) ed.en = e1.value; if (h1) ed.hu = h1.value; }
      var rec = null;
      render();
      wire(main, items, render, { title: T('Saját kártyáim'), onEdit: function (id) {
        var c = SAJ.list.filter(function (x) { return x.id === id; })[0]; if (!c) return;
        ed = { id: c.id, en: c.en, hu: c.hu, img: c.img, aud_en: c.aud_en, aud_hu: c.aud_hu, t: c.t }; render();
      } });
      main.addEventListener('change', function (e) {
        if (e.target.id !== 'sz-file' || !ed) return;
        keep(); msg(T('Kép feldolgozása…'));
        shrinkImg(e.target.files && e.target.files[0], function (d) {
          if (!alive(main, at) || !ed) return;
          if (!d) { msg(T('Ezt a képet nem sikerült beolvasni. Próbálj egy JPG vagy PNG képet.')); return; }
          ed.img = d; render();
        });
      });
      main.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || !main.contains(b)) return;
        if (b.id === 'sz-new') { ed = {}; render(); main.querySelector('#sz-en').focus(); return; }
        if (b.id === 'sz-cancel') { if (rec) rec.stop(); ed = null; render(); return; }
        if (b.id === 'sz-del' && ed && ed.id) {
          var id = ed.id, go = function () { sajDelete(id, function () { ed = null; if (alive(main, at)) render(); flash(T('🗑️ Törölve.')); }); };
          if (S.megerosit) S.megerosit(T('Biztosan törlöd ezt a kártyát? A gyűjteményeidből is kikerül.'), T('Törlés'), function (ok) { if (ok) go(); });
          else if (window.confirm(T('Biztosan törlöd ezt a kártyát?'))) go();
          return;
        }
        var f = b.getAttribute('data-rec');
        if (f && ed) {
          keep();
          if (rec) { rec.stop(); return; }
          rec = recordAudio(function () { b.textContent = T('⏺ Felvétel… (kattints a leállításhoz)'); b.classList.add('szk-recording'); }, function (d, why) {
            rec = null; if (!alive(main, at) || !ed) return;
            if (d) { ed[f] = d; render(); flash(T('✔ Felvéve.')); }
            else { render(); msg(why === 'tiltva' ? T('A mikrofon használatát a böngésző nem engedte.') : why === 'nem' ? T('Ez a böngésző nem tud hangot felvenni.') : T('A felvétel nem sikerült (legfeljebb 4 másodperc lehet).')); }
          });
          return;
        }
        if ((f = b.getAttribute('data-pl')) && ed && ed[f]) { stopAll(); var a = new Audio(ed[f]); a.volume = vol(); a.play().catch(function () {}); return; }
        if ((f = b.getAttribute('data-clr')) && ed) { keep(); ed[f] = null; render(); }
      });
      main.addEventListener('submit', function (e) {
        if (e.target.id !== 'sz-form') return;
        e.preventDefault(); keep();
        var en = String(ed.en || '').replace(/\s+/g, ' ').trim().slice(0, 80), hu = String(ed.hu || '').replace(/\s+/g, ' ').trim().slice(0, 80);
        if (!ed.img) { msg(T('Válassz egy képet.')); return; }
        if (!en || !hu) { msg(T('Írd be az angol szót és a magyar jelentést is.')); return; }
        var sb = main.querySelector('#sz-save'); sb.disabled = true;
        sajSave({ id: ed.id, en: en, hu: hu, img: ed.img, aud_en: ed.aud_en, aud_hu: ed.aud_hu, t: ed.t }, function (c) {
          if (!alive(main, at)) return;
          if (!c) { sb.disabled = false; return; }
          flash(T('✔ Mentve: {w}', { w: en })); ed = null; render();
        });
      });
    });
    return true;
  }
  function colNoteHtml() {
    var n = COL.note;
    if (COL.mode === 'cloud') return '<p class="szk-note ok">' + T('☁️ A gyűjteményeid a tanári fiókodban vannak – bármelyik gépen belépve elérheted őket.') + '</p>';
    var m = n === 'guest' ? T('💾 A gyűjteményeid most ezen az eszközön vannak. Ha tanári fiókkal belépsz (👤 fent jobbra), bármelyik gépen elérheted őket.')
      : n === 'notTeacher' ? T('💾 A gyűjteményeid ezen az eszközön vannak. A fiókban tároláshoz tanári jogosultság kell – kérd a <a href="#/naplo">Tanári napló</a> kezdőlapján.')
      : n === 'noTable' ? T('💾 A fiókos tárolás még nincs bekapcsolva a szerveren, ezért a gyűjtemények most ezen az eszközön vannak.')
      : T('💾 A gyűjteményeid ezen az eszközön vannak (nincs internetkapcsolat vagy belépés).');
    return '<p class="szk-note">' + m + '</p>';
  }
  function errMsg(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (/nem_tanar/.test(m)) return T('Ehhez jóváhagyott tanári jogosultság kell.');
    if (/tul_sok/.test(m)) return T('Legfeljebb 60 gyűjteményed lehet.');
    if (/fetch|network/i.test(m)) return T('Nem érem el a szervert. Ellenőrizd az internetkapcsolatot.');
    return T('Hiba történt: ') + m;
  }
  function colCreate(name, cards, cb) {
    name = String(name || '').trim().slice(0, 60) || T('Új gyűjtemény');
    if (COL.mode === 'cloud') {
      COL.sb.from('szokartya_gyujtemeny').insert({ name: name, cards: cards || [] }).select('id,name,cards').single().then(function (r) {
        if (r.error) { flash(errMsg(r.error)); cb(null); return; }
        var c = { id: r.data.id, name: r.data.name, cards: r.data.cards || [] }; COL.list.unshift(c); cb(c);
      }, function (e) { flash(errMsg(e)); cb(null); });
      return;
    }
    var c = { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: name, cards: cards || [] };
    COL.list.unshift(c); saveLocal(); cb(c);
  }
  function colSave(c, cb) {
    if (COL.mode === 'cloud') {
      COL.sb.from('szokartya_gyujtemeny').update({ name: c.name, cards: c.cards }).eq('id', c.id).then(function (r) {
        if (r.error) flash(errMsg(r.error)); if (cb) cb(!r.error);
      }, function (e) { flash(errMsg(e)); if (cb) cb(false); });
      return;
    }
    saveLocal(); if (cb) cb(true);
  }
  function colDelete(c, cb) {
    COL.list = COL.list.filter(function (x) { return x.id !== c.id; });
    CLS.links = CLS.links.filter(function (l) { return l.gyujtemeny_id !== c.id; }); OSZ.at = 0;
    if (COL.mode === 'cloud') {
      COL.sb.from('szokartya_gyujtemeny').delete().eq('id', c.id).then(function (r) { if (r.error) flash(errMsg(r.error)); cb(); }, function () { cb(); });
      return;
    }
    saveLocal(); cb();
  }
  function colById(id) { return COL.list.filter(function (c) { return c.id === id; })[0] || null; }
  function inAny(k) { return COL.list.some(function (c) { return c.cards.indexOf(k) >= 0; }); }

  /* ---------- 🏫 gyűjtemény osztályhoz rendelése (tanár) és az osztály kártyái (diák / szülő) – supabase/szokartya-2.sql ----------
   * A tanár a saját gyűjteményét egy vagy több naplós osztályához rendelheti (szokartya_gyujtemeny_osztaly); az osztály diákjai
   * és szülei a #/szokartyak főoldalán („🏫 Az osztályom kártyái”) és a #/szokartyak/osztaly/<id> oldalon csak olvasva látják. */
  var GYO = 'szokartya_gyujtemeny_osztaly', OSZ_KEY = 'szokartya.osztaly';
  var CLS = { ok: null, note: '', classes: [], links: [] };
  function isNoTable(e) { var m = String((e && (e.code + ' ' + e.message)) || e || ''); return /PGRST20[25]|42P01|42883|does not exist|schema cache/i.test(m); }
  function byName(a, b) { return String(a.name || '').localeCompare(String(b.name || ''), 'hu', { numeric: true }); }
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function clsLoad(cb) {
    CLS.ok = null; CLS.note = ''; CLS.classes = []; CLS.links = [];
    if (COL.mode !== 'cloud') { CLS.note = COL.note; cb(); return; }
    var sb = COL.sb, uid = COL.uid;
    sb.from(GYO).select('gyujtemeny_id,class_id').eq('owner_id', uid).then(function (q) {
      if (q.error) { CLS.ok = false; CLS.note = isNoTable(q.error) ? 'noTable' : 'err'; cb(); return; }
      CLS.ok = true; CLS.links = q.data || [];
      sb.from('naplo_teachers').select('class_id').eq('user_id', uid).then(function (t) {
        var ids = t.error ? [] : uniq((t.data || []).map(function (x) { return x.class_id; }));
        if (!ids.length) { cb(); return; }
        sb.from('naplo_classes').select('id,name,school_year,archived').in('id', ids).then(function (c) {
          CLS.classes = c.error ? [] : (c.data || []).slice().sort(byName); cb();
        }, function () { cb(); });
      }, function () { cb(); });
    }, function () { CLS.ok = false; CLS.note = 'offline'; cb(); });
  }
  function colCls(c) { return CLS.links.filter(function (l) { return l.gyujtemeny_id === c.id; }).map(function (l) { return l.class_id; }); }
  function clsById(id) { return CLS.classes.filter(function (x) { return x.id === id; })[0] || null; }
  function clsLabel(x) { return x ? x.name + (x.archived ? ' ' + T('(archivált)') : '') : T('(ismeretlen osztály)'); }
  function clsErr(e) {
    var m = String((e && (e.message || e.code)) || e || '');
    if (isNoTable(e)) return T('Az osztályhoz rendelés a szerveren még nincs bekapcsolva.');
    if (/tul_sok_osztaly/.test(m)) return T('Egy gyűjtemény legfeljebb 20 osztályhoz rendelhető.');
    if (/tul_sok_gyujtemeny_osztalyban/.test(m)) return T('Ehhez az osztályhoz már túl sok gyűjtemény van rendelve (legfeljebb 200).');
    if (/nem_tanara/.test(m)) return T('Csak olyan osztályhoz rendelheted, ahol tanítasz.');
    if (/archivalt/.test(m)) return T('Archivált osztályhoz nem rendelhető új gyűjtemény.');
    if (/duplicate|23505/.test(m)) return T('Ez a gyűjtemény már ennél az osztálynál van.');
    return errMsg(e);
  }
  function clsToggle(c, cid, on, cb) {
    var p = on ? COL.sb.from(GYO).insert({ gyujtemeny_id: c.id, class_id: cid })
      : COL.sb.from(GYO).delete().eq('gyujtemeny_id', c.id).eq('class_id', cid);
    p.then(function (r) {
      if (r.error) { flash(clsErr(r.error)); cb(false); return; }
      CLS.links = CLS.links.filter(function (l) { return !(l.gyujtemeny_id === c.id && l.class_id === cid); });
      if (on) CLS.links.push({ gyujtemeny_id: c.id, class_id: cid });
      OSZ.at = 0; /* az „osztályom kártyái” lista legközelebb frissül */
      cb(true);
    }, function (e) { flash(clsErr(e)); cb(false); });
  }
  function clsTags(ids) {
    return ids.length ? '<span class="szk-ctags">' + ids.map(function (id) { return '<span class="szk-ctag">🏫 ' + esc(clsLabel(clsById(id))) + '</span>'; }).join('') + '</span>' : '';
  }
  /* a gyűjtemény oldalán: osztálycímkék + „🏫 Osztályhoz rendelés” (vagy magyarázat, ha ehhez nincs meg a feltétel) */
  function clsBlockHtml(c, open) {
    var n = CLS.note, why;
    if (COL.mode !== 'cloud') {
      why = n === 'notTeacher' ? T('🏫 Osztályhoz rendeléshez jóváhagyott tanári fiók kell – kérd a <a href="#/naplo">Tanári napló</a> kezdőlapján. Akkor a diákjaid és a szüleik is látják a gyűjteményt.')
        : n === 'noTable' ? T('🏫 Az osztályhoz rendelés a szerveren még nincs bekapcsolva.')
        : n === 'offline' ? T('🏫 Osztályhoz rendeléshez internetkapcsolat és tanári belépés kell.')
        : T('🏫 Osztályhoz rendeléshez tanári fiókkal kell belépned (👤 fent jobbra). Így a diákjaid és a szüleik a saját felületükön is látják a gyűjteményt, és gyakorolhatnak vele.');
      return '<div class="szk-cls" id="szk-cls"><p class="szk-note">' + why + '</p></div>';
    }
    if (CLS.ok === false) return '<div class="szk-cls" id="szk-cls"><p class="szk-note">' + (n === 'noTable' ? T('🏫 Az osztályhoz rendelés a szerveren még nincs bekapcsolva.') : T('🏫 Az osztályok most nem érhetők el. Próbáld újra később.')) + '</p></div>';
    var mine = colCls(c);
    if (!CLS.classes.length) return '<div class="szk-cls" id="szk-cls"><p class="szk-note">' + T('🏫 Még nincs osztályod a <a href="#/naplo">Tanári naplóban</a>. Ha létrehozod (vagy csatlakozol egyhez), ide rendelheted a gyűjteményt, és a diákjaid is látják.') + '</p></div>';
    return '<div class="szk-cls" id="szk-cls">' +
      '<p class="szk-cls-row">' + (mine.length ? clsTags(mine) : '<span class="muted">' + T('Még egyik osztályodhoz sincs rendelve.') + '</span>') +
      ' <button type="button" class="btn sm" id="szk-clsbtn" aria-expanded="' + !!open + '" aria-controls="szk-clsp">' + T('🏫 Osztályhoz rendelés…') + '</button></p>' +
      (open ? '<fieldset class="szk-clsp card pad" id="szk-clsp"><legend>' + T('Melyik osztályaid lássák?') + '</legend>' +
        CLS.classes.map(function (x) {
          var on = mine.indexOf(x.id) >= 0;
          return '<label class="szk-chk"><input type="checkbox" data-cls="' + esc(x.id) + '"' + (on ? ' checked' : '') + (x.archived && !on ? ' disabled' : '') + '> ' +
            esc(x.name) + (x.school_year ? ' <small class="muted">' + esc(x.school_year) + '</small>' : '') + (x.archived ? ' <small class="muted">' + T('(archivált)') + '</small>' : '') + '</label>';
        }).join('') +
        '<p class="muted szk-clsp-note">' + T('A kijelölt osztályok diákjai és szülei (akik meghívókóddal csatlakoztak) a saját felületükön látják ezt a gyűjteményt, és gyakorolhatnak vele – módosítani nem tudják. A saját kártyáid közül csak az látszik nekik, amelyik ebben a gyűjteményben van. Legfeljebb 20 osztály.') + '</p>' +
        '<button type="button" class="btn sm" id="szk-clsx">' + T('Kész') + '</button></fieldset>' : '') +
      '</div>';
  }

  /* ---------- 🏫 az osztályom kártyái: minden belépett felhasználónak a hozzá (osztálya révén) rendelt gyűjtemények ---------- */
  var OSZ = { at: 0, list: null, note: '', uid: null, sb: null, wait: [] };
  function oszLoad(cb, maxAge) {
    if (OSZ.list && Date.now() - OSZ.at < (maxAge == null ? 60000 : maxAge)) { cb(); return; }
    OSZ.wait.push(cb); if (OSZ.wait.length > 1) return;
    function fin(list, note, uid, save) {
      OSZ.list = list; OSZ.note = note || ''; OSZ.uid = uid || null; OSZ.at = Date.now();
      if (save) S.store.set(OSZ_KEY, { uid: uid, list: list });
      var w = OSZ.wait; OSZ.wait = []; w.forEach(function (f) { f(); });
    }
    /* internet nélkül: a legutóbb letöltött lista (a beépített kártyák így is működnek; a feltöltött képek nem) */
    function cached(note) { var c = S.store.get(OSZ_KEY, null); fin(c && Array.isArray(c.list) ? c.list : [], note, c && c.uid); }
    if (navigator.onLine === false) { cached('offline'); return; }
    naploClient(function (sb, ses) {
      if (!sb) { cached('offline'); return; }
      if (!ses || !ses.user || ses.user.is_anonymous) { S.store.set(OSZ_KEY, null); fin([], 'guest'); return; }
      var uid = ses.user.id; OSZ.sb = sb;
      sb.from(GYO).select('gyujtemeny_id,class_id,owner_id').limit(2000).then(function (q) {
        if (q.error) { fin([], isNoTable(q.error) ? 'noTable' : 'err', uid); return; }
        var links = q.data || [];
        if (!links.length) { fin([], '', uid, true); return; }
        Promise.all([
          sb.from('szokartya_gyujtemeny').select('id,name,cards,owner_id').in('id', uniq(links.map(function (l) { return l.gyujtemeny_id; }))),
          sb.from('naplo_classes').select('id,name').in('id', uniq(links.map(function (l) { return l.class_id; })))
        ]).then(function (r) {
          if (r[0].error) { cached('err'); return; }
          var cn = {}; ((r[1] && r[1].data) || []).forEach(function (x) { cn[x.id] = x.name; });
          var list = (r[0].data || []).map(function (g) {
            return { id: g.id, name: g.name, cards: g.cards || [], own: g.owner_id === uid,
              cls: links.filter(function (l) { return l.gyujtemeny_id === g.id; }).map(function (l) { return { id: l.class_id, name: cn[l.class_id] || '' }; }).sort(byName) };
          }).sort(byName);
          fin(list, '', uid, true);
        }, function () { cached('offline'); });
      }, function () { cached('offline'); });
    });
  }
  function oszById(id) { return (OSZ.list || []).filter(function (g) { return g.id === id; })[0] || null; }
  /* a gyűjteményben lévő saját (feltöltött képes) kártyák letöltése – csak a hiányzók */
  function oszSajat(g, cb) {
    var have = {}; SAJ.list.forEach(function (c) { have[c.id] = 1; });
    var ids = g.cards.filter(function (k) { return /^sajat\//.test(k); }).map(function (k) { return k.slice(6); })
      .filter(function (id) { return !have[id] && !EXTRA[id] && /^[0-9a-f-]{36}$/.test(id); });
    if (!ids.length || !OSZ.sb) { cb(); return; }
    OSZ.sb.from('szokartya_sajat').select('id,en,hu,img,aud_en').in('id', ids).then(function (q) {
      if (!q.error) (q.data || []).forEach(function (c) { EXTRA[c.id] = c; });
      cb();
    }, function () { cb(); });
  }
  function oszHref(g) { return g.own ? '#/szokartyak/gy/' + encodeURIComponent(g.id) : '#/szokartyak/osztaly/' + encodeURIComponent(g.id); }
  /* osztályonként csoportosított lista; classIds: csak ezek az osztályok (null = mind); skipOwn: a saját gyűjteményeket kihagyja */
  function oszGroups(classIds, skipOwn) {
    var gr = [], at = {};
    (OSZ.list || []).forEach(function (g) {
      if (skipOwn && g.own) return;
      g.cls.forEach(function (c) {
        if (classIds && classIds.indexOf(c.id) < 0) return;
        if (!at[c.id]) { at[c.id] = { id: c.id, name: c.name, cols: [] }; gr.push(at[c.id]); }
        at[c.id].cols.push(g);
      });
    });
    return gr.sort(byName);
  }
  function oszHtml(gr, head) {
    if (!gr.length) return '';
    return '<section class="szk-osz" aria-labelledby="szk-osz-h"><h2 id="szk-osz-h">' + (head || T('🏫 Az osztályom kártyái')) + '</h2>' +
      '<p class="muted">' + (S.store.get('naplo.tanar', false) === true ? T('Az osztályaidhoz rendelt gyűjtemények (a kollégáidéi is). A diákok és a szülők is ezeket látják.')
        : T('A tanárod ezeket a kártyákat rendelte az osztályodhoz. Nyisd meg, hallgasd meg a szavakat, és gyakorolj kvízzel!')) + '</p>' +
      gr.map(function (c) {
        return '<h3 class="szk-osz-c">🏫 ' + esc(c.name || T('Osztály')) + '</h3><div class="szk-cols">' + c.cols.map(function (g) {
          return '<a class="szk-col card" href="' + oszHref(g) + (g.own ? '' : '?c=' + encodeURIComponent(c.id)) + '"><b>' + esc((c.name ? c.name + ' – ' : '') + g.name) + '</b><small class="muted">' + T('{n} kártya', { n: g.cards.length }) + '</small></a>';
        }).join('') + '</div>';
      }).join('') + '</section>';
  }
  /* 📌 a Tanári napló (szülő / diák kezdőlapja) számára: S.szkClassCards(container, classIds?, cb?)
   *   container: üres elem, ide kerül a „🏫 Az osztály kártyái” blokk (ha nincs hozzárendelt gyűjtemény, üres marad);
   *   classIds: a megjelenítendő osztályok azonosítói (null/elhagyva: minden osztály, amelynek a felhasználó tagja);
   *   cb(n): a megjelent gyűjtemények száma (0, ha nincs / nincs bekapcsolva a szerveren / nincs belépve). */
  /* 🧩 a Tanári tervezőnek: egy téma betöltése és a saját kártyák listája ({id,en,hu,img}) */
  S.szkLoadTopic = function (id, cb) { loadTopic(id, cb); };
  S.szkOwnCards = function (cb) {
    colInit(function () { sajLoad(function () { cb((SAJ.list || []).map(function (c) { return { id: c.id, en: c.en, hu: c.hu, img: c.img }; })); }); });
  };
  S.szkClassCards = function (container, classIds, cb) {
    if (typeof classIds === 'function') { cb = classIds; classIds = null; }
    oszLoad(function () {
      var gr = oszGroups(Array.isArray(classIds) ? classIds : null, false), n = 0;
      gr.forEach(function (c) { n += c.cols.length; });
      if (container) {
        container.innerHTML = n ? oszHtml(gr, T('🏫 Az osztály kártyái')).replace('<section class="szk-osz"', '<section class="szk-osz szk-osz-nl"') : '';
      }
      if (cb) cb(n);
    });
  };
  /* #/szokartyak/osztaly/<id>: egy osztályhoz rendelt gyűjtemény – csak olvasva (kártyák hanggal, kivetítő, kvíz, nyomtatás) */
  function oszPage(main, id, params) {
    var at = location.hash, cid = params && params.c;
    var cr = function (nm) { return crumbs([[T('Az osztályom kártyái'), '#/szokartyak'], [nm || '…']]); };
    main.innerHTML = cr() + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Kártyák betöltése…') + '</div>';
    oszLoad(function () {
      if (!alive(main, at)) return;
      var g = oszById(id);
      if (!g) {
        main.innerHTML = cr(T('Nem található')) + '<p class="szk-note">' + (OSZ.note === 'guest' ? T('Az osztályod kártyáinak megnézéséhez lépj be (👤 fent jobbra) azzal a fiókkal, amellyel a meghívókóddal csatlakoztál.')
          : OSZ.note === 'noTable' ? T('Az osztályhoz rendelt kártyák a szerveren még nincsenek bekapcsolva.')
          : OSZ.note === 'offline' ? T('Nincs internetkapcsolat. Próbáld újra, ha lesz net.')
          : T('Ez a gyűjtemény nem található – lehet, hogy a tanár már levette az osztályodról.')) + '</p><p><a href="#/szokartyak">' + T('← Vissza a témákhoz') + '</a></p>';
        return;
      }
      var tids = []; g.cards.forEach(function (k) { var t = k.split('/')[0]; if (tids.indexOf(t) < 0 && topicMeta(t)) tids.push(t); });
      oszSajat(g, function () {
        loadMany(tids, function () {
          if (!alive(main, at)) return;
          var cl = g.cls.filter(function (c) { return c.id === cid; })[0] || g.cls[0];
          function items() { return g.cards.map(cardByKey).filter(Boolean); }
          function render() {
            var its = items(), miss = g.cards.length - its.length;
            main.innerHTML = cr(g.name) + '<h1>🏫 ' + esc(g.name) + '</h1>' +
              '<p class="muted">' + (cl && cl.name ? esc(cl.name) + ' · ' : '') + T('{n} kártya', { n: its.length }) + ' · ' + T('a tanárod válogatása') + '</p>' +
              toolHtml(its.length) +
              (its.length ? '<div class="szk-grid">' + its.map(function (x) { return cardHtml(x, { ro: true }); }).join('') + '</div>' : '<p class="muted">' + T('Ez a gyűjtemény még üres.') + '</p>') +
              (miss > 0 ? '<p class="szk-note">' + (OSZ.note === 'offline' ? T('{n} kártya (a tanár által feltöltött képpel) internet nélkül nem látszik.', { n: miss }) : T('{n} kártya most nem érhető el.', { n: miss })) + '</p>' : '') +
              '<p><a href="#/szokartyak">' + T('← Vissza a témákhoz') + '</a></p>';
          }
          render();
          wire(main, items, render, { title: (cl && cl.name ? cl.name + ' – ' : '') + g.name });
        });
      });
    }, 15000);
    return true;
  }

  var flashT;
  function flash(msg) {
    var t = document.getElementById('szk-flash');
    if (!t) { t = document.createElement('div'); t.id = 'szk-flash'; t.className = 'szk-flash'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(flashT); flashT = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ♥ gomb: egy gyűjteménynél azonnal be/ki, többnél választó */
  function favClick(btn, k) {
    colInit(function () {
      if (!COL.list.length) {
        colCreate(T('Kedvenceim'), [k], function (c) { if (c) { paintFav(btn, k); flash(T('♥ Bekerült: {n}', { n: c.name })); } });
        return;
      }
      if (COL.list.length === 1) { toggleIn(COL.list[0], k, btn); return; }
      picker(btn, k);
    });
  }
  function toggleIn(c, k, btn) {
    var i = c.cards.indexOf(k);
    if (i >= 0) c.cards.splice(i, 1); else c.cards.push(k);
    colSave(c); if (btn) paintFav(btn, k);
    flash(i >= 0 ? T('Kivéve innen: {n}', { n: c.name }) : T('♥ Bekerült: {n}', { n: c.name }));
  }
  function paintFav(btn, k) { var on = inAny(k); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function closePicker() { var p = document.getElementById('szk-pick'); if (p) p.remove(); }
  function picker(btn, k) {
    closePicker();
    var p = document.createElement('div'); p.id = 'szk-pick'; p.className = 'szk-pick card'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', T('Gyűjtemény választása'));
    function paint() {
      p.innerHTML = '<b>' + T('Melyik gyűjteménybe?') + '</b>' + COL.list.map(function (c) {
        return '<label><input type="checkbox" data-c="' + esc(c.id) + '"' + (c.cards.indexOf(k) >= 0 ? ' checked' : '') + '> ' + esc(c.name) + ' <small class="muted">(' + c.cards.length + ')</small></label>';
      }).join('') + '<form class="szk-pick-new"><input type="text" maxlength="60" placeholder="' + esc(T('Új gyűjtemény neve')) + '"><button class="btn sm" type="submit">＋</button></form>' +
        '<button type="button" class="btn sm szk-pick-x">' + T('Kész') + '</button>';
    }
    paint();
    document.body.appendChild(p);
    var r = btn.getBoundingClientRect();
    p.style.top = Math.min(window.innerHeight - p.offsetHeight - 8, r.bottom + 6) + window.scrollY + 'px';
    p.style.left = Math.max(8, Math.min(window.innerWidth - p.offsetWidth - 8, r.right - p.offsetWidth)) + 'px';
    p.addEventListener('change', function (e) { var c = colById(e.target.getAttribute('data-c')); if (c) toggleIn(c, k, btn); });
    p.addEventListener('submit', function (e) {
      e.preventDefault(); var v = p.querySelector('.szk-pick-new input').value;
      if (!v.trim()) return;
      colCreate(v, [k], function (c) { if (c) { paintFav(btn, k); paint(); flash(T('♥ Bekerült: {n}', { n: c.name })); } });
    });
    p.addEventListener('click', function (e) { if (e.target.closest('.szk-pick-x')) closePicker(); });
    setTimeout(function () {
      document.addEventListener('pointerdown', function out(e) { if (!p.contains(e.target) && e.target !== btn) { closePicker(); document.removeEventListener('pointerdown', out); } });
    }, 0);
  }

  /* ---------- közös elemek ---------- */
  function crumbs(parts) {
    return '<nav class="crumbs"><a href="#/">' + T('Kezdőlap') + '</a><span>›</span>' + (parts && parts.length
      ? '<a href="#/szokartyak">' + T('Képes szókártyák') + '</a>' + parts.map(function (p) { return '<span>›</span>' + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : '<span>' + esc(p[0]) + '</span>'); }).join('')
      : '<span>' + T('Képes szókártyák') + '</span>') + '</nav>';
  }
  /* irányválasztó: angolt tanulok / magyart tanulok (kétnyelvű felirat – a magyart tanuló nem tud magyarul) */
  function dirBar() { return ''; }

  function accBar() {
    var a = accRaw();
    function b(v, t, tip) { return '<button type="button" class="szk-seg' + (a === v ? ' on' : '') + '" data-acc="' + v + '" aria-pressed="' + (a === v) + '" title="' + esc(tip) + '">' + t + '</button>'; }
    return '<div class="szk-acc" role="group" aria-label="' + esc(T('Kiejtés')) + '">' +
      b('us', T('🇺🇸 amerikai'), T('amerikai női hang')) + b('uk', T('🇬🇧 brit – Poppy'), T('brit női hang: Poppy')) + b('uk2', T('🇬🇧 brit – Prudence'), T('brit női hang: Prudence')) + '</div>';
  }
  function cardHtml(x, opts) {
    var k = x.k || (x.t.id + '/' + x.c.id), w = front(x.c);
    return '<div class="szk-card" data-k="' + esc(k) + '">' +
      '<button type="button" class="szk-pic" data-say="' + esc(k) + '" aria-label="' + esc(L('Kimondás: {w}', 'Say: {w}', { w: w })) + '">' + pic(x.c) + '</button>' +
      '<div class="szk-en" lang="' + fLang() + '">' + esc(w) + '</div>' +
      '<div class="szk-hu" lang="' + bLang() + '">' + esc(back(x.c)) + '</div>' +
      (opts && opts.edit ? '<button type="button" class="szk-ed" data-ed="' + esc(x.c.id) + '" aria-label="' + esc(T('Szerkesztés')) + '" title="' + esc(T('Szerkesztés')) + '">✏️</button>' : '') +
      (opts && opts.ro ? '' : opts && opts.remove ? '<button type="button" class="szk-rm" data-rm="' + esc(k) + '" aria-label="' + esc(T('Kivétel a gyűjteményből')) + '" title="' + esc(T('Kivétel a gyűjteményből')) + '">✕</button>'
        : '<button type="button" class="szk-fav' + (inAny(k) ? ' on' : '') + '" data-fav="' + esc(k) + '" aria-pressed="' + inAny(k) + '" aria-label="' + esc(T('Gyűjteménybe (♥): {w}', { w: w })) + '" title="' + esc(T('Gyűjteménybe')) + '">♥</button>') +
      '</div>';
  }
  function toolHtml(n) {
    return '<div class="szk-tools">' + dirBar() + accBar() +
      '<label class="szk-chk"><input type="checkbox" id="szk-hu"' + (showHu() ? ' checked' : '') + '> ' + L('magyar jelentés', 'English meaning') + '</label>' +
      '<span class="szk-tools-btns">' +
      '<button type="button" class="btn sm" data-act="all"' + (n ? '' : ' disabled') + '>' + L('🔊 Mind felolvasása', '🔊 Read all') + '</button>' +
      '<button type="button" class="btn sm" data-act="stop">' + L('⏹ Leállítás', '⏹ Stop') + '</button>' + volHtml() +
      '<button type="button" class="btn sm" data-act="proj"' + (n ? '' : ' disabled') + '>' + L('🖥️ Kivetítő', '🖥️ Projector') + '</button>' +
      '<button type="button" class="btn sm" data-act="quiz"' + (n >= 4 ? '' : ' disabled') + '>' + L('🎧 Hallás utáni kvíz', '🎧 Listening quiz') + '</button>' +
      '<button type="button" class="btn sm" data-act="print"' + (n ? '' : ' disabled') + '>' + L('🖨️ Nyomtatás', '🖨️ Print') + '</button>' +
      '<a class="btn sm" href="#/tervezo/feladatlap/uj">' + L('🧩 Feladatlap ebből', '🧩 Make a worksheet') + '</a></span></div>';
  }
  /* a kártyarács és az eszköztár eseményei (téma és gyűjtemény nézetben ugyanaz) */
  function wire(main, getItems, rerender, opts) {
    main.addEventListener('click', function (e) {
      /* 🖨️ kijelölő mód: a kártyára kattintás kijelöli (nem szólal meg) */
      if (main.classList.contains('szk-selmode')) {
        var sc = e.target.closest('.szk-card');
        if (sc && main.contains(sc)) { e.preventDefault(); selToggle(main, sc); return; }
      }
      var b = e.target.closest('button, [data-act]'); if (!b || !main.contains(b)) return;
      var k;
      if ((k = b.getAttribute('data-say'))) { seqTok++; say(k, b.closest('.szk-card')); return; }
      if ((k = b.getAttribute('data-fav'))) { favClick(b, k); return; }
      if ((k = b.getAttribute('data-rm')) && opts && opts.onRemove) { opts.onRemove(k); return; }
      var dd = b.getAttribute('data-dir');
      if (dd) {
        var yy = window.scrollY; setSt('dir', dd); stopAll(); rerender(); window.scrollTo(0, yy);
        var db = main.querySelector('[data-dir="' + dd + '"]'); if (db) db.focus({ preventScroll: true });
        return;
      }
      if ((k = b.getAttribute('data-ed')) && opts && opts.onEdit) { opts.onEdit(k); return; }
      var a = b.getAttribute('data-acc');
      if (a) {
        /* a kiejtés váltása helyben marad: görgetés és fókusz vissza (a tanár ne veszítse el, hol tartott) */
        var y = window.scrollY; setSt('acc', a); stopAll(); rerender(); window.scrollTo(0, y);
        var nb = main.querySelector('[data-acc="' + a + '"]'); if (nb) nb.focus({ preventScroll: true });
        return;
      }
      var act = b.getAttribute('data-act'), items = getItems();
      if (act === 'stop') stopAll();
      else if (act === 'all') playSeq(items.map(function (x) { return x.k; }), main);
      else if (act === 'proj') projector(items, 0);
      else if (act === 'quiz') quiz(items);
      else if (act === 'print') printDialog(main, items, opts && opts.title);
    });
    main.addEventListener('change', function (e) {
      if (e.target.id === 'szk-hu') { setSt('hu', e.target.checked); main.classList.toggle('szk-nohu', !e.target.checked); }
    });
    main.classList.toggle('szk-nohu', !showHu());
  }

  /* ---------- 🏠 témák ---------- */
  function hub(main) {
    var g = +st().g || 0, q = '';
    function topics() { return idx().topics.filter(function (t) { return !g || (g >= t.g[0] && g <= t.g[1]); }); }
    function nCards(t) { return g ? idx().words.filter(function (w) { return w[0] === t.id && w[5] <= g; }).length : t.n; }
    function paintList() {
      var box = main.querySelector('#szk-list'); if (!box) return;
      if (q) {
        var fold = S.norm, nq = fold(q);
        var hits = idx().words.filter(function (w) { return fold(w[2]).indexOf(nq) >= 0 || fold(w[3]).indexOf(nq) >= 0 || fold(w[4]).indexOf(nq) >= 0; }).slice(0, 120);
        box.innerHTML = hits.length ? '<ul class="szk-hits">' + hits.map(function (w) {
          var m = topicMeta(w[0]), en = acc() === 'uk' && w[3] ? w[3] : w[2];
          return '<li><a href="#/szokartyak/' + w[0] + '?w=' + w[1] + '">' + (dir() === 'hu' ? '<b lang="hu">' + esc(w[4]) + '</b> – <span lang="en">' + esc(en) + '</span>' : '<b lang="en">' + esc(en) + '</b> – ' + esc(w[4])) + ' <small class="muted">' + esc(m ? (dir() === 'hu' ? tEn(m) : m.title) : '') + ' · ' + L('{g}. évf.', 'grade {g}', { g: w[5] }) + '</small></a></li>';
        }).join('') + '</ul>' : '<p class="muted">' + L('Nincs ilyen szó a kártyák között.', 'No such word among the cards.') + '</p>';
        return;
      }
      var ts = topics();
      box.innerHTML = '<div class="szk-topics">' + ts.map(function (t) {
        return '<a class="szk-topic card" href="#/szokartyak/' + t.id + (g ? '?g=' + g : '') + '"><span class="szk-topic-pic">' + svgOf(t.thumb) + '</span>' +
          (dir() === 'hu' ? '<span class="szk-topic-t"><b lang="en">' + esc(tEn(t)) + '</b><small lang="hu">' + esc(t.title) + '</small><small class="muted">' + L('', '{n} cards · grades {a}–{b}', { n: nCards(t), a: t.g[0], b: t.g[1] }) + '</small></span></a>'
            : '<span class="szk-topic-t"><b>' + esc(T(t.title)) + '</b><small lang="en">' + esc(tEn(t)) + '</small><small class="muted">' +
          T('{n} kártya · {a}–{b}. évfolyam', { n: nCards(t), a: t.g[0], b: t.g[1] }) + '</small></span></a>');
      }).join('') + '</div>';
    }
    /* 🏫 az osztályom kártyái (ha a felhasználó egy osztály tagja, és van hozzárendelt gyűjtemény) – a lista a háttérben töltődik */
    var oszH = '', at0 = location.hash;
    /* csak ha van tárolt belépés (a napló munkamenete) – különben a Supabase-könyvtárat sem töltjük be */
    var hasSes = false; try { hasSes = !!localStorage.getItem('mitudi-naplo-auth'); } catch (e) { /* */ }
    if (hasSes) oszLoad(function () {
      if (!alive(main, at0)) return;
      oszH = oszHtml(oszGroups(null, true));
      var b = main.querySelector('#szk-oszbox'); if (b) b.innerHTML = oszH;
      szkNav([]);
      if (S.params && S.params.osz && oszH && S.scrollToPart) S.scrollToPart('#szk-oszbox');
    });
    function paint() {
      var tot = idx().words.length;
      main.innerHTML = crumbs() + (dir() === 'hu'
        ? '<h1 lang="en">🖼️ Hungarian picture cards</h1><p class="lead" lang="en">' + L('', '{n} Hungarian words with hand-drawn pictures in {t} topics. Tap a picture to hear the word in Hungarian; the English meaning is shown below. Collect cards (♥), show them on a projector, print them, or play a listening quiz.', { n: tot, t: idx().topics.length }) + '</p>'
        : '<h1>' + T('🖼️ Képes szókártyák – angol') + '</h1>' +
        '<p class="lead">' + T('{n} angol szó saját rajzzal, {t} témában, 1–8. évfolyamig. Kattints a képre, és kimondja a szót – amerikai vagy brit kiejtéssel. Tanároknak: gyűjtsd össze a kártyákat (♥), vetítsd ki, nyomtasd ki, vagy játsszatok hallás utáni kvízt.', { n: tot, t: idx().topics.length }) + '</p>') +
        '<div class="szk-tools">' + dirBar() + accBar() +
        '<a class="btn sm" href="#/szokartyak/gyujtemenyek">' + L('⭐ Kedvencek, gyűjtemények', '⭐ My collections') + '</a>' +
        '<a class="btn sm" href="#/szokartyak/sajat">' + L('📸 Saját kártyáim', '📸 My own cards') + '</a></div>' +
        '<div id="szk-oszbox">' + oszH + '</div>' +
        '<div class="szk-grades" role="group" aria-label="' + esc(T('Évfolyam')) + '"><span class="muted">' + T('Évfolyam:') + '</span>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button type="button" class="szk-seg' + (g === i ? ' on' : '') + '" data-g="' + i + '" aria-pressed="' + (g === i) + '">' + (i ? i + '.' : T('mind')) + '</button>'; }).join('') + '</div>' +
        '<div class="szk-search"><input type="search" id="szk-q" placeholder="' + esc(L('Szó keresése angolul vagy magyarul…', 'Search in English or Hungarian…')) + '" value="' + esc(q) + '" autocomplete="off"></div>' +
        '<div id="szk-list"></div>';
      paintList();
    }
    paint();
    main.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-g')) { g = +b.getAttribute('data-g'); setSt('g', g); paint(); }
      else if (b.hasAttribute('data-acc')) { var y = window.scrollY; setSt('acc', b.getAttribute('data-acc')); paint(); window.scrollTo(0, y); }
      else if (b.hasAttribute('data-dir')) { var y2 = window.scrollY; setSt('dir', b.getAttribute('data-dir')); paint(); window.scrollTo(0, y2); var f = main.querySelector('[data-dir="' + b.getAttribute('data-dir') + '"]'); if (f) f.focus({ preventScroll: true }); }
    });
    main.addEventListener('input', function (e) { if (e.target.id === 'szk-q') { q = e.target.value.trim(); paintList(); } });
    return true;
  }

  /* ---------- 📂 egy téma ---------- */
  function topicPage(main, id, params) {
    var at = location.hash, m = topicMeta(id);
    if (!m) return false;
    main.innerHTML = crumbs([[T(m.title)]]) + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Kártyák betöltése…') + '</div>';
    loadTopic(id, function (t) {
      if (!alive(main, at)) return;
      if (!t) { main.innerHTML = crumbs([[T(m.title)]]) + '<p class="szk-note">' + (location.protocol === 'file:' ? T('A képes szókártyák rajzai és hangjai az egyfájlos (letöltött) változatban nem érhetők el – nyisd meg a <a href="https://mitudi.hu/#/szokartyak">mitudi.hu</a> oldalon (egyszeri megnyitás után internet nélkül is működik).') : T('A kártyák most nem tölthetők le. Ellenőrizd az internetkapcsolatot, és próbáld újra.')) + '</p>'; return; }
      colInit(function () { if (alive(main, at)) render(); });
      var g = +(params && params.g) || 0, all = false, hl = params && params.w;
      function items() {
        return t.cards.filter(function (c) { return all || !g || c.g <= g; }).map(function (c) { return { t: t, c: c, k: t.id + '/' + c.id }; });
      }
      function render() {
        var its = items(), hidden = t.cards.length - its.length;
        main.innerHTML = crumbs([[T(t.title)]]) + (dir() === 'hu'
          ? '<h1>' + esc(t.icon) + ' <span lang="en">' + esc(tEn(t)) + '</span> <small class="muted" lang="hu">' + esc(t.title) + '</small></h1>'
          : '<h1>' + esc(t.icon) + ' ' + esc(T(t.title)) + ' <small class="muted" lang="en">' + esc(tEn(t)) + '</small></h1>') +
          '<p class="muted">' + L('{n} kártya · {a}–{b}. évfolyam · kattints a képre a kiejtéshez', '{n} cards · grades {a}–{b} · tap a picture to hear it', { n: t.cards.length, a: t.g[0], b: t.g[1] }) + '</p>' +
          toolHtml(its.length) +
          (hidden ? '<p class="szk-note">' + T('A {g}. évfolyamig tanult {n} szó látszik; {h} nehezebb szó rejtve.', { g: g, n: its.length, h: hidden }) + ' <button type="button" class="btn sm" id="szk-all">' + T('Mind mutasd') + '</button></p>' : '') +
          '<div class="szk-grid">' + its.map(function (x) { return cardHtml(x); }).join('') + '</div>' + colNoteHtml();
        var a = main.querySelector('#szk-all'); if (a) a.addEventListener('click', function () { all = true; render(); });
        if (hl) {
          var el = main.querySelector('[data-k="' + id + '/' + hl + '"]');
          if (el) { el.classList.add('szk-hl'); setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 50); }
          hl = null;
        }
      }
      render();
      wire(main, items, render, { title: T(t.title) });
    });
    return true;
  }

  /* ---------- ⭐ gyűjtemények ---------- */
  function colsPage(main) {
    var at = location.hash;
    main.innerHTML = crumbs([[T('Gyűjteményeim')]]) + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Gyűjtemények betöltése…') + '</div>';
    colInit(function () {
      if (!alive(main, at)) return;
      var cf = ''; /* osztályszűrő: '' = mind (osztályonként csoportosítva), osztály-id, '-' = osztályhoz nem rendelt */
      function colCard(c, pre) {
        return '<a class="szk-col card" href="#/szokartyak/gy/' + esc(c.id) + '"><b>' + esc((pre ? pre + ' – ' : '') + c.name) + '</b><small class="muted">' + T('{n} kártya', { n: c.cards.length }) + '</small>' + (pre ? '' : clsTags(colCls(c))) + '</a>';
      }
      function listHtml() {
        if (!COL.list.length) return '<p class="muted">' + T('Még nincs gyűjteményed. Nyiss meg egy témát, és kattints egy kártyán a ♥ gombra.') + '</p>';
        var useCls = COL.mode === 'cloud' && CLS.ok && CLS.classes.length;
        if (!useCls) return '<div class="szk-cols">' + COL.list.map(function (c) { return colCard(c); }).join('') + '</div>';
        var none = COL.list.filter(function (c) { return !colCls(c).length; });
        var chips = '<div class="szk-cfilter" role="group" aria-label="' + esc(T('Szűrés osztály szerint')) + '"><span class="muted">' + T('Osztály:') + '</span>' +
          [['', T('mind')]].concat(CLS.classes.map(function (x) { return [x.id, x.name]; })).concat([['-', T('nincs osztályhoz rendelve')]]).map(function (o) {
            return '<button type="button" class="szk-seg' + (cf === o[0] ? ' on' : '') + '" data-cf="' + esc(o[0]) + '" aria-pressed="' + (cf === o[0]) + '">' + esc(o[1]) + '</button>';
          }).join('') + '</div>';
        if (cf === '-') return chips + (none.length ? '<div class="szk-cols">' + none.map(function (c) { return colCard(c); }).join('') + '</div>' : '<p class="muted">' + T('Minden gyűjteményed osztályhoz van rendelve.') + '</p>');
        if (cf) {
          var x = clsById(cf), l = COL.list.filter(function (c) { return colCls(c).indexOf(cf) >= 0; });
          return chips + (l.length ? '<div class="szk-cols">' + l.map(function (c) { return colCard(c, x && x.name); }).join('') + '</div>'
            : '<p class="muted">' + T('Ehhez az osztályhoz még nincs gyűjtemény rendelve. Nyisd meg a gyűjteményt, és válaszd a „🏫 Osztályhoz rendelés…” gombot.') + '</p>');
        }
        var gr = CLS.classes.map(function (x) { return { x: x, l: COL.list.filter(function (c) { return colCls(c).indexOf(x.id) >= 0; }) }; }).filter(function (g) { return g.l.length; });
        if (!gr.length) return chips + '<div class="szk-cols">' + COL.list.map(function (c) { return colCard(c); }).join('') + '</div>';
        return chips + gr.map(function (g) {
          return '<h2 class="szk-osz-c">🏫 ' + esc(clsLabel(g.x)) + '</h2><div class="szk-cols">' + g.l.map(function (c) { return colCard(c, g.x.name); }).join('') + '</div>';
        }).join('') + (none.length ? '<h2 class="szk-osz-c">' + T('Osztályhoz nem rendelt') + '</h2><div class="szk-cols">' + none.map(function (c) { return colCard(c); }).join('') + '</div>' : '');
      }
      function paint() {
        var loc = COL.mode === 'cloud' ? localCols().filter(function (c) { return c.cards.length; }) : [];
        main.innerHTML = crumbs([[T('Gyűjteményeim')]]) + '<h1>' + T('⭐ Gyűjteményeim') + '</h1>' +
          '<p class="lead">' + T('Rakd össze egy órára vagy egy osztálynak a kártyákat: a téma oldalán a ♥ gombbal kerül be egy kártya. A gyűjteményt kivetítheted, kinyomtathatod, vagy hallás utáni kvízt játszhattok belőle.') + '</p>' +
          colNoteHtml() +
          '<form class="szk-newcol"><input type="text" id="szk-newname" maxlength="60" placeholder="' + esc(T('Új gyűjtemény neve, pl. 3.b – állatok')) + '"><button class="btn primary" type="submit">' + T('＋ Létrehozás') + '</button></form>' +
          listHtml() +
          (COL.mode === 'cloud' && CLS.ok === false && CLS.note === 'noTable' ? '<p class="szk-note">' + T('🏫 Az osztályhoz rendelés a szerveren még nincs bekapcsolva.') + '</p>' : '') +
          (loc.length ? '<p class="szk-note">' + T('Ezen az eszközön is van {n} gyűjteményed a belépés előttről.', { n: loc.length }) + ' <button type="button" class="btn sm" id="szk-up">' + T('☁️ Feltöltés a fiókomba') + '</button></p>' : '') +
          '<p><a href="#/szokartyak">' + T('← Vissza a témákhoz') + '</a></p>';
      }
      paint();
      main.addEventListener('submit', function (e) {
        if (!e.target.classList.contains('szk-newcol')) return;
        e.preventDefault(); var v = main.querySelector('#szk-newname').value;
        colCreate(v, [], function (c) { if (c && alive(main, at)) paint(); });
      });
      main.addEventListener('click', function (e) {
        var fb = e.target.closest('[data-cf]');
        if (fb) { cf = fb.getAttribute('data-cf'); paint(); var nf = main.querySelector('[data-cf="' + cf + '"]'); if (nf) nf.focus(); return; }
        if (!e.target.closest('#szk-up')) return;
        var loc = localCols().filter(function (c) { return c.cards.length; }), left = loc.length;
        e.target.disabled = true;
        loc.forEach(function (c) {
          colCreate(c.name, c.cards, function (n) {
            if (n) setSt('cols', localCols().filter(function (x) { return x.id !== c.id; }));
            if (--left === 0 && alive(main, at)) { flash(T('☁️ Feltöltve a fiókodba.')); paint(); }
          });
        });
      });
    });
    return true;
  }
  function colPage(main, id) {
    var at = location.hash;
    main.innerHTML = crumbs([[T('Gyűjteményeim'), '#/szokartyak/gyujtemenyek'], ['…']]) + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Kártyák betöltése…') + '</div>';
    colInit(function () {
      var c = colById(id);
      if (!alive(main, at)) return;
      if (!c) { main.innerHTML = crumbs([[T('Gyűjteményeim'), '#/szokartyak/gyujtemenyek']]) + '<p class="szk-note">' + T('Ez a gyűjtemény nem található (lehet, hogy egy másik eszközön vagy fiókban van).') + '</p>'; return; }
      var tids = []; c.cards.forEach(function (k) { var t = k.split('/')[0]; if (tids.indexOf(t) < 0 && topicMeta(t)) tids.push(t); });
      loadMany(tids, function () {
        if (!alive(main, at)) return;
        function items() { return c.cards.map(cardByKey).filter(Boolean); }
        var clsOpen = false;
        function paintCls(focus) {
          var b = main.querySelector('#szk-cls'); if (!b) return;
          var d = document.createElement('div'); d.innerHTML = clsBlockHtml(c, clsOpen); b.parentNode.replaceChild(d.firstChild, b);
          var f = focus && main.querySelector(focus); if (f) f.focus();
        }
        main.addEventListener('click', function (e) {
          if (e.target.closest('#szk-clsbtn')) { clsOpen = !clsOpen; paintCls(clsOpen ? '#szk-clsp input:not([disabled])' : '#szk-clsbtn'); }
          else if (e.target.closest('#szk-clsx')) { clsOpen = false; paintCls('#szk-clsbtn'); }
        });
        main.addEventListener('change', function (e) {
          var cid = e.target.getAttribute && e.target.getAttribute('data-cls'); if (!cid) return;
          var on = e.target.checked; e.target.disabled = true;
          clsToggle(c, cid, on, function (ok) {
            if (!alive(main, at)) return;
            var x = clsById(cid);
            if (ok) flash(on ? T('🏫 Látja: {o}', { o: x ? x.name : '' }) : T('Levéve: {o}', { o: x ? x.name : '' }));
            paintCls('[data-cls="' + cid + '"]');
          });
        });
        function render() {
          var its = items();
          main.innerHTML = crumbs([[T('Gyűjteményeim'), '#/szokartyak/gyujtemenyek'], [c.name]]) + '<h1>⭐ ' + esc(c.name) + '</h1>' +
            '<p class="muted">' + T('{n} kártya', { n: its.length }) + ' · <button type="button" class="linklike" id="szk-ren">' + T('✏️ Átnevezés') + '</button> · <button type="button" class="linklike" id="szk-del">' + T('🗑️ Törlés') + '</button></p>' +
            clsBlockHtml(c, clsOpen) +
            toolHtml(its.length) +
            (its.length ? '<div class="szk-grid">' + its.map(function (x) { return cardHtml(x, { remove: true }); }).join('') + '</div>'
              : '<p class="muted">' + T('Ez a gyűjtemény még üres. Nyiss meg egy <a href="#/szokartyak">témát</a>, és a ♥ gombbal tegyél bele kártyákat.') + '</p>') +
            colNoteHtml();
        }
        render();
        wire(main, items, render, {
          title: c.name,
          onRemove: function (k) { c.cards = c.cards.filter(function (x) { return x !== k; }); colSave(c); render(); }
        });
        main.addEventListener('click', function (e) {
          if (e.target.closest('#szk-ren')) {
            var v = window.prompt(T('A gyűjtemény új neve:'), c.name);
            if (v && v.trim()) { c.name = v.trim().slice(0, 60); colSave(c); render(); }
          } else if (e.target.closest('#szk-del')) {
            var go = function () { colDelete(c, function () { location.hash = '#/szokartyak/gyujtemenyek'; }); };
            if (S.megerosit) S.megerosit(T('Biztosan törlöd ezt a gyűjteményt: „{n}”? A kártyák megmaradnak, csak a válogatás törlődik.', { n: c.name }), T('Törlés'), function (ok) { if (ok) go(); });
            else if (window.confirm(T('Biztosan törlöd ezt a gyűjteményt?'))) go();
          }
        });
      });
    });
    return true;
  }

  /* ---------- 🖥️ kivetítő ---------- */
  function overlay(cls) {
    stopAll();
    var o = document.createElement('div'); o.className = 'szk-ov ' + cls; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    document.body.appendChild(o); document.body.classList.add('szk-ov-open');
    var prev = document.activeElement;
    function close() { stopAll(); document.removeEventListener('keydown', key, true); o.remove(); document.body.classList.remove('szk-ov-open'); if (prev && prev.focus) prev.focus(); }
    var handlers = {};
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (handlers.key) handlers.key(e); }
    document.addEventListener('keydown', key, true);
    window.addEventListener('hashchange', function h() { window.removeEventListener('hashchange', h); if (o.isConnected) close(); });
    return { el: o, close: close, on: handlers };
  }
  function projector(items, start) {
    if (!items.length || document.querySelector('.szk-ov')) return;
    var ov = overlay('szk-proj'), i = start || 0, hide = false, shown = false;
    function paint(sound) {
      var x = items[i];
      ov.el.innerHTML = '<div class="szk-proj-top"><span>' + (i + 1) + ' / ' + items.length + '</span>' + accBar() + volHtml() +
        '<label class="szk-chk"><input type="checkbox" id="szk-hide"' + (hide ? ' checked' : '') + '> ' + L('szó elrejtése (találós mód)', 'hide the word (guessing mode)') + '</label>' +
        '<button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<button type="button" class="szk-proj-pic" data-play="1" aria-label="' + esc(L('Kimondás', 'Say it')) + '">' + pic(x.c) + '</button>' +
        '<div class="szk-proj-word" lang="' + fLang() + '">' + (hide && !shown ? '<button type="button" class="btn" data-show="1">' + L('👀 Mutasd a szót', '👀 Show the word') + '</button>' : esc(front(x.c))) + '</div>' +
        (showHu() && (!hide || shown) ? '<div class="szk-proj-hu" lang="' + bLang() + '">' + esc(back(x.c)) + '</div>' : '<div class="szk-proj-hu"></div>') +
        '<div class="szk-proj-nav"><button type="button" class="btn" data-d="-1"' + (i ? '' : ' disabled') + '>' + L('← Előző', '← Previous') + '</button>' +
        '<button type="button" class="btn primary" data-play="1">' + L('🔊 Kimondás', '🔊 Say it') + '</button>' +
        '<button type="button" class="btn" data-d="1"' + (i < items.length - 1 ? '' : ' disabled') + '>' + L('Következő →', 'Next →') + '</button></div>';
      var pb = ov.el.querySelector('.szk-proj-pic'); if (pb) pb.focus();
      if (sound) say(x.k, pb);
    }
    function go(d) { var n = i + d; if (n < 0 || n >= items.length) return; i = n; shown = false; paint(true); }
    ov.el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) ov.close();
      else if (b.hasAttribute('data-d')) go(+b.getAttribute('data-d'));
      else if (b.hasAttribute('data-play')) say(items[i].k, ov.el.querySelector('.szk-proj-pic'));
      else if (b.hasAttribute('data-show')) { shown = true; paint(true); }
      else if (b.hasAttribute('data-acc')) { setSt('acc', b.getAttribute('data-acc')); paint(true); }
    });
    ov.el.addEventListener('change', function (e) { if (e.target.id === 'szk-hide') { hide = e.target.checked; shown = false; paint(false); } });
    ov.on.key = function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === ' ' && !/INPUT|BUTTON/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); say(items[i].k, ov.el.querySelector('.szk-proj-pic')); }
    };
    paint(true);
  }

  /* ---------- 🎧 hallás utáni kvíz: a hang alapján melyik kép? ---------- */
  var QPTS = 1000;
  function cfOf(c) { return c.cf ? String(c.cf).split(' ') : []; }
  function quiz(items) {
    if (items.length < 4 || document.querySelector('.szk-ov')) return;
    var ov = overlay('szk-quiz'), order = S.shuffle(items.slice()).slice(0, Math.min(10, items.length)), r = 0, score = 0, good = 0, opts = [], locked = false;
    function round() {
      locked = false;
      /* a 4 kép közt ne legyen két összetéveszthető (azonos cf-címkéjű, pl. sun – sunny, cup – mug) és két azonos szavú kártya */
      var x = order[r], pick = [x], tags = cfOf(x.c);
      S.shuffle(items.slice()).forEach(function (y) {
        if (pick.length >= 4 || y.k === x.k || pick.some(function (z) { return front(z.c) === front(y.c); })) return;
        var ty = cfOf(y.c); if (ty.some(function (g) { return tags.indexOf(g) >= 0; })) return;
        pick.push(y); tags = tags.concat(ty);
      });
      if (pick.length < 4) S.shuffle(items.filter(function (y) { return pick.indexOf(y) < 0 && front(y.c) !== front(x.c); })).slice(0, 4 - pick.length).forEach(function (y) { pick.push(y); });
      var rest = pick.slice(1);
      opts = S.shuffle([x].concat(rest));
      ov.el.innerHTML = '<div class="szk-proj-top"><span>' + L('{i}. kérdés / {n}', 'question {i} / {n}', { i: r + 1, n: order.length }) + ' · <b>' + L('{p} pont', '{p} points', { p: score.toLocaleString('hu-HU') }) + '</b></span>' + volHtml() +
        '<button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<p class="szk-quiz-q">' + L('Hallgasd meg, és kattints a jó képre!', 'Listen and tap the right picture!') + ' <button type="button" class="btn primary" data-play="1">' + L('🔊 Újra', '🔊 Again') + '</button></p>' +
        '<div class="szk-quiz-opts">' + opts.map(function (y, j) { return '<button type="button" class="szk-quiz-opt" data-o="' + j + '" aria-label="' + esc(L('{n}. kép', 'picture {n}', { n: j + 1 })) + '">' + pic(y.c) + '<span class="szk-quiz-w" lang="' + fLang() + '"></span></button>'; }).join('') + '</div>' +
        '<p class="szk-quiz-fb" role="status"></p>';
      setTimeout(function () { if (ov.el.isConnected) say(x.k, null); }, 250);
    }
    function answer(j) {
      if (locked) return; locked = true;
      var x = order[r], ok = opts[j].k === x.k;
      if (ok) { score += QPTS; good++; }
      [].forEach.call(ov.el.querySelectorAll('.szk-quiz-opt'), function (b, n) {
        b.disabled = true; b.querySelector('.szk-quiz-w').textContent = front(opts[n].c);
        if (opts[n].k === x.k) b.classList.add('good'); else if (n === j) b.classList.add('bad');
      });
      ov.el.querySelector('.szk-quiz-fb').innerHTML = (ok ? L('✔ Ügyes! +{p} pont', '✔ Well done! +{p} points', { p: QPTS.toLocaleString('hu-HU') }) : L('✖ Ez a(z) <b lang="en">{w}</b> volt.', '✖ It was <b lang="hu">{w}</b>.', { w: esc(front(x.c)) })) +
        ' <button type="button" class="btn primary" data-next="1">' + (r < order.length - 1 ? L('Következő →', 'Next →') : L('Eredmény', 'Result')) + '</button>';
      var nb = ov.el.querySelector('[data-next]'); if (nb) nb.focus();
    }
    function end() {
      ov.el.innerHTML = '<div class="szk-proj-top"><span></span><button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<div class="szk-quiz-end"><div class="szk-quiz-big">' + (good === order.length ? '🏆' : good >= order.length / 2 ? '🌟' : '💪') + '</div>' +
        '<h2>' + L('{p} pont', '{p} points', { p: score.toLocaleString('hu-HU') }) + '</h2><p>' + L('{g} / {n} jó válasz', '{g} / {n} correct', { g: good, n: order.length }) + '</p>' +
        '<button type="button" class="btn primary" data-again="1">' + L('🔁 Új kör', '🔁 New round') + '</button></div>';
    }
    ov.el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) ov.close();
      else if (b.hasAttribute('data-play')) say(order[r].k, null);
      else if (b.hasAttribute('data-o')) answer(+b.getAttribute('data-o'));
      else if (b.hasAttribute('data-next')) { if (++r < order.length) round(); else end(); }
      else if (b.hasAttribute('data-again')) { order = S.shuffle(items.slice()).slice(0, Math.min(10, items.length)); r = 0; score = 0; good = 0; round(); }
    });
    round();
  }

  /* ---------- 🖨️ nyomtatás: A4, 3 × 4 kártya laponként, nagy képpel ---------- */
  /* méret: 's' = 12 kártya / lap (3 × 4), 'm' = 6 / lap (2 × 3), 'l' = 1 nagy kártya / lap */
  var PSIZES = [['s', T('kicsi – 12 / lap')], ['m', T('közepes – 6 / lap')], ['l', T('nagy – 1 / lap')]];
  function psize() { var v = st().psize; return v === 'm' || v === 'l' ? v : 's'; }
  function printDialog(main, items, title) {
    var old = document.getElementById('szk-pdlg'); if (old) old.remove();
    var dl = document.createElement('div'); dl.id = 'szk-pdlg'; dl.className = 'szk-pdlg'; dl.setAttribute('role', 'dialog'); dl.setAttribute('aria-modal', 'true'); dl.setAttribute('aria-label', T('Nyomtatás'));
    dl.innerHTML = '<div class="szk-pbox"><h2>' + T('🖨️ Mit nyomtassunk?') + '</h2>' +
      '<button type="button" class="btn szk-popt" data-p="all"><b>' + T('📄 Az összes kártya') + '</b><small>' + T('{n} kártya ezen az oldalon', { n: items.length }) + '</small></button>' +
      '<button type="button" class="btn szk-popt" data-p="sel"><b>' + T('☑️ Kiválasztott kártyák') + '</b><small>' + T('kattints a kártyákra, aztán nyomtasd') + '</small></button>' +
      '<button type="button" class="btn szk-popt" data-p="one"><b>' + T('🃏 Egy kártya') + '</b><small>' + T('kattints arra a kártyára, amelyiket kéred') + '</small></button>' +
      '<label class="szk-psz">' + T('Kártyaméret') + ' <select id="szk-psz">' + PSIZES.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === psize() ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<p><button type="button" class="btn" data-p="x">' + T('Mégse') + '</button></p></div>';
    document.body.appendChild(dl);
    var close = function () { dl.remove(); document.removeEventListener('keydown', esc1); };
    var esc1 = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc1);
    dl.querySelector('#szk-psz').addEventListener('change', function (e) { setSt('psize', e.target.value); });
    dl.addEventListener('click', function (e) {
      if (e.target === dl) { close(); return; }
      var b = e.target.closest('[data-p]'); if (!b) return;
      var p = b.getAttribute('data-p'); close();
      if (p === 'all') printCards(items, title);
      else if (p === 'sel' || p === 'one') selStart(main, items, title, p === 'one');
    });
    var f = dl.querySelector('.szk-popt'); if (f) f.focus();
  }
  function selStart(main, items, title, one) {
    selEnd(main);
    main.classList.add('szk-selmode'); main.setAttribute('data-selone', one ? '1' : '');
    var bar = document.createElement('div'); bar.id = 'szk-selbar'; bar.className = 'szk-selbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', T('Kártyák kijelölése nyomtatáshoz'));
    bar.innerHTML = one ? '<b>' + T('🃏 Kattints a nyomtatandó kártyára') + '</b> <button type="button" class="btn" data-s="x">' + T('Mégse') + '</button>'
      : '<b id="szk-seln" aria-live="polite">' + T('0 kártya kiválasztva') + '</b> <button type="button" class="btn sm" data-s="all">' + T('Mind') + '</button> <button type="button" class="btn sm" data-s="none">' + T('Egyik sem') + '</button> ' +
        '<button type="button" class="btn primary" data-s="go" disabled>' + T('🖨️ Nyomtatás') + '</button> <button type="button" class="btn" data-s="x">' + T('Mégse') + '</button>';
    document.body.appendChild(bar);
    main._sel = { items: items, title: title, one: one };
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return;
      var a = b.getAttribute('data-s'), cards = [].slice.call(main.querySelectorAll('.szk-card[data-k]'));
      if (a === 'x') selEnd(main);
      else if (a === 'all' || a === 'none') { cards.forEach(function (c) { c.classList.toggle('szk-sel', a === 'all'); c.setAttribute('aria-pressed', a === 'all'); }); selCount(main); }
      else if (a === 'go') selPrint(main);
    });
    /* kilépés, ha elhagyja az oldalt */
    var hc = function () { selEnd(main); window.removeEventListener('hashchange', hc); };
    window.addEventListener('hashchange', hc);
  }
  function selToggle(main, card) {
    var o = main._sel; if (!o) return;
    if (o.one) { card.classList.add('szk-sel'); selPrint(main); return; }
    var on = !card.classList.contains('szk-sel'); card.classList.toggle('szk-sel', on); card.setAttribute('aria-pressed', on); selCount(main);
  }
  function selCount(main) {
    var n = main.querySelectorAll('.szk-card.szk-sel').length, el = document.getElementById('szk-seln'), go = document.querySelector('#szk-selbar [data-s="go"]');
    if (el) el.textContent = T('{n} kártya kiválasztva', { n: n }); if (go) go.disabled = !n;
  }
  function selPrint(main) {
    var o = main._sel; if (!o) return;
    var ks = {}; [].forEach.call(main.querySelectorAll('.szk-card.szk-sel'), function (c) { ks[c.getAttribute('data-k')] = 1; });
    var list = o.items.filter(function (x) { return ks[x.k || (x.t.id + '/' + x.c.id)]; });
    selEnd(main);
    if (list.length) printCards(list, o.title);
  }
  function selEnd(main) {
    var bar = document.getElementById('szk-selbar'); if (bar) bar.remove();
    if (main) { main.classList.remove('szk-selmode'); main._sel = null; [].forEach.call(main.querySelectorAll('.szk-card.szk-sel'), function (c) { c.classList.remove('szk-sel'); c.removeAttribute('aria-pressed'); }); }
  }
  function printCards(items, title) {
    var old = document.getElementById('szk-printarea'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'szk-printarea'; d.className = 'ps-' + psize();
    d.innerHTML = (psize() === 'l' ? '' : '<h1>' + esc(title || T('Képes szókártyák')) + '</h1>') + '<div class="szk-pgrid">' + items.map(function (x) {
      return '<div class="szk-pcard">' + pic(x.c) + '<b lang="' + fLang() + '">' + esc(front(x.c)) + '</b>' + (showHu() ? '<small lang="' + bLang() + '">' + esc(back(x.c)) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    document.body.appendChild(d); document.body.classList.add('szk-printing');
    /* lezárás: afterprint, a nyomtatási média vége, vagy (ha a böngésző egyiket sem jelzi) az első kattintás / visszatérés a laphoz */
    var mq = window.matchMedia ? window.matchMedia('print') : null, closed = false;
    var done = function () {
      if (closed) return; closed = true;
      document.body.classList.remove('szk-printing'); if (d.parentNode) d.remove();
      window.removeEventListener('afterprint', done); window.removeEventListener('focus', late);
      document.removeEventListener('pointerdown', late, true); document.removeEventListener('keydown', late, true);
      if (mq) { if (mq.removeEventListener) mq.removeEventListener('change', onMq); else if (mq.removeListener) mq.removeListener(onMq); }
    };
    var onMq = function (e) { if (!e.matches) setTimeout(done, 0); };
    var late = function () { setTimeout(done, 0); };
    window.addEventListener('afterprint', done);
    if (mq) { if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
    setTimeout(function () {
      window.print();
      /* a print() után (asztali böngészőben a párbeszéd bezárása után tér vissza) a következő interakció már biztosan lezárja */
      setTimeout(function () { window.addEventListener('focus', late); document.addEventListener('pointerdown', late, true); document.addEventListener('keydown', late, true); }, 300);
    }, 60);
  }


  /* 🧭 felső ikonsáv (js/app.js S.setSectionNav): a képes szókártyák részei */
  function hasOsz() {
    var c = S.store.get(OSZ_KEY, null), l = OSZ.list || (c && Array.isArray(c.list) ? c.list : []);
    return l.some(function (g) { return !g.own; });
  }
  function szkNav(rest) {
    if (!S.setSectionNav) return;
    var a = (rest && rest[0]) || '', act = a === 'gyujtemenyek' || a === 'gy' ? 'gy' : a === 'sajat' ? 'sajat' : a === 'osztaly' ? 'osztaly' : 'temak';
    var items = [{ icon: '🏠', label: L('Kezdőlap', 'Home'), href: '#/', key: 'vissza', back: true, title: T('Vissza a MiTudi kezdőlapjára') },
      { icon: '🖼️', label: L('Témák', 'Topics'), href: '#/szokartyak', key: 'temak' },
      { icon: '⭐', label: L('Gyűjteményeim', 'My collections'), href: '#/szokartyak/gyujtemenyek', key: 'gy' },
      { icon: '📸', label: L('Saját kártyáim', 'My own cards'), href: '#/szokartyak/sajat', key: 'sajat' }];
    if (act === 'osztaly' || hasOsz()) items.push({ icon: '🏫', label: L('Az osztályom kártyái', 'My class’s cards'), href: '#/szokartyak?osz=1', key: 'osztaly', scroll: '#szk-oszbox' });
    items.push({ icon: '🧩', label: L('Feladatlap', 'Worksheet'), href: '#/tervezo/feladatlap/uj', key: 'feladatlap', title: T('🧩 Feladatlap készítése a kártyákból (Tanári tervező)') });
    S.setSectionNav({ scope: 'szokartyak', ctx: 'szk', label: T('Képes szókártyák menü'), items: items, active: act });
  }
  S.addRoute('szokartyak', { title: T('Képes szókártyák'), nav: '', page: function (root, rest, params) {
    closePicker();
    szkNav(rest);
    /* minden oldal saját, friss tárolót kap: a korábbi szókártya-oldal eseményfigyelői (a közös #main-en) ne maradjanak
     * élve (különben pl. a ♥ két oldal után kétszer váltana) – a régi tároló lekerül, az alive() ellenőrzés is erre épül */
    var main = document.createElement('div'); main.className = 'szk-page'; root.innerHTML = ''; root.appendChild(main);
    if (!S.szkIndex) { main.innerHTML = crumbs() + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Betöltés…') + '</div>'; var at = location.hash; if (S.need) S.need(function () { if (alive(main, at)) window.dispatchEvent(new HashChangeEvent('hashchange')); }); return true; }
    if (!rest || !rest[0]) return hub(main);
    if (rest[0] === 'gyujtemenyek') return colsPage(main);
    if (rest[0] === 'sajat') return sajPage(main);
    if (rest[0] === 'gy' && rest[1]) return colPage(main, rest[1]);
    if (rest[0] === 'osztaly' && rest[1]) return oszPage(main, rest[1], params || {});
    return topicPage(main, rest[0], params || {});
  } });
})();
