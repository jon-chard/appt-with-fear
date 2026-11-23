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
const expectActions = (screen, expected, patch = {}) => {
  debug.setState({ power: 'strength', clues: ['scarletResidence'], gear: [], ...patch });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), expected, screen);
};

click('new');
click('choose-strength');
assert.equal(state().stats.skill, 13);
assert(state().clues.includes('scarletResidence'));
click('strength-intel-presidentRumor');
debug.jump('decision');
assert.deepStrictEqual(actions(), ['strength-crowd', 'strength-park-arrive', 'strength-newspaper', 'strength-office']);

expectActions('strength-crowd-civilian', ['strength-crowd-home', 'strength-crowd-police']);
expectActions('strength-crowd-police', ['strength-park-late', 'strength-newspaper', 'strength-office']);
expectActions('strength-park-arrive', ['strength-park-glimpse', 'strength-park-costume']);
expectActions('strength-park-costume', ['strength-park-body', 'strength-park-briefcase', 'strength-park-bushes']);
expectActions('strength-office-civilian', ['strength-office-costume', 'strength-office-civilian-wait']);
expectActions('strength-office-rescue-win', ['strength-lunch']);
expectActions('strength-lunch', ['strength-shop-thief', 'strength-lab-explosion']);
expectActions('strength-bank-manager', ['strength-bank-records', 'strength-bank-detective', 'strength-bank-guard']);
expectActions('strength-bank-guard', ['strength-bank-vault', 'strength-bank-depart']);
expectActions('strength-beach', ['strength-beach-attack']);
expectActions('strength-beach-attack', ['fight-strength-shark']);
expectActions('strength-shop-thief', ['strength-shop-yard', 'strength-shop-cover']);
expectActions('strength-shop-aftermath', ['strength-shop-nextday', 'strength-shop-lecture']);
expectActions('strength-lab-choice', ['strength-lab-throw', 'strength-lab-smother', 'strength-lab-extinguisher']);
expectActions('strength-day-two', ['strength-pickpocket', 'strength-cowfield']);
expectActions('strength-shop-nextday', ['strength-radd', 'strength-cowfield']);
expectActions('strength-cowfield', ['fight-strength-bronski', 'strength-tiger']);

expectActions('strength-park-bushes', ['strength-park-search']);
debug.setState({ power: 'strength', stats: { luck: 9 }, debugLuck: false });
debug.jump('strength-park-bushes');
click('strength-park-search');
assert.equal(state().screen, 'strength-park-miss');
assert.equal(state().stats.luck, 8, 'the Audubon Park search must spend one Luck point');
expectActions('strength-park-medallion', ['strength-medallion-police', 'strength-medallion-jeweller']);
expectActions('strength-medallion-jeweller', ['strength-first-alert']);

expectActions('strength-peter-labs', ['strength-dogs-door']);
expectActions('strength-dogs-door', ['strength-dogs-roll']);
debug.setState({ power: 'strength', debugDogRoll: 2 });
debug.jump('strength-dogs-door');
click('strength-dogs-roll');
assert.equal(state().screen, 'strength-dogs-crowd');
assert.equal(state().dogsRemaining, 2);
assert.equal(state().dogsLab, 2);
click('strength-dogs-crowd-fight');
click('fight-strength-dog');
assert.equal(state().combat.name, 'First Radiation Dog · 1 of 4');
assert.equal(state().combat.skill, 7);
assert.equal(state().combat.win, 'dogsstrength');
debug.winFight();
assert.equal(state().dogsRemaining, 1);

for (const roll of [1, 2, 3, 4, 5, 6]) {
  debug.setState({
    power: 'strength', debugDogRoll: roll, dogRoll: 0, dogBites: 0,
    dogsFought: 0, dogsSecured: 0, dogsRemaining: 0, dogsLab: 0,
    stats: { skill: 13, stamina: 30, maxStamina: 30 }
  });
  debug.jump('strength-dogs-door');
  click('strength-dogs-roll');
  const escaped = roll <= 4 ? roll : 0;
  assert.equal(state().dogsLab, 4 - escaped, `roll ${roll}: dogs left in laboratory`);
  if (roll <= 4) {
    assert(els['#game'].innerHTML.includes(`${escaped} of the four Radiation Dogs`), `roll ${roll}: escaped count is visible`);
  } else {
    assert(els['#game'].innerHTML.includes('4 dogs remain in the laboratory'), `roll ${roll}: laboratory count is visible`);
  }
  let fights = 0;
  while (state().screen !== 'strength-dogs-safe') {
    if (state().screen === 'strength-dogs-crowd') click('strength-dogs-crowd-fight');
    else if (state().screen === 'strength-dogs-return') click('strength-dogs-enter-lab');
    else if (state().screen === 'strength-dogs-crowd-fight' || state().screen === 'strength-dogs-lab') {
      click('fight-strength-dog');
      fights++;
      assert.equal(state().combat.name, `${['First', 'Second', 'Third', 'Fourth'][fights - 1]} Radiation Dog · ${fights} of 4`);
      debug.winFight();
    } else assert.fail(`roll ${roll}: unexpected dog screen ${state().screen}`);
  }
  assert.equal(fights, 4, `roll ${roll}: exactly four dogs must be fought`);
  assert.equal(state().dogsSecured, 4, `roll ${roll}: all four dogs must be secured`);
  assert(els['#game'].innerHTML.includes('All four dogs secured'), `roll ${roll}: completion count is visible`);
}
debug.jump('strength-dogs-safe');
assert.deepStrictEqual(actions(), ['strength-dogs-home', 'strength-dogs-autographs']);
expectActions('strength-dogs-home', ['strength-cowfield']);
expectActions('strength-dogs-autographs', ['strength-shop-thief']);

