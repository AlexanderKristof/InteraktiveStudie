/* Zene – hangszer-alapok, ritmus, hallásfejlesztés, kottaolvasás, hangszerismeret.
 * Az „Ének-zene” tantárgy (data/tantargyak/enek-zene.js) gyakorló párja; a leckékben lévő
 * 'zongora' widget (js/widgets.js) mellett ez egy önálló, nagyobb eszköztár.
 *   Oldal:  #/zene  ·  #/zene/zongora · #/zene/ritmus · #/zene/hallas · #/zene/kotta · #/zene/hangszerek
 * Hang: Web Audio API szintézis, csak felhasználói kattintásra; a 🔇 némítás megjegyződik.
 * Tárolás: 'zene' → { zongora, ritmus, hallas, kotta, hangszer } (legjobb pontszámok),
 *          'zene.nema' → true|false, 'zene.tempo' → szám (BPM) */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;

  /* ================= alapok ================= */
  var NOTE = ['C', 'Cisz', 'D', 'Disz', 'E', 'F', 'Fisz', 'G', 'Gisz', 'A', 'B', 'H'];
  var ALT = { 1: 'Desz', 3: 'Esz', 6: 'Gesz', 8: 'Asz', 10: 'Aisz' };
  var SOLMI = { 0: 'dó', 2: 'ré', 4: 'mi', 5: 'fá', 7: 'szó', 9: 'lá', 11: 'ti' };
  var BLACK = [1, 3, 6, 8, 10];
  var SUPN = { 1: '¹', 2: '²', 3: '³', 4: '⁴' };
  function uni() { return S.level === 'egyetem'; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function nf(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  /* Magyar oktávjelölés: C2 = nagy C, C3 = kis c, C4 = c¹ (egyvonalas c), C5 = c² … */
  function octName(m) {
    var pc = m % 12, o = Math.floor(m / 12) - 1, n = NOTE[pc];
    if (o <= 1) return 'kontra ' + n;
    if (o === 2) return 'nagy ' + n;
    if (o === 3) return 'kis ' + n.toLowerCase();
    return n.toLowerCase() + (SUPN[o - 3] || '');
  }
  function noteLabel(m) { var pc = m % 12; return NOTE[pc] + (ALT[pc] && pc !== 10 ? ' / ' + ALT[pc] : (pc === 10 ? ' (Aisz)' : '')); }
  function best(key, v) {
    var all = S.store.get('zene', {}) || {};
    if (v != null && v > (all[key] || 0)) { all[key] = v; S.store.set('zene', all); }
    return all[key] || 0;
  }

  /* ================= hang (Web Audio) ================= */
  var AC = null, OUT = null, NOISE = null;
  function nema() { return !!S.store.get('zene.nema', false); }
  function ctx() {
    if (nema()) return null;
    try {
      if (!AC) {
        var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        AC = new C(); OUT = AC.createGain(); OUT.gain.value = 0.7;
        var comp = AC.createDynamicsCompressor(); OUT.connect(comp); comp.connect(AC.destination);
      }
      if (AC.state === 'suspended') AC.resume();
      return AC;
    } catch (e) { return null; }
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function noiseBuf(c) {
    if (!NOISE) { var n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; NOISE = b; }
    return NOISE;
  }
  /* Karplus–Strong pengetett húr */
  function ksBuf(c, f, len, damp) {
    var sr = c.sampleRate, n = Math.floor(sr * len), b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
    var N = Math.max(2, Math.round(sr / f - 0.5)), i;
    for (i = 0; i < N && i < n; i++) d[i] = Math.random() * 2 - 1;
    for (i = N; i < n; i++) d[i] = damp * 0.5 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
    return b;
  }
  /* kind: zongora | orgona | vonos | fuvola | klarinet | oboa | rez | pengeto | cimbalom | xilofon | ustdob | kisdob | cintanyer | kopp | metro */
  function play(kind, m, when, dur, vol) {
    var c = ctx(); if (!c) return;
    var t = c.currentTime + 0.03 + (when || 0); dur = dur || 0.8; vol = vol == null ? 0.32 : vol;
    var f = hz(m), g = c.createGain(); g.connect(OUT); g.gain.setValueAtTime(0.0001, t);
    var end = t + dur + 0.7;
    function osc(type, fr, gv, dest) { var o = c.createOscillator(); o.type = type; o.frequency.value = fr; var gg = c.createGain(); gg.gain.value = gv; o.connect(gg); gg.connect(dest || g); o.start(t); o.stop(end); return o; }
    function adsr(a, d, s, r) {
      var sv = Math.max(vol * s, 0.0001);
      g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(sv, t + a + d);
      g.gain.setValueAtTime(sv, t + Math.max(dur, a + d)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + d) + r);
    }
    function perc(a, decay) { g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + decay); }
    function vib(o, rate, depth) { var l = c.createOscillator(), lg = c.createGain(); l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency); l.start(t + 0.15); l.stop(end); }
    function filt(type, fr, q, dest) { var b = c.createBiquadFilter(); b.type = type; b.frequency.value = fr; if (q) b.Q.value = q; b.connect(dest || g); return b; }
    function noise(dest, len) { var s = c.createBufferSource(); s.buffer = noiseBuf(c); s.connect(dest); s.start(t); s.stop(t + (len || dur) + 0.05); }
    function buf(b) { var s = c.createBufferSource(); s.buffer = b; s.connect(g); s.start(t); }
    var o, lp;
    switch (kind) {
      case 'orgona': [1, 2, 3, 4, 8].forEach(function (h, i) { osc('sine', f * h, [0.6, 0.45, 0.25, 0.2, 0.1][i]); }); adsr(0.04, 0.05, 0.95, 0.15); break;
      case 'vonos': lp = filt('lowpass', Math.min(3200, f * 8), 0.8); o = osc('sawtooth', f, 0.8, lp); osc('sawtooth', f * 1.003, 0.4, lp); vib(o, 5.5, f * 0.006); adsr(0.14, 0.2, 0.8, 0.3); break;
      case 'fuvola':
        o = osc('sine', f, 1); osc('triangle', f * 2, 0.07); vib(o, 5, f * 0.004);
        var nb = c.createBiquadFilter(); nb.type = 'bandpass'; nb.frequency.value = f * 2; nb.Q.value = 4; var ng = c.createGain(); ng.gain.value = 0.25; nb.connect(ng); ng.connect(g); noise(nb);
        adsr(0.08, 0.1, 0.85, 0.18); break;
      case 'klarinet': lp = filt('lowpass', Math.min(4000, f * 5), 1); osc('square', f, 0.6, lp); adsr(0.05, 0.1, 0.85, 0.12); break;
      case 'oboa': lp = filt('lowpass', 3500, 1); var hp = filt('highpass', Math.max(500, f * 1.5), 2, lp); osc('sawtooth', f, 1, hp); osc('square', f, 0.3, hp); adsr(0.04, 0.1, 0.85, 0.1); break;
      case 'rez':
        lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.connect(g);
        lp.frequency.setValueAtTime(f * 1.2, t); lp.frequency.exponentialRampToValueAtTime(Math.min(f * 8, 9000), t + 0.12); lp.frequency.exponentialRampToValueAtTime(Math.min(f * 4, 6000), t + 0.45);
        osc('sawtooth', f, 1, lp); adsr(0.05, 0.15, 0.75, 0.15); break;
      case 'pengeto': g.gain.setValueAtTime(vol * 1.6, t); buf(ksBuf(c, f, dur + 1.2, 0.996)); g.gain.setValueAtTime(vol * 1.6, t + dur + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.2); break;
      case 'cimbalom': g.gain.setValueAtTime(vol * 1.4, t); buf(ksBuf(c, f, dur + 1.5, 0.998)); g.gain.setValueAtTime(vol * 1.4, t + dur + 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.5); break;
      case 'xilofon': osc('sine', f, 1); osc('sine', f * 3.93, 0.25); osc('sine', f * 9.3, 0.06); perc(0.004, 0.45); break;
      case 'ustdob':
        o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.12, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); o.connect(g); o.start(t); o.stop(t + 2.2);
        noise(filt('lowpass', 400), 0.15); vol *= 1.6; perc(0.006, 1.8); break;
      case 'kisdob': noise(filt('highpass', 1800), 0.3); osc('triangle', 190, 0.6); vol *= 1.2; perc(0.002, 0.2); break;
      case 'cintanyer': noise(filt('highpass', 5500), 2); osc('square', 3200, 0.04); vol *= 0.9; perc(0.003, 1.7); break;
      case 'kopp': lp = filt('bandpass', 1900, 3); osc('square', 950, 1, lp); vol *= 1.4; perc(0.002, 0.06); break;
      case 'metro': osc('sine', f, 1); perc(0.002, 0.05); break;
      default: /* zongora */
        osc('triangle', f, 0.8); osc('sine', f * 2, 0.22); osc('sine', f * 3, 0.07);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
    }
  }

  /* Időzítők: oldalváltáskor (vagy új feladatnál) minden leáll. */
  var TIMERS = [], STOPPERS = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); TIMERS.push(id); return id; }
  function stopAll() {
    TIMERS.forEach(clearTimeout); TIMERS = [];
    STOPPERS.forEach(function (f) { try { f(); } catch (e) { /* */ } }); STOPPERS = [];
  }
  if (window.addEventListener) window.addEventListener('hashchange', stopAll);

  /* ================= közös UI ================= */
  function crumbs(cur) {
    return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (cur ? S.t('<a href="#/zene">Zene</a><span>›</span><span>') + esc(cur) + '</span>' : S.t('<span>Zene</span>')) + '</nav>';
  }
  function muteBtn() { return '<button type="button" class="btn sm zn-mute" data-zn="mute" aria-pressed="' + (nema() ? 'true' : 'false') + '">' + (nema() ? S.t('🔇 Hang: némítva') : '🔊 Hang: be') + '</button>'; }
  function bindMute(main) {
    main.querySelectorAll('[data-zn="mute"]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = !nema(); S.store.set('zene.nema', v);
        if (v && AC && AC.suspend) { try { AC.suspend(); } catch (e) { /* */ } }
        main.querySelectorAll('[data-zn="mute"]').forEach(function (x) { x.textContent = v ? S.t('🔇 Hang: némítva') : '🔊 Hang: be'; x.setAttribute('aria-pressed', v ? 'true' : 'false'); });
      });
    });
  }
  function head(main, cur, icon, title, lead) {
    main.innerHTML = crumbs(cur) +
      '<div class="zn-head"><h1>' + icon + ' ' + esc(title) + '</h1>' + muteBtn() + '</div>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '') + '<div data-zn="body"></div>' +
      S.t('<p class="zn-foot"><a class="btn" href="#/zene">← Vissza a Zene eszköztárhoz</a> <a class="btn" href="#/tantargy/enek-zene">🎵 Ének-zene leckék</a></p>');
    bindMute(main);
    return main.querySelector('[data-zn="body"]');
  }
  function seg(name, items, cur) {
    return '<div class="seg zn-seg" data-seg="' + name + '">' + items.map(function (x) {
      return '<button type="button" data-v="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '" aria-pressed="' + (x[0] === cur) + '">' + x[1] + '</button>';
    }).join('') + '</div>';
  }
  function onSeg(root, name, fn) {
    var box = root.querySelector('[data-seg="' + name + '"]'); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      fn(b.getAttribute('data-v'));
    });
  }
  function scoreBox(id) { return '<div class="zn-score" id="' + id + '"></div>'; }
  function paintScore(el, pts, key, extra) {
    el.innerHTML = '<span>⭐ <b>' + nf(pts) + S.t('</b> pont</span>') + (extra || '') + S.t('<span class="muted">Legjobb: ') + nf(best(key)) + '</span>';
  }

  /* ================= 1. ZONGORA ================= */
  /* Közkincs dallamok (népdalok, ill. 1827-ben elhunyt szerző műve). Hang: [midi, ütés]. */
  var SONGS = [
    { id: 'boci', title: 'Boci, boci tarka', origin: S.t('magyar gyermekdal (népi, közkincs)'), bpm: 100, phrases: [
      [[60, .5], [64, .5], [60, .5], [64, .5], [67, 1], [67, 1]],
      [[60, .5], [64, .5], [60, .5], [64, .5], [67, 1], [67, 1]],
      [[72, .5], [71, .5], [69, .5], [67, .5], [65, 1], [69, 1]],
      [[67, .5], [65, .5], [64, .5], [62, .5], [60, 1], [60, 1]]] },
    { id: 'csillag', title: 'Ah, vous dirai-je, maman („Ragyogj, kis csillag” dallama)', origin: S.t('francia népdal a 18. századból (közkincs)'), bpm: 96, phrases: [
      [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2]],
      [[65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]],
      [[67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2]],
      [[67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2]],
      [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2]],
      [[65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]]] },
    { id: 'janos', title: S.t('Frère Jacques („János bácsi”) – kánon'), origin: S.t('francia népdal (közkincs)'), bpm: 104, phrases: [
      [[67, 1], [69, 1], [71, 1], [67, 1]], [[67, 1], [69, 1], [71, 1], [67, 1]],
      [[71, 1], [72, 1], [74, 2]], [[71, 1], [72, 1], [74, 2]],
      [[74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1]], [[74, .5], [76, .5], [74, .5], [72, .5], [71, 1], [67, 1]],
      [[67, 1], [62, 1], [67, 2]], [[67, 1], [62, 1], [67, 2]]] },
    { id: 'orom', title: S.t('Örömóda (Beethoven: IX. szimfónia, 1824)'), origin: S.t('Ludwig van Beethoven (1770–1827) – közkincs; ma az Európai Unió himnuszának dallama'), bpm: 108, phrases: [
      [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1], [67, 1], [69, 1], [71, 1], [71, 1.5], [69, .5], [69, 2]],
      [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1], [67, 1], [69, 1], [71, 1], [69, 1.5], [67, .5], [67, 2]],
      [[69, 1], [69, 1], [71, 1], [67, 1], [69, 1], [71, .5], [72, .5], [71, 1], [67, 1], [69, 1], [71, .5], [72, .5], [71, 1], [69, 1], [67, 1], [69, 1], [62, 2]],
      [[71, 1], [71, 1], [72, 1], [74, 1], [74, 1], [72, 1], [71, 1], [69, 1], [67, 1], [67, 1], [69, 1], [71, 1], [69, 1.5], [67, .5], [67, 2]]] }
  ];
  var KEYMAP = 'awsedftgzhujkolpé';   /* c¹-től e²-ig; angol billentyűzeten az y is a G-hez tartozik */
  function keyOf(m) { var i = m - 60; return i >= 0 && i < KEYMAP.length ? KEYMAP.charAt(i).toUpperCase() : ''; }

  function pianoHTML(lo, hi, solmi) {
    var whites = [], html = '', i;
    for (i = lo; i <= hi; i++) if (BLACK.indexOf(i % 12) < 0) whites.push(i);
    var w = 100 / whites.length;
    whites.forEach(function (m, k) {
      var pc = m % 12;
      html += '<button type="button" class="zn-key w" data-m="' + m + '" style="left:' + (k * w) + '%;width:' + w + '%" aria-label="' + esc(octName(m)) + '">' +
        '<span class="zn-kb">' + keyOf(m) + '</span>' + (solmi && SOLMI[pc] ? '<small>' + SOLMI[pc] + '</small>' : '') + '<b>' + (uni() ? octName(m) : NOTE[pc]) + '</b></button>';
    });
    for (i = lo; i <= hi; i++) {
      if (BLACK.indexOf(i % 12) < 0) continue;
      var left = whites.indexOf(i - 1);
      html += '<button type="button" class="zn-key b" data-m="' + i + '" style="left:' + ((left + 0.66) * w) + '%;width:' + (w * 0.68) + '%" aria-label="' + esc(noteLabel(i)) + '"><span class="zn-kb">' + keyOf(i) + '</span></button>';
    }
    return '<div class="zn-pwrap"><div class="zn-piano" data-zn="piano">' + html + '</div></div>';
  }
  function flash(root, m, cls, ms) {
    var b = root.querySelector('.zn-key[data-m="' + m + '"]'); if (!b) return;
    b.classList.add(cls || 'down'); later(function () { b.classList.remove(cls || 'down'); }, ms || 260);
  }
  /* Dallam lejátszása + billentyű-kiemelés; visszaadja a hosszát ms-ben */
  function playSeq(root, notes, bpm, inst, onEach) {
    var beat = 60 / bpm, tt = 0;
    notes.forEach(function (n, i) {
      var d = n[1] * beat;
      play(inst, n[0], tt, Math.max(0.25, d * 0.9));
      (function (tm, nn, ii, dd) { later(function () { flash(root, nn[0], 'down', Math.max(180, dd * 900)); if (onEach) onEach(ii, nn); }, tm * 1000 + 30); })(tt, n, i, d);
      tt += d;
    });
    return tt * 1000;
  }

  function toolZongora(main) {
    var body = head(main, S.t('Zongora'), '🎹', S.t('Virtuális zongora'),
      uni() ? S.t('Két oktáv (c¹–c³) egyenlő temperálású hangolással (a¹ = 440 Hz). Játssz egérrel, érintéssel vagy a gép billentyűzetével; a dallamokat frázisonként utánjátszhatod.')
        : S.t('Kattints vagy bökj a billentyűkre! A gépeden az <b>A S D F G H J K</b> sor is zongora. Hallgass meg egy dalt, aztán játszd utána sorról sorra!'));
    var inst = 'zongora', solmi = !uni(), letters = true, hint = !uni();
    body.innerHTML =
      '<div class="card pad zn-card">' +
      '<div class="row zn-row">' + seg('inst', [['zongora', S.t('🎹 Zongora')], ['orgona', '⛪ Orgona'], ['vonos', S.t('🎻 Vonós')], ['fuvola', S.t('🪈 Fuvola')], ['pengeto', S.t('🎸 Pengetős')]], inst) +
      '<label class="zn-chk"><input type="checkbox" data-zn="solmi"' + (solmi ? ' checked' : '') + S.t('> szolmizáció (dó = C)</label></div>') +
      '<div data-zn="kb"></div>' +
      S.t('<div class="zn-display" aria-live="polite"><b data-zn="nm">Nyomj meg egy billentyűt!</b><span data-zn="hz" class="muted"></span></div>') +
      S.t('<p class="muted zn-small">Magyar hangnevek: <b>C D E F G A H</b>. Amit angolul „B”-nek hívnak, az nálunk <b>H</b>; a magyar <b>B</b> a H-nál egy félhanggal mélyebb fekete billentyű (angolul B♭). A keresztes hangok neve <b>-isz</b> végű (Cisz, Fisz), a béseké <b>-esz</b> (Desz, Esz).</p>') +
      '</div>' +
      S.t('<div class="card pad zn-card"><h2>🎶 Dallamok utánjátszása</h2>') +
      '<div class="chips" data-zn="songs">' + SONGS.map(function (s, i) { return '<button type="button" class="chip' + (i ? '' : ' on') + '" data-song="' + i + '">' + esc(s.title.split(' (')[0].split(' –')[0]) + '</button>'; }).join('') + '</div>' +
      '<p class="muted zn-small" data-zn="origin"></p>' +
      S.t('<div class="row zn-row"><button type="button" class="btn" data-zn="listen">▶ Meghallgatom az egészet</button>') +
      S.t('<button type="button" class="btn primary" data-zn="start">🎯 Utánjátszom</button>') +
      S.t('<button type="button" class="btn" data-zn="again" disabled>↻ Sor újra</button>') +
      '<label class="zn-chk"><input type="checkbox" data-zn="hint"' + (hint ? ' checked' : '') + S.t('> súgó (mutatja a következő billentyűt)</label>') +
      S.t('<label class="zn-chk"><input type="checkbox" data-zn="let" checked> hangnevek kiírása</label></div>') +
      '<div class="zn-phr" data-zn="phr"></div><div data-zn="msg" aria-live="polite"></div>' + scoreBox('zn-sc') + '</div>';
    var kbBox = body.querySelector('[data-zn="kb"]');
    function drawKb() { kbBox.innerHTML = pianoHTML(60, 84, solmi); }
    drawKb();
    var song = 0, st = null, pts = 0;
    var msg = body.querySelector('[data-zn="msg"]'), phrEl = body.querySelector('[data-zn="phr"]'), sc = body.querySelector('#zn-sc');
    function showOrigin() { body.querySelector('[data-zn="origin"]').textContent = 'Eredet: ' + SONGS[song].origin + ' · ' + SONGS[song].phrases.length + ' sor'; }
    showOrigin(); paintScore(sc, 0, 'zongora');
    function say(html, cls) { msg.innerHTML = html ? '<div class="w-msg ' + (cls || 'ok') + '">' + html + '</div>' : ''; }
    function hit(m) {
      play(inst, m, 0, inst === 'pengeto' ? 0.6 : 0.7);
      flash(kbBox, m);
      body.querySelector('[data-zn="nm"]').textContent = noteLabel(m) + (SOLMI[m % 12] ? ' · ' + SOLMI[m % 12] : '') + (uni() ? ' · ' + octName(m) : '');
      body.querySelector('[data-zn="hz"]').textContent = uni() ? S.fmtNum(hz(m), 2, 'fix') + ' Hz' : '';
      if (st && st.wait) check(m);
    }
    function paintPhrase() {
      if (!st) { phrEl.innerHTML = ''; return; }
      var ph = SONGS[song].phrases[st.p];
      phrEl.innerHTML = '<div class="zn-dots">' + SONGS[song].phrases.map(function (x, i) { return '<i class="' + (i < st.p ? 'done' : i === st.p ? 'cur' : '') + '"></i>'; }).join('') + '<span class="muted">' + (st.p + 1) + '. sor / ' + SONGS[song].phrases.length + '</span></div>' +
        (letters ? '<div class="zn-notes">' + ph.map(function (n, i) { return '<span class="' + (i < st.i ? 'ok' : i === st.i && st.wait ? 'cur' : '') + '">' + NOTE[n[0] % 12] + '</span>'; }).join('') + '</div>' : '');
      kbBox.querySelectorAll('.zn-key.hint').forEach(function (b) { b.classList.remove('hint'); });
      if (st.wait && hint) { var b = kbBox.querySelector('.zn-key[data-m="' + ph[st.i][0] + '"]'); if (b) b.classList.add('hint'); }
    }
    function playPhrase() {
      if (!st) return;
      st.wait = false; paintPhrase();
      say(S.t('👂 Figyeld meg a ') + (st.p + 1) + '. sort…', 'warn');
      var ms = playSeq(kbBox, SONGS[song].phrases[st.p], SONGS[song].bpm, inst);
      later(function () { if (!st) return; st.wait = true; st.i = 0; st.miss = 0; paintPhrase(); say(S.t('🎹 Most te jössz! Játszd el ugyanezt.'), 'ok'); }, ms + 250);
    }
    function check(m) {
      var ph = SONGS[song].phrases[st.p], want = ph[st.i][0];
      if (m === want) {
        flash(kbBox, m, 'good', 350); pts += 100; st.i++;
        if (st.i >= ph.length) {
          var bonus = st.miss ? 0 : 200; pts += bonus; st.wait = false;
          if (st.p + 1 >= SONGS[song].phrases.length) {
            best('zongora', pts); paintScore(sc, pts, 'zongora');
            say(S.t('🎉 Kész az egész dal! ') + (bonus ? S.t('Hibátlan utolsó sor: +200 pont. ') : '') + S.t('Összesen <b>') + nf(pts) + S.t('</b> pont.'), 'ok');
            st = null; paintPhrase(); body.querySelector('[data-zn="again"]').disabled = true; return;
          }
          say(S.t('✔ Ügyes! ') + (bonus ? S.t('Hibátlan sor: +200 pont.') : '') + S.t(' Jön a következő sor…'), 'ok');
          st.p++; paintScore(sc, pts, 'zongora'); paintPhrase(); later(playPhrase, 1100); return;
        }
      } else {
        flash(kbBox, m, 'bad', 350); st.miss++;
        say(S.t('Nem ez volt') + (st.miss >= 2 ? S.t(' – a következő hang: <b>') + NOTE[want % 12] + '</b>' : '') + S.t('. Próbáld újra!'), 'bad');
        if (st.miss >= 2) flash(kbBox, want, 'hint', 900);
      }
      paintScore(sc, pts, 'zongora'); paintPhrase();
    }
    /* bevitel: egér / érintés / billentyűzet */
    var down = false;
    kbBox.addEventListener('pointerdown', function (e) { var k = e.target.closest('.zn-key'); if (!k) return; e.preventDefault(); down = true; hit(+k.getAttribute('data-m')); });
    kbBox.addEventListener('pointerover', function (e) { if (!down || e.pointerType !== 'mouse' || !(e.buttons & 1)) return; var k = e.target.closest('.zn-key'); if (k) hit(+k.getAttribute('data-m')); });
    function up() { down = false; }
    document.addEventListener('pointerup', up);
    kbBox.addEventListener('keydown', function (e) { var k = e.target.closest('.zn-key'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hit(+k.getAttribute('data-m')); } });
    function onKey(e) {
      if (!document.body.contains(kbBox)) { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerup', up); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target.closest && e.target.closest('input[type=text], input[type=search], textarea, select')) return;
      var key = (e.key || '').toLowerCase(); if (key === 'y') key = 'z';
      var i = KEYMAP.indexOf(key); if (i >= 0 && key.length === 1) { e.preventDefault(); hit(60 + i); }
    }
    document.addEventListener('keydown', onKey);
    onSeg(body, 'inst', function (v) { inst = v; });
    body.querySelector('[data-zn="solmi"]').addEventListener('change', function () { solmi = this.checked; drawKb(); paintPhrase(); });
    body.querySelector('[data-zn="hint"]').addEventListener('change', function () { hint = this.checked; paintPhrase(); });
    body.querySelector('[data-zn="let"]').addEventListener('change', function () { letters = this.checked; paintPhrase(); });
    body.querySelector('[data-zn="songs"]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-song]'); if (!b) return;
      stopAll(); st = null; song = +b.getAttribute('data-song'); pts = 0;
      this.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      showOrigin(); paintPhrase(); say(''); paintScore(sc, 0, 'zongora'); body.querySelector('[data-zn="again"]').disabled = true;
    });
    body.querySelector('[data-zn="listen"]').addEventListener('click', function () {
      stopAll(); st = null; paintPhrase();
      var all = []; SONGS[song].phrases.forEach(function (p) { all = all.concat(p); });
      say('▶ ' + esc(SONGS[song].title) + (nema() ? S.t(' – a hang némítva van, de a billentyűkön követheted.') : ''), 'warn');
      var ms = playSeq(kbBox, all, SONGS[song].bpm, inst);
      later(function () { say(''); }, ms + 400);
    });
    body.querySelector('[data-zn="start"]').addEventListener('click', function () {
      stopAll(); pts = 0; st = { p: 0, i: 0, wait: false, miss: 0 }; paintScore(sc, 0, 'zongora');
      body.querySelector('[data-zn="again"]').disabled = false; playPhrase();
    });
    body.querySelector('[data-zn="again"]').addEventListener('click', function () { if (st) { stopAll(); playPhrase(); } });
  }

  /* ================= 2. RITMUS ================= */
  /* b: ütésszám, on: hangkezdetek ütésen belül, syl: szótag */
  var RH = {
    ta: { b: 1, on: [0], syl: 'ta' },
    titi: { b: 1, on: [0, .5], syl: 'ti-ti' },
    taa: { b: 2, on: [0], syl: S.t('tá-á') },
    sz: { b: 1, on: [], syl: S.t('szün') },
    tiri: { b: 1, on: [0, .25, .5, .75], syl: 'ti-ri-ti-ri' },
    szink: { b: 2, on: [0, .5, 1.5], syl: S.t('ti-tá-ti') },
    pont: { b: 2, on: [0, 1.5], syl: S.t('tá-i-ti') }
  };
  function rhythmPool() { return uni() ? ['ta', 'ta', 'titi', 'titi', 'taa', 'sz', 'tiri', 'szink', 'pont'] : ['ta', 'ta', 'ta', 'titi', 'titi', 'taa', 'sz']; }
  function genRhythm() {
    var out, ons;
    do {
      out = [];
      for (var bar = 0; bar < 2; bar++) {
        var left = 4;
        while (left > 0) {
          var k = pick(rhythmPool());
          if (RH[k].b > left) continue;
          if (!out.length && k === 'sz') continue;
          if (out.length && out[out.length - 1] === 'sz' && k === 'sz') continue;
          out.push(k); left -= RH[k].b;
        }
        out.push('|');
      }
      ons = onsets(out);
    } while (ons.length < 4);
    return out;
  }
  function onsets(seq) {
    var t = 0, r = [];
    seq.forEach(function (k) { if (k === '|') return; RH[k].on.forEach(function (o) { r.push(t + o); }); t += RH[k].b; });
    return r;
  }
  function beatsOf(seq) { var t = 0; seq.forEach(function (k) { if (k !== '|') t += RH[k].b; }); return t; }
  /* egyszerű ritmuskotta SVG-ben */
  function rhythmSVG(seq) {
    var U = 56, x = 14, parts = [], H = 112, Y = 66, sy = 26;
    function head(cx, hollow) { return '<ellipse cx="' + cx + '" cy="' + Y + '" rx="7.5" ry="5.5" transform="rotate(-20 ' + cx + ' ' + Y + ')" class="' + (hollow ? 'zn-hol' : 'zn-fill') + '"/>'; }
    function stem(cx) { return '<line x1="' + (cx + 6.6) + '" y1="' + (Y - 2) + '" x2="' + (cx + 6.6) + '" y2="' + sy + '" class="zn-st"/>'; }
    function flag(cx) { return '<path d="M' + (cx + 6.6) + ' ' + sy + ' q 3 9 11 13 q -4 -1 -11 -6" class="zn-fill"/>'; }
    function beam(x1, x2, y) { return '<rect x="' + (x1 + 6) + '" y="' + y + '" width="' + (x2 - x1 + 1.2) + '" height="5" class="zn-fill"/>'; }
    function syl(cx, t) { return '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" class="zn-syl">' + t + '</text>'; }
    var idx = 0;
    seq.forEach(function (k) {
      if (k === '|') { parts.push('<line x1="' + (x + 2) + '" y1="34" x2="' + (x + 2) + '" y2="80" class="zn-bar"/>'); x += 14; return; }
      var r = RH[k], g = '', c = x + 16;
      if (k === 'ta') g = head(c) + stem(c);
      else if (k === 'taa') g = head(c, true) + stem(c);
      else if (k === 'sz') g = '<path d="M' + (c - 2) + ' 40 l 8 10 l -6 7 l 7 10 c -6 -3 -11 0 -6 7 c -9 -6 -4 -12 2 -9 l -8 -9 l 6 -7 z" class="zn-fill"/>';
      else if (k === 'titi') { var c2 = c + 26; g = head(c) + stem(c) + head(c2) + stem(c2) + beam(c, c2, sy); }
      else if (k === 'tiri') { g = ''; for (var i = 0; i < 4; i++) g += head(c - 6 + i * 12) + stem(c - 6 + i * 12); g += beam(c - 6, c + 30, sy) + beam(c - 6, c + 30, sy + 8); }
      else if (k === 'szink') { var a = c, b2 = c + 30, d2 = c + 80; g = head(a) + stem(a) + flag(a) + head(b2) + stem(b2) + head(d2) + stem(d2) + flag(d2); }
      else if (k === 'pont') { g = head(c) + stem(c) + '<circle cx="' + (c + 14) + '" cy="' + Y + '" r="2.4" class="zn-fill"/>' + head(c + 84) + stem(c + 84) + flag(c + 84); }
      parts.push('<g class="zn-el" data-i="' + idx + '">' + g + syl(x + (r.b * U) / 2, r.syl) + '</g>');
      x += r.b * U; idx++;
    });
    parts.push('<line x1="' + (x - 12) + '" y1="34" x2="' + (x - 12) + '" y2="80" class="zn-bar"/><rect x="' + (x - 8) + '" y="34" width="4" height="46" class="zn-fill"/>');
    return '<svg class="zn-rsvg" viewBox="0 0 ' + (x + 4) + ' ' + H + '" role="img" aria-label="Ritmus: ' + seq.filter(function (k) { return k !== '|'; }).map(function (k) { return RH[k].syl; }).join(', ') + '"><line x1="6" y1="' + Y + '" x2="' + (x - 6) + '" y2="' + Y + '" class="zn-line"/>' + parts.join('') + '</svg>';
  }

  function toolRitmus(main) {
    var body = head(main, S.t('Ritmus'), '🥁', S.t('Ritmusgyakorló'),
      uni() ? S.t('Metronóm, Kodály-féle ritmusszótagok (ta, ti-ti, tá-á, szün, ti-ri-ti-ri, szinkópa, pontozott ritmus) és visszakopogós pontozás 4/4-es ütemben.')
        : S.t('Hallgasd meg a ritmust, mondd ki a szótagokat (<b>ta</b>, <b>ti-ti</b>, <b>tá-á</b>, <b>szün</b>), aztán kopogd vissza! Minden pontos koppintás pontot ér.'));
    var tempo = S.store.get('zene.tempo', 80) || 80, meter = 4;
    body.innerHTML =
      S.t('<div class="card pad zn-card"><h2>⏱ Metronóm</h2>') +
      S.t('<div class="row zn-row"><label class="zn-range">Tempó: <b data-zn="bpm">') + tempo + '</b> BPM <input type="range" min="50" max="140" step="2" value="' + tempo + '" data-zn="tempo"></label>' +
      seg('meter', [['2', '2/4'], ['3', '3/4'], ['4', '4/4']], '4') +
      S.t('<button type="button" class="btn" data-zn="metro">▶ Indít</button></div>') +
      '<div class="zn-beats" data-zn="beats"></div>' +
      S.t('<p class="muted zn-small">A BPM azt jelenti: hány ütés (negyed) szól egy perc alatt. 60 BPM = másodpercenként egy ütés. Az ütem első ütése hangsúlyos (magasabb kattanás).</p></div>') +
      S.t('<div class="card pad zn-card"><h2>👏 Kopogd vissza!</h2>') +
      '<div class="zn-legend">' + Object.keys(RH).filter(function (k) { return uni() || ['ta', 'titi', 'taa', 'sz'].indexOf(k) >= 0; }).map(function (k) {
        return '<span><b>' + RH[k].syl + '</b> <small class="muted">' + ({ ta: S.t('1 ütés'), titi: S.t('2 fél ütés'), taa: S.t('2 ütés'), sz: S.t('1 ütés csend'), tiri: S.t('4 negyed ütés'), szink: S.t('fél + egy + fél'), pont: S.t('másfél + fél') })[k] + '</small></span>';
      }).join('') + '</div>' +
      '<div class="zn-rbox" data-zn="rbox"></div>' +
      S.t('<div class="row zn-row"><button type="button" class="btn" data-zn="new">🎲 Új ritmus</button><button type="button" class="btn" data-zn="hear">▶ Meghallgatom</button>') +
      S.t('<button type="button" class="btn primary" data-zn="go">🥁 Kopogom (4 előütés után)</button></div>') +
      S.t('<button type="button" class="zn-pad" data-zn="pad" aria-label="Koppintó: kattints, bökj vagy nyomd a szóközt">KOPP<small>kattints · bökj · szóköz</small></button>') +
      '<div data-zn="res" aria-live="polite"></div>' + scoreBox('zn-sc') + '</div>';
    var rbox = body.querySelector('[data-zn="rbox"]'), res = body.querySelector('[data-zn="res"]'), sc = body.querySelector('#zn-sc');
    var seq = genRhythm(), total = 0, rounds = 0, rec = null;
    function draw() { rbox.innerHTML = rhythmSVG(seq); }
    draw(); paintScore(sc, 0, 'ritmus');
    function beatSec() { return 60 / tempo; }
    /* --- metronóm --- */
    var mOn = false, mBeat = 0, mNext = 0;
    function paintBeats(cur) { body.querySelector('[data-zn="beats"]').innerHTML = Array.apply(null, Array(meter)).map(function (_, i) { return '<i class="' + (i === cur ? 'on' : '') + (i === 0 ? ' one' : '') + '">' + (i + 1) + '</i>'; }).join(''); }
    paintBeats(-1);
    function tick() {
      if (!mOn) return;
      play('metro', mBeat === 0 ? 96 : 84, 0, 0.05, 0.5); paintBeats(mBeat);
      mBeat = (mBeat + 1) % meter; mNext += beatSec() * 1000;
      later(tick, Math.max(10, mNext - performance.now()));
    }
    function mStop() { mOn = false; var b = body.querySelector('[data-zn="metro"]'); if (b) b.textContent = S.t('▶ Indít'); paintBeats(-1); }
    STOPPERS.push(mStop);
    body.querySelector('[data-zn="metro"]').addEventListener('click', function () {
      if (mOn) { stopAll(); return; }
      stopAll(); mOn = true; mBeat = 0; mNext = performance.now(); this.textContent = S.t('⏹ Leállít'); STOPPERS.push(mStop); tick();
    });
    body.querySelector('[data-zn="tempo"]').addEventListener('input', function () { tempo = +this.value; body.querySelector('[data-zn="bpm"]').textContent = tempo; S.store.set('zene.tempo', tempo); });
    onSeg(body, 'meter', function (v) { meter = +v; mBeat = 0; paintBeats(-1); });
    /* --- lejátszás --- */
    function mark(i, on) { var g = rbox.querySelector('.zn-el[data-i="' + i + '"]'); if (g) g.classList.toggle('on', on); }
    function schedule(countIn, onStart) {
      var bs = beatSec(), t0 = countIn ? 4 * bs : 0, k;
      if (countIn) for (k = 0; k < 4; k++) { play('metro', k === 0 ? 96 : 84, k * bs, 0.05, 0.5); (function (kk) { later(function () { res.innerHTML = '<div class="zn-count">' + (4 - kk) + '</div>'; }, kk * bs * 1000); })(k); }
      var tt = 0, idx = 0;
      seq.forEach(function (key) {
        if (key === '|') return;
        var r = RH[key];
        if (!countIn) r.on.forEach(function (o) { play('kopp', 76, t0 + (tt + o) * bs, 0.08); });
        for (var b2 = 0; b2 < r.b; b2++) play('metro', 84, t0 + (tt + b2) * bs, 0.04, 0.12);
        (function (ii, st, du) { later(function () { mark(ii, true); }, (t0 + st * bs) * 1000); later(function () { mark(ii, false); }, (t0 + (st + du) * bs) * 1000 - 40); })(idx, tt, r.b);
        tt += r.b; idx++;
      });
      if (onStart) later(onStart, t0 * 1000 - 5);
      return (t0 + tt * bs) * 1000;
    }
    body.querySelector('[data-zn="new"]').addEventListener('click', function () { stopAll(); rec = null; seq = genRhythm(); draw(); res.innerHTML = ''; });
    body.querySelector('[data-zn="hear"]').addEventListener('click', function () { stopAll(); rec = null; res.innerHTML = S.t('<div class="w-msg warn">▶ Figyeld a szótagokat: ') + seq.filter(function (k) { return k !== '|'; }).map(function (k) { return RH[k].syl; }).join(' · ') + '</div>'; schedule(false); });
    body.querySelector('[data-zn="go"]').addEventListener('click', function () {
      stopAll(); rec = null;
      var len = schedule(true, function () { rec = { t0: performance.now(), taps: [] }; res.innerHTML = '<div class="zn-count go">Most!</div>'; });
      later(evaluate, len + beatSec() * 700);
    });
    function tap() {
      play('kopp', 79, 0, 0.06);
      var p = body.querySelector('[data-zn="pad"]'); p.classList.add('hit'); setTimeout(function () { p.classList.remove('hit'); }, 90);
      if (rec) rec.taps.push((performance.now() - rec.t0) / 1000);
    }
    body.querySelector('[data-zn="pad"]').addEventListener('pointerdown', function (e) { e.preventDefault(); tap(); });
    body.querySelector('[data-zn="pad"]').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tap(); } });
    function onKey(e) {
      if (!document.body.contains(rbox)) { document.removeEventListener('keydown', onKey); return; }
      if (e.key === ' ' && !e.repeat && !(e.target.closest && e.target.closest('input, textarea, select'))) { e.preventDefault(); tap(); }
    }
    document.addEventListener('keydown', onKey);
    function evaluate() {
      if (!rec) return;
      var bs = beatSec(), want = onsets(seq).map(function (o) { return o * bs; }), taps = rec.taps.slice(), used = [], tol = Math.min(0.2, bs * 0.3);
      rec = null;
      var good = 0, ok = 0, pts = 0, marks = [];
      want.forEach(function (w) {
        var bi = -1, bd = 9;
        taps.forEach(function (t, i) { if (used.indexOf(i) < 0 && Math.abs(t - w) < bd) { bd = Math.abs(t - w); bi = i; } });
        if (bi >= 0 && bd <= tol) { used.push(bi); if (bd <= tol / 2) { good++; pts += 100; marks.push('p'); } else { ok++; pts += 50; marks.push('k'); } }
        else marks.push('x');
      });
      var extra = taps.length - used.length; pts = Math.max(0, pts - extra * 50);
      var perfect = good === want.length && !extra; if (perfect) pts += 300;
      total += pts; rounds++;
      best('ritmus', total); paintScore(sc, total, 'ritmus', '<span>' + rounds + S.t('. kör</span>'));
      var W = beatsOf(seq) * bs, line = '<div class="zn-tl" aria-hidden="true">' + want.map(function (w, i) { return '<i class="w ' + marks[i] + '" style="left:' + (w / W * 100) + '%"></i>'; }).join('') +
        rec_taps(taps, W) + '</div>';
      res.innerHTML = line + '<div class="w-msg ' + (perfect ? 'ok' : good + ok >= want.length / 2 ? 'warn' : 'bad') + '">' +
        (perfect ? S.t('🎉 Tökéletes! +300 bónusz. ') : '') + S.t('🎯 Pontos: ') + good + S.t(' · közel: ') + ok + S.t(' · kimaradt: ') + (want.length - good - ok) + (extra ? S.t(' · fölösleges koppintás: ') + extra : '') +
        ' → <b>+' + nf(pts) + S.t('</b> pont</div><p class="muted zn-small">Felül a vonalon: ahol kopognod kellett (zöld = pontos, sárga = közel, piros = kimaradt); alul: ahol te koppintottál.</p>');
    }
    function rec_taps(taps, W) { return taps.filter(function (t) { return t > -0.3 && t < W + 0.5; }).map(function (t) { return '<b style="left:' + Math.max(0, Math.min(100, t / W * 100)) + '%"></b>'; }).join(''); }
  }

  /* ================= 3. HALLÁS ================= */
  var IVN = { 1: S.t('kis szekund'), 2: S.t('nagy szekund'), 3: S.t('kis terc'), 4: S.t('nagy terc'), 5: S.t('tiszta kvart'), 6: S.t('tritónusz (bővített kvart)'), 7: S.t('tiszta kvint'), 8: S.t('kis szext'), 9: S.t('nagy szext'), 10: S.t('kis szeptim'), 11: S.t('nagy szeptim'), 12: S.t('tiszta oktáv') };
  var CHORDS = { dur: [[0, 4, 7], S.t('dúr'), S.t('nagy terc + kis terc (4 + 3 félhang): fényes, „vidám” hangzás')], moll: [[0, 3, 7], 'moll', S.t('kis terc + nagy terc (3 + 4 félhang): borongósabb, „szomorkás” hangzás')],
    szuk: [[0, 3, 6], S.t('szűkített'), S.t('két kis terc (3 + 3): feszült, oldásra váró')], bov: [[0, 4, 8], S.t('bővített'), S.t('két nagy terc (4 + 4): lebegő, bizonytalan')] };
  function toolHallas(main) {
    var body = head(main, S.t('Hallás'), '👂', S.t('Hallásfejlesztés'),
      uni() ? S.t('Hangmagasság-megkülönböztetés félhangnyi különbségekkel, mind a 12 hangköz és négyféle hármashangzat (dúr, moll, szűkített, bővített).')
        : S.t('Edzd a füledet! Melyik hang a magasabb? Milyen messze van egymástól két hang? Vidám dúr vagy szomorkás moll?'));
    var mode = 'magas', cur = null, pts = 0, streak = 0, n = 0;
    body.innerHTML = '<div class="card pad zn-card"><div class="row zn-row">' + seg('mode', [['magas', S.t('⬆️ Melyik magasabb?')], ['hangkoz', S.t('📏 Hangköz')], ['akkord', S.t('🎼 Dúr vagy moll?')]], mode) + '</div>' +
      '<p class="muted zn-small" data-zn="help"></p>' +
      S.t('<div class="row zn-row"><button type="button" class="btn primary" data-zn="new">▶ Új feladat</button><button type="button" class="btn" data-zn="again" disabled>↻ Még egyszer</button></div>') +
      '<div class="zn-opts" data-zn="opts"></div><div data-zn="res" aria-live="polite"></div>' + scoreBox('zn-sc') + '</div>';
    var opts = body.querySelector('[data-zn="opts"]'), res = body.querySelector('[data-zn="res"]'), sc = body.querySelector('#zn-sc');
    var HELP = {
      magas: uni() ? S.t('Két hang szól egymás után; a különbség 1–2 félhang is lehet.') : S.t('Két hang szól egymás után. A magasabb hang „vékonyabb”, a mélyebb „vastagabb”.'),
      hangkoz: uni() ? S.t('Két hang szól egymás után (felfelé), majd együtt. A hangköz neve a két hang távolsága félhangokban.') : S.t('Két hang szól egymás után. Négy hangköz közül választhatsz: nagy szekund (lépés), nagy terc, tiszta kvint és oktáv (ugyanaz a hang magasabban).'),
      akkord: uni() ? S.t('Egy hármashangzat szól együtt, majd felbontva.') : S.t('Három hang szól egyszerre, aztán egymás után. A dúr általában vidámabb, a moll szomorkásabb.')
    };
    function paintHelp() { body.querySelector('[data-zn="help"]').textContent = HELP[mode]; }
    paintHelp(); paintScore(sc, 0, 'hallas');
    function hear() {
      if (!cur) return;
      if (mode === 'magas' || mode === 'hangkoz') {
        play('zongora', cur.a, 0, 0.8); play('zongora', cur.b, 0.9, 0.8);
        if (mode === 'hangkoz' && uni()) { play('zongora', cur.a, 2, 1.1); play('zongora', cur.b, 2, 1.1); }
      } else {
        cur.notes.forEach(function (m) { play('zongora', m, 0, 1.2, 0.22); });
        cur.notes.forEach(function (m, i) { play('zongora', m, 1.5 + i * 0.45, 0.7); });
      }
      if (nema()) res.innerHTML = S.t('<div class="w-msg warn">🔇 A hang némítva van – kapcsold be fent a hangot.</div>');
    }
    function newTask() {
      stopAll(); res.innerHTML = '';
      var root, list;
      if (mode === 'magas') {
        var d = uni() ? ri(1, 2) : ri(2, 7); root = ri(55, 72);
        var up = Math.random() < 0.5; cur = { a: root, b: up ? root + d : root - d, ans: up ? 'b' : 'a', d: d };
        list = [['a', S.t('1️⃣ Az első')], ['b', S.t('2️⃣ A második')]];
      } else if (mode === 'hangkoz') {
        var set = uni() ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : [2, 4, 7, 12];
        var iv = pick(set); root = ri(55, 67); cur = { a: root, b: root + iv, ans: String(iv) };
        list = set.map(function (x) { return [String(x), IVN[x]]; });
      } else {
        var keys = uni() ? ['dur', 'moll', 'szuk', 'bov'] : ['dur', 'moll'], k = pick(keys); root = ri(55, 65);
        cur = { notes: CHORDS[k][0].map(function (x) { return root + x; }), ans: k, root: root };
        list = keys.map(function (x) { return [x, (x === 'dur' ? '☀️ ' : x === 'moll' ? '🌧 ' : '') + CHORDS[x][1]]; });
      }
      opts.innerHTML = list.map(function (x) { return '<button type="button" class="zn-opt" data-a="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('');
      body.querySelector('[data-zn="again"]').disabled = false;
      hear();
    }
    opts.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || !cur || cur.done) return;
      cur.done = true; n++;
      var good = b.getAttribute('data-a') === cur.ans, gain = 0;
      if (good) { streak++; gain = 100 + Math.min(streak - 1, 5) * 20; pts += gain; } else streak = 0;
      opts.querySelectorAll('[data-a]').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-a') === cur.ans) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
      var why = '';
      if (mode === 'magas') why = (cur.ans === 'a' ? S.t('Az első') : S.t('A második')) + S.t(' hang volt a magasabb (') + noteLabel(cur.a).split(' ')[0] + ' → ' + noteLabel(cur.b).split(' ')[0] + ', ' + cur.d + S.t(' félhang különbség).');
      else if (mode === 'hangkoz') why = IVN[cur.b - cur.a] + ': ' + noteLabel(cur.a).split(' ')[0] + ' → ' + noteLabel(cur.b).split(' ')[0] + ' (' + (cur.b - cur.a) + S.t(' félhang).');
      else why = noteLabel(cur.root).split(' ')[0] + '-' + CHORDS[cur.ans][1] + S.t(' hármashangzat – ') + CHORDS[cur.ans][2] + '.';
      res.innerHTML = '<div class="w-msg ' + (good ? 'ok' : 'bad') + '">' + (good ? S.t('✔ Helyes! +') + gain + S.t(' pont') + (streak > 1 ? S.t(' (sorozat: ') + streak + ')' : '') + '. ' : S.t('✘ Nem talált. ')) + esc(why) + '</div>';
      best('hallas', pts); paintScore(sc, pts, 'hallas', '<span>' + n + S.t(' feladat</span>'));
    });
    onSeg(body, 'mode', function (v) { mode = v; cur = null; opts.innerHTML = ''; res.innerHTML = ''; paintHelp(); body.querySelector('[data-zn="again"]').disabled = true; });
    body.querySelector('[data-zn="new"]').addEventListener('click', newTask);
    body.querySelector('[data-zn="again"]').addEventListener('click', hear);
  }

  /* ================= 4. KOTTA ================= */
  var STEP_PC = [0, 2, 4, 5, 7, 9, 11], LET = 'CDEFGAH';
  /* s: diatonikus lépés az e¹-től (alsó vonal) */
  function stepInfo(s) { var d = s + 2, o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return { midi: 60 + o * 12 + STEP_PC[i], letter: LET.charAt(i) }; }
  var CLEF = '<path class="zn-clef" d="M31 70 C26 63 34 57 40 62 C46 68 41 80 30 78 C17 75 17 58 29 47 C38 39 43 30 41 21 C40 14 33 15 32 24 C31 32 35 70 37 92 C38 99 30 101 27 96"/><circle cx="29" cy="94" r="3.2" class="zn-fill"/>';
  function staffSVG(s, state) {
    var y = 80 - s * 5, x = 120, out = '';
    for (var l = 0; l < 5; l++) out += '<line x1="8" y1="' + (40 + l * 10) + '" x2="192" y2="' + (40 + l * 10) + '" class="zn-line"/>';
    out += CLEF;
    var ls = [];
    if (s <= -2) for (var a = -2; a >= s; a -= 2) ls.push(80 - a * 5);
    if (s >= 10) for (var b = 10; b <= s; b += 2) ls.push(80 - b * 5);
    ls.forEach(function (ly) { out += '<line x1="' + (x - 13) + '" y1="' + ly + '" x2="' + (x + 13) + '" y2="' + ly + '" class="zn-line"/>'; });
    var up = s < 4;
    out += '<g class="zn-note ' + (state || '') + '"><ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="5.2" transform="rotate(-20 ' + x + ' ' + y + ')"/>' +
      '<line x1="' + (up ? x + 6.3 : x - 6.3) + '" y1="' + y + '" x2="' + (up ? x + 6.3 : x - 6.3) + '" y2="' + (up ? y - 34 : y + 34) + '"/></g>';
    return S.t('<svg class="zn-staff" viewBox="0 0 200 120" role="img" aria-label="Kotta violinkulccsal, egy hanggal">') + out + '</svg>';
  }
  function toolKotta(main) {
    var body = head(main, S.t('Kotta'), '🎼', S.t('Kottaolvasás – violinkulcs'),
      uni() ? S.t('Melyik hang ez? Tartomány: kis a – c³, pótvonalakkal; a visszajelzés a magyar oktávnevet is megadja.')
        : S.t('Nézd meg, hol ül a hang a vonalrendszeren, és nyomd meg a nevét! 10 kérdés egy kör.'));
    body.innerHTML = '<div class="zn-kgrid"><div class="card pad zn-card">' +
      S.t('<div class="row zn-row" style="justify-content:space-between"><b data-zn="qn">1. / 10</b><button type="button" class="btn sm" data-zn="play">🔊 Meghallgatom</button></div>') +
      '<div data-zn="staff"></div><div class="zn-letters" data-zn="ans">' + LET.split('').map(function (c) { return '<button type="button" class="zn-opt" data-l="' + c + '">' + c + '</button>'; }).join('') + '</div>' +
      '<div data-zn="res" aria-live="polite"></div>' + scoreBox('zn-sc') + '</div>' +
      S.t('<div class="card pad zn-card zn-tips"><h2>💡 Segítség</h2>') +
      S.t('<p><b>Violinkulcs (G-kulcs):</b> a csigája a 2. vonalat öleli körbe – ott van a <b>g¹</b> hang.</p>') +
      S.t('<p><b>Vonalakon</b> (alulról): e¹ – g¹ – h¹ – d² – f²<br><b>Vonalközökben</b>: f¹ – a¹ – c² – e²</p>') +
      S.t('<p><b>Pótvonal:</b> a vonalrendszer alatti kis vonalon ül a <b>c¹</b> („középső C” a zongorán).</p>') +
      S.t('<p class="muted zn-small">Lépésenként haladunk: vonal → köz → vonal. Egy lépés felfelé a hangsorban is egy hanggal feljebb visz: C D E F G A H C.</p>') + staffSVG(2, 'demo') + '</div></div>';
    var staff = body.querySelector('[data-zn="staff"]'), res = body.querySelector('[data-zn="res"]'), sc = body.querySelector('#zn-sc');
    var q = 0, pts = 0, cur = null, last = null, t0 = 0, okN = 0;
    var lo = uni() ? -4 : -2, hi = uni() ? 12 : 9;
    function ask() {
      var s; do { s = ri(lo, hi); } while (s === last); last = s;
      cur = { s: s, info: stepInfo(s), done: false }; t0 = Date.now();
      staff.innerHTML = staffSVG(s);
      body.querySelector('[data-zn="qn"]').textContent = (q + 1) + '. / 10';
      body.querySelectorAll('[data-l]').forEach(function (b) { b.disabled = false; b.classList.remove('ok', 'bad'); });
    }
    function startRound() { q = 0; pts = 0; okN = 0; res.innerHTML = ''; paintScore(sc, 0, 'kotta'); ask(); }
    body.querySelector('[data-zn="ans"]').addEventListener('click', function (e) {
      var b = e.target.closest('[data-l]'); if (!b || !cur || cur.done) return;
      cur.done = true;
      var good = b.getAttribute('data-l') === cur.info.letter, gain = 0;
      if (good) { okN++; var sec = (Date.now() - t0) / 1000; gain = 100 + (sec < 3 ? 50 : 0); pts += gain; }
      body.querySelectorAll('[data-l]').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-l') === cur.info.letter) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
      staff.innerHTML = staffSVG(cur.s, good ? 'ok' : 'bad');
      play('zongora', cur.info.midi, 0, 0.8);
      res.innerHTML = '<div class="w-msg ' + (good ? 'ok' : 'bad') + '">' + (good ? S.t('✔ Helyes! +') + gain + (gain > 100 ? S.t(' (gyors válasz bónusz)') : '') : '✘ Ez a hang: <b>' + cur.info.letter + '</b>') +
        (uni() ? ' – ' + octName(cur.info.midi) : '') + '</div>';
      paintScore(sc, pts, 'kotta');
      q++;
      if (q >= 10) {
        best('kotta', pts); paintScore(sc, pts, 'kotta');
        res.innerHTML += S.t('<div class="w-msg ok zn-end">🏁 Kör vége: ') + okN + S.t(' / 10 helyes, <b>') + nf(pts) + S.t('</b> pont. <button type="button" class="btn sm primary" data-zn="re">Új kör</button></div>');
        res.querySelector('[data-zn="re"]').addEventListener('click', startRound);
      } else later(ask, good ? 900 : 1700);
    });
    body.querySelector('[data-zn="play"]').addEventListener('click', function () { if (cur) play('zongora', cur.info.midi, 0, 0.9); });
    startRound();
  }

  /* ================= 5. HANGSZEREK ================= */
  var FAM = [
    ['vonos', '🎻', S.t('Vonós hangszerek'), S.t('Húrjukat vonóval húzzák (vagy ujjal pengetik). Minél nagyobb a hangszer, annál mélyebb a hangja.')],
    ['fafuvo', '🪈', S.t('Fafúvós hangszerek'), S.t('A levegőoszlopot egy él vagy nádnyelv hozza rezgésbe. A cső hosszát a lyukak nyitásával-zárásával változtatják.')],
    ['rez', '🎺', S.t('Rézfúvós hangszerek'), S.t('A játékos ajka rezeg a tölcséres fúvókában. A hangmagasságot az ajak feszítése és a szelepek vagy a tolócső változtatja.')],
    ['utos', '🥁', S.t('Ütős hangszerek'), S.t('Megütik, megrázzák vagy összeütik őket. Van, amelyiknek határozott hangmagassága van (üstdob, xilofon), és van, amelyiknek nincs (kisdob, cintányér).')],
    ['bill', '🎹', S.t('Billentyűs hangszerek'), S.t('A billentyű egy szerkezetet indít el: zongoránál kalapácsot, orgonánál a sípokhoz vezető szelepet.')],
    ['huros', '🎸', S.t('Pengetős és ütött húros hangszerek'), S.t('Húrjukat ujjal, pengetővel vagy kis ütőkkel szólaltatják meg. Ide tartozik két magyar népi hangszer is: a citera és a cimbalom.')]
  ];
  /* [név, emoji, család, szintetizátor, demó hangok, szöveg, egyetemi kiegészítés, kvízben?] */
  var INS = [
    [S.t('Hegedű'), '🎻', 'vonos', 'vonos', [67, 74, 81, 88], S.t('A vonósok közül a legkisebb és legmagasabb hangú. Négy húrja: g, d¹, a¹, e². Az állához szorítva tartják.'), S.t('Kordofon. Kvintekben hangolt; a zenekarban első és második hegedű szólam is van.'), true],
    [S.t('Brácsa (mélyhegedű)'), '🎻', 'vonos', 'vonos', [60, 67, 74, 79], S.t('Kicsit nagyobb a hegedűnél, mélyebb, melegebb hangú. Húrjai: c, g, d¹, a¹.'), S.t('Kordofon. Altkulcsban kottázzák (a C-kulcs a 3. vonalon).'), true],
    [S.t('Cselló (gordonka)'), '🎻', 'vonos', 'vonos', [36, 43, 50, 57], S.t('Ülve játszanak rajta, a térd között tartva, egy tüske támasztja a földön. Húrjai: C, G, d, a.'), S.t('Kordofon. Basszus-, tenor- és violinkulcsban is kottázzák.'), true],
    [S.t('Nagybőgő'), '🎻', 'vonos', 'vonos', [28, 33, 38, 43], S.t('A legnagyobb és legmélyebb vonós; állva vagy magas széken játszanak rajta. A jazzben gyakran pengetik.'), S.t('Kordofon. Kvartokban hangolt (kontra E, kontra A, nagy D, nagy G), és egy oktávval mélyebben szól, mint ahogy kottázzák.'), true],
    [S.t('Fuvola'), '🪈', 'fafuvo', 'fuvola', [72, 76, 79, 84], S.t('Oldalt tartva fújják: a levegő a fúvónyílás élén törik meg. Bár ma fémből készül, a fafúvósok közé tartozik, mert úgy szólal meg, mint a régi fa fuvola.'), S.t('Aerofon (élsípos). Nem transzponáló hangszer: úgy szól, ahogy le van írva.'), true],
    [S.t('Oboa'), '🪈', 'fafuvo', 'oboa', [69, 72, 76, 81], S.t('Két vékony nádlemez (kettős nádnyelv) rezeg a fúvókán. Átható hangja miatt hozzá hangol a zenekar: az oboa adja meg az a¹ hangot.'), S.t('Aerofon (kettős nádnyelves), kúpos furatú.'), true],
    [S.t('Klarinét'), '🪈', 'fafuvo', 'klarinet', [58, 65, 70, 74], S.t('Egy nádlap (egyes nádnyelv) rezeg a fúvókán. Mélyen sötét, fent ragyogó hangú; a jazzben is kedvelt.'), S.t('Aerofon (egyes nádnyelves), hengeres furatú. A B-klarinét egy nagy szekunddal mélyebben szól, mint ahogy kottázzák.'), true],
    ['Fagott', '🪈', 'fafuvo', 'oboa', [34, 41, 46, 50], S.t('Kettős nádnyelves, a fafúvósok basszusa. Csöve kb. 2,5 méter hosszú, ezért visszahajtva építik.'), S.t('Aerofon (kettős nádnyelves). Basszus- és tenorkulcsban kottázzák.'), true],
    [S.t('Trombita'), '🎺', 'rez', 'rez', [60, 64, 67, 72], S.t('A rézfúvósok közül a legmagasabb hangú. Három szelepe (ventilje) a cső hosszát változtatja.'), S.t('Aerofon (ajakkal megszólaltatott). A B-trombita egy nagy szekunddal mélyebben szól a leírtnál.'), true],
    [S.t('Kürt'), '📯', 'rez', 'rez', [53, 57, 60, 65], S.t('Csigaszerűen feltekert cső – kitekerve több mint 3,5 méter. Lágy, kerek hangú; a játékos jobb kezét a tölcsérbe teszi.'), S.t('Aerofon. Az F-kürt egy tiszta kvinttel mélyebben szól, mint ahogy kottázzák.'), true],
    ['Harsona', '🎺', 'rez', 'rez', [46, 50, 53, 58], S.t('Szelepek helyett a tolócső (huzal) ki-be tolásával változtatja a hangmagasságot, ezért csúszó hangokat is tud.'), S.t('Aerofon. A tolócsőnek hét alapállása (pozíciója) van.'), true],
    ['Tuba', '🎺', 'rez', 'rez', [29, 36, 41, 46], S.t('A legmélyebb rézfúvós, a fúvószenekar és a szimfonikus zenekar basszusa.'), S.t('Aerofon, bő, kúpos furattal.'), true],
    [S.t('Üstdob'), '🥁', 'utos', 'ustdob', [43, 38], S.t('Rézüstre feszített bőr. Pedállal hangolható, ezért határozott hangmagassága van.'), S.t('Membranofon, határozott hangmagasságú. A zenekarban általában 2–5 üstdob áll.'), true],
    [S.t('Kisdob'), '🥁', 'utos', 'kisdob', [60, 60, 60], S.t('Az alsó bőrén fémspirálok (pergőhúr) feszülnek: ettől lesz pergő, zörgő a hangja.'), S.t('Membranofon, határozatlan hangmagasságú.'), true],
    [S.t('Cintányér'), '🥁', 'utos', 'cintanyer', [60], S.t('Két réztányér: összeütve vagy ütővel megütve csillogó, hosszan zengő hangot ad.'), S.t('Idiofon (saját anyaga rezeg), határozatlan hangmagasságú.'), true],
    [S.t('Xilofon'), '🥁', 'utos', 'xilofon', [72, 76, 79, 84, 88], S.t('Fa lapok sora, alattuk rezonátorcsövek erősítik a hangot. Dallamot is lehet rajta játszani.'), S.t('Idiofon, határozott hangmagasságú.'), true],
    [S.t('Zongora'), '🎹', 'bill', 'zongora', [48, 60, 64, 67, 72], S.t('A billentyű egy filccel borított kalapácsot mozgat, ez üti meg a húrt. 88 billentyűje van. Az első zongorát Bartolomeo Cristofori építette Firenzében, 1700 körül.'), S.t('Kordofon (ütött húros), billentyűs mechanikával.'), false],
    ['Orgona', '🎹', 'bill', 'orgona', [48, 55, 60, 64, 67], S.t('Sípokba fúj levegőt; a billentyűk a sípokhoz vezető szelepeket nyitják. Több kézi billentyűsora (manuál) és lábbal játszott pedálja is lehet.'), S.t('Aerofon, billentyűs vezérléssel. A regiszterekkel különböző síp­sorokat lehet bekapcsolni.'), true],
    [S.t('Gitár'), '🎸', 'huros', 'pengeto', [40, 45, 50, 55, 59, 64], S.t('Hat húrja van (E, A, d, g, h, e¹); a fogólapon fémbundok jelzik a hangok helyét.'), S.t('Kordofon (pengetett). Egy oktávval mélyebben szól, mint ahogy kottázzák.'), true],
    [S.t('Hárfa'), '🎸', 'huros', 'pengeto', [48, 52, 55, 60, 64, 67, 72], S.t('A koncerthárfának 47 húrja és 7 pedálja van; a pedálokkal a hangokat félhanggal emelik.'), S.t('Kordofon (pengetett), diatonikusan hangolt, kettős mozgású pedálokkal.'), true],
    ['Citera', '🎸', 'huros', 'pengeto', [64, 67, 69, 71, 72], S.t('Magyar népi pengetős hangszer, asztalon fekszik. A dallamhúrokat a bal kéz fogja le, a kísérőhúrok szabadon zengenek.'), S.t('Kordofon (pengetett, fogólapos citerafélék).'), true],
    ['Cimbalom', '🎸', 'huros', 'cimbalom', [62, 66, 69, 74, 78, 81], S.t('Sok húr feszül egy trapéz alakú szekrényen; két kis ütővel szólaltatják meg. A pedálos koncertcimbalmot Schunda V. József budapesti hangszerkészítő alkotta meg 1874-ben.'), S.t('Kordofon (ütött húros). Bartók és Kodály is írt rá zenekari szólamot.'), false]
  ];
  function demo(i) {
    var x = INS[i], k = x[3], d = x[4];
    if (k === 'orgona') { d.forEach(function (m) { play(k, m, 0, 1.4, 0.15); }); return; }
    var step = k === 'ustdob' ? 0.6 : k === 'kisdob' ? 0.16 : k === 'pengeto' || k === 'cimbalom' || k === 'xilofon' ? 0.2 : 0.42;
    d.forEach(function (m, j) { play(k, m, j * step, k === 'vonos' || k === 'rez' || k === 'fuvola' || k === 'klarinet' || k === 'oboa' ? 0.38 : 0.5); });
    if (k === 'kisdob') { for (var r = 0; r < 8; r++) play('kisdob', 60, 0.6 + r * 0.06, 0.05, 0.18); }
  }
  function toolHangszerek(main) {
    var body = head(main, S.t('Hangszerek'), '🎺', 'Hangszerismeret',
      uni() ? S.t('Hangszercsaládok a zenekari gyakorlat szerint, mellette a Hornbostel–Sachs-féle osztályozás (kordofon, aerofon, membranofon, idiofon). A hangminták egyszerű szintetizált utánzatok, nem felvételek.')
        : S.t('Ismerd meg a hangszercsaládokat! Az „▶ Így szól” gomb egy egyszerű, géppel előállított utánzatot játszik – a valódi hangszer ennél sokkal szebb.'));
    body.innerHTML = FAM.map(function (f) {
      return '<section class="zn-fam"><h2>' + f[1] + ' ' + esc(f[2]) + '</h2><p class="muted">' + esc(f[3]) + '</p><div class="zn-icards">' +
        INS.map(function (x, i) {
          if (x[2] !== f[0]) return '';
          return '<div class="card zn-ins"><div class="zn-ins-h"><span aria-hidden="true">' + x[1] + '</span><b>' + esc(x[0]) + '</b></div><p>' + esc(x[5]) + '</p>' +
            (uni() ? '<p class="muted zn-small">' + esc(x[6]) + '</p>' : '') +
            '<button type="button" class="btn sm" data-ins="' + i + S.t('">▶ Így szól</button></div>');
        }).join('') + '</div></section>';
    }).join('') +
      S.t('<div class="card pad zn-card"><h2>❓ Melyik családba tartozik?</h2><div data-zn="quiz"></div><div data-zn="res" aria-live="polite"></div>') + scoreBox('zn-sc') + '</div>';
    body.addEventListener('click', function (e) { var b = e.target.closest('[data-ins]'); if (b) demo(+b.getAttribute('data-ins')); });
    var qbox = body.querySelector('[data-zn="quiz"]'), res = body.querySelector('[data-zn="res"]'), sc = body.querySelector('#zn-sc');
    var pool = INS.map(function (x, i) { return i; }).filter(function (i) { return INS[i][7]; }), pts = 0, n = 0, last = -1;
    paintScore(sc, 0, 'hangszer');
    function ask() {
      var i; do { i = pick(pool); } while (i === last); last = i;
      qbox.innerHTML = '<p class="zn-q">' + INS[i][1] + ' A(z) <b>' + esc(INS[i][0]) + S.t('</b> melyik hangszercsaládba tartozik a zenekari felosztás szerint?</p>') +
        '<div class="zn-opts">' + FAM.map(function (f) { return '<button type="button" class="zn-opt" data-f="' + f[0] + '">' + f[1] + ' ' + esc(f[2]) + '</button>'; }).join('') + '</div>';
      qbox.querySelectorAll('[data-f]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (qbox.dataset.done === '1') return; qbox.dataset.done = '1'; n++;
          var good = b.getAttribute('data-f') === INS[i][2];
          if (good) pts += 100;
          qbox.querySelectorAll('[data-f]').forEach(function (x) { x.disabled = true; if (x.getAttribute('data-f') === INS[i][2]) x.classList.add('ok'); else if (x === b) x.classList.add('bad'); });
          res.innerHTML = '<div class="w-msg ' + (good ? 'ok' : 'bad') + '">' + (good ? S.t('✔ Helyes! +100 pont. ') : S.t('✘ Nem. ')) + esc(INS[i][5]) + S.t('</div><button type="button" class="btn primary" data-zn="next">Következő →</button>');
          res.querySelector('[data-zn="next"]').addEventListener('click', function () { res.innerHTML = ''; ask(); });
          best('hangszer', pts); paintScore(sc, pts, 'hangszer', '<span>' + n + S.t(' kérdés</span>'));
        });
      });
      qbox.dataset.done = '0';
    }
    ask();
  }

  /* ================= HUB ================= */
  var TOOLS = [
    ['zongora', '🎹', S.t('Virtuális zongora'), S.t('Két oktáv, magyar hangnevek, dallamok meghallgatása és utánjátszása.'), toolZongora],
    ['ritmus', '🥁', S.t('Ritmusgyakorló'), S.t('Metronóm, ta – ti-ti – tá-á – szün, kopogd vissza és kapj pontot!'), toolRitmus],
    ['hallas', '👂', S.t('Hallásfejlesztés'), S.t('Melyik hang a magasabb? Hangközök, dúr vagy moll akkord.'), toolHallas],
    ['kotta', '🎼', S.t('Kottaolvasás'), S.t('Violinkulcs, vonalrendszer: „Melyik hang ez?” – 10 kérdéses körök.'), toolKotta],
    ['hangszerek', '🎺', 'Hangszerismeret', S.t('Hangszercsaládok, rövid szintetizált hangminta és kvíz.'), toolHangszerek]
  ];
  var BKEY = { zongora: 'zongora', ritmus: 'ritmus', hallas: 'hallas', kotta: 'kotta', hangszerek: 'hangszer' };
  function hub(main) {
    main.innerHTML = crumbs('') +
      S.t('<section class="zn-hero"><div class="zn-head"><h1>🎵 Zene</h1>') + muteBtn() + '</div><p class="lead">' +
      (uni() ? S.t('Gyakorló eszköztár az Ének-zene tárgyhoz: hangmagasság, ritmus, hallás és kottaolvasás, Web Audio szintézissel, teljesen offline. A hang csak akkor szól, ha te elindítod.')
        : S.t('Zongorázz, kopogj ritmust, edzd a füledet és tanulj kottát olvasni! Hang csak akkor szól, ha te kattintasz – a 🔊 gombbal bármikor lenémíthatod.')) + '</p></section>' +
      '<div class="zn-tools">' + TOOLS.map(function (t) {
        var b = best(BKEY[t[0]]);
        return '<a class="card zn-tool" href="#/zene/' + t[0] + '"><span class="zn-tico" aria-hidden="true">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + esc(t[3]) + '</small>' + (b ? '<span class="zn-best">⭐ ' + nf(b) + '</span>' : '') + '</a>';
      }).join('') + '</div>' +
      S.t('<div class="card pad zn-card"><h2>📚 Kapcsolódó leckék</h2><div class="chips">') +
      [['hang-alapjai', S.t('A hang és a zene alapjai')], ['kottaolvasas', S.t('Kottaolvasás')], ['szolmizacio', S.t('Szolmizáció')], ['hangkozok-skalak', S.t('Hangközök és skálák')], ['hangszerek', S.t('Hangszerek')], ['zenetortenet', S.t('Zenetörténet')]].filter(function (l) {
        var s = (S.subjects || []).filter(function (x) { return x.id === 'enek-zene'; })[0];
        return s && s.lessons.some(function (x) { return x.id === l[0]; });
      }).map(function (l) { return '<a class="chip" href="#/lecke/enek-zene/' + l[0] + '">' + esc(l[1]) + '</a>'; }).join('') +
      S.t('<a class="chip" href="#/rajz">🎨 Rajz műhely</a></div></div>');
    bindMute(main);
    return true;
  }

  S.addRoute('zene', {
    title: S.t('Zene'), nav: '',
    page: function (main, rest) {
      stopAll();
      if (!rest || !rest.length || !rest[0]) return hub(main);
      var t = TOOLS.filter(function (x) { return x[0] === rest[0]; })[0];
      if (!t) return false;
      t[4](main);
      return true;
    }
  });
  /* tesztekhez / más modulokhoz */
  S.zene = { play: play, octName: octName, songs: SONGS, stop: stopAll };
})();
