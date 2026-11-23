const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList {
  add() {}
  remove() {}
  toggle() {}
  contains() { return false; }
}
class El {
  constructor(dataset = {}) { this.dataset = dataset; this.classList = new ClassList(); this.style = {}; this.textContent = ''; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  closest(selector) {
    if (selector === '[data-action]' && this.dataset.action) return this;
    if (selector === '[data-answer]' && this.dataset.answer) return this;
    return null;
  }
  get offsetWidth() { return 100; }
}

const els = {}, listeners = {}, storage = {};
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener(type, handler) { listeners[type] = handler; }
};
const context = {
  console, document, location: {search: '?debug=1'}, URLSearchParams,
  localStorage: {getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value},
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);

const contract = JSON.parse(fs.readFileSync('spec/game-book-contract.json', 'utf8'));
const routes = JSON.parse(fs.readFileSync('reports/route-audit/route-data.json', 'utf8'));
const edgeSet = new Set(routes.edges.map(edge => `${edge.source}->${edge.target}`));
const debug = context.window.FEAR_DEBUG;

function click(action) { listeners.click({target: new El({action})}); }
function visibleActions() {
  return [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);
}

const failures = [];
for (const scenario of contract.scenarios) {
  try {
    debug.setState({screen: 'title', power: null, clues: [], gear: [], seen: [], done: [], combat: null, ...(scenario.state || {})});
    if (scenario.setupAction) click(scenario.setupAction);
    else debug.jump(scenario.screen);
    const actual = visibleActions();
    const expected = scenario.choices.map(choice => choice.action);
    assert.deepStrictEqual(actual, expected, `visible choices differ\nexpected ${expected}\nactual   ${actual}`);
    for (const choice of scenario.choices) {
      if (choice.bookTarget == null) continue;
      assert(
        (scenario.sourcePassages || []).some(source => edgeSet.has(`${source}->${choice.bookTarget}`)),
        `book graph has no audited edge from ${scenario.sourcePassages} to ${choice.bookTarget}`
      );
    }
  } catch (error) {
    failures.push(`${scenario.id}: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} book-route contract violation(s)`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(`PASS: ${contract.scenarios.length} book-defined decision contracts match the game.`);
