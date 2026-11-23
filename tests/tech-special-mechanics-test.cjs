const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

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
const deterministicMath = Object.create(Math);
let rolls = [0, 0, .999, .999];
deterministicMath.random = () => rolls.shift() ?? 0;
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math: deterministicMath, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);
const debug = context.window.FEAR_DEBUG;
const click = action => listeners.click({ target: new El({ action }) });

// Passage 294: the shark escapes immediately after its fourth successful wound.
debug.setState({
  screen: 'combat', power: 'tech', sharkWounds: 0,
  stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 },
  combat: { name: 'Ripper Shark', skill: 10, enemy: 8, maxEnemy: 8, hero: 30, maxHero: 30, round: 1, last: '', win: 'shark', art: 'starkers-beach.png', mental: false, limit: 0 }
});
for (let wound = 1; wound <= 4; wound++) {
  rolls.push(0, 0, .999, .999);
  click('attack');
}
assert.strictEqual(debug.getState().screen, 'beach-shark-loss');

// Passages 237/132/82/193/120: escaped dogs are fought first, then those in the lab.
debug.setState({
  screen: 'tech-dogs-door', power: 'tech', debugDogRoll: 2, dogBites: 0,
  stats: { stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 },
  combat: null
});
click('tech-dogs-roll');
assert.deepStrictEqual(
  { screen: debug.getState().screen, remaining: debug.getState().dogsRemaining, lab: debug.getState().dogsLab },
  { screen: 'tech-dogs-crowd', remaining: 2, lab: 2 }
);
click('tech-dogs-crowd-fight');
for (let dog = 0; dog < 2; dog++) { click('fight-tech-dog'); debug.winFight(); }
assert.strictEqual(debug.getState().screen, 'tech-dogs-return');
click('tech-dogs-enter-lab');
for (let dog = 0; dog < 2; dog++) { click('fight-tech-dog'); debug.winFight(); }
assert.strictEqual(debug.getState().screen, 'tech-dogs-safe');
assert.strictEqual(debug.getState().stats.hero, 4);

console.log('PASS: Tech shark wound limit and Radiation Dog counts match the book.');
