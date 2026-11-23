const fs = require('fs');
const vm = require('vm');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor() { this.dataset = {}; this.classList = new ClassList(); this.style = {}; this.textContent = ''; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  get offsetWidth() { return 100; }
}

const els = {}, storage = {};
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener() {}
};
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);

const debug = context.window.FEAR_DEBUG;
const contract = JSON.parse(fs.readFileSync('spec/game-book-contract.json', 'utf8'));
const contractedScreens = new Set(contract.scenarios.map(scenario => scenario.screen));
const passageBackedScreens = new Set(Object.keys(debug.sceneSources()));
const remaining = JSON.parse(fs.readFileSync('reports/route-audit/remaining-powers-reachability.json', 'utf8')).results;
const strength = JSON.parse(fs.readFileSync('reports/route-audit/strength-reachability.json', 'utf8'));
const reachableByPower = Object.fromEntries(Object.entries(remaining).map(([power, result]) => [power, new Set(result.screens.map(row => row.screen))]));
reachableByPower.strength = new Set(strength.screens.map(row => row.screen));
const engineOnly = new Set([
  'power', 'combat', 'victory', 'beat1', 'beat2', 'beat3',
  'tech-dossiers', 'psi-clues', 'strength-clues', 'energy-clues',
  'airport-choice', 'phone-puzzle', 'location', 'password', 'psi-location', 'jam'
]);
const failures = [];

for (const [power, route] of Object.entries(debug.goldenRoutes)) {
  const missing = [...new Set(route)]
    .filter(screen => reachableByPower[power]?.has(screen))
    .filter(screen => !engineOnly.has(screen))
    .filter(screen => !contractedScreens.has(screen))
    .filter(screen => !passageBackedScreens.has(screen));
  if (missing.length) failures.push(`${power}: ${missing.join(', ')}`);
}

if (failures.length) {
  console.error('FAIL: golden routes contain screens with no book-derived decision contract.');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('PASS: every reachable golden-route screen is contracted, passage-backed, or engine-rendered.');
