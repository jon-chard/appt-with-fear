const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor(dataset = {}) { this.dataset = dataset; this.classList = new ClassList(); this.style = {}; this.html = ''; }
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

const css = fs.readFileSync('app/assets/css/main.css', 'utf8');
assert.match(css, /\.scene-layout\{display:grid/);
assert.match(css, /\.scene-layout>\.stage-art\{position:relative/);
assert.match(css, /@media\(max-width:1050px\)\{\.scene-layout\{display:block/);

console.log('PASS: story text is separated from artwork, the shopkeeper clue is restored, and Bronski/Serpent use dedicated combat art.');
