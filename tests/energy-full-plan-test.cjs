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
click('choose-energy');
expectScreen('energy-clues');
assert.deepEqual(state().clues, ['alchemistTarget']);
click('energy-intel-presidentRumor');
debug.jump('decision');
assert.deepEqual(actions(), ['energy-crowd', 'energy-park-arrive', 'newspaper', 'energy-office']);

click('energy-office');
assert.deepEqual(actions(), ['energy-office-civilian', 'energy-office-costume', 'energy-office-ignore']);
click('energy-office-costume');
const beforeRescueHero = state().stats.hero;
click('energy-office-rescue');
assert.equal(state().stats.hero, beforeRescueHero + 1);
click('energy-work-lunch');
assert.deepEqual(actions(), ['energy-shop-side', 'energy-lab-side']);
click('energy-shop-side');
click('energy-shop-yard');
const beforeShopBolt = state().stats.stamina;
click('energy-shop-blast-action');
assert.equal(state().stats.stamina, beforeShopBolt - 2);
click('energy-shop-child');
const beforeShopHero = state().stats.hero;
click('energy-shop-aftermath-action');
assert.equal(state().stats.hero, beforeShopHero - 1);
debug.setState({stats:{luck:11,maxLuck:12}});
const beforeShopLuck = state().stats.luck;
click('energy-shopkeeper-clue');
assert.equal(state().stats.luck, beforeShopLuck + 1);
assert(state().clues.includes('icequeenFile'));
click('nextday-radd');

// Continue through the later Energy route while its chronology is audited.
debug.jump('energy-games-department');
click('energy-fire-warriors');
const beforeFire = state().stats.stamina;
click('energy-fire-blast-1');
click('energy-fire-blast-2');
click('energy-fire-blast-3');
assert.equal(state().stats.stamina, beforeFire - 6);
const beforeFireHero = state().stats.hero;
click('energy-fire-chase');
assert(state().clues.includes('meetingDate28'));
click('energy-fire-captured');
assert.equal(state().stats.hero, beforeFireHero + 3);

click('energy-suspended');
assert.deepEqual(actions(), ['energy-wisneyland', 'energy-home-evening']);

debug.jump('energy-downtown');
assert.deepEqual(actions(), ['downtown-pizza']);
click('downtown-pizza');
click('downtown-disappearance');
assert.deepEqual(actions(), ['energy-van-lost', 'energy-bakery', 'energy-shopping']);
click('energy-bakery');
click('energy-bakery-clue');
click('energy-shopping');
assert.deepEqual(actions(), ['energy-record-shop', 'energy-jeweller-window']);
click('energy-record-shop');
click('energy-home-rest');
expectScreen('energy-home-rest');
assert.deepEqual(actions(), ['energy-natural-museum', 'energy-zoo', 'energy-circus']);
click('energy-natural-museum');
click('energy-dinosaurs');
click('energy-crimewatch-museum');
click('energy-egyptian-museum');
click('energy-egypt-tour');
click('energy-sarcophagus');
click('energy-library-or-grass');
click('energy-library');
click('library-police-chief');
click('library-devastator');
click('energy-devastator-withdraw');
click('energy-police-hq');
assert.deepEqual(actions(), ['energy-hospital', 'energy-mall', 'energy-aunt']);
click('energy-mall');

assert.deepEqual(actions(), ['energy-macabre', 'energy-market', 'energy-computer']);
click('energy-macabre');
const beforeMacabre = state().stats.stamina;
click('energy-macabre-blast');
assert.equal(state().stats.stamina, beforeMacabre - 2);
assert(state().clues.includes('clanceyBay'));

click('energy-after-macabre');
click('energy-concert-cancelled');
click('energy-whirls-court');
click('exhibition-tireless-butler');
click('exhibition-android-rampage');
assert.deepEqual(actions(), ['energy-utoshski-escape', 'energy-android']);
click('energy-android');
click('energy-android-stop');
assert(state().gear.includes('jammer'));
click('energy-after-android');
click('energy-football');
click('football-collapse');
click('football-creature');
const beforeKarpov = state().stats.stamina;
click('energy-karpov-blast');
assert.equal(state().stats.stamina, beforeKarpov - 2);
click('fight-karpov');
debug.winFight();
assert(state().clues.includes('meetingTime11'));
click('energy-after-karpov');
click('energy-meetingday');
assert.deepEqual(actions(), ['energy-meeting-airport', 'energy-meeting-town', 'energy-waterfront']);
click('energy-waterfront');
click('energy-waterfront-choice');
assert.deepEqual(actions(), ['energy-marina', 'energy-dockyard']);
click('energy-dockyard');
assert.deepEqual(actions(), ['energy-patrol-boat', 'energy-submarine', 'energy-battleship']);
click('energy-submarine');
const beforeEscape = state().stats.stamina;
click('energy-submarine-blast');
assert.equal(state().stats.stamina, beforeEscape - 2);
click('meeting');
click('jam');
click('fight-cyborg');
debug.winFight();
expectScreen('victory');

