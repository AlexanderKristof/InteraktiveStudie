/* „Miért? Hogyan?” képes füzet – 7. Feltalálások (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, mix = K.mix;
  var L = K.lab, T = K.t, INK = '#2b2b2b';
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';
  function P(d, f, w, ex) { return '<path d="' + d + '" fill="' + f + '" stroke="' + INK + '" stroke-width="' + (w || 1.6) + '" stroke-linejoin="round"' + (ex || '') + '/>'; }
  function paper() { return '<rect x="0" y="0" width="400" height="300" fill="' + K.grad('l', ['#fdf7ea', '#f6ecd4']) + '"/>'; }
  function wood(c) { return K.grad('l', [mix(c || '#a07850', 0.18), c || '#a07850', mix(c || '#a07850', -0.18)], { x1: 0, y1: 0, x2: 1, y2: 0 }); }
  function grain(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + K.pat('wood', mix(c || '#a07850', -0.45), { op: 0.55, s: 0.8 }) + '"/>'; }
  function metal(dir) { return K.grad('l', ['#d9dde2', '#ffffff', '#a9b0b8', '#7f8790'], dir || { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function COP() { return K.grad('l', ['#f2b07a', '#c46a2a', '#8a4a1a'], { x1: 0, y1: 0, x2: 0, y2: 1 }); }
  function glow(cx, cy, r, c) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.grad('r', [[0, c || '#fff3a0', 0.75], [1, c || '#fff3a0', 0]]) + '"/>'; }

  function spokedWheel(cx, cy, r) {
    var h = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.grad('r', ['#9a9a9a', '#5a5a5a'], { cx: 0.4, cy: 0.35, r: 0.8 }) + '"' + O + '/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 4) + '" fill="none" stroke="#c9c9c9" stroke-width="1"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.84) + '" fill="' + K.grad('r', ['#d2a26a', '#a07850']) + '"' + O + '/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.7) + '" fill="#fdf7ea"' + O + '/>';
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, x2 = cx + Math.cos(a) * r * 0.72, y2 = cy + Math.sin(a) * r * 0.72;
      h += '<path d="M' + cx + ' ' + cy + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="' + INK + '" stroke-width="' + (r * 0.11).toFixed(1) + '" stroke-linecap="round"/><path d="M' + cx + ' ' + cy + ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#b88a5a" stroke-width="' + (r * 0.07).toFixed(1) + '" stroke-linecap="round"/>';
    }
    return h + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.22) + '" fill="' + K.ball('#a07850') + '"' + O + '/>';
  }
  function cube(x, y, s, c1, c2, c3) { /* izometrikus bűvös kocka; (x, y) a felső lap bal sarka */
    function face(pts, c) { return '<polygon points="' + pts + '" fill="' + c + '"' + O + '/>'; }
    var h = '', i, j, U = 80 * s / 3, V = 35 * s / 3, H = 120 * s / 3;
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      h += '<path d="M' + (x + i * U + j * U) + ' ' + (y - i * V + j * V) + ' l' + U + ' ' + (-V) + ' l' + U + ' ' + V + ' l' + (-U) + ' ' + V + ' Z" fill="' + K.grad('l', ['#ffffff', '#dfe3e6'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/>';
      h += '<path d="M' + (x + i * U) + ' ' + (y + i * V + j * H) + ' l' + U + ' ' + V + ' l0 ' + H + ' l' + (-U) + ' ' + (-V) + ' Z" fill="' + K.grad('l', [mix(c2, 0.2), c2]) + '"' + O + '/>';
      h += '<path d="M' + (x + 3 * U + i * U) + ' ' + (y + 3 * V - i * V + j * H) + ' l' + U + ' ' + (-V) + ' l0 ' + H + ' l' + (-U) + ' ' + V + ' Z" fill="' + K.grad('l', [c3, mix(c3, -0.2)]) + '"' + O + '/>';
    }
    return h;
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(paper() + '<circle cx="200" cy="96" r="80" fill="' + K.grad('r', [[0, '#ffe98a', 0.6], [1, '#ffe98a', 0]]) + '"/>' +
    spokedWheel(85, 200, 55) +
    '<path d="M200 30 L200 15 M150 50 L140 40 M250 50 L260 40 M140 90 L125 90 M260 90 L275 90" stroke="#e0a020" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M200 45 C226 45 246 66 246 92 C246 112 234 122 224 134 L224 146 L176 146 L176 134 C166 122 154 112 154 92 C154 66 174 45 200 45 Z" fill="' + K.grad('r', ['#ffffff', '#fff6c0', '#f7e08a'], { cx: 0.4, cy: 0.35, r: 0.7 }) + '"' + O + '/>' +
    '<path d="M170 76 C174 64 184 58 192 58" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M190 136 L190 104 M210 136 L210 104" stroke="#7a7a7a" stroke-width="1.5"/><path d="M190 104 L194 94 L198 104 L202 94 L206 104 L210 94" fill="none" stroke="#ff7a1a" stroke-width="2.5"/>' +
    '<rect x="178" y="146" width="44" height="26" fill="' + metal({ x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><path d="M178 154 L222 157 M178 163 L222 166" stroke="#5a5a5a" stroke-width="1.5"/><path d="M186 172 L214 172 L206 182 L194 182 Z" fill="#3b3b3b"' + O + '/>' +
    cube(272, 196, 0.62, '#ffffff', '#e74c3c', '#3d8fd1') +
    '<g transform="rotate(-30 200 230)"><rect x="140" y="222" width="110" height="14" rx="3" fill="' + K.grad('l', ['#7fb8f0', '#2a6ab8']) + '"' + O + '/><rect x="150" y="226" width="80" height="3" fill="#fff" opacity=".6"/><polygon points="250,222 270,229 250,236" fill="' + metal() + '"' + O + '/><rect x="128" y="221" width="14" height="16" rx="3" fill="#2b2b2b"/><path d="M142 221 L180 218" stroke="#2b2b2b" stroke-width="3"/></g>',
    'Borító: kerék, izzólámpa, bűvös kocka és golyóstoll');

  /* ---------- 2. Kerék ---------- */
  var p2 = K.svg(paper() +
    T(95, 30, 'Tömör korongkerék', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<circle cx="95" cy="140" r="70" fill="' + K.grad('r', ['#e0b07a', '#c99a6a', '#9a6a3a'], { cx: 0.4, cy: 0.35, r: 0.75 }) + '"' + O + '/>' +
    '<circle cx="95" cy="140" r="70" fill="' + K.pat('wood', '#6a4a2a', { op: 0.5, s: 1 }) + '"/>' +
    '<path d="M35 115 L155 115 M30 145 L160 145 M38 175 L152 175" stroke="#6a4a2a" stroke-width="2"/>' +
    '<path d="M50 96 L140 96 M50 186 L140 186" stroke="#5a5a5a" stroke-width="4" stroke-linecap="round"/>' + [60, 130].map(function (x) { return '<circle cx="' + x + '" cy="96" r="2" fill="#333"/><circle cx="' + x + '" cy="186" r="2" fill="#333"/>'; }).join('') +
    '<rect x="85" y="130" width="20" height="20" fill="#3a2a1a"' + O + '/>' +
    T(290, 30, 'Küllős kerék', { s: 13, a: 'middle', w: 700, c: '#1d1d1d' }) +
    spokedWheel(290, 140, 70) +
    '<rect x="200" y="135" width="180" height="10" fill="' + K.grad('l', ['#8a6a4a', '#4a3020']) + '"' + O + '/>' +
    '<circle cx="290" cy="140" r="5" fill="#2b2b2b"/>' +
    L(60, 120, 45, 240, 'fadeszkákból\nösszeillesztve', 'middle') +
    L(95, 140, 140, 255, 'tengelynyílás', 'middle') +
    L(345, 182, 360, 240, 'abroncs\n(külső pánt)', 'middle') +
    L(310, 115, 360, 60, 'küllő', 'start') +
    L(290, 150, 270, 250, 'kerékagy', 'middle') +
    L(215, 140, 200, 70, 'tengely', 'middle'),
    'A tömör korongkerék és a könnyebb küllős kerék részei');

  /* ---------- 3. Nyomdagép ---------- */
  var p3 = K.svg(paper() + '<path d="M0 280 H400 V300 H0 Z" fill="' + K.grad('l', ['#c9a878', '#a07850']) + '"/>' +
    '<rect x="70" y="20" width="18" height="260" fill="' + wood() + '"' + O + '/>' + grain(70, 20, 18, 260) + '<rect x="232" y="20" width="18" height="260" fill="' + wood() + '"' + O + '/>' + grain(232, 20, 18, 260) +
    '<rect x="60" y="20" width="200" height="24" fill="' + wood('#b08858') + '"' + O + '/>' + grain(60, 20, 200, 24, '#b08858') +
    '<rect x="88" y="150" width="144" height="16" fill="' + wood('#b08858') + '"' + O + '/>' + grain(88, 150, 144, 16, '#b08858') +
    '<rect x="150" y="44" width="20" height="70" fill="' + K.grad('l', ['#e0d0b8', '#a8946e'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    '<path d="M150 54 L170 62 M150 66 L170 74 M150 78 L170 86 M150 90 L170 98 M150 102 L170 110" stroke="#2b2b2b" stroke-width="1.3"/>' +
    '<rect x="110" y="114" width="100" height="14" fill="' + wood('#8a6a4a') + '"' + O + '/>' +
    '<path d="M170 80 L260 70" stroke="#2b2b2b" stroke-width="8" stroke-linecap="round"/><path d="M170 80 L260 70" stroke="#7a5a3a" stroke-width="5.5" stroke-linecap="round"/><circle cx="262" cy="70" r="6" fill="' + K.ball('#7a5a3a') + '"' + O + '/>' +
    '<rect x="100" y="134" width="120" height="8" fill="#ffffff"' + O + '/>' +
    '<rect x="105" y="142" width="110" height="8" fill="' + K.grad('l', ['#5a5a5a', '#2a2a2a']) + '"/>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (107 + i * 10.8) + '" y="143" width="9" height="6" fill="#7a7a7a"/>'; }).join('') +
    '<rect x="270" y="200" width="110" height="80" rx="4" fill="#ffffff"' + O + '/>' +
    T(325, 222, 'ABC', { s: 18, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="282" y="232" width="20" height="26" fill="' + metal({ x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' + T(292, 252, 'A', { s: 16, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<rect x="306" y="232" width="20" height="26" fill="' + metal({ x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' + T(316, 252, 'Ɐ', { s: 16, a: 'middle', w: 700, c: '#1d1d1d' }) +
    T(325, 274, 'fémbetűk (tükörírás)', { s: 10, a: 'middle', c: '#1d1d1d' }) +
    '<rect x="26" y="200" width="8" height="45" fill="' + wood() + '"' + O + '/><ellipse cx="30" cy="250" rx="18" ry="10" fill="' + K.ball('#4a4a4a') + '"' + O + '/><ellipse cx="30" cy="252" rx="14" ry="5" fill="#1a1a1a"/>' +
    L(160, 70, 120, 60, 'csavarorsó', 'end') +
    L(256, 71, 300, 50, 'kar: ezzel\nhúzzák le', 'start') +
    L(160, 121, 300, 110, 'nyomólap', 'start') +
    L(104, 135, 40, 95, 'papírív', 'middle') +
    L(200, 146, 300, 150, 'kiszedett sor\nfémbetűkből', 'start') +
    L(30, 205, 50, 175, 'festékező\nlabda', 'start'),
    'Egy korai könyvnyomtató prés felcímkézve');

  /* ---------- 4. Jedlik motorja ---------- */
  var p4 = K.svg(paper() +
    '<rect x="60" y="250" width="280" height="16" fill="' + wood() + '"' + O + '/>' + grain(60, 250, 280, 16) +
    '<path d="M110 250 L110 120 Q110 80 150 80 L250 80 Q290 80 290 120 L290 250" fill="none" stroke="#2b2b2b" stroke-width="19"/><path d="M110 250 L110 120 Q110 80 150 80 L250 80 Q290 80 290 120 L290 250" fill="none" stroke="' + K.grad('l', ['#c9cdd2', '#8a9098'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" stroke-width="15.5"/>' +
    '<path d="M102 140 L118 140 M102 148 L118 148 M102 156 L118 156 M102 164 L118 164 M102 172 L118 172 M102 180 L118 180 M102 188 L118 188 M102 196 L118 196 M282 140 L298 140 M282 148 L298 148 M282 156 L298 156 M282 164 L298 164 M282 172 L298 172 M282 180 L298 180 M282 188 L298 188 M282 196 L298 196" stroke="#8a4a1a" stroke-width="5"/>' +
    '<path d="M102 140 L118 140 M102 148 L118 148 M102 156 L118 156 M102 164 L118 164 M102 172 L118 172 M102 180 L118 180 M102 188 L118 188 M102 196 L118 196 M282 140 L298 140 M282 148 L298 148 M282 156 L298 156 M282 164 L298 164 M282 172 L298 172 M282 180 L298 180 M282 188 L298 188 M282 196 L298 196" stroke="#e8955a" stroke-width="3"/>' +
    '<line x1="200" y1="100" x2="200" y2="250" stroke="#2b2b2b" stroke-width="5"/><line x1="200" y1="100" x2="200" y2="250" stroke="#c9cdd2" stroke-width="2.5"/>' +
    '<rect x="140" y="150" width="120" height="30" rx="6" fill="' + K.grad('l', ['#f2c46a', '#c9861a']) + '"' + O + '/>' +
    '<path d="M150 152 L150 178 M156 152 L156 178 M162 152 L162 178 M168 152 L168 178 M232 152 L232 178 M238 152 L238 178 M244 152 L244 178 M250 152 L250 178" stroke="#8a4a1a" stroke-width="2.5"/>' +
    '<rect x="190" y="205" width="20" height="16" fill="' + COP() + '"' + O + '/><line x1="200" y1="205" x2="200" y2="221" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M174 213 L190 213 M210 213 L226 213" stroke="#2b2b2b" stroke-width="5"/><path d="M174 213 L190 213 M210 213 L226 213" stroke="#5a5a5a" stroke-width="3"/>' +
    '<rect x="20" y="200" width="36" height="50" rx="3" fill="' + K.grad('l', ['#8fcaf0', '#3d8fd1'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/><rect x="24" y="214" width="28" height="12" fill="#fff" opacity=".7"/><rect x="30" y="192" width="6" height="8" fill="#c0392b"/><rect x="42" y="192" width="6" height="8" fill="#2b2b2b"/>' +
    '<path d="M33 192 Q33 170 120 200 L174 213 M45 192 Q60 280 226 213" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<path d="M215 120 Q245 130 240 150 M236 142 L240 152 L248 145" fill="none" stroke="#2b2b2b" stroke-width="1.6"/>' +
    L(250, 80, 300, 45, 'állórész:\nelektromágnes', 'start') +
    L(250, 165, 330, 180, 'forgórész:\ntekercs', 'start') +
    L(200, 213, 260, 235, 'kommutátor:\náramfordító', 'start') +
    L(180, 213, 140, 236, 'kefék\n(érintkezők)', 'end') +
    L(38, 200, 30, 160, 'elem', 'middle') +
    L(200, 110, 160, 50, 'forgó tengely', 'middle'),
    'Egy egyszerű egyenáramú villanymotor részei – Jedlik motorjában is megvoltak');

  /* ---------- 5. Transzformátor ---------- */
  function coil(x1, x2, ys, c1, c2) { return ys.map(function (y) { return '<path d="M' + x1 + ' ' + y + ' L' + x2 + ' ' + y + '" stroke="#2b2b2b" stroke-width="7.5" stroke-linecap="round"/><path d="M' + x1 + ' ' + y + ' L' + x2 + ' ' + y + '" stroke="' + c1 + '" stroke-width="5" stroke-linecap="round"/><path d="M' + (x1 + 3) + ' ' + (y - 1.2) + ' L' + (x2 - 3) + ' ' + (y - 1.2) + '" stroke="' + c2 + '" stroke-width="1.4" stroke-linecap="round"/>'; }).join(''); }
  var p5 = K.svg(paper() +
    '<path d="M110 60 L290 60 L290 240 L110 240 Z M140 90 L260 90 L260 210 L140 210 Z" fill="' + K.grad('l', ['#b9bec4', '#7f868e'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '" fill-rule="evenodd"' + O + '/>' +
    '<path d="M110 60 L290 60 L290 240 L110 240 Z M140 90 L260 90 L260 210 L140 210 Z" fill="' + K.pat('hatch', '#4a5058', { op: 0.35, r: 45 }) + '" fill-rule="evenodd"/>' +
    coil(98, 152, [100, 112, 124, 136, 148, 160, 172, 184, 196], '#c46a2a', '#f2b07a') +
    coil(248, 302, [120, 140, 160, 180], '#2f7fc4', '#9ad0f5') +
    '<path d="M98 100 L40 100 M98 196 L40 196" stroke="#c46a2a" stroke-width="2.5"/>' +
    '<path d="M302 120 L360 120 M302 180 L360 180" stroke="#3d8fd1" stroke-width="2.5"/>' +
    '<path d="M30 130 Q38 120 46 130 T62 130" fill="none" stroke="#2b2b2b" stroke-width="2"/><path d="M338 145 Q346 138 354 145 T370 145" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 60, 200, 30, 'zárt vasmag', 'middle') +
    L(125, 160, 70, 250, 'első tekercs:\nsok menet', 'middle') +
    L(275, 170, 320, 250, 'második tekercs:\nkevés menet', 'middle') +
    L(40, 100, 40, 45, 'nagy feszültség be', 'start') +
    L(360, 120, 360, 45, 'kisebb feszültség ki', 'end') +
    L(46, 134, 46, 220, 'váltakozó áram', 'middle'),
    'A zárt vasmagos transzformátor részei');

  /* ---------- 6. Kandó-mozdony ---------- */
  function wheel(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + K.grad('r', ['#6a6a6a', '#2a2a2a'], { cx: 0.4, cy: 0.35 }) + '"' + O + '/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.6) + '" fill="none" stroke="#8a8a8a" stroke-width="1.5"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.22) + '" fill="#9a9a9a"' + O + '/>'; }
  var p6 = K.svg(K.sky('#d9eaf6', '#f2f7fb') +
    '<path d="M0 230 C80 220 160 226 240 218 C320 212 360 220 400 216 L400 250 L0 250 Z" fill="#c9dcb0" opacity=".7"/>' +
    '<line x1="0" y1="40" x2="400" y2="40" stroke="#2b2b2b" stroke-width="2"/><path d="M0 34 Q100 44 200 34 T400 34" fill="none" stroke="#2b2b2b" stroke-width="1"/>' +
    '<path d="M30 20 L30 260 M370 20 L370 260" stroke="#2b2b2b" stroke-width="7"/><path d="M30 20 L30 260 M370 20 L370 260" stroke="#8a8a8a" stroke-width="4.5"/><path d="M22 30 L38 30 M362 30 L378 30" stroke="#2b2b2b" stroke-width="3"/>' +
    '<path d="M150 110 L180 60 L220 60 L250 110 M160 110 L200 70 L240 110" fill="none" stroke="#2b2b2b" stroke-width="2.5"/><path d="M172 40 L228 40" stroke="#2b2b2b" stroke-width="6" stroke-linecap="round"/><path d="M200 40 L200 60" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M70 110 L330 110 L345 140 L345 220 L55 220 L55 140 Z" fill="' + K.grad('l', ['#a8584a', '#7a3b2e', '#5a2a20']) + '"' + O + '/>' +
    '<path d="M60 186 L340 186" stroke="#d9a441" stroke-width="3"/><path d="M62 104 L338 104 L330 110 L70 110 Z" fill="#5a2a20"' + O + '/>' +
    '<rect x="75" y="125" width="40" height="30" rx="3" fill="' + K.grad('l', ['#e6f4fc', '#9fcbe6'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/><rect x="285" y="125" width="40" height="30" rx="3" fill="' + K.grad('l', ['#e6f4fc', '#9fcbe6'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/>' +
    '<rect x="135" y="130" width="60" height="70" fill="' + K.grad('l', ['#f2c46a', '#c9861a']) + '"' + O + '/><path d="M145 140 h40 M145 150 h40 M145 160 h40" stroke="#8a5a10" stroke-width="1.2"/>' +
    '<rect x="205" y="130" width="60" height="70" fill="' + metal() + '"' + O + '/><circle cx="235" cy="165" r="16" fill="none" stroke="#5a5a5a" stroke-width="2"/><circle cx="235" cy="165" r="5" fill="#5a5a5a"/>' +
    '<rect x="80" y="220" width="240" height="10" fill="#3a3a3a"' + O + '/>' +
    wheel(110, 232, 18) + wheel(170, 232, 18) + wheel(230, 232, 18) + wheel(290, 232, 18) +
    '<path d="M110 236 L290 236" stroke="#2b2b2b" stroke-width="6"/><path d="M110 236 L290 236" stroke="#b5b5b5" stroke-width="3.5"/>' +
    '<rect x="0" y="248" width="400" height="8" fill="' + metal() + '"' + O + '/><path d="M0 256 H400 V266 H0 Z" fill="#7a6a5a"/>' + [20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map(function (x) { return '<rect x="' + (x - 10) + '" y="256" width="20" height="6" fill="#5a4030"/>'; }).join('') +
    L(360, 40, 345, 70, 'felsővezeték', 'end') +
    L(200, 50, 120, 70, 'áramszedő', 'end') +
    L(165, 165, 160, 262, 'fázisváltó: átalakítja\naz áramot a motornak', 'middle') +
    L(235, 165, 290, 272, 'villanymotor', 'middle') +
    L(345, 252, 392, 285, 'sín', 'end') +
    L(100, 240, 40, 265, 'hajtott kerék', 'middle'),
    'Villamos mozdony felcímkézve, Kandó-féle fázisváltóval (vázlatos)');

  /* ---------- 7. Telefonközpont ---------- */
  function phone(x, y) {
    return P('M' + (x - 18) + ' ' + (y + 12) + ' L' + (x - 14) + ' ' + (y - 8) + ' C' + (x - 8) + ' ' + (y - 12) + ' ' + (x + 8) + ' ' + (y - 12) + ' ' + (x + 14) + ' ' + (y - 8) + ' L' + (x + 18) + ' ' + (y + 12) + ' Z', K.grad('l', ['#5a5a5a', '#1a1a1a']), 1.5) +
      '<circle cx="' + x + '" cy="' + (y + 2) + '" r="6" fill="#e6e6e6" stroke="#2b2b2b" stroke-width="1"/><circle cx="' + x + '" cy="' + (y + 2) + '" r="2" fill="#2b2b2b"/>' +
      '<path d="M' + (x - 20) + ' ' + (y - 14) + ' Q' + x + ' ' + (y - 26) + ' ' + (x + 20) + ' ' + (y - 14) + '" fill="none" stroke="#2b2b2b" stroke-width="7.5" stroke-linecap="round"/><path d="M' + (x - 20) + ' ' + (y - 14) + ' Q' + x + ' ' + (y - 26) + ' ' + (x + 20) + ' ' + (y - 14) + '" fill="none" stroke="#4a4a4a" stroke-width="5" stroke-linecap="round"/>';
  }
  var p7 = K.svg(paper() +
    phone(50, 60) + phone(50, 150) + phone(50, 240) + phone(350, 60) + phone(350, 150) + phone(350, 240) +
    '<rect x="140" y="80" width="120" height="140" rx="4" fill="' + wood('#8a6038') + '"' + O + '/>' + grain(140, 80, 120, 140, '#8a6038') + '<rect x="148" y="88" width="104" height="124" fill="none" stroke="#5a3a1a" stroke-width="1.5"/>' +
    [105, 150, 195].map(function (y) { return '<circle cx="165" cy="' + y + '" r="6" fill="' + K.ball('#d9c08a') + '" stroke="#2b2b2b"/><circle cx="165" cy="' + y + '" r="2.4" fill="#1d1d1d"/><circle cx="235" cy="' + y + '" r="6" fill="' + K.ball('#d9c08a') + '" stroke="#2b2b2b"/><circle cx="235" cy="' + y + '" r="2.4" fill="#1d1d1d"/>'; }).join('') +
    '<path d="M70 60 L159 105 M70 150 L159 150 M70 240 L159 195 M330 60 L241 105 M330 150 L241 150 M330 240 L241 195" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M165 105 Q200 170 235 195" fill="none" stroke="#2b2b2b" stroke-width="5"/><path d="M165 105 Q200 170 235 195" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    K.human(200, 300, 52, { c: '#5a7aa8', hair: '#3a2a1a' }) + '<path d="M192 252 C192 240 208 240 208 252" fill="none" stroke="#2b2b2b" stroke-width="2"/><circle cx="192" cy="254" r="2.4" fill="#2b2b2b"/>' +
    L(50, 50, 90, 25, 'előfizető (hívó)', 'start') +
    L(350, 230, 330, 285, 'előfizető (hívott)', 'end') +
    L(118, 83, 105, 120, 'vezeték', 'middle') +
    L(260, 90, 300, 100, 'kapcsolótábla', 'start') +
    L(200, 160, 290, 32, 'dugaszos zsinór:\nösszeköti a két vonalat', 'middle') +
    L(194, 258, 120, 268, 'kezelő', 'end'),
    'Kézi telefonközpont: a kezelő zsinórral köti össze a hívót és a hívottat');

  /* ---------- 8. Izzólámpa ---------- */
  var p8 = K.svg(paper() + glow(200, 100, 110) +
    '<path d="M200 20 Q270 20 275 90 Q278 140 235 175 L235 200 L165 200 L165 175 Q122 140 125 90 Q130 20 200 20 Z" fill="' + K.grad('r', ['#ffffff', '#fffbe0', '#f6eeb0'], { cx: 0.45, cy: 0.4, r: 0.7 }) + '"' + O + '/>' +
    '<path d="M146 66 C152 46 168 34 184 30" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>' +
    '<path d="M178 200 C178 186 182 180 185 176 L185 110 M222 200 C222 186 218 180 215 176 L215 110" fill="none" stroke="#7a7a7a" stroke-width="2"/>' +
    '<path d="M180 200 L190 160 L210 160 L220 200 Z" fill="#f4f0dc" opacity=".8" stroke="#9a9a9a"/>' +
    glow(200, 102, 22, '#ffb020') + '<path d="M185 110 L190 95 L195 110 L200 95 L205 110 L210 95 L215 110" fill="none" stroke="#ff6a00" stroke-width="2.8"/><path d="M185 110 L190 95 L195 110 L200 95 L205 110 L210 95 L215 110" fill="none" stroke="#fff3a0" stroke-width="1"/>' +
    '<path d="M200 160 L200 125 M193 125 L207 125" stroke="#9a9a9a" stroke-width="1.5"/>' +
    '<rect x="165" y="200" width="70" height="50" fill="' + metal({ x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    '<path d="M165 210 L235 216 M165 222 L235 228 M165 234 L235 240" stroke="#2b2b2b" stroke-width="1.5"/><path d="M165 213 L235 219 M165 225 L235 231 M165 237 L235 243" stroke="#fff" stroke-width="1" opacity=".7"/>' +
    '<path d="M175 250 L225 250 L215 265 L185 265 Z" fill="' + K.grad('l', ['#5a5a5a', '#1a1a1a']) + '"' + O + '/><rect x="193" y="265" width="14" height="8" rx="2" fill="' + COP() + '"' + O + '/>' +
    L(190, 100, 110, 40, 'izzószál\n(volfrám)', 'end') +
    L(258, 60, 330, 25, 'üvegbura', 'start') +
    L(215, 150, 300, 140, 'tartóhuzalok', 'start') +
    L(150, 120, 60, 90, 'semleges gáz\n(nem ég el a szál)', 'middle') +
    L(170, 225, 150, 235, 'menetes foglalat', 'end') +
    L(200, 270, 280, 285, 'talpérintkező', 'start'),
    'Egy izzólámpa felcímkézve');

  /* ---------- 9. Paprika ---------- */
  var p9 = K.svg(paper() +
    K.shadow(200, 280, 100, 8) +
    '<path d="M150 70 C120 66 96 84 94 120 C92 170 100 220 120 252 C130 268 146 272 158 262 C168 276 188 280 200 268 C212 280 232 276 242 262 C254 272 270 268 280 252 C300 220 308 170 306 120 C304 84 280 66 250 70 C232 72 216 80 200 80 C184 80 168 72 150 70 Z" fill="' + K.grad('r', ['#ff7a5a', '#d63a2a', '#9a1a10'], { cx: 0.4, cy: 0.35, r: 0.75 }) + '"' + O + '/>' +
    '<path d="M104 130 C106 104 118 88 136 80" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
    '<path d="M156 86 C130 84 112 100 110 128 C108 172 116 214 132 240 C140 252 150 254 158 246 C168 258 186 262 200 252 C214 262 232 258 242 246 C250 254 260 252 268 240 C284 214 292 172 290 128 C288 100 270 84 244 86 C228 88 214 94 200 94 C186 94 172 88 156 86 Z" fill="' + K.grad('r', ['#fff4e8', '#fbe3cf', '#f2c4a4'], { cx: 0.5, cy: 0.45, r: 0.6 }) + '"' + O + '/>' +
    '<path d="M158 246 C162 220 170 200 186 170 M242 246 C238 220 230 200 214 170 M200 252 L200 160" fill="none" stroke="#f0b8a0" stroke-width="3.5" stroke-linecap="round"/>' +
    '<path d="M184 96 C180 122 186 144 200 160 C214 144 220 122 216 96 Z" fill="' + K.grad('l', ['#fffbe0', '#e8d890'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    [[190, 112, -20], [210, 110, 20], [188, 132, -30], [212, 130, 30], [196, 148, -15], [206, 148, 15], [200, 124, 0]].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4" ry="6" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="' + K.ball('#f2c14e', { k: 0.3 }) + '"' + O + '/>'; }).join('') +
    '<path d="M178 80 C184 66 216 66 222 80 C212 86 188 86 178 80 Z" fill="' + K.body('#4f8a3a') + '"' + O + '/>' +
    '<path d="M200 72 Q195 44 210 25" fill="none" stroke="#2b2b2b" stroke-width="10" stroke-linecap="round"/><path d="M200 72 Q195 44 210 25" fill="none" stroke="#5a9a44" stroke-width="7" stroke-linecap="round"/>' +
    '<g transform="translate(345,240)"><polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" fill="' + K.grad('l', ['#ffffff', '#cfe6f4'], { x1: 0, y1: 0, x2: 1, y2: 1 }) + '"' + O + '/><polygon points="0,-8 7,-4 7,4 0,8 -7,4 -7,-4" fill="#ffffff"' + O + '/><path d="M0 -18 L0 -8 M16 -9 L7 -4 M16 9 L7 4 M0 18 L0 8 M-16 9 L-7 4 M-16 -9 L-7 -4" stroke="#9ab8cc" stroke-width="1"/></g>' +
    L(298, 150, 312, 120, 'húsos\ntermésfal:\nsok C-vitamin', 'start') +
    L(200, 100, 120, 30, 'magház', 'middle') +
    L(188, 132, 60, 200, 'magok', 'end') +
    L(205, 30, 280, 30, 'kocsány', 'start') +
    L(114, 232, 60, 260, 'héj', 'end') +
    L(345, 222, 345, 200, 'C-vitamin kristály', 'middle'),
    'Paprika keresztmetszete: a húsos termésfal nagyon sok C-vitamint tartalmaz');

  /* ---------- 10. Golyóstoll ---------- */
  var p10 = K.svg(paper() +
    '<rect x="30" y="120" width="270" height="40" rx="8" fill="' + K.grad('l', ['#f4fbff', '#cfe9f8', '#a8d4ee']) + '"' + O + '/>' +
    '<rect x="40" y="132" width="240" height="16" fill="#ffffff"' + O + '/>' +
    '<rect x="150" y="133" width="130" height="14" fill="' + K.grad('l', ['#4a6ac0', '#1a2a80']) + '"/>' +
    '<rect x="36" y="124" width="258" height="5" rx="2" fill="#fff" opacity=".8"/>' +
    '<polygon points="300,124 340,136 340,144 300,156" fill="' + metal() + '"' + O + '/>' +
    '<polygon points="280,134 335,138 335,142 280,146" fill="#9a9a9a"' + O + '/>' +
    '<circle cx="344" cy="140" r="5" fill="' + K.ball('#e6e6e6') + '"' + O + '/>' +
    '<rect x="20" y="118" width="14" height="44" rx="4" fill="' + K.grad('l', ['#4a6ac0', '#1a2a80'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    '<circle cx="60" cy="140" r="2" fill="#2b2b2b"/>' +
    '<g transform="translate(300,230)"><circle cx="0" cy="0" r="38" fill="#fff" opacity=".7"/><circle cx="0" cy="0" r="34" fill="' + K.grad('r', ['#ffffff', '#d7d7d7', '#9a9a9a'], { cx: 0.35, cy: 0.3, r: 0.75 }) + '"' + O + '/>' +
    '<path d="M-28 -20 Q0 -34 28 -20" fill="none" stroke="#2a4aa0" stroke-width="6"/><path d="M22 -26 l8 4 l-8 4" fill="none" stroke="#2b2b2b" stroke-width="1.5"/><line x1="-50" y1="34" x2="50" y2="34" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M-20 30 Q0 40 20 30" fill="none" stroke="#2a4aa0" stroke-width="3"/><path d="M-48 36 L-10 36" stroke="#2a4aa0" stroke-width="2.5"/></g>' +
    '<path d="M344 146 L310 196" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(344, 140, 370, 100, 'golyó', 'middle') +
    L(320, 140, 320, 95, 'hegy: foglalat', 'end') +
    L(210, 140, 210, 80, 'sűrű, gyorsan száradó\npaszta (tinta)', 'middle') +
    L(90, 140, 90, 90, 'tintacső', 'middle') +
    L(60, 145, 40, 205, 'kis lyuk: levegő jut be,\nígy a tinta lecsúszhat', 'start') +
    L(250, 158, 250, 190, 'tolltest', 'middle') +
    L(268, 215, 262, 245, 'a golyó forog: felül\nfestékes lesz, alul a\npapírra görgeti', 'end'),
    'A golyóstoll felcímkézett metszete és a forgó golyó nagyítva');

  /* ---------- 11. Rubik-kocka ---------- */
  var p11 = K.svg(paper() + K.shadow(222, 240, 90, 10) +
    cube(140, 80, 1, '#ffffff', '#e74c3c', '#3d8fd1') +
    '<path d="M310 160 Q340 180 325 215 M318 210 L325 217 L333 208" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(180, 155, 134, 120, 'középső elem: mindig\nugyanott marad', 'end') +
    L(234, 96, 300, 30, 'élelem: 2 színe van', 'middle') +
    L(152, 196, 90, 240, 'sarokelem: 3 színe van', 'middle') +
    L(260, 82, 340, 70, 'fehér lap', 'start') +
    L(285, 175, 360, 250, 'a rétegek\nelfordíthatók', 'middle') +
    L(220, 235, 220, 270, 'belül: kereszt alakú tengely tartja', 'middle'),
    'A bűvös kocka elemei');

  /* ---------- 12. Okostelefon ---------- */
  var p12 = K.svg(paper() + K.shadow(206, 286, 66, 6) +
    '<rect x="140" y="20" width="120" height="260" rx="16" fill="' + K.grad('l', ['#5a5a5a', '#2a2a2a', '#4a4a4a'], { x1: 0, y1: 0, x2: 1, y2: 0 }) + '"' + O + '/>' +
    '<rect x="150" y="45" width="100" height="200" rx="4" fill="' + K.grad('l', ['#bfe4fb', '#7fbfef']) + '"' + O + '/>' +
    '<rect x="160" y="140" width="80" height="70" rx="4" fill="' + K.grad('l', ['#9fd67a', '#5a9a3a']) + '"' + O + '/><path d="M170 150 h60 M170 160 h60 M170 170 h60 M170 180 h60 M170 190 h60 M170 200 h60" stroke="#3a6a2a" stroke-width=".8"/>' +
    '<rect x="172" y="60" width="56" height="30" rx="2" fill="' + K.grad('l', ['#3a3a3a', '#111']) + '"' + O + '/><path d="M176 64 L224 64 M176 70 L224 70 M176 76 L224 76 M176 82 L224 82" stroke="#d9a441" stroke-width="1"/><path d="M172 66 h-4 M172 74 h-4 M172 82 h-4 M228 66 h4 M228 74 h4 M228 82 h4" stroke="#d9a441" stroke-width="1.5"/>' +
    '<rect x="178" y="100" width="44" height="30" rx="2" fill="' + K.grad('l', ['#8a8a8a', '#4a4a4a']) + '"' + O + '/><circle cx="190" cy="115" r="4" fill="#bfe4fb"/>' +
    '<circle cx="230" cy="32" r="5" fill="' + K.ball('#3a5a8a') + '"' + O + '/>' +
    '<rect x="180" y="28" width="30" height="5" rx="2" fill="#1d1d1d"/>' +
    '<rect x="185" y="262" width="30" height="5" rx="2" fill="#1d1d1d"/>' +
    '<path d="M150 230 L250 230" stroke="' + COP() + '" stroke-width="3"/>' +
    '<path d="M150 45 L190 45 L150 110 Z" fill="#fff" opacity=".25"/>' +
    L(200, 175, 80, 180, 'akkumulátor', 'end') +
    L(200, 75, 310, 70, 'processzor:\na „agya”', 'start') +
    L(200, 115, 310, 120, 'GPS, mozgás-\nérzékelők', 'start') +
    L(230, 32, 300, 25, 'kamera', 'start') +
    L(195, 30, 100, 25, 'hangszóró', 'end') +
    L(200, 265, 300, 280, 'mikrofon', 'start') +
    L(160, 230, 80, 240, 'antenna', 'end') +
    L(150, 120, 135, 110, 'érintőképernyő', 'end'),
    'Okostelefon belseje felcímkézve (vázlatos)');

  S.addFuzet({
    id: 'feltalalasok',
    order: 7,
    title: 'Feltalálások',
    icon: '💡',
    color: '#b5651d',
    blurb: 'A keréktől az okostelefonig – és a magyar feltalálók: Jedlik, Kandó, Bíró, Rubik és a többiek.',
    cover: cover,
    links: [
      { href: '#/felfedezo/villanymotor', label: '⚙️ A villanymotor – modell' },
      { href: '#/felfedezo/okostelefon', label: '📱 Az okostelefon – modell' },
      { href: '#/felfedezo/tranzisztor', label: '🔌 A tranzisztor – modell' },
      { href: '#/lecke/fizika/elektromossag', label: '⚡ Elektromosság – fizika lecke' }
    ],
    pages: [
      {
        type: 'idovonal', title: 'A kerékről az okostelefonig',
        text: ['Egy találmány mindig valami régire épül. Nézd meg, hogyan követték egymást a nagy ötletek!'],
        items: [
          { y: 'i. e. 3500 körül', t: 'Megjelenik a kerék (fazekaskorong, majd szekér)' },
          { y: 'i. sz. 105 körül', t: 'Papír Kínában (a hagyomány Caj Lunnak tulajdonítja)' },
          { y: '1450 körül', t: 'Gutenberg nyomtatása mozgatható fémbetűkkel' },
          { y: '1769', t: 'James Watt szabadalmaztatja továbbfejlesztett gőzgépét' },
          { y: '1827–28', t: 'Jedlik Ányos villanymotorja' },
          { y: '1876', t: 'Bell szabadalmaztatja a telefont' },
          { y: '1885', t: 'A Ganz gyár mérnökei: transzformátor' },
          { y: '1903', t: 'A Wright fivérek motoros repülőgépe felszáll' },
          { y: '1938', t: 'Bíró László golyóstoll-szabadalma' },
          { y: '1974', t: 'Rubik Ernő megépíti a bűvös kockát' },
          { y: '2007', t: 'Az érintőképernyős okostelefonok elterjedése kezdődik' }
        ],
        extra: 'A feltalálás (valami új eszköz létrehozása) és a felfedezés (valami már létező dolog megismerése) nem ugyanaz. A C-vitamint például felfedezték, a golyóstollat feltalálták.'
      },
      {
        type: 'kerdes', title: 'Miért olyan fontos a kerék?',
        text: [
          'A kerék előtt a nehéz terhet vonszolni vagy cipelni kellett. A kereket kb. **5500 éve** kezdték használni: először a fazekasok korongjaként, aztán a szekereken.',
          'A titok nem is maga a kerék, hanem a **tengely**: a kerék a tengely körül forog, és így sokkal kisebb a súrlódás, mint ha a terhet húznánk a földön.',
          'Az első kerekek **tömör fa korongok** voltak. Később feltalálták a könnyebb **küllős kereket** – ezzel gyorsabbak lettek a kocsik.'
        ],
        art: p2, caption: 'Balra a régi tömör korongkerék, jobbra a könnyebb küllős kerék.',
        tudtad: 'Az egyik legrégebbi ismert fakereket Szlovéniában, egy Ljubljana melletti mocsárban találták meg: kb. 5000 éves.'
      },
      {
        type: 'kerdes', title: 'Hogyan lett egy könyvből sok könyv?',
        text: [
          'Régen minden könyvet **kézzel másoltak**: egyetlen könyv elkészítése hónapokig tartott.',
          '1450 körül Johannes Gutenberg Mainzban kitalálta, hogy **apró fémbetűkből** rakja ki a sorokat. A betűket befestékezte, papírt tett rájuk, és egy **csavaros préssel** rányomta. A betűket utána szétszedte, és új oldalt rakott ki belőlük.',
          'Így sok egyforma könyv készülhetett gyorsan és olcsóbban – a tudás eljuthatott sokkal több emberhez.'
        ],
        art: p3, caption: 'A fémbetűk tükörírással készültek, hogy a papíron jó irányban jelenjenek meg.',
        tudtad: 'Gutenberg leghíresebb munkája egy latin nyelvű Biblia; ma már csak néhány tucat példánya maradt fenn.'
      },
      {
        type: 'kerdes', title: 'Ki építette az első villanymotort?',
        text: [
          '**Jedlik Ányos** (1800–1895) bencés szerzetes és fizikatanár volt. 1827–28 körül megépítette a világ egyik első **villanymotorját**, amit ő „villamdelejes forgonynak” nevezett.',
          'Később rájött a **dinamó** elvére is: hogyan lehet mozgásból áramot termelni úgy, hogy a gép a saját áramával erősíti a mágnesét. Ezt nem hozta nyilvánosságra, ezért ma sokan másoknak tulajdonítják.',
          'Jedlik a **szódavíz** (szikvíz) hazai gyártásának módszerét is kidolgozta.'
        ],
        art: p4, caption: 'Az egyenáramú motor alapelemei: állórész, forgórész és kommutátor.',
        tudtad: 'Jedlik motorja ma is működőképes: Budapesten, múzeumban őrzik.'
      },
      {
        type: 'abra', title: 'A transzformátor',
        art: p5, caption: 'A tekercsek menetszámának aránya szerint változik meg a feszültség.',
        text: [
          '1885-ben a budapesti **Ganz gyár** három mérnöke, **Bláthy Ottó, Déri Miksa és Zipernowsky Károly** megalkotta a zárt vasmagos transzformátort. Ezzel lehetett az áramot nagy feszültségen messzire vezetni, aztán a házak előtt biztonságos feszültségre alakítani. Ma is minden villamos hálózat így működik.'
        ],
        extra: 'A szabadalmi bejelentések 1885 elején történtek. Bláthy a zárt vasmagot, Zipernowsky a fogyasztók párhuzamos kapcsolását javasolta, Déri végezte a kísérleteket. A transzformátor csak váltakozó árammal működik, ezért terjedt el a váltakozó áramú hálózat.'
      },
      {
        type: 'kerdes', title: 'Ki vitte villanyra a vonatot?',
        text: [
          '**Kandó Kálmán** (1869–1931) a Ganz gyár mérnöke volt. Az ő tervei alapján villamosították az olaszországi **Valtellina-vasutat**, amely 1902-ben indult: ez volt Európa első villamosított fővasútvonala, nagyfeszültségű váltakozó árammal.',
          'Később feltalálta a **fázisváltós mozdonyt**: ez a mozdony közvetlenül az országos hálózat áramát tudta használni, és a fedélzetén alakította át a motorok számára.',
          'Magyarországon a Budapest–Hegyeshalom vonalon jártak Kandó-mozdonyok, közel 40 évig.'
        ],
        art: p6, caption: 'Az áramszedő a felsővezetékből veszi az áramot, a fázisváltó átalakítja a motorok számára.',
        tudtad: 'Kandó tervei alapján a világ számos országában közel 700 villamos mozdony készült.'
      },
      {
        type: 'kerdes', title: 'Hogyan kapcsolták össze a telefonokat?',
        text: [
          'Alexander Graham Bell 1876-ban szabadalmaztatta a **telefont**. De ha mindenkinek mindenkivel külön dróton kellett volna beszélnie, a város tele lett volna vezetékkel!',
          '**Puskás Tivadar**, Edison munkatársa, kitalálta a **telefonközpontot**: minden telefon egy központba fut be, ahol egy kezelő dugaszos zsinórral összeköti a hívót a hívottal. Budapesten 1881-ben nyílt meg az első telefonközpont.',
          'Puskás 1893-ban elindította a **Telefonhírmondót**: telefonon hallgatható „beszélő újságot”, a rádió egyik ősét.'
        ],
        art: p7, caption: 'A kezelő a zsinórral köti össze a két előfizető vonalát.',
        tudtad: 'Edison egy dedikált fényképén Puskás Tivadart nevezte meg a telefonközpont ötletének első gazdájaként.'
      },
      {
        type: 'kerdes', title: 'Hogyan világít az izzólámpa?',
        text: [
          'Ha áram folyik egy nagyon vékony drótszálon, a szál felforrósodik és **fehéren izzik**: világít. A gond az volt, hogy a szál hamar elégett.',
          'Thomas Edison 1879-ben készített tartós, **szénszálas** izzót. 1904-ben **Just Sándor és Hanaman Ferenc** szabadalmaztatta a **volfrámszálas** izzót: a volfrám nagyon magas hőmérsékletet is kibír, így az izzó fényesebb és tartósabb lett. A budapesti Tungsram gyár ilyen izzókkal lett világhírű.',
          'A búrában nincs oxigén, ezért a szál nem ég el.'
        ],
        art: p8, caption: 'Az izzószál a búra belsejében, oxigén nélkül izzik.',
        tudtad: 'A régi izzók az áram nagy részét hővé alakították, nem fénnyé. Ezért cseréljük le őket ma takarékos LED-es lámpákra.'
      },
      {
        type: 'kerdes', title: 'Mit fedezett fel Szent-Györgyi Albert?',
        text: [
          'Régen a hosszú hajóutakon a tengerészek gyakran megbetegedtek **skorbutban**: vérzett az ínyük, kihullott a foguk. A gyógyszer a friss gyümölcs és zöldség volt – de senki nem tudta, mi van bennük.',
          '**Szent-Györgyi Albert** Szegeden rájött, hogy egy általa vizsgált anyag maga a **C-vitamin**. Sok kellett belőle a kísérletekhez, és kiderült, hogy a **szegedi paprika** nagyon gazdag forrása!',
          'Munkájáért **1937-ben Nobel-díjat** kapott. Ez **felfedezés** volt, nem feltalálás: a C-vitamin már létezett, ő ismerte meg.'
        ],
        art: p9, caption: 'A paprika húsos termésfala tele van C-vitaminnal.',
        tudtad: 'Az ember szervezete nem tud C-vitamint előállítani, ezért ennünk kell: zöldségben és gyümölcsben van sok.'
      },
      {
        type: 'abra', title: 'A golyóstoll belseje',
        art: p10, caption: 'A toll hegyén egy parányi golyó forog, és egyenletesen viszi fel a tintát a papírra.',
        text: [
          '**Bíró László** (1899–1985) újságíró volt. Bosszantotta, hogy a töltőtoll tintája lassan szárad és elkenődik, míg a nyomdafesték gyorsan szárad. Ötlete: sűrű festék és a hegyén **egy forgó golyó**. 1938-ban szabadalmaztatta, később Argentínában tökéletesítette.'
        ],
        tudtad: 'Argentínában Bíró László születésnapján, szeptember 29-én ünneplik a feltalálók napját. Ott a golyóstollat ma is „birome”-nak hívják.'
      },
      {
        type: 'kerdes', title: 'Hogyan született a bűvös kocka?',
        text: [
          '**Rubik Ernő** építész és tanár 1974-ben építette meg a **bűvös kockát**, hogy a tanítványainak megmutassa, hogyan mozoghatnak a részek egymáshoz képest a térben. 1975-ben szabadalmaztatta.',
          'A kocka 26 kis elemből látszik: **6 középső**, **12 él-** és **8 sarokelem**. Mindegyik réteget el lehet forgatni, mégsem esik szét – egy belső kereszt alakú tengely tartja.',
          'Rubik Ernő maga is kb. egy hónapig dolgozott, mire először sikerült kiraknia!'
        ],
        art: p11, caption: 'A középső elemek nem mozdulnak el egymáshoz képest – ezek mutatják az oldal színét.',
        tudtad: 'A bűvös kockának kb. 43 trillió (43 · 10¹⁸) különböző állása van. Ha minden másodpercben egyet kipróbálnál, több mint ezer milliárd évig tartana!'
      },
      {
        type: 'abra', title: 'Mi van az okostelefonban?',
        art: p12, caption: 'Egy okostelefon egyszerre telefon, fényképezőgép, térkép, zseblámpa és számítógép.',
        text: [
          'Az okostelefon mögött sok-sok találmány áll: a **tranzisztor** (1947), az elektronikus számítógép, a rádió és a mobilhálózat. A magyar származású **Neumann János** írta le, hogyan tárolja a számítógép a programot és az adatot ugyanabban a memóriában – a telefonod is így működik.'
        ],
        extra: 'Az első érintőképernyős „okostelefonnak” sokan az 1994-es IBM Simont tartják. A mai formájú, ujjal kezelhető okostelefonok a 2007-ben bemutatott első iPhone után terjedtek el.'
      }
    ],
    quiz: [
      { q: 'Melyik eszközt találták fel a Ganz gyár mérnökei – Bláthy Ottó, Déri Miksa és Zipernowsky Károly – 1885-ben?', options: ['A telefont', 'A zárt vasmagos transzformátort', 'A golyóstollat', 'Az egyenáramú dinamót és generátort'], answer: 1, explain: 'A transzformátorral lehet a feszültséget átalakítani, ezért vezethető az áram messzire.' },
      { q: 'Ki találta fel a golyóstollat?', options: ['Rubik Ernő', 'Kandó Kálmán', 'Bíró László', 'Puskás Tivadar'], answer: 2, explain: 'Bíró László újságíró 1938-ban szabadalmaztatta a golyóstollat.' },
      { q: 'Szent-Györgyi Albert melyik vitamint ismerte fel, és ezért 1937-ben Nobel-díjat kapott?', options: ['A-vitamin', 'C-vitamin', 'D-vitamin', 'B12-vitamin'], answer: 1, explain: 'A C-vitamint vizsgálta, és szegedi paprikából állított elő belőle sokat.' },
      { q: 'Mi Puskás Tivadar egyik legismertebb ötlete?', options: ['A telefonközpont', 'A színes televízió', 'A bűvös kocka', 'A dinamó'], answer: 0, explain: 'A telefonközpontban minden vonal egy helyre fut be, és ott kötik össze a hívót a hívottal.' },
      { q: 'Kinek a nevéhez fűződik a világ egyik első villanymotorja (1827–28 körül)?', options: ['Jedlik Ányos', 'Thomas Edison', 'Johannes Gutenberg', 'Neumann János'], answer: 0, explain: 'Jedlik Ányos bencés szerzetes motorja ma is működőképes, Budapesten őrzik.' }
    ],
    stickers: {
      read: { name: 'Villanykörte', svg: '<g><path d="M50 14 Q76 14 77 40 Q78 58 62 70 L62 78 L38 78 L38 70 Q22 58 23 40 Q24 14 50 14 Z" fill="#fff4b0" stroke="#2b2b2b" stroke-width="2"/><path d="M42 70 L42 46 L46 40 L50 46 L54 40 L58 46 L58 70" fill="none" stroke="#e07a2a" stroke-width="2.5"/><rect x="38" y="78" width="24" height="12" fill="#b5b5b5" stroke="#2b2b2b" stroke-width="2"/></g>' },
      quiz: { name: 'Bűvös kocka', svg: '<g><polygon points="20,32 50,18 80,32 50,46" fill="#ffffff" stroke="#2b2b2b" stroke-width="2"/><polygon points="20,32 50,46 50,86 20,72" fill="#e74c3c" stroke="#2b2b2b" stroke-width="2"/><polygon points="50,46 80,32 80,72 50,86" fill="#3d8fd1" stroke="#2b2b2b" stroke-width="2"/><path d="M30 27 L60 41 M40 23 L70 37 M30 37 L60 23 M40 41 L70 27 M20 45 L50 59 M20 59 L50 73 M30 37 L30 77 M40 41 L40 81 M50 59 L80 45 M50 73 L80 59 M60 41 L60 81 M70 37 L70 77" stroke="#2b2b2b" stroke-width="1.5"/></g>' }
    }
  });
})();
