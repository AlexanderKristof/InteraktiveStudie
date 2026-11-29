#!/usr/bin/env node
/* 🌍 Nyelvi ellenőrző (Playwright): node tools/i18n-teszt.js en [útvonal …]
 * Minden oldalon: JS-hiba, kulcs-szivárgás (undefined, NaN, [object …], kitöltetlen {változó}), vízszintes kilógás,
 * és a lang="hu" jelölésen KÍVÜL maradt magyar szövegek listája (lefordítandó felületi szövegek).
 * SHOTS=desk,phone,dark,phonedark – képernyőképek is (az OUT mappába). Kilépési kód 1, ha hiba vagy szivárgás volt. */
'use strict';
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const OUT = (process.env.OUT || path.join(os.tmpdir(), 'mitudi-i18n')) + '/';
const ROOT = 'file://' + path.join(__dirname, '..', 'index.html');
fs.mkdirSync(OUT + 'shots', { recursive: true });
let bad = 0;
/* a kérdésbank-fordítások (data/en/kerdesek/) ellenőrzése: árva fordítás = a magyar kérdés megváltozott */
{
  const r = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'kerdes-forditas.js')], { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  console.log(out.split('\n').filter(l => /^(✘|✔|Lefordított)/.test(l)).join('\n'));
  if (r.status !== 0) bad++;
}
(async () => {
  const lang = process.argv[2] || 'en'; const routes = process.argv.length > 3 ? process.argv.slice(3) : ['', 'tantargy/fizika', 'lecke/fizika/elektromossag', 'lecke/villanyszereles/alapfogalmak', 'teszt', 'kereses?q=atom', 'beallitasok', 'szoba', 'osztaly', 'felfedezo/sejt', 'tudtad', 'haladas', 'tanulas'];
  const shots = process.env.SHOTS; // "desk,phone,dark"
  const b = await chromium.launch();
  const confs = shots ? shots.split(',').map(x => x === 'phone' ? { name: 'phone', ...devices['iPhone 13'] } : x === 'phonedark' ? { name: 'phonedark', ...devices['iPhone 13'], colorScheme: 'dark' } : x === 'dark' ? { name: 'dark', viewport: { width: 1280, height: 900 }, colorScheme: 'dark' } : { name: 'desk', viewport: { width: 1280, height: 900 } }) : [{ name: 'desk', viewport: { width: 1280, height: 900 } }];
  const agg = {}, missAgg = {};
  for (const conf of confs) {
    const ctx = await b.newContext(conf);
    await ctx.addInitScript(l => { try { localStorage.setItem('tudasmuhely.lang', JSON.stringify(l)); localStorage.setItem('tudasmuhely.langNoticeSeen', 'true'); } catch (e) {} }, lang);
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
    for (const r of routes) {
      await p.goto(ROOT + '#/' + r);
      await p.waitForFunction(() => window.STUDIE && STUDIE.lazyReady, null, { timeout: 30000 });
      await p.waitForTimeout(400);
      const res = await p.evaluate(() => {
        const out = [], leak = [];
        const HU = /[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/;
        const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = tw.nextNode())) {
          const e = n.parentElement; if (!e) continue;
          if (e.closest('script,style,[lang="hu"],[data-no-tr],textarea')) continue;
          const st = getComputedStyle(e); if (st.display === 'none' || st.visibility === 'hidden') continue;
          if (!e.getClientRects().length) continue;
          const t = n.data.trim(); if (!t) continue;
          if (/\bundefined\b|\bNaN\b|\[object |\{[a-z]\w*\}/.test(t)) leak.push(t.slice(0, 100));
          if (HU.test(t)) out.push(t.slice(0, 160));
        }
        document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => { ['placeholder', 'title', 'aria-label'].forEach(a => { const v = el.getAttribute(a); if (v && HU.test(v) && !el.closest('[lang="hu"],[data-no-tr]')) out.push('@' + a + ': ' + v.slice(0, 120)); if (v && /undefined|\{[a-z]\w*\}/.test(v)) leak.push('@' + a + ': ' + v); }); });
        const ow = document.documentElement.scrollWidth > window.innerWidth + 1;
        return { out, leak, ow, sw: document.documentElement.scrollWidth, title: document.title, htmlLang: document.documentElement.lang, miss: STUDIE.tMissing };
      });
      Object.keys(res.miss).forEach(k => missAgg[k] = 1);
      res.out.forEach(t => { agg[t] = (agg[t] || 0) + 1; });
      console.log(`[${conf.name}] #/${r} title="${res.title}" lang=${res.htmlLang} hu-texts=${res.out.length} leaks=${res.leak.length}${res.ow ? ' OVERFLOW sw=' + res.sw : ''}`);
      res.leak.forEach(x => console.log('   LEAK: ' + x));
      if (res.leak.length || res.ow) bad++;
      if (shots) await p.screenshot({ path: OUT + 'shots/' + lang + '-' + conf.name + '-' + (r.replace(/[^\w]+/g, '_') || 'home') + '.png', fullPage: false });
    }
    errs.forEach(e => console.log('  ERR ' + e));
    bad += errs.length;
    await ctx.close();
  }
  fs.writeFileSync(OUT + 'hu-left.txt', Object.entries(agg).sort((a, b) => b[1] - a[1]).map(x => x[1] + '\t' + x[0]).join('\n'));
  fs.writeFileSync(OUT + 'missing.json', JSON.stringify(Object.keys(missAgg), null, 1));
  await b.close();
  console.log((bad ? '✘ Hibák: ' + bad : '✔ Nincs JS-hiba, szivárgás vagy kilógás.') + '  (lefordítatlan felületi szövegek: ' + OUT + 'hu-left.txt)');
  process.exit(bad ? 1 : 0);
})();
