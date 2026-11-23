# Appointment with F.E.A.R. - Energy Blast implementation plan

Created: 14 November 2026
Parity audit reopened: 17 November 2026

## Source rules

- Energy Blast projects a controlled electrostatic Bolt from the fingertips.
- Each use costs 2 Stamina.
- Aim succeeds when 2D6 is less than or equal to Skill; a successful hit
  automatically stuns a human target.
- Some scenes prohibit a second Bolt or forbid firing through a crowd.
- The hero always starts with clue 88, the Alchemists' next target, and chooses
  one further clue from 222, 312, or 280.

## Visually checked correction

- Passage 355 sends Energy Blast to passage 283, not 289. The OCR extraction
  confused the final digit; the PDF page was rendered and checked directly.

## Implementation checkpoints

### Conservative parity audit - active 17 November 2026

- [x] Remove the two known cross-power leaks in the opening crowd and shared
  Fire Warriors encounter.
- [x] Raise exhaustive traversal to a non-truncated 200,000-state ceiling.
- [x] Add a power-filtered conservative checklist generated from the book graph.
- [ ] Resolve every checklist row against the PDF; do not treat the older
  selected winning-route test as proof of parity.
- [ ] Replace compressed chronology and invented transitions before marking
  Energy Blast complete.

Current exhaustive baseline: 182,669 reachable states, 126 screens, zero
cross-power screens, zero runtime errors, and no truncation. The conservative
book checklist is intentionally open and will shrink as OCR edges are checked
against page images and omitted passages are restored.

### First-day parity checkpoint - completed 18 November 2026

- [x] Restore Audubon Park's civilian/costume split, three-part crime-scene
  search, Wayne Bruce inquiries, Luck result and medallion outcomes.
- [x] Restore the Crimewatch choice between Peter Laboratories and Parker
  Airport.
- [x] Replace the borrowed Tech Radiation Dog screens with Energy-specific
  crowd/laboratory rules, Bolt aiming and Stamina costs.
- [x] Restore all limousine choices, the +1 rescue reward, and the -1 Hero
  consequence for waiting in costume.
- [x] Restore the Smoke newspaper clue when the crash is ignored.
- [x] Restore the lunch choice between the sweet-shop thief and the unstable
  laboratory experiment.
- [x] Restore the automatic shop Bolt, child consequence, Ice Queen clue and
  +1 Luck reward.
- [x] Restore all three laboratory choices and their exact Skill/Hero losses.
- [x] Replace the borrowed Psi Radd Square action with the two-Bolt Energy
  outcome.

Checkpoint validation: 156 exact book-choice contracts pass; every directly
represented Energy choice follows an audited book edge; exhaustive traversal
reaches 155 screens with zero cross-power screens, zero runtime errors and no
truncation. The conservative checklist has improved from 180 to 150 unresolved
rows. The remaining 16 uncontracted game screens belong to later Energy
chapters and are the next repair target.

### Fire Warriors and Banner Street checkpoint - completed 19 November 2026

- [x] Attach the exact source passages to the Fire Warrior sequence and charge
  2 Stamina for every Bolt.
- [x] Keep passage 200's 4-Stamina burn penalty exclusive to the first lunging
  Fire Warrior; later missed shots no longer jump to that unrelated outcome.
- [x] Award 3 Hero Points for the three captured Fire Warriors and record the
  28th only after pursuing the fourth.
- [x] Correct the visually checked passage 13 return from the OCR's impossible
  350 to passage 380.
- [x] Correct passage 301 to offer Wisneyland or home, not downtown.
- [x] Restore passage 202's van, bakery and leisure choices after Wisneyland.
- [x] Restore the failed van pursuit, bakery questioning, metal-slug search,
  record shop and Porcelain Percy branches through passages 151, 41, 331, 428,
  189 and 300.
- [x] Apply Percy's Poisoner clue, +1 Luck and 6 Stamina rest exactly once.
- [x] Keep Schuter Mall at its real later passage, 94, rather than using it as
  a replacement for downtown shopping.

Checkpoint validation: 165 exact book-choice contracts pass. All four curated
power regressions pass, and every directly represented Energy choice follows
an audited book edge. Exhaustive Energy traversal reaches 154 screens with 5
uncontracted later screens, zero cross-power screens, zero runtime errors and
no truncation. The conservative checklist now has 127 implemented and 143
unresolved rows. The next checkpoint is the passage 327 museum/zoo/circus tree
leading through police headquarters to the genuine Schuter Mall passage 94.

### Museum, zoo, circus and Schuter Mall checkpoint - completed 19 November 2026

- [x] Restore passage 327's Natural History Museum, Titan Zoo and circus
  choices instead of sending all three directly to the post-Macabre chapter.
