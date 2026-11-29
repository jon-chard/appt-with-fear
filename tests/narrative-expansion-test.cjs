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
  psi: ['psi-murdock-alert', ['psi-knox-shortcut', 'psi-murdock-reactor', 'psi-murdock-tests']],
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

const footballRoutes = {
  tech: ['tech-football', ['tech-creature-choice']],
  psi: ['psi-football-entry', ['psi-football']],
  strength: ['strength-football', ['fight-strength-carnage']],
  energy: ['energy-football', ['energy-karpov-blast']]
};
for (const [power, [entry, finalChoices]] of Object.entries(footballRoutes)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(entry);
  assert.deepStrictEqual(actions(), ['football-collapse'], `${power}: football match beat`);
  assert.match(els['#game'].innerHTML, /Streak.*Gordon/);
  click('football-collapse');
  assert.match(els['#game'].innerHTML, /stand is collapsing/);
  click('football-creature');
  assert.deepStrictEqual(actions(), finalChoices, `${power}: passage 114 power choice`);
  assert.match(els['#game'].innerHTML, /Many must die/);
}

for (const [power, screen] of Object.entries({ tech: 'tech-mantrapper-win', psi: 'mantrapper-win', strength: 'strength-mantrapper-win' })) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /bath whose open plug-hole swallows/);
  assert.match(els['#game'].innerHTML, /handkerchief that expands/);
  assert.match(els['#game'].innerHTML, /migratory birds/);
  assert(debug.getState().clues.includes('knox'), `${power}: passage 16 records the Knox clue`);
}

const exhibitionRoutes = {
  tech: ['tech-exhibition-choice', ['tech-exhibition-chase', 'tech-exhibition-android']],
  psi: ['psi-exhibition', ['psi-exhibition-chase', 'psi-exhibition-android']],
  strength: ['strength-whirls-court', ['strength-utoshski-alley', 'strength-android']],
  energy: ['energy-whirls-court', ['energy-utoshski-escape', 'energy-android']]
};
for (const [power, [entry, finalChoices]] of Object.entries(exhibitionRoutes)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(entry);
  assert.deepStrictEqual(actions(), ['exhibition-tireless-butler'], `${power}: exhibition tour beat`);
  assert.match(els['#game'].innerHTML, /Cocktail Composer/);
  assert.match(els['#game'].innerHTML, /Perfect Opponent/);
  click('exhibition-tireless-butler');
  assert.match(els['#game'].innerHTML, /a wig/);
  click('exhibition-android-rampage');
  assert.deepStrictEqual(actions(), finalChoices, `${power}: passage 425 duty choice`);
  assert.match(els['#game'].innerHTML, /Vladimir Utoshski/);
}

for (const [power, screen] of Object.entries({ tech: 'tech-reincarnation', psi: 'psi-cemetery', strength: 'strength-cemetery', energy: 'energy-cemetery' })) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.match(els['#game'].innerHTML, /freshly dug grave/);
  assert.match(els['#game'].innerHTML, /creature that cannot be killed/);
  assert.match(els['#game'].innerHTML, /resume its path of destruction/);
}

const animalAttackRoutes = {
  tech: ['tech-home-rest', ['tech-museum', 'tech-zoo', 'tech-circus']],
  psi: ['psi-home-rest', ['psi-natural-museum', 'psi-zoo', 'psi-circus']],
  strength: ['strength-home-rest', ['strength-museum', 'strength-zoo', 'strength-circus']],
  energy: ['energy-home-rest', ['energy-natural-museum', 'energy-zoo', 'energy-circus']]
};
for (const [power, [screen, choices]] of Object.entries(animalAttackRoutes)) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 327 investigation choices`);
  assert.match(els['#game'].innerHTML, /Jonah Whyte/);
  assert.match(els['#game'].innerHTML, /Audubon Park/);
  assert.match(els['#game'].innerHTML, /chest crushed/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-knox-win', ['tech-jammer']],
  strength: ['strength-knox-win', ['strength-post-knox']],
  energy: ['energy-knox-aftermath', ['energy-post-murdock']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 140 onward choice`);
  assert.match(els['#game'].innerHTML, /superheated steam/);
  assert.match(els['#game'].innerHTML, /four people are killed/);
  assert.match(els['#game'].innerHTML, /Circuit Jammer/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-macro-brain', ['tech-macro-office', 'tech-council']],
  psi: ['psi-army-base', ['psi-council-false-alarm', 'psi-macrobrain-defeat']],
  energy: ['energy-army-raid', ['energy-council-false-alarm', 'energy-macro-brain']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 58 crisis choices`);
  assert.match(els['#game'].innerHTML, /twenty heavily armed helicopters/);
  assert.match(els['#game'].innerHTML, /disciplined private army/);
  assert.match(els['#game'].innerHTML, /Council Buildings/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-murdock-reactor', ['tech-confuser']],
  psi: ['psi-murdock-reactor', ['fight-knox']],
  strength: ['strength-murdock-reactor', ['fight-knox-strength']],
  energy: ['energy-murdock-reactor', ['energy-knox-reflected']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 343 power response`);
  assert.match(els['#game'].innerHTML, /half an hour/);
  assert.match(els['#game'].innerHTML, /beginning to overload/);
  assert.match(els['#game'].innerHTML, /every face turns towards you/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-army-base', ['tech-macro-brain']],
  strength: ['strength-army-base', ['strength-army-helicopters']],
  energy: ['energy-army-base', ['energy-army-raid']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 342 onward choice`);
  assert.match(els['#game'].innerHTML, /top-level F\.E\.A\.R\. meeting/);
  assert.match(els['#game'].innerHTML, /Vladimir Utoshski/);
  assert.match(els['#game'].innerHTML, /unidentified helicopters/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-president-decoy-caught', ['meetingday']],
  psi: ['psi-president-decoy-caught', ['psi-meetingday']],
  strength: ['strength-president-decoy-caught', ['strength-meetingday']],
  energy: ['energy-president-decoy-caught', ['energy-meetingday']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 374 home choice`);
  assert.match(els['#game'].innerHTML, /high-powered rifle/);
  assert.match(els['#game'].innerHTML, /downtown for questioning/);
  assert.match(els['#game'].innerHTML, /true assassin escaped/);
}

for (const [power, [screen, choices]] of Object.entries({
  psi: ['psi-knox-shortcut', ['psi-knox-shortcut-win']],
  energy: ['energy-knox-shortcut', ['energy-knox-shortcut-finish']]
})) {
  debug.setState({ power, clues: ['knox'], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 175 reward route`);
  assert.match(els['#game'].innerHTML, /observation tower/);
  assert.match(els['#game'].innerHTML, /saved all of Titan City/);
}

for (const [power, [screen, choices]] of Object.entries({
  tech: ['tech-peter-labs', ['tech-dogs-wand']],
  psi: ['psi-peter-labs', ['psi-subdue-dogs']],
  strength: ['strength-peter-labs', ['strength-dogs-door']],
  energy: ['energy-peter-labs', ['energy-dogs-rule']]
})) {
  debug.setState({ power, clues: [], gear: [] });
  debug.jump(screen);
  assert.deepStrictEqual(actions(), choices, `${power}: passage 284 power response`);
  assert.match(els['#game'].innerHTML, /nuclear-physics department/);
  assert.match(els['#game'].innerHTML, /contaminated saliva/);
  assert.match(els['#game'].innerHTML, /Every dog you capture/);
}

console.log('PASS: passages 435, 202, 215, 242, 174, 114, 16, 425, 85, 327, 140, 58, 343, 342, 374, 175 and 284 restore narrative context while preserving every power-specific choice.');
