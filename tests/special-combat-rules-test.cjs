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
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener(type, handler) { listeners[type] = handler; }
};
const deterministicMath = Object.create(Math);
let rolls = [];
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
const state = () => debug.getState();
const baseStats = () => ({ stamina: 30, maxStamina: 30, luck: 12, maxLuck: 12, skill: 11, hero: 0 });
const losingRound = (specialRoll = 0) => { rolls.push(0, 0, .999, .999, specialRoll); click('attack'); };
const winningRound = () => { rolls.push(.999, .999, 0, 0); click('attack'); };

// REQ-SPECIAL-001 #pos/#state: every power route uses the Serpent bite and day recovery.
for (const outcome of ['serpenttech', 'serpentpsi', 'serpentenergy', 'serpentstrength']) {
  debug.setState({ day: 1, minutes: 600, screen: 'combat', power: outcome.slice(7), stats: baseStats(), serpentSkillLoss: 0, combat: {
    name: 'The Serpent', skill: 30, enemy: 8, maxEnemy: 8, listedStamina: 8, hero: 30, maxHero: 30,
    round: 1, last: '', win: outcome, art: 'serpent-theatre.png', mental: false, limit: 0, limitScreen: ''
  }});
  losingRound(0);
  assert.equal(state().stats.skill, 10, `${outcome} must lose Skill on a bite`);
  assert.equal(state().serpentSkillLoss, 1);
}
debug.setState({ day: 1, minutes: 1400, screen: 'tech-serpent-win', stats: baseStats(), serpentSkillLoss: 2, serpentPoisonDay: 1, combat: null });
debug.jump('nextday-radd');
assert.equal(state().day, 2);
assert.equal(state().stats.skill, 13);
assert.equal(state().serpentSkillLoss, 0);

// REQ-SPECIAL-002 #pos/#neg: bank leader gas and three separate enemies.
debug.setState({ screen: 'alchemists-raid', power: 'tech', stats: baseStats(), combat: null });
click('fight-alchemist-leader');
assert.equal(state().combat.name, 'First Alchemist');
debug.winFight();
assert.equal(state().screen, 'alchemist-followers');
click('fight-alchemist-second-tech');
assert.deepEqual([state().combat.name, state().combat.skill, state().combat.listedStamina], ['Second Alchemist', 7, 7]);
debug.winFight();
assert.deepEqual([state().combat.name, state().combat.skill, state().combat.listedStamina], ['Third Alchemist', 7, 6]);
debug.winFight();
assert.equal(state().screen, 'alchemists-win');

debug.setState({ screen: 'alchemists-raid', power: 'tech', stats: baseStats(), combat: null });
click('fight-alchemist-three');
assert.equal(state().combat.win, 'alchemistfirsttech');
debug.winFight();
assert.equal(state().combat.name, 'Second Alchemist');
debug.winFight();
assert.equal(state().combat.name, 'Third Alchemist');

debug.setState({ screen: 'alchemists-raid', power: 'tech', stats: baseStats(), combat: null, debugLuck: true });
click('fight-alchemist-leader');
state().combat;
debug.setState({ combat: { ...state().combat, skill: 30 } });
losingRound();
assert.match(state().combat.last, /Skill 16/, 'leader precaution must deduct 2 Attack Strength');
assert.equal(state().screen, 'combat', 'a Lucky leader hit continues combat');

debug.setState({ screen: 'alchemists-raid', power: 'tech', stats: baseStats(), combat: null, debugLuck: false });
click('fight-alchemist-leader');
debug.setState({ combat: { ...state().combat, skill: 30 } });
losingRound();
assert.equal(state().screen, 'alchemist-gas');
assert.equal(state().stats.skill, 10);
assert.equal(state().stats.stamina, 26);

// REQ-SPECIAL-003 #boundary/#state: the post-hit dog table distinguishes lab and crowd wounds.
const dogCombat = stage => ({ screen: 'combat', power: 'tech', dogStage: stage, dogBites: 0, stats: baseStats(), combat: {
  name: 'First Radiation Dog', skill: 30, enemy: 5, maxEnemy: 5, listedStamina: 5, hero: 30, maxHero: 30,
  round: 1, last: '', win: 'dogstech', art: 'peter-laboratories-dogs.png', mental: false, limit: 0, limitScreen: ''
}});
debug.setState({ ...dogCombat('lab'), debugLuck: true });
losingRound(.999);
assert.equal(state().stats.stamina, 27, 'Lucky radioactive bite must cost 3 Stamina total');
assert.equal(state().screen, 'combat');

debug.setState({ ...dogCombat('lab'), debugLuck: false });
losingRound(.999);
assert.equal(state().screen, 'defeated', 'Unlucky radioactive bite must be fatal');

debug.setState(dogCombat('lab'));
losingRound(.6);
assert.equal(state().combat.heroPenalty, 1, 'lab knockback must penalize the next Attack Strength');
debug.setState(dogCombat('crowd'));
losingRound(.6);
assert.equal(state().dogBites, 1, 'crowd knockback must record a bitten bystander');
assert.equal(state().combat.heroPenalty || 0, 0);

