# Combat contract verification

- Date: 2026-12-05
- Context: current implementation chat (`independent_context: false`)
- Scope: REQ-COMBAT-001 through REQ-COMBAT-004

## Results

- Contract gate: 5/5 checks passed.
- Source coverage: 54/54 raw `combat` tags have one disposition; 47 are combat contracts and seven are reviewed classifier false positives.
- Canonical encounters: 45 registry entries; no action calls the low-level fight constructor directly.
- Outcome model: every declarative ordinary outcome resolves a separate effect reference and destination reference.
- Power boundary: only the passage-278 Tiger Cat action selects an outcome using `state.power`, and both Psi and Technological Skill are explicitly named by that passage contract.
- Complete release suite: passed.
- Exhaustive state exploration: Tech 150,195 states; Psi 160,687; Energy 172,448; Strength 35,655. All four reported zero errors, zero uncontracted screens, zero cross-power screens and no truncation.
- Existing parity audits: Tech, Psi and Energy closed with zero unresolved findings; all 440 passages retain a verified implementation disposition.

## Negative, boundary and stateful evidence

- Negative: the gate fails if an ordinary action bypasses `startEncounter`, references a missing encounter, declares an unknown power, or leaves an outcome effect/destination unresolved.
- Boundary: exactly 54 raw tags must equal the disjoint union of contracted passages and false-positive dispositions.
- Stateful: the existing route explorer covered all four power state spaces after the refactor, including sequential enemies, round-limited fights, dog counts, and power-specific special resolutions.

## Reverse-coverage review

Inspected the material combat surfaces: `ENCOUNTERS`, `startEncounter`, `VICTORY_EFFECTS`, `VICTORY_DESTINATIONS`, `VICTORY_OUTCOMES`, ordinary action handlers, special `combatWin` handlers, debug registry exposure, the visual combat-art audit, and `run-tests.sh`. Canonical and declarative behavior is tagged to the four requirements. Named special handlers preserve source mechanics that cannot be represented as a simple effect/destination pair; no new power behavior was found outside the reviewed passage contract.

## Evidence limitation

Verification was not performed in an independent context, so no independent attestation is recorded. The project uses its established Node/Python test harness rather than Jest/Vitest JSON; the skill's trace generator therefore records formal evidence as `implemented` even though the executable gate and full release suite pass.