- [x] Restore the dinosaur and large-mammal investigations, the aardvark report,
  all three circus approaches and the wrongful lion-tamer arrest penalty.
- [x] Restore Crimewatch's Egyptian Museum versus Gerry the Grass decision.
- [x] Restore the curator's treasure check, guided tour, figurehead and
  sarcophagus branches before the Library/Gerry decision.
- [x] Preserve the Energy-specific Devastator trap: a successful Bolt costs
  2 Stamina but cannot harm meteoric rock and ends the adventure.
- [x] Restore withdrawal to Aunt Florence or police headquarters, including
  the hospital/morgue branch and the genuine police choice to visit Schuter
  Mall at passage 94.
- [x] Restore Aunt Florence's cemetery and mugging routes, including identity
  exposure, the 2-Stamina robbery loss and the Reincarnation's two-Bolt rule.
- [x] Repair the quiet-evening and theatre routes exposed by the new source
  labels; neither now jumps directly to passage 226.
- [x] Carry Gerry's Knox clue into the observation-tower shortcut and preserve
  the reactor/test-laboratory alternatives through passage 125.
- [x] Correct the scan's impossible 45 -> 143 and 254 -> 25 readings to the
  visually and narratively confirmed 45 -> 148 and 254 -> 125 links.

Checkpoint validation: 220 exact book-choice contracts pass. Exhaustive Energy
traversal reaches 212 screens with 5 uncontracted later screens, zero
cross-power screens, zero runtime errors and no truncation. The conservative
checklist now has 171 implemented and 99 unresolved rows. The next checkpoint
starts at passage 125: Poisoner versus Stanley Pool, then the army-base branch;
it will also replace the remaining compressed supermarket, Utoshski, Android,
President and Karpov scenes.

### Poisoner, Stanley Pool, army and Saturday events - completed 20 November 2026

- [x] Restore passage 125's Poisoner versus Stanley Pool decision and make
  Porcelain Percy's reservoir route conditional on actually having his clue.
- [x] Restore both dead-end Poisoner searches, the dangerous reservoir Bolt,
  the clerk's intervention, the 4-Hero reward and Beast-King zoo clue.
- [x] Restore Stanley Pool's exact 4-Stamina/+2-Hero rescue and -2-Hero refusal
  outcomes before the football versus army-base choice.
- [x] Restore the army raid, Council Buildings false alarm and terminal Macro
  Brain route for Energy Blast.
- [x] Correct the supermarket scan from passage 50 to the visually confirmed
  passage 8 armed-thief death; remove the same invented junction from Psi.
- [x] Restore Utoshski's left/right alley decision and award the Circuit Jammer
  plus 4 Hero Points only after stopping the Android.
- [x] Restore the complete football sequence: point-blank Bolt, Karpov combat,
  11 a.m. clue, +5 Hero reward and the post-match President/home decision.
- [x] Restore the presidential coffee-shop failure, two-round decoy fight,
  clue-gated Regent Hotel route, one-shot Bolt aim, missed-Bolt combat, +6
  hand-to-hand reward and +1 collateral-damage Bolt reward.
- [x] Add exact source contracts and mechanics regressions for every restored
  choice, clue gate, resource cost, combat interruption and reward.

Checkpoint validation: 258 exact book-choice contracts pass. Exhaustive Energy
traversal reaches 243 screens across 60,512 states with zero uncontracted
screens, zero cross-power screens, zero runtime errors and no truncation. The
conservative checklist now has 196 implemented and 77 unresolved rows. The
next checkpoint is conservative cleanup of the remaining shared and
power-filtered passages, beginning with incorrectly classified early branches
and the final meeting-location puzzle families.

### Meeting-day search and arithmetic puzzles - completed 20 November 2026

- [x] Replace the instant Parker Airport failure with all three hangars and
  their date-plus-hour fallback calculations.
- [x] Restore the in-town avenue, building-number and cross-street arithmetic
  puzzles without exposing passage numbers in the player-facing narrative.
- [x] Restore both 176 Third Avenue entrances, the Chomsky dead end, laundry
  search, Peking Duck failure and Quicksilver trapdoor route.
- [x] Restore the 209th Street/Fifth Avenue junction, diner conversation,
  pawnbroker power gate and ordinary-search dead end.
- [x] Restore Oceanaria Marina, the fisherman's irrelevant sea story, and the
  option to abandon the marina.
- [x] Restore the patrol boat, battleship engine room and captain's quarters
  alongside the winning submarine route at Clancey Bay.
- [x] Preserve the failed-search broadcast as its own terminal passage instead
  of collapsing the calculation directly into a restart button.
- [x] Visually verify the battleship scan: passage 96 sends the engine-room
  search to passage 27, not passage 271.
- [x] Add exact book contracts and regression coverage for every restored
  calculation, choice, dead end and winning entrance.

