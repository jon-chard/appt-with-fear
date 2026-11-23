const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

class ClassList {
  add() {}
  remove() {}
  toggle() {}
  contains() { return false; }
}

class El {
  constructor(dataset = {}) {
    this.dataset = dataset;
    this.classList = new ClassList();
    this.style = {};
    this.textContent = '';
    this.html = '';
  }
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

const els = {};
const listeners = {};
const storage = {};
const document = {
  querySelector(selector) { return els[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener(type, handler) { listeners[type] = handler; }
};

const context = {
  console,
  document,
  location: { search: '?debug=1' },
  localStorage: {
    getItem(key) { return storage[key] ?? null; },
    setItem(key, value) { storage[key] = value; }
  },
  setTimeout(handler) { handler(); return 1; },
  structuredClone,
  URLSearchParams,
  Math,
  window: {}
};

vm.createContext(context);
vm.runInContext(fs.readFileSync('app/assets/js/game.js', 'utf8'), context);

function click(action) {
  listeners.click({ target: new El({ action }) });
}

function answer(value) {
  listeners.click({ target: new El({ answer: value }) });
}

function state() {
  return context.window.FEAR_DEBUG.getState();
}

click('new');
click('choose-psi');
assert.equal(state().screen, 'psi-clues');
assert.deepEqual(Array.from(state().clues), ['tigerIntel']);
assert(els['#game'].innerHTML.includes('Tiger Cat is in Titan City'));
assert(!els['#game'].innerHTML.toLowerCase().includes('dossier'));

click('psi-intel-brainChild');
assert.equal(state().screen, 'beat1');
assert.deepEqual(Array.from(state().clues), ['tigerIntel', 'brainChild']);

context.window.FEAR_DEBUG.jump('decision');
const beforeCrowd = state().stats.stamina;
click('psi-crowd-entry');
click('psi-crowd-powergate');
click('psi-crowd');
assert.equal(state().stats.stamina, beforeCrowd - 2);
assert.equal(state().screen, 'psi-crowd');

context.window.FEAR_DEBUG.jump('psi-bakery');
const beforeBakery = state().stats.stamina;
click('psi-read-bakery');
assert.equal(state().stats.stamina, beforeBakery - 2);
assert.equal(state().screen, 'psi-bakery-read');

context.window.FEAR_DEBUG.jump('psi-murdock');
const beforeKnox = state().stats.stamina;
click('fight-knox');
assert.equal(state().stats.stamina, beforeKnox - 2);
assert.equal(state().screen, 'combat');
assert.equal(state().combat.mental, true);

context.window.FEAR_DEBUG.jump('psi-dairy');
context.window.FEAR_DEBUG.setState({ stats: { luck: 8 } });
click('fight-tiger');
const beforeTigerInsight = state().stats.stamina;
context.window.FEAR_DEBUG.winFight();
assert.equal(state().stats.stamina, beforeTigerInsight - 2);
assert.equal(state().screen, 'psi-tiger-win');
click('finish-tiger');
assert.equal(state().screen, 'psi-tiger-police');
assert.equal(state().stats.luck, 9);
assert(state().clues.includes('fifth'));
assert(state().clues.includes('mantrapper'));

const graph = context.window.FEAR_DEBUG.sceneGraph();
assert(!context.window.FEAR_DEBUG.sceneIds().includes('psi-hub'));
assert(!Object.values(graph).flat().includes('psi-hub'));

context.window.FEAR_DEBUG.jump('radd-square');
click('fight-fountain');
context.window.FEAR_DEBUG.winFight();
assert.equal(state().screen, 'radd-win');

context.window.FEAR_DEBUG.setState({ stats: { stamina: 10, maxStamina: 20 } });
context.window.FEAR_DEBUG.jump('nextday-radd');
assert.equal(state().stats.stamina, 16);

context.window.FEAR_DEBUG.jump('psi-location');
const beforePawnbroker = state().stats.stamina;
click('psi-pawnbroker-read');
assert.equal(state().stats.stamina, beforePawnbroker - 2);
assert.equal(state().screen, 'psi-pawnbroker');

click('new');
click('choose-tech');
assert.equal(state().screen, 'tech-dossiers');
assert(els['#game'].innerHTML.includes('Three leads. Choose two.'));
assert(!els['#game'].innerHTML.toLowerCase().includes('dossier'));
click('intel-alchemistTarget');
assert.equal(state().screen, 'tech-dossiers');
click('intel-brainChild');
assert.equal(state().screen, 'beat1');
assert.deepEqual(Array.from(state().clues), ['alchemistTarget', 'brainChild']);

console.log('PASS: Psi setup, power costs, hub removal, Radd Square and Tiger Cat rewards.');
