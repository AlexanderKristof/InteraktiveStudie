/* Rajz – rajztechnikák lépésenként (animált SVG) és rajzvászon a lecke mellett.
 * A „Vizuális kultúra” tantárgy (data/tantargyak/vizualis.js) gyakorló párja.
 *   Oldal:  #/rajz  ·  #/rajz/<lecke-id>  ·  #/rajz/vaszon  (szabad rajz)
 * Tárolás: 'rajz' → { done: { id: true }, step: { id: n } },  'rajz.toll' → { c, w }
 * A rajz nem kerül tárolásra: a „Mentés PNG-be” gomb a saját eszközre tölti le. */
(function () {
  'use strict';
  var S = window.STUDIE, esc = S.esc;
  function uni() { return S.level === 'egyetem'; }
  function lessMotion() {
    return document.documentElement.classList.contains('no-motion') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function r1(x) { return Math.round(x * 10) / 10; }

  /* ---------- SVG-segédek ---------- */
  function P(d, c) { return '<path d="' + d + '" class="' + (c || 'hl') + '"/>'; }
  function L(x1, y1, x2, y2, c) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="' + (c || 'hl') + '"/>'; }
  function C(cx, cy, r, c) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" class="' + (c || 'hl') + '"/>'; }
  function E(cx, cy, rx, ry, c, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" class="' + (c || 'hl') + '"' + (extra || '') + '/>'; }
  function T(x, y, s, c, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (c || 'lb') + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
  function F(d, fill, op) { return '<path d="' + d + '" class="fl" style="fill:' + fill + (op != null ? ';fill-opacity:' + op : '') + '"/>'; }
  /* Catmull–Rom görbe pontokon át */
  function smooth(pts, close) {
    var p = pts.slice(); if (close) { p.unshift(pts[pts.length - 1]); p.push(pts[0], pts[1]); } else { p.unshift(pts[0]); p.push(pts[pts.length - 1]); }
    var d = 'M' + r1(p[1][0]) + ' ' + r1(p[1][1]);
    for (var i = 1; i < p.length - 2; i++) {
      var a = p[i - 1], b = p[i], c = p[i + 1], e = p[i + 2];
      d += ' C' + r1(b[0] + (c[0] - a[0]) / 6) + ' ' + r1(b[1] + (c[1] - a[1]) / 6) + ' ' + r1(c[0] - (e[0] - b[0]) / 6) + ' ' + r1(c[1] - (e[1] - b[1]) / 6) + ' ' + r1(c[0]) + ' ' + r1(c[1]);
    }
    return d + (close ? ' Z' : '');
  }
  function mirror(pts) { return pts.slice().reverse().map(function (q) { return [300 - q[0], q[1]]; }); }
  /* színkör-cikk (Itten-féle 12 részes kör, 0 = sárga felül, óramutató szerint) */
  var WHEEL = ['#f7d417', '#f9b10f', '#f28c1c', '#e9561e', '#d7262b', '#b51f63', '#7d2a8c', '#4b3393', '#2a55a5', '#1e8a9a', '#2e9d48', '#99c23a'];
  var WNAME = [S.t('sárga'), S.t('sárgás narancs'), 'narancs', S.t('vöröses narancs'), 'piros', S.t('bíbor (vöröses lila)'), 'lila', S.t('kékes lila'), S.t('kék'), S.t('kékes zöld'), S.t('zöld'), S.t('sárgás zöld')];
  function wpt(i, r) { var a = (i * 30 - 90) * Math.PI / 180; return [r1(150 + r * Math.cos(a)), r1(150 + r * Math.sin(a))]; }
  function wedge(i) {
    var a0 = (i * 30 - 15 - 90) * Math.PI / 180, a1 = a0 + Math.PI / 6, R = 118, r = 66;
    function q(rr, a) { return r1(150 + rr * Math.cos(a)) + ' ' + r1(150 + rr * Math.sin(a)); }
    return '<path d="M' + q(R, a0) + ' A' + R + ' ' + R + ' 0 0 1 ' + q(R, a1) + ' L' + q(r, a1) + ' A' + r + ' ' + r + ' 0 0 0 ' + q(r, a0) + ' Z" class="wd" style="fill:' + WHEEL[i] + '"/>';
  }
  function wedges(list) { return list.map(wedge).join(''); }

  /* ---------- emberi alak körvonala ---------- */
  var BODY_R = [[157, 44], [168, 52], [186, 58], [195, 80], [199, 115], [204, 163], [196, 168], [190, 120], [184, 96], [175, 115], [178, 145], [174, 185], [167, 214], [168, 250], [163, 279], [174, 289], [155, 289], [156, 250], [157, 214], [154, 165], [150, 154]];
  var BODY = smooth(BODY_R.concat(mirror(BODY_R)).filter(function (q, i, a) { return !(i > 0 && q[0] === a[i - 1][0] && q[1] === a[i - 1][1]); }), true);

  /* ================= LECKÉK ================= */
  var LESSONS = [
    { id: 'aranyok', icon: '📏', title: S.t('Arányok és viszonyítás'), sub: S.t('Egy váza megrajzolása befoglaló formával és középtengellyel'),
      steps: [
        { h: S.t('Befoglaló téglalap'), t: S.t('Nézd meg a tárgyat: hányszor fér bele a szélessége a magasságába? Ennél a vázánál kb. kétszer. Rajzolj egy ilyen arányú, vékony vonalas téglalapot – ebbe kerül majd a váza.'),
          u: S.t('Viszonyító mérés: kinyújtott karral tartott ceruzán a hüvelykujjal jelölt hosszt (az „egységet”) visszük át a többi méretre. A kar mindig legyen teljesen kinyújtva, különben az egység változik.'),
          s: '<rect x="100" y="40" width="100" height="220" class="gd"/>' + T(150, 30, S.t('1 egység széles'), 'lb', 'middle') + T(212, 155, S.t('≈ 2,2 egység magas'), 'lb') },
        { h: S.t('Középtengely és fő magasságok'), t: S.t('Húzd meg a függőleges középvonalat: a váza két oldala ehhez képest tükrös. Jelöld be vízszintesen, hol ér véget a nyak, hol a legszélesebb a has, és hol a talp.'),
          s: L(150, 30, 150, 270, 'gd') + L(92, 95, 208, 95, 'gd') + L(92, 160, 208, 160, 'gd') + T(88, 99, 'nyak', 'lb', 'end') + T(88, 164, 'has', 'lb', 'end') + T(88, 264, 'talp', 'lb', 'end') },
        { h: S.t('Szélességek bejelölése'), t: S.t('Minden magasságban jelöld be rövid vonással, milyen széles ott a váza. Mindig a középvonalhoz képest mérj: jobbra ugyanannyit, mint balra.'),
          s: L(130, 40, 170, 40) + L(135, 95, 165, 95) + L(100, 160, 200, 160) + L(120, 260, 180, 260) + C(130, 40, 2.5, 'dot') + C(170, 40, 2.5, 'dot') + C(100, 160, 2.5, 'dot') + C(200, 160, 2.5, 'dot') },
        { h: S.t('Körvonal'), t: S.t('Kösd össze a jelöléseket lágy ívekkel. Előbb az egyik oldalt rajzold meg, aztán a másikat tükrösen. A száj ellipszis, mert kicsit felülről látjuk.'),
          s: P('M130 40 C132 70 135 85 135 95 C135 118 100 125 100 160 C100 205 120 240 120 260 L180 260 C180 240 200 205 200 160 C200 125 165 118 165 95 C165 85 168 70 170 40') + E(150, 40, 20, 4) },
        { h: S.t('Ellenőrzés és részletek'), t: S.t('Lépj hátrébb, és hasonlítsd össze a rajzot a tárggyal. Ha jók az arányok, radírozd ki a segédvonalakat, és jöhetnek a díszítések.'),
          u: S.t('Ellenőrző trükk: nézd a rajzot tükörben vagy fejjel lefelé – az aránytévesztések így azonnal feltűnnek.'),
          s: P('M103 178 C130 186 170 186 197 178') + P('M107 196 C132 204 168 204 193 196') + P('M140 189 l5 -6 l5 6 l5 -6 l5 6') + P('M116 248 C135 252 165 252 184 248') }
      ] },
    { id: 'perspektiva-1', icon: '🛤️', title: S.t('Perspektíva – 1 iránypont'), sub: S.t('Kocka, út és fasor egyetlen iránypontra szerkesztve'),
      steps: [
        { h: S.t('Horizont'), t: S.t('Húzz egy vízszintes vonalat: ez a horizont, vagyis a szemmagasságod. Ha leguggolnál, lejjebb kerülne, ha létrára állnál, feljebb.'),
          s: L(8, 110, 292, 110, 'ln') + T(12, 102, S.t('horizont (szemmagasság)'), 'lbk') },
        { h: S.t('Iránypont'), t: S.t('Tegyél egy pontot a horizontra. Ez az iránypont: ide fut össze minden olyan vonal, amely tőled egyenesen a távolba tart.'),
          u: S.t('Egyiránypontos perspektívában a tárgy egyik lapja párhuzamos a képsíkkal: ennek élei nem rövidülnek, csak a mélységi élek tartanak az iránypontba.'),
          s: C(150, 110, 4.5, 'dot') + T(150, 128, S.t('iránypont'), 'lbk', 'middle') },
        { h: S.t('Az elülső lap'), t: S.t('Rajzolj egy négyzetet a horizont alá, kicsit balra. Ez a kocka hozzád néző lapja – ezt nem torzítja a perspektíva.'),
          s: '<rect x="40" y="170" width="70" height="70" class="hl"/>' },
        { h: S.t('Összetartó vonalak'), t: S.t('A négyzet sarkaiból húzz halvány vonalakat az iránypontba. Ezek a kocka mélységi élei.'),
          s: L(40, 170, 150, 110, 'gd') + L(110, 170, 150, 110, 'gd') + L(110, 240, 150, 110, 'gd') + L(40, 240, 150, 110, 'gd') },
        { h: S.t('A hátsó élek'), t: S.t('Döntsd el, milyen mély a kocka, és ott húzz egy vízszintes meg egy függőleges élt. Rajzold erősebben a látható éleket – a takart éleket nem kell.'),
          s: P('M40 170 L73 152 L122 152 L110 170 M122 152 L122 201 L110 240') },
        { h: S.t('Út és fasor'), t: S.t('Ugyanez működik nagyban is! Az út két szélét és a fák tetejét is az iránypontba vezetjük: így a fák a távolban egyre kisebbek lesznek.'),
          u: S.t('A méretcsökkenés a távolsággal fordítottan arányos: kétszer olyan messze lévő fa fele akkorának látszik.'),
          s: L(175, 300, 150, 110, 'gd') + L(292, 300, 150, 110, 'gd') + L(292, 190, 150, 110, 'gd') + P('M178 300 L156 135 M290 300 L159 122') +
            L(260, 259, 260, 173, 'ln') + C(260, 165, 12) + L(225, 212, 225, 153, 'ln') + C(225, 147, 8.5) + L(200, 178, 200, 139, 'ln') + C(200, 135, 5.5) }
      ] },
    { id: 'perspektiva-2', icon: '🏠', title: S.t('Perspektíva – 2 iránypont'), sub: S.t('Doboz sarokból nézve, két iránypontra szerkesztve'),
      steps: [
        { h: S.t('Horizont és két iránypont'), t: S.t('Most a doboz egyik sarka néz feléd. Húzd meg a horizontot, és tegyél rá két iránypontot: egyet bal, egyet jobb szélre, egymástól messze.'),
          u: S.t('Ha a két iránypont túl közel van egymáshoz, a tárgy torzul („halszem-hatás”). Gyakran a papíron kívülre is kerülhetnek.'),
          s: L(8, 120, 292, 120, 'ln') + C(20, 120, 4.5, 'dot') + C(280, 120, 4.5, 'dot') + T(20, 110, 'bal ip.', 'lbk') + T(280, 110, 'jobb ip.', 'lbk', 'end') },
        { h: S.t('A legközelebbi él'), t: S.t('Rajzolj egy függőleges vonalat a horizont alá: ez a doboz hozzád legközelebbi éle.'),
          s: L(150, 150, 150, 240) },
        { h: S.t('Vonalak mindkét iránypontba'), t: S.t('Az él tetejéből és aljából húzz halvány vonalakat mindkét iránypontba.'),
          s: L(150, 150, 20, 120, 'gd') + L(150, 240, 20, 120, 'gd') + L(150, 150, 280, 120, 'gd') + L(150, 240, 280, 120, 'gd') },
        { h: S.t('Az oldalsó élek'), t: S.t('Válaszd ki, milyen hosszú legyen a doboz jobbra és balra, és ott húzz egy-egy függőleges élt a segédvonalak között.'),
          s: L(95, 137.3, 95, 189.2) + L(215, 135, 215, 180) + P('M95 137.3 L150 150 L215 135 M95 189.2 L150 240 L215 180') },
        { h: S.t('A doboz teteje'), t: S.t('A bal oldali él tetejéből húzz vonalat a jobb iránypontba, a jobb oldaliból a bal iránypontba. Ahol keresztezik egymást, ott van a hátsó sarok.'),
          s: L(95, 137.3, 280, 120, 'gd') + L(215, 135, 20, 120, 'gd') + P('M95 137.3 L162.7 131 L215 135') + C(162.7, 131, 2.5, 'dot') },
        { h: S.t('Árnyalás'), t: S.t('Tegyük térhatásúvá! A fény most felülről-balról jön: a teteje a legvilágosabb, a bal oldal közepes, a jobb oldal a legsötétebb.'),
          s: F('M95 137.3 L162.7 131 L215 135 L150 150 Z', '#ffd98a', 0.55) + F('M95 137.3 L150 150 L150 240 L95 189.2 Z', '#8899bb', 0.35) + F('M150 150 L215 135 L215 180 L150 240 Z', '#2c3550', 0.55) + T(150, 268, S.t('fény ↖'), 'lb', 'middle') }
      ] },
    { id: 'arnyekolas', icon: '🌗', title: S.t('Árnyékolás – a gömb'), sub: S.t('Fény, árnyékhatár, saját és vetett árnyék, csúcsfény'),
      steps: [
        { h: S.t('A forma'), t: S.t('Rajzolj egy kört. Ez még lapos – az árnyékolástól lesz belőle gömb.'),
          s: C(140, 140, 80) },
        { h: S.t('Honnan jön a fény?'), t: S.t('Döntsd el, hol a fényforrás – itt bal felül. Minden árnyék a fénnyel ellentétes oldalra kerül.'),
          s: C(40, 40, 11, 'sun') + P('M40 20 L40 14 M40 60 L40 66 M20 40 L14 40 M60 40 L66 40 M26 26 L22 22 M54 54 L58 58 M54 26 L58 22 M26 54 L22 58', 'ln') + L(58, 58, 95, 95, 'gd') },
        { h: S.t('Árnyékhatár'), t: S.t('Rajzolj egy lágy ívet a gömbön: ez választja el a megvilágított és az árnyékos részt. Nem a gömb közepén fut, hanem kicsit a fénnyel ellentétes oldalra tolva.'),
          u: S.t('Az árnyékhatár (terminátor) a gömbön egy főkör, amelynek síkja merőleges a fény irányára; a nézőpontból ezért ellipszisnek látszik.'),
          s: P('M85 200 C150 210 215 160 205 95', 'gd') + T(210, 88, S.t('árnyékhatár'), 'lb') },
        { h: S.t('Saját árnyék'), t: S.t('Satírozd be az árnyékos részt sűrű, egyirányú vonalakkal. Az árnyékhatár közelében legyen a legsötétebb, és fokozatosan menj át a világos részbe.'),
          s: '<path d="M85 200 C150 210 215 160 205 95 A80 80 0 0 1 85 200 Z" class="fl" style="fill:url(#rj-hatch)"/>' + '<path d="M95 198 C150 205 205 160 198 108 A80 80 0 0 1 85 200 Z" class="fl" style="fill:currentColor;fill-opacity:.18"/>' },
        { h: S.t('Vetett árnyék'), t: S.t('A gömb a fényt elzárja az asztal elől is: lent, jobbra egy lapos, ovális árnyék kerül. A gömb alatt, ahol a legközelebb van, a legsötétebb.'),
          s: E(178, 228, 72, 13, 'fl', ' style="fill:currentColor;fill-opacity:.32"') + E(150, 221, 30, 4, 'fl', ' style="fill:currentColor;fill-opacity:.45"') },
        { h: S.t('Csúcsfény és reflexfény'), t: S.t('A fény felőli oldalon hagyj egy kis fehér foltot: ez a csúcsfény. Az árnyékos szélen az asztalról visszaverődő gyenge fény világosabb sávot rajzol: ez a reflexfény.'),
          s: E(108, 106, 13, 10, 'hi') + P('M118 213 C168 214 204 188 214 150', 'rf') + T(84, 88, S.t('csúcsfény'), 'lb', 'end') + T(222, 205, S.t('reflexfény'), 'lb') }
      ] },
    { id: 'szinkor', icon: '🎨', title: S.t('Színkör és színharmóniák'), sub: S.t('Alap-, másod- és harmadlagos színek, kiegészítő, rokon és hármas harmónia'),
      steps: [
        { h: S.t('Alapszínek'), t: S.t('A festők hagyományos színkörében három alapszín van: sárga, piros és kék. Ezeket nem lehet más festékekből kikeverni.'),
          u: S.t('Ez Johannes Itten 12 részes, festékkeverésre (RYB) épülő köre. A képernyő fénykeverése (RGB) és a nyomda (CMY) más alapszíneket használ – ezt a Vizuális kultúra „Színek” leckéjének színkeverőjén próbálhatod ki.'),
          s: wedges([0, 4, 8]) + T(150, 18, S.t('sárga'), 'lb', 'middle') + T(262, 230, 'piros', 'lb', 'middle') + T(38, 230, S.t('kék'), 'lb', 'middle') },
        { h: S.t('Másodlagos színek'), t: S.t('Két alapszín keverékéből lesz a másodlagos szín: sárga + piros = narancs, piros + kék = lila, kék + sárga = zöld. Ezek két alapszín közé kerülnek.'),
          s: wedges([2, 6, 10]) + T(285, 82, 'narancs', 'lb', 'end') + T(150, 296, 'lila', 'lb', 'middle') + T(15, 82, S.t('zöld'), 'lb') },
        { h: S.t('Harmadlagos színek'), t: S.t('Egy alapszín és a mellette lévő másodlagos szín keverékéből lesz a harmadlagos szín, például sárgás narancs vagy kékes zöld. Így teljes a 12 részes kör.'),
          s: wedges([1, 3, 5, 7, 9, 11]) },
        { h: S.t('Kiegészítő színpár'), t: S.t('A körön egymással pontosan szemben álló színek a kiegészítő színek: sárga–lila, narancs–kék, piros–zöld. Egymás mellett a legerősebb ellentétet adják.'),
          s: L(wpt(0, 92)[0], wpt(0, 92)[1], wpt(6, 92)[0], wpt(6, 92)[1], 'ln') + C(wpt(0, 92)[0], wpt(0, 92)[1], 5, 'dot') + C(wpt(6, 92)[0], wpt(6, 92)[1], 5, 'dot') + T(150, 155, S.t('kiegészítő pár'), 'lb', 'middle') },
        { h: S.t('Rokon (analóg) harmónia'), t: S.t('A körön egymás mellett álló 3 szín mindig jól megfér egymással, nyugodt, egységes hatású. Például a zöldek és kékek: egy erdei vagy tengeri kép színei.'),
          s: '<path d="M' + wpt(8.5, 124).join(' ') + ' A124 124 0 0 1 ' + wpt(11.5, 124).join(' ') + '" class="ring"/>' + T(20, 30, S.t('rokon színek'), 'lb') },
        { h: S.t('Hármas (triád) harmónia'), t: S.t('Három, egymástól egyenlő távolságra álló szín – egy egyenlő oldalú háromszög csúcsai – élénk, mégis kiegyensúlyozott együttest ad. Ilyen a három alapszín is.'),
          s: '<polygon points="' + [0, 4, 8].map(function (i) { return wpt(i, 92).join(','); }).join(' ') + '" class="hl" style="fill:none"/>' + T(150, 172, S.t('hármas harmónia'), 'lb', 'middle') },
        { h: S.t('Meleg és hideg színek'), t: S.t('A sárgától a pirosig tartó oldal meleg (tűz, nap), a zöldtől a kékes liláig tartó oldal hideg (víz, jég) hatású. A meleg színek közelebb, a hidegek távolabb látszanak.'),
          u: S.t('A meleg–hideg kontraszt Itten hét színkontrasztjának egyike; a „távolodó” hideg színek a légperspektívában is szerepet kapnak.'),
          s: '<path d="M' + wpt(-0.5, 134).join(' ') + ' A134 134 0 0 1 ' + wpt(4.5, 134).join(' ') + '" class="warm"/><path d="M' + wpt(5.5, 134).join(' ') + ' A134 134 0 0 1 ' + wpt(11.5, 134).join(' ') + '" class="cold"/>' + T(286, 150, 'meleg', 'lbk', 'end') + T(14, 150, 'hideg', 'lbk') }
      ] },
    { id: 'arc', icon: '🙂', title: S.t('Az arc arányai'), sub: S.t('Szemből nézett arc segédvonalakkal'),
      steps: [
        { h: S.t('A fej formája'), t: S.t('Rajzolj egy tojásformát: felül szélesebb, az áll felé keskenyedik.'),
          s: P('M150 50 C200 50 225 95 225 140 C225 200 190 250 150 250 C110 250 75 200 75 140 C75 95 100 50 150 50 Z') },
        { h: S.t('Középvonalak'), t: S.t('Húzz egy függőleges középvonalat, és egy vízszintes vonalat a fej felénél. Meglepő, de a szemek a fej felénél vannak, nem feljebb!'),
          s: L(150, 40, 150, 260, 'gd') + L(68, 150, 232, 150, 'gd') + T(236, 154, 'szemvonal', 'lb') + T(236, 100, '½', 'lb') + T(236, 205, '½', 'lb') },
        { h: S.t('Orr, száj, hajvonal'), t: S.t('A szemvonal és az áll közötti szakasz felénél van az orr alja. A száj az orr és az áll közötti távolság felső harmadánál. A hajvonal kb. olyan messze van a szemöldöktől, mint a szemöldök az orr aljától.'),
          u: S.t('Az arc „hármas tagolása”: hajvonal–szemöldök–orr alja–áll nagyjából három egyenlő rész. Ezek átlagos arányok – minden arc egyedi, a portré épp az eltérésektől lesz hasonló.'),
          s: L(105, 196, 195, 196, 'gd') + L(115, 216, 185, 216, 'gd') + L(95, 92, 205, 92, 'gd') + T(70, 200, 'orr', 'lb', 'end') + T(70, 220, S.t('száj'), 'lb', 'end') + T(70, 96, 'hajvonal', 'lb', 'end') },
        { h: S.t('Szemek'), t: S.t('A fej szélessége kb. öt szemnyi. A két szem között pont egy szemnyi hely marad. Rajzolj mandula alakú szemeket, középen az íriszt.'),
          s: P('M105 150 Q120 139 135 150 Q120 158 105 150 Z') + P('M165 150 Q180 139 195 150 Q180 158 165 150 Z') + C(120, 149.5, 5, 'fd') + C(180, 149.5, 5, 'fd') + P('M103 140 Q120 132 137 138') + P('M163 138 Q180 132 197 140') },
        { h: S.t('Orr és száj'), t: S.t('Az orr szárnyai kb. a két belső szemzug alá esnek, a száj sarkai nagyjából a pupillák alá.'),
          s: P('M147 160 L141 190 Q150 199 159 190 L153 160', 'ln') + P('M140 192 Q136 196 141 198 M160 192 Q164 196 159 198', 'ln') + P('M122 216 Q136 210 150 213 Q164 210 178 216 Q150 230 122 216 Z') },
        { h: S.t('Fülek, haj, nyak'), t: S.t('A fülek a szemöldök és az orr alja között helyezkednek el. Végül jöhet a haj és a nyak – a nyak szélesebb, mint gondolnád!'),
          s: P('M76 140 C60 133 58 192 79 196') + P('M224 140 C240 133 242 192 221 196') + P('M76 128 C78 70 118 44 150 44 C190 44 222 70 224 128 C210 98 180 90 150 92 C118 92 92 100 76 128 Z') + P('M118 240 L116 290 M182 240 L184 290') }
      ] },
    { id: 'alak', icon: '🧍', title: S.t('Az emberi alak'), sub: S.t('Fejegységek, pálcikaváz, testtömegek, körvonal'),
      steps: [
        { h: S.t('Fejegységek'), t: S.t('A felnőtt ember magassága kb. 7,5–8 fejnyi. Oszd fel a lap magasságát 8 egyenlő részre – mindegyik egy fej magassága.'),
          s: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return L(40, 10 + k * 35, 260, 10 + k * 35, 'gd'); }).join('') + [1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return T(30, 10 + k * 35 - 13, String(k), 'lbk', 'end'); }).join('') },
        { h: S.t('Pálcikaváz'), t: S.t('Rajzold meg a fejet az első egységbe, aztán a vállat, a gerincet, a csípőt és a végtagokat. A test fele a csípőnél (a 4. egységnél) van, a kéz ujjai a comb közepéig érnek.'),
          u: S.t('Tájékozódási pontok (8 fejes kánon): 2. egység – mellbimbók, 3. – köldök, 4. – ágyék, 5. – comb közepe, 6. alatt – térd. A váll szélessége férfiaknál kb. 2 fejnyi.'),
          s: E(150, 27.5, 13, 17.5) + P('M150 45 L150 140 M115 57 L185 57 M126 140 L174 140 M132 140 L136 215 L138 285 M168 140 L164 215 L162 285 M115 57 L105 115 L100 165 M185 57 L195 115 L200 165', 'ln') +
            [[115, 57], [185, 57], [105, 115], [195, 115], [136, 215], [164, 215], [132, 140], [168, 140]].map(function (q) { return C(q[0], q[1], 3.5, 'dot'); }).join('') },
        { h: S.t('Testtömegek'), t: S.t('Öltöztesd fel a vázat egyszerű formákkal: a mellkas egy tojás, a medence egy lapos ovális, a karok és lábak hengerek.'),
          s: E(150, 85, 30, 36) + E(150, 140, 27, 15) + P('M115 57 L105 115 L100 165 M185 57 L195 115 L200 165 M135 145 L136 215 L138 282 M165 145 L164 215 L162 282', 'vol') },
        { h: S.t('Körvonal'), t: S.t('Most rajzold körbe az egészet egy folyamatos, lágy vonallal. A váll lekerekedik, a derék kicsit beszűkül, a térdnél és a bokánál a láb vékonyodik.'),
          s: '<path d="' + BODY + '" class="hl"/>' },
        { h: S.t('Gyerek és felnőtt'), t: S.t('Egy kisgyerek feje a testéhez képest sokkal nagyobb: ő csak kb. 5 fejnyi magas. Ezért néz ki másként egy gyerekrajz-figura!'),
          s: C(64, 132, 17) + P('M64 149 L64 220 M46 160 L82 160 M46 160 L40 205 M82 160 L88 205 M56 220 L52 290 M72 220 L76 290', 'ln') + T(64, 105, S.t('kb. 5 fej'), 'lb', 'middle') + T(236, 30, S.t('kb. 8 fej'), 'lb', 'middle') }
      ] },
    { id: 'macska', icon: '🐱', title: S.t('Állat egyszerű formákból'), sub: S.t('Ülő macska körökből, oválisokból és háromszögekből'),
      steps: [
        { h: S.t('Alapformák'), t: S.t('Egy kör a fej, egy nagy, álló ovális a test. A fej kicsit átfedi a test tetejét.'),
          s: C(120, 85, 34) + E(155, 195, 62, 72) },
        { h: S.t('Fülek'), t: S.t('Két háromszög a fej tetején. A macska füle elég nagy, és kicsit kifelé áll.'),
          s: P('M94 64 L88 26 L116 52') + P('M126 52 L152 28 L151 68') + P('M97 58 L93 36 L110 52 M131 52 L148 36 L147 60', 'ln') },
        { h: S.t('Lábak és farok'), t: S.t('Ülő helyzetben az első lábak két egyenes oszlop a mellkas alatt, a végükön kerek mancsok. A farok egy hosszú, lendületes ív a test mellett.'),
          s: P('M110 148 L107 262 M132 150 L131 262') + E(106, 266, 13, 7) + E(132, 266, 13, 7) + P('M212 238 C258 246 268 200 246 170') + E(195, 255, 28, 14) },
        { h: S.t('Körvonal'), t: S.t('Kösd össze a formákat egy folyamatos körvonallal: a nyakból indulva a hát ívén át a hátsó combig, elöl a mellkason át a lábakig. Ami belül marad, azt halványan hagyhatod.'),
          s: P('M142 108 C192 116 218 168 214 226 C212 262 178 270 150 268', 'out') + P('M100 112 C96 132 104 144 110 150', 'out') },
        { h: S.t('Arc és bunda'), t: S.t('Mandulaszemek, kis háromszög orr, Y alakú száj és bajusz. Néhány csík a háton, és kész a cica!'),
          s: P('M100 82 Q108 75 116 82 Q108 88 100 82 Z M124 82 Q132 75 140 82 Q132 88 124 82 Z', 'ln') + L(108, 78, 108, 86, 'ln') + L(132, 78, 132, 86, 'ln') + P('M116 95 L124 95 L120 100 Z', 'fd') + P('M120 100 L120 106 M120 106 Q114 111 109 107 M120 106 Q126 111 131 107', 'ln') +
            P('M100 99 L72 94 M100 103 L72 106 M140 99 L168 94 M140 103 L168 106', 'ln') + P('M178 140 q10 6 8 16 M192 162 q10 6 8 16 M200 188 q9 6 6 16', 'ln') }
      ] },
    { id: 'tajkep', icon: '🏞️', title: S.t('Tájkép'), sub: S.t('Harmadolás, előtér–középtér–háttér, légperspektíva'),
      steps: [
        { h: S.t('Harmadolás'), t: S.t('Oszd a lapot gondolatban 3 × 3 részre. A horizontot ne a közepére tedd, hanem az egyik harmadvonalra – így izgalmasabb a kép.'),
          u: S.t('A harmadolás a kompozíció egyszerűsített szabálya (a hagyományos aranymetszés közelítése): a fő elemek a vonalakra vagy a metszéspontokra kerülnek.'),
          s: '<rect x="1" y="1" width="298" height="298" class="ln" style="fill:none"/>' + L(100, 0, 100, 300, 'gd') + L(200, 0, 200, 300, 'gd') + L(0, 100, 300, 100, 'gd') + L(0, 200, 300, 200, 'gd') + C(100, 200, 4, 'dot') + C(200, 100, 4, 'dot') },
        { h: S.t('Háttér: távoli hegyek'), t: S.t('A távoli hegyek halványak és kékesek, alig látszik rajtuk részlet. Ezt hívják légperspektívának: a levegő „kifakítja” a távolt.'),
          s: F('M0 205 L48 130 L92 178 L150 100 L208 170 L252 132 L300 180 L300 210 L0 210 Z', '#a9bedb', 0.85) },
        { h: S.t('Középtér: dombok'), t: S.t('Előrébb a dombok már zöldebbek és élénkebbek. A horizont a harmadvonalon fut.'),
          s: F('M0 212 C70 190 160 206 300 196 L300 300 L0 300 Z', '#8cbf6a', 1) + F('M150 230 C200 214 250 222 300 214 L300 300 L150 300 Z', '#73a955', 1) + C(232, 205, 6, 'tree') + C(250, 203, 5, 'tree') + C(268, 206, 6, 'tree') },
        { h: S.t('Vezető vonal'), t: S.t('Egy kanyargó út vagy patak „bevezeti” a néző szemét a képbe – elölről, szélesen indul, és a távolban elkeskenyedik.'),
          s: F('M150 300 C140 270 190 255 175 236 C168 226 186 218 198 212 L203 213 C194 220 182 228 189 238 C205 260 180 280 205 300 Z', '#e4cf9a', 1) },
        { h: S.t('Előtér: nagy fa'), t: S.t('A bal oldali harmadoló pontba kerül a főtéma: egy nagy fa. Elöl minden nagyobb, sötétebb, részletesebb.'),
          s: F('M92 300 L96 190 L104 190 L110 300 Z', '#6b4a2b', 1) + C(84, 175, 30, 'leaf') + C(118, 160, 32, 'leaf') + C(96, 140, 30, 'leaf') + C(122, 190, 22, 'leaf') },
        { h: S.t('Ég és fény'), t: S.t('Végül az ég: nap, néhány felhő. A nap állása dönti el, merre esnek az árnyékok – a fa árnyéka a nappal ellentétes oldalra kerül.'),
          s: C(232, 58, 16, 'sun') + P('M30 70 q10 -16 26 -6 q14 -12 26 4 q14 2 8 14 l-66 0 q-8 -6 6 -12 Z', 'cloud') + P('M160 40 q8 -10 18 -4 q10 -8 18 4 q10 2 6 10 l-46 0 q-6 -4 4 -10 Z', 'cloud') + F('M110 296 C140 290 175 292 200 300 L110 300 Z', '#2e4d24', 0.45) }
      ] },
    { id: 'fa', icon: '🌳', title: S.t('Fa – a törzstől a lombig'), sub: S.t('Elágazás, lombtömegek, fény és árnyék a lombon'),
      steps: [
        { h: S.t('Törzs'), t: S.t('A törzs alul a legszélesebb, felfelé keskenyedik. Alul a gyökereknél kicsit kiszélesedik, mintha a földbe kapaszkodna.'),
          s: P('M130 290 C138 260 140 210 138 170 L162 170 C160 210 162 260 172 290') + P('M120 292 C128 288 134 284 140 276 M180 292 C172 288 166 284 160 276', 'ln') },
        { h: S.t('Ágak'), t: S.t('Az ágak Y alakban válnak ketté, és minden elágazás után vékonyabbak lesznek. Sosem vastagabb az ág, mint amiből kinő!'),
          u: S.t('Leonardo da Vinci megfigyelése szerint az elágazás után az ágak keresztmetszete együtt nagyjából akkora, mint a törzsé – ezért vékonyodnak fokozatosan.'),
          s: P('M140 172 C128 140 105 120 82 104 M146 172 C146 140 150 110 148 78 M158 172 C172 140 196 124 220 108 M108 124 C96 112 88 98 86 82 M196 124 C206 110 212 96 214 82', 'ln') },
        { h: S.t('Lombtömegek'), t: S.t('Ne leveleket rajzolj, hanem nagy, felhőszerű foltokat! A lomb néhány nagy csoportból áll, amelyek között átlátszik az ég.'),
          s: P(smooth([[60, 110], [72, 72], [110, 58], [140, 40], [180, 46], [214, 60], [240, 92], [236, 128], [204, 140], [176, 130], [150, 140], [120, 134], [88, 138]], true)) },
        { h: S.t('Fény és árnyék'), t: S.t('A fény felülről jön: a lomb teteje világos, alja és belseje sötét. A sötét foltok adják a lomb mélységét.'),
          s: F(smooth([[70, 118], [96, 104], [124, 116], [150, 108], [178, 118], [206, 108], [232, 122], [204, 140], [176, 130], [150, 140], [120, 134], [88, 138]], true), '#2e5d2a', 0.55) + F(smooth([[96, 72], [120, 60], [150, 50], [180, 56], [200, 70], [170, 74], [140, 70], [116, 80]], true), '#c7e39a', 0.65) },
        { h: S.t('Talaj és vetett árnyék'), t: S.t('Végül a talaj: egy lapos árnyék a fa alatt és néhány fűcsomó. A fa így áll, és nem lebeg.'),
          s: E(152, 292, 70, 7, 'fl', ' style="fill:currentColor;fill-opacity:.3"') + P('M40 292 l4 -10 l3 10 l4 -12 l3 12 M240 292 l4 -10 l3 10 l4 -12 l3 12 M210 296 l3 -8 l3 8', 'ln') }
      ] }
  ];
  var DEFS = '<defs><pattern id="rj-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.6" stroke-opacity=".75"/></pattern></defs>';

  /* ================= megjelenítés ================= */
  function svgFor(lesson, upto, animate) {
    var g = '';
    for (var i = 0; i <= upto; i++) g += '<g class="' + (i === upto ? 'rj-new' + (animate ? ' rj-anim' : '') : 'rj-old') + '">' + lesson.steps[i].s + '</g>';
    return '<svg class="rj-svg" viewBox="0 0 300 300" role="img" aria-label="' + esc(lesson.title + ' – ' + (upto + 1) + S.t('. lépés: ') + lesson.steps[upto].h) + '">' + DEFS + g + '</svg>';
  }
  function prepAnim(box) {
    var els = box.querySelectorAll('.rj-anim path, .rj-anim line, .rj-anim circle, .rj-anim ellipse, .rj-anim rect, .rj-anim polygon, .rj-anim text');
    var k = 0;
    Array.prototype.forEach.call(els, function (el) {
      var cls = el.getAttribute('class') || '';
      if (el.tagName.toLowerCase() !== 'text' && !/\b(gd|fl|wd)\b/.test(cls)) el.setAttribute('pathLength', '1');
      el.style.animationDelay = Math.min(k * 0.18, 1.6) + 's'; k++;
    });
  }
  function store() { return S.store.get('rajz', { done: {}, step: {} }) || { done: {}, step: {} }; }
  function save(st) { S.store.set('rajz', st); }
  function speak(txt) {
    if (!window.speechSynthesis) return false;
    if (speechSynthesis.speaking) { speechSynthesis.cancel(); return false; }
    var u = new SpeechSynthesisUtterance(txt); u.lang = S.speechLang || 'hu-HU'; u.rate = (S.store.get('settings', {}) || {}).rate || 0.95;
    var hu = (speechSynthesis.getVoices() || []).filter(function (v) { return (S.lang === 'en' ? /^en/i : /^hu/i).test(v.lang); })[0]; if (hu) u.voice = hu;
    speechSynthesis.speak(u); return true;
  }

  /* ================= rajzvászon ================= */
  var SW = ['#1d1d1f', '#6b7280', '#d7262b', '#f28c1c', '#f7d417', '#2e9d48', '#2a55a5', '#7d2a8c', '#8b5a2b', '#f4a6b7'];
  function canvasHTML() {
    var pen = S.store.get('rajz.toll', { c: '#1d1d1f', w: 6 }) || { c: '#1d1d1f', w: 6 };
    return S.t('<div class="rj-tools" role="toolbar" aria-label="Rajzeszközök">') +
      S.t('<div class="seg rj-seg" data-rj="tool"><button type="button" data-v="brush" class="on" aria-pressed="true">🖌 Ecset</button><button type="button" data-v="eraser" aria-pressed="false">🧽 Radír</button></div>') +
      S.t('<label class="rj-col" title="Saját szín">🎨<input type="color" data-rj="color" value="') + esc(pen.c) + S.t('" aria-label="Színválasztó"></label>') +
      '<div class="rj-sw">' + SW.map(function (c) { return '<button type="button" data-c="' + c + '" style="background:' + c + S.t('" aria-label="Szín: ') + c + '"></button>'; }).join('') + '</div>' +
      S.t('<label class="rj-size">Vastagság <input type="range" min="1" max="40" value="') + (+pen.w || 6) + '" data-rj="size"><b data-rj="sizev">' + (+pen.w || 6) + '</b></label>' +
      S.t('<label class="rj-chk"><input type="checkbox" data-rj="grid"> rács</label>') +
      S.t('<label class="rj-chk" data-rj="ghostw" hidden><input type="checkbox" data-rj="ghost"> minta a vászon alatt</label>') +
      S.t('<button type="button" class="btn sm" data-rj="undo" title="Visszavonás (Ctrl+Z)">↶ Vissza</button>') +
      S.t('<button type="button" class="btn sm" data-rj="clear">🗑 Törlés</button>') +
      S.t('<button type="button" class="btn sm primary" data-rj="save">💾 Mentés PNG-be</button></div>') +
      S.t('<div class="rj-paper"><div class="rj-ghost" data-rj="ghostbox" hidden></div><canvas data-rj="cv" width="900" height="900" aria-label="Rajzvászon"></canvas><div class="rj-grid" data-rj="gridbox" hidden></div></div>') +
      S.t('<p class="muted rj-small">A rajzod nem mentődik el magától: a „Mentés PNG-be” gomb a saját eszközödre tölti le. Visszavonás: ↶ vagy Ctrl+Z.</p>');
  }
  function bindCanvas(root, name) {
    var cv = root.querySelector('[data-rj="cv"]'), cx = cv.getContext('2d');
    var pen = S.store.get('rajz.toll', { c: '#1d1d1f', w: 6 }) || { c: '#1d1d1f', w: 6 };
    var tool = 'brush', color = pen.c || '#1d1d1f', size = +pen.w || 6, undo = [], drawing = false, last = null, mid = null;
    function remember() { S.store.set('rajz.toll', { c: color, w: size }); }
    function snap() { try { undo.push(cx.getImageData(0, 0, cv.width, cv.height)); if (undo.length > 25) undo.shift(); } catch (e) { /* */ } }
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    function style() {
      cx.lineCap = 'round'; cx.lineJoin = 'round';
      cx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
      cx.strokeStyle = color; cx.fillStyle = color;
      cx.lineWidth = size * cv.width / 450 * (tool === 'eraser' ? 2 : 1);
    }
    cv.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return;
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ }
      snap(); drawing = true; last = pos(e); mid = last; style();
      cx.beginPath(); cx.arc(last[0], last[1], cx.lineWidth / 2, 0, Math.PI * 2); cx.fill();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; e.preventDefault();
      var p = pos(e), m = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2];
      style(); cx.beginPath(); cx.moveTo(mid[0], mid[1]); cx.quadraticCurveTo(last[0], last[1], m[0], m[1]); cx.stroke();
      last = p; mid = m;
    });
    function end() { if (!drawing) return; drawing = false; style(); cx.beginPath(); cx.moveTo(mid[0], mid[1]); cx.lineTo(last[0], last[1]); cx.stroke(); }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') end(); });
    var tb = root.querySelector('[data-rj="tool"]');
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; tool = b.getAttribute('data-v');
      tb.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      cv.classList.toggle('rj-erasing', tool === 'eraser');
    });
    function setColor(c) {
      color = c; root.querySelector('[data-rj="color"]').value = c; remember();
      root.querySelectorAll('[data-c]').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-c') === c); });
      if (tool === 'eraser') tb.querySelector('[data-v="brush"]').click();
    }
    root.querySelector('[data-rj="color"]').addEventListener('input', function () { setColor(this.value); });
    root.querySelector('.rj-sw').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) setColor(b.getAttribute('data-c')); });
    setColor(color);
    root.querySelector('[data-rj="size"]').addEventListener('input', function () { size = +this.value; root.querySelector('[data-rj="sizev"]').textContent = size; remember(); });
    root.querySelector('[data-rj="grid"]').addEventListener('change', function () { root.querySelector('[data-rj="gridbox"]').hidden = !this.checked; });
    function doUndo() { var im = undo.pop(); if (im) cx.putImageData(im, 0, 0); }
    root.querySelector('[data-rj="undo"]').addEventListener('click', doUndo);
    root.querySelector('[data-rj="clear"]').addEventListener('click', function () {
      if (!window.confirm(S.t('Biztosan letörlöd az egész rajzot? (A visszavonással még visszahozhatod.)'))) return;
      snap(); cx.clearRect(0, 0, cv.width, cv.height);
    });
    root.querySelector('[data-rj="save"]').addEventListener('click', function () {
      var t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height;
      var c2 = t.getContext('2d'); c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, t.width, t.height); c2.drawImage(cv, 0, 0);
      var d = new Date(), stamp = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '-' + ('0' + d.getHours()).slice(-2) + ('0' + d.getMinutes()).slice(-2);
      var fn = 'rajz-' + (name || 'vaszon') + '-' + stamp + '.png';
      function go(href) { var a = document.createElement('a'); a.href = href; a.download = fn; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); if (/^blob:/.test(href)) URL.revokeObjectURL(href); }, 400); }
      if (t.toBlob) t.toBlob(function (b) { go(b ? URL.createObjectURL(b) : t.toDataURL('image/png')); }, 'image/png'); else go(t.toDataURL('image/png'));
    });
    function onKey(e) {
      if (!document.body.contains(cv)) { document.removeEventListener('keydown', onKey); return; }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) { if (e.target.closest && e.target.closest('input[type=text], textarea')) return; e.preventDefault(); doUndo(); }
    }
    document.addEventListener('keydown', onKey);
  }

  /* ================= oldalak ================= */
  function crumbs(cur) {
    return S.t('<nav class="crumbs"><a href="#/">Kezdőlap</a><span>›</span>') + (cur ? S.t('<a href="#/rajz">Rajz</a><span>›</span><span>') + esc(cur) + '</span>' : S.t('<span>Rajz</span>')) + '</nav>';
  }
  function hub(main) {
    var st = store(), done = LESSONS.filter(function (l) { return st.done[l.id]; }).length;
    main.innerHTML = crumbs('') +
      S.t('<section class="rj-hero"><h1>🎨 Rajz</h1><p class="lead">') +
      (uni() ? S.t('Rajztechnikák lépésenként, a Vizuális kultúra tárgy gyakorló párjaként: arányérzék, lineáris perspektíva, tónusérték, színharmónia, portré- és alakarányok, kompozíció. Minden lépés animált ábrán jelenik meg, mellette a rajzvásznon azonnal ki is próbálhatod.')
        : S.t('Tanulj meg rajzolni lépésről lépésre! Minden leckében az ábra megmutatja, mit rajzolj, mellette pedig a rajzvásznon te is velünk rajzolhatsz. A kész rajzot elmentheted.')) +
      '</p><div class="rj-stats"><span>📚 ' + LESSONS.length + S.t(' lecke</span><span>✓ ') + done + S.t(' kész</span><span>🪜 ') + LESSONS.reduce(function (a, l) { return a + l.steps.length; }, 0) + S.t(' lépés</span></div></section>') +
      '<div class="rj-cards">' + LESSONS.map(function (l) {
        return '<a class="card rj-card" href="#/rajz/' + l.id + '"><span class="rj-thumb" aria-hidden="true">' + svgFor(l, l.steps.length - 1, false) + '</span><b>' + l.icon + ' ' + esc(l.title) + '</b><small>' + esc(l.sub) + '</small>' +
          '<span class="rj-meta">' + l.steps.length + S.t(' lépés') + (st.done[l.id] ? S.t(' · <span class="rj-done">✓ kész</span>') : '') + '</span></a>';
      }).join('') +
      S.t('<a class="card rj-card rj-free" href="#/rajz/vaszon"><span class="rj-thumb rj-thumb-free" aria-hidden="true">🖌️</span><b>Szabad rajzvászon</b><small>Ecset, radír, színek, rács, visszavonás és mentés PNG-be.</small><span class="rj-meta">rajzolj, amit szeretnél</span></a></div>') +
      S.t('<div class="card pad rj-links"><h2>📚 Kapcsolódó leckék</h2><div class="chips">') +
      [['szinek', S.t('Színek')], ['kompozicio', S.t('Kompozíció')], ['perspektiva', S.t('Perspektíva és térábrázolás')], ['digitalis-kep', S.t('Digitális kép')]].filter(function (x) {
        var s = (S.subjects || []).filter(function (y) { return y.id === 'vizualis'; })[0]; return s && s.lessons.some(function (y) { return y.id === x[0]; });
      }).map(function (x) { return '<a class="chip" href="#/lecke/vizualis/' + x[0] + '">' + esc(x[1]) + '</a>'; }).join('') + S.t('<a class="chip" href="#/zene">🎵 Zene eszköztár</a></div></div>');
    return true;
  }
  function freePage(main) {
    main.innerHTML = crumbs(S.t('Szabad rajzvászon')) + S.t('<h1>🖌️ Szabad rajzvászon</h1>') +
      '<div class="card pad rj-canvascard rj-solo">' + canvasHTML() + S.t('</div><p><a class="btn" href="#/rajz">← Vissza a leckékhez</a></p>');
    bindCanvas(main, 'vaszon');
    return true;
  }
  function lessonPage(main, id) {
    var idx = -1; LESSONS.forEach(function (l, i) { if (l.id === id) idx = i; });
    if (idx < 0) return false;
    var l = LESSONS[idx], st = store(), cur = Math.min(+(st.step[l.id] || 0), l.steps.length - 1), next = LESSONS[(idx + 1) % LESSONS.length];
    main.innerHTML = crumbs(l.title) + '<h1>' + l.icon + ' ' + esc(l.title) + '</h1><p class="lead">' + esc(l.sub) + '</p>' +
      '<div class="rj-layout"><div class="card pad rj-lesson">' +
      '<div class="rj-dots" data-rj="dots"></div><div class="rj-stage" data-rj="stage"></div>' +
      '<div class="rj-text" data-rj="text" aria-live="polite"></div>' +
      S.t('<div class="row rj-nav"><button type="button" class="btn" data-rj="prev">◀ Előző</button><button type="button" class="btn" data-rj="replay" title="Lépés újrarajzolása">↻</button>') +
      S.t('<button type="button" class="btn" data-rj="tts" title="Felolvasás">🔊</button><button type="button" class="btn primary" data-rj="next">Következő ▶</button></div>') +
      S.t('</div><div class="card pad rj-canvascard"><h2 class="rj-h2">✏️ Rajzolj velem!</h2>') + canvasHTML() + '</div></div>' +
      S.t('<p class="row"><a class="btn" href="#/rajz">← Összes lecke</a><a class="btn" href="#/rajz/') + next.id + '">' + next.icon + ' ' + esc(next.title) + ' →</a></p>';
    var stage = main.querySelector('[data-rj="stage"]'), text = main.querySelector('[data-rj="text"]'), dots = main.querySelector('[data-rj="dots"]');
    var ghostW = main.querySelector('[data-rj="ghostw"]'), ghostBox = main.querySelector('[data-rj="ghostbox"]'), ghostCb = main.querySelector('[data-rj="ghost"]');
    ghostW.hidden = false;
    function paintGhost() { ghostBox.hidden = !ghostCb.checked; if (ghostCb.checked) ghostBox.innerHTML = svgFor(l, cur, false); }
    ghostCb.addEventListener('change', paintGhost);
    function show(anim) {
      var s = l.steps[cur];
      stage.innerHTML = svgFor(l, cur, anim && !lessMotion());
      if (anim && !lessMotion()) prepAnim(stage);
      text.innerHTML = '<h2>' + (cur + 1) + '. ' + esc(s.h) + '</h2><p>' + esc(s.t) + '</p>' + (uni() && s.u ? '<p class="rj-uni">🎓 ' + esc(s.u) + '</p>' : '');
      dots.innerHTML = l.steps.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (i === cur ? 'on' : i < cur ? 'past' : '') + '" aria-label="' + (i + 1) + S.t('. lépés: ') + esc(x.h) + '"' + (i === cur ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>'; }).join('');
      main.querySelector('[data-rj="prev"]').disabled = cur === 0;
      var nb = main.querySelector('[data-rj="next"]'); nb.textContent = cur === l.steps.length - 1 ? S.t('✓ Kész!') : S.t('Következő ▶');
      var stt = store(); stt.step[l.id] = cur; save(stt);
      paintGhost();
    }
    dots.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) { cur = +b.getAttribute('data-i'); show(true); } });
    main.querySelector('[data-rj="prev"]').addEventListener('click', function () { if (cur > 0) { cur--; show(true); } });
    main.querySelector('[data-rj="replay"]').addEventListener('click', function () { show(true); });
    main.querySelector('[data-rj="tts"]').addEventListener('click', function () { var s = l.steps[cur]; speak((cur + 1) + S.t('. lépés: ') + s.h + '. ' + s.t + (uni() && s.u ? ' ' + s.u : '')); });
    main.querySelector('[data-rj="next"]').addEventListener('click', function () {
      if (cur < l.steps.length - 1) { cur++; show(true); return; }
      var stt = store(); stt.done[l.id] = true; save(stt);
      text.innerHTML += S.t('<div class="w-msg ok">🎉 Ügyes vagy, kész a lecke! Mentsd el a rajzodat, vagy folytasd a következővel: <a href="#/rajz/') + next.id + '">' + esc(next.title) + '</a>.</div>';
    });
    window.addEventListener('hashchange', function stopTts() { window.removeEventListener('hashchange', stopTts); if (window.speechSynthesis) speechSynthesis.cancel(); });
    bindCanvas(main, l.id);
    show(true);
    return true;
  }

  S.addRoute('rajz', {
    title: S.t('Rajz'), nav: '',
    page: function (main, rest) {
      if (!rest || !rest.length || !rest[0]) return hub(main);
      if (rest[0] === 'vaszon') return freePage(main);
      return lessonPage(main, rest[0]);
    }
  });
  S.rajzLessons = LESSONS;
})();
