/* MiTudi – 📖 Felfedező mesék (Kicsiknek, 6–10 év).
 * Útvonalak: #/mesek (mesepolc + matricaalbum)  ·  #/mesek/<id> (a mese)
 * Adat: data/mesek.js (S.MESEK). Jelenetenként saját SVG-illusztráció: az itt lévő kis „rajzkészlet” elemeiből áll össze
 * ('háttér|elem x y méret változat|…'). Döntések, kedves visszaterelés, 3–5 kis kérdés, a végén „Mit tanultál?” + matrica.
 * Tárolás: S.store 'mesek' { id: { n: hányszor olvasta végig, st: legjobb csillag, s: legjobb pont } }.
 * A mese végén: S.classEvent({ type: 'jatek', gid: 'kicsiknek', tid: 'mese-<id>', … }) – ha az osztályterem elérhető. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  var K = S.kicsi || {};
  var ttsOk = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
  function speak(t) {
    if (K.speak) { K.speak(t); return; }
    if (!ttsOk) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'hu-HU'; var v = speechSynthesis.getVoices().filter(function (x) { return /^hu/i.test(x.lang); })[0]; if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) { /* */ }
  }
  function hush() { if (ttsOk) { try { speechSynthesis.cancel(); } catch (e) { /* */ } } }
  function burst(el) { if (K.burst) K.burst(el); }
  function plain(h) { return String(h || '').replace(/<[^>]+>/g, ''); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmt(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function store() { return S.store.get('mesek', {}) || {}; }
  function autoRead() { return !!S.store.get('kicsi.felolvas', false); }

  /* ================= rajzkészlet (320 × 200-as vászon) ================= */
  function g(x, y, s, body) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + body + '</g>'; }
  function face(mood, r, col) {
    r = r || 10; col = col || '#2b2b3a';
    var e = r * 0.38, ey = -r * 0.12, er = r * 0.13, out = '';
    if (mood === 'tired') out += '<path d="M' + (-e - er) + ' ' + ey + ' h' + (2 * er) + ' M' + (e - er) + ' ' + ey + ' h' + (2 * er) + '" stroke="' + col + '" stroke-width="' + (r * 0.09) + '" stroke-linecap="round"/>';
    else out += '<circle cx="' + (-e) + '" cy="' + ey + '" r="' + er + '" fill="' + col + '"/><circle cx="' + e + '" cy="' + ey + '" r="' + er + '" fill="' + col + '"/>' +
      '<circle cx="' + (-e + er * .35) + '" cy="' + (ey - er * .35) + '" r="' + (er * .35) + '" fill="#fff"/><circle cx="' + (e + er * .35) + '" cy="' + (ey - er * .35) + '" r="' + (er * .35) + '" fill="#fff"/>';
    var my = r * 0.3, mw = r * 0.32, sw = r * 0.09;
    if (mood === 'wow') out += '<ellipse cx="0" cy="' + (my + r * .05) + '" rx="' + (r * .12) + '" ry="' + (r * .16) + '" fill="' + col + '"/>';
    else if (mood === 'think' || mood === 'tired') out += '<path d="M' + (-mw * .7) + ' ' + (my + r * .05) + ' q' + (mw * .7) + ' ' + (-r * .06) + ' ' + (mw * 1.4) + ' 0" stroke="' + col + '" stroke-width="' + sw + '" fill="none" stroke-linecap="round"/>';
    else if (mood === 'sad') out += '<path d="M' + (-mw) + ' ' + (my + r * .12) + ' q' + mw + ' ' + (-r * .22) + ' ' + (2 * mw) + ' 0" stroke="' + col + '" stroke-width="' + sw + '" fill="none" stroke-linecap="round"/>';
    else out += '<path d="M' + (-mw) + ' ' + my + ' q' + mw + ' ' + (r * .3) + ' ' + (2 * mw) + ' 0" stroke="' + col + '" stroke-width="' + sw + '" fill="none" stroke-linecap="round"/>' +
      '<circle cx="' + (-r * .62) + '" cy="' + (r * .18) + '" r="' + (r * .13) + '" fill="#ff8fa3" opacity=".6"/><circle cx="' + (r * .62) + '" cy="' + (r * .18) + '" r="' + (r * .13) + '" fill="#ff8fa3" opacity=".6"/>';
    return out;
  }
  var BG = {
    sky: '<rect width="320" height="200" fill="#bfe4ff"/><rect y="165" width="320" height="35" fill="#8fd16a"/>',
    sea: '<rect width="320" height="200" fill="#bfe4ff"/><rect y="95" width="320" height="105" fill="#3d8bfd"/><path d="M0 95 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 v10 H0z" fill="#69a8ff"/>',
    meadow: '<rect width="320" height="200" fill="#c9ecff"/><ellipse cx="80" cy="190" rx="200" ry="60" fill="#8fd16a"/><ellipse cx="280" cy="195" rx="160" ry="50" fill="#7cc35a"/>',
    ground: '<rect width="320" height="200" fill="#c9ecff"/><rect y="110" width="320" height="90" fill="#a8774b"/><rect y="150" width="320" height="50" fill="#8b5e38"/><rect y="104" width="320" height="10" fill="#7cc35a"/>' +
      '<circle cx="40" cy="140" r="5" fill="#c9a27a"/><circle cx="250" cy="130" r="6" fill="#c9a27a"/><circle cx="290" cy="175" r="5" fill="#6f4a2b"/><circle cx="70" cy="180" r="4" fill="#6f4a2b"/>',
    inside: '<rect width="320" height="200" fill="#f6e3c4"/><rect y="150" width="320" height="50" fill="#c9a27a"/><path d="M0 150 H320" stroke="#a8774b" stroke-width="3"/>' +
      '<g fill="#ead2ab"><rect x="10" y="20" width="40" height="18" rx="2"/><rect x="60" y="20" width="40" height="18" rx="2"/><rect x="35" y="44" width="40" height="18" rx="2"/><rect x="250" y="30" width="40" height="18" rx="2"/><rect x="270" y="54" width="40" height="18" rx="2"/></g>',
    castle: '<rect width="320" height="200" fill="#cfe9ff"/><ellipse cx="160" cy="200" rx="260" ry="50" fill="#8fd16a"/>',
    body: '<rect width="320" height="200" fill="#ffd9d2"/><path d="M-10 40 Q160 0 330 40 V160 Q160 200 -10 160z" fill="#ffb3a7"/><path d="M-10 60 Q160 25 330 60 V140 Q160 175 -10 140z" fill="#ff9d8f" opacity=".6"/>',
    street: '<rect width="320" height="200" fill="#d6ecff"/><rect x="0" y="60" width="70" height="80" fill="#f7c873"/><rect x="250" y="50" width="70" height="90" fill="#9ec5f8"/><rect x="10" y="75" width="18" height="18" fill="#fff"/><rect x="40" y="75" width="18" height="18" fill="#fff"/><rect x="262" y="66" width="18" height="18" fill="#fff"/><rect x="290" y="66" width="18" height="18" fill="#fff"/>' +
      '<rect y="140" width="320" height="10" fill="#c9ced8"/><rect y="150" width="320" height="50" fill="#6b7280"/><path d="M0 176 H320" stroke="#fff" stroke-width="3" stroke-dasharray="18 14"/>',
    night: '<rect width="320" height="200" fill="#1d2a52"/><circle cx="270" cy="40" r="16" fill="#fff6c9"/><circle cx="262" cy="36" r="16" fill="#1d2a52"/><g fill="#fff"><circle cx="40" cy="30" r="1.6"/><circle cx="90" cy="55" r="1.3"/><circle cx="150" cy="25" r="1.6"/><circle cx="200" cy="60" r="1.2"/></g><rect y="150" width="320" height="50" fill="#3a3f4b"/>',
    room: '<rect width="320" height="200" fill="#fff1dd"/><rect y="160" width="320" height="40" fill="#d9b48a"/><rect x="20" y="30" width="60" height="50" rx="4" fill="#bfe4ff" stroke="#c9a27a" stroke-width="4"/><path d="M50 30 V80 M20 55 H80" stroke="#c9a27a" stroke-width="3"/>',
    lab: '<rect width="320" height="200" fill="#e9f4ff"/><rect y="165" width="320" height="35" fill="#b98b5e"/><rect x="0" y="160" width="320" height="8" fill="#8b5e38"/><g stroke="#cfe0f5" stroke-width="2"><path d="M0 40 H320 M0 80 H320 M0 120 H320"/></g>'
  };
  var P = {
    sun: function () { var r = ''; for (var i = 0; i < 8; i++) r += '<rect x="-3" y="-34" width="6" height="12" rx="3" fill="#ffc83d" transform="rotate(' + (i * 45) + ')"/>'; return r + '<circle r="20" fill="#ffd84d"/>' + face('happy', 14, '#8a5a00'); },
    drop: function (v) { return '<path d="M0 -26 C10 -12 18 -2 18 8 A18 18 0 0 1 -18 8 C-18 -2 -10 -12 0 -26z" fill="#5aa9ff" stroke="#2a73d9" stroke-width="2"/><ellipse cx="-7" cy="-2" rx="3" ry="6" fill="#fff" opacity=".7"/>' + g(0, 8, 1, face(v || 'happy', 11)); },
    fish: function () { return '<ellipse rx="18" ry="10" fill="#ff9f43"/><path d="M16 0 L30 -10 L30 10z" fill="#ff7a1a"/><circle cx="-9" cy="-2" r="2.5" fill="#222"/>'; },
    vapor: function () { return '<g fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"><path d="M-40 40 q-8 -12 0 -24 t0 -24"/><path d="M0 50 q-8 -12 0 -24 t0 -24 t0 -24"/><path d="M40 40 q-8 -12 0 -24 t0 -24"/></g>'; },
    cloud: function () { return '<g fill="#fff"><circle cx="-30" cy="5" r="20"/><circle cx="0" cy="-8" r="28"/><circle cx="32" cy="4" r="22"/><rect x="-50" y="5" width="100" height="22" rx="11"/></g>'; },
    raincloud: function () { return '<g fill="#8c9bb5"><circle cx="-30" cy="5" r="20"/><circle cx="0" cy="-8" r="28"/><circle cx="32" cy="4" r="22"/><rect x="-50" y="5" width="100" height="22" rx="11"/></g><g stroke="#5aa9ff" stroke-width="3" stroke-linecap="round"><path d="M-30 36 l-4 10 M-5 40 l-4 10 M20 36 l-4 10 M40 42 l-4 10"/></g>'; },
    rain: function () { var r = '<g stroke="#5aa9ff" stroke-width="3" stroke-linecap="round">'; for (var i = 0; i < 9; i++) r += '<path d="M' + (-60 + i * 15) + ' ' + (-25 + (i % 3) * 12) + ' l-5 12"/>'; return r + '</g>'; },
    mountain: function (v) { return '<path d="M-90 10 L-20 -70 L20 -25 L45 -50 L110 10z" fill="#8a8fa8"/><path d="M-20 -70 L-38 -49 L-28 -45 L-18 -52 L-6 -46 L-2 -50z" fill="#fff"/>' + (v === 'snow' ? '<path d="M45 -50 L32 -36 L45 -32 L58 -36z" fill="#fff"/><path d="M-90 10 L-60 -24 L-40 -14 L-20 -30 L0 -18 L20 -25 L45 -12 L110 10z" fill="#ffffff" opacity=".85"/>' : ''); },
    snow: function () { return '<g stroke="#ffffff" stroke-width="3" stroke-linecap="round"><path d="M0 -12 V12 M-10 -6 L10 6 M-10 6 L10 -6"/></g><circle r="3" fill="#dff1ff"/>'; },
    flower: function (v) { var c = v || '#ff6fa8', r = '<path d="M0 0 V40" stroke="#3f9b3a" stroke-width="4"/><ellipse cx="9" cy="26" rx="9" ry="4" fill="#4caf50" transform="rotate(-30 9 26)"/>'; for (var i = 0; i < 6; i++) r += '<ellipse cx="0" cy="-11" rx="7" ry="11" fill="' + c + '" transform="rotate(' + (i * 60) + ')"/>'; return r + '<circle r="7" fill="#ffd23f"/>'; },
    river: function () { return '<path d="M-180 10 C-100 -30 -60 40 0 0 S120 -30 180 10 V40 H-180z" fill="#5aa9ff"/><path d="M-120 6 q20 -8 40 0 M20 2 q20 -8 40 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>'; },
    tree: function (v) { var a = v === 'apple' ? '<g fill="#fff"><circle cx="-20" cy="-50" r="4"/><circle cx="12" cy="-62" r="4"/><circle cx="25" cy="-38" r="4"/><circle cx="-5" cy="-30" r="4"/><circle cx="-30" cy="-28" r="4"/></g><g fill="#ff9fc0"><circle cx="-20" cy="-50" r="1.6"/><circle cx="12" cy="-62" r="1.6"/><circle cx="25" cy="-38" r="1.6"/><circle cx="-5" cy="-30" r="1.6"/><circle cx="-30" cy="-28" r="1.6"/></g>' : '';
      return '<rect x="-7" y="-10" width="14" height="50" rx="4" fill="#8b5e38"/><circle cx="0" cy="-40" r="34" fill="#4caf50"/><circle cx="-22" cy="-25" r="20" fill="#5cbf60"/><circle cx="22" cy="-25" r="20" fill="#43a047"/>' + a; },
    rock: function () { return '<path d="M-50 20 Q-45 -20 -10 -25 Q30 -30 45 -5 Q55 15 50 20z" fill="#9e9e9e"/><path d="M-30 -5 q10 -10 25 -8" stroke="#bdbdbd" stroke-width="3" fill="none"/>'; },
    spring: function () { return '<path d="M0 0 q20 10 30 30 h-12 q-8 -14 -22 -20z" fill="#5aa9ff"/><circle cx="2" cy="-4" r="4" fill="#bfe4ff"/><circle cx="10" cy="-10" r="3" fill="#bfe4ff"/>'; },
    tap: function () { return '<rect x="-60" y="-10" width="60" height="16" rx="4" fill="#9aa4b2"/><rect x="-8" y="-10" width="22" height="28" rx="4" fill="#b8c1cc"/><rect x="-14" y="-24" width="34" height="8" rx="4" fill="#d14b4b"/><path d="M3 18 v30" stroke="#5aa9ff" stroke-width="5" stroke-linecap="round"/>'; },
    kid: function (v) { var c = v || '#ff8a3d'; return '<rect x="-14" y="-6" width="28" height="34" rx="10" fill="' + c + '"/><rect x="-12" y="26" width="9" height="20" rx="4" fill="#3b4a6b"/><rect x="3" y="26" width="9" height="20" rx="4" fill="#3b4a6b"/>' +
      '<path d="M-14 4 l-12 14 M14 4 l12 14" stroke="#f2c29b" stroke-width="7" stroke-linecap="round"/><circle cy="-22" r="17" fill="#f7d1b0"/><path d="M-17 -26 q2 -14 17 -14 q15 0 17 14 q-8 -6 -17 -5 q-9 -1 -17 5z" fill="#6b4226"/>' + g(0, -20, 1, face('happy', 14)); },
    adult: function (v) { return g(0, 0, 1.25, P.kid(v)); },
    grandpa: function () { return '<rect x="-34" y="-10" width="56" height="22" rx="10" fill="#7d8cb8"/><circle cx="34" cy="-6" r="15" fill="#f7d1b0"/><path d="M22 -14 q12 -10 24 0" stroke="#e8e8e8" stroke-width="5" fill="none"/>' + g(34, -4, 1, face('sad', 12)) + '<rect x="-60" y="2" width="30" height="8" rx="4" fill="#3b4a6b"/>'; },
    stranger: function () { return '<rect x="-16" y="-6" width="32" height="40" rx="10" fill="#6b7280"/><circle cy="-24" r="16" fill="#e8c4a2"/><rect x="-22" y="-42" width="44" height="6" rx="3" fill="#374151"/><rect x="-14" y="-56" width="28" height="16" rx="4" fill="#374151"/>' + g(0, -22, 1, face('happy', 13)); },
    boat: function () { return '<path d="M-40 0 H40 L28 18 H-28z" fill="#e2453c"/><path d="M0 0 V-50 L30 -8z" fill="#fff"/><path d="M0 -50 V0" stroke="#8b5e38" stroke-width="3"/>'; },
    cycle: function () {
      return '<circle r="62" fill="none" stroke="#3d8bfd" stroke-width="5" stroke-dasharray="10 8"/>' +
        '<path d="M58 -18 l6 12 l10 -8" fill="none" stroke="#3d8bfd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-58 18 l-6 -12 l-10 8" fill="none" stroke="#3d8bfd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        g(0, -66, .55, P.cloud()) + g(66, 6, .45, P.raincloud()) + g(0, 70, .5, '<path d="M-60 0 q20 -10 40 0 t40 0 t40 0" stroke="#3d8bfd" stroke-width="10" fill="none"/>') + g(-68, 0, .5, P.sun()) + g(0, 0, 1, P.drop('happy'));
    },
    castle: function () { return '<rect x="-80" y="-40" width="160" height="80" fill="#c7b9a3"/><rect x="-100" y="-70" width="40" height="110" fill="#b5a68e"/><rect x="60" y="-70" width="40" height="110" fill="#b5a68e"/><rect x="-25" y="-95" width="50" height="135" fill="#bcae96"/>' +
      '<g fill="#c7b9a3"><rect x="-100" y="-80" width="10" height="10"/><rect x="-80" y="-80" width="10" height="10"/><rect x="60" y="-80" width="10" height="10"/><rect x="80" y="-80" width="10" height="10"/><rect x="90" y="-80" width="10" height="10"/><rect x="-25" y="-105" width="10" height="10"/><rect x="-5" y="-105" width="10" height="10"/><rect x="15" y="-105" width="10" height="10"/></g>' +
      '<path d="M-18 40 V5 a18 18 0 0 1 36 0 V40z" fill="#6b4226"/><rect x="-6" y="-70" width="12" height="18" rx="6" fill="#3a3a48"/><rect x="-86" y="-45" width="10" height="16" rx="5" fill="#3a3a48"/><rect x="76" y="-45" width="10" height="16" rx="5" fill="#3a3a48"/>' +
      '<path d="M0 -105 V-130" stroke="#6b4226" stroke-width="3"/><path d="M0 -130 L26 -122 L0 -114z" fill="#e2453c"/>'; },
    moat: function () { return '<rect x="-160" y="-12" width="320" height="24" fill="#5aa9ff"/><path d="M-140 -2 q15 -6 30 0 M40 2 q15 -6 30 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>'; },
    bridge: function () { return '<rect x="-24" y="-4" width="48" height="26" fill="#a8774b"/><g stroke="#8b5e38" stroke-width="2"><path d="M-24 4 H24 M-24 12 H24"/></g><path d="M-24 -4 L-30 -60 M24 -4 L30 -60" stroke="#555" stroke-width="2" stroke-dasharray="3 2"/>'; },
    hay: function () { return '<path d="M-45 20 Q-40 -25 0 -28 Q40 -25 45 20z" fill="#f2c94c"/><g stroke="#d4a22c" stroke-width="2"><path d="M-30 15 l6 -20 M-10 15 l3 -25 M10 15 l-2 -24 M28 15 l-6 -20"/></g>'; },
    well: function () { return '<rect x="-24" y="-5" width="48" height="30" rx="4" fill="#9e9e9e"/><path d="M-24 5 H24 M-24 15 H24" stroke="#7d7d7d" stroke-width="2"/><path d="M-20 -5 V-40 M20 -5 V-40" stroke="#8b5e38" stroke-width="4"/><path d="M-28 -40 L0 -56 L28 -40z" fill="#b5483c"/><path d="M0 -40 V-15" stroke="#555" stroke-width="2"/><rect x="-5" y="-15" width="10" height="9" fill="#8b5e38"/>'; },
    fire: function () { return '<path d="M-25 20 H25" stroke="#6b4226" stroke-width="8" stroke-linecap="round"/><path d="M0 -30 C15 -10 20 0 14 12 Q0 22 -14 12 C-20 0 -12 -12 0 -30z" fill="#ff8a3d"/><path d="M0 -12 C7 -2 9 4 6 10 Q0 15 -6 10 C-8 4 -5 -2 0 -12z" fill="#ffd84d"/>'; },
    pot: function () { return '<path d="M-30 -20 H30 L24 14 Q0 24 -24 14z" fill="#3a3a48"/><rect x="-34" y="-24" width="68" height="8" rx="4" fill="#4b4b5c"/><g fill="#fff" opacity=".7"><circle cx="-8" cy="-32" r="4"/><circle cx="6" cy="-40" r="5"/><circle cx="-2" cy="-50" r="4"/></g>'; },
    bread: function () { return '<ellipse rx="30" ry="16" fill="#d9a15b"/><path d="M-14 -8 q4 8 0 16 M0 -10 q4 9 0 20 M14 -8 q4 8 0 16" stroke="#b07a35" stroke-width="2" fill="none"/>'; },
    anvil: function () { return '<path d="M-36 -10 H30 Q40 -10 44 -2 H20 L14 8 H-14 L-20 -2 H-36z" fill="#4b4f5c"/><rect x="-16" y="8" width="32" height="10" fill="#3a3d47"/><rect x="-24" y="18" width="48" height="10" rx="2" fill="#6b4226"/>'; },
    horseshoe: function () { return '<path d="M-16 16 V-2 A16 16 0 0 1 16 -2 V16" fill="none" stroke="#ff7a1a" stroke-width="8" stroke-linecap="round"/><g fill="#ffd84d"><circle cx="-16" cy="4" r="1.6"/><circle cx="16" cy="4" r="1.6"/><circle cx="-12" cy="-12" r="1.6"/><circle cx="12" cy="-12" r="1.6"/></g>'; },
    knight: function () { return '<rect x="-18" y="-6" width="36" height="40" rx="8" fill="#b8c1cc"/><rect x="-14" y="32" width="11" height="22" rx="4" fill="#9aa4b2"/><rect x="3" y="32" width="11" height="22" rx="4" fill="#9aa4b2"/>' +
      '<path d="M-18 4 l-12 14 M18 4 l12 14" stroke="#9aa4b2" stroke-width="8" stroke-linecap="round"/><circle cy="-24" r="17" fill="#f7d1b0"/>' + g(0, -22, 1, face('happy', 14)) +
      '<path d="M-18 -26 a18 18 0 0 1 36 0 v-4 h-36z" fill="#9aa4b2"/><path d="M0 -44 q8 -10 18 -6" stroke="#e2453c" stroke-width="5" fill="none" stroke-linecap="round"/>' + g(-30, 16, .45, P.shield()); },
    shield: function () { return '<path d="M-36 -40 H36 V0 Q36 34 0 48 Q-36 34 -36 0z" fill="#2f62c9" stroke="#e2b93b" stroke-width="5"/><g fill="#ffd84d"><circle cx="0" cy="-6" r="14"/><circle cx="-12" cy="-18" r="6"/><circle cx="12" cy="-18" r="6"/><rect x="-10" y="4" width="20" height="18" rx="6"/></g>' + g(0, -6, 1, face('happy', 11, '#7a4a00')); },
    wall: function () { var r = '<rect x="-160" y="-20" width="320" height="80" fill="#b5a68e"/>'; for (var i = 0; i < 9; i++) r += '<rect x="' + (-160 + i * 38) + '" y="-36" width="22" height="18" fill="#b5a68e"/>'; return r + '<rect x="-60" y="10" width="8" height="22" rx="4" fill="#3a3a48"/><rect x="52" y="10" width="8" height="22" rx="4" fill="#3a3a48"/>'; },
    horse: function () { return '<ellipse rx="34" ry="16" fill="#8b5e38"/><path d="M24 -6 L40 -34 L52 -28 L40 -2z" fill="#8b5e38"/><ellipse cx="50" cy="-30" rx="10" ry="7" fill="#8b5e38"/><path d="M36 -36 q-6 10 -10 24" stroke="#3a2412" stroke-width="5" fill="none"/>' +
      '<g stroke="#6b4226" stroke-width="6" stroke-linecap="round"><path d="M-24 10 V34 M-10 12 V34 M12 12 V34 M24 10 V34"/></g><circle cx="52" cy="-32" r="2" fill="#222"/><path d="M-34 -4 q-14 4 -12 20" stroke="#3a2412" stroke-width="5" fill="none"/>'; },
    scroll: function () { return '<rect x="-24" y="-16" width="48" height="32" fill="#fff3c9" stroke="#c9a27a" stroke-width="2"/><circle cx="-24" cy="0" r="5" fill="#d9b48a"/><circle cx="24" cy="0" r="5" fill="#d9b48a"/><path d="M-14 -6 H14 M-14 2 H10 M-14 10 H6" stroke="#9e8a6a" stroke-width="2"/><circle cx="10" cy="10" r="5" fill="#e2453c"/>'; },
    torch: function () { return '<rect x="-4" y="-10" width="8" height="40" fill="#6b4226"/><path d="M0 -36 C10 -24 12 -16 8 -10 Q0 -4 -8 -10 C-12 -16 -8 -24 0 -36z" fill="#ff8a3d"/><path d="M0 -24 C4 -18 5 -14 3 -11 Q0 -9 -3 -11 C-5 -14 -3 -18 0 -24z" fill="#ffd84d"/>'; },
    table: function () { return '<rect x="-80" y="-6" width="160" height="12" rx="4" fill="#8b5e38"/><path d="M-70 6 V40 M70 6 V40" stroke="#6b4226" stroke-width="8"/>' + g(-40, -14, .5, P.bread()) + '<circle cx="10" cy="-12" r="10" fill="#e2453c"/><rect x="40" y="-26" width="14" height="20" rx="3" fill="#e2b93b"/>'; },
    bone: function () { return '<g fill="#fff6e6" stroke="#e2cfa8" stroke-width="3"><circle cx="-90" cy="-14" r="16"/><circle cx="-90" cy="14" r="16"/><circle cx="90" cy="-14" r="16"/><circle cx="90" cy="14" r="16"/><rect x="-92" y="-16" width="184" height="32" rx="12"/></g><rect x="-70" y="-9" width="140" height="18" rx="9" fill="#ff8f8f" opacity=".6"/>'; },
    rbc: function (v) { return '<ellipse rx="24" ry="20" fill="#e2453c" stroke="#b52a22" stroke-width="2.5"/><ellipse rx="11" ry="8" fill="#c8352d" opacity=".55"/>' + g(0, 1, 1, face(v || 'happy', 14, '#3a0d0a')); },
    o2: function () { return '<circle r="14" fill="#7cc4ff" stroke="#3d8bfd" stroke-width="2"/><text y="5" text-anchor="middle" font-size="12" font-weight="800" fill="#0b3a7a">O₂</text>'; },
    co2: function () { return '<circle r="16" fill="#c4c9d4" stroke="#8a93a6" stroke-width="2"/><text y="5" text-anchor="middle" font-size="11" font-weight="800" fill="#3a3f4b">CO₂</text>'; },
    lungs: function () { return '<path d="M-4 -50 V-10 M4 -50 V-10 M0 -14 L-20 0 M0 -14 L20 0" stroke="#e98fa0" stroke-width="7" stroke-linecap="round" fill="none"/>' +
      '<path d="M-14 -20 C-40 -30 -60 0 -56 30 C-54 50 -30 52 -14 40z" fill="#ff8fa3"/><path d="M14 -20 C40 -30 60 0 56 30 C54 50 30 52 14 40z" fill="#ff8fa3"/>' + g(-34, 10, 1, face('happy', 12)) + g(34, 10, 1, face('happy', 12)); },
    heart: function () { return '<path d="M0 34 C-50 4 -44 -36 -18 -36 C-6 -36 0 -26 0 -20 C0 -26 6 -36 18 -36 C44 -36 50 4 0 34z" fill="#e2453c" stroke="#b52a22" stroke-width="3"/>' + g(0, -6, 1, face('happy', 16, '#3a0d0a')); },
    fork: function () { return '<path d="M-150 30 H-20 Q0 30 20 0 L60 -50 M-20 30 Q0 30 20 50 L60 90" stroke="#ff8f8f" stroke-width="34" fill="none" stroke-linecap="round"/><text x="70" y="-56" font-size="22">🧠</text><text x="70" y="84" font-size="22">⚽</text>'; },
    brain: function () { return '<path d="M-50 10 C-60 -20 -40 -45 -15 -42 C-5 -55 25 -55 32 -40 C55 -38 62 -10 50 8 C55 30 30 40 10 32 C-5 42 -35 40 -40 25 C-52 25 -55 18 -50 10z" fill="#ffb3c7" stroke="#e98fa0" stroke-width="3"/>' +
      '<path d="M-30 -20 q10 8 0 18 M0 -38 q-8 14 4 22 M24 -24 q-10 10 2 20 M-10 14 q12 -4 20 6" stroke="#e98fa0" stroke-width="3" fill="none"/>' + g(0, 0, 1, face('happy', 14)); },
    ball: function () { return '<circle r="16" fill="#fff" stroke="#333" stroke-width="2"/><path d="M0 -6 L6 -2 L4 5 L-4 5 L-6 -2z" fill="#333"/><path d="M0 -6 V-16 M6 -2 L15 -5 M4 5 L9 13 M-4 5 L-9 13 M-6 -2 L-15 -5" stroke="#333" stroke-width="1.5"/>'; },
    bandage: function () { return '<rect x="-40" y="-12" width="80" height="24" rx="12" fill="#f3c9a0" transform="rotate(-15)"/><rect x="-12" y="-10" width="24" height="20" rx="3" fill="#fff1e6" transform="rotate(-15)"/>'; },
    platelet: function () { return '<path d="M-14 -4 Q-10 -16 2 -12 Q16 -14 14 0 Q16 12 2 12 Q-14 14 -14 -4z" fill="#c78bf2" stroke="#9b6bff" stroke-width="2"/>' + g(0, 0, 1, face('happy', 10)); },
    wbc: function () { return '<circle r="24" fill="#f6f7ff" stroke="#b7bde0" stroke-width="3"/><path d="M-10 -4 q6 -10 14 -2 q8 -6 10 4 q-4 10 -12 6 q-10 6 -12 -8z" fill="#c9cdf2" opacity=".7"/><path d="M-26 -18 l-6 -6 M26 -18 l6 -6" stroke="#b7bde0" stroke-width="3" stroke-linecap="round"/>' + g(0, 4, 1, face('happy', 14)); },
    germ: function () { var r = '<circle r="14" fill="#9be08b"/>'; for (var i = 0; i < 8; i++) r += '<circle r="3.5" fill="#7cc35a" transform="rotate(' + (i * 45) + ') translate(0 -17)"/>'; return r + g(0, 0, 1, face('wow', 10)); },
    vein: function () { return '<path d="M-170 0 Q-80 -40 0 0 T170 0" stroke="#b8323a" stroke-width="56" fill="none" opacity=".55"/>'; },
    hive: function () { return '<path d="M-26 34 H26 Q34 34 32 24 L30 -16 Q28 -40 0 -40 Q-28 -40 -30 -16 L-32 24 Q-34 34 -26 34z" fill="#f2b33d" stroke="#c98a1a" stroke-width="2"/><g stroke="#c98a1a" stroke-width="3" fill="none"><path d="M-30 -14 H30 M-31 4 H31 M-32 20 H32"/></g><ellipse cx="0" cy="12" rx="7" ry="5" fill="#5a3a10"/>'; },
    bee: function (v) { var wing = '<ellipse cx="-6" cy="-18" rx="10" ry="13" fill="#e6f5ff" stroke="#9cc8e8" stroke-width="1.5" opacity=".9"/><ellipse cx="8" cy="-18" rx="10" ry="13" fill="#e6f5ff" stroke="#9cc8e8" stroke-width="1.5" opacity=".9"/>';
      return (v === 'dance' ? '<path d="M-50 20 q12 -16 24 0 t24 0 t24 0 t24 0" stroke="#e0a800" stroke-width="3" fill="none" stroke-dasharray="4 4"/>' : '') + wing +
        '<ellipse rx="22" ry="15" fill="#ffd23f" stroke="#3a2a00" stroke-width="2"/><path d="M-6 -14 V14 M6 -14 V14" stroke="#3a2a00" stroke-width="5"/><path d="M-22 0 L-30 0" stroke="#3a2a00" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="20" cy="-2" r="11" fill="#ffd23f" stroke="#3a2a00" stroke-width="2"/>' + g(21, -2, 1, face(v === 'dance' ? 'happy' : v || 'happy', 9)) + '<path d="M18 -12 q-2 -8 -6 -10 M24 -12 q2 -8 6 -10" stroke="#3a2a00" stroke-width="1.5" fill="none"/>'; },
    cake: function () { return '<path d="M-30 10 L0 -24 L30 10z" fill="#ffe0b2"/><rect x="-30" y="10" width="60" height="22" fill="#ff9fc0"/><rect x="-30" y="16" width="60" height="5" fill="#fff"/><circle cx="0" cy="-28" r="6" fill="#e2453c"/>'; },
    arrow: function () { return '<path d="M-30 0 H20" stroke="#e0a800" stroke-width="8" stroke-linecap="round"/><path d="M14 -14 L34 0 L14 14z" fill="#e0a800"/>'; },
    bowl: function () { return '<path d="M-40 -6 H40 Q38 24 0 26 Q-38 24 -40 -6z" fill="#7cc4ff" stroke="#3d8bfd" stroke-width="2"/><ellipse cy="-6" rx="40" ry="8" fill="#a8dbff" stroke="#3d8bfd" stroke-width="2"/><g fill="#9e9e9e"><ellipse cx="-14" cy="-6" rx="7" ry="4"/><ellipse cx="10" cy="-7" rx="8" ry="4"/></g>'; },
    honey: function () { return S.t('<rect x="-20" y="-16" width="40" height="40" rx="8" fill="#f2b33d" stroke="#c98a1a" stroke-width="2"/><rect x="-22" y="-24" width="44" height="10" rx="3" fill="#c98a1a"/><path d="M-12 -2 h24 v12 h-24z" fill="#fff3c9" opacity=".8"/><text y="8" text-anchor="middle" font-size="8" font-weight="800" fill="#8a5a00">MÉZ</text>'); },
    zebra: function () { var r = ''; for (var i = 0; i < 6; i++) r += '<rect x="' + (-60 + i * 22) + '" y="-12" width="12" height="44" fill="#fff"/>'; return r; },
    vest: function () { return '<g transform="translate(0 0)"><path d="M-14 -4 H14 V22 H-14z" fill="#d4ff3f" opacity=".95"/><path d="M-14 6 H14 M-14 14 H14" stroke="#c9ced8" stroke-width="3"/></g>'; },
    light: function (v) { var red = v === 'red' ? '#ff3b3b' : '#5a1f1f', grn = v === 'red' ? '#1f3a24' : '#3ddc6b';
      return '<rect x="-3" y="20" width="6" height="70" fill="#4b5563"/><rect x="-16" y="-40" width="32" height="62" rx="6" fill="#1f2937"/><circle cy="-24" r="10" fill="' + red + '"/>' +
        '<circle cy="6" r="10" fill="' + grn + '"' + (v === 'blink' ? ' class="mk-blink"' : '') + '/><path d="M-3 -30 h6 v12 h-6z M-2 0 l4 0 l2 12 h-8z" fill="#000" opacity=".25"/>'; },
    car: function () { return '<path d="M-50 10 V-6 Q-48 -12 -40 -14 L-26 -30 H22 L38 -14 Q50 -12 50 -4 V10z" fill="#e2453c"/><path d="M-22 -26 H-2 V-14 H-34z M2 -26 H20 L32 -14 H2z" fill="#cfe9ff"/><circle cx="-28" cy="12" r="10" fill="#222"/><circle cx="28" cy="12" r="10" fill="#222"/><circle cx="-28" cy="12" r="4" fill="#aaa"/><circle cx="28" cy="12" r="4" fill="#aaa"/><circle cx="46" cy="0" r="3" fill="#ffd84d"/>'; },
    ambulance: function () { return '<rect x="-60" y="-34" width="90" height="44" rx="4" fill="#fff" stroke="#c9ced8" stroke-width="2"/><path d="M30 -24 H48 L60 -6 V10 H30z" fill="#fff" stroke="#c9ced8" stroke-width="2"/><path d="M34 -20 H46 L54 -8 H34z" fill="#cfe9ff"/>' +
      '<rect x="-60" y="-6" width="120" height="6" fill="#e2453c"/><path d="M-22 -26 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 v-8 h8z" fill="#e2453c"/><rect x="-14" y="-42" width="16" height="8" rx="3" fill="#3d8bfd"/><circle cx="-36" cy="12" r="10" fill="#222"/><circle cx="36" cy="12" r="10" fill="#222"/>'; },
    stop: function () { return S.t('<path d="M-12 -30 H12 L30 -12 V12 L12 30 H-12 L-30 12 V-12z" fill="#e2453c" stroke="#fff" stroke-width="3"/><text y="7" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">NEM!</text>'); },
    door: function () { return '<rect x="-30" y="-60" width="60" height="100" rx="3" fill="#a8774b" stroke="#8b5e38" stroke-width="3"/><rect x="-22" y="-50" width="44" height="34" rx="3" fill="#b98b5e"/><circle cx="18" cy="0" r="4" fill="#e2b93b"/><circle cx="0" cy="-36" r="5" fill="#3a3a48"/>'; },
    phone: function () { return '<rect x="-24" y="-44" width="48" height="88" rx="8" fill="#1f2937"/><rect x="-19" y="-36" width="38" height="66" rx="3" fill="#e8f6ff"/><text y="4" text-anchor="middle" font-size="17" font-weight="900" fill="#e2453c">112</text><circle cy="36" r="4" fill="#4b5563"/>'; },
    dog: function () { return '<ellipse rx="24" ry="13" fill="#c98a4a"/><circle cx="24" cy="-12" r="13" fill="#c98a4a"/><ellipse cx="18" cy="-20" rx="5" ry="9" fill="#8b5e38" transform="rotate(-20 18 -20)"/>' + g(26, -12, 1, face('happy', 10)) +
      '<g stroke="#a8743c" stroke-width="5" stroke-linecap="round"><path d="M-16 10 V22 M-4 10 V22 M8 10 V22 M18 8 V22"/></g><path d="M-24 -4 q-10 -10 -6 -18" stroke="#c98a4a" stroke-width="5" fill="none" stroke-linecap="round"/>'; },
    plant: function (v) { var sad = v === 'sad', c = sad ? '#a3b36b' : '#4caf50';
      return '<path d="M-22 10 H22 L16 40 H-16z" fill="#d1694a"/><rect x="-25" y="4" width="50" height="9" rx="3" fill="#b8553a"/>' +
        '<path d="M0 6 V-30" stroke="' + c + '" stroke-width="4"/><ellipse cx="-12" cy="' + (sad ? -8 : -16) + '" rx="12" ry="6" fill="' + c + '" transform="rotate(' + (sad ? 30 : -20) + ' -12 -12)"/><ellipse cx="12" cy="' + (sad ? -14 : -22) + '" rx="12" ry="6" fill="' + c + '" transform="rotate(' + (sad ? -30 : 20) + ' 12 -18)"/>' +
        g(0, -40, sad ? .8 : 1, P.flower(sad ? '#d9a3b8' : '#ff6fa8').replace('<path d="M0 0 V40" stroke="#3f9b3a" stroke-width="4"/>', '')) + g(0, 24, 1, face(sad ? 'sad' : 'happy', 9, '#5a1f10')); },
    bulb: function () { return '<g stroke="#ffd84d" stroke-width="3" stroke-linecap="round"><path d="M0 -40 V-32 M-26 -28 l6 6 M26 -28 l-6 6 M-34 -4 h8 M34 -4 h-8"/></g><circle cy="-6" r="20" fill="#fff3a3" stroke="#e0b300" stroke-width="2"/><rect x="-9" y="12" width="18" height="12" rx="3" fill="#9aa4b2"/><path d="M-6 -8 q6 8 12 0" stroke="#e0b300" stroke-width="2" fill="none"/>'; },
    paper: function () { return '<rect x="-30" y="-36" width="60" height="72" rx="3" fill="#fff" stroke="#c9ced8" stroke-width="2"/><path d="M-20 -22 H20 M-20 -10 H16 M-20 2 H20 M-20 14 H10" stroke="#9ec5f8" stroke-width="3"/><path d="M12 22 l10 -26 l6 3 l-10 26z" fill="#ffb84d"/>'; },
    robot: function () { return '<rect x="-30" y="-20" width="60" height="50" rx="8" fill="#9ec5f8" stroke="#3d7bff" stroke-width="2"/><rect x="-24" y="-60" width="48" height="36" rx="8" fill="#b8d6ff" stroke="#3d7bff" stroke-width="2"/>' + g(0, -42, 1, face('happy', 16)) +
      '<path d="M0 -60 V-72" stroke="#3d7bff" stroke-width="3"/><circle cy="-75" r="4" fill="#e2453c"/><path d="M-30 -6 l-16 14 M30 -6 l16 14" stroke="#3d7bff" stroke-width="6" stroke-linecap="round"/><rect x="-20" y="30" width="12" height="16" fill="#3d7bff"/><rect x="8" y="30" width="12" height="16" fill="#3d7bff"/>'; },
    bottle: function () { return '<path d="M-14 -50 H14 V-40 Q24 -34 24 -20 V40 Q24 46 18 46 H-18 Q-24 46 -24 40 V-20 Q-24 -34 -14 -40z" fill="#d6f0ff" stroke="#7cb7e0" stroke-width="2" opacity=".95"/><path d="M-22 -4 H22 V40 Q22 44 18 44 H-18 Q-22 44 -22 40z" fill="#5aa9ff" opacity=".75"/><rect x="-14" y="-58" width="28" height="9" rx="2" fill="#3d8bfd"/>'; },
    glass: function () { return '<path d="M-22 -30 H22 L18 30 H-18z" fill="#e6f5ff" stroke="#9cc8e8" stroke-width="2"/><path d="M-20 -4 H20 L18 30 H-18z" fill="#5aa9ff" opacity=".75"/>'; },
    string: function () { return '<path d="M-40 10 C-30 -40 10 -40 20 -10 S40 30 60 30" stroke="#f6f0e3" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-40 10 C-30 -40 10 -40 20 -10 S40 30 60 30" stroke="#5aa9ff" stroke-width="2.5" fill="none" stroke-dasharray="5 6"/>'; },
    cube: function () { var c = ['#e2453c', '#ffd23f', '#2fb36d', '#3d7bff', '#ff8a3d', '#fff'], r = ''; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) r += '<rect x="' + (-30 + j * 20) + '" y="' + (-30 + i * 20) + '" width="18" height="18" rx="3" fill="' + c[(i * 3 + j * 2) % 6] + '"/>'; return '<rect x="-33" y="-33" width="66" height="66" rx="6" fill="#1f2937"/>' + r; },
    pen: function () { return '<g transform="rotate(-35)"><rect x="-6" y="-40" width="12" height="64" rx="5" fill="#3d7bff"/><path d="M-6 24 H6 L0 40z" fill="#c9ced8"/><circle cy="40" r="2" fill="#222"/><rect x="-7" y="-44" width="14" height="8" rx="3" fill="#1f4fbf"/></g>'; },
    match: function () { return '<rect x="-20" y="-6" width="40" height="30" rx="3" fill="#e2453c"/><rect x="-20" y="-6" width="40" height="8" fill="#ffd23f"/><g transform="rotate(20)"><rect x="18" y="-44" width="5" height="40" fill="#f2c94c"/><ellipse cx="20.5" cy="-46" rx="4.5" ry="6" fill="#b52a22"/></g>'; },
    trophy: function () { return '<path d="M-22 -34 H22 V-10 Q22 12 0 14 Q-22 12 -22 -10z" fill="#ffd23f" stroke="#c98a1a" stroke-width="2"/><path d="M-22 -28 q-16 0 -12 14 q4 10 14 10 M22 -28 q16 0 12 14 q-4 10 -14 10" stroke="#c98a1a" stroke-width="3" fill="none"/><rect x="-5" y="14" width="10" height="12" fill="#c98a1a"/><rect x="-18" y="26" width="36" height="10" rx="2" fill="#8b5e38"/><text y="-8" text-anchor="middle" font-size="16">⭐</text>'; }
  };
  var picN = 0;
  function picture(spec, label) {
    var parts = String(spec || 'sky').split('|'), bg = BG[parts[0]] || BG.sky, body = '';
    parts.slice(1).forEach(function (p) {
      var a = p.trim().split(/\s+/), fn = P[a[0]]; if (!fn) return;
      body += g(+a[1] || 0, +a[2] || 0, a[3] ? +a[3] : 1, fn(a[4]));
    });
    var cid = 'mkc' + (++picN);
    return '<svg class="mk-pic" viewBox="0 0 320 200" role="img" aria-label="' + esc(label || S.t('Illusztráció')) + '"><defs><clipPath id="' + cid + '"><rect width="320" height="200" rx="14"/></clipPath></defs><g clip-path="url(#' + cid + ')">' + bg + body + '</g></svg>';
  }
  S.mesePicture = picture;

  /* ================= mesepolc ================= */
  function crumbs(last, mid) { return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (mid ? S.t('<a href="#/mesek">Felfedező mesék</a><span>›</span>') : '') + '<span>' + esc(last) + '</span></nav>'; }
  function pageHub(main) {
    var M = S.MESEK || [], st = store(), uni = S.level === 'egyetem';
    var got = M.filter(function (m) { return st[m.id] && st[m.id].n; }).length;
    main.innerHTML = crumbs(S.t('Felfedező mesék')) +
      '<div class="mk-page"><section class="mk-hero">' + (S.kabala ? '<span class="mt-kabala">' + S.kabala('magyaraz', 104) + '</span>' : '') + S.t('<h1>📖 Felfedező mesék</h1><p class="lead">Interaktív történetek, amelyekben <b>te döntesz</b>! Közben sok érdekeset megtudsz a természetről, a testedről, a múltról és arról, hogyan vigyázz magadra.</p>') +
      (ttsOk ? '<label class="kk-tts"><input type="checkbox" id="mk-auto"' + (autoRead() ? ' checked' : '') + S.t('> 🔊 Olvassa fel a meséket magától</label>') : '') + '</section>' +
      '<div class="mk-shelf">' + M.map(function (m) {
        var x = st[m.id] || {}, start = m.scenes[m.start];
        return '<a class="mk-book" href="#/mesek/' + m.id + '" style="--mk:' + m.color + '"><span class="mk-cover">' + picture(start.pic, m.title) + '</span>' +
          '<span class="mk-meta"><b>' + m.icon + ' ' + esc(m.title) + '</b><small>' + esc(m.summary) + '</small><em>' + esc(m.topic) + '</em>' +
          '<span class="mk-state">' + (x.n ? new Array((x.st || 0) + 1).join('⭐') + ' · ' + m.sticker + S.t(' megvan · ') + fmt(x.s || 0) + S.t(' pont') : S.t('✨ Új mese')) + '</span></span></a>'; }).join('') + '</div>' +
      '<section class="card pad mk-album"><h2>🏷️ Matricaalbumom <small class="muted">' + got + ' / ' + M.length + '</small></h2><div class="mk-stickers">' + M.map(function (m) {
        var has = st[m.id] && st[m.id].n;
        return '<span class="mk-sticker' + (has ? ' on' : '') + '" title="' + esc(has ? m.stickerName : S.t('Olvasd végig: ') + m.title) + '"><i>' + (has ? m.sticker : '❔') + '</i><small>' + esc(has ? m.stickerName : S.t('Még nincs meg')) + '</small></span>'; }).join('') + '</div></section>' +
      (S.routes && S.routes.szamolas ? S.t('<p><a class="btn" href="#/szamolas">🧮 Számolás játszva – matekjátékok →</a></p>') : '') +
      '<details class="card pad kk-parent"' + (uni ? ' open' : '') + S.t('><summary><b>👪 Szülőknek, tanítóknak</b></summary><ul>') +
      S.t('<li>Minden mese 10–16 jelenetből áll; a gyerek 2–3 lehetőség közül választ. A „rossz” döntés sosem büntet: egy kedves jelenet elmagyarázza, miért jobb a másik út, és visszavezet.</li>') +
      S.t('<li>Mesénként 3–5 kis kérdés van, egyetlen helyes válasszal; a válasz után rövid magyarázat jön.</li>') +
      S.t('<li>Pontozás: jó válaszonként 100 pont, a mese végéért 300 pont. Csillag: minden kérdés jó = 3 ⭐, kétharmada jó = 2 ⭐, egyébként 1 ⭐ (a végigolvasás is ér egy csillagot).</li>') +
      S.t('<li>A 🔊 gomb felolvassa a jelenetet (a böngésző beépített felolvasójával – magyar hang kell hozzá az eszközön).</li>') +
      S.t('<li>Az egyetemi 🎓 szinten a mesék végén részletesebb, felnőtteknek szóló háttér is megjelenik.</li></ul></details></div>');
    var ab = main.querySelector('#mk-auto'); if (ab) ab.addEventListener('change', function () { S.store.set('kicsi.felolvas', ab.checked); });
  }

  /* ================= egy mese ================= */
  function pageStory(main, m) {
    var run = { cur: m.start, hist: [], asked: 0, good: 0, seen: {}, answered: {}, t0: Date.now() };
    main.innerHTML = crumbs(m.title, true) + '<div class="mk-page" style="--mk:' + m.color + '"><h1 class="mk-title">' + m.icon + ' ' + esc(m.title) + '</h1><div id="mk-root"' + (S.lang !== 'hu' && !m._tr ? ' lang="hu"' : '') + '></div></div>';
    var root = main.querySelector('#mk-root');
    function alive() { return document.body.contains(root); }
    function count() { return Object.keys(run.seen).length; }
    function show(id) {
      if (!alive()) return;
      hush();
      var sc = m.scenes[id]; if (!sc) return;
      run.cur = id; run.seen[id] = 1;
      var detour = /\db$/.test(id);
      root.innerHTML = '<article class="mk-scene card' + (detour ? ' detour' : '') + '">' +
        '<div class="mk-picbox">' + picture(sc.pic, plain(sc.text).slice(0, 80)) + '</div>' +
        '<div class="mk-body"><div class="mk-top"><span class="mk-step">📍 ' + count() + S.t('. jelenet') + (detour ? S.t(' · 💡 Kitérő') : '') + '</span>' +
        (ttsOk ? '<button type="button" class="kk-say" id="mk-say" aria-label="Felolvasom">🔊</button>' : '') + '</div>' +
        '<p class="mk-text">' + sc.text + '</p><div id="mk-q"></div><div id="mk-ch" class="mk-ch"></div>' +
        (run.hist.length ? S.t('<p class="mk-backp"><button type="button" class="btn sm" id="mk-back">↩ Vissza az előző jelenethez</button></p>') : '') + '</div></article>';
      var sb = root.querySelector('#mk-say'); if (sb) sb.addEventListener('click', function () { speak(plain(sc.text)); });
      var bb = root.querySelector('#mk-back'); if (bb) bb.addEventListener('click', function () { var p = run.hist.pop(); if (p) show(p); });
      if (sc.q && !run.answered[id]) quiz(sc, id); else choices(sc);
      if (autoRead()) speak(plain(sc.text));
      window.scrollTo(0, Math.max(0, main.offsetTop - 10));
    }
    function quiz(sc, id) {
      var box = root.querySelector('#mk-q'), q = sc.q, order = shuffle(q.a.map(function (_, i) { return i; }));
      box.innerHTML = S.t('<div class="mk-quiz"><b class="mk-qh">❓ Kis kérdés</b><p>') + esc(q.q) + ' ' + (ttsOk ? S.t('<button type="button" class="kk-say sm" id="mk-qsay" aria-label="Kérdés felolvasása">🔊</button>') : '') + '</p>' +
        '<div class="mk-ans">' + order.map(function (i, k) { return '<button type="button" class="kk-opt c' + k + '" data-i="' + i + '">' + esc(q.a[i]) + '</button>'; }).join('') + '</div><div class="mk-why" id="mk-why" aria-live="polite"></div></div>';
      var qs = box.querySelector('#mk-qsay'); if (qs) qs.addEventListener('click', function () { speak(q.q + ' ' + order.map(function (i) { return q.a[i]; }).join('? Vagy: ') + '?'); });
      box.querySelector('.mk-ans').addEventListener('click', function (e) {
        var b = e.target.closest('[data-i]'); if (!b || run.answered[id]) return;
        var ok = +b.dataset.i === q.ok; run.answered[id] = ok ? 1 : -1; run.asked++; if (ok) run.good++;
        box.querySelectorAll('[data-i]').forEach(function (x) { x.disabled = true; if (+x.dataset.i === q.ok) x.classList.add('good'); });
        if (!ok) b.classList.add('bad');
        var w = box.querySelector('#mk-why');
        w.className = 'mk-why ' + (ok ? 'ok' : 'no');
        w.innerHTML = (ok ? '<b>' + (K.praise ? K.praise() : S.t('Ügyes!')) + S.t('</b> +100 pont ⭐ ') : S.t('<b>Nem egészen – de most már tudod!</b> ')) + esc(q.why);
        if (ok) burst(b);
        if (autoRead()) speak((ok ? S.t('Így van! ') : S.t('Nem egészen. ')) + q.why);
        choices(sc);
      });
    }
    function choices(sc) {
      var box = root.querySelector('#mk-ch'), list = sc.ch || (sc.next ? [[S.t('Tovább ➜'), sc.next]] : []);
      if (sc.end) list = [[S.t('🏁 A mese vége – nézzük, mit tanultál!'), '__end']];
      box.innerHTML = list.map(function (c, i) { return '<button type="button" class="mk-choice c' + i + '" data-to="' + esc(c[1]) + '">' + esc(c[0]) + '</button>'; }).join('');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-to]'); if (!b) return;
        if (b.dataset.to === '__end') { finish(); return; }
        run.hist.push(run.cur); show(b.dataset.to);
      });
    }
    function finish() {
      hush();
      var stars = run.asked && run.good === run.asked ? 3 : run.asked && run.good / run.asked >= 2 / 3 ? 2 : 1;
      var score = run.good * 100 + 300, all = store(), x = all[m.id] || { n: 0, st: 0, s: 0 }, first = !x.n, rec = score > (x.s || 0);
      x.n = (x.n || 0) + 1; x.st = Math.max(x.st || 0, stars); x.s = Math.max(x.s || 0, score); x.at = Date.now(); all[m.id] = x; S.store.set('mesek', all);
      if (S.classEvent) S.classEvent({ type: 'jatek', gid: 'kicsiknek', tid: 'mese-' + m.id, subject: 'kicsiknek', topic: 'mese-' + m.id, sn: S.t('🧸 Kicsiknek'), tn: '📖 ' + m.title,
        score: score, correct: run.good, total: run.asked, stars: stars, ms: Date.now() - run.t0, label: S.t('📖 Felfedező mese – ') + m.title, href: '#/mesek/' + m.id });
      var uni = S.level === 'egyetem', next = (S.MESEK || []).filter(function (z) { return z.id !== m.id && !(all[z.id] && all[z.id].n); })[0];
      root.innerHTML = '<article class="mk-end card"><div class="mk-sticker-big" id="mk-stk"><i>' + m.sticker + '</i><small>' + esc(m.stickerName) + (first ? S.t(' – új matrica!') : '') + '</small></div>' +
        '<div class="kk-bigstars">' + [1, 2, 3].map(function (k) { return '<span class="' + (k <= stars ? 'on' : '') + '" style="animation-delay:' + (k * 220) + 'ms">★</span>'; }).join('') + '</div>' +
        S.t('<h2>Végigolvastad: ') + esc(m.title) + '!</h2><p class="kk-endpts"><b>' + fmt(score) + S.t('</b> pont</p>') +
        '<p class="muted">' + run.good + S.t(' jó válasz ') + run.asked + S.t(' kérdésből · ') + count() + S.t(' jelenet') + (rec && !first ? S.t(' · 🏆 Új rekord!') : '') + '</p>' +
        S.t('<section class="mk-learn"><h3>🎓 Mit tanultál?</h3><ul>') + m.learn.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>' +
        (ttsOk ? S.t('<button type="button" class="btn" id="mk-lsay">🔊 Olvasd fel</button>') : '') + '</section>' +
        (m.more ? '<details class="mk-more"' + (uni ? ' open' : '') + S.t('><summary>👪 Szülőknek, nagyobbaknak – egy kicsit részletesebben</summary><p>') + esc(m.more) + '</p></details>' : '') +
        S.t('<p class="kk-endbtns"><button type="button" class="btn kk-big" id="mk-again">🔁 Újra, másik úton</button> ') + (next ? '<a class="btn primary kk-big" href="#/mesek/' + next.id + '">' + next.icon + S.t(' Következő mese</a> ') : '') +
        '<a class="btn kk-big" href="#/mesek">📚 Mesepolc</a></p></article>';
      setTimeout(function () { if (alive()) burst(root.querySelector('#mk-stk')); }, 300);
      var ls = root.querySelector('#mk-lsay'); if (ls) ls.addEventListener('click', function () { speak(S.t('Mit tanultál? ') + m.learn.map(plain).join(' ')); });
      root.querySelector('#mk-again').addEventListener('click', function () { run = { cur: m.start, hist: [], asked: 0, good: 0, seen: {}, answered: {}, t0: Date.now() }; show(m.start); });
      if (autoRead()) speak(S.t('Ügyes vagy! Végigolvastad a mesét, és ') + score + S.t(' pontot szereztél.'));
      window.scrollTo(0, 0);
    }
    show(m.start);
  }

  S.addRoute('mesek', { title: S.t('Felfedező mesék'), nav: '', page: function (main, rest) {
    hush();
    var id = rest && rest[0];
    if (!id) { pageHub(main); return; }
    var m = (S.MESEK || []).filter(function (x) { return x.id === id; })[0];
    if (!m) return false;
    pageStory(main, m);
  } });
})();
