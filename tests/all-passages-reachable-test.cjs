const fs = require('fs');
const vm = require('vm');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor(dataset = {}) { this.dataset = dataset; this.classList = new ClassList(); this.style = {}; this.textContent = ''; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  focus() {}
  closest(selector) {
    if (selector === '[data-action]' && this.dataset.action) return this;
    if (selector === '[data-answer]' && this.dataset.answer) return this;
    return null;
  }
  get offsetWidth() { return 100; }
}

function boot() {
  const els = {}, listeners = {}, storage = {};
  const document = {
    querySelector(selector) { return els[selector] ??= new El(); },
    querySelectorAll() { return []; },
    addEventListener(type, handler) { listeners[type] = handler; }
  };
  const context = {
    console, document, location: { search: '?debug=1' }, URLSearchParams,
    localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
    setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);
  return { debug: context.window.FEAR_DEBUG, els, listeners };
}

const { debug, els, listeners } = boot();
const click = action => listeners.click({ target: new El({ action }) });
const jump = (screen, patch = {}) => {
  debug.setState({
    screen, power: 'strength', clues: [], gear: [], seen: [], done: [], day: 1, minutes: 480,
    stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 13, hero: 0 }, combat: null,
    ...patch
  });
  debug.jump(screen);
};
const expectScreen = (expected, label) => {
  const actual = debug.getState().screen;
  if (actual !== expected) throw new Error(`${label}: expected ${expected}, got ${actual}`);
};

// Every numbered paragraph must be either a rendered source paragraph, a
// contract source, or an explicitly documented mechanic/redirect anchor.
const passages = JSON.parse(fs.readFileSync('spec/passages.json', 'utf8'));
const contract = JSON.parse(fs.readFileSync('spec/game-book-contract.json', 'utf8'));
const implementationMap = JSON.parse(fs.readFileSync('spec/passage-implementation-map.json', 'utf8'));
const sceneSources = debug.sceneSources();
const covered = new Set(Object.values(sceneSources));
for (const scenario of contract.scenarios) for (const id of scenario.sourcePassages || []) covered.add(id);
for (const id of Object.keys(implementationMap)) covered.add(Number(id));
const expected = Object.keys(passages).map(Number).filter(id => id >= 1 && id <= 440);
const missing = expected.filter(id => !covered.has(id));
if (missing.length) throw new Error(`Book passages without an implementation: ${missing.join(', ')}`);

const specialScreens = new Set(['tech-dossiers', 'psi-clues', 'strength-clues', 'energy-clues', 'airport-choice', 'jam', 'victory']);
const scenes = new Set(debug.sceneIds());
const badAnchors = Object.entries(implementationMap).filter(([, value]) => !scenes.has(value.anchor) && !specialScreens.has(value.anchor));
if (badAnchors.length) throw new Error(`Unknown implementation anchors: ${badAnchors.map(([id, value]) => `${id}:${value.anchor}`).join(', ')}`);

// Regression paths for omissions found by the all-passage audit.
for (const [power, expectedEnd] of Object.entries({ strength: 'strength-submarine-death', psi: 'psi-submarine-death', tech: 'tech-submarine-escape' })) {
  jump('shared-submarine', { power }); click('submarine-power'); expectScreen(expectedEnd, `${power} submarine outcome`);
}

jump('strength-rainy-return', { power: 'strength', clues: ['smokeRiddle'] });
if (!els['#game'].innerHTML.includes('strength-smoke-lead')) throw new Error('Super Strength Smoke route is not offered when the clue is known.');

jump('energy-after-pool', { power: 'energy', clues: ['icequeenFile'] });
if (!els['#game'].innerHTML.includes('energy-icequeen')) throw new Error('Energy Blast Ice Queen route is not offered when the clue is known.');

jump('psi-smoke-cloud', { power: 'psi', stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 } });
click('psi-smoke-power'); expectScreen('psi-smoke-reading', 'Psi Smoke mind-reading outcome');

jump('energy-beach', { power: 'energy', debugAim: false, stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 } });
click('energy-shark-bolt'); expectScreen('energy-shark-miss', 'Energy Blast shark miss');

jump('strength-dogs-door', { power: 'strength', debugDogRoll: 6 });
click('strength-dogs-roll'); expectScreen('strength-dogs-lab', 'No Radiation Dogs escape');

jump('energy-airport-departure', { power: 'energy', stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 } });
click('energy-airport-bolt'); expectScreen('energy-airport-bolt-miss', 'Energy Bolt airport miss');

jump('victory');
if (!/orbital defence satellites/.test(els['#game'].innerHTML) || !/Pentagon codes/.test(els['#game'].innerHTML)) {
  throw new Error('Passage 440 ending narrative is incomplete.');
}

console.log(`PASS: all ${expected.length} book passages have a verified scene, route, mechanic, clue, redirect, or ending implementation.`);