Checkpoint validation: 287 exact book-choice contracts pass. Exhaustive Energy
traversal reaches 269 screens across 120,552 states with zero uncontracted
screens, zero cross-power screens, zero runtime errors and no truncation. The
conservative checklist now has 216 implemented and 57 unresolved rows. The
next checkpoint is the remaining early/shared Energy tree: newspaper and bank
investigation variants, Parker Airport/Tormentor aftermath, Wisneyland special
attractions, and the remaining power-gated combat branches.

### Final parity closure and four-power release gate - completed 21 November 2026

- [x] Restore the Dr Crayfish/Smoke clue route, including Bolt aim, miss and
  capture outcomes, Wisneyland, bus, Radd Square and work choices.
- [x] Restore the bank's two-stage departure decision and the complete second
  Alchemists raid, including all three opponents and the nerve-gas Luck rule.
- [x] Restore clue-gated Ringmaster and Mustapha Kareem routes, their exact
  Energy costs, sequential combats, rewards and follow-up clues.
- [x] Classify every remaining conservative row against the printed clue and
  power gates instead of treating foreign-power passages as Energy omissions.
- [x] Add a permanent Energy parity-closure test which fails on any unresolved
  row or truncated exhaustive traversal.
- [x] Re-run the complete Technological Skill, Psi-Powers, Super Strength and
  Energy Blast release gates and repair the Tech passage-254 OCR regression
  and the missing Psi Poisoner reservoir chain found by those gates.

Final validation: 294 exact book-choice contracts pass. Exhaustive traversal
reaches 276 Tech screens across 118,523 states, 247 Psi screens across 133,403
states, 112 Super Strength screens across 2,157 states and 291 Energy screens
across 121,383 states. All four report zero uncontracted screens, zero
cross-power screens, zero runtime errors and no truncation. Conservative parity
is closed at zero unresolved rows for Tech, Psi and Energy; Energy records 247
implemented candidates and 27 passages explicitly excluded by printed clue or
power gates.

### 1. Power setup and core mechanic - completed 14 November 2026

- [x] Add Energy Blast to the power selection and casebook identity.
- [x] Add automatic clue 88 and one optional starting clue.
- [x] Implement the 2-Stamina cost and Skill-based aim test.
- [x] Prevent a Bolt when fewer than 2 Stamina remain.

### 2. Opening and first-day investigation - completed 14 November 2026

- [x] Preserve all four Clark Street choices.
- [x] Preserve civilian/costume versions of the argument and office incident.
- [x] Keep newspaper, personal column, bank witnesses, park and Crimewatch routes.
- [x] Allow the Alchemists target clue to unlock the second bank raid.

### 3. Fire Warriors and meeting date - completed 14 November 2026

- [x] Preserve the Book/Games department choice.
- [x] Resolve the four Fire Warriors with individual Energy Bolts.
- [x] Preserve chase versus securing the captured villains.
- [x] Record the 28th only after chasing the final Fire Warrior.

### 4. Dr Macabre and waterfront location - completed 14 November 2026

- [x] Preserve the drug store, supermarket and computer-shop choices.
- [x] Resolve Dr Macabre with a low-powered Bolt.
- [x] Record the message changing the meeting to Clancey Bay.

### 5. Circuit Jammer and meeting time - completed 14 November 2026

- [x] Preserve President versus Whirl's Court after the cancelled concert.
- [x] Preserve pursuit of Utoshski versus protecting the exhibition crowd.
- [x] Award the Circuit Jammer only after stopping the Android.
- [x] Preserve President versus football after the exhibition.
- [x] Use Energy Blast against the Creature of Carnage, then defeat Karpov and
  record the 11 a.m. meeting time.

### 6. Waterfront finale - completed 14 November 2026

- [x] Offer airport, town and waterfront on meeting day.
- [x] Require the 28th and 11 a.m. clues for the waterfront calculation.
- [x] Preserve marina versus Clancey Bay and all three dockyard vessels.
- [x] Use one final Bolt to escape the submarine's ejection chamber.
- [x] Preserve the three-round no-Jammer defeat and reduced Cyborg fight.

### 7. Contract and regression tests - completed 14 November 2026

- [x] Add exact book-choice contracts for Energy Blast decisions.
- [x] Test every Bolt's Stamina charge and an aim miss branch.
- [x] Test incomplete date/time evidence, marina and wrong-vessel failures.
- [x] Test the no-Jammer loss and a complete winning route.
- [x] Run all existing Tech, Psi and Super Strength regressions.

Validation: `tests/energy-full-plan-test.cjs` passes the full route, every
Energy cost, a forced aim miss, incomplete evidence, decoys, the no-Jammer
loss and final victory. The shared book-choice contract now has 82 scenarios.
