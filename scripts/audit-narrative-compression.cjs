#!/usr/bin/env node
'use strict';

const fs = require('fs');
const vm = require('vm');

const ROOT = new URL('../', `file://${__filename}`).pathname;
const readJson = path => JSON.parse(fs.readFileSync(ROOT + path, 'utf8'));
const passages = readJson('spec/passages.json');
const contracts = readJson('spec/game-book-contract.json').scenarios;
const remaining = readJson('reports/route-audit/remaining-powers-reachability.json').results;
const strength = readJson('reports/route-audit/strength-reachability.json');

class El {
  constructor() { this.classList = { add() {}, remove() {}, toggle() {} }; this.style = {}; this.innerHTML = ''; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
}
const els = {};
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener() {}
};
const storage = {};
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
const source = fs.readFileSync(ROOT + 'app/assets/js/game.js', 'utf8')
  .replace('if(DEBUG)window.FEAR_DEBUG=', 'window.__FEAR_SCENES=SCENES;if(DEBUG)window.FEAR_DEBUG=');
vm.runInContext(source, context);
const scenes = context.window.__FEAR_SCENES;

const contractSources = new Map();
for (const scenario of contracts) {
  if (!scenario.screen || !scenario.sourcePassages?.length) continue;
  const key = `${scenario.state?.power || '*'}:${scenario.screen}`;
  const current = contractSources.get(key) || new Set();
  scenario.sourcePassages.forEach(sourcePassage => current.add(Number(sourcePassage)));
  contractSources.set(key, current);
}

const powers = {
  tech: remaining.tech.screens,
  psi: remaining.psi.screens,
  strength: strength.screens,
  energy: remaining.energy.screens
};
const words = text => (String(text || '').match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g) || []).length;
const clean = text => String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const threshold = Number(process.argv.find(arg => arg.startsWith('--min='))?.split('=')[1] || 120);
const rows = [];

for (const [power, reached] of Object.entries(powers)) {
  const grouped = new Map();
  for (const entry of reached) {
    const scene = scenes[entry.screen];
    if (!scene) continue;
    const contracted = contractSources.get(`${power}:${entry.screen}`) || contractSources.get(`*:${entry.screen}`);
    let sourcePassages = contracted?.size === 1 ? [...contracted] : scene.source ? [Number(scene.source)] : [];
    if (sourcePassages.length !== 1) continue;
    const sourcePassage = sourcePassages[0];
    const sourceWords = words(passages[String(sourcePassage)]?.text);
    if (sourceWords < threshold) continue;
    const narrative = clean([scene.title, scene.text, scene.bubble].filter(Boolean).join(' '));
    const key = `${power}:${sourcePassage}`;
    const group = grouped.get(key) || { power, source: sourcePassage, sourceWords, screens: [], narratives: new Set() };
    group.screens.push(entry.screen);
    if (narrative) group.narratives.add(narrative);
    grouped.set(key, group);
  }
  for (const group of grouped.values()) {
    const gameWords = [...group.narratives].reduce((total, narrative) => total + words(narrative), 0);
    const ratio = group.sourceWords ? gameWords / group.sourceWords : 0;
    rows.push({
      power: group.power,
      source: group.source,
      pdfPage: passages[String(group.source)].pdf_page,
      sourceWords: group.sourceWords,
      gameWords,
      ratio,
      gap: group.sourceWords - gameWords,
      screens: [...new Set(group.screens)].sort(),
      severity: ratio < 0.4 ? 'severe' : ratio < 0.6 ? 'review' : 'adequate'
    });
  }
}

rows.sort((a, b) => a.ratio - b.ratio || b.gap - a.gap || a.source - b.source || a.power.localeCompare(b.power));
const unique = severity => new Set(rows.filter(row => row.severity === severity).map(row => row.source)).size;
const summary = {
  threshold,
  longPowerSequences: rows.length,
  longUniquePassages: new Set(rows.map(row => row.source)).size,
  severeSequences: rows.filter(row => row.severity === 'severe').length,
  severeUniquePassages: unique('severe'),
  reviewSequences: rows.filter(row => row.severity === 'review').length,
  reviewUniquePassages: unique('review'),
  adequateSequences: rows.filter(row => row.severity === 'adequate').length,
  adequateUniquePassages: unique('adequate')
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ summary, rows }, null, 2));
} else {
  console.log(JSON.stringify(summary, null, 2));
  console.log('\nseverity\tpower\tpassage\tPDF\tsource\tgame\tratio\tscreens');
  for (const row of rows) {
    console.log(`${row.severity}\t${row.power}\t${row.source}\t${row.pdfPage}\t${row.sourceWords}\t${row.gameWords}\t${Math.round(row.ratio * 100)}%\t${row.screens.join(',')}`);
  }
}
