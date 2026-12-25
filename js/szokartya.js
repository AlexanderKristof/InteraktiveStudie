/* 🖼️ Képes szókártyák – angol szavak saját rajzzal és kiejtéssel, 1–8. évfolyam (tanároknak és diákoknak).
 * Útvonalak: #/szokartyak (témák, évfolyam- és szókereső) · #/szokartyak/<téma>[?g=évfolyam&w=kártya]
 *            #/szokartyak/gyujtemenyek (tanári gyűjtemények) · #/szokartyak/gy/<gyűjtemény-id>
 * Adat: data/szokartya/<téma>.js – STUDIE.addSzokartya({ id, title, en, icon, g:[tól, ig], cards:[{ id, en, uk?, hu, g, svg }] }).
 *   A témalista és a szókereső a generált data/szokartya/index.js-ből jön (tools/szokartya.js); egy téma rajzai csak a
 *   megnyitásakor töltődnek le („téma.js?v=hash” – a service worker ezután internet nélkül is adja).
 * Kiejtés: előre felvett hangfájlok (tools/szokartya-hang.py, Kokoro TTS): audio/szokartya/us/… (amerikai női hang) és
 *   audio/szokartya/uk/… (brit női hang); ha a fájl nem érhető el (pl. egyfájlos változat), a böngésző felolvasója szól.
 * Gyűjtemények: belépett, jóváhagyott tanárnak a fiókjában (supabase/szokartya.sql), mindenki másnak ezen az eszközön
 *   (S.store 'szokartya'.cols). A kártyák azonosítója „téma/kártya”, pl. 'haziallatok/cow'.
 * Tárolás: S.store 'szokartya' = { acc:'us'|'uk', hu:bool, g:0–8, cols:[{ id, name, cards:[…] }] }. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc, KEY = 'szokartya';
  var DATA = {}, loading = {};
  S.addSzokartya = function (t) { if (t && t.id) DATA[t.id] = t; };

  function st() { return S.store.get(KEY, {}) || {}; }
  function setSt(k, v) { var o = st(); o[k] = v; S.store.set(KEY, o); }
  function acc() { return st().acc === 'uk' ? 'uk' : 'us'; }
  function showHu() { return st().hu !== false; }
  function idx() { return S.szkIndex || { topics: [], words: [] }; }
  function topicMeta(id) { return idx().topics.filter(function (t) { return t.id === id; })[0] || null; }
  function word(c) { return acc() === 'uk' && c.uk ? c.uk : c.en; }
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
  function cardByKey(k) {
    var p = String(k).split('/'), t = DATA[p[0]];
    if (!t) return null;
    var c = t.cards.filter(function (x) { return x.id === p[1]; })[0];
    return c ? { t: t, c: c, k: k } : null;
  }

  /* ---------- 🔊 kiejtés ---------- */
  var au = null, playEl = null;
  function mark(el, on) { if (el) el.classList.toggle('szk-playing', !!on); }
  function ttsSay(text, done) {
    if (!('speechSynthesis' in window)) { if (done) done(); return; }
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
    var a = new Audio('audio/szokartya/' + acc() + '/' + x.t.id + '/' + x.c.id + '.mp3');
    au = a; a.volume = vol();
    a.onended = fin;
    a.onerror = function () { if (au === a) ttsSay(word(x.c), fin); };
    var p = a.play(); if (p && p.catch) p.catch(function (e) { if (au === a && !(e && e.name === 'AbortError')) ttsSay(word(x.c), fin); });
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

  /* ---------- ⭐ gyűjtemények (fiók vagy eszköz) ---------- */
  var COL = { mode: 'local', list: [], ready: false, note: '', sb: null, wait: [] };
  function localCols() { var c = st().cols; return Array.isArray(c) ? c : []; }
  function saveLocal() { if (COL.mode === 'local') setSt('cols', COL.list); }
  function colInit(cb, force) {
    if (COL.ready && !force) { cb(); return; }
    COL.wait.push(cb); if (COL.wait.length > 1) return;
    function done(mode, list, note, sb) {
      COL.mode = mode; COL.list = list; COL.note = note || ''; COL.sb = sb || null; COL.ready = true;
      var w = COL.wait; COL.wait = []; w.forEach(function (f) { f(); });
    }
    var local = function (note) { done('local', localCols(), note); };
    if (!S.naploClient || navigator.onLine === false) { local('offline'); return; }
    S.naploClient(function (sb, ses) {
      if (!sb) { local('offline'); return; }
      if (!ses || !ses.user || ses.user.is_anonymous) { local('guest'); return; }
      sb.rpc('naplo_is_approved_teacher').then(function (r) {
        if (r.error || r.data !== true) { local('notTeacher'); return; }
        return sb.from('szokartya_gyujtemeny').select('id,name,cards,updated_at').order('updated_at', { ascending: false }).then(function (q) {
          if (q.error) { local('noTable'); return; }
          done('cloud', (q.data || []).map(function (x) { return { id: x.id, name: x.name, cards: x.cards || [] }; }), '', sb);
        });
      }).catch(function () { local('offline'); });
    });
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
    if (COL.mode === 'cloud') {
      COL.sb.from('szokartya_gyujtemeny').delete().eq('id', c.id).then(function (r) { if (r.error) flash(errMsg(r.error)); cb(); }, function () { cb(); });
      return;
    }
    saveLocal(); cb();
  }
  function colById(id) { return COL.list.filter(function (c) { return c.id === id; })[0] || null; }
  function inAny(k) { return COL.list.some(function (c) { return c.cards.indexOf(k) >= 0; }); }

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
  function accBar() {
    var a = acc();
    return '<div class="szk-acc" role="group" aria-label="' + esc(T('Kiejtés')) + '">' +
      '<button type="button" class="szk-seg' + (a === 'us' ? ' on' : '') + '" data-acc="us" aria-pressed="' + (a === 'us') + '">' + T('🇺🇸 amerikai') + '</button>' +
      '<button type="button" class="szk-seg' + (a === 'uk' ? ' on' : '') + '" data-acc="uk" aria-pressed="' + (a === 'uk') + '">' + T('🇬🇧 brit') + '</button></div>';
  }
  function cardHtml(x, opts) {
    var k = x.k || (x.t.id + '/' + x.c.id), w = word(x.c);
    return '<div class="szk-card" data-k="' + esc(k) + '">' +
      '<button type="button" class="szk-pic" data-say="' + esc(k) + '" aria-label="' + esc(T('Kimondás: {w}', { w: w })) + '">' + svgOf(x.c.svg) + '</button>' +
      '<div class="szk-en" lang="en">' + esc(w) + '</div>' +
      '<div class="szk-hu">' + esc(x.c.hu) + '</div>' +
      (opts && opts.remove ? '<button type="button" class="szk-rm" data-rm="' + esc(k) + '" aria-label="' + esc(T('Kivétel a gyűjteményből')) + '" title="' + esc(T('Kivétel a gyűjteményből')) + '">✕</button>'
        : '<button type="button" class="szk-fav' + (inAny(k) ? ' on' : '') + '" data-fav="' + esc(k) + '" aria-pressed="' + inAny(k) + '" aria-label="' + esc(T('Gyűjteménybe (♥): {w}', { w: w })) + '" title="' + esc(T('Gyűjteménybe')) + '">♥</button>') +
      '</div>';
  }
  function toolHtml(n) {
    return '<div class="szk-tools">' + accBar() +
      '<label class="szk-chk"><input type="checkbox" id="szk-hu"' + (showHu() ? ' checked' : '') + '> ' + T('magyar jelentés') + '</label>' +
      '<span class="szk-tools-btns">' +
      '<button type="button" class="btn sm" data-act="all"' + (n ? '' : ' disabled') + '>' + T('🔊 Mind felolvasása') + '</button>' +
      '<button type="button" class="btn sm" data-act="stop">' + T('⏹ Leállítás') + '</button>' + volHtml() +
      '<button type="button" class="btn sm" data-act="proj"' + (n ? '' : ' disabled') + '>' + T('🖥️ Kivetítő') + '</button>' +
      '<button type="button" class="btn sm" data-act="quiz"' + (n >= 4 ? '' : ' disabled') + '>' + T('🎧 Hallás utáni kvíz') + '</button>' +
      '<button type="button" class="btn sm" data-act="print"' + (n ? '' : ' disabled') + '>' + T('🖨️ Nyomtatás') + '</button></span></div>';
  }
  /* a kártyarács és az eszköztár eseményei (téma és gyűjtemény nézetben ugyanaz) */
  function wire(main, getItems, rerender, opts) {
    main.addEventListener('click', function (e) {
      var b = e.target.closest('button, [data-act]'); if (!b || !main.contains(b)) return;
      var k;
      if ((k = b.getAttribute('data-say'))) { seqTok++; say(k, b.closest('.szk-card')); return; }
      if ((k = b.getAttribute('data-fav'))) { favClick(b, k); return; }
      if ((k = b.getAttribute('data-rm')) && opts && opts.onRemove) { opts.onRemove(k); return; }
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
      else if (act === 'print') printCards(items, opts && opts.title);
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
          var m = topicMeta(w[0]);
          return '<li><a href="#/szokartyak/' + w[0] + '?w=' + w[1] + '"><b lang="en">' + esc(acc() === 'uk' && w[3] ? w[3] : w[2]) + '</b> – ' + esc(w[4]) + ' <small class="muted">' + esc(m ? m.title : '') + ' · ' + T('{g}. évf.', { g: w[5] }) + '</small></a></li>';
        }).join('') + '</ul>' : '<p class="muted">' + T('Nincs ilyen szó a kártyák között.') + '</p>';
        return;
      }
      var ts = topics();
      box.innerHTML = '<div class="szk-topics">' + ts.map(function (t) {
        return '<a class="szk-topic card" href="#/szokartyak/' + t.id + (g ? '?g=' + g : '') + '"><span class="szk-topic-pic">' + svgOf(t.thumb) + '</span>' +
          '<span class="szk-topic-t"><b>' + esc(T(t.title)) + '</b><small lang="en">' + esc(tEn(t)) + '</small><small class="muted">' +
          T('{n} kártya · {a}–{b}. évfolyam', { n: nCards(t), a: t.g[0], b: t.g[1] }) + '</small></span></a>';
      }).join('') + '</div>';
    }
    function paint() {
      var tot = idx().words.length;
      main.innerHTML = crumbs() + '<h1>' + T('🖼️ Képes szókártyák – angol') + '</h1>' +
        '<p class="lead">' + T('{n} angol szó saját rajzzal, {t} témában, 1–8. évfolyamig. Kattints a képre, és kimondja a szót – amerikai vagy brit kiejtéssel. Tanároknak: gyűjtsd össze a kártyákat (♥), vetítsd ki, nyomtasd ki, vagy játsszatok hallás utáni kvízt.', { n: tot, t: idx().topics.length }) + '</p>' +
        '<div class="szk-tools">' + accBar() +
        '<a class="btn sm" href="#/szokartyak/gyujtemenyek">' + T('⭐ Gyűjteményeim') + '</a></div>' +
        '<div class="szk-grades" role="group" aria-label="' + esc(T('Évfolyam')) + '"><span class="muted">' + T('Évfolyam:') + '</span>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button type="button" class="szk-seg' + (g === i ? ' on' : '') + '" data-g="' + i + '" aria-pressed="' + (g === i) + '">' + (i ? i + '.' : T('mind')) + '</button>'; }).join('') + '</div>' +
        '<div class="szk-search"><input type="search" id="szk-q" placeholder="' + esc(T('Szó keresése angolul vagy magyarul…')) + '" value="' + esc(q) + '" autocomplete="off"></div>' +
        '<div id="szk-list"></div>';
      paintList();
    }
    paint();
    main.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-g')) { g = +b.getAttribute('data-g'); setSt('g', g); paint(); }
      else if (b.hasAttribute('data-acc')) { var y = window.scrollY; setSt('acc', b.getAttribute('data-acc')); paint(); window.scrollTo(0, y); }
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
        main.innerHTML = crumbs([[T(t.title)]]) + '<h1>' + esc(t.icon) + ' ' + esc(T(t.title)) + ' <small class="muted" lang="en">' + esc(tEn(t)) + '</small></h1>' +
          '<p class="muted">' + T('{n} kártya · {a}–{b}. évfolyam · kattints a képre a kiejtéshez', { n: t.cards.length, a: t.g[0], b: t.g[1] }) + '</p>' +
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
      function paint() {
        var loc = COL.mode === 'cloud' ? localCols().filter(function (c) { return c.cards.length; }) : [];
        main.innerHTML = crumbs([[T('Gyűjteményeim')]]) + '<h1>' + T('⭐ Gyűjteményeim') + '</h1>' +
          '<p class="lead">' + T('Rakd össze egy órára vagy egy osztálynak a kártyákat: a téma oldalán a ♥ gombbal kerül be egy kártya. A gyűjteményt kivetítheted, kinyomtathatod, vagy hallás utáni kvízt játszhattok belőle.') + '</p>' +
          colNoteHtml() +
          '<form class="szk-newcol"><input type="text" id="szk-newname" maxlength="60" placeholder="' + esc(T('Új gyűjtemény neve, pl. 3.b – állatok')) + '"><button class="btn primary" type="submit">' + T('＋ Létrehozás') + '</button></form>' +
          (COL.list.length ? '<div class="szk-cols">' + COL.list.map(function (c) {
            return '<a class="szk-col card" href="#/szokartyak/gy/' + esc(c.id) + '"><b>' + esc(c.name) + '</b><small class="muted">' + T('{n} kártya', { n: c.cards.length }) + '</small></a>';
          }).join('') + '</div>' : '<p class="muted">' + T('Még nincs gyűjteményed. Nyiss meg egy témát, és kattints egy kártyán a ♥ gombra.') + '</p>') +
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
        function render() {
          var its = items();
          main.innerHTML = crumbs([[T('Gyűjteményeim'), '#/szokartyak/gyujtemenyek'], [c.name]]) + '<h1>⭐ ' + esc(c.name) + '</h1>' +
            '<p class="muted">' + T('{n} kártya', { n: its.length }) + ' · <button type="button" class="linklike" id="szk-ren">' + T('✏️ Átnevezés') + '</button> · <button type="button" class="linklike" id="szk-del">' + T('🗑️ Törlés') + '</button></p>' +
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
        '<label class="szk-chk"><input type="checkbox" id="szk-hide"' + (hide ? ' checked' : '') + '> ' + T('szó elrejtése (találós mód)') + '</label>' +
        '<button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<button type="button" class="szk-proj-pic" data-play="1" aria-label="' + esc(T('Kimondás')) + '">' + svgOf(x.c.svg) + '</button>' +
        '<div class="szk-proj-word" lang="en">' + (hide && !shown ? '<button type="button" class="btn" data-show="1">' + T('👀 Mutasd a szót') + '</button>' : esc(word(x.c))) + '</div>' +
        (showHu() && (!hide || shown) ? '<div class="szk-proj-hu">' + esc(x.c.hu) + '</div>' : '<div class="szk-proj-hu"></div>') +
        '<div class="szk-proj-nav"><button type="button" class="btn" data-d="-1"' + (i ? '' : ' disabled') + '>' + T('← Előző') + '</button>' +
        '<button type="button" class="btn primary" data-play="1">' + T('🔊 Kimondás') + '</button>' +
        '<button type="button" class="btn" data-d="1"' + (i < items.length - 1 ? '' : ' disabled') + '>' + T('Következő →') + '</button></div>';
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
        if (pick.length >= 4 || y.k === x.k || pick.some(function (z) { return word(z.c) === word(y.c); })) return;
        var ty = cfOf(y.c); if (ty.some(function (g) { return tags.indexOf(g) >= 0; })) return;
        pick.push(y); tags = tags.concat(ty);
      });
      if (pick.length < 4) S.shuffle(items.filter(function (y) { return pick.indexOf(y) < 0 && word(y.c) !== word(x.c); })).slice(0, 4 - pick.length).forEach(function (y) { pick.push(y); });
      var rest = pick.slice(1);
      opts = S.shuffle([x].concat(rest));
      ov.el.innerHTML = '<div class="szk-proj-top"><span>' + T('{i}. kérdés / {n}', { i: r + 1, n: order.length }) + ' · <b>' + T('{p} pont', { p: score.toLocaleString('hu-HU') }) + '</b></span>' + volHtml() +
        '<button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<p class="szk-quiz-q">' + T('Hallgasd meg, és kattints a jó képre!') + ' <button type="button" class="btn primary" data-play="1">' + T('🔊 Újra') + '</button></p>' +
        '<div class="szk-quiz-opts">' + opts.map(function (y, j) { return '<button type="button" class="szk-quiz-opt" data-o="' + j + '" aria-label="' + esc(T('{n}. kép', { n: j + 1 })) + '">' + svgOf(y.c.svg) + '<span class="szk-quiz-w" lang="en"></span></button>'; }).join('') + '</div>' +
        '<p class="szk-quiz-fb" role="status"></p>';
      setTimeout(function () { if (ov.el.isConnected) say(x.k, null); }, 250);
    }
    function answer(j) {
      if (locked) return; locked = true;
      var x = order[r], ok = opts[j].k === x.k;
      if (ok) { score += QPTS; good++; }
      [].forEach.call(ov.el.querySelectorAll('.szk-quiz-opt'), function (b, n) {
        b.disabled = true; b.querySelector('.szk-quiz-w').textContent = word(opts[n].c);
        if (opts[n].k === x.k) b.classList.add('good'); else if (n === j) b.classList.add('bad');
      });
      ov.el.querySelector('.szk-quiz-fb').innerHTML = (ok ? T('✔ Ügyes! +{p} pont', { p: QPTS.toLocaleString('hu-HU') }) : T('✖ Ez a(z) <b lang="en">{w}</b> volt.', { w: esc(word(x.c)) })) +
        ' <button type="button" class="btn primary" data-next="1">' + (r < order.length - 1 ? T('Következő →') : T('Eredmény')) + '</button>';
      var nb = ov.el.querySelector('[data-next]'); if (nb) nb.focus();
    }
    function end() {
      ov.el.innerHTML = '<div class="szk-proj-top"><span></span><button type="button" class="btn sm" data-x="1" aria-label="' + esc(T('Bezárás')) + '">✕</button></div>' +
        '<div class="szk-quiz-end"><div class="szk-quiz-big">' + (good === order.length ? '🏆' : good >= order.length / 2 ? '🌟' : '💪') + '</div>' +
        '<h2>' + T('{p} pont', { p: score.toLocaleString('hu-HU') }) + '</h2><p>' + T('{g} / {n} jó válasz', { g: good, n: order.length }) + '</p>' +
        '<button type="button" class="btn primary" data-again="1">' + T('🔁 Új kör') + '</button></div>';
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
  function printCards(items, title) {
    var old = document.getElementById('szk-printarea'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'szk-printarea';
    d.innerHTML = '<h1>' + esc(title || T('Képes szókártyák')) + '</h1><div class="szk-pgrid">' + items.map(function (x) {
      return '<div class="szk-pcard">' + svgOf(x.c.svg) + '<b lang="en">' + esc(word(x.c)) + '</b>' + (showHu() ? '<small>' + esc(x.c.hu) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    document.body.appendChild(d); document.body.classList.add('szk-printing');
    var done = function () { document.body.classList.remove('szk-printing'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); }, 60);
  }

  S.addRoute('szokartyak', { title: T('Képes szókártyák'), nav: '', page: function (main, rest, params) {
    closePicker();
    if (!S.szkIndex) { main.innerHTML = crumbs() + '<div class="lazy-wait" role="status"><span class="spin"></span> ' + T('Betöltés…') + '</div>'; var at = location.hash; if (S.need) S.need(function () { if (alive(main, at)) window.dispatchEvent(new HashChangeEvent('hashchange')); }); return true; }
    if (!rest || !rest[0]) return hub(main);
    if (rest[0] === 'gyujtemenyek') return colsPage(main);
    if (rest[0] === 'gy' && rest[1]) return colPage(main, rest[1]);
    return topicPage(main, rest[0], params || {});
  } });
})();
