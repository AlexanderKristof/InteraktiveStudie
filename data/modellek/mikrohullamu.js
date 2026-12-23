/* Modell: Mikrohullámú sütő – ferde (kavalier jellegű) nézet elölről-jobbról-felülről.
 * A külső burkolat teteje és jobb oldala le van véve (szaggatott vonal jelzi), így látszik a jobb oldali gépház:
 * magnetron, hullámvezető, hűtőventilátor, nagyfeszültségű transzformátor és kondenzátor. Az ajtó 90°-ra nyitva.
 * Koordináták centiméterben: x jobbra, y felfelé, z befelé (a sütő mélysége felé). */
(function () {
  var NS = ' pointer-events="none"';
  var K = 8, OX = 220, OY = 470, DX = 0.7, DY = 0.3;
  var shade = STUDIE.draw.shade;
  function f(n) { return (+n).toFixed(1); }
  function P(x, y, z) { return [OX + x * K + z * K * DX, OY - y * K - z * K * DY]; }
  function pts(a) { return a.map(function (p) { var q = P(p[0], p[1], p[2]); return f(q[0]) + ',' + f(q[1]); }).join(' '); }
  function quad(a, fill, extra) { return '<polygon points="' + pts(a) + '" fill="' + fill + '"' + (extra == null ? ' stroke="rgba(0,0,0,.35)" stroke-width=".8" stroke-linejoin="round"' : extra) + '/>'; }
  function line(a, b, stroke, w, extra) { var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]); return '<line x1="' + f(p[0]) + '" y1="' + f(p[1]) + '" x2="' + f(q[0]) + '" y2="' + f(q[1]) + '" stroke="' + stroke + '" stroke-width="' + w + '"' + (extra || '') + '/>'; }
  function txt(x, y, s, cls, extra) { return '<text class="' + cls + '" x="' + x + '" y="' + y + '"' + (extra || '') + NS + '>' + s + '</text>'; }
  /* Doboz: a látható három lap (elöl z0, felül y1, jobbra x1) árnyalva. */
  function box(x0, x1, y0, y1, z0, z1, col, extra) {
    return quad([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], shade(col, 0.86), extra) +
      quad([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], col, extra) +
      quad([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(col, 0.7), extra);
  }
  /* Vízszintes kör (y = állandó síkban) sokszögként. */
  function hcircle(cx, y, cz, r, n) { var a = []; for (var i = 0; i < (n || 40); i++) { var t = i / (n || 40) * 2 * Math.PI; a.push([cx + r * Math.cos(t), y, cz + r * Math.sin(t)]); } return a; }
  /* Kör a z = állandó síkban (szemből látszó lap). */
  function zcircle(cx, cy, z, r, n) { var a = []; for (var i = 0; i < (n || 32); i++) { var t = i / (n || 32) * 2 * Math.PI; a.push([cx + r * Math.cos(t), cy + r * Math.sin(t), z]); } return a; }

  var defs = '<defs>' +
    '<pattern id="mh-mesh" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#2b3036"/><circle cx="2.5" cy="2.5" r="1.25" fill="#8a96a3"/></pattern>' +
    '<linearGradient id="mh-copper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2b27a"/><stop offset=".5" stop-color="#c8742f"/><stop offset="1" stop-color="#8a4a17"/></linearGradient>' +
    '<linearGradient id="mh-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f6fb" stop-opacity=".85"/><stop offset="1" stop-color="#a9d3e6" stop-opacity=".55"/></linearGradient>' +
    '<linearGradient id="mh-cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".45" stop-color="#b9c1ca"/><stop offset="1" stop-color="#6d7783"/></linearGradient>' +
    '<linearGradient id="mh-lcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20352a"/><stop offset="1" stop-color="#0f1c15"/></linearGradient>' +
    '<radialGradient id="mh-shadow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="mh-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fa8b3"/><stop offset="1" stop-color="#dfe4ea"/></linearGradient>' +
    '<clipPath id="mh-open"><polygon points="' + pts([[2, 3, 0], [32, 3, 0], [32, 24.5, 0], [2, 24.5, 0]]) + '"/></clipPath>' +
    '</defs>';

  var backdrop = defs +
    txt(14, 26, 'Mikrohullámú sütő – burkolat nélkül', 'lbl', ' font-size="16"') +
    txt(14, 44, 'a burkolat teteje és jobb oldala levéve (szaggatott vonal) · az ajtó nyitva', 'lbl-muted') +
    '<g' + NS + '><rect x="14" y="58" width="300" height="76" rx="10" fill="rgba(214,40,40,.10)" stroke="#d62828" stroke-width="1.5"/>' +
    '<path d="M36 72 L50 98 L22 98 Z" fill="#ffd21f" stroke="#1d1d1d" stroke-width="1.6" stroke-linejoin="round"/><text x="36" y="95" text-anchor="middle" font-size="16" font-weight="900" fill="#1d1d1d" font-family="sans-serif">!</text>' +
    txt(60, 78, 'Életveszély! Soha ne szedd szét!', 'lbl', ' font-size="13" fill="#d62828" style="fill:#d62828"') +
    txt(60, 96, 'A nagyfeszültségű kondenzátor kihúzott', 'lbl-muted', ' font-size="11.5"') +
    txt(60, 111, 'állapotban is halálos töltést tárolhat.', 'lbl-muted', ' font-size="11.5"') +
    txt(60, 126, 'Javítani csak szakember javíthatja.', 'lbl-muted', ' font-size="11.5"') + '</g>' +
    '<g' + NS + '><rect x="560" y="20" width="248" height="80" rx="10" fill="rgba(127,141,176,.10)" stroke="#7f8db0"/>' +
    txt(572, 40, 'Mikrohullám: 2,45 GHz', 'lbl', ' font-size="12"') +
    txt(572, 57, 'hullámhossz λ = c / f ≈ 12,2 cm', 'lbl-muted', ' font-size="11"') +
    txt(572, 73, 'a vízmolekulák másodpercenként', 'lbl-muted', ' font-size="11"') +
    txt(572, 88, '2,45 milliárdszor fordulnának át', 'lbl-muted', ' font-size="11"') + '</g>' +
    '<ellipse cx="520" cy="488" rx="330" ry="22" fill="url(#mh-shadow)"' + NS + '/>';

  /* ---------- 1. Ház: alaplemez, hátlap, lábak, a levett burkolat körvonala ---------- */
  var haz = box(-0.5, 48.5, -1, 0, -0.5, 36.5, '#8d96a1') +
    quad([[0, 0, 36], [48, 0, 36], [48, 28, 36], [0, 28, 36]], '#a8b1bc') +                                   // hátlap (belülről látszó oldala)
    quad([[48, 0, 35], [48, 0, 36], [48, 28, 36], [48, 28, 35]], '#7b848f');
  for (var hy = 3; hy < 26; hy += 2.2) haz += line([38, hy, 36], [47, hy, 36], 'rgba(0,0,0,.18)', 1.6, NS);   // szellőzőrés a hátlapon
  [[2, 2], [46, 2], [46, 34]].forEach(function (c) { var p = P(c[0], -1, c[1]); haz += '<ellipse cx="' + f(p[0]) + '" cy="' + f(p[1] + 4) + '" rx="9" ry="4.5" fill="#2a2e33" stroke="#111" stroke-width=".8"/>'; });
  var G = ' stroke-dasharray="5 4" fill="none"' + NS;
  haz += '<polyline points="' + pts([[0, 28.5, 0], [48.5, 28.5, 0], [48.5, 28.5, 36.5], [0, 28.5, 36.5]]) + '" stroke="#8b95a3" stroke-width="1.4"' + G + '/>' +
    '<polyline points="' + pts([[48.5, 0, 0], [48.5, 28.5, 0]]) + '" stroke="#8b95a3" stroke-width="1.4"' + G + '/>' +
    '<polyline points="' + pts([[48.5, 0, 36.5], [48.5, 28.5, 36.5]]) + '" stroke="#8b95a3" stroke-width="1.4"' + G + '/>';

  /* ---------- 2. Sütőtér: belső falak, a sütőtér külső teteje és jobb fala, homlokkeret ---------- */
  var suto = quad([[1.5, 2.5, 34], [33, 2.5, 34], [33, 24.5, 34], [1.5, 24.5, 34]], '#e3e7ec') +       // hátsó belső fal
    quad([[1.5, 2.5, 1], [1.5, 2.5, 34], [1.5, 24.5, 34], [1.5, 24.5, 1]], 'url(#mh-wall)') +                  // bal belső fal
    quad([[1.5, 2.5, 1], [33, 2.5, 1], [33, 2.5, 34], [1.5, 2.5, 34]], '#d5dbe2');                        // padló
  // a hátsó falon perforált lámpaablak, a bal falon a fényvisszaverődés
  suto += quad([[4, 18, 34], [9, 18, 34], [9, 22, 34], [4, 22, 34]], 'url(#mh-mesh)', ' opacity=".55"') +
    quad([[1.5, 20, 6], [1.5, 20, 28], [1.5, 22, 28], [1.5, 22, 6]], 'rgba(255,255,255,.35)', '');
  suto += quad([[1, 25, 0], [34, 25, 0], [34, 25, 35], [1, 25, 35]], '#bcc4cd') +                            // a sütőtér külső teteje
    quad([[34, 2, 0], [34, 2, 35], [34, 25, 35], [34, 25, 0]], '#9aa3ad');                                      // és jobb oldala
  for (var rz = 4; rz < 34; rz += 4) suto += line([1, 25, rz], [34, 25, rz], 'rgba(0,0,0,.07)', 1, NS);
  // homlokkeret a nyílással (evenodd)
  suto += '<path fill-rule="evenodd" d="M' + pts([[0, 0, 0], [34, 0, 0], [34, 28, 0], [0, 28, 0]]).replace(/ /g, ' L') + ' Z M' + pts([[2, 3, 0], [32, 3, 0], [32, 24.5, 0], [2, 24.5, 0]]).replace(/ /g, ' L') + ' Z" fill="#3b4148" stroke="#1d2126" stroke-width="1"/>' +
    '<polygon points="' + pts([[2, 3, 0], [32, 3, 0], [32, 24.5, 0], [2, 24.5, 0]]) + '" fill="none" stroke="#9aa3ad" stroke-width="2"' + NS + '/>' +
    quad([[0, 28, 0], [34, 28, 0], [34, 28, 1.2], [0, 28, 1.2]], '#5a616a');

  /* ---------- 3. Forgótányér: üvegtányér, görgős gyűrű, meghajtó csatlakozó (a nyílásra vágva) ---------- */
  var tanyer = '<g clip-path="url(#mh-open)">' +
    '<polygon points="' + pts(hcircle(17.25, 2.8, 17.5, 9.5)) + '" fill="none" stroke="#3a3f46" stroke-width="2.2"/>';
  hcircle(17.25, 2.8, 17.5, 9.5, 6).forEach(function (q) { var s = P(q[0], q[1], q[2]); tanyer += '<ellipse cx="' + f(s[0]) + '" cy="' + f(s[1]) + '" rx="5" ry="3" fill="#2a2e33"/>'; });
  tanyer += '<polygon points="' + pts(hcircle(17.25, 3.6, 17.5, 13.6)) + '" fill="#4f7f96" opacity=".35"/>' +
    '<polygon points="' + pts(hcircle(17.25, 3.9, 17.5, 13.6)) + '" fill="url(#mh-glass)" stroke="#5f8fa6" stroke-width="1.4"/>' +
    '<polygon points="' + pts(hcircle(17.25, 3.9, 17.5, 11.8)) + '" fill="none" stroke="rgba(95,143,166,.6)" stroke-width="1"/>' +
    '<polygon points="' + pts(hcircle(17.25, 3.9, 17.5, 2)) + '" fill="#7aa6bb" stroke="#4d7c92" stroke-width="1"/>' +
    '<path d="M' + pts([[9, 3.9, 9], [13, 3.9, 6.5]]).replace(' ', ' L') + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>' +
    '</g>';

  /* ---------- 4. Hullámvezető (a sütőtér tetején) ---------- */
  var HV = box(13, 39, 25, 28, 12, 22, '#c9cfd6') +
    line([16, 28, 17], [36, 28, 17], 'rgba(0,0,0,.25)', 1, NS) +
    quad([[13, 25, 12], [13, 25, 22], [13, 28, 22], [13, 28, 12]], '#9aa3ad') +
    // csatolónyílás a sütőtér felé (a tetőlemezen át) – jelzés
    '<polygon points="' + pts([[14.5, 28.02, 14], [19, 28.02, 14], [19, 28.02, 20], [14.5, 28.02, 20]]) + '" fill="none" stroke="#7a838e" stroke-width="1" stroke-dasharray="2 2"' + NS + '/>';
  for (var sx = 16; sx < 38; sx += 3) HV += '<circle cx="' + f(P(sx, 28, 12)[0]) + '" cy="' + f(P(sx, 28, 12)[1]) + '" r="1.6" fill="#7d8792"' + NS + '/>';   // ponthegesztések

  /* ---------- 5. Magnetron (hűtőbordákkal, mágnesekkel, kivezetésekkel) ---------- */
  var mag = box(37, 45, 13, 25, 14, 22, '#5d6672');
  for (var fy = 14.2; fy < 24.6; fy += 1.15) mag += quad([[36.6, fy, 13.6], [45.4, fy, 13.6], [45.4, fy, 22.4], [36.6, fy, 22.4]], '#c4ccd5', ' stroke="#7f8995" stroke-width=".6"');   // hűtőbordák
  mag += box(38.5, 43.5, 11.2, 13, 15.5, 20.5, '#3f464f') +                                                  // alsó mágnes + szűrődoboz
    box(45, 47.5, 15, 20, 16, 20, '#e0b437') +                                                                // kivezetés-doboz
    '<circle cx="' + f(P(47.5, 17.5, 17.2)[0]) + '" cy="' + f(P(47.5, 17.5, 17.2)[1]) + '" r="2.6" fill="#e6e6e6" stroke="#555"/>' +
    '<circle cx="' + f(P(47.5, 17.5, 18.8)[0]) + '" cy="' + f(P(47.5, 17.5, 18.8)[1]) + '" r="2.6" fill="#e6e6e6" stroke="#555"/>' +
    '';

  /* ---------- 6. Hűtőventilátor (a gépház hátulján) ---------- */
  var vent = box(39.5, 47.5, 12.5, 25, 30, 33.5, '#3e454e');
  var VC = [43.5, 18.75, 29.98];
  vent += '<polygon points="' + pts(zcircle(VC[0], VC[1], VC[2], 3.6)) + '" fill="#1b1f24" stroke="#0d0f12" stroke-width=".8"/>';
  for (var b = 0; b < 5; b++) {
    var a0 = b / 5 * 2 * Math.PI, p0 = P(VC[0], VC[1], VC[2]), p1 = P(VC[0] + 3.3 * Math.cos(a0), VC[1] + 3.3 * Math.sin(a0), VC[2]), p2 = P(VC[0] + 3.3 * Math.cos(a0 + 0.9), VC[1] + 3.3 * Math.sin(a0 + 0.9), VC[2]);
    vent += '<path d="M' + f(p0[0]) + ' ' + f(p0[1]) + ' Q' + f(p1[0]) + ' ' + f(p1[1]) + ' ' + f(p2[0]) + ' ' + f(p2[1]) + ' Z" fill="#8d97a3" stroke="#3a4048" stroke-width=".6"/>';
  }
  vent += '<circle cx="' + f(P(VC[0], VC[1], VC[2])[0]) + '" cy="' + f(P(VC[0], VC[1], VC[2])[1]) + '" r="4" fill="#5d6672" stroke="#222" stroke-width=".8"/>';

  /* ---------- 7. Nagyfeszültségű transzformátor ---------- */
  var trafo = box(35, 45, 0.5, 9, 14, 26, '#6f7884');
  for (var ly = 1.2; ly < 9; ly += 0.75) trafo += line([35, ly, 14], [45, ly, 14], 'rgba(0,0,0,.25)', 0.8, NS);   // vasmag lemezei
  trafo += box(36.5, 43.5, 2.2, 7.4, 12, 14, '#c8742f', ' stroke="#7a3f12" stroke-width=".8"') +                    // tekercsfej elöl
    box(36.5, 43.5, 9, 10.3, 15.5, 24.5, '#c8742f', ' stroke="#7a3f12" stroke-width=".8"');                          // tekercs teteje
  for (var wz = 16; wz < 24.5; wz += 1.1) trafo += line([36.5, 10.3, wz], [43.5, 10.3, wz], 'rgba(255,220,180,.55)', 0.8, NS);
  trafo += box(44.9, 45.6, 1.5, 8, 16, 24, '#4a5059');

  /* ---------- 8. Nagyfeszültségű kondenzátor és dióda (figyelmeztető címkével) ---------- */
  /* fekvő henger a z tengely mentén: a véglapok szemből valódi körök */
  var CC = [45.6, 3.4], cz0 = 27.5, cz1 = 35, cr = 2.8;
  var c0 = P(CC[0], CC[1], cz0), c1 = P(CC[0], CC[1], cz1), rr = cr * K;
  var ang = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]), nx = -Math.sin(ang) * rr, ny = Math.cos(ang) * rr;
  var cap = '<circle cx="' + f(c1[0]) + '" cy="' + f(c1[1]) + '" r="' + f(rr) + '" fill="#8e97a2" stroke="#4c545e" stroke-width=".8"/>' +
    '<polygon points="' + [[c0[0] + nx, c0[1] + ny], [c1[0] + nx, c1[1] + ny], [c1[0] - nx, c1[1] - ny], [c0[0] - nx, c0[1] - ny]].map(function (q) { return f(q[0]) + ',' + f(q[1]); }).join(' ') + '" fill="url(#mh-cap)" stroke="#4c545e" stroke-width=".8"/>' +
    '<circle cx="' + f(c0[0]) + '" cy="' + f(c0[1]) + '" r="' + f(rr) + '" fill="#c3cad2" stroke="#4c545e" stroke-width="1"/>' +
    '<circle cx="' + f(c0[0]) + '" cy="' + f(c0[1]) + '" r="' + f(rr * 0.78) + '" fill="#2a2e33" stroke="#111" stroke-width=".6"/>';   // szigetelő véglap
  var tp1 = [c0[0] - 6, c0[1] - 3], tp2 = [c0[0] + 6, c0[1] - 3];
  cap += '<rect x="' + f(tp1[0] - 3) + '" y="' + f(tp1[1] - 6) + '" width="6" height="8" rx="1" fill="#d9c27a" stroke="#6b5a20" stroke-width=".7"/>' +
    '<rect x="' + f(tp2[0] - 3) + '" y="' + f(tp2[1] - 6) + '" width="6" height="8" rx="1" fill="#d9c27a" stroke="#6b5a20" stroke-width=".7"/>';
  // sárga figyelmeztető címke a palást tetején
  var wl = [(c0[0] + c1[0]) / 2 + nx * 0.55, (c0[1] + c1[1]) / 2 + ny * 0.55 - 2];
  if (ny > 0) wl = [(c0[0] + c1[0]) / 2 - nx * 0.55, (c0[1] + c1[1]) / 2 - ny * 0.55 - 2];
  cap += '<g transform="translate(' + f(wl[0]) + ' ' + f(wl[1]) + ')"><path d="M0 -8 L8.5 6 L-8.5 6 Z" fill="#ffd21f" stroke="#111" stroke-width="1.2" stroke-linejoin="round"/><path d="M0 -3.5 L0 1.5" stroke="#111" stroke-width="1.8"/><circle cx="0" cy="3.6" r="1" fill="#111"/></g>';
  // nagyfeszültségű dióda a kondenzátortól az alaplemezig (fekete henger, fehér gyűrű jelöli a katódot)
  var d1 = [tp2[0], tp2[1] - 2], d2 = [tp2[0] + 22, c0[1] + 26];
  cap += '<path d="M' + f(d1[0]) + ' ' + f(d1[1]) + ' L' + f(d2[0]) + ' ' + f(d2[1]) + '" stroke="#1d1f22" stroke-width="5.5" stroke-linecap="round"/>' +
    '<path d="M' + f(d1[0] + (d2[0] - d1[0]) * 0.6 - 2) + ' ' + f(d1[1] + (d2[1] - d1[1]) * 0.6 + 1) + ' l4 -2" stroke="#e8e8e8" stroke-width="2"' + NS + '/>';
  // piros nagyfeszültségű vezeték a magnetron kivezetéséhez
  var w2 = P(47.5, 17.5, 18.8);
  cap += '<path d="M' + f(tp1[0]) + ' ' + f(tp1[1] - 6) + ' C' + f(tp1[0] - 6) + ' ' + f(tp1[1] - 40) + ' ' + f(w2[0] + 34) + ' ' + f(w2[1] + 34) + ' ' + f(w2[0]) + ' ' + f(w2[1]) + '" fill="none" stroke="#c62828" stroke-width="2.6"/>';

  /* ---------- 9. Vezérlőpanel: kijelző, gombok, mögötte a vezérlőpanel elektronikája ---------- */
  // a vezérlőpanel nyák-lapjának felső éle és szalagkábel a gépház felé
  var vezPcb = box(34.4, 35.2, 6, 27, 1.2, 9, '#2f8a4a') +
    '<path d="M' + f(P(35.2, 24, 6)[0]) + ' ' + f(P(35.2, 24, 6)[1]) + ' C' + f(P(37, 26, 9)[0]) + ' ' + f(P(37, 26, 9)[1]) + ' ' + f(P(36, 26, 12)[0]) + ' ' + f(P(36, 26, 12)[1]) + ' ' + f(P(37, 25.2, 14)[0]) + ' ' + f(P(37, 25.2, 14)[1]) + '" fill="none" stroke="#d7d7d7" stroke-width="3"/>';

  var vez = vezPcb + quad([[34, 0, 0], [48, 0, 0], [48, 28, 0], [34, 28, 0]], '#4a5059') +
    quad([[48, 0, 0], [48, 0, 1.2], [48, 28, 1.2], [48, 28, 0]], '#2f343a') +
    quad([[34, 28, 0], [48, 28, 0], [48, 28, 1.2], [34, 28, 1.2]], '#6a717a') +
    quad([[35.5, 22, -0.01], [46.5, 22, -0.01], [46.5, 26, -0.01], [35.5, 26, -0.01]], 'url(#mh-lcd)', ' stroke="#111" stroke-width="1"');
  var lp = P(37, 22.8, 0);
  vez += '<text x="' + f(lp[0] + 4) + '" y="' + f(lp[1] - 6) + '" font-family="monospace" font-size="17" font-weight="700" fill="#58f08f"' + NS + '>12:00</text>';
  for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
    var bx = 36 + c * 3.8, by = 17.6 - r * 3;
    vez += quad([[bx, by, -0.01], [bx + 2.8, by, -0.01], [bx + 2.8, by + 2, -0.01], [bx, by + 2, -0.01]], '#d7dce2', ' stroke="#2a2e33" stroke-width=".7"');
    var bl = P(bx + 1.4, by + 1, 0);
    vez += '<text x="' + f(bl[0]) + '" y="' + f(bl[1] + 3) + '" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="700" fill="#2a2e33"' + NS + '>' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '◷', '0', '⚙'][r * 3 + c] + '</text>';
  }
  vez += quad([[36, 2.2, -0.01], [41, 2.2, -0.01], [41, 5, -0.01], [36, 5, -0.01]], '#3fae5a', ' stroke="#1d5c2c" stroke-width=".8"') +
    quad([[42, 2.2, -0.01], [46.5, 2.2, -0.01], [46.5, 5, -0.01], [42, 5, -0.01]], '#d64545', ' stroke="#7a1f1f" stroke-width=".8"');
  var sp = P(38.5, 3.6, 0), st = P(44.25, 3.6, 0);
  vez += '<text x="' + f(sp[0]) + '" y="' + f(sp[1] + 3) + '" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="sans-serif"' + NS + '>START</text>' +
    '<text x="' + f(st[0]) + '" y="' + f(st[1] + 3) + '" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="sans-serif"' + NS + '>STOP</text>';
  /* ---------- 10. Ajtó: 90°-ra kinyitva, belső oldala a perforált fémháló (Faraday-kalitka) ---------- */
  var ajto = quad([[-3, 28, 0], [0, 28, 0], [0, 28, -34], [-3, 28, -34]], '#6b727b') +                       // teteje
    quad([[0, 0, -34], [-3, 0, -34], [-3, 28, -34], [0, 28, -34]], '#2c3137') +                                // szabad éle
    quad([[0, 0, 0], [0, 0, -34], [0, 28, -34], [0, 28, 0]], '#3b4148') +                                      // belső lap
    quad([[0, 1.5, -2], [0, 1.5, -32], [0, 26.5, -32], [0, 26.5, -2]], '#565e68', ' stroke="#22272c" stroke-width="1"') +   // fojtóhorony-takaró sáv
    quad([[0, 4.5, -5], [0, 4.5, -29], [0, 23.5, -29], [0, 23.5, -5]], '#1e2227', '') +
    quad([[0, 5, -5.5], [0, 5, -28.5], [0, 23, -28.5], [0, 23, -5.5]], 'url(#mh-mesh)', ' stroke="#7d8792" stroke-width="1"') +
    quad([[0, 5, -5.5], [0, 5, -28.5], [0, 23, -28.5], [0, 23, -5.5]], 'url(#mh-glass)', ' opacity=".35"') +
    // zsanérok
    quad([[0, 3, 0.2], [0, 3, -1.2], [0, 6, -1.2], [0, 6, 0.2]], '#9aa3ad') + quad([[0, 22, 0.2], [0, 22, -1.2], [0, 25, -1.2], [0, 25, 0.2]], '#9aa3ad');

  /* ---------- 11. Ajtóreteszek: kampók az ajtón, nyílások a kereten, mögöttük biztonsági mikrokapcsolók ---------- */
  function hook(y) {
    return quad([[0, y, -30], [4, y, -30], [4, y + 2.4, -30], [0, y + 2.4, -30]], '#e3e6ea') +
      quad([[0, y + 2.4, -30], [4, y + 2.4, -30], [4, y + 2.4, -32.8], [0, y + 2.4, -32.8]], '#f4f6f8') +
      quad([[4, y - 1.6, -30], [5.2, y - 1.6, -30], [5.2, y + 2.4, -30], [4, y + 2.4, -30]], '#c2c8cf') +
      quad([[4, y - 1.6, -30], [5.2, y - 1.6, -30], [5.2, y - 1.6, -32.8], [4, y - 1.6, -32.8]], '#9aa3ad');
  }
  var retesz = hook(5.5) + hook(20.5) +
    quad([[32.6, 5, -0.01], [33.6, 5, -0.01], [33.6, 7.6, -0.01], [32.6, 7.6, -0.01]], '#0d0f12', '') +
    quad([[32.6, 20, -0.01], [33.6, 20, -0.01], [33.6, 22.6, -0.01], [32.6, 22.6, -0.01]], '#0d0f12', '') +
    // a kapcsolók a homlokkeret mögött vannak; a kereten egy kis jelölőcímke mutatja a helyüket
    quad([[32.3, 9, -0.02], [33.9, 9, -0.02], [33.9, 18, -0.02], [32.3, 18, -0.02]], '#1f2a33', ' stroke="#e0b437" stroke-width="1" stroke-dasharray="2 2"');

  STUDIE.addModel({
    id: 'mikrohullamu',
    title: 'Mikrohullámú sütő',
    icon: '📡',
    color: '#4a90c2',
    category: 'Háztartás',
    keywords: 'mikrohullámú sütő mikró mikrohullám magnetron hullámvezető forgótányér üvegtányér Faraday-kalitka ajtó fémháló ajtóretesz biztonsági kapcsoló transzformátor nagyfeszültség kondenzátor dióda feszültségkétszerező vezérlőpanel ventilátor 2,45 GHz állóhullám dielektromos melegítés víz Percy Spencer Raytheon Radarange Tappan Amana',
    summary: 'Nem belülről melegít, és nem is „sugároz” az ételbe semmi különöset: 2,45 GHz-es elektromágneses hullám rázza a vízmolekulákat, a súrlódásszerű veszteségük pedig hővé válik. A fémdoboz és a fémhálós ajtó bent tartja a hullámokat.',
    scale: 'kb. 48 × 28 × 36 cm, 10–15 kg; teljesítményfelvétel kb. 1–1,5 kW, mikrohullámú teljesítmény kb. 700–1000 W',
    viewBox: '0 0 830 580',
    backdrop: backdrop,
    intro: 'A mikrohullámú sütő szíve a **magnetron**: egy különleges elektroncső, amely kb. **2,45 GHz** frekvenciájú elektromágneses hullámot kelt (hullámhossza kb. 12 cm). A hullám a **hullámvezetőn** át jut a fémfalú **sütőtérbe**, ahol a falakról ide-oda verődik. Az ételben lévő **vízmolekulák** apró elektromos dipólusok: a gyorsan váltakozó tér rángatja őket, és ez az ételt belülről-kívülről **felmelegíti**. A **forgótányér** azért forog, mert a térben „meleg” és „hideg” foltok alakulnak ki (állóhullám).\n\nA magnetronnak **több ezer voltos** feszültség kell: ezt a **nagyfeszültségű transzformátor** és egy **kondenzátorból és diódából** álló feszültségkétszerező állítja elő. ⚠ **Ezért a mikrót soha nem szabad szétszedni!** A nagyfeszültségű kondenzátor **kihúzott állapotban is** életveszélyes töltést tárolhat. Az ajtó **fémhálója** (Faraday-kalitka) és a **reteszek mögötti biztonsági kapcsolók** gondoskodnak arról, hogy a hullámok ne jussanak ki, és nyitott ajtónál ne is keletkezzenek.',
    parts: [
      {
        id: 'haz', z: 0, name: 'Ház (alaplemez, hátlap, burkolat)', svg: haz, explode: [0, 34], badge: P(24, 26.8, 36), en: 'cabinet / outer casing',
        what: 'A külső fémház tartja össze és védi a sütő alkatrészeit. Az **alaplemezre** csavarozzák a transzformátort, a kondenzátort és a sütőteret, a **hátlapon** és az oldalakon szellőzőrések vannak. A rajzon a burkolat **teteje és jobb oldala le van véve** (szaggatott vonal), hogy a gépház belseje látsszon. A ház a **védőföldeléshez** is csatlakozik: ha egy vezeték belül hozzáérne, az áram a földbe folyik, és lekapcsol a biztosíték.',
        madeOf: 'Festett vagy horganyzott **acéllemez**, a homlokrész sokszor műanyag. A lemezeket csavarok és pattintós fülek fogják össze.',
        how: 'Az acéllemezt tekercsből egyengetik, kivágják, a szellőzőréseket kistancolják, majd hajlítógéppel U alakúra hajtják. Festés (porszórás) után a burkolat a gyártósor végén kerül fel, csavarokkal.',
        fact: 'A burkolat csavarjai gyakran különleges fejűek, hogy ne lehessen otthon egyszerűen kinyitni – a sütő belseje nem laikusnak való.'
      },
      {
        id: 'suto', z: 1, name: 'Sütőtér (fémdoboz)', svg: suto, explode: [-10, 0], badge: P(6, 12, 30), en: 'oven cavity',
        terms: ['fizika-bsc/allohullam', 'fizika-bsc/em-hullam'],
        what: 'Az a fémdoboz, amelybe az ételt teszed. A **fémfalak visszaverik** a mikrohullámot, így az ide-oda pattog a térben, amíg az étel el nem nyeli. A doboz az ajtóval együtt egy zárt **Faraday-kalitkát** alkot. A visszaverődő hullámokból **állóhullám** alakul ki: vannak helyek, ahol erős a tér, és vannak, ahol szinte nulla.',
        madeOf: 'Festett vagy zománcozott **acéllemez**, néha rozsdamentes acél. Belül könnyen tisztítható, hőálló bevonat. A tetején vagy oldalán egy nyílás, amelyet egy **csillámlemez** (mikrohullámot átengedő ásványi lap) takar: ezen jön be a hullám.',
        how: 'A sütőteret lemezekből hajlítják és **ponthegesztéssel** illesztik össze, hogy a varratok mentén se szivárogjon a mikrohullám. Utána festik vagy zománcozzák, és ráhegesztik a hullámvezetőt és a tartókonzolokat.',
        uni: 'A sütőtér egy **többmódusú üregrezonátor**. Egy a × b × d méretű téglatestben a rezonáns frekvenciák `f = (c/2)·√((m/a)² + (n/b)² + (p/d)²)`; egy kb. 30 cm-es üregben 2,45 GHz körül sok módus gerjed egyszerre, ezek szuperpozíciója adja a forró és hideg foltok mintázatát. A foltok távolsága nagyságrendileg a félhullámhossz, kb. 6 cm.',
        fact: 'Egy csokoládétábla a forgótányér kivételével megolvasztva megmutatja a forró foltokat; a foltok távolságából és a 2,45 GHz-ből még a fénysebesség is megbecsülhető (c ≈ 2 · távolság · f).'
      },
      {
        id: 'ajto', z: 3, name: 'Ajtó fémhálóval (Faraday-kalitka)', svg: ajto, explode: [-26, 22], badge: P(0, 14, -17), en: 'door with perforated metal screen (Faraday cage)',
        terms: ['fizika-bsc/gauss-torveny', 'fizika-bsc/em-hullam'],
        what: 'Az ajtó üvegén át látod az ételt, de a mikrohullám nem jut ki rajta. Ezt az üveg mögötti **perforált fémlemez** (fémháló) intézi: a lyukai csak **1–2 mm-esek**, a mikrohullám hullámhossza viszont kb. **12 cm**, ezért a hullám nem „fér át” rajtuk, a látható fény (hullámhossza kevesebb mint egy ezred milliméter) viszont igen. A fém sütőtérrel együtt ez egy **Faraday-kalitka**. Az ajtó kerete mentén egy ún. **fojtóhorony** akadályozza meg, hogy a résen szivárogjon a hullám.',
        madeOf: 'Edzett **üveg** vagy műanyag lap kívül, mögötte **perforált acél- vagy alumíniumlemez**, a keret acél, a fojtóhornyot műanyag takarósáv fedi. Zsanérok, reteszkampók.',
        how: 'A perforált lemezt nagy pontosságú stancolással lyukasztják ki, majd az üveggel és a kerettel együtt rétegesen összeszerelik. A gyártás végén minden sütő ajtaja körül mérik a **szivárgást**: a nemzetközi szabvány szerint 5 cm-re a felülettől legfeljebb 5 mW/cm² lehet a teljesítménysűrűség (a gyakorlatban ennek töredéke).',
        uni: 'Egy d átmérőjű kör alakú nyílás olyan **hullámvezetőként** viselkedik, amelynek határfrekvenciája `f_c ≈ 1,841·c / (π·d)` (TE₁₁ módus); 2 mm-es lyuknál ez kb. 88 GHz. A 2,45 GHz-es hullám ennél sokkal kisebb frekvenciájú, ezért a lyukban **exponenciálisan lecseng** (evaneszcens tér), és a lemez vastagsága mentén gyakorlatilag kioltódik. A fojtóhorony egy negyedhullámhossznyi (≈ 3 cm) üreg: a résnél a hullám számára „rövidzárat” mutat, így fémes érintkezés nélkül is tömít.',
        fact: 'A mobiltelefon jele (szintén GHz-es tartomány) a csukott mikróba tett telefonnál gyakran gyengébb lesz, vagy el is vész: ez a Faraday-kalitka hatása.'
      },
      {
        id: 'retesz', z: 4, name: 'Ajtóreteszek és biztonsági kapcsolók', svg: retesz, explode: [-18, 16], badge: P(3.6, 13, -31), en: 'door latches and interlock switches',
        lesson: 'villanyszereles/biztonsag',
        what: 'Az ajtón lévő **két kampó** becsukáskor a keret nyílásaiba csúszik, és ott **biztonsági mikrokapcsolókat** nyom meg. A sütő csak akkor kapcsolja be a magnetront, ha **mindegyik kapcsoló** jelzi, hogy az ajtó zárva van. Ha menet közben kinyitod az ajtót, azonnal leáll. Általában **több kapcsoló** van egymás után kötve, és egy ún. **figyelőkapcsoló** is, amely hibás kapcsoló esetén szándékosan kiégeti a biztosítékot, hogy a sütő nyitott ajtónál semmiképp ne működhessen.',
        madeOf: 'Műanyag vagy fém **kampók** és rugók az ajtón; a keretben műanyag reteszház, benne kis **mikrokapcsolók** (rugós érintkezők műanyag tokban).',
        how: 'A kampókat fröccsöntik, a mikrokapcsolókat tömeggyártásban készítik, és a reteszházba pattintják. Összeszereléskor és a végellenőrzésen ellenőrzik, hogy a kapcsolók a megfelelő sorrendben kapcsolnak-e.',
        fact: 'A biztonsági kapcsolók miatt nyitott ajtónál nem keletkezik mikrohullám – ezért nem kell félni, ha a sütő ajtaját időzítés közben kinyitod.'
      },
      {
        id: 'tanyer', z: 2, name: 'Forgótányér és meghajtása', svg: tanyer, explode: [0, 0], badge: P(17, 4, 12), en: 'turntable and drive coupler',
        what: 'Az üvegtányér egy **görgős gyűrűn** fekszik, közepén egy csillag alakú csatlakozó kapcsolja a padló alatti kis **motorhoz**, amely percenként néhány fordulatot tesz. Mivel a sütőtérben **állóhullám** alakul ki forró és hideg foltokkal, a forgás minden ételrészt átvisz a forró pontokon, így egyenletesebb lesz a melegítés. Egyes sütőkben forgótányér helyett a tér tetején egy forgó fém **hullámkeverő** (lapátkerék) kavarja meg a hullámokat.',
        madeOf: 'Hőálló **üveg** tányér, műanyag görgős gyűrű, a motor egy kis **szinkronmotor** fogaskerék-áttétellel (hálózati frekvenciához szinkronizált, ezért egyenletes fordulatú).',
        how: 'A tányért üvegből préselik és edzik, a görgőgyűrűt és a csatlakozót fröccsöntik. A motor a sütőtér padlója alá kerül, a tengelye egy kis nyíláson nyúlik fel.',
        fact: 'A forgótányért először a Sharp vezette be az 1960-as években; a tányér ma is az egyik legegyszerűbb, mégis leghatékonyabb trükk az egyenletes melegítéshez.'
      },
      {
        id: 'hullamvezeto', z: 3, name: 'Hullámvezető', svg: HV, explode: [-34, -86], badge: P(24, 28, 17), en: 'waveguide',
        terms: ['fizika-bsc/em-hullam'],
        lesson: 'fizika/hullamok-feny',
        what: 'Egy téglalap keresztmetszetű **fémcsatorna**, amely a magnetrontól a sütőtérbe vezeti a mikrohullámot. A hullám a fémfalakról visszaverődve halad benne, mint a víz egy csőben. A sütőtér felőli végén egy **csillámlemez** zárja le: ez átengedi a mikrohullámot, de nem engedi, hogy zsír vagy ételfröccs jusson a magnetronhoz.',
        madeOf: 'Hajlított, ponthegesztett **acél- vagy alumíniumlemez**; a csatolónyílást csillám (természetes ásvány) vagy hőálló műanyag lap takarja.',
        how: 'A lemezt kivágják, csatornává hajlítják, és ponthegesztéssel a sütőtér falára vagy tetejére erősítik. A méreteit a frekvenciához tervezik: a csatorna szélessége a hullámhossz kb. felénél nagyobb kell legyen, különben a hullám nem halad át.',
        uni: 'Téglalap keresztmetszetű hullámvezetőben az alap **TE₁₀ módus** határfrekvenciája `f_c = c / (2a)`, ahol a a szélesebb oldal. 2,45 GHz-hez tipikusan a ≈ 7–9 cm, így f_c ≈ 1,7–2,1 GHz: a 2,45 GHz-es hullám terjed, de a második módus még nem. A vezetett hullámhossz `λ_g = λ₀ / √(1 − (f_c/f)²)` nagyobb a szabadtéri 12,2 cm-nél.',
        fact: 'A csillámlemez pici, olcsó alkatrész, de ha elszennyeződik és megég, szikrázást okozhat – ezért fontos a sütőtér tisztán tartása.'
      },
      {
        id: 'magnetron', z: 4, name: 'Magnetron', svg: mag, explode: [-62, -54], badge: P(41, 25, 14), en: 'cavity magnetron',
        terms: ['fizika-bsc/lorentz-ero', 'fizika-bsc/em-hullam'],
        what: 'A mikrohullám forrása, egy különleges **elektroncső**. Középen egy izzó **katód** elektronokat bocsát ki, ezeket a több ezer voltos feszültség a körülötte lévő rézhenger (anód) felé gyorsítaná, de az erős **mágnesek** tere görbe pályára kényszeríti őket. Az elektronok körbe-körbe száguldanak az anód kis **üregei** mellett, és közben azokat rezgésbe hozzák – mint amikor egy üveg szájába fújva hang keletkezik. Ez a rezgés a **2,45 GHz-es mikrohullám**, amelyet egy kis antenna a hullámvezetőbe sugároz. A rajta lévő **bordákat** a ventilátor hűti.',
        madeOf: '**Réz** anódtömb a rezonátorüregekkel, **tóriumos volfrám** izzókatód, két erős **ferritmágnes** gyűrű, **alumínium** hűtőbordák, vákuumzáró **kerámia**szigetelők. Belül légüres tér (vákuum) van.',
        how: 'Az anódtömböt rézből nagy pontossággal megmunkálják (az üregek mérete határozza meg a frekvenciát), beszerelik a katódot, az egészet kerámiával és fémmel **vákuumzáróan** összeforrasztják, majd kiszivattyúzzák belőle a levegőt. Utána felkerülnek a mágnesek, a hűtőbordák és a szűrő-kivezetések.',
        uni: 'Az elektronokra a keresztezett tér miatt `F = q·(E + v × B)` **Lorentz-erő** hat: ha B elég nagy (a **Hull-féle határ** felett), az elektronok nem érik el az anódot, hanem az anód körül ciklois-szerű pályán sodródnak (`v_d = E/B`). Az üregrezonátorok terével szinkronban mozgó elektroncsomók („küllők”) energiát adnak át a térnek (**π-módus**). Egy háztartási magnetron anódfeszültsége kb. 4 kV, hatásfoka kb. 60–70%: 1,1 kW felvett teljesítményből kb. 700 W mikrohullám lesz.',
        fact: 'A üreges magnetront 1940-ben a birminghami egyetemen John Randall és Harry Boot fejlesztette ki radarokhoz – a mikrohullámú sütő tehát a második világháborús radartechnikából született.'
      },
      {
        id: 'ventilator', z: 3, name: 'Hűtőventilátor', svg: vent, explode: [26, -58], badge: P(46, 25, 31), en: 'cooling fan',
        what: 'A magnetron működés közben erősen melegszik (a felvett energia kb. harmada hővé válik), ezért egy **ventilátor** folyamatosan levegőt fúj a hűtőbordáin keresztül. A levegő egy része a sütőtéren is átáramlik, és a páradús levegőt a szellőzőréseken kifújja – ezért jön ki meleg levegő a mikró oldalán vagy hátulján.',
        madeOf: 'Műanyag **lapátkerék**, kis **árnyékolt pólusú villanymotor** (egyszerű, olcsó és megbízható váltakozó áramú motor), fém tartókeret.',
        how: 'A lapátkereket fröccsöntik, a motor tekercsét gépi tekercselik, majd a keretbe szerelik, és a gépház hátsó falára csavarozzák úgy, hogy a légáram a magnetronra irányuljon.',
        fact: 'Ha a ventilátor elakad, a magnetron túlmelegedhet; ezért a magnetronon egy hőkapcsoló (termosztát) is van, amely ilyenkor lekapcsolja a sütőt.'
      },
      {
        id: 'trafo', z: 2, name: 'Nagyfeszültségű transzformátor', svg: trafo, explode: [44, 58], badge: P(40, 10.3, 22), en: 'high-voltage transformer',
        terms: ['villamosmernoki/transzformator', 'fizika-bsc/faraday-indukcio'],
        what: 'A legnehezebb alkatrész. A hálózati 230 V-ot kb. **2000 V** körüli váltakozó feszültséggé alakítja (a pontos érték típusonként eltér), és egy külön kis tekercsén néhány voltot ad a magnetron izzókatódjának fűtésére. Az átalakítás az **elektromágneses indukción** alapul: a primer tekercs váltakozó árama a vasmagban változó mágneses teret kelt, ez pedig a sokkal több menetes szekunder tekercsben nagyobb feszültséget indukál.',
        madeOf: 'Vékony, egymástól szigetelt **szilíciumacél lemezekből** rakott vasmag (a lemezelés csökkenti az örvényáram-veszteséget), **lakkszigetelt rézhuzal** (vagy alumínium) tekercsek. A nagyfeszültségű tekercs egyik vége a házra van kötve.',
        how: 'A vaslemezeket kistancolják, és E és I alakú darabokból rakják össze; a tekercseket gépen csévélik, behelyezik, majd a lemezeket összehegesztik vagy szegecselik, és az egészet **szigetelőlakkba** mártják. Végül nagyfeszültségű szigetelési próbán esik át.',
        uni: 'Ideális transzformátorra `U₂/U₁ = N₂/N₁`. A mikrós transzformátor ún. **szórt mezős** (mágneses söntös) kivitel: a primer és a szekunder tekercs között egy vaslemezköteg (sönt) van, ami nagy szórási induktivitást ad. Ez a feszültségkétszerező kondenzátorával soros rezonanciakört alkot, így **áramkorlátozó** és részben feszültségstabilizáló hatású – a magnetron árama közel állandó marad a hálózati feszültség ingadozásakor is.',
        fact: 'Egy mikrós transzformátor több kilogrammot nyom – a sütő tömegének jelentős része ez az egy alkatrész.'
      },
      {
        id: 'kondenzator', z: 4, name: '⚠ Nagyfeszültségű kondenzátor és dióda', svg: cap, explode: [4, 84], badge: P(45.6, 6.2, 33), en: 'high-voltage capacitor and diode (voltage doubler)',
        terms: ['fizika-bsc/kondenzator', 'elektronika/egyeniranyito', 'villamosmernoki/erintesvedelem'],
        lesson: 'villanyszereles/biztonsag',
        what: '⚠ **A sütő legveszélyesebb alkatrésze!** A kondenzátor és a nagyfeszültségű **dióda** a transzformátorral együtt egy **feszültségkétszerező** kapcsolást alkot: a kondenzátor az egyik félperiódusban feltöltődik, a másikban hozzáadódik a transzformátor feszültségéhez, így a magnetron kb. **4000 V** körüli, egyirányú (lüktető) feszültséget kap. A kondenzátor **akkor is megtarthatja a töltését, amikor a sütő ki van kapcsolva vagy ki van húzva a konnektorból** – egy érintés **halálos áramütést** okozhat. Ezért: **a mikrót soha ne szedd szét**, javítását bízd szakemberre!',
        madeOf: 'Fém (alumínium) házban polipropilén fóliával szigetelt **fóliakondenzátor**, olajjal töltve; benne egy **kisütőellenállás**, amely elvileg kisüti kikapcsolás után – de ez meghibásodhat, ezért nem szabad rá hagyatkozni. A dióda sok sorba kötött szilícium-átmenet egyetlen tokban.',
        how: 'A fémezett fóliát feltekercselik, a tekercset a házba helyezik, olajjal és gyantával töltik, majd lezárják és a kivezetéseket kiszigetelik. Minden darabot a névleges feszültségnél jóval nagyobb **próbafeszültséggel** tesztelnek.',
        uni: 'Egy jellemző érték C ≈ 1 µF, 2,1 kV váltakozó (AC) névleges feszültség. A tárolt energia `W = ½·C·U²`: 1 µF-on 2,8 kV-tal (az AC csúcsértéke) kb. **4 J** – ez szívkamrafibrillációt okozhat, hiszen a nagy feszültség miatt jelentős áram folyik a testen át. A feszültségkétszerező (Villard-kapcsolás) kimenete a transzformátor csúcsfeszültségének kb. kétszerese. A kisütőellenállás (≈ 10 MΩ) időállandója `τ = R·C ≈ 10 s`, de ha az ellenállás megszakad, a töltés napokig megmaradhat. Szakszerű kisütés csak szigetelt eszközzel, a gyártói utasítás szerint történhet.',
        fact: 'Balesetvizsgálati jelentések szerint már történt halálos áramütés olyan mikró javítása közben, amely nem is volt a konnektorhoz csatlakoztatva – a kondenzátorban maradt töltés okozta.'
      },
      {
        id: 'vezerlo', z: 5, name: 'Vezérlőpanel és elektronika', svg: vez, explode: [-30, 70], badge: P(41, 8, 0), en: 'control panel and control board',
        what: 'Itt állítod be az időt és a teljesítményt. A gombok mögötti **vezérlő elektronika** (egy kis mikrovezérlő) kezeli az órát és a kijelzőt, és egy **relével** kapcsolja a transzformátort. A „kisebb teljesítmény” a legtöbb sütőben valójában **ki-be kapcsolgatás**: például 50%-on a magnetron néhány másodpercig teljes erővel működik, majd ugyanannyit szünetel. Az inverteres sütők valóban csökkentett teljesítménnyel járatják a magnetront.',
        madeOf: '**Nyomtatott áramköri lap** (üvegszálas epoxi + rézvezetékek) mikrovezérlővel, kijelzővel, relékkel; elöl műanyag **fóliás billentyűzet** vagy gombok.',
        how: 'A nyák-lapot automata beültetőgépek szerelik, majd forrasztókemencében forrasztják. A billentyűzetfóliát szitanyomással készítik. A végén a panelt a homlokrészbe szerelik, és szalagkábellel csatlakoztatják.',
        fact: 'A mikró órája a kijelzőn sokszor a hálózati frekvenciát (50 Hz) számolja – ezért pontos hosszú távon is, mert az áramszolgáltató ügyel a frekvencia pontosságára.'
      }
    ],
    uni: {
      text: 'A mikrohullámú melegítés fő mechanizmusa a **dielektromos veszteség**: a poláros vízmolekulák a váltakozó elektromos tér irányába fordulnának, de a környező molekulák „fékezik” őket, és a ráfordított munka hővé alakul. Az elnyelt teljesítmény térfogategységenként\n\n`p = 2π·f·ε₀·ε″·E²`\n\nahol ε″ a komplex permittivitás képzetes része (veszteségi tényező). Víznél 2,45 GHz-en ε′ ≈ 78, ε″ ≈ 10 (szobahőmérsékleten); a jég ε″-je sokkal kisebb, ezért a fagyott étel lassan és foltosan olvad. A **behatolási mélység** (ahol a teljesítmény 1/e-ed részére csökken) víztartalmú ételekben kb. 1–2 cm: a mikró tehát **nem „belülről”** melegít, hanem a külső pár centiméterben, a belseje hővezetéssel melegszik.\n\nA 2,45 GHz nem a víz „rezonanciafrekvenciája” – a víz dielektromos relaxációs csúcsa kb. 20 GHz-nél van. Az iparilag engedélyezett (ISM) frekvenciasávok közül azért ezt választották, mert itt kedvező a kompromisszum az elnyelés és a behatolási mélység között, és olcsó, hatékony magnetron készíthető hozzá.',
      terms: ['fizika-bsc/em-hullam', 'fizika-bsc/allohullam', 'fizika-bsc/lorentz-ero', 'fizika-bsc/kondenzator', 'villamosmernoki/transzformator', 'elektronika/egyeniranyito']
    },
    steps: [
      { icon: '🔩', title: '1. Lemezalkatrészek', text: 'Acéllemezből kivágják és hajlítják a **ház**, a **sütőtér** és a **hullámvezető** darabjait; a szellőzőréseket kistancolják. A sütőtér falait **ponthegesztéssel** illesztik össze, hogy sehol ne legyen rés, amelyen a mikrohullám kijuthatna.', parts: ['haz', 'suto', 'hullamvezeto'] },
      { icon: '🎨', title: '2. Bevonat és hullámvezető', text: 'A sütőteret festik vagy zománcozzák, ráhegesztik a **hullámvezetőt**, a csatolónyílásra felkerül a **csillámlemez**.', parts: ['suto', 'hullamvezeto'] },
      { icon: '🧲', title: '3. A magnetron gyártása', text: 'A rézből készült anódtömbbe beépítik a katódot, vákuumzáróan lezárják és kiszivattyúzzák; felkerülnek a **mágnesek** és a **hűtőbordák**. Ez a legigényesebb lépés, sok gyártó kész magnetront vásárol erre szakosodott cégektől.', parts: ['magnetron'] },
      { icon: '⚡', title: '4. Nagyfeszültségű egység', text: 'Az alaplemezre kerül a **transzformátor**, a **kondenzátor** és a **dióda**; a nagyfeszültségű vezetékeket kettős szigeteléssel vezetik a magnetronhoz.', parts: ['trafo', 'kondenzator', 'magnetron'] },
      { icon: '🌀', title: '5. Hűtés és forgótányér', text: 'Beszerelik a **hűtőventilátort** a magnetron mögé, a sütőtér alá a tányérforgató **motort**, és befűzik a kábelkötegeket.', parts: ['ventilator', 'tanyer'] },
      { icon: '🚪', title: '6. Ajtó és reteszek', text: 'Felkerül az **ajtó** a perforált fémlemezzel és üveggel, a keretbe a **retesz** a **biztonsági kapcsolókkal**. A zsanérokat úgy állítják be, hogy az ajtó pontosan feküdjön fel a fojtóhoronyra.', parts: ['ajto', 'retesz'] },
      { icon: '🎛️', title: '7. Vezérlés és burkolat', text: 'Beépítik a **vezérlőpanelt** a kijelzővel és a gombokkal, majd ráhelyezik és lecsavarozzák a **burkolatot**.', parts: ['vezerlo', 'haz'] },
      { icon: '📏', title: '8. Végellenőrzés', text: 'Minden kész sütőn mérik a **földelés** folytonosságát és a szigetelést, egy pohár vízzel ellenőrzik a melegítési teljesítményt, és az ajtó körül érzékelővel mérik a **mikrohullám-szivárgást**. Csak az kerül dobozba, amelyik minden próbán átment.', parts: ['ajto', 'haz', 'vezerlo'] }
    ],
    history: [
      { year: '1940', text: 'A birminghami egyetemen **John Randall** és **Harry Boot** megépíti az **üreges magnetront**, amely sokkal erősebb mikrohullámot állít elő, mint a korábbi eszközök. A szövetséges radarok kulcsalkatrésze lesz.' },
      { year: '1945', text: 'Az amerikai Raytheon cég mérnöke, **Percy Spencer** a magnetronok mellett dolgozva észreveszi, hogy a zsebében lévő csokoládé megolvadt. Pattogatott kukoricával és tojással kísérletezik, és a Raytheon **1945. október 8-án** szabadalmat kér a mikrohullámú főzésre.' },
      { year: '1947', text: 'Megjelenik az első kereskedelmi mikrohullámú sütő, a **Radarange**: közel embermagasságú, több száz kilogrammos, vízhűtéses gép, éttermeknek és hajókra.' },
      { year: '1955', text: 'A **Tappan** cég piacra dobja az első, otthoni használatra szánt mikrohullámú sütőt – falba építhető, és nagyon drága.' },
      { year: '1960-as évek', text: 'A japán **Sharp** gyártja az első forgótányéros mikrohullámú sütőt, amely egyenletesebben melegít.' },
      { year: '1967', text: 'A Raytheonhoz tartozó **Amana** bemutatja az első asztali, háztartási konnektorról működő mikrót, kb. 500 dolláros áron. Innentől indul a tömeges elterjedés.' },
      { year: '1970–1980-as évek', text: 'Az olcsóbb japán és koreai magnetronoknak köszönhetően a mikrohullámú sütő az amerikai, majd az európai háztartások jelentős részében megjelenik. Megszületik a „mikrós étel” iparág.' },
      { year: '2000-es évek', text: 'Elterjednek a **grilles** és **hőlégkeveréses** kombinált mikrók, valamint az **inverteres** tápegységek, amelyek valóban csökkentett teljesítménnyel járatják a magnetront.' },
      { year: '2010-es évek', text: 'Megjelennek a **félvezetős** (szilárdtest) mikrohullámú generátorok: a magnetront tranzisztoros erősítők váltják ki, amelyek frekvenciája és fázisa szabályozható. Egyelőre drágák, főleg ipari és prémium készülékekben használják őket.' }
    ],
    quiz: [
      { q: 'Miért nem jut ki a mikrohullám az ajtó üvegén át, ha a fényt mégis átengedi?', options: ['A fémháló lyukai jóval kisebbek a kb. 12 cm-es hullámhossznál', 'Az üveg teljesen elnyeli a mikrohullámot, a fényt nem', 'A mikrohullám nem tud egyenes vonalban haladni az üvegen át, ezért visszaverődik', 'Az ajtót mágnes zárja, és ez taszítja vissza a hullámot'], answer: 0, explain: 'A perforált fémlemez Faraday-kalitkaként viselkedik: az 1–2 mm-es lyukakon a 12 cm hullámhosszú mikrohullám nem jut át, a látható fény hullámhossza viszont ezerszer kisebb a lyukaknál.' },
      { q: 'Milyen frekvenciájú hullámmal működnek a háztartási mikrohullámú sütők?', options: ['Kb. 2,45 GHz', 'Kb. 50 Hz', 'Kb. 2,45 MHz', 'Kb. 600 THz'], answer: 0, explain: 'A háztartási sütők az ISM-sávban, kb. 2,45 GHz-en működnek; a hullámhossz így c/f ≈ 12,2 cm.' },
      { q: 'Miért veszélyes egy kihúzott mikrohullámú sütőt szétszedni?', options: ['A nagyfeszültségű kondenzátor kikapcsolás után is halálos töltést tárolhat', 'Mert a magnetronban radioaktív anyag van, ami sugárzást bocsát ki', 'Mert a forgótányér motorja hirtelen elindulhat, és megsértheti a kezedet', 'Mert a sütőtérben még kikapcsolás után is mikrohullám marad bezárva, ami megéget'], answer: 0, explain: 'A kondenzátor több ezer voltos töltést tarthat meg, és a kisütőellenállása is meghibásodhat. Ezért a mikrót soha ne szedd szét – szakember javítsa!' },
      { q: 'Mi a feladata a forgótányérnak?', options: ['A forró és hideg foltokon átvive egyenletesebben melegíti az ételt', 'Ez állítja elő a mikrohullámot, a magnetron csak a vezérlést végzi', 'Ez hűti a magnetront: forgás közben levegőt fúj a sütőtér alá', 'Ez zárja az ajtót, amíg a sütő működik'], answer: 0, explain: 'A visszaverődő hullámokból állóhullám alakul ki erősebb és gyengébb terű helyekkel; a forgás átlagolja a melegítést.' },
      { q: 'Mi történik, ha egy működő mikrohullámú sütő ajtaját kinyitják?', options: ['A biztonsági kapcsolók azonnal leállítják a magnetront', 'A mikrohullám kiáramlik a konyhába, amíg le nem jár az idő', 'Az ajtó nem nyitható, amíg le nem jár az idő', 'Csak a forgótányér áll meg, a magnetron tovább működik'], answer: 0, explain: 'Az ajtó reteszkampói biztonsági mikrokapcsolókat működtetnek; ha bármelyik nyit, a magnetron tápellátása megszakad.' }
    ]
  });
})();
