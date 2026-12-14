# Special combat rules audit and remediation

- Date: 2026-12-05
- Authority: `SPEC-BOOK-PDF`, cross-checked through `spec/passages.json`
- Scope: every combat passage containing a wound, die, Luck, temporary-stat, multi-enemy, round-limit or forced-transition rule
- Result: all findings below are repaired and covered by the release gate

## Repaired findings

| Passages | Rule | Previous defect | Resolution |
| --- | --- | --- | --- |
| 196, 250 | Serpent bite: 1d6 after every hit; 1-2 loses temporary Skill; recover after one full day | Ran only for Super Strength and recovered on one Strength-only action | All four outcome IDs share the rule; day advancement restores the accumulated loss |
| 243, 354, 437, 28 | Alchemists fight individually; leader uses -2 Attack Strength and Tests Luck on every hit | Tech pooled the last two enemies and omitted the leader hazard | First, Second and Third are distinct encounters; inside-bank gas and outside-bank rules are separate |
| 133 | Four printed Fire Warrior stat lines and burn roll after each hit | Three registry statistics were wrong; Psi repeated the first warrior and omitted burns | Correct registry values, ordered Psi sequence, shared burn rule |
| 272 | Fountain Creature fight ends after the fourth wound inflicted | Continued as ordinary combat until zero Stamina | Fourth hit immediately resolves passage 65 |
| 282, 335 | Android fight ends fatally after round two | Used a generic defeated panel | Round-two boundary now enters the poisoned-blade passage |
| 298, 136 | Unjammed Cyborg kills the hero after round three | Boundary was correct but used a generic defeated panel | Boundary retained and now enters the Cyborg-specific fatal passage |
| 332, 373 | Micronet gives Reincarnation Skill -3 for the first six rounds | The Tech scene skipped combat entirely | Real Skill 7 combat for rounds 1-6, returning to Skill 10 on round 7 |
| 7, 359 | Crowd assassin fires after round two, then combat resumes | Tech skipped the first two rounds | Tech now pauses the same combat after round two and resumes it after passage 359 |
| 360, 207 | Ringmaster escapes after round one | Tech skipped the first round | Tech now plays one round before the ETS lion-cage resolution |

## Rules found already conforming

- Passages 31 and 120, Radiation Dogs: every successful dog attack rolls 1d6. A laboratory 4-5 applies -1 Attack Strength next round; a crowd 4-5 records a bitten bystander; a 6 Tests Luck, with 3 total Stamina damage when Lucky and death when Unlucky. Deterministic Lucky, Unlucky, laboratory and crowd tests were added.
- Passages 294 and 95, Ripper Shark: the fourth wound inflicted by the shark immediately causes the boy's death and the shark's escape.
- Passage 84, Tormentor: failure after ten combat rounds.
- Passage 109, Mummy: Super Strength traps it at 4 remaining Stamina rather than killing it.
- Passage 170, Mummy: Energy Blast spends at least 4 Stamina to defeat it.
- Passages 159 and 411, jammed Cyborg: Skill 9/Stamina 10 and normal victory.
- Passage 419, Sidney Knox: mental Stamina is 6, lost rounds permanently reduce Skill, and physical combat remains available.
- Passage 360 on Strength and Energy: the one-round Ringmaster transition was already present.

## Verification

- `tests/special-combat-rules-test.cjs` deterministically covers the repaired rules and dog wound table.
- Existing focused suites retain the shark, Tormentor, Knox, power-cost and route checks.
- `./run-tests.sh` passes, including 440-passage coverage and exhaustive route exploration with zero errors.

## Evidence limitation

The checks are deterministic repository tests, but the project still uses a custom test runner rather than supported Jest/Vitest JSON output. Under the spec-driven workflow they remain implementation evidence rather than formal automated trace evidence. This audit was performed in the implementation context and is not independent review.
