const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const {test} = require('node:test');

class ClassList { add() {} remove() {} toggle() {} contains() { return false; } }
class El {
  constructor() { this.dataset = {}; this.classList = new ClassList(); this.style = {}; this.textContent = ''; this.html = ''; }
  set innerHTML(value) { this.html = value; }
  get innerHTML() { return this.html; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
  closest() { return null; }
  get offsetWidth() { return 100; }
}

const elements = {}, storage = {};
const document = {
  querySelector(selector) { return elements[selector] ??= new El(); },
  querySelectorAll() { return []; },
  addEventListener() {}
};
const context = {
  console, document, location: {search: '?debug=1'}, URLSearchParams,
  localStorage: {getItem: key => storage[key] ?? null, setItem: (key, value) => storage[key] = value},
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
const gameSource = fs.readFileSync('app/assets/js/game.js', 'utf8');
vm.runInContext(gameSource, context);

const raw = JSON.parse(fs.readFileSync('.spec-sdlc/fixtures/combat-passages.json', 'utf8'));
const contract = JSON.parse(fs.readFileSync('spec/combat-contracts.json', 'utf8'));
const debug = context.window.FEAR_DEBUG;
const encounters = debug.encounterRegistry();
const effects = debug.victoryEffects();
const destinations = debug.victoryDestinations();
const outcomes = debug.victoryOutcomes();
const powers = new Set(['tech', 'psi', 'strength', 'energy']);

const rawPassages = new Set(raw.rows.map(row => String(row.passage)));
const contracted = new Set(Object.keys(contract.passages));
const falsePositives = new Set(Object.keys(contract.falsePositiveTags));
test('REQ-COMBAT-004 #boundary accounts for every raw combat tag exactly once', () => {
  assert.equal(rawPassages.size, 54, 'source fixture must retain all 54 raw combat tags');
  for (const passage of rawPassages) assert.notEqual(contracted.has(passage), falsePositives.has(passage), `passage ${passage} must be contracted XOR a false positive`);
  for (const passage of [...contracted, ...falsePositives]) assert(rawPassages.has(passage), `unknown disposition for untagged passage ${passage}`);
  for (const [passage, reason] of Object.entries(contract.falsePositiveTags)) assert(reason.length >= 20, `false-positive ${passage} needs an evidence-bearing reason`);
});

test('REQ-COMBAT-001 #neg prevents ordinary actions bypassing the encounter registry', () => {
  const directFightCalls = [...gameSource.matchAll(/startFight\s*\(/g)].length;
  assert.equal(directFightCalls, 2, 'startFight may appear only in its definition and inside startEncounter');
  for (const match of gameSource.matchAll(/startEncounter\(\s*'([^']+)'/g)) assert(encounters[match[1]], `startEncounter references missing registry entry ${match[1]}`);
});

test('REQ-COMBAT-002 #pos resolves every ordinary outcome through separate effect and destination declarations', () => {
  for (const [id, refs] of Object.entries(outcomes)) {
    assert.equal(refs.length, 2, `${id} must reference [effect,destination]`);
    assert(effects[refs[0]], `${id} references missing effect ${refs[0]}`);
    assert(destinations[refs[1]], `${id} references missing destination ${refs[1]}`);
  }
});

test('REQ-COMBAT-003 #neg allows power resolutions only where the passage contract names that power', () => {
  for (const [passage, item] of Object.entries(contract.passages)) {
    const encounterIds = item.encounters ?? [];
    const powerResolutions = item.powerResolutions ?? [];
    assert(encounterIds.length || powerResolutions.length, `combat passage ${passage} creates neither combat nor a power resolution`);
    assert.equal(typeof item.victory, 'string', `combat passage ${passage} needs an explicit victory contract`);
    for (const id of encounterIds) {
      assert(encounters[id], `passage ${passage} references missing encounter ${id}`);
      assert(encounters[id].sources.includes(Number(passage)), `encounter ${id} does not cite passage ${passage}`);
    }
    for (const power of item.powerBranches ?? []) assert(powers.has(power), `passage ${passage} declares unknown power ${power}`);
    for (const resolution of powerResolutions) {
      assert(powers.has(resolution.power), `passage ${passage} resolution declares unknown power ${resolution.power}`);
      assert(resolution.resolution.length >= 30, `passage ${passage}/${resolution.power} needs an explicit source resolution`);
    }
  }
  const implicitPowerStarts = [...gameSource.matchAll(/startEncounter\([^\n;]*state\.power/g)];
  assert.equal(implicitPowerStarts.length, 1, 'only the explicitly contracted Tiger Cat passage may select an outcome by power');
  assert(contract.passages['278'].powerResolutions.some(row => row.power === 'psi'));
  assert(contract.passages['278'].powerResolutions.some(row => row.power === 'tech'));
});

test('REQ-COMBAT-004 #pos requires every reviewed combat passage to create combat or declare a power resolution', () => {
  for (const [passage, item] of Object.entries(contract.passages)) assert(item.encounters?.length || item.powerResolutions?.length, `passage ${passage} has no resolution`);
});

process.on('exit', code => { if (!code) console.log(`PASS: combat contract gate covers ${contracted.size} combat passages, ${falsePositives.size} reviewed false positives and ${Object.keys(encounters).length} canonical encounters.`); });
