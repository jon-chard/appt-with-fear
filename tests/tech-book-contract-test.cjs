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
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);
const debug = context.window.FEAR_DEBUG;

const contracts = [
  ['decision', ['tech-crowd', 'tech-park-arrive', 'newspaper', 'tech-office']],
  ['tech-crowd', ['tech-crowd-civilian', 'tech-crowd-costume']],
  ['tech-crowd-civilian', ['tech-crowd-home', 'tech-crowd-police']],
  ['tech-crowd-silenced', ['tech-office', 'tech-park-late']],
  ['tech-crowd-police', ['tech-park-late', 'newspaper', 'tech-office']],
  ['tech-park-arrive', ['tech-park-glimpse', 'tech-park-costume']],
  ['tech-park-costume', ['tech-park-body', 'tech-park-briefcase', 'tech-park-bushes']],
  ['tech-park-body', ['tech-wayne-office', 'tech-wayne-home', 'tech-first-alert']],
  ['tech-park-briefcase', ['tech-wayne-home', 'tech-wayne-office', 'tech-first-alert']],
  ['tech-first-alert', ['tech-peter-labs', 'airport']],
  ['tech-office', ['tech-office-street', 'tech-office-costume', 'tech-office-ignore']],
  ['tech-office-street', ['tech-office-costume', 'tech-office-wait']],
  ['tech-office-costume', ['tech-office-rescue', 'tech-office-costume-wait']],
  ['tech-work-lunch', ['tech-shop-side', 'tech-lab-side']],
  ['tech-shop-side', ['tech-shop-yard', 'tech-shop-cover']],
  ['tech-shop-yard', ['tech-shop-gadget', 'tech-shop-grab']],
  ['tech-shop-aftermath', ['nextday-radd', 'tech-shopkeeper-clue']],
  ['tech-airport-nextday', ['tech-radd-square', 'pickpocket-chase']],
  ['tech-final-building', ['tech-laundry', 'tech-chomsky']],
  ['tech-chomsky', ['tech-chomsky-search', 'tech-chomsky-password']],
  ['tech-laundry', ['tech-laundry-search', 'tech-password']],
  ['tech-laundry-search', ['tech-chomsky', 'meeting-failure']],
  ['tech-password', ['tech-duck', 'trapdoor']]
  ,['alchemist-ambush-lucky', ['alchemist-confuser-choice', 'fight-alchemist-three']]
  ,['alchemist-confuser-choice', ['alchemist-confuser-use', 'fight-alchemist-three']]
  ,['tech-theatre', ['tech-theatre-wait', 'tech-theatre-backstage', 'tech-after-leisure']]
  ,['tech-theatre-backstage', ['tech-theatre-room-one', 'tech-theatre-room-two', 'tech-theatre-room-three-fight']]
  ,['tech-theatre-room-one', ['tech-theatre-room-two', 'tech-theatre-room-three-empty']]
  ,['tech-theatre-room-two', ['tech-theatre-room-one', 'tech-theatre-room-three-empty']]
  ,['tech-dogs-door', ['tech-dogs-roll']]
  ,['tech-dogs-crowd', ['tech-dogs-crowd-fight']]
  ,['tech-dogs-crowd-fight', ['fight-tech-dog']]
  ,['tech-dogs-return', ['tech-dogs-enter-lab']]
  ,['tech-dogs-lab', ['fight-tech-dog']]
  ,['tech-creature-choice', ['tech-creature-fight', 'tech-creature-help']]
  ,['tech-creature-fight', ['fight-tech-carnage']]
  ,['tech-poisoner-reservoir', ['tech-poisoner-device']]
  ,['tech-poisoner-device', ['tech-poisoner-clerk']]
  ,['tech-president-roof', ['fight-tech-assassin']]
  ,['tech-mantrapper-warehouse', ['tech-mantrapper-death', 'fight-tech-mantrapper']]
];

const conditionalContracts = [
  ['tech-bakery-search', ['mantrapper'], ['tech-mantrapper-warehouse', 'tech-shopping']],
  ['tech-lion-cage', ['ringSecret'], ['tech-ring-office', 'tech-lion-arrest', 'tech-lion-evidence']],
  ['tech-egypt-tour', ['mustapha'], ['tech-mustapha', 'tech-sarcophagus']],
  ['tech-after-pool', ['icequeenFile'], ['tech-icequeen', 'tech-football', 'tech-army-base']],
  ['tech-poisoner-briefing', ['poison'], ['tech-poisoner-reservoir', 'tech-poisoner-dairy', 'tech-poisoner-drugstore']],
  ['tech-president', ['presidentPlot'], ['tech-president-roof', 'tech-president-coffee', 'tech-president-crowd']]
];

function actions() {
  return [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);
}

const failures = [];
for (const [screen, expected] of contracts) {
  try {
    debug.setState({
      screen, power: 'tech', clues: ['alchemistTarget', 'brainChild', 'address', 'avenue', 'password'],
      gear: ['neutralizer', 'extinguisher', 'analyser', 'jammer'], seen: [], done: [], combat: null
    });
    debug.jump(screen);
    assert.deepStrictEqual(actions(), expected);
  } catch (error) { failures.push(`${screen}: ${error.message}`); }
}

for (const [screen, clues, expected] of conditionalContracts) {
  try {
    debug.setState({
      screen, power: 'tech', clues,
      gear: ['neutralizer', 'extinguisher', 'analyser', 'jammer'], seen: [], done: [], combat: null
    });
    debug.jump(screen);
    assert.deepStrictEqual(actions(), expected);
  } catch (error) { failures.push(`${screen} (conditional): ${error.message}`); }
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} Technological Skill contract violation(s)`);
  failures.forEach(failure => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`PASS: ${contracts.length + conditionalContracts.length} Technological Skill decision contracts match the book.`);
