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
const click = action => listeners.click({ target: new El({ action }) });
const state = () => debug.getState();
const actions = () => [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);
const expectScreen = screen => assert.equal(state().screen, screen);

click('new');
click('choose-psi');
click('psi-intel-brainChild');
debug.jump('decision');
click('psi-crowd-entry');
click('psi-crowd-powergate');
click('psi-crowd');
click('psi-office-arrive');
click('psi-office-ignore');
click('psi-work-lunch');
click('psi-shop-side');
click('psi-shop-yard');
click('psi-shop-grab');
click('psi-shop-reprimand');
click('nextday-radd');
expectScreen('nextday-radd');
assert.deepEqual(actions(), ['radd-square', 'cowfield-dairy']);

click('cowfield-dairy');
click('cowfield-tiger');
click('fight-tiger');
debug.winFight();
click('finish-tiger');
expectScreen('psi-tiger-police');
assert(state().clues.includes('fifth'));
assert(state().clues.includes('mantrapper'));

click('rainy-work');
click('work-suspended');
click('psi-home-evening');
click('psi-quiet-night');
click('psi-downtown');
click('downtown-pizza');
click('downtown-disappearance');
click('psi-bakery');
const beforeBakery = state().stats.stamina;
click('psi-read-bakery');
assert.equal(state().stats.stamina, beforeBakery - 2);
assert(state().clues.includes('street209'));
click('psi-bakery-outside');
assert.deepEqual(actions(), ['mantrapper-warehouse', 'psi-shopping-resume']);
click('mantrapper-warehouse');
click('fight-mantrapper');
debug.winFight();
expectScreen('mantrapper-win');
assert(state().clues.includes('knox'));

click('psi-shopping-resume');
click('psi-record-shop');
click('psi-murdock-day');
click('murdock-briefing');
click('murdock-knox-threat');
assert.deepEqual(actions(), ['psi-knox-shortcut', 'psi-murdock-reactor', 'psi-murdock-tests']);
click('psi-knox-shortcut');
click('psi-knox-shortcut-win');
assert(state().gear.includes('jammer'));
click('psi-post-murdock');
click('psi-stanley-pool');
const beforePool = state().stats.stamina;
click('psi-free-swimmers');
assert.equal(state().stats.stamina, beforePool - 4);
click('psi-after-pool');
click('psi-army-base');
click('psi-council-false-alarm');
click('psi-meetingday');
expectScreen('psi-meetingday');
assert.deepEqual(actions(), ['psi-meeting-airport', 'psi-meeting-town', 'psi-meeting-waterfront']);

click('psi-meeting-town');
click('psi-location');
assert.deepEqual(actions(), ['psi-diner-decoy', 'psi-pawnbroker-read']);
const beforePawnbroker = state().stats.stamina;
click('psi-pawnbroker-read');
assert.equal(state().stats.stamina, beforePawnbroker - 2);
click('psi-trapdoor');
click('meeting');
assert.deepEqual(actions(), ['jam']);
click('jam');
click('fight-cyborg');
debug.winFight();
expectScreen('victory');

debug.setState({ screen: 'meeting', power: 'psi', gear: [], stats: { stamina: 20, maxStamina: 20 } });
debug.jump('meeting');
assert.deepEqual(actions(), ['fight-cyborg-full']);
click('fight-cyborg-full');
click('attack');
click('attack');
click('attack');
expectScreen('cyborg-overpowered');

debug.setState({ screen: 'psi-murdock-reactor', power: 'psi', stats: { stamina: 20, skill: 11 } });
click('fight-knox');
assert.deepEqual(actions(), ['attack', 'break-knox']);
click('break-knox');
assert.equal(state().combat.mental, false);
debug.winFight();
expectScreen('psi-knox-physical-win');

debug.setState({ screen: 'psi-lion-cage', power: 'psi', stats: { stamina: 20, skill: 11 } });
debug.jump('psi-lion-cage');
click('psi-lion-read');
expectScreen('psi-lion-thoughts');
assert.equal(state().stats.stamina, 18, 'reading the lion-tamer must cost 2 Stamina');

debug.setState({ screen: 'psi-library', power: 'psi', stats: { stamina: 20, skill: 11 } });
debug.jump('psi-library');
click('library-police-chief');
click('library-devastator');
click('psi-devastator-read');
expectScreen('psi-devastator-choice');
assert.equal(state().stats.stamina, 18, 'probing the Devastator must cost 2 Stamina');
const beforeDevastatorHero = state().stats.hero;
click('fight-psi-devastator');
debug.winFight();
expectScreen('psi-devastator-win');
assert.equal(state().stats.hero, beforeDevastatorHero + 5, 'defeating the Devastator awards 5 Hero Points');

debug.setState({ screen: 'psi-president-crowd', power: 'psi', stats: { stamina: 20, skill: 11, hero: 0 }, combat: null });
debug.jump('psi-president-crowd');
click('fight-psi-decoy');
click('attack');
click('attack');
expectScreen('psi-president-decoy-shot');
click('resume-psi-decoy');
expectScreen('combat');
click('attack');
expectScreen('psi-president-decoy-caught');

debug.setState({
  screen: 'combat', power: 'psi', stats: { stamina: 20, skill: 11 },
  combat: { name: 'Ice Queen', skill: 30, enemy: 8, maxEnemy: 8, hero: 20, maxHero: 20, round: 1, last: '', win: 'icequeenpsi', art: 'ice-queen.png', mental: false, limit: 0, limitScreen: '' }
});
debug.jump('combat');
click('attack');
assert.equal(state().stats.skill, 10, 'each Ice Queen hit must reduce Skill by 1');

debug.setState({ screen: 'psi-peter-labs', power: 'psi', clues: [], stats: { stamina: 20, skill: 11, luck: 12, hero: 0 }, combat: null });
debug.jump('psi-peter-labs');
click('psi-subdue-dogs');
assert.equal(state().stats.stamina, 18, 'subduing the Radiation Dogs must cost 2 Stamina');
expectScreen('psi-dogs-one');
click('fight-psi-dog'); debug.winFight();
expectScreen('psi-dogs-return');
click('psi-dogs-enter-lab');
for (let dog = 0; dog < 3; dog++) { click('fight-psi-dog'); debug.winFight(); }
expectScreen('psi-dogs-aftermath');
assert.equal(state().stats.hero, 4, 'a clean Radiation Dog rescue awards 4 Hero Points');

debug.setState({ screen: 'airport', power: 'psi', clues: [], stats: { stamina: 20, skill: 11 }, combat: null });
debug.jump('airport');
assert.deepEqual(actions(), ['psi-airport-vision']);
click('psi-airport-vision');
assert.equal(state().stats.stamina, 18, 'the cockpit vision must cost 2 Stamina');
click('psi-airport-passenger');
assert.equal(state().stats.stamina, 16, 'telepathically commanding a passenger must cost another 2 Stamina');
expectScreen('psi-airport-passenger');

debug.setState({ screen: 'beach', power: 'psi', stats: { stamina: 20 }, combat: null });
debug.jump('beach');
click('psi-shark-power');
assert.equal(state().stats.stamina, 18, 'slowing the shark with Psi-Powers must cost 2 Stamina');
expectScreen('psi-shark-power');

debug.setState({ screen: 'radd-square', power: 'psi', stats: { stamina: 20 }, combat: null });
debug.jump('radd-square');
click('psi-radd-power');
assert.equal(state().stats.stamina, 18, 'heating the Radd Square fountain must cost 2 Stamina');
expectScreen('psi-radd-power');

console.log('PASS: complete Psi plan route, Psi costs, special combats, clue gates, meeting failures and victory.');
