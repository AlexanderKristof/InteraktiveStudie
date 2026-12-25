#!/usr/bin/env node
/* 🖼️ Képes szókártyák – ellenőrzés és index.
 * Beolvassa a data/szokartya/<téma>.js fájlokat (STUDIE.addSzokartya({...})), ellenőrzi őket, és megírja a
 * data/szokartya/index.js-t: témalista (cím, évfolyam, darabszám, bélyegkép = az első kártya rajza, tartalom-hash a
 * „?v=hash” címhez) + szólista a keresőhöz. A témafájlokat a js/szokartya.js csak megnyitáskor tölti le.
 * Hangfájlok: audio/szokartya/us/<téma>/<kártya>.mp3, és uk/… csak az eltérő brit alakú kártyáknál (generálja: tools/szokartya-hang.py) – a hiányzókat jelzi.
 * Használat: node tools/szokartya.js [--check]   (--check: csak ellenőriz, nem ír; hiba esetén 1-es kilépési kód) */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..'), dir = path.join(root, 'data/szokartya');
const ORDER = ['szinek', 'szamok', 'formak', 'jatekok', 'testreszek', 'haziallatok', 'gyumolcsok', 'zoldsegek', 'ruhak', 'iskola',
  'kozlekedes', 'idojaras', 'erzelmek', 'cselekvesek', 'vadallatok', 'etelek', 'reggeli', 'haz', 'butorok', 'unnepek', 'tengeri',
  'rovarok', 'evszakok', 'ellentetek', 'eloljarok', 'madarak', 'konyha', 'furdoszoba', 'noveny', 'varos', 'sportok', 'hangszerek',
  'foglalkozasok', 'hobbik', 'taj', 'egeszseg', 'ur', 'technologia', 'utazas', 'kornyezet'];

function load() {
  const errs = [], warns = [], topics = [];
  if (!fs.existsSync(dir)) return { errs, warns, topics };
  fs.readdirSync(dir).filter(f => /\.js$/.test(f) && f !== 'index.js').sort().forEach(f => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8'), got = [];
    try { vm.runInNewContext(src, { STUDIE: { addSzokartya: t => got.push(t) } }); } catch (e) { errs.push(f + ': ' + e.message); return; }
    if (got.length !== 1) { errs.push(f + ': pontosan egy STUDIE.addSzokartya kell (' + got.length + ')'); return; }
    const t = got[0];
    t.file = f; t.hash = crypto.createHash('sha1').update(src).digest('hex').slice(0, 8);
    if (t.id + '.js' !== f) errs.push(f + ': a téma id-je (' + t.id + ') nem egyezik a fájlnévvel');
    if (!t.title || !t.en || !t.icon) errs.push(f + ': hiányzó title / en / icon');
    if (!Array.isArray(t.g) || !(t.g[0] >= 1 && t.g[1] <= 8 && t.g[0] <= t.g[1])) errs.push(f + ': rossz évfolyam-tartomány');
    if (!Array.isArray(t.cards) || t.cards.length < 8) errs.push(f + ': túl kevés kártya');
    const seen = {};
    (t.cards || []).forEach(c => {
      const w = t.id + '/' + c.id;
      if (!/^[a-z0-9-]{1,40}$/.test(c.id || '')) errs.push(w + ': rossz kártya-id');
      if (seen[c.id]) errs.push(w + ': ismétlődő kártya-id'); seen[c.id] = 1;
      if (!c.en || !c.hu) errs.push(w + ': hiányzó en / hu');
      if (c.uk === c.en) warns.push(w + ': az uk megegyezik az en-nel');
      if (!(c.g >= t.g[0] && c.g <= t.g[1])) errs.push(w + ': az évfolyam (' + c.g + ') a témán kívül esik');
      const s = c.svg || '';
      if (!/^<svg viewBox="0 0 200 200">[\s\S]*<\/svg>$/.test(s)) errs.push(w + ': az svg nem <svg viewBox="0 0 200 200">…</svg>');
      if (/<script|\son\w+\s*=|javascript:|<foreignObject|<image|xlink:href="http/i.test(s)) errs.push(w + ': tiltott elem az svg-ben');
      if (/<text/.test(s) && !t.textOk) errs.push(w + ': <text> az svg-ben (csak textOk témában)');
      if (c.cf != null && !/^[a-z0-9-]+( [a-z0-9-]+)*$/.test(c.cf)) errs.push(w + ': a cf szóközzel elválasztott kisbetűs címkék listája legyen');
      if (s.length > 4000) warns.push(w + ': hosszú svg (' + s.length + ' karakter)');
      const open = (s.match(/<(?!\/)(?!!)[a-zA-Z]+[^>]*[^/]>|<[a-zA-Z]+>/g) || []).length, close = (s.match(/<\/[a-zA-Z]+>/g) || []).length;
      if (open !== close) errs.push(w + ': nem zárt svg-elem (' + open + ' nyitó, ' + close + ' záró)');
      (c.uk || c.sayuk ? ['us', 'uk'] : ['us']).forEach(a => { if (!fs.existsSync(path.join(root, 'audio/szokartya', a, t.id, c.id + '.mp3'))) warns.push(w + ': nincs ' + a + ' hangfájl'); });
    });
    const cfn = {};
    (t.cards || []).forEach(c => String(c.cf || '').split(' ').filter(Boolean).forEach(g => { cfn[g] = (cfn[g] || 0) + 1; }));
    Object.keys(cfn).forEach(g => { if (cfn[g] < 2) warns.push(t.id + ': a „' + g + '” cf-csoportban csak 1 kártya van'); });
    topics.push(t);
  });
  topics.sort((a, b) => (ORDER.indexOf(a.id) + 1 || 99) - (ORDER.indexOf(b.id) + 1 || 99) || a.g[0] - b.g[0]);
  return { errs, warns, topics };
}

