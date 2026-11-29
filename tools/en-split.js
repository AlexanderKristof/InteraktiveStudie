#!/usr/bin/env node
/* 🌍 ⚡ Szótár-darabolás: lang/<nyelv>.js → lang/<nyelv>/mag.js + lang/<nyelv>/<fájl útvonala> (GENERÁLT fájlok – kézzel ne szerkeszd).
 *
 * Az egyetlen forrás továbbra is a lang/en.js (azt szerkesztjük, abba kerül minden új kulcs); ha egy tartalomcsomag
 * (data/en/…) is felvesz felületi kulcsot (STUDIE.addLang), az is bekerül ide. A teljes szótár ~1,4 MB,
 * ezért a böngésző nem azt tölti be, hanem:
 *   - lang/en/mag.js: a „mag” – azok a kulcsok, amelyek a nem lusta fájlokban (index.html, js/app.js, js/core.js,
 *     data/kezdolap.js … – minden sima <script src> sor) szerepelnek, plusz amit sehol nem találunk (biztonsági háló).
 *     A js/i18n.js ezt tölti be szinkron módon, így a kezdőlap, a menü és a felület azonnal angol, villanás nélkül;
 *   - lang/en/<src>: egy-egy lusta fájl (data-lazy sor, pl. js/widgets.js → lang/en/js/widgets.js) CSAK általa használt
 *     kulcsai. A js/lazy.js közvetlenül a fájl előtt tölti be (a modullal együtt, a mélylinkek részbetöltésekor is).
 *     Ha egy kulcs több lusta fájlban is szerepel, mindegyik darabjába bekerül.
 * Hogy egy kulcs melyik fájlé: a fájlok szövegliteráljai (az összefűzött 'a' + 'b' alak is), a HTML-darabok címkék közötti
 * szövegrészei és a placeholder / title / aria-label / alt értékek közt keressük – ugyanígy keres a js/i18n.js is.
 * Az egyfájlos angol változat (tools/build-single.js) továbbra is a teljes lang/en.js-t ágyazza be.
 * A tools/check.js magától futtatja (mint a tools/kezdolap.js-t).
 *
 * Használat:  node tools/en-split.js         Modulként: require('./en-split').update() → a megváltozott fájlok száma */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const MARK = '/* ⚡ GENERÁLT FÁJL (tools/en-split.js)';

function entriesOf(html) {
  return [...html.matchAll(/<script (src|data-lazy="([^"]*)" data-src)="([^"]+)"><\/script>/g)].map(m => ({ src: m[3], lazy: m[2] != null }));
}

/* ---------- JS szövegliterálok (egyszerű, ES5-höz elég tokenizáló) ---------- */
function literals(src) {
  const out = [];
  let i = 0, prev = '', chain = null;
  const n = src.length;
  const isRegexStart = p => p === '' || /^[(,=:[!&|?{};+\-*%<>~^]$/.test(p) || p === 'return' || p === 'typeof' || p === 'case';
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { const j = src.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1, v = '';
      while (j < n && src[j] !== c) {
        if (src[j] === '\\') {
          const e = src[j + 1];
          if (e === 'n') v += '\n'; else if (e === 't') v += '\t'; else if (e === 'r') v += '\r';
          else if (e === 'u') {
            if (src[j + 2] === '{') { const k = src.indexOf('}', j); v += String.fromCodePoint(parseInt(src.slice(j + 3, k), 16)); j = k + 1; continue; }
            v += String.fromCharCode(parseInt(src.substr(j + 2, 4), 16)); j += 6; continue;
          } else if (e === 'x') { v += String.fromCharCode(parseInt(src.substr(j + 2, 2), 16)); j += 4; continue; }
          else if (e === '\n') { /* sorfolytatás */ } else v += e;
          j += 2; continue;
        }
        if (c !== '`' && src[j] === '\n') break;
        v += src[j]; j++;
      }
      out.push(v);
      if (prev === '+' && chain != null) { chain += v; out.push(chain); } else chain = v;
      prev = 'str'; i = j + 1; continue;
    }
    if (c === '/' && isRegexStart(prev)) {
      let j = i + 1, cls = false;
      while (j < n && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; j++; }
      i = j + 1; prev = 'id'; chain = null; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[A-Za-z_$0-9]/.test(c)) { let j = i; while (j < n && /[A-Za-z_$0-9]/.test(src[j])) j++; const w = src.slice(i, j); prev = (w === 'return' || w === 'typeof' || w === 'case') ? w : 'id'; chain = null; i = j; continue; }
    if (c === '+' && prev === 'str') { prev = '+'; i++; continue; }
    if (c === ')' || c === ']') prev = 'id'; else prev = c;
    chain = null; i++;
  }
  return out;
}
/* egy szöveg és a js/i18n.js által külön is keresett darabjai */
function addPieces(set, v) {
  set.add(v); set.add(v.trim());
  v.replace(/(<[^>]*>?)|([^<]+)/g, (m, tag, txt) => {
    if (tag) tag.replace(/(placeholder|title|aria-label|alt)="([^"]*)"/g, (m2, a, x) => { set.add(x.trim()); return m2; });
    else {
      set.add(txt.trim());
      /* egy címke vége az előző literálban volt (pl. '…/nyomtat">🖨️ Nyomtatás'): a '>' utáni rész is darab */
      if (txt.indexOf('>') >= 0) txt.split('>').forEach(x => set.add(x.trim()));
    }
    return m;
  });
}
function htmlPieces(html) {
  const set = new Set();
  html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/>([^<]+)</g, (m, t) => { set.add(t.trim().replace(/\s+/g, ' ')); set.add(t.trim()); return m; })
    .replace(/(placeholder|title|aria-label|alt|content)="([^"]*)"/g, (m, a, v) => { set.add(v.trim()); return m; });
  return set;
}