debug.setState({ screen: 'energy-fire-warriors', power: 'energy', clues: ['alchemistTarget'], gear: [], stats: { stamina: 20, maxStamina: 20 }, debugAim: false });
debug.jump('energy-fire-warriors');
click('energy-fire-blast-1');
expectScreen('energy-fire-miss');
assert.equal(state().stats.stamina, 14);

debug.setState({ screen: 'energy-shopping', power: 'energy', clues: [], gear: [], stats: { stamina: 10, maxStamina: 20, luck: 8, maxLuck: 12 } });
debug.jump('energy-shopping');
click('energy-jeweller-window');
assert.equal(state().stats.stamina, 16);
assert.equal(state().stats.luck, 9);
assert(state().clues.includes('poison'));

debug.setState({ screen: 'energy-lion-arrest', power: 'energy', stats: { hero: 5 } });
debug.jump('energy-lion-arrest');
click('energy-lion-release');
assert.equal(state().stats.hero, 3);
expectScreen('energy-crimewatch-museum');

debug.setState({ screen: 'energy-devastator-blast', power: 'energy', debugAim: true, stats: { stamina: 20, maxStamina: 20, skill: 11 } });
debug.jump('energy-devastator-blast');
click('energy-devastator-fire');
assert.equal(state().stats.stamina, 18);
expectScreen('energy-devastator-death');

debug.setState({ screen: 'energy-reincarnation', power: 'energy', debugAim: true, stats: { stamina: 20, maxStamina: 20, skill: 11 } });
debug.jump('energy-reincarnation');
click('energy-reincarnation-bolts');
assert.equal(state().stats.stamina, 16);
expectScreen('energy-reincarnation-win');

debug.setState({ screen: 'energy-murdock-reactor', power: 'energy', stats: { stamina: 20, maxStamina: 20, skill: 11 } });
debug.jump('energy-murdock-reactor');
click('energy-knox-reflected');
assert.equal(state().stats.stamina, 15);
assert.equal(state().stats.skill, 10);
expectScreen('energy-knox-reflected');

debug.setState({ screen: 'energy-park-arrive', power: 'energy', clues: ['alchemistTarget'], gear: [] });
debug.jump('energy-park-arrive');
assert.deepEqual(actions(), ['energy-park-glimpse', 'energy-park-costume']);
click('energy-park-costume');
assert.deepEqual(actions(), ['energy-park-body', 'energy-park-briefcase', 'energy-park-bushes']);
click('energy-park-body');
assert.deepEqual(actions(), ['energy-wayne-office', 'energy-wayne-home', 'energy-first-alert']);

debug.setState({ screen: 'energy-dogs-door', power: 'energy', debugDogRoll: 5, stats: { stamina: 20, maxStamina: 20 } });
debug.jump('energy-dogs-door');
click('energy-dogs-roll');
expectScreen('energy-dogs-lab');
const beforeDogBolts = state().stats.stamina;
for (let i = 0; i < 4; i++) click('energy-dog-blast');
expectScreen('energy-dogs-safe');
assert.equal(state().stats.stamina, beforeDogBolts - 8);

debug.setState({ screen: 'energy-radd-square', power: 'energy', energyRaddHits: 0, stats: { stamina: 20, maxStamina: 20, hero: 0 } });
debug.jump('energy-radd-square');
click('energy-radd-bolt');
expectScreen('energy-radd-power');
click('energy-radd-bolt');
expectScreen('energy-radd-win');
assert.equal(state().stats.stamina, 16);
assert.equal(state().stats.hero, 2);

debug.setState({ screen: 'energy-lab-choice', power: 'energy', stats: { stamina: 20, maxStamina: 20, skill: 11, hero: 3 } });
debug.jump('energy-lab-choice');
click('energy-lab-throw');
assert.equal(state().stats.skill, 10);
assert.equal(state().stats.hero, 1);

debug.setState({ screen: 'energy-lab-choice', power: 'energy', stats: { stamina: 20, maxStamina: 20, skill: 11, hero: 3 } });
debug.jump('energy-lab-choice');
click('energy-lab-smother');
assert.equal(state().stats.skill, 9);
click('energy-lab-throw-burned');
assert.equal(state().stats.skill, 9);
assert.equal(state().stats.hero, 1);

debug.setState({ screen: 'energy-waterfront', power: 'energy', clues: ['meetingDate28'], gear: ['jammer'] });
debug.jump('energy-waterfront');
assert.deepEqual(actions(), ['meeting-failure']);

debug.setState({ screen: 'energy-waterfront-choice', power: 'energy', clues: ['meetingDate28', 'meetingTime11'], gear: ['jammer'] });
debug.jump('energy-waterfront-choice');
click('energy-marina');
click('meeting-failure');
expectScreen('meeting-failure');

