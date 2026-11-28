/* Képes füzet: Űr és bolygók. Formátum: js/kepesfuzet.js.
 * Számadatok: NASA Planetary Fact Sheet (átmérők, Vénusz felszíne kb. 465 °C, Hold-távolság 384 400 km), a Nap fénye kb. 8 perc 20 s alatt ér a Földre;
 * Szputnyik–1: 1957. okt. 4.; Gagarin: 1961. ápr. 12.; Apollo–11: 1969. júl. 20.; Farkas Bertalan: 1980. máj. 26. (Szojuz–36);
 * az ISS első eleme (Zarja): 1998. nov. 20.; Kapu Tibor: 2025. jún. 25. (Ax–4). */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf, t = K.t, lab = K.lab;
  var INK = '#2b2b2b', SPACE = '#dfe6f3';
  function bg() { return '<rect width="400" height="300" fill="' + SPACE + '"/>' + [[22, 30], [70, 270], [130, 18], [180, 284], [250, 22], [330, 278], [380, 40], [360, 150], [12, 160]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#8a94ab"/>'; }).join(''); }
  function planet(cx, cy, r, fill, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="1.5"/>' + (extra || ''); }
  function sun(cx, cy, r) {
    var rays = ''; for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; rays += '<line x1="' + (cx + Math.cos(a) * (r + 4)).toFixed(1) + '" y1="' + (cy + Math.sin(a) * (r + 4)).toFixed(1) + '" x2="' + (cx + Math.cos(a) * (r + 14)).toFixed(1) + '" y2="' + (cy + Math.sin(a) * (r + 14)).toFixed(1) + '" stroke="#f0a020" stroke-width="3" stroke-linecap="round"/>'; }
    return rays + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>';
  }
  function saturn(cx, cy, r) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r * 2.2 + '" ry="' + r * .55 + '" fill="none" stroke="#c9a86a" stroke-width="' + Math.max(2, r * .3) + '"/>' +
      planet(cx, cy, r, '#e8cf94') + '<path d="M' + (cx - r * 2.2) + ' ' + cy + ' A' + r * 2.2 + ' ' + r * .55 + ' 0 0 0 ' + (cx + r * 2.2) + ' ' + cy + '" fill="none" stroke="#c9a86a" stroke-width="' + Math.max(2, r * .3) + '"/>';
  }
  var PL = [ /* név, szín, rajzsugár */
    ['Merkúr', '#a8a29a', 5], ['Vénusz', '#e8c27a', 8], ['Föld', '#5b9bd5', 8.5], ['Mars', '#d0603a', 6],
    ['Jupiter', '#d9a46e', 22], ['Szaturnusz', '#e8cf94', 18], ['Uránusz', '#9ad6dc', 12], ['Neptunusz', '#4a6fd0', 12]];

  var system = K.svg(bg() + '<circle cx="-120" cy="150" r="160" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' + t(18, 154, 'NAP', { s: 14, w: 700, a: 'start' }) +
    PL.map(function (p, i) {
      var x = [58, 82, 108, 132, 172, 238, 300, 350][i], y = 150;
      var h = '<circle cx="-120" cy="150" r="' + (x + 120) + '" fill="none" stroke="#9aa6bf" stroke-width="1" stroke-dasharray="3 4"/>';
      h += p[0] === 'Szaturnusz' ? saturn(x, y, p[2]) : planet(x, y, p[2], p[1], p[0] === 'Jupiter' ? '<path d="M' + (x - 21) + ' ' + (y - 6) + ' h42 M' + (x - 22) + ' ' + (y + 5) + ' h44" stroke="#a86a3a" stroke-width="3"/><ellipse cx="' + (x + 8) + '" cy="' + (y + 10) + '" rx="5" ry="3" fill="#c0392b"/>' : p[0] === 'Föld' ? '<path d="M' + (x - 4) + ' ' + (y - 5) + ' q5 2 4 7 q-4 1 -6 -3 Z" fill="#6aa84f"/>' : '');
      var up = i % 2 === 0, ly = up ? 92 : 214;
      return h + lab(x, y + (up ? -p[2] : p[2]), [44, 70, 114, 140, 172, 238, 300, 350][i], ly, (i + 1) + '. ' + p[0], 'middle');
    }).join('') +
    t(200, 22, 'A Nap és a nyolc bolygó (a méretek és távolságok NEM méretarányosak)', { s: 11.5 }) +
    t(120, 276, 'kőzetbolygók', { s: 12, w: 700 }) + t(290, 276, 'óriásbolygók', { s: 12, w: 700 }) +
    '<line x1="44" y1="262" x2="146" y2="262" stroke="' + INK + '" stroke-width="1.5"/><line x1="152" y1="262" x2="380" y2="262" stroke="' + INK + '" stroke-width="1.5"/>',
    'A Nap és a nyolc bolygó sorrendben: Merkúr, Vénusz, Föld, Mars, Jupiter, Szaturnusz, Uránusz, Neptunusz');

  var sky = K.svg('<rect width="400" height="300" fill="#fdf8ec"/>' +
    '<path d="M0 300 A420 420 0 0 1 400 300 Z" fill="#5b9bd5" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M-40 300 A460 460 0 0 1 440 300" fill="none" stroke="#9ec9ef" stroke-width="40" opacity=".55"/>' +
    sun(40, 40, 22) +
    '<path d="M64 52 L200 110" stroke="#f0a020" stroke-width="4"/>' +
    '<path d="M200 110 L300 150" stroke="#d9534f" stroke-width="3"/><path d="M200 110 L170 170 M200 110 L240 60 M200 110 L120 120 M200 110 L230 180" stroke="#2f6fd6" stroke-width="3" stroke-dasharray="6 3"/>' +
    '<circle cx="200" cy="110" r="5" fill="#fff" stroke="' + INK + '"/>' +
    '<circle cx="200" cy="250" r="6" fill="#555"/><path d="M200 256 v20" stroke="#555" stroke-width="4"/>' +
    '<path d="M200 244 L170 176" stroke="#2f6fd6" stroke-width="2"/>' +
    lab(110, 72, 130, 34, 'napfény: minden szín együtt\n(fehér fény)', 'start') + lab(204, 112, 280, 96, 'légköri részecskék', 'start') +
    lab(300, 150, 330, 190, 'a vörös fény\ntovábbhalad', 'middle') + lab(150, 160, 80, 186, 'a kék fény minden\nirányba szóródik', 'middle') +
    lab(200, 252, 260, 262, 'mindenhonnan kék\nfény jut a szemünkbe', 'start') + t(60, 262, 'LÉGKÖR', { s: 13, w: 700, c: '#1d3a6a' }),
    'A napfény a légkör részecskéin szóródik: a kék fény minden irányba szétszóródik, ezért kék az ég');

  var sunInside = K.svg(bg() +
    '<path d="M200 150 L200 10 A140 140 0 1 1 60 150 Z" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M200 150 L200 10 A140 140 0 0 0 60 150 Z" fill="#f0a020" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M200 150 L200 40 A110 110 0 0 0 90 150 Z" fill="#f28c38" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M200 150 L200 80 A70 70 0 0 0 130 150 Z" fill="#e8613a" stroke="' + INK + '" stroke-width="1"/>' +
    '<path d="M200 150 L200 118 A32 32 0 0 0 168 150 Z" fill="#d9342b" stroke="' + INK + '" stroke-width="1"/>' +
    [[100, 80], [80, 112], [120, 60]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' c6 -10 16 -10 22 0" fill="none" stroke="#8a3a1a" stroke-width="2"/>'; }).join('') +
    '<path d="M300 70 C320 30 350 40 340 80" fill="none" stroke="#e8613a" stroke-width="6" stroke-linecap="round"/>' +
    '<ellipse cx="270" cy="200" rx="9" ry="6" fill="#5a3a1a"/><ellipse cx="282" cy="210" rx="6" ry="4" fill="#5a3a1a"/>' +
    lab(186, 140, 40, 210, 'mag: kb. 15 millió °C,\nitt történik a magfúzió', 'start') + lab(170, 110, 40, 262, 'sugárzási zóna', 'start') +
    lab(110, 90, 30, 40, 'áramlási zóna:\nfortyog, mint a leves', 'start') + lab(226, 32, 268, 20, 'felszín: kb. 5500 °C', 'start') +
    lab(276, 204, 380, 250, 'napfoltok:\nhűvösebb, sötét foltok', 'end') + lab(336, 60, 360, 110, 'napkitörés', 'middle'),
    'A Nap belseje kivágott rajzon: mag, sugárzási zóna, áramlási zóna, felszín, napfoltok, napkitörés');

  function earthTilt(cx, cy, north) { /* kis Föld ferde tengellyel; north: a tengely északi vége a jobb felé dől (+1) vagy bal felé (-1) */
    var dx = Math.sin(23.4 * Math.PI / 180) * 26 * north, dy = Math.cos(23.4 * Math.PI / 180) * 26;
    return planet(cx, cy, 16, '#5b9bd5') + '<line x1="' + (cx - dx).toFixed(1) + '" y1="' + (cy + dy).toFixed(1) + '" x2="' + (cx + dx).toFixed(1) + '" y2="' + (cy - dy).toFixed(1) + '" stroke="#c0392b" stroke-width="2.5"/>' +
      '<line x1="' + (cx - 16) + '" y1="' + cy + '" x2="' + (cx + 16) + '" y2="' + cy + '" stroke="' + INK + '" stroke-width="1" stroke-dasharray="2 2"/>';
  }
  var seasons = K.svg(bg() + '<ellipse cx="200" cy="150" rx="160" ry="70" fill="none" stroke="#9aa6bf" stroke-width="1.5" stroke-dasharray="5 4"/>' + sun(200, 150, 26) +
    earthTilt(40, 150, 1) + earthTilt(360, 150, 1) + earthTilt(200, 80, 1) + earthTilt(200, 220, 1) +
    t(40, 196, 'június:', { s: 11.5, w: 700 }) + t(40, 210, 'nálunk NYÁR', { s: 11 }) + t(360, 196, 'december:', { s: 11.5, w: 700 }) + t(360, 210, 'nálunk TÉL', { s: 11 }) +
    t(200, 52, 'március: tavasz', { s: 11.5, w: 700 }) + t(200, 268, 'szeptember: ősz', { s: 11.5, w: 700 }) +
    lab(51, 126, 90, 100, 'az északi félteke\na Nap felé dől', 'start') + lab(372, 126, 340, 100, 'forgástengely\n(23,4°-ban ferde)', 'end') +
    lab(226, 150, 280, 150, 'Nap', 'start'),
    'A Föld egy év alatt kerüli meg a Napot; a ferde tengely miatt hol az északi, hol a déli félteke dől a Nap felé');

  function moon(cx, cy, r, phase) { /* phase: 0 újhold, .5 telihold; egyszerűsített rajz a Földről nézve */
    var lit = '#f4f0dc', dark = '#4a4f60';
    if (phase === 0) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + dark + '" stroke="' + INK + '"/>';
    if (phase === 0.5) return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + lit + '" stroke="' + INK + '"/>';
    var right = phase < 0.5, k = Math.cos(phase * 2 * Math.PI) * r; /* a terminátor ellipszis féltengelye */
    var sweepOuter = right ? 1 : 0, sweepIn = (phase < 0.25 || phase > 0.75) ? (right ? 0 : 1) : (right ? 1 : 0);
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + dark + '" stroke="' + INK + '"/>' +
      '<path d="M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 ' + sweepOuter + ' ' + cx + ' ' + (cy + r) + ' A' + Math.abs(k).toFixed(1) + ' ' + r + ' 0 0 ' + sweepIn + ' ' + cx + ' ' + (cy - r) + ' Z" fill="' + lit + '" stroke="' + INK + '" stroke-width=".8"/>';
  }
  var phases = K.svg(bg() +
    [[0, 'újhold'], [0.125, 'növő sarló'], [0.25, 'első negyed'], [0.375, ''], [0.5, 'telihold'], [0.625, ''], [0.75, 'utolsó negyed'], [0.875, 'fogyó sarló']].map(function (p, i) {
      var x = 30 + i * 49;
      return moon(x, 230, 17, p[0]) + (p[1] ? t(x, 268 + (i % 2) * 14, p[1], { s: 10.5 }) : '');
    }).join('') +
    planet(200, 100, 22, '#5b9bd5', '<path d="M192 92 q8 4 6 12 q-8 2 -10 -6 Z" fill="#6aa84f"/>') + t(200, 140, 'Föld', { s: 12, w: 700 }) +
    '<circle cx="200" cy="100" r="70" fill="none" stroke="#9aa6bf" stroke-dasharray="4 4"/>' + planet(270, 100, 8, '#f4f0dc') +
    '<path d="M330 60 L370 60 M330 100 L370 100 M330 140 L370 140" stroke="#f0a020" stroke-width="3"/>' + t(352, 40, 'napfény', { s: 11.5, w: 700 }) +
    '<path d="M270 100 h3" stroke="' + INK + '"/>' + lab(262, 104, 260, 170, 'Hold: kb. 384 400 km-re', 'middle') +
    t(200, 200, 'Így látjuk a Földről egy hónap alatt (kb. 29,5 nap):', { s: 11.5 }),
    'A Hold fázisai: újhold, növő sarló, első negyed, telihold, utolsó negyed, fogyó sarló');

  var sizes = K.svg(bg() + '<circle cx="-430" cy="160" r="480" fill="#f6c443" stroke="' + INK + '" stroke-width="1.5"/>' + t(16, 160, 'NAP', { s: 13, w: 700, a: 'start' }) +
    (function () {
      var D = [4879, 12104, 12756, 6792, 142984, 120536, 51118, 49528], sc = 46 / 142984, x = 66, out = '';
      PL.forEach(function (p, i) {
        var r = Math.max(1.6, D[i] * sc); x += r + 3.5;
        out += planet(x, 160, r, p[1]);
        var cxp = x;
        out += lab(cxp, 160 + (i % 2 ? r : -r), cxp + (i < 4 ? (i - 1.5) * 12 : 0), i % 2 ? 236 : 84, p[0], 'middle');
        x += r + 3.5;
      });
      return out;
    })() +
    t(200, 22, 'Valódi méretarány (csak az átmérők!)', { s: 12, w: 700 }) + t(220, 276, 'A Jupiterbe kb. 1300 Föld beleférne, a Napba kb. 1,3 millió.', { s: 11 }),
    'A bolygók méretaránya: a Jupiter a legnagyobb, a Föld átmérője kb. tizenegyede a Jupiterének');

  var venus = K.svg(bg() +
    '<circle cx="200" cy="320" r="250" fill="#f2dca0" stroke="' + INK + '" stroke-width="1.5"/><circle cx="200" cy="320" r="210" fill="#e9c47a" stroke="' + INK + '" stroke-width="1"/>' +
    '<circle cx="200" cy="320" r="180" fill="#c9844e" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M60 230 l10 -16 l12 10 l10 -18 l12 22" fill="none" stroke="#8a4a2a" stroke-width="2"/><path d="M300 210 l16 -28 l16 28" fill="#a85a32" stroke="' + INK + '"/>' +
    [[120, 120], [240, 110], [320, 150]].map(function (p) { return '<path d="M' + p[0] + ' ' + p[1] + ' c10 -14 30 -14 38 0 c10 -6 20 2 16 10 h-58 c-8 0 -8 -10 4 -10" fill="#fff6d6" stroke="' + INK + '"/>'; }).join('') +
    '<path d="M60 40 L120 110" stroke="#f0a020" stroke-width="4"/><path d="M200 180 L210 120 M240 186 L250 126" stroke="#d9534f" stroke-width="3" stroke-dasharray="4 3"/>' +
    lab(150, 114, 100, 70, 'kénsavfelhők', 'end') + lab(330, 140, 340, 90, 'vastag szén-dioxid\nlégkör', 'middle') +
    lab(214, 130, 180, 40, 'a hő nem jut ki\n(üvegházhatás)', 'end') + lab(320, 196, 360, 250, 'vulkánok', 'middle') +
    lab(120, 230, 70, 270, 'felszín: kb. 465 °C', 'middle'),
    'A Vénusz légköre és felszíne: kénsavfelhők, vastag szén-dioxid légkör, üvegházhatás, kb. 465 fokos felszín');

  var mars = K.svg('<rect width="400" height="300" fill="#f3d9c4"/>' +
    '<rect x="0" y="250" width="400" height="50" fill="#c9603a"/>' +
    '<path d="M20 250 C80 230 120 100 170 70 C200 60 220 60 240 70 C290 100 330 230 390 250 Z" fill="#d0603a" stroke="' + INK + '" stroke-width="2"/>' +
    '<path d="M180 70 C190 80 220 80 230 70" fill="none" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M330 250 L352 180 L374 250 Z" fill="#9aa6bf" stroke="' + INK + '" stroke-width="1.5"/><path d="M346 199 L352 180 L358 199 Z" fill="#fff"/>' +
    [0, 5, 10, 15, 20, 25].map(function (k) { var y = 250 - k * 8; return '<line x1="8" y1="' + y + '" x2="16" y2="' + y + '" stroke="' + INK + '"/>' + t(20, y + 4, k + ' km', { s: 10, a: 'start' }); }).join('') +
    '<line x1="12" y1="50" x2="12" y2="250" stroke="' + INK + '"/>' +
    lab(205, 70, 240, 40, 'Olympus Mons: kb. 22 km', 'start') + lab(200, 73, 150, 110, 'kráter a csúcson', 'end') +
    lab(352, 180, 350, 150, 'Mount Everest:\nkb. 8,8 km', 'middle') + t(200, 280, 'vörös por: rozsdás (vas-oxidos) kőzet', { s: 12, w: 700, c: '#fff', h: false }),
    'Az Olympus Mons a Marson kb. 22 km magas; mellette a Mount Everest kb. 8,8 km');

  var saturnArt = K.svg(bg() + saturn(200, 150, 62) +
    '<path d="M150 120 h100 M142 142 h116 M146 166 h108" stroke="#c9a86a" stroke-width="3" opacity=".7"/>' +
    '<g transform="translate(330 60)"><circle r="34" fill="#fff" stroke="' + INK + '"/>' +
    [[-14, -8, 6], [6, -14, 4], [12, 6, 7], [-6, 12, 3], [-18, 10, 4], [18, -6, 3]].map(function (p) { return '<path d="M' + (p[0] - p[2]) + ' ' + p[1] + ' l' + p[2] + ' ' + (-p[2]) + ' l' + p[2] + ' ' + p[2] + ' l' + (-p[2] / 2) + ' ' + p[2] + ' Z" fill="#dfe9f2" stroke="' + INK + '" stroke-width="1"/>'; }).join('') + '</g>' +
    '<path d="M300 140 L310 88" stroke="' + INK + '" stroke-dasharray="3 3"/>' +
    lab(200, 92, 120, 40, 'gázóriás: főleg hidrogén\nés hélium', 'middle') + lab(80, 150, 52, 210, 'gyűrűk: jég- és\nkődarabok', 'middle') +
    lab(200, 166, 220, 250, 'felhősávok', 'middle') + t(330, 112, 'nagyítva', { s: 11 }) +
    '<rect x="270" y="210" width="110" height="60" rx="8" fill="#9ec3de" stroke="' + INK + '"/>' + saturn(325, 232, 9) + t(325, 262, 'úszna a vízen!', { s: 10.5, w: 700 }),
    'A Szaturnusz és gyűrűi; a gyűrűk jég- és kődarabokból állnak; a bolygó sűrűsége kisebb a vízénél');

  var rocket = K.svg(bg() +
    '<path d="M200 20 C214 34 222 56 222 70 L178 70 C178 56 186 34 200 20 Z" fill="#e8e8e8" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="178" y="70" width="44" height="70" fill="#f5f5f5" stroke="' + INK + '" stroke-width="2"/><rect x="178" y="140" width="44" height="110" fill="#ffffff" stroke="' + INK + '" stroke-width="2"/>' +
    '<line x1="178" y1="190" x2="222" y2="190" stroke="' + INK + '"/>' +
    '<path d="M178 220 L156 256 L178 250 Z M222 220 L244 256 L222 250 Z" fill="#c0392b" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M186 250 L182 266 L218 266 L214 250 Z" fill="#555" stroke="' + INK + '"/>' +
    '<path d="M184 268 C190 290 210 290 216 268 Z" fill="#f6a443"/><path d="M192 268 C196 282 204 282 208 268 Z" fill="#f6e27a"/>' +
    '<circle cx="200" cy="50" r="6" fill="#9ec3de" stroke="' + INK + '"/>' +
    lab(214, 46, 262, 30, 'űrhajó a legénységgel', 'start') + lab(222, 100, 280, 92, 'második fokozat', 'start') +
    lab(200, 165, 120, 150, 'üzemanyag', 'end') + lab(200, 215, 120, 206, 'oxidálószer\n(az égéshez)', 'end') + lab(222, 170, 290, 170, 'első fokozat', 'start') +
    lab(218, 258, 290, 250, 'hajtómű', 'start') + lab(204, 284, 130, 284, 'forró gáz lövell ki', 'end'),
    'Rakéta felcímkézve: űrhajó, második fokozat, első fokozat, üzemanyag, oxidálószer, hajtómű');

  var iss = K.svg(bg() +
    '<path d="M-20 300 C100 230 300 230 420 300 Z" fill="#5b9bd5" stroke="' + INK + '" stroke-width="1.5"/><path d="M60 290 c20 -20 60 -24 80 -10 c-20 14 -60 18 -80 10 Z" fill="#6aa84f"/>' +
    '<rect x="40" y="128" width="320" height="8" fill="#bbb" stroke="' + INK + '"/>' +
    [44, 92, 260, 308].map(function (x) { return '<rect x="' + x + '" y="60" width="44" height="64" fill="#3d5a99" stroke="' + INK + '"/><rect x="' + x + '" y="140" width="44" height="64" fill="#3d5a99" stroke="' + INK + '"/>' + '<path d="M' + (x + 11) + ' 60 v64 M' + (x + 22) + ' 60 v64 M' + (x + 33) + ' 60 v64 M' + (x + 11) + ' 140 v64 M' + (x + 22) + ' 140 v64 M' + (x + 33) + ' 140 v64" stroke="#7d9ad6"/>'; }).join('') +
    '<rect x="160" y="118" width="80" height="28" rx="8" fill="#eee" stroke="' + INK + '" stroke-width="1.5"/><rect x="186" y="146" width="28" height="40" rx="6" fill="#eee" stroke="' + INK + '" stroke-width="1.5"/>' +
    '<path d="M200 186 L196 206 L204 206 Z" fill="#fff" stroke="' + INK + '"/>' +
    '<path d="M240 122 L262 100 L286 108" fill="none" stroke="' + INK + '" stroke-width="4"/>' +
    lab(66, 92, 40, 40, 'napelemtáblák', 'start') + lab(200, 132, 200, 22, 'lakó- és laboratóriumi modulok', 'middle') +
    lab(276, 104, 330, 224, 'robotkar', 'start') + lab(200, 204, 140, 224, 'dokkolt űrhajó', 'end') +
    t(200, 262, 'kb. 400 km-re a Föld felett', { s: 12, w: 700, c: '#fff', h: false }),
    'A Nemzetközi Űrállomás: napelemtáblák, modulok, robotkar, dokkolt űrhajó, alatta a Föld');

  var cover = K.svg(bg() + sun(40, 40, 24) + saturn(290, 90, 30) + planet(120, 200, 34, '#5b9bd5', '<path d="M100 186 q20 4 18 24 q-18 4 -24 -10 Z M128 214 q12 0 14 12 q-10 4 -16 -4 Z" fill="#6aa84f"/>') +
    planet(175, 158, 9, '#f4f0dc') + planet(360, 230, 12, '#d0603a') +
    '<g transform="translate(250 220) rotate(35)"><path d="M0 -40 C10 -30 14 -14 14 0 L-14 0 C-14 -14 -10 -30 0 -40 Z" fill="#eee" stroke="' + INK + '" stroke-width="1.5"/><rect x="-14" y="0" width="28" height="40" fill="#fff" stroke="' + INK + '" stroke-width="1.5"/><path d="M-14 26 L-26 46 L-14 40 Z M14 26 L26 46 L14 40 Z" fill="#c0392b" stroke="' + INK + '"/><path d="M-8 42 C-4 62 4 62 8 42 Z" fill="#f6a443"/><circle cx="0" cy="-14" r="5" fill="#9ec3de" stroke="' + INK + '"/></g>',
    'Nap, Föld, Hold, Szaturnusz, Mars és egy rakéta');

  var stickerRead = '<circle cx="50" cy="50" r="46" fill="#1d2a4a"/>' + [[24, 26], [74, 20], [80, 74], [20, 70], [52, 14]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.8" fill="#fff"/>'; }).join('') +
    '<ellipse cx="50" cy="52" rx="40" ry="10" fill="none" stroke="#c9a86a" stroke-width="5"/><circle cx="50" cy="52" r="20" fill="#e8cf94" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M10 52 A40 10 0 0 0 90 52" fill="none" stroke="#c9a86a" stroke-width="5"/><path d="M34 44 h32 M32 56 h36" stroke="#c9a86a" stroke-width="2"/>';
  var stickerQuiz = '<circle cx="50" cy="50" r="46" fill="#dfe6f3"/><g transform="rotate(30 50 50)"><path d="M50 10 C60 20 64 34 64 46 L36 46 C36 34 40 20 50 10 Z" fill="#eee" stroke="#2b2b2b" stroke-width="2"/>' +
    '<rect x="36" y="46" width="28" height="30" fill="#fff" stroke="#2b2b2b" stroke-width="2"/><circle cx="50" cy="34" r="5" fill="#9ec3de" stroke="#2b2b2b" stroke-width="1.5"/>' +
    '<path d="M36 62 L26 80 L36 76 Z M64 62 L74 80 L64 76 Z" fill="#c0392b" stroke="#2b2b2b" stroke-width="1.5"/><path d="M42 78 C44 94 56 94 58 78 Z" fill="#f6a443"/></g>';

  S.addFuzet({
    id: 'ur-bolygok', order: 3, title: 'Űr és bolygók', icon: '🪐', color: '#2f4a8a',
    blurb: 'Miért kék az ég? Miért van tél? Hogyan élnek az űrhajósok? Utazás a Naprendszerben.',
    cover: cover,
    links: [
      { href: '#/tantargy/csillagaszat', label: '🔭 Csillagászat és űr tantárgy' },
      { href: '#/lecke/csillagaszat/naprendszer', label: '📗 Lecke: a Naprendszer' },
      { href: '#/lecke/csillagaszat/hold', label: '🌙 Lecke: a Hold' },
      { href: '#/felfedezo/raketa', label: '🚀 Rakéta – szétszedhető modell' },
      { href: '#/felfedezo/fold', label: '🌍 A Föld szerkezete – modell' }
    ],
    pages: [
      { type: 'abra', title: 'Mi az a Naprendszer?', art: system, caption: 'Egy kis segítség a sorrendhez: „Mit Vársz, Felelő? Mondd Jól: Szabályosan Ugyanúgy Nevezd!” (Merkúr, Vénusz, Föld, Mars, Jupiter, Szaturnusz, Uránusz, Neptunusz).',
        text: ['A **Naprendszer** közepén a **Nap**, egy csillag áll. Körülötte nyolc bolygó kering: négy kisebb **kőzetbolygó** és négy hatalmas **óriásbolygó**. Vannak még törpebolygók (például a Plútó), holdak, kisbolygók és üstökösök is.'],
        tudtad: 'A Plútót 2006-ban „lefokozták”: azóta nem bolygónak, hanem törpebolygónak számít.' },
      { type: 'kerdes', title: 'Miért kék az ég?', art: sky, caption: 'A kék fényt a levegő részecskéi sokkal erősebben szórják szét, mint a vöröset.',
        text: ['A napfény fehérnek látszik, de valójában **minden szivárványszín** benne van. Amikor átjut a levegőn, a levegő apró részecskéi a fényt szétszórják – a **kék** fényt sokkal jobban, mint a vöröset.',
          'A szétszórt kék fény az égbolt minden pontjáról a szemünkbe jut, ezért kék az ég. **Napnyugtakor** a fény hosszabb utat tesz meg a levegőben, a kék addigra „elszóródik” – a vörös és a narancs marad.'],
        tudtad: 'A Holdon nincs levegő, ezért ott nappal is fekete az ég.',
        extra: 'A jelenség neve Rayleigh-szórás: a szórás erőssége a hullámhossz negyedik hatványával fordítottan arányos, így a kék (kb. 450 nm) fény sokszorosan jobban szóródik, mint a vörös (kb. 700 nm). Az ibolyát is erősen szórja a légkör, de abból kevesebb van a napfényben, és a szemünk is kevésbé érzékeny rá.' },
      { type: 'abra', title: 'Mi van a Nap belsejében?', art: sunInside, caption: 'A Nap felépítése kivágott rajzon (egyszerűsítve).',
        text: ['A Nap egy óriási, izzó **gázgömb**. A közepén, a magban a hidrogén héliummá alakul (**magfúzió**), és ez rengeteg energiát termel. Ez az energia jut el hozzánk fényként és hőként.',
          'A Nap átmérője kb. **109-szer** akkora, mint a Földé.'],
        tudtad: 'A Nap fénye kb. 8 perc 20 másodperc alatt ér a Földre. Amikor ránézel az égre, a Napot úgy látod, amilyen 8 perccel korábban volt! (Szabad szemmel SOHA ne nézz a Napba!)' },
      { type: 'kerdes', title: 'Miért van nyár és tél?', art: seasons, caption: 'A Föld útja a Nap körül egy év alatt (a rajz nem méretarányos).',
        text: ['Sokan azt hiszik, hogy nyáron közelebb vagyunk a Naphoz. Nem ez az oka! A Föld forgástengelye **ferde**, kb. 23,4 fokban dől.',
          'Júniusban az északi félteke – ahol Magyarország is van – **a Nap felé dől**: a napsugarak meredekebben érkeznek, és a nappalok hosszabbak. Ez a nyár. Decemberben fordítva: a sugarak laposan érkeznek, rövidek a nappalok – tél van.'],
        tudtad: 'Amikor nálunk tél van, Ausztráliában nyár! Ott karácsonykor strandolnak az emberek.' },
      { type: 'kerdes', title: 'Miért változik a Hold alakja?', art: phases, caption: 'A Hold fázisai. A Holdnak mindig a Nap felé néző fele világos.',
        text: ['A Hold nem világít magától: a **Nap fényét veri vissza**. Mindig az a fele világos, amelyik a Nap felé néz.',
          'Ahogy a Hold kb. egy hónap alatt megkerüli a Földet, mi hol többet, hol kevesebbet látunk a megvilágított feléből. Így lesz az újholdból sarló, aztán félhold, majd telihold – és vissza.'],
        tudtad: 'A Holdnak mindig ugyanazt az oldalát látjuk, mert pontosan annyi idő alatt fordul meg a tengelye körül, amennyi idő alatt megkerüli a Földet.' },
      { type: 'abra', title: 'Mekkorák a bolygók?', art: sizes, caption: 'A bolygók átmérői valódi arányban. (A távolságokat itt nem lehetne ábrázolni: azok óriásiak.)',
        text: ['A **Jupiter** a legnagyobb bolygó: átmérője kb. 11-szer akkora, mint a Földé. A legkisebb a **Merkúr**, alig nagyobb a Holdnál.'],
        extra: 'Átmérők (km): Merkúr 4879, Vénusz 12 104, Föld 12 756, Mars 6792, Jupiter 142 984, Szaturnusz 120 536, Uránusz 51 118, Neptunusz 49 528 (NASA). A Jupiter térfogata kb. 1300-szorosa, a Napé kb. 1,3 milliószorosa a Földének.' },
      { type: 'kerdes', title: 'Melyik a legforróbb bolygó?', art: venus, caption: 'A Vénusz vastag légköre csapdába ejti a hőt.',
        text: ['Azt gondolnánk, hogy a Naphoz legközelebbi Merkúr a legforróbb. Pedig a **Vénusz** az! Felszíne kb. **465 °C**-os – ezen az ólom is megolvadna.',
          'Az oka a nagyon vastag, **szén-dioxidból** álló légkör. Ez úgy működik, mint egy takaró: beengedi a napfényt, de a hőt nem engedi kijutni. Ezt hívjuk **üvegházhatásnak**.'],
        tudtad: 'A Vénuszon egy nap hosszabb, mint egy év! Lassabban fordul meg a tengelye körül (243 földi nap), mint ahogy megkerüli a Napot (225 földi nap).' },
      { type: 'kerdes', title: 'Miért vörös a Mars?', art: mars, caption: 'Az Olympus Mons és a Mount Everest egymás mellett.',
        text: ['A Mars felszínét **vörösesbarna por** borítja, amelyben sok a vas-oxid – ugyanaz, ami a rozsda színét adja. A Mars tehát egy kicsit „rozsdás” bolygó.',
          'Itt található a Naprendszer egyik legmagasabb hegye, az **Olympus Mons** vulkán: kb. 22 km magas, két és félszer magasabb a Mount Everestnél.'],
        tudtad: 'A Marson több robotjármű is dolgozik. Az emberek – a tervek szerint – egyszer oda is eljutnak.' },
      { type: 'kerdes', title: 'Miből vannak a Szaturnusz gyűrűi?', art: saturnArt, caption: 'A gyűrűk milliárdnyi jég- és kődarabból állnak.',
        text: ['A Szaturnusz gyűrűi nem tömör korongok: **jég- és kődarabok** milliárdjai keringenek benne. Van köztük porszem nagyságú és ház nagyságú is.',
          'Gyűrűje mind a négy óriásbolygónak van, de a Szaturnuszé a legfényesebb és legszebb. A többié vékony és halvány.'],
        tudtad: 'A Szaturnusz átlagos sűrűsége kisebb a vízénél. Ha lenne elég nagy kád, a Szaturnusz úszna benne!' },
      { type: 'idovonal', title: 'Az ember az űrben', art: rocket, caption: 'Egy kétfokozatú rakéta felépítése. Modellen is: [[raketa|rakéta modell]].',
        text: ['A rakéta üzemanyagot éget, a forró gáz nagy sebességgel lövell ki hátrafelé – ez tolja előre a rakétát. A kiégett fokozatokat ledobja, így egyre könnyebb lesz.'],
        items: [
          { y: '1957', t: 'Fellövik az első műholdat, a **Szputnyik–1**-et.' },
          { y: '1961', t: '**Jurij Gagarin** az első ember az űrben (április 12.).' },
          { y: '1969', t: 'Az **Apollo–11**: Neil Armstrong és Buzz Aldrin a Holdra lép (július 20.).' },
          { y: '1980', t: '**Farkas Bertalan** az első magyar űrhajós (Szojuz–36, május 26.).' },
          { y: '1998', t: 'Elkezdik építeni a **Nemzetközi Űrállomást** (ISS).' },
          { y: '2025', t: '**Kapu Tibor** a második magyar űrhajós: az Ax–4 küldetéssel jut az ISS-re (június 25.).' }
        ] },
      { type: 'kerdes', title: 'Hogyan élnek az űrhajósok?', art: iss, caption: 'A Nemzetközi Űrállomás (ISS), egyszerűsített rajz.',
        text: ['A **Nemzetközi Űrállomás** kb. 400 km magasan kering, és kb. **másfél óra** alatt kerüli meg a Földet. Az űrhajósok így naponta kb. 16 napkeltét látnak!',
          'Odafent minden **lebeg**. Az űrhajósok hálózsákban alszanak, amit a falhoz rögzítenek, az ételt tasakokból eszik, és naponta kb. két órát tornáznak, hogy az izmaik és csontjaik ne gyengüljenek.'],
        extra: 'A „súlytalanság” nem azt jelenti, hogy ott nincs gravitáció: 400 km magasan a nehézségi gyorsulás a felszíni kb. 90%-a. Az állomás és benne minden folyamatosan „zuhan” a Föld körül (szabadesésben kering), ezért lebeg minden.' },
      { type: 'tudtad', title: 'Hihetetlen, de igaz!',
        items: [
          { icon: '🔇', t: 'Az űrben **nincs hang**: nincs levegő, ami továbbvinné a rezgést. A filmekben hallható robbanások csak a nézőknek szólnak.' },
          { icon: '👣', t: 'A Holdon hagyott lábnyomok évmilliókig megmaradhatnak, mert ott nincs szél, ami elfújná őket.' },
          { icon: '✨', t: 'A Naphoz legközelebbi csillag, a Proxima Centauri kb. 4,2 fényévre van. A fény, ami egy másodperc alatt hétszer is megkerülné a Földet, több mint 4 évig utazik onnan idáig!' },
          { icon: '🌌', t: 'A mi galaxisunkban, a Tejútrendszerben több száz milliárd csillag van – és a világegyetemben még rengeteg galaxis.' }
        ] }
    ],
    quiz: [
      { q: 'Melyik bolygó kering a legközelebb a Naphoz?', options: ['A Föld', 'A Merkúr', 'A Mars', 'A Neptunusz'], answer: 1, explain: 'A sorrend: Merkúr, Vénusz, Föld, Mars, Jupiter, Szaturnusz, Uránusz, Neptunusz.' },
      { q: 'Melyik a Naprendszer legnagyobb bolygója?', options: ['A Szaturnusz', 'A Föld', 'A Jupiter', 'A Vénusz'], answer: 2, explain: 'A Jupiter átmérője kb. 11-szerese a Földének.' },
      { q: 'Mi az oka annak, hogy a Földön évszakok vannak?', options: ['Télen messzebb vagyunk a Naptól', 'A Föld forgástengelye ferde', 'A Hold eltakarja a Napot', 'A Nap néha gyengébben világít'], answer: 1, explain: 'A ferde tengely miatt hol az északi, hol a déli félteke dől a Nap felé.' },
      { q: 'Ki volt az első magyar űrhajós?', options: ['Kapu Tibor', 'Jurij Gagarin', 'Farkas Bertalan', 'Neil Armstrong'], answer: 2, explain: 'Farkas Bertalan 1980-ban repült a Szojuz–36-tal; Kapu Tibor 2025-ben a második magyar űrhajós lett.' },
      { q: 'Kb. mennyi idő alatt ér a Nap fénye a Földre?', options: ['1 másodperc alatt', 'Kb. 8 perc alatt', 'Kb. 8 óra alatt', 'Kb. 8 nap alatt'], answer: 1, explain: 'Kb. 8 perc 20 másodperc alatt.' }
    ],
    stickers: { read: { name: 'Szaturnusz', svg: stickerRead }, quiz: { name: 'Rakéta', svg: stickerQuiz } }
  });
})();
