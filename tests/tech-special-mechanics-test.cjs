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
const actions = () => [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);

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
click('fight-tech-dog');
assert.strictEqual(debug.getState().combat.name, 'First Radiation Dog · 1 of 4');
debug.winFight();
click('fight-tech-dog');
assert.strictEqual(debug.getState().combat.name, 'Second Radiation Dog · 2 of 4');
debug.winFight();
assert.strictEqual(debug.getState().screen, 'tech-dogs-return');
assert.strictEqual(debug.getState().dogsSecured, 2);
click('tech-dogs-enter-lab');
assert.match(els['#game'].innerHTML, /2 dogs remain in the laboratory/);
assert.match(els['#game'].innerHTML, /already secured 2 of four/);
click('fight-tech-dog');
assert.strictEqual(debug.getState().combat.name, 'Third Radiation Dog · 3 of 4');
debug.winFight();
assert.match(els['#game'].innerHTML, /1 dog remains in the laboratory/);
click('fight-tech-dog');
assert.strictEqual(debug.getState().combat.name, 'Fourth Radiation Dog · 4 of 4');
debug.winFight();
assert.strictEqual(debug.getState().screen, 'tech-dogs-safe');
assert.strictEqual(debug.getState().dogsSecured, 4);
assert.strictEqual(debug.getState().stats.hero, 4);

// Saved games from before the explicit counter infer progress from the remaining pack.
debug.setState({
  screen: 'tech-dogs-lab', power: 'tech', dogStage: 'lab', dogsRemaining: 2, dogsLab: 2,
  dogsSecured: undefined, combat: null
});
debug.jump('tech-dogs-lab');
assert.match(els['#game'].innerHTML, /already secured 2 of four/);
click('fight-tech-dog');
assert.strictEqual(debug.getState().combat.name, 'Third Radiation Dog · 3 of 4');

// Passage 241 returns to 362, but the captured Ice Queen must not remain selectable.
debug.setState({
  screen: 'tech-icequeen-laser', power: 'tech', clues: ['icequeenFile'], done: [], debugLuck: true,
  stats: { stamina: 20, maxStamina: 20, luck: 12, maxLuck: 12, skill: 11, hero: 0 }, combat: null
});
click('tech-icequeen-luck');
assert.strictEqual(debug.getState().screen, 'tech-icequeen-win');
assert(debug.getState().done.includes('icequeen'));
assert(debug.getState().clues.includes('avenue'));
assert.strictEqual(debug.getState().stats.hero, 4);
click('tech-after-pool');
assert.deepStrictEqual(actions(), ['tech-football', 'tech-army-base']);

for (const [power, screen, forbidden] of [
  ['tech', 'tech-after-pool', 'tech-icequeen'],
  ['psi', 'psi-after-pool', 'psi-icequeen'],
  ['energy', 'energy-after-pool', 'energy-icequeen']
]) {
  debug.setState({ screen, power, clues: ['icequeenFile', 'avenue'], done: [], combat: null });
  debug.jump(screen);
  assert(!actions().includes(forbidden), `${power}: an existing 3rd Avenue clue must close the Ice Queen lead`);
}

console.log('PASS: Tech shark wound limit and Radiation Dog counts match the book.');