debug.setState({ screen: 'energy-dockyard', power: 'energy', clues: ['meetingDate28', 'meetingTime11', 'clanceyBay'], gear: ['jammer'] });
debug.jump('energy-dockyard');
click('energy-patrol-boat');
click('meeting-failure');
expectScreen('meeting-failure');

debug.setState({ screen: 'energy-meeting-airport', power: 'energy', clues: ['meetingDate28', 'meetingTime11'] });
debug.jump('energy-meeting-airport');
assert.deepEqual(actions(), ['energy-airport-xavier', 'energy-airport-summers', 'energy-airport-mccoy']);
click('energy-airport-xavier');
click('energy-airport-empty');
click('meeting-failure');
expectScreen('meeting-failure');

debug.setState({ screen: 'energy-meeting-town', power: 'energy', clues: [], gear: ['jammer'] });
debug.jump('energy-meeting-town');
assert.deepEqual(actions(), ['energy-town-building', 'energy-town-street', 'meeting-failure']);
click('energy-town-building');
click('energy-town-address');
click('energy-town-laundry');
click('energy-town-password');
click('trapdoor');
expectScreen('trapdoor');

debug.setState({ screen: 'energy-battleship', power: 'energy' });
debug.jump('energy-battleship');
assert.deepEqual(actions(), ['energy-battleship-engine', 'energy-battleship-cabin']);
click('energy-battleship-engine');
click('meeting-failure');
expectScreen('meeting-failure');

debug.setState({ screen: 'meeting', power: 'energy', clues: ['meetingDate28', 'meetingTime11', 'clanceyBay'], gear: [], stats: { stamina: 30, maxStamina: 30 } });
debug.jump('meeting');
assert.deepEqual(actions(), ['fight-cyborg-full']);
click('fight-cyborg-full');
click('attack');
click('attack');
click('attack');
expectScreen('cyborg-overpowered');

debug.setState({ screen: 'energy-submarine', power: 'energy', stats: { stamina: 1, maxStamina: 20 } });
debug.jump('energy-submarine');
click('energy-submarine-blast');
expectScreen('defeated');

debug.setState({ screen: 'energy-post-murdock', power: 'energy', clues: ['poison'], stats: { stamina: 20, maxStamina: 20, hero: 0 } });
debug.jump('energy-post-murdock');
assert.deepEqual(actions(), ['energy-poisoner-briefing', 'energy-pool']);
click('energy-poisoner-briefing');
assert.deepEqual(actions(), ['energy-poisoner-reservoir', 'energy-poisoner-dairy', 'energy-poisoner-drugstore']);
click('energy-poisoner-reservoir');
click('energy-poisoner-risk');
const beforePoisonerBolt = state().stats.stamina;
click('energy-poisoner-bolt');
assert.equal(state().stats.stamina, beforePoisonerBolt - 2);
click('energy-poisoner-captured');
assert.equal(state().stats.hero, 4);
assert(state().clues.includes('beastKingRaid'));

debug.setState({ screen: 'energy-pool-choice', power: 'energy', stats: { stamina: 20, maxStamina: 20, hero: 3 } });
debug.jump('energy-pool-choice');
click('energy-pool-rescue');
assert.equal(state().stats.stamina, 16);
assert.equal(state().stats.hero, 5);

debug.setState({ screen: 'energy-president', power: 'energy', clues: ['presidentPlot'], debugAim: true, stats: { stamina: 20, maxStamina: 20, skill: 11, hero: 0 } });
debug.jump('energy-president');
assert.deepEqual(actions(), ['energy-president-roof']);
click('energy-president-roof');
click('energy-president-roof-choice');
click('energy-president-bolt');
expectScreen('energy-president-bolt-hit');
assert.equal(state().stats.stamina, 18);
click('energy-president-bolt-finish');
assert.equal(state().stats.hero, 1);

debug.setState({ screen: 'energy-president-crowd', power: 'energy', stats: { stamina: 20, maxStamina: 20 } });
debug.jump('energy-president-crowd');
click('fight-energy-decoy');
click('attack');
click('attack');
expectScreen('energy-president-decoy-shot');
click('resume-energy-decoy');
expectScreen('combat');
debug.winFight();
expectScreen('energy-president-decoy-caught');

debug.setState({ screen: 'energy-president-roof-choice', power: 'energy', debugAim: false, stats: { stamina: 20, maxStamina: 20, skill: 11, hero: 0 } });
debug.jump('energy-president-roof-choice');
click('energy-president-bolt');
expectScreen('combat');
assert.equal(state().stats.stamina, 18);
debug.winFight();
expectScreen('energy-president-assassin-caught');
assert.equal(state().stats.hero, 6);

debug.setState({ screen: 'energy-market', power: 'energy' });
debug.jump('energy-market');
assert.deepEqual(actions(), ['energy-market-ignore', 'energy-market-thief']);
click('energy-market-thief');
expectScreen('energy-market-thief');

console.log('PASS: complete Energy Blast route, costs, aim miss, clue gates, decoys, no-Jammer loss and victory.');
