const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor(dataset = {}) { this.dataset = dataset; this.classList = new ClassList(); this.style = {}; this.html = ''; this._text = ''; this.textHistory = []; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  set textContent(value) { this._text = value; this.textHistory.push(value); }
  get textContent() { return this._text; }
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

debug.setState({ power: 'strength', clues: [], gear: [], stats: { luck: 10, maxLuck: 12 } });
debug.jump('strength-peter-labs');
assert.match(els['#game'].innerHTML, /class="stage scene-layout"/, 'story scenes should reserve a separate reading column');
assert.match(els['#game'].innerHTML, /peter-laboratories-dogs\.png/, 'Peter Laboratories should have dedicated Radiation Dog art');

debug.jump('strength-shop-aftermath');
click('strength-shop-lecture');
assert.equal(state().stats.luck, 11, 'the shopkeeper clue should award one Luck point');
assert(state().clues.includes('icequeenFile'), 'the shopkeeper should identify Sylvia Frost as the Ice Queen');
assert.match(els['#game'].innerHTML, /Sylvia Frost is the Ice Queen/);

debug.jump('strength-cowfield');
click('fight-strength-bronski');
assert.equal(state().combat.art, 'chainsaw-bronski.png');
assert.match(els['#game'].innerHTML, /chainsaw-bronski\.png/);

for (const [power, screen, action] of [
  ['strength', 'strength-theatre-room-three', 'fight-strength-serpent'],
  ['tech', 'tech-theatre-room-three-fight', 'fight-tech-serpent'],
  ['psi', 'psi-theatre-room-three-fight', 'fight-psi-serpent'],
  ['energy', 'energy-theatre-room-three-fight', 'fight-energy-serpent']
]) {
  debug.setState({ screen: 'title', power, clues: [], gear: [], combat: null });
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /serpent-theatre\.png/, `${power}: theatre scene art`);
  click(action);
  assert.equal(state().combat.art, 'serpent-theatre.png', `${power}: Serpent combat art`);
}

for (const screen of ['psi-tiger-police', 'tiger-tech-win', 'strength-tiger-win']) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /tiger-cat-evidence\.png/, `${screen}: police evidence art`);
}

debug.setState({ screen: 'title', power: 'strength', clues: [], gear: [], combat: null });
debug.jump('strength-scarlet-hideout');
click('fight-scarlet');
assert.equal(state().combat.art, 'scarlet-prankster-fight.png', 'Scarlet Prankster combat should use dedicated art');

debug.jump('shared-scarlet-fight');
assert.match(els['#game'].innerHTML, /scarlet-prankster-fight\.png/, 'shared Scarlet encounter should use dedicated art');

assert(fs.existsSync('app/assets/images/tiger-cat-evidence.png'));
assert(fs.existsSync('app/assets/images/scarlet-prankster-fight.png'));
assert(fs.existsSync('app/assets/images/peter-laboratories-dogs.png'));

for (const screen of [
  'tech-work-suspended-shopping', 'tech-work-suspended-home', 'tech-work-suspended-downtown',
  'work-suspended', 'work-suspended-shopping', 'strength-suspended-home', 'strength-suspended',
  'energy-suspended', 'energy-work-suspended-downtown'
]) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /whyte-office-suspension\.png/, `${screen}: office suspension art`);
  assert.doesNotMatch(els['#game'].innerHTML, /limousine-fire\.png/, `${screen}: must not reuse the burning-limousine rescue art`);
}
assert(fs.existsSync('app/assets/images/whyte-office-suspension.png'));

for (const screen of ['psi-poisoner-drugstore', 'strength-poisoner-drugstore', 'tech-poisoner-drugstore', 'energy-poisoner-drugstore']) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /schuter-drugstore-search\.png/, `${screen}: quiet drugstore search art`);
  assert.doesNotMatch(els['#game'].innerHTML, /schuter-mall-macabre\.png/, `${screen}: must not reveal Dr Macabre's creatures`);
}
for (const screen of ['strength-mall', 'tech-mall', 'energy-mall', 'psi-mall']) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /schuter-mall-establishing\.png/, `${screen}: ordinary mall establishing art`);
}
for (const screen of ['psi-after-pool', 'strength-pool-fail', 'tech-after-pool', 'energy-after-pool']) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /titan-city-evening-crossroads\.png/, `${screen}: destination-choice art`);
  assert.doesNotMatch(els['#game'].innerHTML, /stadium-carnage\.png/, `${screen}: must not reveal the stadium monster`);
}
for (const screen of ['strength-football', 'tech-football', 'energy-football', 'psi-football-entry']) {
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /titan-stadium-game\.png/, `${screen}: ordinary football game art`);
  assert.doesNotMatch(els['#game'].innerHTML, /stadium-carnage\.png/, `${screen}: must not reveal the Creature of Carnage`);
}
debug.jump('football-collapse');
assert.match(els['#game'].innerHTML, /titan-stadium-collapse\.png/, 'collapse beat should conceal its cause');
assert.doesNotMatch(els['#game'].innerHTML, /stadium-carnage\.png/, 'collapse beat must not reveal the monster');
debug.jump('football-creature');
assert.match(els['#game'].innerHTML, /stadium-carnage\.png/, 'monster art should begin at the reveal');

for (const asset of ['schuter-drugstore-search.png', 'schuter-mall-establishing.png', 'titan-city-evening-crossroads.png', 'titan-stadium-game.png', 'titan-stadium-collapse.png']) {
  assert(fs.existsSync(`app/assets/images/${asset}`), `${asset}: generated asset exists`);
}

const notices = els['#clue-flash'].textHistory;
debug.setState({ screen: 'title', power: 'energy', seen: [], stats: { hero: 5, luck: 10, maxLuck: 12, stamina: 20, maxStamina: 30 } });
click('energy-office-rescue');
assert(notices.some(text => /Hero \+1/.test(text)), 'Hero awards should be announced');
click('energy-lion-release');
assert(notices.some(text => /Hero -2/.test(text)), 'Hero penalties should be announced');
click('strength-cassette-finish');
assert(notices.some(text => /Luck \+1/.test(text)), 'Luck awards should be announced');
debug.setState({ screen: 'title', power: 'strength', seen: [], stats: { hero: 0, luck: 10, maxLuck: 12, stamina: 20, maxStamina: 30 } });
debug.jump('strength-home-rest');
assert(notices.some(text => /Stamina restored · \+6/.test(text)), 'overnight Stamina recovery should be announced');
debug.setState({ screen: 'title', power: 'strength', debugLuck: true, stats: { hero: 0, luck: 10, maxLuck: 12, stamina: 20, maxStamina: 30 } });
debug.jump('strength-park-arrive');
click('strength-park-search');
assert(notices.some(text => /Luck test · Lucky · -1 Luck/.test(text)), 'Luck tests should announce their cost');

const css = fs.readFileSync('app/assets/css/main.css', 'utf8');
assert.match(css, /\.scene-layout\{display:grid/);
assert.match(css, /\.scene-layout>\.stage-art\{position:relative/);
assert.match(css, /@media\(max-width:1050px\)\{\.scene-layout\{display:block/);

console.log('PASS: layout, clue rewards, stat notices, and dedicated encounter and Whyte office art.');
