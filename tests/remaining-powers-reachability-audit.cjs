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

const contract = JSON.parse(fs.readFileSync('spec/game-book-contract.json', 'utf8'));
const contractedByJson = new Set(contract.scenarios.map(scenario => scenario.screen));
const engineOnly = new Set(['beat1', 'beat2', 'beat3', 'combat', 'defeated', 'victory', 'airport-choice', 'phone-puzzle', 'location', 'jam']);
const plans = {
  tech: [
    ['alchemistTarget', 'brainChild'],
    ['alchemistTarget', 'villainIdentities'],
    ['brainChild', 'villainIdentities']
  ],
  psi: [
    ['tigerIntel', 'villainIdentities'],
    ['tigerIntel', 'brainChild'],
    ['tigerIntel', 'daddyRichIntel']
  ],
  energy: [
    ['alchemistTarget', 'tigerIntel'],
    ['alchemistTarget', 'presidentRumor'],
    ['alchemistTarget', 'villainIdentities']
  ]
};

function key(state) {
  const patrolCases = new Set(['argument', 'park', 'office', 'daddy', 'poisoner']);
  const gatedClues = new Set([
    'address', 'alchemistTarget', 'avenue', 'daddyRichIntel', 'fifth', 'icequeenFile',
    'knox', 'mantrapper', 'medallion', 'meetingDate27', 'meetingDate28',
    'meetingTime11', 'meetingTime9', 'mustapha', 'password', 'poison',
    'presidentPlot', 'ringSecret', 'scarletResidence', 'street209', 'susanne', 'watch'
  ]);
  return JSON.stringify({
    screen: state.screen,
    power: state.power,
    clues: [...(state.clues || [])].filter(clue => gatedClues.has(clue)).sort(),
    gear: [...(state.gear || [])].sort(),
    done: [...(state.done || [])].filter(item => patrolCases.has(item)).sort(),
    dogs: state.dogsRemaining ? { stage: state.dogStage, remaining: state.dogsRemaining, lab: state.dogsLab || 0, bites: state.dogBites || 0 } : null,
    psiFireRemaining: state.psiFireRemaining || 0,
    combat: state.combat ? { name: state.combat.name, win: state.combat.win, limit: state.combat.limit } : null
  });
}

function auditPower(power) {
  const { debug, els, listeners } = boot();
  const sceneSources = debug.sceneSources();
  const contracted = new Set([...contractedByJson, ...Object.keys(sceneSources), ...engineOnly]);
  const forbidden = {
    tech: /^(psi|strength|energy)-/,
    psi: /^(tech|strength|energy)-/,
    energy: /^(tech|psi|strength)-/
  }[power];
  const click = action => listeners.click({ target: new El({ action }) });
  const answer = value => listeners.click({ target: new El({ answer: value }) });
  const visible = () => ({
    actions: [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]),
    answers: [...els['#game'].innerHTML.matchAll(/data-answer="([^"]+)"/g)].map(match => match[1])
  });
  const seeds = plans[power].map(clues => {
    debug.setState({
      version: 9, screen: 'decision', power, clues, gear: power === 'tech' ? ['neutralizer', 'extinguisher', 'analyser'] : [],
      seen: [], done: [], day: 1, minutes: 480,
      stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: power === 'strength' ? 13 : 11, hero: 0 },
      combat: null
    });
    debug.jump('decision');
    return debug.getState();
  });

  const queue = seeds.map(state => ({ state, depth: 0, path: ['decision'] }));
  const seen = new Set(), screens = new Map(), errors = [], firstPaths = {};
  const MAX_STATES = 300000;
  while (queue.length && seen.size < MAX_STATES) {
    const { state, depth, path } = queue.shift();
    const stateKey = key(state);
    if (seen.has(stateKey) || depth > 100) continue;
    seen.add(stateKey);
    debug.setState(structuredClone(state));
    const current = debug.getState();
    const choices = visible();
    if (!firstPaths[current.screen]) firstPaths[current.screen] = path;
    const row = screens.get(current.screen) || { visits: 0, actions: new Set(), answers: new Set(), source: sceneSources[current.screen] || null, contracted: contracted.has(current.screen) };
    row.visits++;
    choices.actions.forEach(action => row.actions.add(action));
    choices.answers.forEach(value => row.answers.add(value));
    screens.set(current.screen, row);

    // Record a leaked foreign-power scene, but do not let its much larger graph
    // obscure the graph belonging to the selected power.
    if (forbidden.test(current.screen)) continue;

    if (current.screen === 'combat') {
      try {
        debug.winFight();
        queue.push({ state: debug.getState(), depth: depth + 1, path: [...path, debug.getState().screen] });
      } catch (error) { errors.push(`combat ${current.combat?.name}: ${error.message}`); }
      continue;
    }
    for (const action of choices.actions) {
      if (['new', 'title', 'retry'].includes(action)) continue;
      debug.setState(structuredClone(state));
      try {
        click(action);
        queue.push({ state: debug.getState(), depth: depth + 1, path: [...path, debug.getState().screen] });
      } catch (error) { errors.push(`${current.screen} --${action}--> ${error.message}`); }
    }
    for (const value of choices.answers) {
      debug.setState(structuredClone(state));
      try {
        answer(value);
        queue.push({ state: debug.getState(), depth: depth + 1, path: [...path, debug.getState().screen] });
      } catch (error) { errors.push(`${current.screen} --answer:${value}--> ${error.message}`); }
    }
  }

  const rows = [...screens.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([screen, row]) => ({
    screen, source: row.source, contracted: row.contracted,
    actions: [...row.actions].sort(), answers: [...row.answers].sort(), visits: row.visits
  }));
  const crossPowerScreens = rows.filter(row => forbidden.test(row.screen)).map(row => row.screen);
  return {
    power,
    exploredStates: seen.size,
    reachedScreens: rows.length,
    truncated: seen.size >= MAX_STATES,
    uncontractedScreens: rows.filter(row => !row.contracted).map(row => row.screen),
    uncontractedPaths: Object.fromEntries(rows.filter(row => !row.contracted).map(row => [row.screen, firstPaths[row.screen]])),
    crossPowerScreens,
    crossPowerPaths: Object.fromEntries(crossPowerScreens.map(screen => [screen, firstPaths[screen]])),
    errors: [...new Set(errors)].sort(),
    screens: rows
  };
}

const results = Object.fromEntries(Object.keys(plans).map(power => [power, auditPower(power)]));
fs.writeFileSync('reports/route-audit/remaining-powers-reachability.json', JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
const summary = Object.fromEntries(Object.entries(results).map(([power, result]) => [power, {
  exploredStates: result.exploredStates,
  reachedScreens: result.reachedScreens,
  uncontractedScreens: result.uncontractedScreens.length,
  crossPowerScreens: result.crossPowerScreens.length,
  errors: result.errors.length,
  truncated: result.truncated
}]));
console.log(JSON.stringify(summary, null, 2));
if (process.argv.includes('--gate') && Object.values(results).some(result =>
  result.truncated || result.errors.length || result.uncontractedScreens.length || result.crossPowerScreens.length
)) process.exitCode = 1;
