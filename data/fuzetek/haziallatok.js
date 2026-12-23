/* „Miért? Hogyan?” képes füzet – Háziállatok és kedvencek (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper(c) { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', [c || '#fbf5ea', mix(c || '#fbf5ea', -0.04)]) + '"/>'; }
  function f1(n) { return (+n).toFixed(1); }
  function fur(c) { return K.grad('l', [mix(c, 0.22), c, mix(c, -0.2)], { x1: 0.2, y1: 0, x2: 0.5, y2: 1 }); }
  function arr(x1, y1, x2, y2, c, w) {
    var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 2) * 1.6;
    return '<path d="M' + x1 + ' ' + y1 + ' L' + f1(x2 - Math.cos(a) * h * 0.7) + ' ' + f1(y2 - Math.sin(a) * h * 0.7) + '" stroke="' + (c || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" fill="none"/>' +
      '<polygon points="' + x2 + ',' + y2 + ' ' + f1(x2 - h * Math.cos(a - 0.45)) + ',' + f1(y2 - h * Math.sin(a - 0.45)) + ' ' + f1(x2 - h * Math.cos(a + 0.45)) + ',' + f1(y2 - h * Math.sin(a + 0.45)) + '" fill="' + (c || INK) + '"/>';
  }
  function heart(x, y, r, c) { return '<path d="M' + x + ' ' + (y + r) + ' C' + (x - r * 1.6) + ' ' + (y - r * 0.2) + ' ' + (x - r * 0.9) + ' ' + (y - r * 1.4) + ' ' + x + ' ' + (y - r * 0.5) + ' C' + (x + r * 0.9) + ' ' + (y - r * 1.4) + ' ' + (x + r * 1.6) + ' ' + (y - r * 0.2) + ' ' + x + ' ' + (y + r) + ' Z" fill="' + (c || '#e8505b') + '" stroke="' + INK + '" stroke-width="1.2"/>'; }
  function g(x, y, s, flip) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ')" stroke="' + INK + '" stroke-width="' + (1.6 / s).toFixed(2) + '" stroke-linejoin="round" stroke-linecap="round">'; }

  /* ---------- állatrajzok (mind jobbra néz, talppont (x, y)) ---------- */
  /* kutya / farkas állva. o: { c, c2 (has, pofa), ear: 'up'|'flop'|'back', tail: 'up'|'down'|'wag', bow, flip, collar } */
  function dog(x, y, s, o) {
    o = o || {};
    var c = o.c || '#c98a4a', c2 = o.c2 || mix(c, 0.55), far = mix(c, -0.22), w = (1.6 / s).toFixed(2);
    function fleg(x0, col) { return '<path d="M' + (x0 - 6) + ' -46 L' + (x0 - 5) + ' -6 C' + (x0 - 6) + ' -1 ' + (x0 - 3) + ' 0 ' + x0 + ' 0 L' + (x0 + 9) + ' 0 C' + (x0 + 11) + ' 0 ' + (x0 + 10) + ' -4 ' + (x0 + 5) + ' -5 L' + (x0 + 6) + ' -46 Z" fill="' + col + '"/>'; }
    function hleg(x0, col) { return '<path d="M' + (x0 - 12) + ' -58 C' + (x0 - 16) + ' -42 ' + (x0 - 8) + ' -32 ' + (x0 - 2) + ' -26 L' + (x0 - 6) + ' -6 C' + (x0 - 7) + ' -1 ' + (x0 - 4) + ' 0 ' + (x0 - 1) + ' 0 L' + (x0 + 8) + ' 0 C' + (x0 + 10) + ' 0 ' + (x0 + 9) + ' -4 ' + (x0 + 5) + ' -5 L' + (x0 + 8) + ' -28 C' + (x0 + 12) + ' -38 ' + (x0 + 12) + ' -50 ' + (x0 + 8) + ' -60 Z" fill="' + col + '"/>'; }
    var tail = o.tail === 'down' ? 'M-46 -58 C-54 -46 -50 -34 -40 -28' : 'M-46 -64 C-60 -72 -64 -86 -58 -98';
    var ear = o.ear === 'flop' ? '<path d="M52 -100 C44 -98 40 -86 44 -78 C49 -76 54 -84 57 -96 Z" fill="' + far + '"/>' :
      o.ear === 'back' ? '<path d="M52 -97 L34 -100 L50 -90 Z" fill="' + far + '"/>' : '<path d="M50 -98 L52 -118 L63 -101 Z" fill="' + c + '"/><path d="M53 -100 L54 -112 L60 -102 Z" fill="' + mix(c, -0.35) + '" stroke="none"/>';
    var body = '<path d="' + tail + '" fill="none" stroke="' + INK + '" stroke-width="' + (9 + 3.2 / s).toFixed(1) + '"/><path d="' + tail + '" fill="none" stroke="' + c + '" stroke-width="9"/>' +
      (o.tail === 'wag' ? '<path d="M-70 -96 q-6 4 -4 10 M-74 -82 q-6 2 -6 8 M-50 -108 q2 -6 8 -6" fill="none" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' : '') +
      hleg(-30, far) +
      '<path d="M-50 -62 C-52 -74 -30 -76 0 -74 C24 -74 40 -78 48 -68 C54 -58 50 -42 40 -38 C20 -34 -20 -34 -40 -38 C-50 -42 -52 -54 -50 -62 Z" fill="' + fur(c) + '"/>' +
      '<path d="M-36 -38 C-10 -34 20 -34 38 -40 C30 -44 0 -44 -30 -42 Z" fill="' + c2 + '" stroke="none"/>' +
      hleg(-42, fur(c)) +
      '<path d="M34 -72 C38 -84 44 -92 52 -94 L64 -78 C58 -70 52 -62 46 -54 Z" fill="' + fur(c) + '"/>' +
      '<path d="M46 -96 C48 -104 62 -106 70 -100 C74 -96 76 -92 84 -90 C90 -88 92 -82 88 -78 C82 -74 72 -76 66 -74 C58 -72 50 -76 46 -84 Z" fill="' + fur(c) + '"/>' +
      '<path d="M70 -88 C78 -88 86 -86 88 -80 C82 -76 74 -77 68 -78 Z" fill="' + c2 + '" stroke="none"/>' + ear +
      '<ellipse cx="88" cy="-87" rx="3.4" ry="2.8" fill="#1d1d1d" stroke="none"/><circle cx="64" cy="-93" r="2.3" fill="#1d1d1d" stroke="none"/><circle cx="64.8" cy="-93.8" r=".7" fill="#fff" stroke="none"/>' +
      '<path d="M86 -80 C82 -78 76 -78 72 -80" fill="none" stroke-width="' + (1.1 / s).toFixed(2) + '"/>' +
      (o.tongue ? '<path d="M78 -79 C78 -72 84 -72 84 -79 Z" fill="#e8707a" stroke-width="' + (1 / s).toFixed(2) + '"/>' : '') +
      (o.collar ? '<path d="M42 -82 C46 -76 52 -70 58 -66" fill="none" stroke="#c0392b" stroke-width="5"/><circle cx="54" cy="-64" r="3" fill="#ffd23f" stroke-width="' + (1 / s).toFixed(2) + '"/>' : '');
    var front = fleg(36, far) + fleg(26, fur(c));
    if (o.bow) {
      body = '<g transform="rotate(16 -40 -50)">' + body + '</g>';
      front = '<path d="M26 -30 C40 -16 56 -10 76 -8 C82 -6 82 0 76 0 L56 0 C42 -2 28 -8 18 -18 Z" fill="' + far + '"/><path d="M20 -28 C34 -16 50 -8 70 -6 C76 -4 76 2 70 2 L50 2 C36 0 24 -6 12 -16 Z" fill="' + fur(c) + '"/>';
      return g(x, y, s, o.flip) + body + front + '</g>';
    }
    return g(x, y, s, o.flip) + front + body + '</g>';
  }
  /* ülő macska oldalnézetben */
  function cat(x, y, s, o) {
    o = o || {};
    var c = o.c || '#e39a4a', c2 = o.c2 || '#fbe8cf';
    return g(x, y, s, o.flip) +
      '<path d="M-24 -2 C-46 -2 -52 14 -26 12 C-6 10 12 6 26 2" fill="none" stroke="' + INK + '" stroke-width="' + (8 + 3.2 / s).toFixed(1) + '"/><path d="M-24 -2 C-46 -2 -52 14 -26 12 C-6 10 12 6 26 2" fill="none" stroke="' + c + '" stroke-width="8"/>' +
      '<path d="M-30 0 C-42 -12 -38 -42 -20 -58 C-10 -68 8 -70 14 -60 C20 -48 22 -24 20 0 Z" fill="' + fur(c) + '"/>' +
      (o.stripes !== false ? '<path d="M-30 0 C-42 -12 -38 -42 -20 -58 C-10 -68 8 -70 14 -60 C20 -48 22 -24 20 0 Z" fill="' + K.pat('waves', mix(c, -0.35), { op: 0.7, r: 80, s: 1.4, w: 2 }) + '" stroke="none"/>' : '') +
      '<path d="M-28 -6 C-36 -20 -26 -36 -10 -34 C4 -32 6 -14 0 -4 C-8 0 -22 0 -28 -6 Z" fill="' + fur(c) + '"/>' +
      '<path d="M-6 -2 C-6 -6 4 -6 6 -2 Z" fill="' + c2 + '"/>' +
      '<path d="M4 -50 C8 -36 8 -16 8 -4 C8 0 18 0 18 -3 C18 -18 18 -36 16 -52 Z" fill="' + fur(c) + '"/><path d="M8 -2 h10" fill="none" stroke-width="' + (1 / s).toFixed(2) + '"/>' +
      '<path d="M4 -84 L0 -104 L15 -90 Z" fill="' + fur(c) + '"/><path d="M5 -88 L3 -99 L11 -90 Z" fill="#f2b8b0" stroke="none"/>' +
      '<path d="M20 -91 L30 -106 L32 -86 Z" fill="' + fur(c) + '"/>' +
      '<ellipse cx="17" cy="-76" rx="17" ry="15" fill="' + K.ball(c, { k: 0.3 }) + '"/>' +
      '<path d="M22 -68 C26 -62 34 -62 36 -70 C34 -74 26 -74 22 -68 Z" fill="' + c2 + '" stroke="none"/>' +
      '<path d="M33 -74 L36 -72 L33 -70 Z" fill="#e08a8a" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      (o.sleep ? '<path d="M18 -79 q4 3 8 0" fill="none" stroke-width="' + (1.3 / s).toFixed(2) + '"/>' : '<path d="M18 -81 C20 -84 26 -84 28 -80 C26 -77 20 -77 18 -81 Z" fill="#9fc74a" stroke-width="' + (1 / s).toFixed(2) + '"/><ellipse cx="23" cy="-80.5" rx="1.1" ry="2.6" fill="#1d1d1d" stroke="none"/>') +
      '<path d="M32 -69 L56 -74 M32 -68 L56 -67 M31 -67 L54 -60" fill="none" stroke="#5a5a5a" stroke-width="' + (0.9 / s).toFixed(2) + '"/>' +
      '</g>';
  }
  /* ülő nyúl */
  function rabbit(x, y, s, o) {
    o = o || {};
    var c = o.c || '#b8a48a';
    return g(x, y, s, o.flip) +
      '<path d="M10 -58 C2 -84 4 -100 11 -100 C18 -99 20 -82 17 -60 Z" fill="' + mix(c, -0.12) + '"/>' +
      '<path d="M-34 0 C-44 -14 -38 -42 -12 -46 C6 -48 20 -40 22 -26 C24 -14 20 -4 14 0 Z" fill="' + fur(c) + '"/>' +
      '<circle cx="-36" cy="-18" r="8" fill="#ffffff"/>' +
      '<ellipse cx="-12" cy="-3" rx="20" ry="5" fill="' + fur(c) + '"/>' +
      '<path d="M10 -24 L12 -2 C12 0 20 0 20 -3 L18 -24 Z" fill="' + fur(c) + '"/>' +
      '<ellipse cx="24" cy="-50" rx="16" ry="12" transform="rotate(18 24 -50)" fill="' + K.ball(c, { k: 0.28 }) + '"/>' +
      '<path d="M16 -58 C8 -86 12 -104 19 -103 C27 -101 28 -82 24 -60 Z" fill="' + fur(c) + '"/><path d="M18 -64 C14 -84 16 -96 19 -97 C23 -95 23 -82 22 -64 Z" fill="#f2c0b8" stroke="none"/>' +
      '<circle cx="29" cy="-53" r="2.6" fill="#1d1d1d" stroke="none"/><circle cx="29.8" cy="-53.8" r=".8" fill="#fff" stroke="none"/>' +
      '<path d="M38 -44 L41 -45 L40 -41 Z" fill="#e08a8a" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      (o.teeth ? '<rect x="36" y="-41" width="5" height="6" rx="1" fill="#ffffff" stroke-width="' + (0.9 / s).toFixed(2) + '"/>' : '') +
      '<path d="M39 -42 L56 -46 M39 -41 L56 -39" fill="none" stroke="#5a5a5a" stroke-width="' + (0.8 / s).toFixed(2) + '"/>' +
      '</g>';
  }
  /* ló állva; o: { c, mane, rest (pihenő hátsó láb), sleep } */
  function horse(x, y, s, o) {
    o = o || {};
    var c = o.c || '#9a6a3e', m = o.mane || '#3a2a1e', far = mix(c, -0.22);
    function leg(x0, col) { return '<path d="M' + (x0 - 6) + ' -80 L' + (x0 - 5) + ' -14 L' + (x0 - 7) + ' -7 L' + (x0 + 7) + ' -7 L' + (x0 + 5) + ' -14 L' + (x0 + 6) + ' -80 Z" fill="' + col + '"/><path d="M' + (x0 - 7) + ' -7 L' + (x0 - 8) + ' 0 L' + (x0 + 8) + ' 0 L' + (x0 + 7) + ' -7 Z" fill="#3a3030"/>'; }
    function hind(x0, col, rest) {
      if (rest) return '<path d="M' + (x0 - 10) + ' -92 C' + (x0 - 16) + ' -70 ' + (x0 - 8) + ' -56 ' + (x0 + 2) + ' -50 L' + (x0 + 6) + ' -18 L' + (x0 + 8) + ' -10 L' + (x0 + 18) + ' -12 L' + (x0 + 14) + ' -20 L' + (x0 + 12) + ' -52 C' + (x0 + 10) + ' -66 ' + (x0 + 12) + ' -82 ' + (x0 + 16) + ' -92 Z" fill="' + col + '"/><path d="M' + (x0 + 8) + ' -10 L' + (x0 + 8) + ' -2 L' + (x0 + 18) + ' 0 L' + (x0 + 18) + ' -12 Z" fill="#3a3030"/>';
      return '<path d="M' + (x0 - 10) + ' -92 C' + (x0 - 16) + ' -70 ' + (x0 - 8) + ' -56 ' + (x0 - 2) + ' -50 L' + (x0 - 4) + ' -14 L' + (x0 - 6) + ' -7 L' + (x0 + 7) + ' -7 L' + (x0 + 5) + ' -14 L' + (x0 + 8) + ' -52 C' + (x0 + 8) + ' -66 ' + (x0 + 10) + ' -82 ' + (x0 + 16) + ' -92 Z" fill="' + col + '"/><path d="M' + (x0 - 6) + ' -7 L' + (x0 - 7) + ' 0 L' + (x0 + 8) + ' 0 L' + (x0 + 7) + ' -7 Z" fill="#3a3030"/>';
    }
    return g(x, y, s, o.flip) +
      leg(52, far) + hind(-46, far) +
      '<path d="M-70 -104 C-86 -98 -94 -72 -90 -40 C-84 -48 -80 -62 -76 -72 C-74 -84 -70 -94 -64 -98 Z" fill="' + m + '"/>' +
      '<path d="M-72 -100 C-74 -120 -40 -126 0 -122 C30 -120 48 -124 58 -114 C68 -102 64 -80 50 -74 C20 -68 -30 -68 -58 -74 C-70 -78 -74 -88 -72 -100 Z" fill="' + fur(c) + '"/>' +
      hind(-60, fur(c), o.rest) + leg(40, fur(c)) +
      '<path d="M36 -114 C44 -140 58 -162 74 -170 L90 -152 C80 -142 70 -122 62 -96 Z" fill="' + fur(c) + '"/>' +
      '<path d="M40 -120 C46 -144 58 -162 72 -172 L76 -166 C64 -154 52 -138 48 -116 Z" fill="' + m + '"/>' +
      '<path d="M70 -172 C78 -180 90 -178 96 -168 C102 -152 112 -138 114 -130 C116 -122 108 -118 102 -120 C94 -124 86 -136 76 -148 C70 -156 66 -164 70 -172 Z" fill="' + fur(c) + '"/>' +
      '<path d="M74 -172 L76 -186 L83 -174 Z" fill="' + fur(c) + '"/><path d="M70 -174 C74 -180 80 -180 84 -176 C80 -170 74 -166 70 -168 Z" fill="' + m + '"/>' +
      (o.sleep ? '<path d="M84 -160 q4 3 8 0" fill="none" stroke-width="' + (1.4 / s).toFixed(2) + '"/>' : '<circle cx="88" cy="-160" r="2.6" fill="#1d1d1d" stroke="none"/><circle cx="88.8" cy="-160.8" r=".8" fill="#fff" stroke="none"/>') +
      '<ellipse cx="108" cy="-127" rx="2" ry="3" fill="#3a2a2a" stroke="none"/><path d="M104 -120 C108 -118 112 -120 114 -124" fill="none" stroke-width="' + (1 / s).toFixed(2) + '"/>' +
      '</g>';
  }
  /* fekvő ló (lábait maga alá húzva) */
  function horseLying(x, y, s) {
    var c = '#c9a070', m = '#5a3a22';
    return g(x, y, s) + '<g transform="translate(0 70)">' +
      '<path d="M-72 -100 C-74 -120 -40 -126 0 -122 C30 -120 48 -124 58 -114 C68 -102 64 -80 50 -74 C20 -68 -30 -68 -58 -74 C-70 -78 -74 -88 -72 -100 Z" fill="' + fur(c) + '"/>' +
      '<path d="M-70 -100 C-90 -96 -100 -82 -96 -70 C-90 -76 -82 -86 -70 -92 Z" fill="' + m + '"/>' +
      '<path d="M36 -114 C44 -140 58 -162 74 -170 L90 -152 C80 -142 70 -122 62 -96 Z" fill="' + fur(c) + '"/>' +
      '<path d="M40 -120 C46 -144 58 -162 72 -172 L76 -166 C64 -154 52 -138 48 -116 Z" fill="' + m + '"/>' +
      '<path d="M70 -172 C78 -180 90 -178 96 -168 C102 -152 112 -138 114 -130 C116 -122 108 -118 102 -120 C94 -124 86 -136 76 -148 C70 -156 66 -164 70 -172 Z" fill="' + fur(c) + '"/>' +
      '<path d="M74 -172 L76 -186 L83 -174 Z" fill="' + fur(c) + '"/><path d="M84 -160 q4 3 8 0" fill="none"/>' +
      '<ellipse cx="108" cy="-127" rx="2" ry="3" fill="#3a2a2a" stroke="none"/></g>' +
      '<path d="M20 -6 C34 -12 60 -10 72 -4 C76 0 72 4 66 4 L24 4 C16 2 14 -2 20 -6 Z" fill="' + fur(c) + '"/><path d="M66 -4 L76 -4 L76 4 L66 4 Z" fill="#3a3030"/>' +
      '<path d="M-58 -10 C-44 -18 -20 -14 -14 -4 C-12 2 -18 4 -24 4 L-56 4 C-62 2 -62 -6 -58 -10 Z" fill="' + fur(c) + '"/>' +
      '</g>';
  }
  /* tehén (feketetarka); o: { cut: true → a gyomornál átlátszóbb test } */
  function cow(x, y, s, o) {
    o = o || {};
    var c = '#f7f3ea', far = '#d9d3c6';
    function leg(x0, col) { return '<path d="M' + (x0 - 7) + ' -70 L' + (x0 - 6) + ' -8 L' + (x0 + 6) + ' -8 L' + (x0 + 7) + ' -70 Z" fill="' + col + '"/><path d="M' + (x0 - 6) + ' -8 L' + (x0 - 7) + ' 0 L' + (x0 + 7) + ' 0 L' + (x0 + 6) + ' -8 Z" fill="#3a3030"/>'; }
    var B = 'M-82 -100 C-82 -114 -60 -116 0 -114 C40 -114 56 -116 64 -106 C70 -96 70 -76 62 -66 C40 -60 -40 -60 -74 -64 C-84 -70 -84 -88 -82 -100 Z';
    return g(x, y, s, o.flip) +
      leg(52, far) + leg(-54, far) +
      '<path d="M-80 -104 C-88 -96 -90 -76 -88 -54" fill="none" stroke-width="' + (2.4 / s).toFixed(2) + '"/><path d="M-88 -56 C-92 -50 -90 -44 -86 -42 C-84 -46 -84 -52 -88 -56 Z" fill="#3a3030"/>' +
      '<path d="' + B + '" fill="' + K.grad('l', ['#ffffff', c, '#ddd6c6']) + '"/>' +
      (o.cut ? '' : '<path d="M-60 -110 C-50 -112 -40 -104 -44 -94 C-50 -84 -64 -90 -66 -98 C-66 -104 -64 -108 -60 -110 Z M-10 -112 C4 -112 14 -104 12 -94 C8 -84 -8 -82 -16 -90 C-22 -98 -18 -110 -10 -112 Z M30 -90 C40 -92 48 -84 44 -76 C38 -70 26 -72 24 -80 C24 -86 26 -88 30 -90 Z M-34 -80 C-26 -82 -20 -76 -24 -70 C-30 -66 -40 -68 -40 -74 Z" fill="#2f2b2b" stroke="none"/>') +
      '<path d="M-56 -64 C-56 -50 -32 -50 -30 -64 Z" fill="#f2b8b0"/><path d="M-50 -55 v6 M-42 -54 v6 M-36 -55 v6" stroke-width="' + (2.2 / s).toFixed(2) + '"/>' +
      leg(40, '#f2eee4') + leg(-66, '#f2eee4') +
      '<path d="M58 -104 C68 -114 84 -114 90 -104 C96 -92 100 -80 98 -72 C96 -64 86 -62 82 -66 C76 -74 68 -86 60 -94 Z" fill="' + K.grad('l', ['#ffffff', '#ece6da']) + '"/>' +
      '<path d="M66 -110 C72 -114 82 -112 86 -104 C80 -100 74 -100 68 -102 Z" fill="#2f2b2b" stroke="none"/>' +
      '<ellipse cx="93" cy="-71" rx="8" ry="7" fill="#f2b8b0"/><circle cx="91" cy="-72" r="1.2" fill="#5a3a3a" stroke="none"/><circle cx="96" cy="-70" r="1.2" fill="#5a3a3a" stroke="none"/>' +
      '<path d="M68 -110 C66 -118 70 -122 74 -122 C72 -118 72 -114 72 -110 Z M80 -112 C82 -118 86 -120 90 -118 C86 -116 84 -114 84 -110 Z" fill="#efe3c2"/>' +
      '<path d="M62 -104 C52 -108 46 -104 48 -100 C52 -97 58 -99 62 -100 Z" fill="#ece6da"/>' +
      '<circle cx="80" cy="-96" r="2.6" fill="#1d1d1d" stroke="none"/>' +
      '</g>';
  }
  /* tyúk */
  function hen(x, y, s, o) {
    o = o || {};
    var c = o.c || '#b5652a';
    return g(x, y, s, o.flip) +
      '<path d="M-2 -10 L-4 0 M-4 0 l-5 1 M-4 0 l4 1 M8 -10 L9 0 M9 0 l-4 1 M9 0 l5 1" fill="none" stroke="#d99a1a" stroke-width="' + (2.2 / s).toFixed(2) + '"/>' +
      '<path d="M-24 -30 C-42 -50 -40 -66 -28 -68 C-28 -56 -22 -46 -14 -40 Z" fill="' + mix(c, -0.35) + '"/>' +
      '<path d="M-26 -20 C-34 -40 -24 -52 -12 -50 C-2 -48 4 -40 10 -42 C14 -56 20 -64 28 -62 C36 -60 38 -52 34 -46 C30 -36 30 -26 22 -16 C12 -6 -16 -6 -26 -20 Z" fill="' + fur(c) + '"/>' +
      '<path d="M-26 -20 C-34 -40 -24 -52 -12 -50 C-2 -48 4 -40 10 -42 C14 -56 20 -64 28 -62 C36 -60 38 -52 34 -46 C30 -36 30 -26 22 -16 C12 -6 -16 -6 -26 -20 Z" fill="' + K.pat('feather', mix(c, -0.4), { op: 0.5, s: 0.7 }) + '" stroke="none"/>' +
      '<path d="M-14 -36 C-4 -40 8 -36 10 -26 C0 -20 -12 -22 -18 -28 Z" fill="' + mix(c, -0.15) + '"/><path d="M-12 -30 C-4 -32 2 -30 6 -27" fill="none" stroke-width="' + (0.9 / s).toFixed(2) + '"/>' +
      '<path d="M22 -62 C20 -70 25 -72 26 -66 C26 -72 31 -73 31 -66 C32 -71 37 -70 35 -62 Z" fill="#d8323a"/>' +
      '<path d="M34 -50 C38 -48 38 -42 34 -42 C32 -44 32 -48 34 -50 Z" fill="#d8323a"/>' +
      '<path d="M35 -57 L44 -54 L35 -51 Z" fill="#f2b43a"/><circle cx="30" cy="-57" r="1.8" fill="#1d1d1d" stroke="none"/>' +
      '</g>';
  }
  function chick(x, y, s) {
    return g(x, y, s) + '<path d="M-2 -4 v4 M4 -4 v4" stroke="#d99a1a" stroke-width="' + (2 / s).toFixed(2) + '"/><ellipse cx="0" cy="-12" rx="11" ry="9" fill="' + K.ball('#ffd84a', { k: 0.3 }) + '"/><circle cx="9" cy="-22" r="7" fill="' + K.ball('#ffd84a', { k: 0.3 }) + '"/><path d="M15 -23 L21 -21 L15 -19 Z" fill="#f08a2a"/><circle cx="11" cy="-24" r="1.3" fill="#1d1d1d" stroke="none"/><path d="M-6 -14 C-2 -16 2 -14 4 -11" fill="none" stroke-width="' + (0.9 / s).toFixed(2) + '"/></g>';
  }
  /* gyerek szemből, a jobb karja (a néző felől jobbra) a megadott szögben előre nyúlik */
  function kid(x, y, h, o) {
    o = o || {};
    var c = o.c || '#e67e22', p = o.p || '#4a6a9a', sk = '#f1c7a1', hr = o.hair || '#5a3b22', k = h / 100;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + k.toFixed(3) + ')" stroke="' + INK + '" stroke-width="' + (1.5 / k).toFixed(2) + '" stroke-linejoin="round">' +
      '<path d="M-10 -50 L-11 -3 L-2 -3 L-1 -38 L1 -38 L2 -3 L11 -3 L10 -50 Z" fill="' + K.body(p) + '"/>' +
      '<path d="M-12 -3 h11 v3 h-13 Z M1 -3 h11 l2 3 h-13 Z" fill="#3a2a20"/>' +
      '<path d="M-11 -80 C-16 -76 -16 -62 -16 -48 L-11 -48 C-11 -60 -10 -70 -8 -74 Z" fill="' + K.body(c) + '"/><circle cx="-13.5" cy="-45" r="3.3" fill="' + sk + '"/>' +
      '<path d="M-6 -84 C-10 -84 -12 -80 -12 -76 L-11 -48 L11 -48 L12 -76 C12 -80 10 -84 6 -84 Z" fill="' + K.body(c) + '"/>' +
      '<rect x="-2.5" y="-89" width="5" height="6" fill="' + sk + '" stroke="none"/>' +
      '<ellipse cx="0" cy="-95" rx="7" ry="8" fill="' + K.ball(sk, { k: 0.25 }) + '"/>' +
      '<path d="M-7.2 -95 C-8 -103 -3 -105 0 -105 C5 -105 8 -102 7.2 -96 C5 -100 -2 -101 -7.2 -95 Z" fill="' + hr + '"/>' +
      '<g transform="rotate(' + (o.rot || 0) + ' 10 -80)"><path d="M8 -82 C15 -80 16 -62 16 -48 L10 -48 C10 -60 9 -70 6 -76 Z" fill="' + K.body(c) + '"/>' +
      (o.fist ? '<circle cx="13" cy="-45" r="4" fill="' + sk + '"/>' : '<ellipse cx="13" cy="-44" rx="3.4" ry="4.4" fill="' + sk + '"/>') + '</g></g>';
  }
  function sheep(x, y, s) {
    var wool = 'M-40 -40 C-48 -46 -46 -62 -34 -62 C-32 -74 -14 -76 -8 -68 C0 -78 18 -76 20 -66 C32 -70 42 -58 36 -48 C44 -40 38 -26 26 -28 C20 -20 4 -20 -2 -26 C-10 -20 -26 -20 -30 -28 C-42 -26 -48 -34 -40 -40 Z';
    return g(x, y, s) + '<path d="M-26 -26 v24 M-14 -26 v24 M14 -26 v24 M24 -26 v24" stroke="#3a3030" stroke-width="' + (4 / s).toFixed(2) + '"/>' +
      '<path d="' + wool + '" fill="' + K.grad('l', ['#ffffff', '#e6e0d2']) + '"/><path d="' + wool + '" fill="' + K.pat('waves', '#b8b0a0', { op: 0.6, s: 0.6 }) + '" stroke="none"/>' +
      '<path d="M30 -56 C38 -60 48 -56 50 -46 C52 -38 46 -34 40 -36 C34 -38 30 -46 30 -56 Z" fill="#3a3030"/><path d="M32 -56 C26 -58 22 -54 26 -50 Z" fill="#3a3030"/><circle cx="42" cy="-48" r="1.5" fill="#fff" stroke="none"/></g>';
  }
  function fish(x, y, s, o) {
    o = o || {};
    var c = o.c || '#f08a1a';
    return g(x, y, s, o.flip) +
      '<path d="M-14 0 C-22 -14 -34 -16 -36 -10 C-32 -4 -32 4 -36 10 C-34 16 -22 14 -14 0 Z" fill="' + K.grad('l', [mix(c, 0.3), mix(c, -0.1)]) + '" stroke-width="' + (1.2 / s).toFixed(2) + '"/>' +
      '<path d="M-6 -9 C-2 -18 8 -18 10 -10 Z" fill="' + mix(c, -0.05) + '"/>' +
      '<path d="M-16 0 C-10 -12 8 -13 16 -3 C18 0 18 1 16 3 C8 12 -10 12 -16 0 Z" fill="' + K.body(c, { k: 0.3 }) + '"/>' +
      '<path d="M0 6 C2 12 -2 14 -6 12 Z" fill="' + mix(c, -0.05) + '" stroke-width="' + (1 / s).toFixed(2) + '"/>' +
      '<path d="M4 -8 C7 -4 7 4 4 8" fill="none" stroke-width="' + (0.9 / s).toFixed(2) + '"/>' +
      '<circle cx="10" cy="-3" r="2.6" fill="#ffffff" stroke-width="' + (0.8 / s).toFixed(2) + '"/><circle cx="10.6" cy="-3" r="1.4" fill="#1d1d1d" stroke="none"/></g>';
  }
  function bowl(x, y, r) {
    return '<path d="M' + (x - r * 0.6) + ' ' + (y - r * 1.6) + ' C' + (x - r * 1.3) + ' ' + (y - r * 1.2) + ' ' + (x - r * 1.3) + ' ' + (y - r * 0.1) + ' ' + (x - r * 0.6) + ' ' + y + ' L' + (x + r * 0.6) + ' ' + y + ' C' + (x + r * 1.3) + ' ' + (y - r * 0.1) + ' ' + (x + r * 1.3) + ' ' + (y - r * 1.2) + ' ' + (x + r * 0.6) + ' ' + (y - r * 1.6) + ' Z" fill="#e6f4fd" fill-opacity=".8" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<path d="M' + (x - r * 1.04) + ' ' + (y - r * 1.1) + ' C' + (x - r * 1.3) + ' ' + (y - r * 0.6) + ' ' + (x - r * 1.1) + ' ' + (y - r * 0.1) + ' ' + (x - r * 0.6) + ' ' + y + ' L' + (x + r * 0.6) + ' ' + y + ' C' + (x + r * 1.1) + ' ' + (y - r * 0.1) + ' ' + (x + r * 1.3) + ' ' + (y - r * 0.6) + ' ' + (x + r * 1.04) + ' ' + (y - r * 1.1) + ' Z" fill="#8fc8ee" opacity=".8"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - r * 1.6) + '" rx="' + (r * 0.6) + '" ry="' + (r * 0.12) + '" fill="#f4fbff" stroke="' + INK + '" stroke-width="1.3"/>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(K.sky('#cfe8f6', '#fbf3df') +
    '<path d="M0 150 C80 140 160 152 240 146 S360 140 400 148 L400 300 L0 300 Z" fill="' + K.grad('l', ['#b8d47a', '#86ad55']) + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M0 150 C80 140 160 152 240 146 S360 140 400 148 L400 300 L0 300 Z" fill="' + K.pat('grass', '#4a6a2a', { op: 0.45 }) + '"/>' +
    P('M270 146 L270 76 L310 46 L350 76 L350 146 Z', K.body('#c0503a', { k: 0.2 }), 1.6) +
    '<path d="M270 146 L270 76 L310 46 L350 76 L350 146 Z" fill="' + K.pat('wood', '#7a2a1a', { op: 0.4, r: 90 }) + '"/>' +
    P('M262 80 L310 40 L358 80 L352 84 L310 50 L268 84 Z', '#7a4a32', 1.4) +
    P('M292 146 L292 104 L328 104 L328 146 Z', '#f2e6cf', 1.4) + '<path d="M292 104 L328 146 M328 104 L292 146" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<g stroke="' + INK + '" stroke-width="1.4"><rect x="0" y="120" width="250" height="6" fill="#e8d7b8"/><rect x="0" y="136" width="250" height="6" fill="#e8d7b8"/>' +
    '<rect x="20" y="110" width="8" height="40" fill="#d8c4a0"/><rect x="100" y="110" width="8" height="40" fill="#d8c4a0"/><rect x="180" y="110" width="8" height="40" fill="#d8c4a0"/></g>' +
    horse(110, 150, 0.52, {}) + hen(236, 168, 0.55, {}) + chick(254, 172, 0.5) +
    '<ellipse cx="200" cy="270" rx="170" ry="20" fill="#d9534f" stroke="' + INK + '" stroke-width="1.4"/><ellipse cx="200" cy="270" rx="150" ry="14" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="6 4"/>' +
    K.shadow(140, 270, 60, 6) + dog(130, 270, 0.92, { c: '#c98a4a', ear: 'flop', tail: 'wag', collar: true, tongue: true }) +
    K.shadow(250, 272, 30, 4) + cat(244, 272, 0.78, { c: '#9a9aa0' }) +
    K.shadow(328, 270, 26, 4) + rabbit(322, 270, 0.62, { c: '#f2ede2' }) +
    '<rect x="352" y="214" width="34" height="52" fill="' + K.body('#a07a4a') + '" stroke="' + INK + '" stroke-width="1.3"/>' +
    bowl(369, 214, 22) + fish(368, 192, 0.42, {}),
    'Borító: kutya, macska, nyúl és aranyhal a szőnyegen, mögöttük ló, tyúk, csibe és piros pajta');

  /* ---------- 1. Farkasból kutya ---------- */
  var p1 = K.svg(K.sky('#f6d8b0', '#fbf1e0') +
    K.ground(210, { c: '#c9b582', pat: 'grass' }) +
    '<path d="M24 210 L26 140 M18 150 L26 160 L34 146" fill="none" stroke="#6a5a3a" stroke-width="3"/>' +
    K.shadow(84, 212, 60, 5) + dog(78, 212, 0.72, { c: '#8a8a8e', c2: '#e6e2da', ear: 'up', tail: 'down' }) +
    '<path d="M152 214 l10 -8 l10 8 l-6 6 h-8 Z" fill="#7a5a3a" stroke="' + INK + '" stroke-width="1.3"/><path d="M162 208 C154 196 164 188 160 176 C170 186 174 196 168 206 Z" fill="#f59a23" stroke="' + INK + '" stroke-width="1.2"/><path d="M162 208 C160 200 166 196 164 188 C168 196 168 202 166 208 Z" fill="#ffe27a"/>' +
    arr(184, 150, 226, 150, '#7a5a3a', 3) +
    K.shadow(268, 214, 34, 4) + dog(262, 214, 0.42, { c: '#7a5232', ear: 'flop', tail: 'wag' }) +
    K.shadow(342, 214, 50, 5) + dog(326, 214, 0.66, { c: '#e6d3a8', ear: 'flop', tail: 'up', collar: true }) +
    K.shadow(300, 270, 30, 4) + dog(292, 272, 0.46, { c: '#3a3030', c2: '#c98a4a', ear: 'up', tail: 'up' }) +
    T(205, 136, 'sok ezer év', { s: 12, w: 700 }) +
    L(70, 152, 54, 64, 'farkas', 'middle') +
    L(162, 196, 140, 118, 'a tábortűz\nmellett\nbarátkoztak', 'middle') +
    L(326, 156, 350, 100, 'ma: több száz\nkutyafajta', 'middle') +
    L(282, 236, 190, 262, 'kicsi és nagy,\nhosszú és rövid szőrű', 'end'),
    'Bal oldalon egy farkas a tábortűz mellett, nyíllal jobbra három különböző mai kutyafajta');

  /* ---------- 2. A kutya testbeszéde ---------- */
  var p2 = K.svg(paper('#f7f2e8') +
    '<path d="M133 20 V270 M266 20 V270" stroke="#d6c9b0" stroke-width="1.5" stroke-dasharray="6 5"/>' +
    '<rect x="0" y="210" width="400" height="90" fill="' + K.grad('l', ['#d9e8b8', '#b8d090']) + '"/><line x1="0" y1="210" x2="400" y2="210" stroke="' + INK + '" stroke-width="1.4"/>' +
    K.shadow(64, 214, 44, 4) + dog(56, 214, 0.68, { c: '#c98a4a', ear: 'up', tail: 'wag', tongue: true }) +
    K.shadow(200, 214, 50, 4) + dog(190, 214, 0.68, { c: '#c98a4a', ear: 'up', tail: 'wag', bow: true, tongue: true }) +
    K.shadow(330, 214, 40, 4) + dog(324, 214, 0.64, { c: '#c98a4a', ear: 'back', tail: 'down' }) +
    T(66, 34, 'Vidám', { w: 700 }) + T(200, 34, 'Játszani hív', { w: 700 }) + T(333, 34, 'Félős, ideges', { w: 700 }) +
    T(66, 238, 'laza test,', { s: 11.5 }) + T(66, 253, 'nyitott száj', { s: 11.5 }) +
    T(200, 238, 'elöl lehajol,', { s: 11.5 }) + T(200, 253, 'hátul felemelt far', { s: 11.5 }) +
    T(333, 238, 'hagyd békén,', { s: 11.5, w: 700, c: '#a02a1a' }) + T(333, 253, 'szólj egy felnőttnek', { s: 11.5 }) +
    L(18, 150, 22, 76, 'csóváló\nfarok', 'start') +
    L(90, 140, 104, 92, 'felálló\nfül', 'middle') +
    L(222, 204, 196, 100, 'mellső lábak\na földön', 'middle') +
    L(296, 176, 282, 108, 'behúzott\nfarok', 'middle') +
    L(354, 152, 396, 128, 'hátracsapott\nfül', 'end'),
    'A kutya testbeszéde: vidám kutya csóváló farokkal, játékra hívó meghajlás, félős kutya behúzott farokkal és hátracsapott füllel');

  /* ---------- 3. A macska ---------- */
  var p3 = K.svg(paper('#f6f0f4') +
    '<rect x="0" y="232" width="400" height="68" fill="' + K.grad('l', ['#c9a6c8', '#a884a8']) + '"/><line x1="0" y1="232" x2="400" y2="232" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<ellipse cx="190" cy="234" rx="110" ry="14" fill="#e8d0e4" stroke="' + INK + '" stroke-width="1.4"/>' +
    cat(170, 230, 1.75, { c: '#e39a4a' }) +
    '<path d="M268 92 q8 -6 0 -14 M280 98 q14 -12 0 -26 M292 104 q20 -18 0 -38" fill="none" stroke="#a05aa0" stroke-width="2" stroke-linecap="round"/>' +
    T(330, 70, 'rrrr…', { s: 16, w: 700, c: '#7a3a7a' }) +
    '<rect x="306" y="166" width="76" height="58" rx="8" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<g transform="translate(0 16)"><path d="M318 194 C318 176 330 168 344 170 C358 168 370 176 370 194 Z" fill="#f2c0b8" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M326 182 C320 172 322 164 328 164 M344 176 C340 166 342 158 348 158 M362 182 C368 172 366 164 360 164" fill="none" stroke="' + INK + '" stroke-width="2.4"/>' +
    '<path d="M326 182 C320 172 322 164 328 164 M344 176 C340 166 342 158 348 158 M362 182 C368 172 366 164 360 164" fill="none" stroke="#ffffff" stroke-width="1"/></g>' +
    L(192, 54, 140, 26, 'füleit külön-külön\nis forgatja', 'end') +
    L(252, 104, 262, 140, 'bajusz: kitapintja,\nhogy átfér-e', 'start') +
    L(210, 90, 246, 28, 'nagy szem: sötétben\nis jól lát', 'start') +
    L(100, 210, 40, 160, 'farok:\negyensúly', 'middle') +
    L(186, 228, 190, 268, 'puha talppárna: hangtalan lépés', 'middle') +
    L(344, 224, 344, 258, 'behúzható\nkarmok', 'middle'),
    'Ülő macska feliratokkal: forgatható fül, nagy szem, bajusz, farok, talppárna; mellette a behúzható karmok rajza és a dorombolás hanghullámai');

  /* ---------- 4. Hogyan alszik a ló? ---------- */
  var p4 = K.svg(K.sky('#dfeefa', '#f6faf2') +
    K.ground(232, { c: '#a9c46a', pat: 'grass' }) +
    '<path d="M300 232 C300 200 340 196 380 200 L400 202 L400 232 Z" fill="#c9b582" opacity=".0"/>' +
    K.shadow(160, 234, 100, 7) + horse(150, 234, 1.0, { c: '#9a6a3e', rest: true, sleep: true }) +
    T(272, 70, 'z', { s: 14, w: 700, c: '#3a5a8a' }) + T(284, 56, 'z', { s: 17, w: 700, c: '#3a5a8a' }) + T(298, 40, 'Z', { s: 20, w: 700, c: '#3a5a8a' }) +
    K.shadow(340, 262, 40, 4) + horseLying(338, 262, 0.42) +
    T(352, 196, 'fekve álmodik', { s: 11.5 }) +
    L(194, 150, 230, 116, 'lezárható ízületek:\nállva sem esik el', 'start') +
    L(104, 224, 20, 272, 'pihenő hátsó láb\n(a pata hegyén)', 'start') +
    L(191, 232, 200, 280, 'pata: mint egy vastag köröm', 'start') +
    L(234, 98, 214, 40, 'csukott szem', 'middle'),
    'Állva szundikáló ló pihenő hátsó lábbal, és a háttérben egy fekve alvó ló');

  /* ---------- 5. A tehén gyomra ---------- */
  var p5 = K.svg(K.sky('#e4f1fa', '#f8fbf2') +
    K.ground(256, { c: '#a9c46a', pat: 'grass' }) +
    K.shadow(196, 258, 110, 7) + cow(186, 258, 1.3, { cut: true }) +
    P('M104 124 C88 124 84 140 88 156 C92 172 120 176 142 172 C158 168 162 148 156 136 C150 126 126 122 104 124 Z', K.grad('l', ['#b9dc8a', '#86b55a']), 1.5) +
    '<path d="M104 124 C88 124 84 140 88 156 C92 172 120 176 142 172 C158 168 162 148 156 136 C150 126 126 122 104 124 Z" fill="' + K.pat('grass', '#3f6a2a', { op: 0.5 }) + '"/>' +
    P('M156 132 C168 124 182 130 182 142 C182 154 168 158 160 150 Z', '#e8c27a', 1.4) +
    '<path d="M156 132 C168 124 182 130 182 142 C182 154 168 158 160 150 Z" fill="' + K.pat('cells', '#a0782a', { op: 0.7, s: 0.5 }) + '"/>' +
    P('M180 150 C186 142 200 144 202 154 C204 164 192 168 184 164 Z', '#d8a8c8', 1.4) +
    '<path d="M186 148 C190 154 190 160 187 164 M193 146 C197 152 197 160 194 166 M199 148 C202 154 202 160 199 166" fill="none" stroke="#7a4a6a" stroke-width="1"/>' +
    P('M200 156 C212 148 232 150 236 162 C238 172 226 176 214 174 C206 170 202 164 200 156 Z', '#f2a08a', 1.4) +
    '<path d="M236 162 C248 164 254 172 248 178 C242 182 236 176 240 172" fill="none" stroke="#c0503a" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M302 160 C286 146 270 124 240 120 C210 116 180 118 158 126" fill="none" stroke="#5a8a3a" stroke-width="2.4"/>' +
    arr(200, 118, 166, 124, '#5a8a3a', 2.2) + arr(230, 126, 268, 134, '#c06a1a', 2.2) +
    '<path d="M318 154 C326 146 334 148 336 156" fill="none" stroke="' + INK + '" stroke-width="1.2"/>' +
    T(336, 140, 'csám-csám', { s: 11, a: 'start', w: 700, c: '#7a4a1a' }) +
    L(110, 150, 40, 76, '1. bendő: a fű\nerjed benne', 'middle') +
    L(170, 138, 150, 76, '2. recés-\ngyomor', 'middle') +
    L(192, 158, 180, 280, '3. százrétű gyomor', 'end') +
    L(222, 166, 236, 280, '4. oltógyomor', 'start') +
    L(250, 128, 260, 60, 'vissza a szájba:\nkérődzés', 'middle'),
    'A tehén négyrészes gyomra: bendő, recésgyomor, százrétű gyomor, oltógyomor; a falat visszajut a szájba, és újra megrágja');

  /* ---------- 6. Tojásból csibe ---------- */
  function egg(x, y, inner, lbl) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="26" ry="34" fill="' + K.grad('r', ['#fffaf0', '#f4e4c8', '#e6cfa6'], { cx: 0.4, cy: 0.35 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
      '<path d="M' + (x - 14) + ' ' + (y - 28) + ' C' + (x - 6) + ' ' + (y - 34) + ' ' + (x + 6) + ' ' + (y - 34) + ' ' + (x + 14) + ' ' + (y - 28) + ' C' + (x + 6) + ' ' + (y - 24) + ' ' + (x - 6) + ' ' + (y - 24) + ' ' + (x - 14) + ' ' + (y - 28) + ' Z" fill="#ffffff" stroke="#9a8a6a" stroke-width="1"/>' +
      inner + T(x, y + 52, lbl, { s: 12, w: 700 });
  }
  var p6 = K.svg(paper('#fbf5e6') +
    egg(50, 120, '<circle cx="50" cy="126" r="16" fill="' + K.ball('#ffc93a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.2"/><circle cx="46" cy="120" r="2" fill="#fff4d0" stroke="#c9861a"/>', '1. nap') +
    egg(140, 120, '<circle cx="140" cy="130" r="15" fill="' + K.ball('#ffc93a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.2"/><path d="M128 116 C132 108 142 106 146 112 M150 118 C156 114 160 120 156 126 M126 126 C122 132 126 138 130 136" fill="none" stroke="#c0392b" stroke-width="1.2"/><path d="M136 114 C132 108 140 104 144 108 C148 112 144 118 140 118 Z" fill="#f2b0a0" stroke="' + INK + '" stroke-width="1"/>', '7. nap') +
    egg(230, 120, '<circle cx="232" cy="138" r="9" fill="' + K.ball('#ffc93a', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1"/><path d="M216 120 C214 104 232 96 242 106 C250 114 246 128 236 130 C226 132 218 128 216 120 Z" fill="#f6c08a" stroke="' + INK + '" stroke-width="1.2"/><circle cx="236" cy="108" r="2" fill="#1d1d1d"/><path d="M242 112 L248 114 L242 116 Z" fill="#c9861a"/>', '14. nap') +
    '<ellipse cx="340" cy="132" rx="30" ry="22" fill="' + K.grad('r', ['#fffaf0', '#e6cfa6']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<path d="M310 128 L320 120 L328 130 L338 118 L348 130 L358 120 L370 128" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' +
    chick(340, 128, 1.1) +
    '<path d="M310 96 L318 108 L326 96 L334 108" fill="#fffaf0" stroke="' + INK + '" stroke-width="1.4" transform="rotate(-20 322 102)"/>' +
    T(340, 172, '21. nap', { s: 12, w: 700 }) +
    '<rect x="20" y="196" width="360" height="92" rx="10" fill="#fff6de" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M60 278 C40 278 34 262 46 252 C40 236 70 226 84 236 C100 226 130 232 128 250 C138 260 130 278 112 278 Z" fill="#e2c27a" stroke="' + INK + '" stroke-width="1.3"/><path d="M50 270 l20 -6 M80 274 l22 -8 M110 270 l14 -10" stroke="#a08040" stroke-width="1.2"/>' +
    hen(88, 262, 0.95, { c: '#b5652a' }) +
    T(158, 222, 'A kotlós tyúk 3 hétig ül a tojásokon,', { s: 12, a: 'start' }) +
    T(158, 240, 'melegen tartja és naponta többször', { s: 12, a: 'start' }) +
    T(158, 258, 'megforgatja őket.', { s: 12, a: 'start' }) +
    L(44, 92, 16, 70, 'légkamra', 'start') +
    L(54, 132, 90, 48, 'sárgája: a\ncsibe eledele', 'middle') +
    L(144, 110, 176, 56, 'kis embrió\nerekkel', 'middle') +
    L(246, 113, 258, 70, 'csőr', 'middle') +
    L(352, 126, 396, 72, 'tojásfog: ezzel\ntöri fel a héjat', 'end'),
    'A csibe fejlődése a tojásban 1., 7., 14. és 21. napon, alul a kotlós tyúk a fészekben');

  /* ---------- 7. Miért rágcsál a nyúl? ---------- */
  var p7 = K.svg(paper('#f4f7ec') +
    '<rect x="0" y="222" width="400" height="78" fill="' + K.grad('l', ['#e8d8a6', '#d2bc7e']) + '"/><line x1="0" y1="222" x2="400" y2="222" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M0 230 l30 -10 M20 240 l40 -14 M70 236 l30 -8 M110 244 l40 -16 M180 238 l26 -10 M230 246 l40 -12 M300 240 l30 -10 M340 248 l40 -14" stroke="#b89a4a" stroke-width="2"/>' +
    '<path d="M24 222 C30 196 60 186 80 196 C96 184 126 194 120 222 Z" fill="#d8c070" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<path d="M34 214 l20 -12 M50 220 l26 -18 M76 218 l20 -16 M96 220 l14 -14" stroke="#a88a3a" stroke-width="1.4"/>' +
    K.shadow(170, 224, 50, 5) + rabbit(166, 224, 1.7, { c: '#b8a48a', teeth: true }) +
    '<path d="M248 152 C260 140 272 140 278 148" fill="none" stroke="#3f8a3a" stroke-width="3" stroke-linecap="round"/><path d="M262 150 C268 136 284 132 290 140 C282 146 272 150 262 150 Z" fill="#7ab84a" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<circle cx="330" cy="110" r="56" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M290 70 C310 62 350 62 372 80 C380 92 378 104 368 108 L300 108 C290 100 286 84 290 70 Z" fill="#f2b8b0" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M290 150 C310 158 350 158 372 140 C380 128 378 116 368 112 L300 112 C290 120 286 136 290 150 Z" fill="#f2b8b0" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M318 84 C318 96 322 108 334 110 L344 110 C334 104 332 94 332 84 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M318 138 C318 126 322 114 334 112 L344 112 C334 118 332 128 332 138 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' +
    arr(306, 72, 314, 94, '#c0392b', 2) + arr(306, 150, 314, 128, '#c0392b', 2) +
    L(206, 155, 250, 194, 'folyton növő\nmetszőfogak', 'start') +
    L(342, 112, 396, 232, 'rágás közben\nkopnak', 'end') +
    L(190, 72, 236, 40, 'hosszú fül: jól hall,\nés hűti a testét', 'start') +
    L(70, 200, 40, 260, 'széna: ezt egye\na legtöbbet', 'start') +
    L(146, 214, 150, 280, 'erős hátsó láb: ugrálni', 'middle'),
    'Ülő nyúl szénával; nagyítva a felső és alsó metszőfogak, amelyek egész életében nőnek, és rágás közben kopnak');

  /* ---------- 8. Akvárium ---------- */
  var plant = function (x, h, c) { return '<path d="M' + x + ' 236 C' + (x - 8) + ' ' + (236 - h * 0.4) + ' ' + (x + 8) + ' ' + (236 - h * 0.7) + ' ' + x + ' ' + (236 - h) + '" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/><path d="M' + x + ' ' + (236 - h * 0.5) + ' c-10 -6 -14 -16 -8 -20 M' + x + ' ' + (236 - h * 0.75) + ' c10 -6 14 -14 8 -18" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round"/>'; };
  var bubbles = '';
  [[332, 200, 3], [336, 180, 2.5], [330, 160, 3.5], [338, 140, 3], [333, 118, 4], [339, 98, 3]].forEach(function (b) { bubbles += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#ffffff" fill-opacity=".7" stroke="#4a7a9a" stroke-width=".8"/>'; });
  var p8 = K.svg(paper('#eef4f6') +
    '<rect x="20" y="262" width="360" height="16" fill="' + K.body('#8a6a4a') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<rect x="40" y="68" width="320" height="180" rx="4" fill="' + K.grad('l', ['#bfe3f7', '#6fb0e6', '#3a80b8']) + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="36" y="56" width="328" height="14" rx="3" fill="' + K.body('#4a5a6a') + '" stroke="' + INK + '" stroke-width="1.4"/>' +
    '<path d="M40 84 H360" stroke="#ffffff" stroke-width="2" opacity=".8"/>' +
    '<path d="M40 236 C80 228 120 238 160 232 C200 226 260 238 300 232 C330 228 350 234 360 236 L360 248 L40 248 Z" fill="' + K.grad('l', ['#d8c4a0', '#a8906a']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M40 236 C80 228 120 238 160 232 C200 226 260 238 300 232 C330 228 350 234 360 236 L360 248 L40 248 Z" fill="' + K.pat('stones', '#6a5a3a', { op: 0.5, s: 0.5 }) + '"/>' +
    plant(70, 110, '#3f8a3a') + plant(96, 80, '#5aa64a') + plant(290, 120, '#3f8a3a') +
    '<rect x="322" y="96" width="22" height="120" rx="4" fill="' + K.body('#5a6a7a') + '" stroke="' + INK + '" stroke-width="1.3"/><path d="M326 110 h14 M326 120 h14 M326 130 h14" stroke="#8a9aaa" stroke-width="1.2"/>' + bubbles +
    '<rect x="52" y="96" width="8" height="60" rx="4" fill="#ffffff" stroke="' + INK + '" stroke-width="1.2"/><rect x="54" y="126" width="4" height="28" fill="#d9442a"/><circle cx="56" cy="158" r="5" fill="#d9442a" stroke="' + INK + '" stroke-width="1.2"/>' +
    fish(160, 140, 1.2, {}) + fish(236, 190, 1.0, { c: '#f2b42a', flip: true }) + fish(204, 110, 0.8, { c: '#e8602a' }) +
    '<path d="M150 236 C150 224 172 220 176 236 Z" fill="#8a8a8a" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(200, 62, 200, 24, 'fedél lámpával', 'middle') +
    L(333, 104, 340, 40, 'szűrő: tisztítja\na vizet', 'middle') +
    L(56, 128, 24, 40, 'hőmérő', 'start') +
    L(84, 170, 120, 280, 'vízinövények', 'middle') +
    L(240, 242, 252, 280, 'kavics', 'middle') +
    L(150, 150, 110, 210, 'aranyhal', 'middle'),
    'Jól berendezett akvárium: fedél lámpával, szűrő, hőmérő, vízinövények, kavics és aranyhalak');

  /* ---------- 9. Mire van szüksége a kedvencnek? (nyúlkifutó) ---------- */
  var p9 = K.svg(K.sky('#dff0fa', '#f6fbf0') +
    K.ground(150, { c: '#a9c46a', pat: 'grass' }) +
    '<path d="M20 270 L60 150 L340 150 L380 270 Z" fill="' + K.grad('l', ['#c6dc8a', '#9cbc5a']) + '" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M20 270 L60 150 L340 150 L380 270" fill="none" stroke="#7a7a7a" stroke-width="1" stroke-dasharray="2 3"/>' +
    '<path d="M60 150 V120 M340 150 V120 M20 270 V236 M380 270 V236 M60 120 H340 M20 236 L60 120 M380 236 L340 120" fill="none" stroke="#8a6a4a" stroke-width="3"/>' +
    P('M70 200 L70 160 L130 136 L190 160 L190 200 Z', K.body('#c98a4a', { k: 0.2 }), 1.5) +
    '<path d="M70 200 L70 160 L130 136 L190 160 L190 200 Z" fill="' + K.pat('wood', '#7a4a1a', { op: 0.4 }) + '"/>' +
    P('M62 162 L130 130 L198 162 L192 166 L130 138 L68 166 Z', '#7a4a32', 1.3) +
    P('M112 200 L112 176 C112 164 148 164 148 176 L148 200 Z', '#3a2a1a', 1.3) +
    '<path d="M226 230 C220 212 242 204 256 212 C272 204 296 212 290 230 Z" fill="#d8c070" stroke="' + INK + '" stroke-width="1.3"/><path d="M232 226 l14 -10 M246 230 l20 -16 M266 228 l16 -12" stroke="#a88a3a" stroke-width="1.3"/>' +
    '<path d="M296 222 L292 232 L320 232 L316 222 Z" fill="#e8f2fa" stroke="' + INK + '" stroke-width="1.3"/><rect x="294" y="224" width="24" height="5" fill="#6fb0e6"/>' +
    '<path d="M258 236 l10 -14 l6 8 Z" fill="#f08a1a" stroke="' + INK + '" stroke-width="1.2"/><path d="M268 222 l-2 -8 M268 222 l6 -6" stroke="#3f8a3a" stroke-width="2"/>' +
    K.shadow(126, 248, 26, 4) + rabbit(120, 248, 0.55, { c: '#f2ede2' }) +
    K.shadow(212, 186, 22, 3) + rabbit(214, 186, 0.48, { c: '#8a6a4a', flip: true }) +
    heart(330, 40, 12) + T(330, 76, 'szeretet', { s: 11.5, w: 700 }) +
    '<rect x="16" y="22" width="80" height="52" rx="6" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/><path d="M50 34 h12 v10 h10 v12 h-10 v10 h-12 v-10 h-10 v-12 h10 Z" fill="#d8323a" stroke="' + INK + '" stroke-width="1"/>' +
    T(56, 90, 'állatorvos', { s: 11.5, w: 700 }) +
    L(160, 178, 172, 104, 'búvóhely: itt\nbiztonságban érzi magát', 'middle') +
    L(258, 218, 270, 286, 'széna és zöldség', 'start') +
    L(306, 224, 330, 190, 'friss víz', 'middle') +
    L(214, 172, 250, 126, 'társ: a nyúl szeret\ncsapatban élni', 'start') +
    L(100, 238, 40, 286, 'sok hely futkosni', 'start'),
    'Nyúlkifutó: búvóház, széna, zöldség, friss víz, két nyúl, sok hely; mellette állatorvosi kereszt és szív');

  /* ---------- 10. Jó gazdi: napirend ---------- */
  function box(x, y, done) { return '<rect x="' + x + '" y="' + y + '" width="14" height="14" rx="2" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>' + (done ? '<path d="M' + (x + 3) + ' ' + (y + 7) + ' l3 4 l7 -9" fill="none" stroke="#2f9e44" stroke-width="2.4" stroke-linecap="round"/>' : ''); }
  var p10 = K.svg(paper('#f3f6ee') +
    '<rect x="16" y="22" width="170" height="250" rx="10" fill="' + K.body('#a07a4a', { k: 0.15 }) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<rect x="28" y="40" width="146" height="222" rx="4" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' +
    '<rect x="70" y="14" width="62" height="20" rx="5" fill="#b8b8c0" stroke="' + INK + '" stroke-width="1.4"/>' +
    T(101, 62, 'Mai teendők', { s: 13, w: 700 }) +
    box(38, 80, 1) + T(60, 92, 'friss víz', { s: 12, a: 'start' }) +
    box(38, 108, 1) + T(60, 120, 'etetés', { s: 12, a: 'start' }) +
    box(38, 136, 1) + T(60, 148, 'séta, játék', { s: 12, a: 'start' }) +
    box(38, 164, 0) + T(60, 176, 'kefélés', { s: 12, a: 'start' }) +
    box(38, 192, 0) + T(60, 204, 'alom, ketrec', { s: 12, a: 'start' }) +
    T(60, 218, 'tisztítása', { s: 12, a: 'start' }) +
    box(38, 230, 0) + T(60, 242, 'simogatás', { s: 12, a: 'start' }) +
    K.ground(262, { c: '#b9d08a', pat: 'grass' }) +
    K.human(254, 262, 100, { c: '#2f9e6a', p: '#3d4a66', hair: '#7a4a22' }) +
    '<path d="M240 218 C270 240 300 228 314 216" fill="none" stroke="#c0392b" stroke-width="2.4"/>' +
    K.shadow(340, 264, 40, 4) + dog(330, 264, 0.6, { c: '#3a3030', c2: '#c98a4a', ear: 'flop', tail: 'wag', collar: true }) +
    '<path d="M236 216 C228 222 226 232 232 238 L240 236 C236 230 238 224 242 220 Z" fill="#6fb04a" stroke="' + INK + '" stroke-width="1.2"/>' +
    L(282, 222, 300, 176, 'póráz', 'middle') +
    L(234, 236, 290, 268, 'zacskó a kaki felszedéséhez', 'middle') +
    L(361, 224, 396, 150, 'nyakörv\nnévtáblával', 'end'),
    'Napi teendők listája pipákkal, mellette egy gyerek pórázon sétáltatja a kutyát, zacskóval a kezében');

  /* ---------- 11. Hogyan köszönj egy kutyának? ---------- */
  function panel(x, n, t) { return '<rect x="' + x + '" y="20" width="122" height="244" rx="10" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/><circle cx="' + (x + 18) + '" cy="38" r="12" fill="#ffd166" stroke="' + INK + '" stroke-width="1.3"/>' + T(x + 18, 43, n, { s: 13, w: 700 }) + T(x + 61, 284, t, { s: 12, w: 700 }); }
  function bubble(x, y, w, t) { return '<path d="M' + (x - w / 2) + ' ' + (y - 16) + ' h' + w + ' a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-' + (w / 2 - 6) + ' l-8 10 l0 -10 h-' + (w / 2 - 2) + ' a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6 Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.3"/>' + T(x + 3, y + 6, t, { s: 11 }); }
  var p11 = K.svg(paper('#f6f1e6') +
    panel(8, '1', 'Kérdezd meg!') + panel(139, '2', 'Hadd szagoljon!') + panel(270, '3', 'Óvatosan simogasd!') +
    '<path d="M9 236 H129 M140 236 H260 M271 236 H391" stroke="#b9cf8a" stroke-width="4"/>' +
    K.human(36, 234, 92, { c: '#e67e22', p: '#4a6a9a' }) + K.human(98, 234, 112, { c: '#5a4a8a', p: '#3d3d4a', hair: '#3a3a3a' }) +
    dog(108, 236, 0.34, { c: '#c98a4a', ear: 'flop', tail: 'wag' }) +
    bubble(62, 76, 92, 'Megsimogathatom?') +
    kid(162, 234, 92, { rot: -40, fist: true }) +
    dog(236, 236, 0.5, { c: '#c98a4a', ear: 'flop', tail: 'wag', flip: true }) +
    '<path d="M196 182 q-4 -6 0 -12 M202 178 q-2 -8 3 -12" fill="none" stroke="#7a5a3a" stroke-width="1.3"/>' +
    kid(312, 234, 92, { rot: -28 }) +
    dog(330, 236, 0.6, { c: '#c98a4a', ear: 'flop', tail: 'wag', tongue: true }) +
    heart(296, 124, 7) +
    L(190, 186, 204, 100, 'ökölbe zárt\nkézfej', 'middle') +
    L(338, 190, 348, 100, 'oldalt, a\nnyakán', 'middle'),
    'Három kép: a gyerek megkérdezi a gazdit, a kutya megszagolja a kezét, majd óvatosan megsimogatja a nyakát');

  /* ---------- 12. Udvar (idővonal rajza) ---------- */
  var p12 = K.svg(K.sky('#d6ecf8', '#fbf6e6') + K.sun(350, 46, 18) +
    K.ground(168, { c: '#a9c46a', pat: 'grass' }) +
    P('M20 168 L20 96 L70 60 L120 96 L120 168 Z', K.body('#c0503a', { k: 0.2 }), 1.6) +
    '<path d="M20 168 L20 96 L70 60 L120 96 L120 168 Z" fill="' + K.pat('wood', '#7a2a1a', { op: 0.4, r: 90 }) + '"/>' +
    P('M12 100 L70 54 L128 100 L122 104 L70 64 L18 104 Z', '#7a4a32', 1.4) +
    P('M50 168 L50 122 L90 122 L90 168 Z', '#f2e6cf', 1.4) + '<path d="M50 122 L90 168 M90 122 L50 168" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<g stroke="' + INK + '" stroke-width="1.3"><rect x="130" y="140" width="270" height="5" fill="#e8d7b8"/><rect x="130" y="154" width="270" height="5" fill="#e8d7b8"/><rect x="150" y="132" width="7" height="36" fill="#d8c4a0"/><rect x="250" y="132" width="7" height="36" fill="#d8c4a0"/><rect x="350" y="132" width="7" height="36" fill="#d8c4a0"/></g>' +
    K.shadow(300, 230, 70, 5) + cow(296, 230, 0.62, {}) +
    K.shadow(176, 214, 30, 4) + sheep(170, 214, 0.75) +
    K.shadow(80, 256, 34, 4) + hen(80, 256, 0.9, {}) + chick(116, 260, 0.6) + chick(132, 266, 0.55) +
    K.shadow(214, 282, 46, 5) + dog(200, 282, 0.52, { c: '#e6d3a8', ear: 'flop', tail: 'wag' }) +
    cat(48, 166, 0.36, { c: '#3a3030', stripes: false }) +
    K.shadow(370, 286, 18, 3) + rabbit(370, 286, 0.36, { c: '#b8a48a' }),
    'Tanyasi udvar pajtával: tehén, birka, tyúk csibékkel, kutya, a pajta előtt macska, a sarokban nyúl');

  /* ---------- 13. Alvó macska (Tudtad? rajza) ---------- */
  var p13 = K.svg(paper('#f5eef6') +
    '<ellipse cx="200" cy="230" rx="140" ry="34" fill="' + K.grad('l', ['#7a8ad0', '#4a5aa0']) + '" stroke="' + INK + '" stroke-width="1.6"/>' +
    '<ellipse cx="200" cy="222" rx="120" ry="24" fill="' + K.grad('l', ['#a0aee0', '#7a8ad0']) + '" stroke="' + INK + '" stroke-width="1.2"/>' +
    '<path d="M120 214 C110 180 150 150 200 150 C260 150 290 180 282 210 C278 226 250 232 200 232 C150 232 124 226 120 214 Z" fill="' + fur('#9a9aa0') + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M120 214 C110 180 150 150 200 150 C260 150 290 180 282 210 C278 226 250 232 200 232 C150 232 124 226 120 214 Z" fill="' + K.pat('waves', '#5a5a62', { op: 0.6, r: 80, s: 1.4, w: 2 }) + '"/>' +
    '<path d="M282 212 C270 236 210 240 160 230 C140 226 130 220 136 214" fill="none" stroke="' + INK + '" stroke-width="13"/><path d="M282 212 C270 236 210 240 160 230 C140 226 130 220 136 214" fill="none" stroke="#9a9aa0" stroke-width="9.5"/>' +
    '<ellipse cx="156" cy="196" rx="34" ry="28" fill="' + K.ball('#9a9aa0', { k: 0.3 }) + '" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M130 180 L124 156 L146 172 Z M164 170 L182 152 L184 178 Z" fill="#9a9aa0" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M136 196 q6 4 12 0 M160 196 q6 4 12 0" fill="none" stroke="' + INK + '" stroke-width="1.8" stroke-linecap="round"/>' +
    '<path d="M152 206 L156 209 L160 206 Z" fill="#e08a8a" stroke="' + INK + '"/>' +
    T(236, 130, 'z', { s: 16, w: 700, c: '#6a4a8a' }) + T(254, 110, 'z', { s: 20, w: 700, c: '#6a4a8a' }) + T(276, 86, 'Z', { s: 26, w: 700, c: '#6a4a8a' }) +
    '<circle cx="84" cy="74" r="40" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/><circle cx="84" cy="74" r="34" fill="none" stroke="#d6c9b0" stroke-width="1"/>' +
    '<path d="M84 74 L84 48 M84 74 L104 82" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/><circle cx="84" cy="74" r="3" fill="' + INK + '"/>' +
    '<path d="M84 40 v6 M118 74 h-6 M84 108 v-6 M50 74 h6" stroke="' + INK + '" stroke-width="1.6"/>' +
    T(84, 136, 'napi 12–16 óra!', { s: 12, w: 700 }),
    'Gömbölyödve alvó szürke cirmos macska egy párnán, mellette óra: napi 12–16 óra alvás');

  S.addFuzet({
    id: 'haziallatok',
    order: 18,
    title: 'Háziállatok és kedvencek',
    icon: '🐶',
    color: '#9a5a2a',
    blurb: 'Hogyan lett a farkasból kutya, miért kérődzik a tehén, és hogyan leszel jó gazdi?',
    cover: cover,
    links: [
      { href: '#/fuzetek/allatok', label: '🦉 Füzet: Állatok világa' },
      { href: '#/fuzetek/rovarok', label: '🐝 Füzet: Rovarok' },
      { href: '#/lecke/termeszet/allatok', label: '🐾 Az állatok – természettudomány lecke' }
    ],
    pages: [
      {
        type: 'kerdes', title: 'Hogyan lett a farkasból kutya?',
        text: [
          'Minden kutya ősapja a **farkas**. Régen, amikor az emberek még vadászatból éltek, néhány barátságosabb farkas az emberek tábora közelébe merészkedett, és megette a maradékot.',
          'Az emberek a legszelídebbeket megtűrték. Ezek a farkasok segítettek vadászni, és ugattak, ha veszélyt éreztek. Kölykeik egyre szelídebbek lettek.',
          'Sok ezer év alatt így lett a farkasból **kutya** – az ember legrégebbi háziállata. Ma több száz kutyafajta van, a tenyérnyi csivavától a hatalmas dogig.'
        ],
        art: p1, caption: 'A farkastól a mai kutyafajtákig.',
        tudtad: 'A kutya legalább 15 ezer éve él az ember mellett – jóval régebben, mint bármelyik másik háziállat.',
        extra: 'A háziasítás (domesztikáció) során az ember generációkon át a neki tetsző tulajdonságú állatokat szaporította. A kutyafajták többsége csak az utóbbi néhány száz évben alakult ki.'
      },
      {
        type: 'abra', title: 'Mit mond a kutya a testével?',
        art: p2, caption: 'Figyeld a kutya farkát, fülét és testtartását!',
        text: [
          'A kutya nem beszél, de a **testével** sokat elárul. A csóváló farok és a laza test általában vidámságot jelent. Ha elöl lehajol, hátul felemeli a farát, akkor **játszani hív**.',
          'Ha a kutya **behúzza a farkát**, hátracsapja a fülét, vagy morog, akkor fél vagy ideges. Ilyenkor ne menj közel, hagyd békén, és szólj egy felnőttnek!'
        ],
        extra: 'A farokcsóválás nem mindig jelent örömöt: a feszes, magasra tartott, gyorsan rezgő farok izgatottságot is jelezhet. Mindig az egész testet érdemes figyelni.'
      },
      {
        type: 'kerdes', title: 'Miért dorombol a macska?',
        text: [
          'A macska akkor **dorombol**, amikor jól érzi magát, például ha simogatják. A torkában lévő izmok gyorsan rezegnek, ettől lesz a halk „rrrr” hang.',
          'A macska teste a lopakodásra termett. Puha **talppárnáin** hangtalanul jár, a **karmait** behúzza, és csak mászáshoz vagy vadászathoz nyújtja ki. A **bajsza** megsúgja, átfér-e egy szűk résen.',
          'A farka segít az **egyensúlyozásban**, ha keskeny kerítésen sétál.'
        ],
        art: p3, caption: 'Egy macska közelről. A kis képen: a behúzható karmok.',
        tudtad: 'A macskák néha akkor is dorombolnak, ha nem érzik jól magukat – így nyugtatják magukat. Ha a macskád szokatlanul viselkedik, vigyétek állatorvoshoz.',
        extra: 'A dorombolás pontos módja még ma is kutatás tárgya; a gégeizmok szabályos rezgése kelti, belégzéskor és kilégzéskor is.'
      },
      {
        type: 'kerdes', title: 'Hogyan alszik a ló?',
        text: [
          'A ló **állva is tud szundikálni**. A lábában erős inak és szalagok vannak, amelyek „bezárják” az ízületeket, így a ló nem esik össze, miközben pihen. Gyakran az egyik hátsó lábát lazán a pata hegyére teszi.',
          'Az igazi, mély alváshoz és az álmodáshoz azonban **le kell feküdnie**. Ezt csak akkor teszi meg, ha biztonságban érzi magát.',
          'A ló patája olyan, mint a mi körmünk: folyamatosan nő. A **patkolókovács** rendszeresen igazítja, és patkót tesz rá.'
        ],
        art: p4, caption: 'Állva szundikáló ló; a háttérben egy társa fekve alszik.',
        tudtad: 'A ló naponta csak néhány órát alszik, és ennek is csak kis része mély alvás – de azt fekve kell töltenie.',
        extra: 'A ló „rögzítő apparátusa” (inak és szalagok rendszere) teszi lehetővé az izomerő nélküli állást. A REM-alváshoz naponta legalább kb. fél óra fekvés kell.'
      },
      {
        type: 'abra', title: 'Miért kérődzik a tehén?',
        art: p5, caption: 'A tehén gyomra négy részből áll (egyszerűsített rajz).',
        text: [
          'A fű nehezen emészthető. A tehén ezért először csak gyorsan lenyeli, és a fű a hatalmas **bendőbe** kerül, ahol apró élőlények bontják.',
          'Később a tehén kis adagokban **visszaküldi a szájába**, és alaposan újra megrágja – ez a **kérődzés**. Utána a falat a recésgyomron, a százrétű gyomron és az oltógyomron át halad tovább.'
        ],
        tudtad: 'Egy tehén naponta több órát is kérődzik, gyakran fekve, kényelmesen pihenve.',
        extra: 'A bendőben élő baktériumok és egysejtűek bontják le a növények cellulózát. A kérődzők közé tartozik a juh, a kecske és a szarvas is.'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz a tojásból csibe?',
        text: [
          'A tyúk akkor is tojik, ha nincs kakas a közelben – ezek a tojások kerülnek a reggelizőasztalra. Ha a tojás kakastól **megtermékenyült**, és melegen tartják, kiscsibe fejlődhet benne.',
          'A **kotlós tyúk** három hétig ül a tojásokon. A tojás sárgája a kiscsibe eledele, a tompa végén levegő van.',
          'A **21. napon** a csibe a csőrén lévő kis **tojásfoggal** feltöri a héjat, és kibújik. Pár óra múlva már pihés és szaladgál.'
        ],
        art: p6, caption: 'A csibe fejlődése a tojásban (egyszerűsített rajz).',
        tudtad: 'A tojásfog néhány nap alatt leesik a kiscsibe csőréről – csak a kikeléshez kell.'
      },
      {
        type: 'kerdes', title: 'Miért rágcsál folyton a nyúl?',
        text: [
          'A nyúl **metszőfogai egész életében nőnek**, egy hónap alatt kb. 1 centimétert. Ha nem kopnának, túl hosszúra nőnének.',
          'A fogakat a sok rágás koptatja. Ezért kell a nyúlnak minden nap rengeteg **szénát** ennie – ez a legfontosabb tápláléka, mellé friss zöldséget és vizet kap.',
          'A nyúl hosszú füle nemcsak hallásra jó: sok ér fut benne, így melegben hűti a testét.'
        ],
        art: p7, caption: 'A nyúl és a folyton növő metszőfogai.',
        tudtad: 'A nyúl nem rágcsáló! A rágcsálóktól eltérően a felső metszőfogai mögött még két kis „csapfoga” is van.'
      },
      {
        type: 'kerdes', title: 'Tényleg feledékeny az aranyhal?',
        text: [
          'Sokan mondják, hogy az aranyhal csak néhány másodpercig emlékszik. Ez **nem igaz**! Kísérletekben az aranyhalak hónapokig emlékeztek arra, amit megtanultak.',
          'Megtanulják, mikor jön az etetés, és odaúsznak, ha meglátják a gazdájukat.',
          'Az aranyhalnak **nagy, tiszta akvárium** kell, szűrővel és vízinövényekkel. A kis gömb alakú üveg túl szűk neki.'
        ],
        art: p8, caption: 'Egy jól berendezett akvárium.',
        tudtad: 'Az aranyhalat Kínában kezdték tenyészteni, már több mint ezer éve.'
      },
      {
        type: 'abra', title: 'Mire van szüksége egy kedvencnek?',
        art: p9, caption: 'Egy jó nyúlkifutó. Minden kedvencnek hasonló dolgokra van szüksége.',
        text: [
          'Minden állatnak kell **friss víz**, a neki megfelelő **táplálék**, egy biztonságos **búvóhely**, és elég **hely a mozgásra**.',
          'Sok állat, például a nyúl, nem szeret egyedül lenni: **társ** kell neki. És persze kell **figyelem**, **szeretet** és rendszeres **állatorvosi** vizsgálat is.'
        ]
      },
      {
        type: 'kerdes', title: 'Hogyan legyél jó gazdi?',
        text: [
          'Egy kisállat nem játék: **minden nap** gondoskodni kell róla, akkor is, ha esik, vagy ha éppen más dolgod lenne.',
          'Beszéljétek meg a családban, ki mit vállal: ki ad vizet és enni, ki sétáltatja a kutyát, ki takarítja a ketrecet. Egy lista segít, hogy semmi ne maradjon ki.',
          'A jó gazdi a kutyája után **felszedi a kakit**, és pórázon vezeti, ahol kell.'
        ],
        art: p10, caption: 'Napi teendők és egy közös séta.',
        tudtad: 'Magyarországon minden kutyába **mikrochipet** kell tenni, és be kell oltani veszettség ellen. Az állatorvos segít ebben.'
      },
      {
        type: 'kerdes', title: 'Hogyan köszönj egy kutyának?',
        text: [
          'Ha egy idegen kutyát szeretnél megsimogatni, **először mindig kérdezd meg a gazdáját**! Ő tudja, hogy a kutya szereti-e.',
          'Ha szabad, ne rohanj oda, és ne hajolj az arcához. Tartsd oda nyugodtan az **öklödet**, és hadd szagoljon meg – így ismerkednek a kutyák.',
          'Ha a kutya barátságos, **óvatosan simogasd meg oldalt** a nyakát vagy a hátát. Evés vagy alvás közben soha ne zavard!'
        ],
        art: p11, caption: 'Három lépés: kérdezz, hadd szagoljon, óvatosan simogasd.'
      },
      {
        type: 'idovonal', title: 'Mióta élnek velünk?',
        text: ['A háziállatok többségét sok ezer éve szelídítették meg. Az évszámok kerekítettek, a kutatók még vitatkoznak róluk.'],
        art: p12, caption: 'Egy tanyasi udvar lakói.',
        items: [
          { y: 'kb. 15 000 éve', t: 'A **kutya** az ember első háziállata.' },
          { y: 'kb. 10 500 éve', t: 'A **juh**, a **kecske** és a **szarvasmarha** háziasítása Délnyugat-Ázsiában.' },
          { y: 'kb. 9500 éve', t: 'Cipruson egy ember mellé **macskát** temettek – már akkor együtt éltek.' },
          { y: 'kb. 5500 éve', t: 'A **ló** megszelídítése a nagy füves pusztákon.' },
          { y: 'kb. 4000 éve', t: 'Délkelet-Ázsiában háziasítják a **tyúkot**.' },
          { y: 'kb. 1000 éve', t: 'Kínában már tenyésztik az **aranyhalat**.' },
          { y: 'középkor', t: 'Európában háziasítják a **nyulat**.' }
        ]
      },
      {
        type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '😺', t: 'A macska naponta **12–16 órát** is alszik – az élete nagyobbik részét átalussza.' },
          { icon: '🐴', t: 'A lónak van az egyik legnagyobb szeme a szárazföldi emlősök közül, és szinte körbe lát.' },
          { icon: '🥚', t: 'Egy jó tojótyúk évente akár **300 tojást** is tojhat.' },
          { icon: '🐮', t: 'Egy tejelő tehén egy nap alatt akár **100 liter** vizet is megihat – a tejhez sok víz kell.' }
        ],
        art: p13
      }
    ],
    quiz: [
      { q: 'Melyik vadállattól származik a kutya?', options: ['Farkas', 'Róka', 'Prérifarkas', 'Hiéna'], answer: 0, explain: 'Minden kutya ősapja a farkas; sok ezer év alatt szelídült kutyává.' },
      { q: 'Hány részből áll a tehén gyomra?', options: ['2', '3', '4', '6'], answer: 2, explain: 'Négy része van: bendő, recésgyomor, százrétű gyomor és oltógyomor.' },
      { q: 'Hány nap alatt kel ki a csibe a tyúktojásból, ha a kotlós végig melegen tartja?', options: ['7 nap', '21 nap', '60 nap', '100 nap'], answer: 1, explain: 'A tyúktojásban kb. 21 nap alatt fejlődik ki a csibe.' },
      { q: 'Miért kell a nyúlnak minden nap sok szénát rágnia?', options: ['Mert a széna édes', 'Mert a fogai egész életében nőnek, és a rágás koptatja őket', 'Mert a szénából kapja meg az összes vizet, amire szüksége van', 'Mert így tanul meg ugrálni'], answer: 1, explain: 'A nyúl metszőfogai folyton nőnek; a sok rágás tartja őket megfelelő hosszon.' },
      { q: 'Mit tegyél először, ha egy idegen kutyát szeretnél megsimogatni?', options: ['Odaszaladok és megölelem', 'Megkérdezem a gazdáját, hogy szabad-e', 'Lassan odamegyek, és megsimogatom a fejét', 'Evés közben simogatom meg'], answer: 1, explain: 'Mindig a gazdit kérdezd meg először: ő tudja, hogy a kutya szereti-e a simogatást.' }
    ],
    stickers: {
      read: { name: 'Hűséges kutya', svg: '<g stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"><path d="M22 30 C10 34 8 58 16 66 C24 64 28 50 30 38 Z" fill="#8a5a2a"/><path d="M78 30 C90 34 92 58 84 66 C76 64 72 50 70 38 Z" fill="#8a5a2a"/><ellipse cx="50" cy="50" rx="28" ry="30" fill="#d9a060"/><ellipse cx="50" cy="66" rx="16" ry="12" fill="#f6e2c4"/><ellipse cx="50" cy="59" rx="7" ry="5" fill="#1d1d1d"/><circle cx="39" cy="44" r="4" fill="#1d1d1d" stroke="none"/><circle cx="61" cy="44" r="4" fill="#1d1d1d" stroke="none"/><path d="M50 64 V70 M42 70 Q50 76 58 70" fill="none"/><path d="M46 73 C46 82 54 82 54 73 Z" fill="#e8707a" stroke-width="1.8"/></g>' },
      quiz: { name: 'Aranyhal', svg: '<g stroke="#2b2b2b" stroke-width="2.5" stroke-linejoin="round"><path d="M28 50 C18 34 8 32 6 38 C12 46 12 54 6 62 C8 68 18 66 28 50 Z" fill="#f6a23a"/><path d="M44 34 C50 22 62 22 66 32 Z" fill="#f08a1a"/><path d="M26 50 C34 32 64 30 80 44 C84 48 84 52 80 56 C64 70 34 68 26 50 Z" fill="#f59a23"/><path d="M50 38 C55 46 55 54 50 62" fill="none" stroke-width="1.8"/><circle cx="68" cy="46" r="5" fill="#ffffff" stroke-width="1.6"/><circle cx="69" cy="46" r="2.6" fill="#1d1d1d" stroke="none"/><circle cx="88" cy="30" r="4" fill="#dff1fb" stroke-width="1.5"/><circle cx="92" cy="18" r="2.6" fill="#dff1fb" stroke-width="1.4"/></g>' }
    }
  });
})();