expectActions('strength-rainy-return', ['strength-work-road']);
expectActions('strength-work-road', ['strength-boss-gift', 'strength-suspended-home']);
expectActions('strength-boss-gift', ['strength-boss-book', 'strength-games-department']);
expectActions('strength-games-department', ['strength-games-confrontation']);
expectActions('strength-games-confrontation', ['strength-fire-warriors']);
expectActions('strength-fire-warriors', ['fight-strength-fire-warrior']);
debug.jump('strength-fire-warriors');
assert(els['#game'].innerHTML.includes('assets/images/fire-warriors-department-store.png'));
click('fight-strength-fire-warrior');
assert.equal(state().combat.art, 'fire-warriors-department-store.png');

expectActions('strength-airport', ['strength-airport-flight']);
expectActions('strength-airport', ['strength-airport-susan'], { clues: ['scarletResidence', 'susanne'] });
debug.setState({ power: 'strength', clues: [] });
debug.jump('strength-airport-flight');
click('fight-strength-tormentor');
assert.equal(state().combat.name, 'The Tormentor');
assert.equal(state().combat.skill, 8);
assert.equal(state().combat.enemy, 9);
assert.equal(state().combat.limit, 10);
assert.equal(state().combat.limitScreen, 'strength-airport-crash');
debug.jump('strength-airport-save');
assert(state().clues.includes('meetingDate27'));

expectActions('strength-nextday', ['strength-pickpocket', 'strength-radd']);
expectActions('strength-suspended', ['strength-wisneyland', 'strength-downtown']);
expectActions('strength-wisneyland', ['strength-big-dipper', 'strength-funhouse', 'strength-dodgems']);
expectActions('strength-scarlet-search', ['strength-rotating-room', 'strength-trampolines', 'strength-mirrors']);
expectActions('wisneyland-depart', ['strength-downtown', 'strength-home-rest', 'strength-theatre']);
expectActions('strength-downtown', ['downtown-pizza']);
expectActions('downtown-pizza', ['downtown-disappearance']);
expectActions('downtown-disappearance', ['strength-van', 'strength-bakery', 'strength-shopping']);
expectActions('strength-home-rest', ['strength-museum', 'strength-zoo', 'strength-circus']);
expectActions('strength-theatre', ['strength-theatre-outside', 'strength-theatre-backstage', 'strength-theatre-home']);

expectActions('strength-murdock-day', ['murdock-briefing']);
expectActions('murdock-briefing', ['murdock-knox-threat']);
expectActions('murdock-knox-threat', ['strength-murdock-reactor', 'strength-murdock-tests']);
expectActions('strength-murdock-tests', ['strength-knox-car-lost', 'strength-murdock-reactor']);
debug.setState({ power: 'strength', gear: [], clues: ['scarletResidence'] });
debug.jump('strength-knox-win');
assert(state().gear.includes('jammer'));
assert.deepStrictEqual(actions(), ['strength-post-knox']);
expectActions('strength-post-knox', ['strength-poisoner-briefing', 'strength-stanley-pool']);
expectActions('strength-poisoner-briefing', ['strength-poisoner-dairy', 'strength-poisoner-drugstore']);
expectActions('strength-pool-fail', ['strength-football', 'strength-army-base']);

expectActions('strength-meetingday', ['strength-meeting-airport', 'strength-meeting-town', 'strength-meeting-waterfront']);
expectActions('strength-meeting-airport', ['strength-xavier', 'strength-wrong-hangar', 'strength-wrong-hangar']);
expectActions('strength-xavier', ['strength-xavier-wait'], { clues: ['scarletResidence', 'meetingDate27', 'meetingTime9'] });
expectActions('strength-xavier', ['meeting-failure'], { clues: ['scarletResidence', 'meetingDate27'] });
expectActions('strength-jet', ['strength-jam'], { gear: ['jammer'] });
expectActions('strength-jet', ['fight-cyborg-full']);

debug.setState({
  power: 'strength', screen: 'combat', stats: { skill: 13, stamina: 30, maxStamina: 30 },
  combat: { name: 'Fountain Creature', skill: 10, enemy: 20, maxEnemy: 20, hero: 30, maxHero: 30, round: 1, last: '', win: 'strengthfountain', art: 'radd-square.png', mental: false, limit: 0 }
});
click('attack');
assert.match(state().combat.last, /Your dice \d+ \+ Skill 18 = \d+ · Fountain Creature dice \d+ \+ Skill 10 = \d+/);

for (const [screen, asset] of [
  ['strength-radd', 'radd-square.png'],
  ['strength-poisoner-dairy', 'cowfield-dairy.png'],
  ['strength-wisneyland', 'wisneyland-midway.png']
]) {
  debug.jump(screen);
  assert(els['#game'].innerHTML.includes(`assets/images/${asset}`), `${screen} should use ${asset}`);
}

console.log('PASS: Super Strength opening, Luck search, medallion outcomes, Radiation Dogs, Tormentor fight, state gates, ride branches, passage 103 trees, post-Murdock act, finale alternatives, combat display and art.');
