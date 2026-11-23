const { execFileSync } = require('child_process');
const fs = require('fs');

execFileSync(process.execPath, ['tests/remaining-powers-reachability-audit.cjs'], { stdio: 'inherit' });
const result = JSON.parse(fs.readFileSync('reports/route-audit/remaining-powers-reachability.json', 'utf8')).results.tech;
const failures = [];
if (result.truncated) failures.push('state exploration truncated');
if (result.errors.length) failures.push(`${result.errors.length} traversal error(s)`);
if (result.crossPowerScreens.length) failures.push(`${result.crossPowerScreens.length} cross-power leak(s)`);
if (result.uncontractedScreens.length) failures.push(`${result.uncontractedScreens.length} uncontracted screen(s)`);
if (failures.length) {
  console.error(`FAIL: Technological Skill reachability gate: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`PASS: Technological Skill exhaustive gate (${result.exploredStates} states, ${result.reachedScreens} screens).`);
