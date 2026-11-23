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
  closest() { return null; }
  get offsetWidth() { return 100; }
}
const els = {}, document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; }, addEventListener() {}
};
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem() { return null; }, setItem() {} },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);
const debug = context.window.FEAR_DEBUG;
const power = process.argv[2] || 'tech';
debug.setState({ power, clues: ['alchemistTarget', 'brainChild', 'address', 'avenue', 'password', 'fifth', 'street209', 'watch', 'mantrapper', 'knox', 'icequeenFile', 'mustapha', 'poison', 'presidentPlot', 'ringSecret'], gear: ['neutralizer', 'extinguisher', 'analyser', 'acid', 'jammer'] });
const graph = debug.sceneGraph();
const sources = debug.sceneSources();
const routes = JSON.parse(fs.readFileSync('reports/route-audit/route-data.json', 'utf8'));
const edges = new Set(routes.edges.map(edge => `${edge.source}->${edge.target}`));
const adjacency = new Map();
for (const edge of routes.edges) {
  if (!adjacency.has(edge.source)) adjacency.set(edge.source, new Set());
  adjacency.get(edge.source).add(edge.target);
}
const strengthGates = new Map(Object.entries({
  29:[11], 41:[414], 51:[35], 57:[258], 62:[116], 72:[55], 85:[373],
  97:[338], 121:[236], 128:[172], 129:[436], 147:[68], 174:[248],
  191:[149], 201:[272], 252:[390], 284:[237], 313:[78], 342:[379],
  355:[133], 366:[137], 382:[25], 410:[84,141], 430:[87]
}).map(([source, targets]) => [Number(source), new Set(targets)]));
const nextPassages = source => power === 'strength' && strengthGates.has(source)
  ? strengthGates.get(source)
  : (adjacency.get(source) || new Set());
function followsWithoutSkippingDecision(source, target) {
  if (source === target) return true;
  // The Ringmaster's hidden room is a clue-triggered computed jump from the
  // circus entrance rather than a printed ordinary edge.
  if (source === 4 && target === 310) return true;
  // Book clues encode calculated/indirect jumps rather than ordinary printed
  // choices at the later decision passage.
  if ((source === 412 && target === 382) || (source === 362 && target === 129)) return true;
  // Super Strength cinematic merges that preserve the complete choice set of
  // the immediately following printed decision passage.
  if (power === 'strength' && (
    ((source === 423 || source === 20) && target === 435) ||
    (source === 174 && target === 198) ||
    ((source === 361 || source === 268) && (target === 97 || target === 342)) ||
    (source === 338 && (target === 114 || target === 342))
  )) return true;
  // OCR dropped the printed 93/124 -> 67 links; passage 67 then leads to 111.
  if ((source === 93 || source === 124) && target === 111) return true;
  // Energy Blast follows the printed 263 -> 191 power gate -> 149 outcome.
  if (power === 'energy' && source === 263 && target === 149) return true;
  // The bank departure screen merges the optional beach detour at 60 with
  // the airport continuation at 98 without removing either choice.
  if (source === 60 && target === 410) return true;
  if (edges.has(`${source}->${target}`)) return true;
  const queue = [...nextPassages(source)], seen = new Set();
  while (queue.length) {
    const current = queue.shift();
    if (current === target) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    const next = [...nextPassages(current)];
    if (next.length === 1) queue.push(next[0]);
  }
  return false;
}
const reachableReport = power === 'strength'
  ? JSON.parse(fs.readFileSync('reports/route-audit/strength-reachability.json', 'utf8')).screens
  : JSON.parse(fs.readFileSync('reports/route-audit/remaining-powers-reachability.json', 'utf8')).results[power].screens;
const reachable = new Set(reachableReport.map(row => row.screen));
const failures = [];
for (const [screen, targets] of Object.entries(graph)) {
  if (!reachable.has(screen) || !sources[screen]) continue;
  for (const target of targets) {
    if (!sources[target]) continue; // action handlers and engine-rendered puzzles have separate contracts
    if (!followsWithoutSkippingDecision(sources[screen], sources[target])) {
      failures.push(`${screen} (${sources[screen]}) -> ${target} (${sources[target]})`);
    }
  }
}
if (failures.length) {
  console.error(`FAIL: ${failures.length} ${power} source-edge mismatch(es)`);
  failures.forEach(failure => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`PASS: every directly represented ${power} choice follows an audited book edge.`);