// REQ-SPECIAL-004 #boundary: Fire Warriors are ordered correctly and burn on 1-2.
const encounters = debug.encounterRegistry();
assert.deepEqual(
  ['fireWarrior1', 'fireWarrior2', 'fireWarrior3', 'fireWarrior4'].map(id => [encounters[id].skill, encounters[id].stamina]),
  [[7, 6], [6, 6], [7, 5], [7, 5]]
);
for (const outcome of ['firewarriorstrength', 'firewarriorpsi']) {
  debug.setState({ screen: 'combat', stats: baseStats(), combat: {
    name: 'First Fire Warrior', skill: 30, enemy: 6, maxEnemy: 6, listedStamina: 6, hero: 30, maxHero: 30,
    round: 1, last: '', win: outcome, art: 'fire-warriors-department-store.png', mental: false, limit: 0, limitScreen: ''
  }});
  losingRound(0);
  assert.equal(state().stats.stamina, 27, `${outcome} must apply the extra burn damage`);
}
debug.setState({ screen: 'psi-fire-fight', power: 'psi', stats: baseStats(), psiFireRemaining: 4, combat: null });
for (const expected of ['First Fire Warrior', 'Second Fire Warrior', 'Third Fire Warrior', 'Fourth Fire Warrior']) {
  click('fight-psi-fire-warrior');
  assert.equal(state().combat.name, expected);
  debug.winFight();
}
assert.equal(state().screen, 'psi-fire-clear');

// REQ-SPECIAL-004 #boundary: the Fountain Creature stops after the fourth wound.
debug.setState({ screen: 'combat', power: 'tech', stats: baseStats(), combat: {
  name: 'Fountain Creature', skill: 0, enemy: 11, maxEnemy: 11, listedStamina: 11, hero: 30, maxHero: 30,
  round: 1, last: '', win: 'fountain', art: 'radd-square.png', mental: false, limit: 0, limitScreen: ''
}});
for (let hit = 1; hit <= 3; hit++) { winningRound(); assert.equal(state().screen, 'combat'); }
winningRound();
assert.equal(state().screen, 'radd-win');

// REQ-SPECIAL-004 #boundary: Android and unjammed Cyborg use their source-defined fatal thresholds.
debug.setState({ screen: 'psi-exhibition-android', power: 'psi', stats: baseStats(), combat: null });
click('fight-psi-android');
rolls.push(0, 0, 0, 0); click('attack');
assert.equal(state().screen, 'combat');
rolls.push(0, 0, 0, 0); click('attack');
assert.equal(state().screen, 'psi-android-death');

debug.setState({ screen: 'meeting', power: 'tech', stats: baseStats(), combat: null });
click('fight-cyborg-full');
for (let round = 1; round <= 2; round++) { rolls.push(0, 0, 0, 0); click('attack'); assert.equal(state().screen, 'combat'); }
rolls.push(0, 0, 0, 0); click('attack');
assert.equal(state().screen, 'cyborg-overpowered');

// REQ-SPECIAL-004 #state: Micronet penalty lasts for exactly six Attack Rounds.
debug.setState({ screen: 'tech-reincarnation-fight', power: 'tech', stats: baseStats(), combat: null });
click('fight-tech-reincarnation');
debug.setState({ combat: { ...state().combat, enemy: 20, maxEnemy: 20 } });
for (let round = 1; round <= 6; round++) { winningRound(); assert.equal(state().combat.skill, 7); }
winningRound();
assert.equal(state().combat.skill, 10);

// REQ-SPECIAL-004 #boundary: Tech also plays the printed pre-transition rounds.
debug.setState({ screen: 'tech-president-crowd', power: 'tech', stats: baseStats(), combat: null });
click('fight-tech-decoy');
winningRound();
assert.equal(state().screen, 'combat');
winningRound();
assert.equal(state().screen, 'tech-president-decoy');
click('fight-tech-decoy');
assert.equal(state().screen, 'combat');
assert.equal(state().combat.limit, 0);
debug.winFight();
assert.equal(state().screen, 'tech-president-decoy-caught');

debug.setState({ screen: 'tech-ring-office', power: 'tech', stats: baseStats(), combat: null });
click('fight-tech-ringmaster');
winningRound();
assert.equal(state().screen, 'tech-ring-lions');

// REQ-SPECIAL-004 #boundary: Super Strength traps rather than kills the Mummy at 4 Stamina.
debug.setState({ screen: 'combat', power: 'strength', stats: baseStats(), combat: {
  name: 'The Mummy', skill: 0, enemy: 10, maxEnemy: 10, listedStamina: 10, hero: 30, maxHero: 30,
  round: 1, last: '', win: 'mummystrength', art: 'mummy-vault.png', mental: false, limit: 0, limitScreen: ''
}});
winningRound(); winningRound();
assert.equal(state().screen, 'combat');
winningRound();
assert.equal(state().screen, 'strength-mummy-win');

console.log('PASS: special-combat source rules cover Serpent poison, Alchemists, Radiation Dogs, Fire Warriors, Fountain Creature, Android, Cyborg and Micronet.');
