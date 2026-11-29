const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const { execFileSync } = require('child_process');

const source = fs.readFileSync('app/assets/js/game.js', 'utf8')
  .replace('const fresh=()=>', 'window.__NARRATIVE_REPAIRS=NARRATIVE_REPAIRS;const fresh=()=>');

class El {
  constructor() { this.classList = { add() {}, remove() {}, toggle() {} }; this.style = {}; this.innerHTML = ''; }
  querySelector() { return new El(); }
  querySelectorAll() { return []; }
  setAttribute() {}
  focus() {}
}
const els = {};
const context = {
  console,
  document: {
    querySelector(selector) { return els[selector] ??= new El(); },
    querySelectorAll() { return []; },
    addEventListener() {}
  },
  location: { search: '?debug=1' }, URLSearchParams,
  localStorage: { getItem() { return null; }, setItem() {} },
  setTimeout(handler) { handler(); return 1; }, structuredClone, Math, window: {}
};
vm.createContext(context);
vm.runInContext(source, context);

const repairs = context.window.__NARRATIVE_REPAIRS;
const expectedSources = [2,10,18,34,43,76,86,87,90,93,99,113,116,125,126,129,138,142,157,182,186,196,197,201,219,238,245,250,259,264,274,300,301,313,316,341,355,379,382,398,410,412,414,427,432];
assert.deepStrictEqual(
  [...new Set(repairs.map(repair => repair.source))].sort((a, b) => a - b),
  expectedSources,
  'the maintained repair table should cover every passage closed in the major-gap batches'
);
for (const repair of repairs) {
  assert(repair.text.split(/\s+/).length >= 45, `passage ${repair.source}: repair is too compressed`);
  assert(repair.screens.length > 0, `passage ${repair.source}: no mapped screens`);
}

const audit = JSON.parse(execFileSync(process.execPath, ['scripts/audit-narrative-compression.cjs', '--json'], { encoding: 'utf8' }));
const major = audit.rows.filter(row => row.ratio < 0.2);
assert.deepStrictEqual(major, [], `major narrative gaps remain: ${major.map(row => `${row.power}:${row.source}`).join(', ')}`);

console.log(`PASS: ${repairs.length} narrative repairs leave zero long passages below the 20% major-gap threshold.`);
