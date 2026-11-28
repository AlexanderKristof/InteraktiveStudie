/* 🪄 Jegyzetből kártya (#/jegyzetkartya).
 * A saját jegyzeteidből ('notes' a tárolóban – a leckék 📝 gombjával írt jegyzetek) vagy bármilyen beillesztett
 * szövegből automatikusan tanulókártyákat és kérdéseket javasol:
 *   – „Fogalom: definíció”, „Fogalom = …”, „Fogalom – …”, „Fogalom az, ami / az a …, amely …”, „…-nak/-nek nevezzük” → fogalomkártya
 *   – felsorolás (fejléc kettősponttal + pontokba szedett sorok, vagy „X: a, b és c”) → „Sorold fel…”
 *   – évszám / szám a mondatban → kitöltős kártya (a számot kell beírni / kiválasztani)
 *   – **kiemelt** kulcsszó → kitöltős kártya
 * A javaslatokat át lehet nézni, szerkeszteni, törölni, majd a Saját kérdések paklijai közé menteni ('sajat.paklik',
 * a js/sajat.js formátumában: { id, title, items: [{ q, options, answer, explain }] }), és kártya módban tanulni:
 * a „Nem tudtam” gomb az okos ismétlésbe teszi a kártyát (S.srsRecord).
 * A szövegfeldolgozó önállóan is hívható: S.jkParse(szöveg, { reverse }) – teszt: tools/jegyzetkartya-teszt.js */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ================= Szövegfeldolgozó (DOM nélkül, Node-ban is fut) ================= */
  var STOP = /^(fontos|megjegyzés|megjegyzes|példa|példák|pl|tipp|figyelem|lásd|forrás|kérdés|válasz|jegyzet|megoldás|házi|házi feladat|dátum|téma|cím|ok|okai|következmény|következményei|eredmény)$/i;
  var VOW = /^[aáeéiíoóöőuúüű]/i;
  var BUL = /^\s*(?:[-•*–·▪●◦]|\d{1,2}[.)])\s+/;
  function trim(s) { return String(s || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
  function strip(s) { return trim(String(s || '').replace(/\*\*/g, '')); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function words(s) { return trim(s).split(' ').filter(Boolean).length; }
  function art(t) { return VOW.test(t) || /^[15]/.test(t) ? 'az' : 'a'; }
  function noArticle(t) { return t.replace(/^(?:a|az)\s+(?=\S)/i, ''); }
  function endDot(s) { return trim(s).replace(/[\s;,]+$/, '').replace(/\.$/, ''); }
  function key(s) { return (S.norm ? S.norm(s) : String(s).toLowerCase()).replace(/[^a-z0-9]+/g, ' ').trim(); }

  function okTerm(t) {
    t = strip(t);
    if (t.length < 2 || t.length > 50 || words(t) > 6) return false;
    if (!/[a-záéíóöőúüű]/i.test(t)) return false;
    if (STOP.test(noArticle(t).replace(/[.:]$/, ''))) return false;
    if (/[.!?]$/.test(t) || /^(?:és|de|hogy|mert|ha|tehát|így|ezért|vagyis|azaz)\b/i.test(t)) return false;
    return true;
  }

  /* Mondatokra bontás: pont/!/? után, ha nagybetű vagy számjegy jön, de nem szám vagy rövidítés áll előtte. */
  var ABBR = /(?:^|\s)(?:pl|kb|stb|ún|ill|dr|st|sz|vö|ld|uo|krt|u|i\.\s?sz|i\.\s?e|kr\.\s?e|kr\.\s?u|ford|szül|megh|db|ft|mio|mrd|jan|febr|márc|ápr|máj|jún|júl|aug|szept|okt|nov|dec)$/i;
  function sentences(line) {
    var out = [], cur = '', i, ch;
    for (i = 0; i < line.length; i++) {
      ch = line.charAt(i); cur += ch;
      if (/[.!?]/.test(ch) && /\s/.test(line.charAt(i + 1) || '') ) {
        var rest = line.slice(i + 1).replace(/^\s+/, ''), prev = cur.slice(0, -1);
        if (!rest) continue;
        if (ch === '.' && (/\d$/.test(prev) || ABBR.test(prev))) continue;
        if (!/^[A-ZÁÉÍÓÖŐÚÜŰ0-9„"(*]/.test(rest)) continue;
        out.push(trim(cur)); cur = '';
      }
    }
    if (trim(cur)) out.push(trim(cur));
    return out;
  }

  /* Felsorolás-elemek egy sor jobb oldalából: „a, b, c és d” */
  function inlineItems(rhs) {
    var r = endDot(strip(rhs));
    if (/[.!?]/.test(r.replace(/\d\.\s/g, ''))) return null;
    var parts = r.split(/\s*[,;]\s*|\s+(?:és|valamint|illetve|meg)\s+/).map(trim).filter(Boolean);
    if (parts.length < 3) return null;
    for (var i = 0; i < parts.length; i++) if (parts[i].length > 45 || words(parts[i]) > 5) return null;
    return parts;
  }
  function joinList(items) { return items.length > 1 ? items.slice(0, -1).join(', ') + ' és ' + items[items.length - 1] : items[0] || ''; }

  /* Fogalom–definíció minták egy sorban / mondatban. Visszaad: { term, def } vagy null. */
  function defOf(line) {
    var s = trim(line.replace(BUL, '')), m;
    if ((m = s.match(/^(.+?)\s*(?::|=)\s+(.+)$/)) || (m = s.match(/^(.+?)\s+[–—-]\s+(.+)$/))) {
      if (okTerm(m[1]) && strip(m[2]).length >= 3) return { term: noArticle(strip(m[1])), def: cap(endDot(strip(m[2]))) };
    }
    if ((m = s.match(/^(.{2,60}?)\s+az\s*,\s*(ami|amely|aki|amik|amelyek|amikor|ahol|amit|amelyet|amiben|amelyben)\b\s*(.+)$/i))) {
      if (okTerm(m[1])) return { term: noArticle(strip(m[1])), def: cap(endDot(strip(m[2] + ' ' + m[3]))) };
    }
    if ((m = s.match(/^(.{2,60}?)\s+az\s+(?:a|az)\s+([^,]{2,50}),\s*(ami|amely|aki|amelyben|amelynek|amelyet|amellyel|ahol|amikor|amit)\b\s*(.+)$/i))) {
      if (okTerm(m[1])) return { term: noArticle(strip(m[1])), def: cap(endDot(strip(m[2] + ', ' + m[3] + ' ' + m[4]))) };
    }
    if ((m = s.match(/^((?:a|az)\s+[^\s,]+(?:\s+[^\s,]+)?)\s+az\s+([^,;:]{6,200}?)\.?$/i)) && okTerm(m[1]) && words(m[2]) >= 3 && !/\s(?:ami|amely|aki|amikor|ahol)\b/i.test(m[2])) return { term: noArticle(strip(m[1])), def: cap(endDot(strip('az ' + m[2]))) };
    if ((m = s.match(/^(.{2,60}?)\s+nem más, mint\s+(.+)$/i)) && okTerm(m[1])) return { term: noArticle(strip(m[1])), def: cap(endDot(strip(m[2]))) };
    if ((m = s.match(/^(.{6,200}?),?\s+(\S+?)-?(?:nak|nek)\s+nevezzük\.?$/i))) {
      var t = strip(m[2]).replace(/á$/, 'a').replace(/é$/, 'e');
      if (okTerm(t)) return { term: t, def: cap(endDot(strip(m[1]))) };
    }
    return null;
  }

  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function numWrong(numStr) {
    var dec = /[.,]/.test(numStr), n = parseFloat(numStr.replace(',', '.')), out = [], h = hash(numStr), cand;
    if (isNaN(n)) return [];
    if (!dec && n >= 1000 && n <= 2100) {
      var offs = [-50, -25, -10, -3, 2, 7, 12, 30], o2 = [];
      for (var i = 0; i < offs.length; i++) o2.push(offs[(i + h) % offs.length]);
      cand = o2.map(function (d) { return n + d; }).filter(function (y) { return y > 0 && y <= 2100; });
    } else if (!dec) cand = [n * 2, Math.round(n / 2), n + 10, n * 10, n + 1].filter(function (x) { return x > 0; });
    else cand = [n * 10, n / 10, n + 1, n * 2];
    cand.forEach(function (x) {
      var t = dec ? S.fmtNum(Math.round(x * 1000) / 1000, null, 'raw') : String(x);
      if (t !== numStr && out.indexOf(t) < 0 && out.length < 3) out.push(t);
    });
    return out;
  }

  /* Rossz válaszok egy listából: a hosszban leghasonlóbbak, ismétlés nélkül. */
  function pickWrong(right, pool, n) {
    var rk = key(right), seen = {}; seen[rk] = 1;
    return pool.filter(function (x) { var k = key(x); if (!k || seen[k]) return false; seen[k] = 1; return true; })
      .sort(function (a, b) { return Math.abs(a.length - right.length) - Math.abs(b.length - right.length) || (hash(a + right) % 7) - (hash(b + right) % 7); })
      .slice(0, n || 3);
  }

  S.jkParse = function (text, opt) {
    opt = opt || {};
    var lines = String(text || '').replace(/\r\n?/g, '\n').replace(/\t/g, ' ').split('\n');
    var cards = [], used = {}, lists = [], defs = [], kws = [], i, j;
    function add(c) {
      var k = c.type + '|' + key(c.q);
      if (used[k] || !strip(c.a) || !strip(c.q)) return null;
      used[k] = 1; c.id = 'c' + cards.length; c.wrong = c.wrong || []; cards.push(c); return c;
    }
    /* 1) felsorolások fejléccel */
    var header = {};
    for (i = 0; i < lines.length; i++) {
      var h = trim(lines[i]);
      if (!/:$/.test(h) || BUL.test(lines[i]) || h.length > 90) continue;
      var items = [];
      for (j = i + 1; j < lines.length && BUL.test(lines[j]); j++) {
        var it = trim(lines[j].replace(BUL, '')), d = defOf(it);
        items.push(endDot(strip(d ? d.term : it.split(/\s[–—-]\s|:\s/)[0])));
      }
      items = items.filter(function (x) { return x && x.length <= 80; });
      if (items.length >= 2) {
        header[i] = 1;
        var topic = endDot(strip(h.replace(/:$/, '')));
        lists.push(add({ type: 'list', q: 'Sorold fel: ' + topic + '! (' + items.length + ' elem)', a: joinList(items), items: items, src: h }));
      }
    }
    /* 2) soronként: fogalmak, beágyazott felsorolások; 3) mondatonként: kiemelések és számok */
    for (i = 0; i < lines.length; i++) {
      var raw = lines[i], line = trim(raw);
      if (!line || header[i]) continue;
      var body = trim(raw.replace(BUL, '')), m = body.match(/^(.+?):\s+(.+)$/), inl = m && okTerm(m[1]) && inlineItems(m[2]);
      if (inl) {
        lists.push(add({ type: 'list', q: 'Sorold fel: ' + noArticle(strip(m[1])) + '! (' + inl.length + ' elem)', a: joinList(inl), items: inl, src: body }));
      } else {
        var df = defOf(body) || (sentences(body).length > 1 ? defOf(sentences(body)[0]) : null);
        if (df) {
          var c = add({ type: 'def', q: 'Mi ' + art(df.term) + ' **' + df.term + '**?', a: df.def, term: df.term, src: body });
          if (c) defs.push(c);
        }
      }
      sentences(body).forEach(function (sn) {
        var plain = strip(sn);
        if (words(plain) < 4) return;
        var bolds = sn.match(/\*\*([^*]{1,60})\*\*/g) || [];
        bolds.forEach(function (b, bi) {
          var kw = b.slice(2, -2).trim(), n = -1;
          var q = sn.replace(/\*\*([^*]{1,60})\*\*/g, function (all, inner) { n++; return n === bi ? '_____' : inner; });
          var c2 = add({ type: 'cloze', q: 'Egészítsd ki: „' + trim(q) + '”', a: kw, src: plain });
          if (c2) kws.push(c2);
        });
        if (bolds.length) return;
        var nm = plain.match(/(^|[^\d.,])(1\d{3}|20\d{2})(?![\d])/) || plain.match(/(^|[^\d.,\w])(\d+(?:,\d+)?)(?=\s*(?:%|°|[a-zA-Záéíóöőúüű]))/);
        if (!nm || (body !== plain && false)) return;
        var num = nm[2], idx = plain.indexOf(nm[0]) + nm[1].length;
        if (idx <= 1 && BUL.test(raw)) return;
        var qn = plain.slice(0, idx) + '_____' + plain.slice(idx + num.length);
        add({ type: 'num', q: 'Egészítsd ki: „' + qn + '”', a: num, wrong: numWrong(num), src: plain });
      });
    }
    lists = lists.filter(Boolean);
    /* fordított fogalomkártyák (egyetemi szinten alapból bekapcsolva) */
    if (opt.reverse) defs.slice().forEach(function (d) {
      add({ type: 'rev', q: 'Melyik fogalomra illik ez a meghatározás? „' + d.a + '”', a: d.term, src: d.src });
    });
    /* rossz válaszok */
    var defA = defs.map(function (c) { return c.a; }), terms = defs.map(function (c) { return c.term; }), kwA = kws.map(function (c) { return c.a; });
    cards.forEach(function (c) {
      if (c.type === 'def') c.wrong = pickWrong(c.a, defA);
      else if (c.type === 'rev') c.wrong = pickWrong(c.a, terms.concat(kwA));
      else if (c.type === 'cloze') c.wrong = pickWrong(c.a, kwA.concat(terms));
      else if (c.type === 'list') {
        var other = lists.filter(function (l) { return l !== c; }).map(function (l) { return l.a; });
        var variants = [];
        if (c.items.length >= 3) for (var k = c.items.length - 1; k >= 0 && variants.length < 3; k--) variants.push(joinList(c.items.filter(function (x, xi) { return xi !== k; })));
        c.wrong = pickWrong(c.a, other, 2).concat(variants).slice(0, 3);
        if (c.wrong.length < 3) c.wrong = c.wrong.concat(pickWrong(c.a, variants.concat(other), 3)).filter(function (x, xi, arr) { return arr.indexOf(x) === xi; }).slice(0, 3);
      }
      delete c.items;
    });
    return cards.slice(0, 300);
  };
  S.jkToItem = function (c) {
    var wrong = (c.wrong || []).map(strip).filter(function (w) { return w && key(w) !== key(c.a); });
    if (!wrong.length) return null;
    return { q: c.q, options: [strip(c.a)].concat(wrong.slice(0, 3)), answer: 0, explain: c.src && strip(c.src) !== strip(c.a) ? 'A jegyzetedből: „' + strip(c.src).slice(0, 400) + '”' : '' };
  };

  if (typeof document === 'undefined' || !S.addRoute) return;

  /* ================= Felület ================= */
  var TYPES = { def: ['📘', 'Fogalom'], rev: ['🔁', 'Fordított'], list: ['📋', 'Felsorolás'], num: ['🔢', 'Szám/évszám'], cloze: ['✍️', 'Kiemelés'] };
  var EXAMPLE = 'A fotoszintézis az a folyamat, amelyben a növények fény segítségével szőlőcukrot állítanak elő.\n' +
    'Klorofill: a levelek zöld színanyaga, amely elnyeli a fényt.\n' +
    'A fotoszintézishez szükséges:\n- szén-dioxid\n- víz\n- fény\n- klorofill\n' +
    'A sejtlégzés során a sejtek **oxigén** segítségével bontják le a szőlőcukrot.\n' +
    'Az 1848. március 15-i forradalom Pesten tört ki.';
  function draft() { return S.store.get('jegyzetkartya.vazlat', null); }
  function saveDraft(d) { S.store.set('jegyzetkartya.vazlat', d); }
  function uni() { return S.level === 'egyetem'; }

  function decks() { return S.store.get('sajat.paklik', []); }
  function saveDeck(deck) {
    if (S.sajatUpsert) return S.sajatUpsert(deck);
    var d = decks().filter(function (x) { return x.id !== deck.id; }); d.unshift(deck); S.store.set('sajat.paklik', d); return deck;
  }

  function start(main) {
    var notes = S.store.get('notes', {}), nk = Object.keys(notes).filter(function (k) { return notes[k] && trim(notes[k].text); })
      .sort(function (a, b) { return (notes[b].date || '').localeCompare(notes[a].date || ''); });
    var dr = draft();
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/jegyzetek">Jegyzeteim</a><span>›</span><span>' + S.t('Jegyzetből kártya') + '</span></nav>' +
      '<h1>' + S.t('🪄 Jegyzetből kártya') + '</h1><p class="lead">' + (uni()
        ? 'A jegyzeteidből a program fogalomkártyákat, felsorolós és kitöltős kérdéseket javasol (definíciós minták, felsorolások, számadatok, **kiemelések**). Átnézed, javítod, és a saját paklid lesz belőle – okos ismétléssel.'
        : 'Írd vagy másold be a jegyzetedet, és a program kártyákat készít belőle. Te átnézed, kijavítod, aztán tanulhatsz velük!') + '</p>' +
      (dr && dr.cards && dr.cards.length ? '<p class="note">📝 Van egy félbehagyott, ' + dr.cards.length + ' kártyás javaslatod. <button type="button" class="btn sm primary" id="jk-resume">Folytatom</button> <button type="button" class="btn sm" id="jk-drop">Elvetem</button></p>' : '') +
      '<div class="jk-src">' +
      '<section class="card pad"><h2>📝 A jegyzeteid (' + nk.length + ')</h2>' + (nk.length
        ? '<p class="muted">' + S.t('Jelöld be, melyikből készüljenek kártyák.') + '</p><div class="jk-notes">' + nk.map(function (k) {
          var n = notes[k];
          return '<label class="jk-note"><input type="checkbox" value="' + esc(k) + '" checked><span><b>' + (n.icon || '📝') + ' ' + esc(n.title || k) + '</b><small class="muted">' + esc(trim(n.text).slice(0, 110)) + (trim(n.text).length > 110 ? '…' : '') + '</small></span></label>';
        }).join('') + '</div>'
        : '<p class="muted">' + S.t('Még nincs jegyzeted. A leckék tetején a „📝 Jegyzet” gombbal írhatsz – vagy illessz be szöveget ide mellé.') + '</p>') + '</section>' +
      '<section class="card pad"><h2>' + S.t('📋 Beillesztett szöveg') + '</h2><textarea id="jk-text" rows="9" placeholder="Pl.:\nKlorofill: a levelek zöld színanyaga.\nA honfoglalás 895 körül történt.\nA Naprendszer kőzetbolygói: Merkúr, Vénusz, Föld és Mars."></textarea>' +
      '<p class="row" style="gap:6px;flex-wrap:wrap"><button type="button" class="btn sm" id="jk-ex">' + S.t('💡 Példaszöveg') + '</button></p></section></div>' +
      '<details class="card pad jk-help"><summary>' + S.t('❓ Milyen jegyzetből lesz jó kártya?') + '</summary><ul>' +
      '<li><b>' + S.t('Fogalom: magyarázat') + '</b> ' + S.t('– „Klorofill: a levelek zöld színanyaga”, „Erő = tömeg · gyorsulás”, „Hasonlat – két dolog összevetése”.') + '</li>' +
      '<li><b>' + S.t('„X az, ami…”') + '</b> ' + S.t('– „A fotoszintézis az a folyamat, amelyben…”, „…-nak nevezzük”.') + '</li>' +
      '<li><b>' + S.t('Felsorolás') + '</b> ' + S.t('– egy sor kettősponttal a végén, alatta pontokba szedve (- vagy 1.), vagy „X: a, b és c”.') + '</li>' +
      '<li><b>' + S.t('Évszám, szám') + '</b> ' + S.t('– a mondatból kitöltős kártya lesz: „A honfoglalás _____ körül történt.”') + '</li>' +
      '<li><b>' + S.t('**Kiemelés**') + '</b> ' + S.t('– a két csillag közé tett szót kell majd kitalálni.') + '</li></ul></details>' +
      '<p class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><label class="jk-rev"><input type="checkbox" id="jk-rev"' + (uni() ? ' checked' : '') + '> ' + S.t('🔁 Fordított kártyák is (meghatározásból a fogalom)') + '</label>' +
      '<button type="button" class="btn primary jk-go" id="jk-go">' + S.t('✨ Kártyák készítése') + '</button></p><p id="jk-msg" class="muted" role="status"></p>' +
      (decks().length ? '<p class="muted">' + S.t('A kész paklijaid a') + ' <a href="#/sajat">' + S.t('✏️ Saját kérdések') + '</a> ' + S.t('oldalon vannak.') + '</p>' : '');
    var ta = main.querySelector('#jk-text');
    main.querySelector('#jk-ex').addEventListener('click', function () { ta.value = EXAMPLE; ta.focus(); });
    var rs = main.querySelector('#jk-resume'); if (rs) rs.addEventListener('click', function () { review(main, draft()); });
    var dp = main.querySelector('#jk-drop'); if (dp) dp.addEventListener('click', function () { saveDraft(null); start(main); });
    main.querySelector('#jk-go').addEventListener('click', function () {
      var parts = [].slice.call(main.querySelectorAll('.jk-note input:checked')).map(function (cb) { return notes[cb.value].text; });
      if (trim(ta.value)) parts.push(ta.value);
      var txt = parts.join('\n\n');
      if (!trim(txt)) { main.querySelector('#jk-msg').textContent = 'Írj be vagy válassz ki legalább egy jegyzetet!'; return; }
      var cards = S.jkParse(txt, { reverse: main.querySelector('#jk-rev').checked });
      if (!cards.length) { main.querySelector('#jk-msg').innerHTML = '🤔 Ebből a szövegből nem találtam kártyát. Próbáld „Fogalom: magyarázat” formában, vagy tegyél **csillagok** közé fontos szavakat. Kézzel is hozzáadhatsz kártyát: <button type="button" class="btn sm" id="jk-empty">' + S.t('➕ Üres pakli') + '</button>'; main.querySelector('#jk-empty').addEventListener('click', function () { var d = { title: 'Jegyzetkártyák', cards: [] }; saveDraft(d); review(main, d); }); return; }
      var first = nk.filter(function (k) { return main.querySelector('.jk-note input[value="' + k.replace(/"/g, '\\"') + '"]:checked'); })[0];
      var d = { title: (first && notes[first].title ? notes[first].title + ' – ' : '') + 'jegyzetkártyák', cards: cards };
      saveDraft(d); review(main, d);
    });
    return true;
  }

  function review(main, d) {
    var cards = d.cards;
    var ready = cards.filter(function (c) { return S.jkToItem(c); }).length;
    var counts = {}; cards.forEach(function (c) { counts[c.type] = (counts[c.type] || 0) + 1; });
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/jegyzetkartya">' + S.t('Jegyzetből kártya') + '</a><span>›</span><span>' + S.t('Átnézés') + '</span></nav>' +
      '<h1>' + S.t('👀 Nézd át a kártyákat') + '</h1><p class="lead">' + cards.length + ' javaslat. Javítsd ki, ami nem jó, töröld, ami felesleges. A <b>' + S.t('rossz válaszok') + '</b> ' + S.t('a teszthez kellenek (a „|” jel választja el őket).') + '</p>' +
      '<div class="chips">' + Object.keys(TYPES).filter(function (t) { return counts[t]; }).map(function (t) { return '<span class="chip">' + TYPES[t][0] + ' ' + TYPES[t][1] + ': ' + counts[t] + '</span>'; }).join('') + '</div>' +
      '<div class="jk-list">' + cards.map(function (c, i) {
        var ok = !!S.jkToItem(c), ty = TYPES[c.type] || TYPES.def;
        return '<div class="card pad jk-card' + (ok ? '' : ' warn') + '" data-i="' + i + '"><div class="jk-chead"><span class="jk-badge">' + ty[0] + ' ' + ty[1] + '</span><span class="muted">' + (i + 1) + '.</span>' +
          '<button type="button" class="btn sm jk-del" data-del="' + i + '" aria-label="' + S.esc(S.t('Kártya törlése')) + '">' + S.t('🗑 Törlés') + '</button></div>' +
          '<label class="jk-f"><span>' + S.t('Kérdés (eleje)') + '</span><textarea rows="2" data-f="q">' + esc(c.q) + '</textarea></label>' +
          '<label class="jk-f"><span>' + S.t('✓ Helyes válasz (hátoldal)') + '</span><textarea rows="2" data-f="a">' + esc(c.a) + '</textarea></label>' +
          '<label class="jk-f"><span>' + S.t('✗ Rossz válaszok') + '</span><input data-f="wrong" value="' + esc((c.wrong || []).join(' | ')) + '" placeholder="' + S.esc(S.t('rossz 1 | rossz 2 | rossz 3')) + '"></label>' +
          (ok ? '' : '<p class="jk-warnmsg">' + S.t('⚠️ Írj legalább egy rossz választ, különben ez a kártya nem kerül a paklibba.') + '</p>') + '</div>';
      }).join('') + '</div>' +
      '<p><button type="button" class="btn" id="jk-add">' + S.t('➕ Saját kártya hozzáadása') + '</button></p>' +
      '<div class="card pad jk-save"><label class="jk-f"><span>A pakli neve</span><input id="jk-title" value="' + esc(d.title || 'Jegyzetkártyák') + '"></label>' +
      '<p class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" id="jk-save">💾 Mentés saját pakliba (' + ready + ' kártya)</button><button type="button" class="btn" id="jk-back">' + S.t('← Vissza a szöveghez') + '</button></p></div>';
    function sync() {
      main.querySelectorAll('.jk-card').forEach(function (el) {
        var c = cards[+el.dataset.i];
        c.q = el.querySelector('[data-f=q]').value; c.a = el.querySelector('[data-f=a]').value;
        c.wrong = el.querySelector('[data-f=wrong]').value.split('|').map(trim).filter(Boolean);
      });
      d.title = main.querySelector('#jk-title').value; saveDraft(d);
    }
    main.querySelector('.jk-list').addEventListener('change', function () { sync(); });
    main.querySelector('#jk-title').addEventListener('change', sync);
    main.querySelectorAll('[data-del]').forEach(function (b) { b.addEventListener('click', function () { sync(); cards.splice(+b.dataset.del, 1); saveDraft(d); review(main, d); }); });
    main.querySelector('#jk-add').addEventListener('click', function () { sync(); cards.push({ id: 'u' + Date.now(), type: 'def', q: '', a: '', wrong: [] }); saveDraft(d); review(main, d); var l = main.querySelectorAll('.jk-card'); if (l.length) { l[l.length - 1].scrollIntoView({ block: 'center' }); l[l.length - 1].querySelector('textarea').focus(); } });
    main.querySelector('#jk-back').addEventListener('click', function () { sync(); start(main); });
    main.querySelector('#jk-save').addEventListener('click', function () {
      sync();
      var items = cards.map(S.jkToItem).filter(Boolean);
      if (!items.length) { alert('Nincs menthető kártya: mindegyikhez kell helyes és legalább egy rossz válasz.'); return; }
      var deck = saveDeck({ id: 'p' + Date.now().toString(36), title: trim(d.title) || 'Jegyzetkártyák', items: items }) || {};
      saveDraft(null);
      saved(main, deck.id ? deck : decks()[0], cards.length - items.length);
    });
    return true;
  }

  function saved(main, deck, skipped) {
    main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/jegyzetkartya">' + S.t('Jegyzetből kártya') + '</a><span>›</span><span>' + S.t('Kész') + '</span></nav>' +
      '<div class="card pad jk-done"><div class="jk-big">🎉</div><h1>' + S.t('Elkészült a paklid!') + '</h1><p class="lead"><b>' + esc(deck.title) + '</b> – ' + deck.items.length + ' kártya' + (skipped ? ' (' + skipped + ' kártya rossz válasz nélkül kimaradt)' : '') + '.</p>' +
      '<p class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn primary" href="#/jegyzetkartya/tanul/' + esc(deck.id) + '">' + S.t('🃏 Tanulás kártyákkal') + '</a><a class="btn" href="#/sajat/' + esc(deck.id) + '">' + S.t('▶ Teszt és szerkesztés') + '</a><a class="btn" href="#/jegyzetkartya">' + S.t('➕ Új pakli') + '</a></p>' +
      '<p class="muted">' + S.t('Kártya módban a „Nem tudtam” gombra a kártya bekerül az') + ' <a href="#/ismetles">' + S.t('🔁 okos ismétlésbe') + '</a>' + S.t(', és a program a megfelelő napon újra elődobja.') + '</p></div>';
    return true;
  }

  /* Kártya mód okos ismétléssel */
  function learn(main, deck) {
    var order = S.shuffle(deck.items.map(function (q, i) { return { q: q, i: i }; })), pos = 0, flipped = false, know = 0, miss = 0;
    var meta = { label: '🪄 ' + deck.title, href: '#/sajat/' + deck.id };
    function paint() {
      if (pos >= order.length) {
        main.innerHTML = '<div class="card pad jk-done"><div class="jk-big">' + (miss ? '💪' : '🏆') + '</div><h2>' + S.t('Végére értél!') + '</h2><p class="lead">✅ ' + know + ' tudtam · 🔁 ' + miss + ' ismétlésre vár</p>' +
          '<p class="row" style="gap:8px;justify-content:center;flex-wrap:wrap"><button type="button" class="btn primary" id="jk-again">' + S.t('🔁 Újra') + '</button><a class="btn" href="#/sajat/' + esc(deck.id) + '">' + S.t('▶ Teszt') + '</a>' + (miss ? '<a class="btn" href="#/ismetles">' + S.t('🔁 Okos ismétlés') + '</a>' : '') + '</p></div>';
        main.querySelector('#jk-again').addEventListener('click', function () { learn(main, deck); });
        return;
      }
      var x = order[pos], q = x.q;
      main.innerHTML = '<nav class="crumbs"><a href="#/">' + S.t('Kezdőlap') + '</a><span>›</span><a href="#/sajat/' + esc(deck.id) + '">' + esc(deck.title) + '</a><span>›</span><span>' + S.t('Kártyák') + '</span></nav>' +
        '<div class="jk-prog"><i style="width:' + Math.round(pos / order.length * 100) + '%"></i></div><p class="muted">' + (pos + 1) + ' / ' + order.length + ' · koppints a kártyára a megfordításhoz</p>' +
        '<button type="button" class="card jk-flash' + (flipped ? ' back' : '') + '" id="jk-flip">' + (flipped ? '<b>' + S.inline(q.options[q.answer]) + '</b>' + (q.explain ? '<small>' + esc(q.explain) + '</small>' : '') : '<span>' + S.inline(q.q) + '</span>') + '</button>' +
        (flipped ? '<p class="row jk-judge"><button type="button" class="btn jk-no" id="jk-no">' + S.t('🔁 Nem tudtam') + '</button><button type="button" class="btn primary" id="jk-yes">' + S.t('✅ Tudtam') + '</button></p>'
          : '<p class="row jk-judge"><button type="button" class="btn primary" id="jk-show">' + S.t('👀 Megfordítom') + '</button></p>');
      main.querySelector('#jk-flip').addEventListener('click', function () { flipped = !flipped; paint(); });
      var sh = main.querySelector('#jk-show'); if (sh) sh.addEventListener('click', function () { flipped = true; paint(); });
      function judge(ok) {
        if (S.srsRecord) S.srsRecord(Object.assign({ id: 'sajat-' + deck.id + '-' + x.i }, q), ok, meta);
        if (ok) know++; else miss++;
        pos++; flipped = false; paint();
      }
      var y = main.querySelector('#jk-yes'); if (y) y.addEventListener('click', function () { judge(true); });
      var n = main.querySelector('#jk-no'); if (n) n.addEventListener('click', function () { judge(false); });
    }
    paint();
    return true;
  }

  S.addRoute('jegyzetkartya', { title: 'Jegyzetből kártya', nav: '', page: function (main, rest) {
    if (rest[0] === 'tanul') {
      var deck = decks().filter(function (x) { return x.id === rest[1]; })[0];
      if (!deck || !deck.items.length) return false;
      return learn(main, deck);
    }
    return start(main);
  } });
})();
