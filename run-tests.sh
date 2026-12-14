#!/bin/sh
set -eu

node --check app/assets/js/game.js
node tests/combat-contract-gate-test.cjs
node scripts/visual-coverage-audit.cjs --gate
node tests/wisneyland-parity-test.cjs
node tests/narrative-expansion-test.cjs
node tests/narrative-major-gap-test.cjs
node tests/layout-clue-art-test.cjs
node tests/scarlet-prankster-parity-test.cjs
node tests/tech-book-contract-test.cjs
node tests/tech-source-edge-test.cjs
node tests/tech-source-edge-test.cjs strength
node tests/tech-special-mechanics-test.cjs
node tests/special-combat-rules-test.cjs
node tests/save-migration-test.cjs
node tests/tech-carnage-combat-test.cjs
node tests/psi-full-plan-test.cjs
node tests/strength-full-plan-test.cjs
node tests/energy-full-plan-test.cjs
node tests/book-route-contract-test.cjs
node tests/remaining-powers-reachability-audit.cjs
node tests/strength-reachability-audit.cjs --gate
python3 tests/tech-parity-closure-test.py
python3 tests/psi-parity-closure-test.py
python3 tests/energy-parity-closure-test.py
node tests/book-contract-coverage-test.cjs
node tests/all-passages-reachable-test.cjs

echo "PASS: complete four-power release gate."
