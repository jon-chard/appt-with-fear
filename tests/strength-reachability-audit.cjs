const fs = require('fs');
const vm = require('vm');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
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
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);

const debug = context.window.FEAR_DEBUG;
const sceneSources = debug.sceneSources();
const contract = JSON.parse(fs.readFileSync('spec/game-book-contract.json', 'utf8'));
const contracted = new Set(contract.scenarios.map(scenario => scenario.screen));
for (const screen of Object.keys(debug.sceneSources())) contracted.add(screen);
for (const screen of ['beat1', 'beat2', 'beat3', 'combat', 'defeated', 'victory']) contracted.add(screen);
const click = action => listeners.click({ target: new El({ action }) });
const answer = value => listeners.click({ target: new El({ answer: value }) });
const visible = () => ({
  actions: [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]),
  answers: [...els['#game'].innerHTML.matchAll(/data-answer="([^"]+)"/g)].map(match => match[1])
});

function key(state) {
  const relevantClues = new Set([
    'scarletResidence', 'daddyRichIntel', 'susanne', 'meetingDate27', 'meetingTime9',
    'ringSecret', 'mantrapper', 'mustapha', 'presidentPlot'
  ]);
  return JSON.stringify({
    screen: state.screen,
    power: state.power,
    clues: [...(state.clues || [])].filter(clue => relevantClues.has(clue)).sort(),
    jammer: (state.gear || []).includes('jammer'),
    skill: state.stats?.skill,
    combat: state.combat ? { name: state.combat.name, win: state.combat.win } : null
  });
}

function restore(state) {
  debug.setState(structuredClone(state));
}

click('new');
click('choose-strength');
const seeds = [];
for (const clue of ['daddyRichIntel', 'villainIdentities', 'presidentRumor']) {
  restore(debug.getState());
  click(`strength-intel-${clue}`);
  seeds.push(debug.getState());
  click('new');
  click('choose-strength');
}

const queue = seeds.map(state => ({ state, depth: 0 }));
const seen = new Set();
const screens = new Map();
const errors = [];
const MAX_STATES = 100000;

while (queue.length && seen.size < MAX_STATES) {
  const { state, depth } = queue.shift();
  const stateKey = key(state);
  if (seen.has(stateKey) || depth > 90) continue;
  seen.add(stateKey);
  restore(state);
  const current = debug.getState();
  const choices = visible();
  const screen = screens.get(current.screen) || { visits: 0, actions: new Set(), answers: new Set(), contracted: contracted.has(current.screen) };
  screen.visits++;
  choices.actions.forEach(action => screen.actions.add(action));
  choices.answers.forEach(value => screen.answers.add(value));
  screens.set(current.screen, screen);

  if (current.screen === 'combat') {
    restore(state);
    try {
      debug.winFight();
      queue.push({ state: debug.getState(), depth: depth + 1 });
    } catch (error) {
      errors.push(`combat ${current.combat?.name}: ${error.message}`);
    }
    continue;
  }

  for (const action of choices.actions) {
    if (['new', 'title', 'retry'].includes(action)) continue;
    restore(state);
    try {
      click(action);
      queue.push({ state: debug.getState(), depth: depth + 1 });
    } catch (error) {
      errors.push(`${current.screen} --${action}--> ${error.message}`);
    }
  }
  for (const value of choices.answers) {
    restore(state);
    try {
      answer(value);
      queue.push({ state: debug.getState(), depth: depth + 1 });
    } catch (error) {
      errors.push(`${current.screen} --answer:${value}--> ${error.message}`);
    }
  }
}

const rows = [...screens.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([screen, data]) => ({
  screen,
  source: sceneSources[screen] || null,
  contracted: data.contracted,
  actions: [...data.actions].sort(),
  answers: [...data.answers].sort(),
  visits: data.visits
}));
const crossPowerScreens = rows
  .filter(row => /^(psi|energy)-/.test(row.screen))
  .map(row => row.screen);
const result = {
  generatedAt: new Date().toISOString(),
  exploredStates: seen.size,
  reachedScreens: rows.length,
  truncated: seen.size >= MAX_STATES,
  uncontractedScreens: rows.filter(row => !row.contracted).map(row => row.screen),
  crossPowerScreens,
  errors: [...new Set(errors)].sort(),
  screens: rows
};
fs.writeFileSync('reports/route-audit/strength-reachability.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  exploredStates: result.exploredStates,
  reachedScreens: result.reachedScreens,
  uncontractedScreens: result.uncontractedScreens.length,
  crossPowerScreens: result.crossPowerScreens.length,
  errors: result.errors.length,
  truncated: result.truncated
}, null, 2));
if (result.errors.length) console.log(result.errors.join('\n'));
if (process.argv.includes('--gate') && (
  result.truncated ||
  result.errors.length ||
  result.uncontractedScreens.length ||
  result.crossPowerScreens.length
)) {
  process.exitCode = 1;
}
