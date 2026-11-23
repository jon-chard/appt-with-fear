# Appointment with F.E.A.R. - Super Strength implementation plan (superseded)

Created: 14 November 2026

> Status correction, 14 November 2026: this checklist recorded implementation
> milestones, not exhaustive book parity. It must not be read as proof that the
> route is complete. The authoritative completion gates now live in
> `WHOLE_BOOK_PARITY_PLAN.md`; Super Strength remains unverified until those
> gates pass.

## Source rules

- Super Strength fixes Skill at 13 and includes flight.
- The hero always starts with clue 127, the Scarlet Prankster's residence rule.
- The player chooses one further clue from 108, 280, or 312.
- The route's successful finale requires the date clue from the Tormentor, the
  9 a.m. clue from the Scarlet Prankster, and the Circuit Jammer from Murdock.

## Implementation checkpoints

### 1. Power setup and opening - completed 14 November 2026

- [x] Add Super Strength to power selection.
- [x] Add the automatic Scarlet Prankster clue and one optional starting clue.
- [x] Preserve all four opening choices and the civilian/costumed crowd choice.

### 2. First-day branches - completed 14 November 2026

- [x] Restore the office limousine rescue with the Super Strength outcome.
- [x] Preserve newspaper, personal-column, bank, park, and Crimewatch choices.
- [x] Route the Tormentor resolution to the torn meeting-date note.

### 3. Second morning and Scarlet Prankster - completed 14 November 2026

- [x] Preserve pickpocket versus Radd Square.
- [x] Preserve the Radd Square fight and crowd aftermath.
- [x] Restore Wisneyland's three rides and the Fun House investigation.
- [x] Apply clue 127 as an in-world shortcut to the Scarlet Prankster and record
  the 9 a.m. meeting clue after combat.

### 4. Murdock Laboratories - completed 14 November 2026

- [x] Preserve reactor versus test-laboratory search.
- [x] Resolve Sidney Knox physically with the source combat values.
- [x] Award the Circuit Jammer only after Knox is defeated.

### 5. Meeting day and airport puzzle - completed 14 November 2026

- [x] Offer airport, town, and waterfront.
- [x] Preserve all three airport hangars.
- [x] Require both date and time to identify the correct Xavier departure.
- [x] Use flight to board the departing jet.

### 6. Finale failures and victory - completed 14 November 2026

- [x] Wrong hangars and incomplete date/time intelligence must fail.
- [x] Without the Circuit Jammer, the full Titanium Cyborg fight ends after three
  rounds as specified.
- [x] With the Jammer, use the reduced combat values, land the jet, and award the
  final 10 Hero Points.

### 7. Contract and regression tests - completed 14 November 2026

- [x] Add exact-choice contracts for the implemented Super Strength decisions.
- [x] Add an end-to-end headless winning route.
- [x] Test incomplete clue combinations, wrong hangars, and no-Jammer defeat.
- [x] Run the complete existing Tech, Psi, contract, and syntax suites.

Historical validation note: `tests/strength-full-plan-test.cjs` exercised
one selected winning route, evidence gates, airport hangars, the three-round
no-Jammer loss and the jet victory. It did not prove all book branches. The
whole-book coverage gate currently fails and is the required measure going
forward.
