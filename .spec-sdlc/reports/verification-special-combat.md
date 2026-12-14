# Verification: special combat rules 0.2.0

- Date: 2026-12-05
- Context: current implementation context (`independent_context: false`)
- Scope: REQ-SPECIAL-001 through REQ-SPECIAL-004

## Source comparison

The rules were compared with the extracted text and rendered source pages for the relevant numbered passages. Expected values in the focused test come from the book: enemy statistics, die thresholds, damage, Luck consequences, opponent order, and round/wound boundaries.

## Behavioral checks

- Serpent poison executes for Tech, Psi, Energy and Strength, accumulates temporary Skill loss, and restores it after the day advances.
- The Alchemist leader applies -2 Attack Strength and both Lucky/Unlucky hit outcomes; the outside route excludes the gas rule; all three opponents are distinct.
- Radiation Dog tests cover Lucky bite, fatal Unlucky bite, laboratory knockback and crowd bystander bite.
- Fire Warrior tests cover the four printed stat lines, ordered Psi fights and extra burn damage.
- Fountain, Android, unjammed Cyborg, Micronet, crowd assassin, Ringmaster and Mummy boundary transitions occur on the exact printed hit/round.

## Release checks

- `tests/special-combat-rules-test.cjs`: pass.
- `tests/combat-contract-gate-test.cjs`: 5/5 pass; 47 combat passages, 7 reviewed OCR false positives, 44 canonical encounters.
- `./run-tests.sh`: pass.
- Exhaustive routes: Tech 132,251 states; Psi 160,687; Energy 172,450; Strength 35,655. Zero errors, truncation, cross-power screens or uncontracted screens.
- Passage coverage: all 440 passages have a verified implementation or disposition.
- Structural SDLC validation and `git diff --check`: pass.

## Evidence classification

The repository behavior is verified in this context. It is not independent verification, and the custom test runner supplies no supported Jest/Vitest JSON result, so the generated ledger correctly remains at `implemented` rather than `automated` or `independently-reviewed`.
