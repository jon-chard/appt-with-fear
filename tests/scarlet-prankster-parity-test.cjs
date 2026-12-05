const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor(dataset = {}) { this.dataset = dataset; this.classList = new ClassList(); this.style = {}; this.html = ''; this.textContent = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  closest(selector) { return selector === '[data-action]' && this.dataset.action ? this : null; }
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
const click = action => listeners.click({ target: new El({ action }) });
const state = () => debug.getState();

const routes = [
  { power: 'tech', action: 'fight-scarlet-shared', winScreen: 'shared-scarlet-win' },
  { power: 'psi', action: 'fight-scarlet-shared', winScreen: 'shared-scarlet-win' },
  { power: 'energy', action: 'fight-scarlet-shared', winScreen: 'shared-scarlet-win' },
  { power: 'strength', action: 'fight-scarlet-ordinary', winScreen: 'strength-scarlet-ordinary-win' },
  { power: 'strength', action: 'fight-scarlet', winScreen: 'strength-scarlet-win' },
  { power: 'energy', action: 'fight-energy-scarlet', winScreen: 'energy-scarlet-win' }
];

for (const route of routes) {
  debug.setState({
    screen: 'title', power: route.power, clues: [], gear: [], seen: [], done: [], combat: null,
    stats: { hero: 1, stamina: 20, maxStamina: 20, skill: 11, luck: 12, maxLuck: 12 }
  });
  click(route.action);
  const fight = state().combat;
  assert.equal(state().screen, 'combat', `${route.power}/${route.action}: must enter combat`);
  assert.equal(fight.name, 'Scarlet Prankster');
  assert.equal(fight.skill, 9);
  assert.equal(fight.listedStamina, 8);
  assert.equal(fight.art, 'scarlet-prankster-fight.png');
  debug.winFight();
  assert.equal(state().screen, route.winScreen, `${route.power}/${route.action}: wrong victory destination`);
  assert(state().done.includes('scarlet'), `${route.power}/${route.action}: capture not recorded`);
  assert.equal(state().stats.hero, 4, `${route.power}/${route.action}: expected +3 Hero`);
}

debug.setState({
  screen: 'title', power: 'tech', clues: [], gear: [], seen: [], done: [], combat: null,
  stats: { hero: 1, stamina: 20, maxStamina: 20, skill: 11, luck: 12, maxLuck: 12 }
});
debug.jump('shared-scarlet-fight');
assert.equal(state().done.includes('scarlet'), false, 'passage 90 narrative must not auto-defeat the Prankster');
assert.match(els['#game'].innerHTML, /data-action="fight-scarlet-shared"/);

console.log('PASS: every Scarlet Prankster branch uses the canonical Skill 9 / Stamina 8 combat and records its outcome.');