function write(topics) {
  const idx = {
    topics: topics.map(t => ({ id: t.id, title: t.title, en: t.en, uk: t.uk || undefined, icon: t.icon, g: t.g, n: t.cards.length, v: t.hash, thumb: t.cards[0].svg })),
    words: [].concat.apply([], topics.map(t => t.cards.map(c => [t.id, c.id, c.en, c.uk || '', c.hu, c.g])))
  };
  const out = '/* 🖼️ Képes szókártyák – GENERÁLT index (tools/szokartya.js), kézzel ne szerkeszd.\n' +
    ' * topics: témalista (v: a témafájl tartalom-hashe, thumb: az első kártya rajza) · words: [téma, kártya, en, uk, hu, évfolyam] */\n' +
    'STUDIE.szkIndex = {\n topics: [\n' + idx.topics.map(t => '  ' + JSON.stringify(t)).join(',\n') + '\n ],\n words: [\n' +
    idx.words.map(w => '  ' + JSON.stringify(w)).join(',\n') + '\n ]\n};\n';
  fs.writeFileSync(path.join(dir, 'index.js'), out);
}

if (require.main === module) {
  const { errs, warns, topics } = load(), check = process.argv.includes('--check');
  const n = topics.reduce((s, t) => s + t.cards.length, 0);
  const noAudio = warns.filter(w => /hangfájl/.test(w)).length;
  warns.filter(w => !/hangfájl/.test(w)).forEach(w => console.log('⚠ ' + w));
  if (noAudio) console.log('⚠ ' + noAudio + ' hangfájl hiányzik (tools/szokartya-hang.py)');
  errs.forEach(e => console.log('✖ ' + e));
  console.log('🖼️ ' + topics.length + ' téma, ' + n + ' kártya');
  if (!check && !errs.length) { write(topics); console.log('✔ data/szokartya/index.js kész'); }
  process.exit(errs.length ? 1 : 0);
}
module.exports = { load };