/* a szótár: lang/<nyelv>.js, plusz a tartalomcsomagokban (data/<nyelv>/…) esetleg felvett felületi kulcsok (S.addLang) –
 * azok különben csak a csomaggal, lustán érkeznének (pl. a kezdőlapon vagy egy mélylinken magyar villanás) */
function readDict(lang, html) {
  const d = {};
  const addLang = (c, m) => { if (c === lang && m && typeof m === 'object') Object.keys(m).forEach(k => { d[k] = m[k]; }); };
  const ctx = { STUDIE: { addLang } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'lang', lang + '.js'), 'utf8'), ctx, { filename: 'lang/' + lang + '.js' });
  const noop = function () {};
  const S = new Proxy({ addLang }, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
  entriesOf(html).map(e => e.src).filter(src => src.indexOf('data/' + lang + '/') === 0 && fs.existsSync(path.join(root, src))).forEach(src => {
    const c2 = { STUDIE: S, console: { log: noop, warn: noop, error: noop } }; c2.window = c2;
    try { vm.runInNewContext(fs.readFileSync(path.join(root, src), 'utf8'), c2, { filename: src }); } catch (e) { /* a tools/check.js jelzi */ }
  });
  return d;
}
function dictJs(lang, map) {
  return 'STUDIE.addLang(\'' + lang + '\', {\n' + Object.keys(map).map(k => JSON.stringify(k) + ': ' + JSON.stringify(map[k])).join(',\n') + '\n});\n';
}

function generate(lang) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const entries = entriesOf(html).filter(e => !/^data\/[a-z]{2}\//.test(e.src) && fs.existsSync(path.join(root, e.src)));
  const files = entries.map(e => {
    const src = fs.readFileSync(path.join(root, e.src), 'utf8'), set = new Set();
    literals(src).forEach(v => addPieces(set, v));
    return { src: e.src, lazy: e.lazy, set, text: src };
  });
  files.unshift({ src: 'index.html', lazy: false, set: htmlPieces(html), text: html });
  const d = readDict(lang, html);
  const core = {}, chunks = {};
  Object.keys(d).forEach(k => {
    const t = k.trim();
    let w = files.filter(f => f.set.has(k) || f.set.has(t));
    if (!w.length && t.length > 2) w = files.filter(f => f.text.indexOf(t) >= 0); /* tartalékként: bárhol a forrásban */
    if (!w.length || w.some(f => !f.lazy)) { core[k] = d[k]; return; }
    w.forEach(f => { (chunks[f.src] = chunks[f.src] || {})[k] = d[k]; });
  });
  const out = {};
  const list = Object.keys(chunks).sort((a, b) => entries.findIndex(e => e.src === a) - entries.findIndex(e => e.src === b));
  const head = what => MARK + ' – ne szerkeszd kézzel! Forrás: lang/' + lang + '.js. ' + what + ' */\n';
  out['mag.js'] = head('A „mag” szótár: a kezdőlap és a felület kulcsai (a js/i18n.js tölti be); a modulok darabjait a js/lazy.js a modullal együtt.') +
    dictJs(lang, core) + 'STUDIE.langChunks = STUDIE.langChunks || {};\nSTUDIE.langChunks[\'' + lang + '\'] = ' + JSON.stringify(list) + ';\n';
  list.forEach(src => { out[src] = head('A(z) ' + src + ' szótárdarabja (a js/lazy.js közvetlenül a fájl előtt tölti be).') + dictJs(lang, chunks[src]); });
  return { out, stats: { keys: Object.keys(d).length, core: Object.keys(core).length, chunks: list.length } };
}

function langs() {
  const dir = path.join(root, 'lang');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^[a-z]{2}\.js$/.test(f)).map(f => f.slice(0, 2)) : [];
}
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
}
function update() {
  let changed = 0;
  langs().forEach(lang => {
    const { out } = generate(lang);
    const base = path.join(root, 'lang', lang);
    Object.keys(out).forEach(rel => {
      const file = path.join(base, rel);
      const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
      if (prev === out[rel]) return;
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, out[rel]); changed++;
    });
    /* elavult darabok törlése (csak a saját, generált fájljaink) */
    walk(base).forEach(file => {
      const rel = path.relative(base, file).split(path.sep).join('/');
      if (out[rel] || !/\.js$/.test(file)) return;
      if (fs.readFileSync(file, 'utf8').indexOf(MARK) === 0) { fs.unlinkSync(file); changed++; }
    });
  });
  return changed;
}

module.exports = { generate, update, literals };
if (require.main === module) {
  const n = update();
  langs().forEach(lang => {
    const { stats } = generate(lang);
    const kb = f => Math.round(fs.statSync(path.join(root, 'lang', lang, f)).size / 1024);
    console.log((n ? 'Frissítve' : 'Változatlan') + ': lang/' + lang + '/ – ' + stats.keys + ' kulcs, mag: ' + stats.core + ' (' + kb('mag.js') + ' KB), ' + stats.chunks + ' modul-darab');
  });
}
