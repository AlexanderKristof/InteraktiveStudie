#!/usr/bin/env node
/* ⚡ Gyorsindító index: data/kezdolap.js (GENERÁLT fájl – kézzel ne szerkeszd).
 *
 * Miért kell? A tantárgyak (data/tantargyak/), a modellek (data/modellek/) és a nagy oldal-modulok (js/…) a
 * js/lazy.js-szel a kezdőlap UTÁN, a háttérben töltődnek be (az index.html-ben data-lazy="…" sorok). A kezdőlap
 * csempéihez (tantárgy, leckeszám, „Mi miből áll?” kártyák, Interaktív műhely, mobilmenü) viszont már az első
 * képernyőn kellenek a nevek és a számok: ezt adja ez a kis index. Amikor a valódi fájl betöltődik, a helyőrzőt
 * pontosan a helyén lecseréli (js/core.js: S.addSubject / S.addModel / S.addRoute; a maradékot js/lazy.js törli).
 * Ha az index elavult (új lecke, új tantárgy), az sem hiba: a betöltés végén a valódi adatok látszanak – de a
 * tools/check.js minden futáskor magától frissíti, a tools/build-single.js pedig építés előtt.
 *
 * Használat:  node tools/kezdolap.js        (kiírja, ha változott)
 * Modulként:  require('./kezdolap').update() → true, ha a fájl megváltozott */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const OUT = 'data/kezdolap.js';

function scriptsOf(html) {
  return [...html.matchAll(/<script (?:src|data-lazy="[^"]*" data-src)="([^"]+)"><\/script>/g)].map(m => m[1]);
}

function generate() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const scripts = scriptsOf(html).filter(s => s !== 'js/app.js' && s !== OUT && !/^data\/[a-z]{2}\//.test(s));
  const ctx = { console: { log() {}, warn() {}, error() {}, info() {} }, setTimeout, clearTimeout };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const src of scripts) {
    const file = path.join(root, src);
    if (!fs.existsSync(file)) continue;
    try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: src }); } catch (e) { /* a tools/check.js jelzi */ }
  }
  const S = ctx.STUDIE;
  const pick = (o, keys) => { const r = {}; keys.forEach(k => { if (o[k] != null && o[k] !== '') r[k] = o[k]; }); return r; };
  const subjects = S.subjects.filter(s => !s._stub).map(s => Object.assign(pick(s, ['id', 'stage', 'region', 'title', 'icon', 'color', 'description']),
    { lessons: s.lessons.map(l => [l.id, l.title]) }));
  const models = Object.keys(S.models).map(k => S.models[k]).filter(m => !m._stub).map(m => Object.assign(pick(m, ['id', 'title', 'icon', 'color', 'category', 'summary', 'keywords']),
    { parts: (m.parts || []).length, steps: (m.steps || []).length }));
  /* oldal-útvonalak: amit a futtatás regisztrált + amit a forrás S.addRoute('név', …) alakban tartalmaz
   * (böngésző nélkül néhány modul korán kilép); a meg nem valósult nevek helyőrzőjét a js/lazy.js a végén törli */
  const routes = new Set(Object.keys(S.routes || {}).filter(k => !(S.routes[k] || {})._stub));
  scriptsOf(html).filter(s => /^js\//.test(s)).forEach(src => {
    const file = path.join(root, src);
    if (!fs.existsSync(file)) return;
    const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const m of code.matchAll(/S\.addRoute\(\s*'([\w-]+)'/g)) routes.add(m[1]);
  });
  const line = x => '  ' + JSON.stringify(x);
  return '/* ⚡ GENERÁLT FÁJL – ne szerkeszd kézzel! Forrás: data/tantargyak/, data/modellek/, js/… – készíti: node tools/kezdolap.js\n' +
    ' * (a tools/check.js és a tools/build-single.js magától frissíti). Gyorsindító index a kezdőlaphoz: a tantárgyak, leckék,\n' +
    ' * modellek és oldalak neve, amíg a teljes tananyag a háttérben betöltődik (js/lazy.js). Lásd: tools/kezdolap.js. */\n' +
    'STUDIE.addStubs({\n subjects: [\n' + subjects.map(line).join(',\n') + '\n ],\n models: [\n' + models.map(line).join(',\n') +
    '\n ],\n routes: ' + JSON.stringify([...routes].sort()) + '\n});\n';
}

function update() {
  const file = path.join(root, OUT);
  const next = generate();
  const prev = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  if (prev === next) return false;
  fs.writeFileSync(file, next);
  return true;
}

module.exports = { generate, update, OUT };
if (require.main === module) {
  const changed = update();
  console.log((changed ? 'Frissítve: ' : 'Változatlan: ') + OUT + ' (' + Math.round(fs.statSync(path.join(root, OUT)).size / 1024) + ' KB)');
}
