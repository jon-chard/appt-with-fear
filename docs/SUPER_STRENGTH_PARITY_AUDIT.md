# Super Strength parity audit

Audited: 21 November 2026  
Game build: `app/assets/js/game.js`  
Specification: `FF17 Appointment With F.E.A.R..pdf`  
Original result: **FAIL — the Super Strength route was not book-complete and was not isolated from the other powers.**

## Resolution update - 21 November 2026

The previous reachability-only audit was not sufficient. A new passage-edge
audit found that it could report a clean route while decisions and mechanics
inside reachable passages were still being skipped. The current audit now
combines four checks:

1. exhaustive state traversal from all three legal Super Strength starting clues;
2. exact visible-choice contracts derived from the book;
3. source-passage edge validation for every directly represented choice; and
4. focused mechanics tests for random rolls, combat limits and state gates.

Current result: **PASS**.

- **26,885 distinct states** and **223 screens** are reached.
- **0** uncontracted screens, cross-power screens, runtime errors or truncated states.
- Every directly represented Super Strength choice follows an audited printed
  edge. The only allowed merges are documented one-passage transitions that
  preserve the following passage's complete choice set.
- The full suite contains **305 exact book decision contracts** and passes the
  complete four-power release gate.
- The PDF OCR error at passage 410 was corrected after visual inspection: the
  printed Super Strength destination is passage **84**, not passage 54.

Repairs made in this audit include:

- the Luck test and both outcomes at the Audubon Park bushes;
- the jeweller's worthless-medallion appraisal and police hand-off;
- the one-die Radiation Dog count, escaped/remaining dog fights, wound table,
  Hero reward, and passage 350 home/autograph decision;
- the ten-round Tormentor fight on the no-Susan airport route;
- exact bank questioning and vault consequences;
- the Ripper Shark fight and its four-wound loss condition;
- the sweet-shop child reveal and its following decisions;
- all three laboratory-explosion responses and consequences;
- distinct cigarette-packet, cassette and map evidence outcomes;
- the passage 18 Cowfield Dairy choice, Bronski/Tiger Cat branches, boss-gift
  detour and Fire Warrior sequence;
- corrected Wisneyland Skill/Luck tests, ordinary Scarlet Prankster route,
  downtown/Mantrapper, museum, zoo, circus, theatre and Serpent branches;
- the library Devastator, cemetery, hospital, Egyptian museum, Whirl's Court,
  President, football, army-helicopter and wrong-hangar outcomes.

## Earlier resolution update - 15 November 2026

The findings in this audit have now been remediated in the game build.

- The dedicated Super Strength traversal explores **2,157 distinct states** and
  reaches **112 screens**.
- **0** reachable screens lack a source-passage contract.
- **0** Psi- or Energy-specific screens are reachable.
- The traversal reports **0** runtime errors and is not truncated.
- The opening and office decisions, no-Susan airport route, distinct Wisneyland
  rides, passage-103 route trees, passage-125 middle act, and non-winning finale
  approaches have been restored.
- The independent decision-contract suite and Super Strength regression suite
  pass alongside the existing Psi and Energy regression suites.

The remainder of this document records the defects found in the previous build
and is retained as the audit history.

## Method

This was a fresh specification audit, not a review of the previous implementation plan.

1. Start a headless game with Super Strength for each of its three legal optional opening clues.
2. At every rendered screen, follow every visible action and answer; resolve fights as wins so the route graph can be inspected rather than stopped by random rolls.
3. Compare reachable scenes and choices with the relevant passages in the PDF, including state-dependent and calculated destinations.
4. Render and visually inspect passages where extraction or route meaning required confirmation. Passages 103, 125 and 435 were checked from page images as well as extracted text.

The traversal explored **3,786 distinct states**, reached **136 screens**, found **99 screens with no source contract**, and completed without runtime errors or truncation. It also reached **34 `psi-*` screens while Super Strength was selected**. The complete machine-readable result is in `strength-reachability.json`.

## Critical failures

### 1. Cross-power leakage

The Super Strength playthrough can enter 34 Psi-specific screens, including the Psi Poisoner, Murdock, Stanley Pool, meeting and Wisneyland chains. It can also enter shared scenes whose content is written for Technological Skill. This makes a route internally inconsistent even before individual choices are compared with the book.

Required correction: isolate route transitions by power and make the parity gate fail whenever a power-specific screen belonging to another power is reachable.

### 2. Opening and office routes are compressed or replaced

| Book passages | Current game area | Audit result |
|---|---|---|
| 263 → 99 → 63 or 305 | `strength-crowd-civilian` | **Fail.** Passage 99's two outcomes are collapsed. Passage 305's Audubon Park, newspaper and work choices are absent. |
| 1 → 289 → 434/104 | generic `park` | **Fail.** The civilian/costume decision and the three choices at 104 are compressed into a different two-choice scene. |
| 341 → 102 → 23/229 | `strength-office`, `strength-office-civilian` | **Fail.** Waiting and changing into costume are not represented correctly. |
| 23 → 366 → 137 → 398 | office rescue | **Fail.** The rescue returns to a generic newspaper scene instead of the lunch decision at 398. |
| 341 → 167 | office ignore action | **Fail.** The action opens the generic newspaper content from passage 228 rather than the Smoke clue in 167. |
| 398 → 256/144 | no faithful scene | **Fail.** The shop-thief versus explosion decision is missing from this route. |

