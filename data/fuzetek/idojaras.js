/* „Miért? Hogyan?” képes füzet – 8. Időjárás (saját szöveg és rajzok) */
(function () {
  'use strict';
  var S = window.STUDIE, K = S.kf;
  var L = K.lab, T = K.t;
  var O = ' stroke="#2b2b2b" stroke-width="1.6"';

  function cloud(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<path d="M-40 10 Q-48 -6 -30 -10 Q-28 -28 -8 -24 Q2 -40 22 -28 Q42 -30 40 -10 Q54 -4 44 10 Z" fill="' + (c || '#ffffff') + '"' + O + '/></g>';
  }
  function drop(x, y, s) {
    return '<path transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')" d="M0 -8 Q6 0 4 4 Q0 9 -4 4 Q-6 0 0 -8 Z" fill="#5aa9d6" stroke="#2b2b2b" stroke-width="1"/>';
  }

  /* ---------- Borító ---------- */
  var cover = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#cfe8f7"/>' +
    '<circle cx="80" cy="80" r="38" fill="#ffd34d"' + O + '/>' +
    '<path d="M80 22 L80 8 M80 152 L80 138 M22 80 L8 80 M138 80 L152 80 M39 39 L29 29 M121 121 L131 131 M39 121 L29 131 M121 39 L131 29" stroke="#e0a020" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M150 260 A120 120 0 0 1 390 260" fill="none" stroke="#e74c3c" stroke-width="8"/>' +
    '<path d="M158 260 A112 112 0 0 1 382 260" fill="none" stroke="#f39c12" stroke-width="8"/>' +
    '<path d="M166 260 A104 104 0 0 1 374 260" fill="none" stroke="#f1c40f" stroke-width="8"/>' +
    '<path d="M174 260 A96 96 0 0 1 366 260" fill="none" stroke="#2ecc71" stroke-width="8"/>' +
    '<path d="M182 260 A88 88 0 0 1 358 260" fill="none" stroke="#3498db" stroke-width="8"/>' +
    '<path d="M190 260 A80 80 0 0 1 350 260" fill="none" stroke="#8e44ad" stroke-width="8"/>' +
    cloud(290, 70, 1.6, '#8a96a8') +
    '<polygon points="290,95 270,140 288,140 275,185 315,125 295,125 310,95" fill="#ffe14d"' + O + '/>' +
    drop(240, 110) + drop(330, 115) + drop(255, 140) + drop(345, 150) +
    '<rect x="0" y="260" width="400" height="40" fill="#8cc26b"' + O + '/>' +
    '<g transform="translate(60,215)"><path d="M0 -26 L0 26 M-22 -13 L22 13 M-22 13 L22 -13" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/><path d="M0 -26 L0 26 M-22 -13 L22 13 M-22 13 L22 -13" stroke="#5aa9d6" stroke-width="1.5"/></g>',
    'Borító: nap, viharfelhő villámmal, szivárvány és hópehely');

  /* ---------- 1. Légkör rétegei ---------- */
  function layer(y, h, c) { return '<rect x="20" y="' + y + '" width="160" height="' + h + '" fill="' + c + '"' + O + '/>'; }
  var p1 = K.svg(
    layer(20, 60, '#1d2f55') + layer(80, 60, '#2f4f87') + layer(140, 70, '#5b86c5') + layer(210, 70, '#a9d2f0') +
    '<rect x="20" y="280" width="160" height="12" fill="#7cbf5a"' + O + '/>' +
    '<path d="M35 50 Q55 30 75 50 Q95 30 115 50" fill="none" stroke="#7fffb0" stroke-width="4"/>' +
    '<circle cx="150" cy="40" r="6" fill="#d7d7d7"' + O + '/><rect x="136" y="37" width="28" height="6" fill="#3d8fd1"/>' +
    '<path d="M120 95 L140 120" stroke="#ffd34d" stroke-width="3"/><circle cx="142" cy="122" r="3" fill="#ffd34d"/>' +
    '<rect x="28" y="185" width="144" height="8" fill="#9ad0f5" opacity="0.9"/>' +
    cloud(60, 262, 0.55) + cloud(140, 258, 0.45) +
    '<g transform="translate(-60,10)"><path d="M140 214 L170 210 L176 204 L180 210 L200 212 L180 216 L176 222 L170 216 Z" fill="#ffffff"' + O + '/></g>' +
    L(180, 50, 192, 50, 'termoszféra (85 km fölött):\nsarki fény, űrállomás', 'start') +
    L(180, 110, 192, 110, 'mezoszféra (50–85 km):\nitt égnek el a meteorok', 'start') +
    L(180, 175, 192, 175, 'sztratoszféra (kb. 12–50 km):\nózonréteg', 'start') +
    L(180, 245, 192, 245, 'troposzféra (0 – kb. 12 km):\nitt van az IDŐJÁRÁS', 'start') +
    L(75, 45, 75, 68, 'sarki fény', 'middle') +
    L(150, 43, 150, 66, 'űrállomás', 'middle') +
    L(142, 122, 110, 122, 'meteor', 'end') +
    L(60, 185, 60, 162, 'ózonréteg', 'middle') +
    L(82, 223, 72, 223, 'repülőgép', 'end'),
    'A légkör rétegei (a magasság nem méretarányos)');

  /* ---------- 2. Víz körforgása ---------- */
  var p2 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e3f2fb"/>' +
    '<circle cx="360" cy="40" r="22" fill="#ffd34d"' + O + '/>' +
    '<rect x="230" y="220" width="170" height="80" fill="#3d8fd1"' + O + '/>' +
    '<path d="M0 300 L0 160 L60 90 L120 160 L160 140 L230 220 L230 300 Z" fill="#9c8a74"' + O + '/>' +
    '<path d="M0 300 L0 230 Q100 215 230 225 L230 300 Z" fill="#7cbf5a"' + O + '/>' +
    '<path d="M60 150 Q100 190 140 200 Q190 215 232 228" fill="none" stroke="#3d8fd1" stroke-width="6" stroke-linecap="round"/>' +
    cloud(110, 50, 1.2) + cloud(250, 60, 1, '#e8eef4') +
    '<path d="M95 80 L88 100 M110 80 L103 100 M125 80 L118 100" stroke="#3d8fd1" stroke-width="2.5"/>' +
    '<path d="M320 210 L320 110 M312 122 L320 108 L328 122 M360 210 L360 120 M352 132 L360 118 L368 132" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M210 60 L160 55 M170 49 L158 55 L170 61" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M40 245 Q80 270 140 265 L220 260" fill="none" stroke="#3d8fd1" stroke-width="2" stroke-dasharray="4 4"/>' +
    '<g transform="translate(180,215)"><rect x="-3" y="-20" width="6" height="20" fill="#8a6a4a"/><circle cx="0" cy="-26" r="12" fill="#5b9a3f"' + O + '/></g>' +
    L(340, 118, 340, 98, 'párolgás', 'middle') +
    L(250, 50, 260, 42, 'lecsapódás:\nfelhő lesz', 'middle') +
    L(95, 95, 82, 112, 'csapadék', 'end') +
    L(140, 200, 120, 125, 'lefolyás:\npatak, folyó', 'middle') +
    L(100, 262, 70, 288, 'beszivárgás: talajvíz', 'start') +
    L(186, 185, 232, 150, 'a növények is\npárologtatnak', 'start') +
    L(186, 58, 186, 75, 'a szél viszi', 'middle'),
    'A víz körforgása: párolgás, felhőképződés, csapadék, lefolyás');

  /* ---------- 3. Felhőtípusok ---------- */
  var p3 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#bfe1f6"/>' +
    '<rect x="0" y="280" width="400" height="20" fill="#7cbf5a"' + O + '/>' +
    '<path d="M0 100 L400 100 M0 190 L400 190" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="6 4"/>' +
    T(4, 95, 'kb. 6 km', { s: 10, a: 'start', c: '#1d1d1d' }) + T(4, 185, 'kb. 2 km', { s: 10, a: 'start', c: '#1d1d1d' }) +
    '<path d="M30 50 Q60 30 90 40 M40 62 Q75 45 110 52 M60 74 Q85 60 120 64" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M30 50 Q60 30 90 40 M40 62 Q75 45 110 52 M60 74 Q85 60 120 64" fill="none" stroke="#2b2b2b" stroke-width="0.8"/>' +
    '<g>' + cloud(60, 140, 0.45) + cloud(100, 135, 0.45) + cloud(140, 145, 0.45) + cloud(80, 160, 0.4) + cloud(120, 165, 0.4) + '</g>' +
    '<rect x="20" y="235" width="140" height="18" rx="9" fill="#c9d1db"' + O + '/>' +
    cloud(120, 265, 0.7) +
    '<path d="M250 280 L250 200 Q240 170 260 150 Q250 110 280 95 Q275 65 300 55 L230 45 L380 40 L340 60 Q360 80 345 110 Q370 130 350 160 Q365 190 350 280 Z" fill="#8a96a8"' + O + '/>' +
    '<path d="M265 280 L262 290 M285 280 L282 290 M305 280 L302 290 M325 280 L322 290" stroke="#3d8fd1" stroke-width="2"/>' +
    '<polygon points="300,190 288,215 298,215 290,240 315,205 303,205 312,190" fill="#ffe14d"' + O + '/>' +
    L(90, 45, 150, 30, 'pehelyfelhő\n(cirrus)', 'start') +
    L(100, 140, 160, 125, 'párnafelhő\n(altocumulus)', 'start') +
    L(90, 244, 70, 215, 'rétegfelhő (stratus)', 'middle') +
    L(130, 258, 168, 212, 'gomolyfelhő\n(cumulus)', 'start') +
    L(310, 45, 300, 15, 'üllő a felhő tetején', 'middle') +
    L(345, 120, 395, 140, 'zivatarfelhő\n(cumulonimbus)', 'end'),
    'A főbb felhőfajták magasság szerint');

  /* ---------- 4. Esőcsepp alakja ---------- */
  var p4 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef6fb"/>' +
    '<path d="M60 40 Q90 100 80 125 Q60 150 40 125 Q30 100 60 40 Z" fill="#ffffff" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>' +
    '<path d="M35 45 L85 135 M85 45 L35 135" stroke="#c0392b" stroke-width="4"/>' +
    '<circle cx="160" cy="110" r="10" fill="#5aa9d6"' + O + '/>' +
    '<ellipse cx="230" cy="110" rx="22" ry="19" fill="#5aa9d6"' + O + '/>' +
    '<path d="M282 115 Q282 82 320 82 Q358 82 358 115 Z" fill="#5aa9d6"' + O + '/>' +
    '<path d="M300 210 Q320 175 340 210 Q320 225 300 210 Z" fill="#5aa9d6"' + O + '/><circle cx="290" cy="235" r="7" fill="#5aa9d6"' + O + '/><circle cx="320" cy="240" r="9" fill="#5aa9d6"' + O + '/><circle cx="348" cy="235" r="6" fill="#5aa9d6"' + O + '/>' +
    '<path d="M250 150 L250 170 M245 160 L250 172 L255 160" stroke="#2b2b2b" stroke-width="1.5" fill="none"/>' +
    T(320, 165, 'túl nagy: szétszakad', { s: 11, a: 'middle', c: '#1d1d1d' }) +
    L(60, 125, 60, 175, 'NEM ilyen!\n(könnycsepp)', 'middle') +
    L(160, 120, 160, 160, 'kicsi:\ngömb', 'middle') +
    L(230, 129, 230, 165, 'közepes:\nkicsit lapos', 'middle') +
    L(320, 84, 320, 45, 'nagy: alul lapos,\nmint egy zsemle', 'middle') +
    '<path d="M300 280 L300 270 M320 280 L320 270" stroke="#2b2b2b" stroke-width="1"/>' +
    L(320, 240, 360, 280, 'kis cseppek lesznek belőle', 'end'),
    'Az esőcseppek valódi alakja méret szerint');

  /* ---------- 5. Villám ---------- */
  var p5 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#dce6ef"/>' +
    '<path d="M60 175 Q50 140 80 120 Q75 90 110 75 Q120 40 170 40 L80 30 L330 25 L250 42 Q300 50 300 85 Q330 100 320 130 Q345 150 320 175 Z" fill="#8a96a8"' + O + '/>' +
    T(140, 60, '+  +  +  +', { s: 16, a: 'middle', w: 700, c: '#c0392b' }) + T(230, 55, '+  +  +', { s: 16, a: 'middle', w: 700, c: '#c0392b' }) +
    T(130, 160, '–  –  –  –', { s: 18, a: 'middle', w: 700, c: '#1f4e8c' }) + T(250, 160, '–  –  –', { s: 18, a: 'middle', w: 700, c: '#1f4e8c' }) +
    '<polyline points="190,175 180,200 195,212 178,235 190,248 175,280" fill="none" stroke="#ffe14d" stroke-width="5"/>' +
    '<polyline points="190,175 180,200 195,212 178,235 190,248 175,280" fill="none" stroke="#2b2b2b" stroke-width="1"/>' +
    '<path d="M180 200 L165 215 M195 212 L210 225" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 2"/>' +
    '<rect x="0" y="280" width="400" height="20" fill="#7cbf5a"' + O + '/>' +
    T(120, 295, '+   +   +', { s: 13, a: 'middle', w: 700, c: '#c0392b' }) + T(300, 295, '+   +   +', { s: 13, a: 'middle', w: 700, c: '#c0392b' }) +
    '<path d="M280 260 L280 200 M273 210 L280 198 L287 210" fill="none" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 60, 250, 75, 'felül: pozitív töltés\n(apró jégkristályok)', 'start') +
    L(110, 160, 40, 210, 'alul: negatív töltés\n(nehezebb jégdara)', 'start') +
    L(290, 30, 330, 22, 'üllő', 'start') +
    L(183, 225, 110, 245, 'villámcsatorna', 'end') +
    L(280, 215, 288, 215, 'feláramló meleg,\nnedves levegő', 'start') +
    L(197, 214, 230, 240, 'oldalágak', 'start'),
    'Töltések egy zivatarfelhőben és a villám');

  /* ---------- 6. Mennydörgés ---------- */
  var p6 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef2f6"/>' +
    cloud(70, 50, 1.2, '#8a96a8') +
    '<polyline points="70,70 60,110 75,120 55,170 68,175 52,230" fill="none" stroke="#ffe14d" stroke-width="5"/>' +
    '<rect x="0" y="230" width="400" height="70" fill="#a7d18a"' + O + '/>' +
    '<path d="M100 150 L300 150 M290 143 L302 150 L290 157" fill="none" stroke="#f2b01e" stroke-width="3"/>' +
    '<path d="M100 185 L300 185 M290 178 L302 185 L290 192" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="6 5"/>' +
    '<circle cx="335" cy="190" r="12" fill="#f2c9a0"' + O + '/><path d="M335 202 L335 228 M335 210 L320 222 M335 210 L350 200" stroke="#2b2b2b" stroke-width="3"/>' +
    '<rect x="350" y="180" width="30" height="18" rx="3" fill="#ffffff"' + O + '/>' + T(365, 194, '3 s', { s: 12, a: 'middle', w: 700, c: '#1d1d1d' }) +
    '<path d="M60 260 L330 260 M60 254 L60 266 M330 254 L330 266" stroke="#2b2b2b" stroke-width="2"/>' +
    L(200, 150, 200, 120, 'fény: szinte azonnal ideér', 'middle') +
    L(200, 185, 200, 215, 'hang (dörgés): lassabban ér ide', 'middle') +
    L(200, 260, 200, 272, 'kb. 1 km', 'middle') +
    L(62, 150, 90, 125, 'villám', 'start') +
    L(372, 189, 372, 160, 'stopper', 'middle'),
    'A villanás és a dörgés közti idő a vihar távolságát mutatja');

  /* ---------- 7. Szivárvány ---------- */
  var p7 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#f6f9fc"/>' +
    '<circle cx="200" cy="150" r="95" fill="#d7eefa"' + O + '/>' +
    '<path d="M0 110 L135 110" stroke="#f2b01e" stroke-width="5"/>' +
    '<path d="M135 110 L272 205" stroke="#f2b01e" stroke-width="3"/>' +
    '<path d="M272 205 L150 228 M272 205 L160 236" stroke="#9a9a9a" stroke-width="2"/>' +
    '<path d="M150 228 L20 262" stroke="#e74c3c" stroke-width="4"/>' +
    '<path d="M160 236 L40 290" stroke="#8e44ad" stroke-width="4"/>' +
    '<path d="M155 232 L30 276" stroke="#2ecc71" stroke-width="3"/>' +
    T(30, 100, 'napfény', { s: 12, a: 'start', w: 700, c: '#1d1d1d' }) +
    L(135, 110, 120, 60, 'törés: a fény\nirányt vált', 'middle') +
    L(272, 205, 284, 250, 'visszaverődés\na csepp hátoldalán', 'start') +
    L(155, 232, 175, 275, 'második törés: a\nszínek szétválnak', 'start') +
    L(60, 252, 40, 240, 'piros', 'end') +
    L(70, 276, 45, 290, 'ibolya', 'end') +
    L(250, 70, 300, 40, 'esőcsepp\n(nagyítva)', 'start'),
    'A fény útja egy esőcseppben: törés, visszaverődés, újabb törés');

  /* ---------- 8. Hópehely ---------- */
  var arms = '', i;
  for (i = 0; i < 6; i++) {
    arms += '<g transform="rotate(' + (i * 60) + ' 150 150)">' +
      '<path d="M150 150 L150 50 M150 115 L132 100 M150 115 L168 100 M150 85 L136 72 M150 85 L164 72 M150 62 L142 54 M150 62 L158 54" stroke="#3d8fd1" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<path d="M150 150 L150 50 M150 115 L132 100 M150 115 L168 100 M150 85 L136 72 M150 85 L164 72" stroke="#ffffff" stroke-width="1.5" fill="none"/></g>';
  }
  var p8 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e8f1fa"/>' + arms +
    '<polygon points="150,132 166,141 166,159 150,168 134,159 134,141" fill="#bfe3f5"' + O + '/>' +
    '<g transform="translate(340,118)"><polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="#d7eefa"' + O + '/><path d="M0 -30 L0 30 M-26 -15 L26 15 M-26 15 L26 -15" stroke="#9ab" stroke-width="1"/></g>' +
    '<g transform="translate(330,220)"><rect x="-10" y="-30" width="20" height="60" fill="#d7eefa"' + O + '/><polygon points="-10,-30 0,-36 10,-30" fill="#bfe3f5"' + O + '/></g>' +
    L(150, 150, 60, 160, 'középső\nhatszög', 'end') +
    L(150, 55, 210, 25, 'fő ág (hat van)', 'start') +
    L(164, 72, 225, 95, 'mellékágak', 'start') +
    L(340, 88, 340, 72, 'lapos hatszög:\nkb. −2 °C', 'middle') +
    L(330, 250, 330, 275, 'oszlopka: kb. −6 °C', 'middle'),
    'Egy hópehely felcímkézve, és két másik jégkristály-forma');

  /* ---------- 9. Jégeső ---------- */
  var p9 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef2f6"/>' +
    '<path d="M20 230 Q10 190 40 170 Q30 120 70 100 Q75 60 120 50 L40 40 L250 35 L190 52 Q230 70 225 110 Q250 140 230 170 Q250 200 230 230 Z" fill="#9aa6b8"' + O + '/>' +
    '<path d="M110 220 L110 80 M102 92 L110 78 L118 92" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M140 80 Q170 140 150 200 Q130 170 140 120 Q150 100 160 160 Q165 210 170 270" fill="none" stroke="#2b2b2b" stroke-width="1.6" stroke-dasharray="5 3"/>' +
    '<circle cx="170" cy="275" r="7" fill="#ffffff"' + O + '/>' +
    '<g transform="translate(320,150)"><circle r="60" fill="#f7fbff"' + O + '/><circle r="46" fill="#d7eefa"' + O + '/><circle r="32" fill="#ffffff"' + O + '/><circle r="18" fill="#d7eefa"' + O + '/><circle r="7" fill="#9ad0f5"' + O + '/></g>' +
    '<path d="M177 275 L262 175" stroke="#2b2b2b" stroke-width="1" stroke-dasharray="3 3"/>' +
    L(110, 150, 60, 260, 'erős feláramlás:\nfelviszi a jégszemet', 'middle') +
    L(150, 120, 190, 30, 'fel-le utazik a\nfelhőben, és hízik', 'middle') +
    L(170, 275, 210, 290, 'jégszem leesik', 'start') +
    L(320, 150, 320, 262, 'mag: fagyott csepp', 'middle') +
    L(352, 150, 368, 225, 'átlátszó\nréteg', 'middle') +
    L(330, 107, 300, 68, 'tejfehér réteg', 'middle') +
    T(330, 30, 'jégszem metszete', { s: 11, a: 'middle', c: '#1d1d1d' }),
    'A jégeső útja a zivatarfelhőben, és egy jégszem rétegei');

  /* ---------- 10. Tengeri szellő ---------- */
  var p10 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#dff0fb"/>' +
    '<circle cx="60" cy="40" r="22" fill="#ffd34d"' + O + '/>' +
    '<rect x="0" y="210" width="200" height="90" fill="#d9c08a"' + O + '/>' +
    '<rect x="200" y="215" width="200" height="85" fill="#3d8fd1"' + O + '/>' +
    '<path d="M100 200 L100 90" stroke="#e74c3c" stroke-width="4"/><path d="M92 102 L100 88 L108 102" fill="none" stroke="#e74c3c" stroke-width="4"/>' +
    '<path d="M110 80 L300 80" stroke="#7a7a7a" stroke-width="4"/><path d="M288 72 L302 80 L288 88" fill="none" stroke="#7a7a7a" stroke-width="4"/>' +
    '<path d="M310 90 L310 190" stroke="#3d8fd1" stroke-width="4"/><path d="M302 178 L310 192 L318 178" fill="none" stroke="#3d8fd1" stroke-width="4"/>' +
    '<path d="M300 200 L120 200" stroke="#1f6fa8" stroke-width="5"/><path d="M134 192 L118 200 L134 208" fill="none" stroke="#1f6fa8" stroke-width="5"/>' +
    L(100, 150, 94, 140, 'a meleg levegő\nfelszáll', 'end') +
    L(200, 80, 200, 55, 'fent visszaáramlik', 'middle') +
    L(310, 140, 300, 140, 'a hűvös levegő\nlesüllyed', 'end') +
    L(210, 200, 230, 240, 'tengeri szellő\n(a part felé fúj)', 'start') +
    L(60, 250, 60, 258, 'nappal gyorsan\nfelmelegedő part', 'middle') +
    L(300, 260, 300, 270, 'lassan melegedő víz', 'middle'),
    'A nappali tengeri szellő keletkezése');

  /* ---------- 11. Mérőállomás ---------- */
  var p11 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#e3f2fb"/>' +
    '<rect x="0" y="260" width="400" height="40" fill="#8cc26b"' + O + '/>' +
    '<rect x="40" y="120" width="80" height="60" fill="#ffffff"' + O + '/>' +
    '<path d="M48 130 L112 130 M48 140 L112 140 M48 150 L112 150 M48 160 L112 160 M48 170 L112 170" stroke="#9a9a9a" stroke-width="2"/>' +
    '<path d="M35 120 L80 105 L125 120 Z" fill="#ffffff"' + O + '/>' +
    '<path d="M60 180 L60 260 M100 180 L100 260" stroke="#2b2b2b" stroke-width="3"/>' +
    '<line x1="200" y1="260" x2="200" y2="60" stroke="#2b2b2b" stroke-width="3"/>' +
    '<path d="M200 60 L170 60 M200 60 L230 60 M200 60 L200 40" stroke="#2b2b2b" stroke-width="2"/>' +
    '<circle cx="168" cy="62" r="7" fill="#e74c3c"' + O + '/><circle cx="232" cy="62" r="7" fill="#e74c3c"' + O + '/><circle cx="200" cy="38" r="7" fill="#e74c3c"' + O + '/>' +
    '<path d="M200 100 L240 100 M240 92 L254 100 L240 108 Z M200 100 L180 100 L170 92 M180 100 L170 108" fill="#d9a441" stroke="#2b2b2b" stroke-width="2"/>' +
    '<path d="M138 235 L138 200 L162 200 L162 235 Z" fill="#c9d1db"' + O + '/><ellipse cx="150" cy="200" rx="12" ry="4" fill="#9ad0f5"' + O + '/><line x1="150" y1="235" x2="150" y2="260" stroke="#2b2b2b" stroke-width="3"/>' +
    '<ellipse cx="360" cy="40" rx="18" ry="22" fill="#ffffff"' + O + '/><path d="M360 62 L360 85" stroke="#2b2b2b" stroke-width="1.2"/><rect x="353" y="85" width="14" height="10" fill="#d9a441"' + O + '/>' +
    L(80, 105, 80, 80, 'hőmérőház: árnyékban,\nkb. 2 m magasan', 'middle') +
    L(168, 62, 150, 25, 'szélmérő: forgó\nkanalak (szélerő)', 'end') +
    L(250, 100, 270, 115, 'szélzászló (irány)', 'start') +
    L(162, 218, 210, 240, 'csapadékmérő', 'start') +
    L(360, 95, 360, 125, 'rádiószonda', 'middle') +
    L(343, 35, 300, 20, 'léggömb', 'end'),
    'Egy meteorológiai mérőállomás eszközei');

  /* ---------- 12. Hurrikán ---------- */
  var p12 = K.svg(
    '<rect x="0" y="0" width="400" height="300" fill="#eef2f6"/>' +
    '<rect x="0" y="250" width="400" height="50" fill="#3d8fd1"' + O + '/>' +
    '<path d="M20 250 Q20 160 80 130 Q120 110 170 100 L170 250 Z" fill="#9aa6b8"' + O + '/>' +
    '<path d="M380 250 Q380 160 320 130 Q280 110 230 100 L230 250 Z" fill="#9aa6b8"' + O + '/>' +
    '<path d="M170 100 Q200 90 230 100" fill="none" stroke="#2b2b2b" stroke-width="1"/>' +
    '<path d="M150 240 L150 120 M142 132 L150 118 L158 132 M250 240 L250 120 M242 132 L250 118 L258 132" fill="none" stroke="#c0392b" stroke-width="3"/>' +
    '<path d="M200 110 L200 220 M192 208 L200 222 L208 208" fill="none" stroke="#2b2b2b" stroke-width="2" stroke-dasharray="4 3"/>' +
    '<path d="M60 250 L60 230 M80 250 L80 230 M100 250 L100 230 M300 250 L300 230 M320 250 L320 230 M340 250 L340 230" stroke="#3d8fd1" stroke-width="2"/>' +
    L(200, 150, 200, 60, 'szem: nyugodt, gyakran\nderült is', 'middle') +
    L(160, 180, 100, 100, 'szemfal: itt a\nlegerősebb a szél', 'middle') +
    L(80, 240, 40, 285, 'esősávok', 'start') +
    L(250, 160, 300, 60, 'meleg, nedves\nlevegő felszáll', 'start') +
    L(330, 150, 360, 110, 'felhőtorony', 'middle') +
    L(250, 262, 262, 272, 'meleg tenger: ebből\nnyeri az erejét', 'start'),
    'A trópusi ciklon (hurrikán) metszete');

  S.addFuzet({
    id: 'idojaras',
    order: 8,
    title: 'Időjárás',
    icon: '⛅',
    color: '#2a6f97',
    blurb: 'Miért dörög az ég, hogyan születik a szivárvány, és miért hatágú a hópehely?',
    cover: cover,
    links: [
      { href: '#/lecke/foldrajz/legkor', label: '🌤️ A légkör – földrajz lecke' },
      { href: '#/lecke/fizika/hullamok-feny', label: '🌈 Hullámok és fény – fizika lecke' },
      { href: '#/felfedezo/szelturbina', label: '🌬️ A szélturbina – modell' }
    ],
    pages: [
      {
        type: 'abra', title: 'A levegőburok emeletei',
        art: p1, caption: 'Az időjárás szinte teljesen a legalsó rétegben, a troposzférában zajlik.',
        text: [
          'A Földet vékony levegőréteg, a **légkör** veszi körül. Minél magasabbra megyünk, annál ritkább a levegő. A felhők, az eső, a szél és a villám mind a legalsó emeleten születnek – ott, ahol mi is élünk.'
        ],
        extra: 'A troposzféra vastagsága a sarkoknál kb. 8 km, az Egyenlítőnél kb. 16–18 km. Benne felfelé haladva a hőmérséklet átlagosan kb. 6,5 °C-kal csökken kilométerenként. Az ózonréteg nyeli el a Nap káros ultraibolya sugárzásának nagy részét.'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz a pocsolyából felhő?',
        text: [
          'A Nap melegétől a víz a tengerekből, tavakból, pocsolyákból **elpárolog**: láthatatlan vízgőzzé válik, és felszáll.',
          'Fent hidegebb van. A vízgőz apró **vízcseppecskékké** vagy jégkristályokká **csapódik le** – ezekből áll a felhő.',
          'Ha a cseppek elég nagyra nőnek, **eső** vagy **hó** formájában lehullanak. A víz a folyókkal visszajut a tengerbe – és kezdődik minden elölről. Ez a **víz körforgása**.'
        ],
        art: p2, caption: 'A víz körforgása soha nem áll meg.',
        tudtad: 'A víz, amit ma iszol, már sokszor volt felhő, eső és tenger – talán még egy dinoszaurusz is ivott belőle!'
      },
      {
        type: 'abra', title: 'A felhők családja',
        art: p3, caption: 'A felhőket alakjuk és magasságuk szerint nevezzük el.',
        text: [
          'A **gomolyfelhő** olyan, mint egy vattacukor – szép időben jön. A **rétegfelhő** szürke takaróként borítja be az eget. A magas **pehelyfelhő** jégkristályokból áll. A legnagyobb a **zivatarfelhő**: tornyos, a teteje lapos, mint egy üllő, és villámlik belőle.'
        ],
        extra: 'A felhők nemzetközi osztályozása 10 fő felhőfajt különít el (pl. cirrus, cirrostratus, altocumulus, nimbostratus, cumulonimbus). Az alapjait Luke Howard angol természetkutató rakta le 1802–1803-ban, latin nevekkel.'
      },
      {
        type: 'kerdes', title: 'Milyen alakú az esőcsepp?',
        text: [
          'A felhőben a cseppecskék parányiak. Rengeteg – akár egymillió – kis cseppecskének kell összeállnia, hogy egyetlen esőcsepp legyen belőlük.',
          'Az esőcsepp **nem könnycsepp alakú**! A kicsik szinte tökéletes **gömbök**. A nagyobbakat zuhanás közben alulról nyomja a levegő, ezért alul **ellapulnak**, mint egy zsemle.',
          'Ha egy csepp túl nagyra nő, a levegő **szétszakítja** kisebb cseppekre.'
        ],
        art: p4, caption: 'Az esőcsepp valódi alakja a méretétől függ.',
        tudtad: 'Az esőillat egyik oka egy talajlakó baktériumok termelte anyag: a száraz földre hulló esőcseppek a levegőbe juttatják.'
      },
      {
        type: 'abra', title: 'Hogyan születik a villám?',
        art: p5, caption: 'A villám egy óriási elektromos szikra a felhő és a föld (vagy két felhőrész) között.',
        text: [
          'A zivatarfelhőben erős szél fújja fel-le a jégszemcséket. Ezek egymáshoz ütköznek és **elektromosan feltöltődnek**: a felhő teteje pozitív, az alja negatív lesz. Ha a töltés elég nagy, kisül: ez a **villám**.'
        ],
        extra: 'A villám csatornájában a levegő egy pillanatra kb. 30 000 °C-ra hevül – ez nagyjából ötször melegebb, mint a Nap felszíne. A Földön átlagosan másodpercenként kb. 40–50 villám cikázik.'
      },
      {
        type: 'kerdes', title: 'Miért dörög az ég?',
        text: [
          'A villám egy szempillantás alatt **nagyon forróra** hevíti a levegőt. A forró levegő robbanásszerűen kitágul – ezt a hatalmas durranást halljuk **mennydörgésnek**.',
          'A fény szinte azonnal ideér, a hang viszont lassabb: **kb. 3 másodperc alatt tesz meg 1 kilométert**. Számold meg a villanás és a dörgés közti másodperceket, oszd el hárommal – és megtudod, hány kilométerre van a vihar!',
          'Ha dörgést hallasz, menj **épületbe vagy autóba**. Ne állj magányos fa alá, és gyere ki a vízből.'
        ],
        art: p6, caption: 'Villanás – számolj – dörgés. 3 másodperc ≈ 1 km.',
        tudtad: 'Az autó azért véd, mert a fém karosszéria körbeveszi az utasokat, és a villám árama a külső fémburkon fut le a földbe.'
      },
      {
        type: 'abra', title: 'Hogyan lesz szivárvány?',
        art: p7, caption: 'Minden esőcsepp egy parányi prizma: színekre bontja a fehér napfényt.',
        text: [
          'Szivárványt akkor látsz, ha **a Nap a hátad mögött** süt, előtted pedig esik az eső. A fény belép a cseppbe, megtörik, visszaverődik a csepp hátoldaláról, és kilépéskor **színekre bomlik**. A külső szélén mindig a **piros**, a belsőn az **ibolya** van.'
        ],
        extra: 'A fő szivárvány a Nappal átellenes ponttól kb. 42°-os szögben látszik. Néha egy halványabb mellékszivárvány is megjelenik fölötte, fordított színsorrenddel – ott a fény kétszer verődik vissza a cseppben.'
      },
      {
        type: 'kerdes', title: 'Miért hatágú a hópehely?',
        text: [
          'Ha a felhő nagyon hideg, a vízgőz nem cseppekké, hanem **jégkristályokká** fagy. A vízmolekulák úgy kapaszkodnak egymásba, hogy mindig **hatszöget** formáznak – ezért van a hópehelynek hat ága.',
          'Ahogy a pehely zuhan, hol melegebb, hol hidegebb, hol nedvesebb levegőn halad át. Ettől minden ág kicsit másképp nő, ezért szinte **nincs két egyforma hópehely**.',
          'A hőmérséklettől függ az alakja is: lehet lapos hatszög, csillag vagy akár apró oszlopka.'
        ],
        art: p8, caption: 'A csillag alakú, ágas hópehely kb. −15 °C körül nő a legszebben. Melegebb hidegben lapocskák és oszlopkák is keletkeznek.',
        tudtad: 'A hó azért fehér, mert a sok apró kristály minden színű fényt visszaver. Egyetlen jégkristály valójában átlátszó.'
      },
      {
        type: 'kerdes', title: 'Hogyan lesz jégeső?',
        text: [
          'Jégeső csak **zivatarfelhőből** esik, többnyire nyáron. A felhőben erős szél, **feláramlás** fújja felfelé a vízcseppeket, ahol azok megfagynak.',
          'A kis jégszem a felhőben **többször fel-le utazik**. Minden útján újabb jégréteg fagy rá, ezért egyre nagyobb lesz – mint a hagyma, rétegekből áll.',
          'Amikor már túl nehéz, és a szél nem bírja tartani, **lehullik**. Néha borsó, ritkán akár dió vagy még nagyobb méretű is lehet.'
        ],
        art: p9, caption: 'A jégszem rétegei elárulják, hányszor utazott fel és le a felhőben.',
        tudtad: 'Ha egy jégszemet kettévágsz, a rétegeit meg is számolhatod, mint egy fa évgyűrűit.'
      },
      {
        type: 'kerdes', title: 'Honnan fúj a szél?',
        text: [
          'A szél a **levegő mozgása**. A meleg levegő könnyebb, felszáll; a helyére máshonnan hidegebb levegő áramlik – ezt érezzük szélnek.',
          'A tengerparton nappal a homok gyorsabban melegszik, mint a víz. A part fölött a meleg levegő felszáll, a tenger felől hűvös **tengeri szellő** fúj a part felé. Éjjel fordítva történik.',
          'Nagyban is így van: a levegő a **magas légnyomású** helyekről az **alacsony légnyomású** helyek felé áramlik.'
        ],
        art: p10, caption: 'Nappal a hűvös tengeri levegő a felmelegedett part felé áramlik.',
        tudtad: 'A Föld forgása eltéríti a szeleket, ezért kavarognak örvényként a nagy ciklonok.'
      },
      {
        type: 'kerdes', title: 'Hogyan készül az előrejelzés?',
        text: [
          'A **mérőállomásokon** folyamatosan mérik a hőmérsékletet, a légnyomást, a szelet és a csapadékot. **Léggömbök** viszik fel a mérőműszert (rádiószondát) több kilométer magasra, a **műholdak** felülről fényképezik a felhőket, a **radarok** pedig látják, hol esik.',
          'Ezt a rengeteg adatot **szuperszámítógépek** dolgozzák fel: kiszámolják, hogyan mozog majd a légkör. Magyarországon ezt a **HungaroMet** végzi.',
          'Néhány napra előre elég pontos az előrejelzés, egy-két hétre előre viszont már sokkal bizonytalanabb.'
        ],
        art: p11, caption: 'Egy mérőállomás: hőmérőház, szélmérő, szélzászló, csapadékmérő – és a rádiószondás léggömb.',
        tudtad: 'A hőmérőház azért fehér és rácsos, hogy a napfény ne melegítse fel, de a levegő átjárja.'
      },
      {
        type: 'tudtad', title: 'Szélsőséges időjárás',
        items: [
          { icon: '🌀', t: 'A hurrikán (trópusi ciklon) a meleg tengerből nyeri az energiáját. A közepén, a „szemében” szinte szélcsend van, körülötte tombol a vihar.' },
          { icon: '🔥', t: 'Magyarországon a legmagasabb mért hőmérséklet 42,0 °C (Szécsény, 2026. június 30.). Az előző rekord 41,9 °C volt (Kiskunhalas, 2007).' },
          { icon: '🥶', t: 'A hazai hidegrekord −35,0 °C: Miskolc-Görömbölytapolcán mérték 1940. február 16-án.' },
          { icon: '⚡', t: 'Egy villám áramlökése a másodperc töredékéig tart, mégis annyira felhevíti a levegőt, hogy a dörgése kilométerekre elhallatszik.' }
        ],
        art: p12
      }
    ],
    quiz: [
      { q: 'A légkör melyik rétegében alakul ki szinte az összes időjárás (felhő, eső, szél)?', options: ['Termoszféra', 'Mezoszféra', 'Sztratoszféra', 'Troposzféra'], answer: 3, explain: 'A troposzféra a legalsó réteg, kb. 12 km vastag; itt keletkeznek a felhők.' },
      { q: 'A villanás után 9 másodperccel hallod a dörgést. Nagyjából milyen messze van a villám, ha a hang kb. 3 másodperc alatt tesz meg 1 km-t?', options: ['Kb. 1 km', 'Kb. 3 km', 'Kb. 9 km', 'Kb. 27 km'], answer: 1, explain: '9 másodperc : 3 = 3, tehát kb. 3 km-re van a villám.' },
      { q: 'Hol kell lennie a Napnak, hogy szivárványt láss az esőfüggönyön?', options: ['A hátad mögött', 'Pontosan előtted', 'Közvetlenül a fejed fölött', 'Nem számít, hol van'], answer: 0, explain: 'A szivárvány mindig a Nappal átellenes oldalon látszik, ezért a Napnak a hátad mögött kell lennie.' },
      { q: 'Miért van a hópehelynek mindig hat ága?', options: ['Mert hat felhőből áll össze', 'Mert a vízmolekulák fagyáskor hatszögletű rácsba rendeződnek', 'Mert a szél hat irányból fúj', 'Véletlenül'], answer: 1, explain: 'A jég kristályrácsa hatszöges, ezért a hópehely hat irányba nő.' },
      { q: 'Melyik felhőből esik jégeső és csap le villám?', options: ['Pehelyfelhő (cirrus)', 'Zivatarfelhő (cumulonimbus)', 'Rétegfelhő (stratus)', 'Párnafelhő (altocumulus)'], answer: 1, explain: 'A tornyos, üllő tetejű zivatarfelhőben vannak a jégesőt és villámot okozó erős feláramlások.' }
    ],
    stickers: {
      read: { name: 'Szivárvány', svg: '<g><path d="M14 72 A36 36 0 0 1 86 72" fill="none" stroke="#e74c3c" stroke-width="7"/><path d="M21 72 A29 29 0 0 1 79 72" fill="none" stroke="#f1c40f" stroke-width="7"/><path d="M28 72 A22 22 0 0 1 72 72" fill="none" stroke="#2ecc71" stroke-width="7"/><path d="M35 72 A15 15 0 0 1 65 72" fill="none" stroke="#3498db" stroke-width="7"/><path d="M8 78 Q4 66 16 64 Q20 56 30 62 Q36 70 30 78 Z M92 78 Q96 66 84 64 Q80 56 70 62 Q64 70 70 78 Z" fill="#ffffff" stroke="#2b2b2b" stroke-width="1.5"/></g>' },
      quiz: { name: 'Villám', svg: '<g><path d="M14 40 Q10 24 28 22 Q34 8 52 14 Q70 6 78 22 Q94 24 88 40 Z" fill="#8a96a8" stroke="#2b2b2b" stroke-width="2"/><polygon points="50,40 36,66 48,66 40,92 66,58 54,58 62,40" fill="#ffe14d" stroke="#2b2b2b" stroke-width="2"/></g>' }
    }
  });
})();
