/* MiTudi – 🐆 kalauz-figura (kabala): gepárd és farkas, három pózban.
 *   S.kabala(poz, meret, faj) → inline SVG szöveg (innerHTML-be illeszthető)
 *     poz:   'koszon' (integet) | 'magyaraz' (mutat + villanykörte) | 'unnepel' (két kéz fent, konfetti)
 *     meret: képpontban (alapból 96; a magasság a szélesség 7/6-a)
 *     faj:   'gepard' | 'farkas' – ha nincs megadva: S.KABALA_FAJ (alapból gepárd; a végleges döntésig itt állítható át).
 *   S.kabalaSymbols() → <symbol id="kb-<faj>-<poz>"> elemek egy közös sprite-hoz (tools/arculat.js írja ki: icons/kabala.svg).
 * Saját rajz, külső forrás nélkül. Világos és sötét háttéren is jól látszik (saját kitöltés + sötét körvonal). */
(function () {
  'use strict';
  var S = window.STUDIE;
  S.KABALA_FAJ = 'gepard'; /* ← a tulajdonos döntése szerint: 'gepard' vagy 'farkas' */

  var O = '#2a2118'; /* körvonal */
  var FAJ = {
    gepard: { nev: 'Gepárd', body: '#f4b63f', shade: '#e39b22', cream: '#fff4dc', spot: '#3b2a1a', nose: '#3b2a1a', inner: '#c9851c' },
    farkas: { nev: 'Farkas', body: '#8f9cb2', shade: '#6d7b93', cream: '#eef1f6', spot: '#56627a', nose: '#262b36', inner: '#f0b7b7' }
  };
  var POZ = { koszon: 'köszön', magyaraz: 'magyaráz', unnepel: 'ünnepel' };
  var SW = 'stroke="' + O + '" stroke-width="2.4" stroke-linejoin="round"';

  function arm(d, c) {
    return '<path d="' + d + '" fill="none" stroke="' + O + '" stroke-width="13" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="8.4" stroke-linecap="round"/>';
  }
  function paw(x, y, c) { return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + c + '" ' + SW + '/>'; }

  function tail(f, p) {
    if (f === 'farkas') return '<path d="M76 121 C98 126 115 108 110 82 C108 75 100 74 99 81 C99 98 92 108 76 110 Z" fill="' + p.body + '" ' + SW + '/>' +
      '<path d="M110 82 C108 75 100 74 99 81 C99 86 98 90 97 93 C103 92 108 88 110 82 Z" fill="' + p.cream + '" ' + SW + '/>';
    var d = 'M78 119 C100 122 109 104 104 84';
    return '<path d="' + d + '" fill="none" stroke="' + O + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + p.body + '" stroke-width="6.6" stroke-linecap="round"/>' +
      '<path d="M101 110 l6 3 M105 101 l6 1 M106 92 l6 -1" stroke="' + p.spot + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="104" cy="83" r="4.2" fill="' + p.cream + '" ' + SW + '/>';
  }
  function ears(f, p) {
    if (f === 'farkas') return '<path d="M29 46 L33 9 L57 28 Z" fill="' + p.body + '" ' + SW + '/><path d="M35 37 L37 19 L49 29 Z" fill="' + p.inner + '"/>' +
      '<path d="M91 46 L87 9 L63 28 Z" fill="' + p.body + '" ' + SW + '/><path d="M85 37 L83 19 L71 29 Z" fill="' + p.inner + '"/>';
    return '<path d="M27 38 Q26 22 38 21 Q44 22 45 28 Z" fill="' + p.body + '" ' + SW + '/><path d="M31 33 Q31 26 37 25.5 Q40 26 41 29 Z" fill="' + p.inner + '"/>' +
      '<path d="M93 38 Q94 22 82 21 Q76 22 75 28 Z" fill="' + p.body + '" ' + SW + '/><path d="M89 33 Q89 26 83 25.5 Q80 26 79 29 Z" fill="' + p.inner + '"/>';
  }
  function face(f, p, poz) {
    var happy = poz === 'unnepel', s = '';
    s += '<ellipse cx="60" cy="51" rx="33" ry="29" fill="' + p.body + '" ' + SW + '/>';
    if (f === 'gepard') s += '<g fill="' + p.spot + '"><circle cx="52" cy="30" r="1.9"/><circle cx="60" cy="27.5" r="2.1"/><circle cx="68" cy="30" r="1.9"/><circle cx="45" cy="36" r="1.5"/><circle cx="75" cy="36" r="1.5"/><circle cx="56" cy="35" r="1.3"/><circle cx="64" cy="35" r="1.3"/><circle cx="33" cy="52" r="1.5"/><circle cx="87" cy="52" r="1.5"/></g>';
    else s += '<path d="M27.5 56 C33 62 38 72 46 77 L60 79 L74 77 C82 72 87 62 92.5 56 C88 70 76 80 60 80 C44 80 32 70 27.5 56 Z" fill="' + p.cream + '"/>' +
      '<path d="M52 23 C56 30 64 30 68 23 C66 32 54 32 52 23 Z" fill="' + p.shade + '"/>';
    s += '<ellipse cx="60" cy="64" rx="' + (f === 'farkas' ? 18 : 16.5) + '" ry="12" fill="' + p.cream + '" ' + SW + '/>';
    if (happy) s += '<path d="M42.5 51 q5.5 -7 11 0 M66.5 51 q5.5 -7 11 0" fill="none" stroke="' + O + '" stroke-width="2.8" stroke-linecap="round"/>';
    else s += '<ellipse cx="48" cy="49.5" rx="4.2" ry="5.2" fill="#1d1712"/><ellipse cx="72" cy="49.5" rx="4.2" ry="5.2" fill="#1d1712"/>' +
      '<circle cx="49.6" cy="47.6" r="1.6" fill="#fff"/><circle cx="73.6" cy="47.6" r="1.6" fill="#fff"/>';
    if (f === 'gepard') s += '<path d="M44.6 54.5 C42 60.5 45 65.5 51.5 68.5 M75.4 54.5 C78 60.5 75 65.5 68.5 68.5" fill="none" stroke="' + p.spot + '" stroke-width="3.2" stroke-linecap="round"/>';
    s += '<circle cx="39" cy="62" r="4" fill="#f59a9a" opacity=".55"/><circle cx="81" cy="62" r="4" fill="#f59a9a" opacity=".55"/>';
    s += '<path d="M54.5 58 Q60 54.5 65.5 58 Q62.5 63 60 63 Q57.5 63 54.5 58 Z" fill="' + p.nose + '"/>';
    if (poz === 'koszon' || happy) s += '<path d="M60 63 v2.5"  stroke="' + O + '" stroke-width="2" stroke-linecap="round"/><path d="M52.5 66 Q60 77 67.5 66 Z" fill="#8a2f36" ' + SW + '/><path d="M56 70.5 Q60 68 64 70.5 Q60 74 56 70.5 Z" fill="#f08a95"/>';
    else s += '<path d="M60 63 v2.8 M53 66.5 q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke="' + O + '" stroke-width="2.2" stroke-linecap="round"/>';
    return s;
  }
  function body(f, p) {
    var s = '<rect x="43.5" y="114" width="13" height="20" rx="6.5" fill="' + p.body + '" ' + SW + '/><rect x="63.5" y="114" width="13" height="20" rx="6.5" fill="' + p.body + '" ' + SW + '/>';
    s += '<ellipse cx="60" cy="103" rx="25" ry="25" fill="' + p.body + '" ' + SW + '/>';
    if (f === 'farkas') s += '<path d="M47 90 L53 96 L60 89 L67 96 L73 90 C74 110 67 123 60 123 C53 123 46 110 47 90 Z" fill="' + p.cream + '"/>';
    else s += '<ellipse cx="60" cy="108" rx="14" ry="16" fill="' + p.cream + '"/>' +
      '<g fill="' + p.spot + '"><circle cx="43" cy="97" r="2"/><circle cx="77" cy="98" r="2"/><circle cx="48" cy="86" r="1.6"/><circle cx="72" cy="87" r="1.6"/><circle cx="41" cy="109" r="1.6"/><circle cx="79" cy="110" r="1.7"/><circle cx="50" cy="128" r="1.4"/><circle cx="70" cy="128" r="1.4"/></g>';
    return s;
  }
  function arms(f, p, poz) {
    var c = p.body;
    if (poz === 'koszon') return arm('M41 92 Q34 104 41 114', c) + paw(41, 115, c) + arm('M79 91 Q95 82 99 60', c) + paw(99.5, 57, c) +
      '<path d="M107 46 q5 5 2.5 12 M113.5 50 q3.5 4.5 1 10" fill="none" stroke="#4a7cff" stroke-width="2.6" stroke-linecap="round"/>';
    if (poz === 'magyaraz') return arm('M41 92 Q34 104 41 114', c) + paw(41, 115, c) + arm('M79 93 Q95 94 104 82', c) + paw(105.5, 80, c) +
      '<g><path d="M106 10 a9 9 0 0 1 5 16.5 v4 h-10 v-4 a9 9 0 0 1 5 -16.5 Z" fill="#ffd54a" ' + SW + '/><rect x="101.5" y="31" width="9" height="4" rx="1.5" fill="#c9ced8" ' + SW + '/>' +
      '<path d="M93 12 l-4 -3 M92 21 h-5 M119 12 l-1 0" stroke="#f2a516" stroke-width="2.4" stroke-linecap="round"/></g>';
    /* unnepel */
    return arm('M41 91 Q26 82 22 60', c) + paw(21.5, 57, c) + arm('M79 91 Q94 82 98 60', c) + paw(98.5, 57, c) +
      '<g stroke="' + O + '" stroke-width="1.2"><rect x="8" y="28" width="6" height="4" rx="1" fill="#1f4fd1" transform="rotate(-25 11 30)"/><rect x="30" y="8" width="6" height="4" rx="1" fill="#f2a516" transform="rotate(20 33 10)"/>' +
      '<rect x="86" y="6" width="6" height="4" rx="1" fill="#e5484d" transform="rotate(-15 89 8)"/><rect x="108" y="30" width="6" height="4" rx="1" fill="#2bb673" transform="rotate(30 111 32)"/>' +
      '<circle cx="15" cy="12" r="2.4" fill="#2bb673"/><circle cx="104" cy="18" r="2.4" fill="#1f4fd1"/><circle cx="6" cy="46" r="2" fill="#f2a516"/><circle cx="114" cy="48" r="2" fill="#e5484d"/></g>';
  }
  function art(f, poz) {
    var p = FAJ[f] || FAJ.gepard;
    if (!POZ[poz]) poz = 'koszon';
    return tail(f, p) + body(f, p) + arms(f, p, poz) + ears(f, p) + face(f, p, poz);
  }
  function fajOf(faj) {
    if (FAJ[faj]) return faj;
    var pref = S.store && S.store.get ? S.store.get('kabala', '') : ''; /* előnézethez: localStorage 'tudasmuhely.kabala' = "farkas" */
    return FAJ[pref] ? pref : (FAJ[S.KABALA_FAJ] ? S.KABALA_FAJ : 'gepard');
  }

  S.kabalaNev = function (faj) { return FAJ[fajOf(faj)].nev; };
  S.kabala = function (poz, meret, faj) {
    var f = fajOf(faj), w = meret || 96, h = Math.round(w * 7 / 6);
    if (!POZ[poz]) poz = 'koszon';
    return '<svg class="kabala kabala-' + poz + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="' + w + '" height="' + h + '" role="img" aria-label="' +
      FAJ[f].nev + ', a MiTudi kalauza (' + POZ[poz] + ')"><g ' + 'stroke-linecap="round">' + art(f, poz) + '</g></svg>';
  };
  S.kabalaSymbols = function () {
    return Object.keys(FAJ).map(function (f) {
      return Object.keys(POZ).map(function (poz) {
        return '<symbol id="kb-' + f + '-' + poz + '" viewBox="0 0 120 140"><title>' + FAJ[f].nev + ' – ' + POZ[poz] + '</title>' + art(f, poz) + '</symbol>';
      }).join('\n');
    }).join('\n');
  };
  S.KABALA_POZOK = Object.keys(POZ);
})();
