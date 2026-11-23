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
const actions = () => [...els['#game'].innerHTML.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);

const routes = {
  tech: ['tech-downtown', ['tech-van', 'tech-bakery', 'tech-shopping']],
  psi: ['psi-downtown', ['psi-van-lost', 'psi-bakery', 'psi-shopping-resume']],
  strength: ['strength-downtown', ['strength-van', 'strength-bakery', 'strength-shopping']],
  energy: ['energy-downtown', ['energy-van-lost', 'energy-bakery', 'energy-shopping']]
};

const suspensions = {
  tech: ['tech-work-suspended-downtown', ['tech-wisneyland', 'tech-downtown']],
  psi: ['work-suspended-shopping', ['psi-wisneyland', 'psi-downtown']],
  strength: ['strength-suspended', ['strength-wisneyland', 'strength-downtown']],
  energy: ['energy-work-suspended-downtown', ['energy-wisneyland', 'energy-downtown']]
};

for (const [power, [screen, choices]] of Object.entries(suspensions)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 435 choices`);
  assert.match(els['#game'].innerHTML, /think the company is a charity/);
  assert.match(els['#game'].innerHTML, /rest of the day without pay/);
  assert.match(els['#game'].innerHTML, /look for another job/);
}

for (const [power, [entry, finalChoices]] of Object.entries(routes)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(entry);
  assert.deepStrictEqual(actions(), ['downtown-pizza'], `${power}: downtown arrival beat`);
  assert.match(els['#game'].innerHTML, /draw some cash from the bank/);
  assert.match(els['#game'].innerHTML, /pizza parlour/);

  click('downtown-pizza');
  assert.equal(debug.getState().screen, 'downtown-pizza');
  assert.deepStrictEqual(actions(), ['downtown-disappearance'], `${power}: Drew recognition beat`);
  assert.match(els['#game'].innerHTML, /charity collection tins/);
  assert.match(els['#game'].innerHTML, /freezes like a statue/);

  click('downtown-disappearance');
  assert.equal(debug.getState().screen, 'downtown-disappearance');
  assert.deepStrictEqual(actions(), finalChoices, `${power}: printed passage 202 choices`);
  assert.match(els['#game'].innerHTML, /kidnappers already have a head start/);
}

const murdockRoutes = {
  tech: ['tech-murdock-day', ['tech-murdock-reactor', 'tech-murdock-tests']],
  psi: ['psi-murdock-day', ['psi-knox-shortcut', 'psi-murdock-reactor', 'psi-murdock-tests']],
  strength: ['strength-murdock-day', ['strength-murdock-reactor', 'strength-murdock-tests']],
  energy: ['energy-murdock-day', ['energy-knox-shortcut', 'energy-murdock-reactor', 'energy-murdock-labs']]
};
for (const [power, [entry, finalChoices]] of Object.entries(murdockRoutes)) {
  debug.setState({ power, clues: power === 'psi' ? ['knox'] : [], gear: [] });
  debug.jump(entry);
  assert(actions().includes('murdock-briefing'), `${power}: Murdock alert beat`);
  click('murdock-briefing');
  assert.match(els['#game'].innerHTML, /dog that could talk/);
  assert.match(els['#game'].innerHTML, /chimpanzee that could play computer games/);
  click('murdock-knox-threat');
  assert.deepStrictEqual(actions(), finalChoices, `${power}: passage 215 search choices`);
  assert.match(els['#game'].innerHTML, /Titan City faces catastrophe/);
}

const libraryRoutes = {
  tech: ['tech-library', ['tech-devastator-scan', 'tech-devastator-withdraw']],
  psi: ['psi-library', ['psi-devastator-read', 'psi-devastator-withdraw']],
  strength: ['strength-library', ['fight-strength-devastator', 'strength-after-devastator']],
  energy: ['energy-library', ['energy-devastator-blast', 'energy-devastator-withdraw']]
};
for (const [power, [entry, finalChoices]] of Object.entries(libraryRoutes)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(entry);
  assert.deepStrictEqual(actions(), ['library-police-chief'], `${power}: library crowd beat`);
  assert.match(els['#game'].innerHTML, /two bodies and a bookshelf/);
  click('library-police-chief');
  assert.match(els['#game'].innerHTML, /four-metre brute/);
  click('library-devastator');
  assert.deepStrictEqual(actions(), finalChoices, `${power}: passage 242 power choices`);
}

for (const [power, screen] of Object.entries({ tech: 'shared-funhouse', psi: 'shared-funhouse', strength: 'strength-funhouse', energy: 'shared-funhouse' })) {
  debug.setState({ power, clues: power === 'strength' ? ['scarletResidence'] : [], gear: [] });
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /luminous skeleton/);
  assert.match(els['#game'].innerHTML, /Grant Morley/);
  assert.match(els['#game'].innerHTML, /key was in the missing wallet/);
}

console.log('PASS: passages 435, 202, 215, 242 and 174 restore narrative context while preserving every power-specific choice.');
