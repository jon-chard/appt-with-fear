# Technological Skill, Psi-Powers and Energy Blast parity audit

Audited: 15 November 2026  
Game build: `app/assets/js/game.js`  
Specification: `FF17 Appointment With F.E.A.R..pdf`  
Overall result: **FAIL - none of the three powers currently meets the Super Strength parity gate.**

## Repair update - shared Wisneyland junction

The shared passage-15/passage-103 regression identified by this audit has been
repaired. Technological Skill, Psi-Powers and Energy Blast now receive the Big
Dipper, Fun House and Dodgems choices; ETS receives its scanner branch; and the
departure screen dispatches to power-specific downtown, rest and theatre
routes. Passage 301's home-evening choice remains distinct from passage 103's
next-day rest choice.

The dedicated four-power Wisneyland regression passes. Fresh exhaustive
figures after this repair are:

| Power | Reachable screens | Screens without source contract | Cross-power screens | Truncated |
|---|---:|---:|---:|---:|
| Technological Skill | 96 | 60 | 0 | No |
| Psi-Powers | 157 | 95 | 0 | No |
| Energy Blast | 130 | 79 | 1 | No |

The remaining Energy cross-power screen is the shared Strength-labelled opening
crowd scene; it is scheduled for the Energy phase. The rest of this document
records the original audit baseline.

## Method

This audit did not use the existing winning routes as evidence of completeness.

For each power, the headless engine was started from every legal combination of
opening clues. It followed every visible action and puzzle answer, automatically
won fights, recorded all reachable screens, and stopped expansion only when a
screen belonging to a different power was reached. Each reachable screen was
then checked for either an independent book-choice contract or explicit source
passage metadata.

Passages 15 and 103 were also rendered from the PDF and visually checked. The
page images confirm the three Wisneyland rides at 15 and the three departure
options at 103.

The existing 84 curated decision contracts still pass. That establishes that
those selected decisions agree with the audited route graph; it does not cover
the much larger reachable graphs below.

## Results

| Power | States explored | Reachable screens | Screens without source contract | Cross-power screens | Runtime errors | Truncated |
|---|---:|---:|---:|---:|---:|---:|
| Technological Skill | 68,912 | 73 | 61 | 2 | 0 | No |
| Psi-Powers | 40,050 | 149 | 98 | 3 | 0 | No |
| Energy Blast | 73,488 | 117 | 81 | 3 | 0 | No |

The complete screen lists and first path to each cross-power scene are in
`remaining-powers-reachability.json`.

## Technological Skill

Verdict: **FAIL - explicitly incomplete and not isolated.**

The older Technological Skill parity builder independently reports 219
candidate branching/state-sensitive rows: only 67 represented, with **152 still
marked `missing / review`**. The implementation plan itself says work should
resume at Phase 2, so the route should never have been treated as whole-book
complete.

The exhaustive game traversal reaches 73 screens, but 61 have no source
contract. It also reaches:

- `psi-home-evening`
- `psi-wisneyland`

The first leaked path runs through the shared newspaper/bank/beach/Cowfield
sequence and then through `work-suspended`. This is not merely a naming concern:
the `psi-wisneyland` scene presents only “Leave Wisneyland”, whereas passage 15
offers the Big Dipper, Fun House and Dodgems.

Priority repairs:

1. Complete the 152 unresolved rows in the existing tech parity checklist.
2. Give Technological Skill a source-labelled suspension/Wisneyland graph.
3. Contract every reachable generic scene, including the airport, bank, park,
   office, pickpocket, Ringmaster, Murdock and finale sequences.
4. Rerun the exhaustive gate until uncovered and foreign-power counts are zero.

## Psi-Powers

Verdict: **FAIL - curated chronology is tested, but exhaustive parity is not established and a live route is broken.**

The traversal reaches 149 screens. Ninety-eight lack a source contract. It can
enter three Super Strength scenes:

- `strength-downtown`
- `strength-home-rest`
- `strength-theatre`

The path is reproducible: a legal Psi route reaches `psi-wisneyland`, then the
shared passage-103 departure scene. That scene now exposes the repaired
Super Strength destinations. Those downstream scenes contain Strength-specific
outcomes and therefore cannot be accepted as a faithful Psi implementation.

There is a second problem before passage 103: `psi-wisneyland` itself skips the
three passage-15 ride choices and offers only departure.

The existing Psi plan and tests prove selected clue gates, Psi Stamina costs,
Knox combat, the pawnbroker solution and a winning route. They do not prove the
98 uncovered screens, many decoys, or every legal alternative.

Priority repairs:

1. Restore passage 15 for Psi, with its power-appropriate ride outcomes.
2. Replace the Strength destinations after passage 103 with a dedicated Psi
   route graph.
3. Add source contracts for all 149 reachable screens, including success and
   failure states.
4. Rerun exhaustive reachability from all three legal optional starting clues.

## Energy Blast

Verdict: **FAIL - the selected campaign route passes, but the full reachable graph is neither isolated nor contract-complete.**

The traversal reaches 117 screens; 81 have no source contract. It reaches:

- `strength-crowd`
- `psi-home-evening`
- `psi-wisneyland`

`strength-crowd` is used directly by the Energy Blast opening. Dynamic exits
send it back to Energy scenes, so the immediate choice may look correct, but it
does not satisfy the same isolation standard now applied to Super Strength.

The longer generic opening route can also reach the Psi suspension scenes.
Again, `psi-wisneyland` removes passage 15's three ride choices. The separate
`energy-wisneyland` scene also offers only departure to downtown, so both routes
compress the book at the same point.

The Energy regression suite verifies Bolt costs, selected clue gates, aim
failure, Dr Macabre, the Android/Jammer route, Karpov, waterfront decoys and one
winning finale. Those checks remain useful, but 81 reachable screens lie outside
the source-coverage gate.

Priority repairs:

1. Give Energy Blast dedicated opening crowd and suspension scenes.
2. Restore passage 15's Big Dipper, Fun House and Dodgems decisions with the
   Energy-specific power branches.
3. Add independent source contracts for every reachable Energy and shared
   scene, including routes entered through the newspaper, bank, park and
   pickpocket branches.
4. Rerun the exhaustive gate until uncovered and foreign-power counts are zero.

## Test interpretation

Passing a golden-route test means a selected path works. Passing an exact-choice
contract means a selected decision matches a known book edge. Neither proves
that every legal route is present.

For parity equivalent to Super Strength, each power must satisfy all of these:

1. Every legal opening clue combination is explored.
2. Every reachable screen declares its source passage or rule.
3. Every visible choice set is compared with the book, including state gates,
   calculations, success/failure results and terminal passages.
4. No scene belonging to a different power is reachable.
5. The traversal has no errors and is not truncated.
6. Uncovered-screen and cross-power counts are both zero.

## Current release decision

Do not describe Technological Skill, Psi-Powers or Energy Blast as whole-book
complete. Their selected winning routes remain playable, but all three fail the
same exhaustive standard now passed by Super Strength.
