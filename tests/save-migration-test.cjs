const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor() { this.classList = new ClassList(); this.style = {}; this.textContent = ''; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  get offsetWidth() { return 100; }
}

const gameSource = fs.readFileSync('app/assets/js/game.js', 'utf8');
const stats = hero => ({ stamina: 20, maxStamina: 20, luck: 12, maxLuck: 12, skill: 11, hero });
const legacyBase = {
  version: 9, screen: 'combat', power: 'tech', clues: [], gear: [], seen: ['alchemists-raid'], done: [],
  day: 1, minutes: 600, stats: stats(0), transition: 0, lastTest: null
};

function boot(saved) {
  const els = {}, storage = { 'fear-campaign-v3': JSON.stringify(saved) };
  const document = {
    querySelector(selector) { return els[selector] ??= new El(); },
    querySelectorAll() { return []; },
    addEventListener() {}
  };
  const quietConsole = { ...console, error() {} };
  const context = {
    console: quietConsole, document, location: { search: '?debug=1' }, URLSearchParams,
    localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
    setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
  };
  vm.createContext(context);
  vm.runInContext(gameSource, context);
  return context.window.FEAR_DEBUG;
}

// REQ-SPECIAL-002 #state: a live legacy aggregate fight becomes the Second Alchemist.
let debug = boot({ ...legacyBase, combat: {
  name: 'Two Alchemists', skill: 7, enemy: 13, maxEnemy: 13, hero: 20, maxHero: 20,
  round: 1, last: '', win: 'alchemist2', art: 'alchemists-raid.png', mental: false, limit: 0, limitScreen: ''
}});
assert.equal(debug.getState().version, 10);
assert.equal(debug.getState().combat.name, 'Second Alchemist');
assert.equal(debug.getState().combat.enemy, 7);
assert.equal(debug.getState().combat.win, 'alchemistsecondtech');
debug.winFight();
assert.equal(debug.getState().combat.name, 'Third Alchemist');

// REQ-SPECIAL-002 #state: repair the false victory already saved by the old fallback.
debug = boot({ ...legacyBase, screen: 'victory', combat: null, stats: stats(10) });
assert.equal(debug.getState().screen, 'alchemist-followers');
assert.equal(debug.getState().stats.hero, 0);

// REQ-COMBAT-002 #neg: an unknown outcome can never award final victory.
debug.setState({ screen: 'combat', stats: stats(0), combat: {
  name: 'Unknown Enemy', skill: 1, enemy: 1, maxEnemy: 1, listedStamina: 1, hero: 20, maxHero: 20,
  round: 1, last: '', win: 'unknown-outcome', art: '', mental: false, limit: 0, limitScreen: ''
}});
debug.winFight();
assert.equal(debug.getState().screen, 'defeated');
assert.equal(debug.getState().stats.hero, 0);

// The registered final Cyborg outcome still awards the real ending.
debug.setState({ screen: 'combat', stats: stats(0), combat: {
  name: 'Titanium Cyborg', skill: 9, enemy: 1, maxEnemy: 10, listedStamina: 10, hero: 20, maxHero: 20,
  round: 1, last: '', win: 'cyborg', art: 'cyborg-showdown.png', mental: false, limit: 0, limitScreen: ''
}});
debug.winFight();
assert.equal(debug.getState().screen, 'victory');
assert.equal(debug.getState().stats.hero, 10);

console.log('PASS: legacy Alchemist saves migrate safely and unknown combat outcomes cannot award final victory.');
