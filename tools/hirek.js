#!/usr/bin/env node
/* MiTudi – 🔒 titkosított Újdonságok (csak a főadmin olvashatja).
 *
 * A bejegyzések a data/hirek.js-ben TITKOSÍTVA vannak (AES-256-GCM, a kulcsot RSA-OAEP-SHA256 zárja). A titkosításhoz a
 * NYILVÁNOS kulcs kell (tools/hirek-kulcs.json, ez nyugodtan lehet a tárolóban); a feloldó (privát) kulcs CSAK a
 * Supabase-ben van (supabase/naplo-8.sql: mitudi_titok tábla), és a mitudi_hirek_kulcs() RPC csak a főadminnak adja ki.
 *
 *   node tools/hirek.js add <fájl.js>   – új bejegyzés(ek) titkosítása és a data/hirek.js ELEJÉRE illesztése.
 *        A fájl formátuma ugyanaz, mint régen: STUDIE.addNews({ id, date: 'ÉÉÉÉ-HH-NN', title, plus: [[…]], items: [[…]] })
 *        A fájlt NE tedd a tárolóba (a scratchpadben legyen), különben a szöveg nyilvános lesz.
 *   node tools/hirek.js init <régi.js> <kimenet.sql> – egyszeri: kulcspár készítése, minden régi bejegyzés titkosítása,
 *        a privát kulcsot tartalmazó SQL a <kimenet.sql>-be kerül (NEM a tárolóba!).
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { webcrypto } = require('crypto'); const subtle = webcrypto.subtle;
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'data/hirek.js'), PUB = path.join(__dirname, 'hirek-kulcs.json');
const b64 = b => Buffer.from(b).toString('base64');
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };

function readNews(file) {
  const news = []; const ctx = { STUDIE: { addNews: n => news.push(n) } }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  news.forEach(n => {
    if (!n.id || !/^\d{4}-\d{2}-\d{2}$/.test(n.date || '') || !n.title) throw new Error('hibás bejegyzés: ' + JSON.stringify(n).slice(0, 120));
  });
  return news;
}
async function seal(pubKey, news) {
  const aes = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const c = await subtle.encrypt({ name: 'AES-GCM', iv }, aes, Buffer.from(JSON.stringify(news), 'utf8'));
  const k = await subtle.encrypt(RSA, pubKey, await subtle.exportKey('raw', aes));
  return { k: b64(k), iv: b64(iv), c: b64(c) };
}
function readChunks() {
  if (!fs.existsSync(OUT)) return [];
  const ctx = { STUDIE: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(OUT, 'utf8'), ctx);
  return ctx.STUDIE.hirekTitkos || [];
}
function writeChunks(ch) {
  fs.writeFileSync(OUT, '/* 🔒 Újdonságok – TITKOSÍTVA (tools/hirek.js). Csak a főadmin tudja feloldani a Supabase-ben tárolt kulccsal.\n' +
    ' * Minden sor egy kiadás bejegyzései; a legfrissebb legfelül. */\nSTUDIE.hirekTitkos = [\n' +
    ch.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n];\n');
}
async function pubKey() { return subtle.importKey('jwk', JSON.parse(fs.readFileSync(PUB, 'utf8')), RSA, false, ['encrypt']); }

(async () => {
  const [cmd, a, b] = process.argv.slice(2);
  if (cmd === 'add' && a) {
    const news = readNews(a); if (!news.length) throw new Error('nincs bejegyzés a fájlban');
    const ch = readChunks(); ch.unshift(await seal(await pubKey(), news)); writeChunks(ch);
    console.log('✔ +' + news.length + ' titkosított bejegyzés (' + news.map(n => n.id).join(', ') + '), összesen ' + ch.length + ' csomag.');
  } else if (cmd === 'init' && a && b) {
    if (fs.existsSync(PUB)) throw new Error('már van kulcs (tools/hirek-kulcs.json) – az init csak egyszer futhat');
    const kp = await subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']);
    const pub = await subtle.exportKey('jwk', kp.publicKey), priv = await subtle.exportKey('jwk', kp.privateKey);
    fs.writeFileSync(PUB, JSON.stringify({ kty: pub.kty, n: pub.n, e: pub.e, alg: pub.alg, ext: true }) + '\n');
    const news = readNews(a); writeChunks([await seal(kp.publicKey, news)]);
    const sql = fs.readFileSync(path.join(ROOT, 'supabase/naplo-8.sql'), 'utf8').replace('-- @@KULCS@@',
      "insert into public.mitudi_titok (k, v) values ('hirek', '" + JSON.stringify(priv) + "')\n  on conflict (k) do update set v = excluded.v;");
    fs.writeFileSync(b, sql);
    console.log('✔ kulcspár kész, ' + news.length + ' bejegyzés titkosítva; a privát kulcsos SQL: ' + b);
  } else { console.error('Használat: node tools/hirek.js add <fájl.js> | init <régi.js> <kimenet.sql>'); process.exit(2); }
})().catch(e => { console.error('✖ ' + e.message); process.exit(1); });
