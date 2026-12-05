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
  closest(selector) { return selector === '[data-action]' && this.dataset.action ? this : null; }
  get offsetWidth() { return 100; }
}

const els = {}, listeners = {}, storage = {};
storage['fear-campaign-v3'] = JSON.stringify({
  version: 9, screen: 'tech-post-game', power: 'tech', clues: [], gear: [],
  seen: ['tech-creature-win'], done: [], day: 3, minutes: 900,
  stats: { stamina: 12, maxStamina: 20, luck: 8, maxLuck: 12, skill: 11, hero: 2 },
  combat: null, transition: 0, lastTest: null
});
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener(type, handler) { listeners[type] = handler; }
};
const context = {
  console, document, location: { search: '' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
const source = fs.readFileSync('app/assets/js/game.js', 'utf8')
  .replace('if(DEBUG)window.FEAR_DEBUG=', 'window.FEAR_DEBUG=');
vm.runInContext(source, context);

const debug = context.window.FEAR_DEBUG;
const click = action => listeners.click({ target: new El({ action }) });
assert.strictEqual(debug.getState().stats.hero, 7, 'old instant-win saves should receive the missing 5 Hero Points');
assert(debug.getState().done.includes('karpov'), 'old instant-win saves should migrate Karpov to captured');
debug.setState({
  screen: 'tech-creature-fight', power: 'tech', clues: [], gear: [], done: [], combat: null,
  stats: { stamina: 20, maxStamina: 20, luck: 12, maxLuck: 12, skill: 11, hero: 0 }
});
debug.jump('tech-creature-fight');
assert.match(els['#game'].innerHTML, /Skill 12, Stamina 14/);
assert.match(els['#game'].innerHTML, /data-action="fight-tech-carnage"/);

click('fight-tech-carnage');
const combat = debug.getState().combat;
assert.strictEqual(debug.getState().screen, 'combat');
assert.strictEqual(combat.name, 'Creature of Carnage');
assert.strictEqual(combat.skill, 12);
assert.strictEqual(combat.enemy, 14, 'normal play must start the Creature at 14 Stamina');
assert.strictEqual(combat.maxEnemy, 14);
assert.strictEqual(combat.win, 'carnagetech');
assert.strictEqual(combat.art, 'stadium-carnage.png');

debug.winFight();
assert.strictEqual(debug.getState().screen, 'tech-creature-win');
assert.strictEqual(debug.getState().stats.hero, 5);
assert(debug.getState().done.includes('karpov'));

console.log('PASS: Technological Skill fights the Creature of Carnage at Skill 12 / Stamina 14 and earns 5 Hero Points.');
