# Whole-book parity plan

Created: 14 November 2026

## Status correction

The game is not yet proven to match the whole book. Existing tests cover selected
decisions and selected winning routes. They do not establish exhaustive route
parity. All four powers are therefore classified as **unverified** until the
gates below pass.

## Required gates

1. Every game decision screen declares the source passage or rule that defines
   it.
2. Every visible choice declares its destination passage, including calculated
   and state-dependent destinations.
3. Tests compare the complete visible choice set with the audited PDF passage;
   missing and extra choices both fail.
4. Every scene on every golden route has a source-backed contract.
5. A reachability audit starts from each power's legal opening state and reports
   every reachable game scene without a source contract.
6. Each power receives an exhaustive passage-by-passage audit, not merely a
   winning playthrough.
7. A power may be called complete only when its uncovered-scene count is zero
   and its exact-choice, state-gate, combat, puzzle and ending tests all pass.

## Current audit order

- [x] Super Strength audit performed and its findings remediated; see
  `SUPER_STRENGTH_PARITY_AUDIT.md`. The dedicated reachability gate passes.
- [x] Technological Skill audit performed - **failed parity gate**; 61 reachable
  screens lack contracts and 2 foreign-power screens are reachable.
- [x] Psi-Powers audit performed - **failed parity gate**; 98 reachable screens
  lack contracts and 3 Strength screens are reachable.
- [x] Energy Blast audit performed - **failed parity gate**; 81 reachable
  screens lack contracts and 3 foreign-power screens are reachable.

The detailed findings and repair order are recorded in
`REMAINING_POWERS_PARITY_AUDIT.md`.

## Immediate Super Strength corrections

- [x] Confirm passage 10: pickpocket or Radd Square. This differs from passage
  18, which offers pickpocket or Cowfield Dairy.
- [x] Make combat results display `2D6 + Skill = Attack Strength` explicitly.
- [x] Add dedicated Radd Square, Cowfield Dairy and Wisneyland art.
- [x] Restore passage 103 and its three downstream route trees without the
  direct Murdock shortcuts found in the audited build.
- [x] Replace the previous "complete" status only after the new coverage gate
  and the exhaustive Super Strength audit pass.

## Super Strength audit baseline (15 November 2026)

- 3,786 distinct headless states explored.
- 136 game screens reachable from legal Super Strength starts.
- 99 reachable screens have no source contract.
- 34 Psi-specific screens are reachable during Super Strength play.
- 0 traversal errors; traversal was not truncated.

This was the pre-remediation baseline. The passage-level findings and their
resolution are recorded in `SUPER_STRENGTH_PARITY_AUDIT.md`.

### Remediation result

- 2,157 distinct headless states explored after repair.
- 112 Super Strength screens reachable.
- 0 reachable screens without source metadata.
- 0 cross-power screens.
- 0 traversal errors; traversal was not truncated.
- Critical decision contracts and the Super Strength regression suite pass.
