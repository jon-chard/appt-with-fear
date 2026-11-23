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
const context = {
  console, document, location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);

const debug = context.window.FEAR_DEBUG;
const actions = () => [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);
const check = (power, screen, expected) => {
  debug.setState({ power, clues: [], gear: [], seen: [], done: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), expected, `${power}:${screen}`);
};

for (const [power, screen] of [
  ['tech', 'tech-wisneyland'],
  ['psi', 'psi-wisneyland'],
  ['energy', 'energy-wisneyland']
]) {
  check(power, screen, ['shared-big-dipper', 'shared-funhouse', 'shared-dodgems']);
}

check('tech', 'shared-funhouse', ['shared-tech-scan']);
check('psi', 'shared-funhouse', ['shared-attractions']);
check('energy', 'shared-funhouse', ['shared-attractions']);
check('tech', 'wisneyland-depart', ['tech-downtown', 'tech-home-rest', 'tech-theatre']);
check('psi', 'wisneyland-depart', ['psi-downtown', 'psi-home-rest', 'psi-theatre']);
check('energy', 'wisneyland-depart', ['energy-downtown', 'energy-home-rest', 'energy-theatre']);
check('strength', 'wisneyland-depart', ['strength-downtown', 'strength-home-rest', 'strength-theatre']);

console.log('PASS: passages 15 and 103 remain power-isolated with all three ride and departure choices.');