### 3. Airport's no-Susan route is the wrong route

Passage 410 sends a Super Strength hero without Susan's clue to passage 84, where the hero flies aboard the aircraft. The game instead used a generic radio-reasoning sequence. The Susan clue route through 141 → 51 → 35 was substantially aligned, but the other legal state was not.

### 4. Wisneyland is incomplete

Passage 15 offers Big Dipper 187, Fun House 174, or Dodgems 357. The game sends both Big Dipper and Dodgems through the same harmless decoy. That removes the Big Dipper test/rescue and the separate Dodgems event.

The Fun House route reaches the Scarlet Prankster fight, but passage 248's search choice is reduced to a loop. The attractions reached through passage 143 are not implemented.

### 5. All three choices after passage 103 are false shortcuts

The immediate choice set after catching the Scarlet Prankster is now present and correct: downtown 202, home/rest 327, or theatre 43. However, all three game scenes then jump directly toward Murdock.

The book continues with distinct route trees:

- 202: follow the van 151, visit the bakery 41, or ignore it 428.
- 327: next day at the museum 365, zoo 408, or circus 4.
- 43: wait outside 407, go backstage 169, or go home 79.

These branches cannot be treated as presentation-only detail: they contain decisions, encounters, clues and consequences.

### 6. The post-Murdock middle act is missing

The Murdock reactor route reaches Knox and awards the Jammer, which is broadly correct. But after passage 125 the book offers Police HQ/Poisoner 412 or Stanley Pool 97. `strength-knox-win` jumps directly to the F.E.A.R. meeting day. A substantial playable section is therefore absent.

### 7. Finale alternatives are over-compressed

Passage 311 correctly offers airport 349, town 70, or waterfront 290, and the airport can lead to Xavier 394. The game turns the town and waterfront selections into immediate generic failures. At the airport, the wrong hangars are likewise treated as instant failure rather than applying the book's date-and-time calculation and resulting route. The winning Xavier calculation, passage 430 power split, Jammer gate and reduced Cyborg fight are substantially aligned.

## Verified portions

The following checks matched the book closely enough to retain while fixing the surrounding graph:

- Super Strength starts with Skill 13, automatic clue 127, and one of clues 108, 280 or 312.
- Passage 263 initially offers civilian clothes 99 or costume 191.
- Passage 191 correctly leads Super Strength to 149; passage 149 offers work 341 or newspaper 228.
- Passage 10 correctly offers the pickpocket 185 or Radd Square 201. This is intentionally different from ETS passage 18, which offers Cowfield Dairy rather than Radd Square.
- The Fountain Creature uses Skill 10 and Stamina 11.
- Passage 435 offers Wisneyland 15 or downtown 202, although the current downtown destination after that choice is wrong.
- The Scarlet Prankster uses Skill 9 and Stamina 8 and leads through 333 to 103.
- Passage 103's immediate three choices are now displayed.
- The Murdock entrance offers reactor 343 or laboratories 377; the Knox fight and Jammer reward are broadly represented.
- The meeting-day top-level choice, Xavier calculation `394 + 27 + 9 = 430`, Super Strength destination 87, Jammer check, and final reduced fight are broadly correct.
- Combat now labels the calculation as `2D6 + Skill = Attack Strength`; tied attack strengths cause no damage.

“Broadly correct” does not mean contract-complete. These sections still need exact visible-choice and destination contracts before the route can pass.

## Remediation checkpoints

1. **Route isolation:** eliminate every Psi/Energy/Tech-only screen reachable from a Super Strength start.
2. **Opening parity:** implement 99/63/305, 289/434/104, 102/229, 137/398 and the correct no-Susan airport route.
3. **Day-two parity:** restore the distinct Big Dipper, Fun House/search and Dodgems paths; keep Radd Square exact.
4. **Passage 103 trees:** implement all three downstream trees without Murdock shortcuts.
5. **Post-Murdock act:** implement both passage-125 branches and their continuations.
6. **Finale parity:** reproduce the actual town, waterfront and wrong-hangar outcomes rather than generic failures.
7. **Contract closure:** add exact source-passage, visible-choice, destination, state-gate, combat, puzzle and ending contracts for every reachable screen.
8. **Release gate:** Super Strength passes only when the reachability traversal reports zero uncontracted screens, zero cross-power screens, no errors or truncation, and all exact contracts pass.

## Original release decision

At the time of the audit, Super Strength was not complete. The resolution update
above supersedes that decision for the listed findings; future whole-book claims
remain subject to the whole-book parity plan.
