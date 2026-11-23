# Appointment with F.E.A.R. - Technological Skill parity plan

Last checkpoint: 15 November 2026

## Definition of done

The Technological Skill campaign is complete only when every candidate book
decision has one of these recorded outcomes:

- Implemented as its own playable decision.
- Faithfully merged into another scene without losing choices, clues, costs,
  rewards, deaths, time changes or later consequences.
- Confirmed unreachable for Technological Skill.
- Confirmed duplicate/erroneous OCR and corrected against the PDF.

No passage number is displayed in the player interface. Passage numbers remain
only in the internal parity audit.

## Persistent artifacts

- Game: `app/`
- Passage database: `spec/passages.json`
- Audited graph: `reports/route-audit/route-data.json`
- Human-readable parity audit: `reports/route-audit/tech-parity.html`
- Machine-readable parity audit: `reports/route-audit/tech-parity.csv`
- Parity builder: `scripts/build-tech-parity.py`
- This checkpoint plan: `docs/TECH_GAME_IMPLEMENTATION_PLAN.md`

## Current checkpoint

### Completed

- Indexed all 440 printed passages and 689 audited edges.
- Created a conservative Technological Skill parity checklist.
- Current checklist contains 221 branching/state-sensitive candidate rows:
  186 implemented and 35 explicitly inapplicable to Technological Skill.
  Zero rows remain missing or awaiting applicability review.
- Identified and corrected the main chronology error: the coded cigarette
  packet comes from the next morning's subway pickpocket, not Cleveland Bank.
- Added new artwork for Cleveland Bank, the Alchemists' second raid, Starkers
  Beach, Parker Airport and the subway pickpocket.
- Added scene data for the newspaper personal column, Susan's phone clue,
  three bank interviews, deposit-box records, the Alchemists branch, beach,
  airport, next morning and the three stolen objects.
- Added clue-dependent final-location failure when the coded address was not
  collected.
- Corrected the Alchemists target provenance: passage 88 is one of the ETS
  hero's three optional starting dossiers, not evidence discovered at the bank.
- Added the book's two-of-three ETS dossier choice (Alchemists, Brain Child,
  or known villain identities) and made the second-bank route conditional on it.

### Opening repair checkpoint - completed

- Newspaper and personal-column choices are playable.
- Susan's seven-digit arithmetic puzzle changes the airport outcome.
- The three bank interviews, deposit records and failed vault attempt are wired.
- Alchemist multi-stage combat and the wait/ambush route are wired.
- Shark, fountain-creature and pickpocket fights have distinct outcomes.
- Cigarette, cassette and map choices preserve different clue states.
- The coded packet is now acquired only from the subway pickpocket.
- The next Alchemists target is acquired only by selecting its starting dossier.
- Missing the packet prevents the later building-location solution.
- Debug golden routes were updated.
- Headless tests passed for the full winning route, Alchemists/beach/cassette,
  airport/map, and missing-address failure route.

### Final Technological Skill verification - completed

- Shared Wisneyland choices and passage 103 departures are restored.
- Alchemists ambush, Radiation Dogs, fourth-shark-wound loss, full theatre
  search, Mantrapper, Ringmaster, Mustapha Kareem, Ice Queen, Poisoner and
  presidential clue routes are explicit passage-backed states.
- Corrected OCR graph edges include 43 to 169, 61 to 184 and 132 to 82.
- Exact visible-choice contracts pass for 44 Technological Skill decisions.
- Direct source-edge validation reports zero illegal represented jumps.
- Special mechanics tests pass for the shark wound limit and escaped/remaining
  Radiation Dog counts.
- Exhaustive traversal finishes without truncation: 110,221 states, 276
  reachable screens, zero uncontracted screens, zero foreign-power screens and
  zero runtime errors.
- Conservative parity closure passes: 186 implemented, 35 inapplicable with
  recorded reasons, zero unresolved.

Next power in `POWER_PARITY_REPAIR_PLAN.md`: Psi-Powers.

## Work phases

### Phase 1 - Stabilise the repaired opening chapter

Scope:

1. Clark Street opening.
2. Newspaper robbery story.
3. Optional personal column and `555-9999` clue.
4. Cleveland Bank manager, detective and guard interviews.
5. Optional deposit-record Ice Queen clue and failed vault attempt.
6. Choice between Alchemists, Starkers Beach and Parker Airport.
7. Susan arithmetic puzzle or unaided Skill test at the airport.
8. Shark battle and Ringmaster secret-office clue.
9. Next-morning subway choice.
10. Pickpocket battle and cigarette/cassette/map choice.
11. Coded packet decoding only when the packet was actually selected.

Exit checks:

- At least four headless paths through the chapter.
- Clues and stat changes match each path.
- Missing address produces a later failed-location state.
- No undefined scene or action target.

### Phase 2 - Resolve Technological Skill applicability

For every `missing / review` row in `tech-parity.csv`:

1. Follow incoming state and story-day requirements.
2. Resolve power gates to the ETS result.
3. Verify ambiguous OCR against the PDF image.
4. Mark the row implemented, merged, unreachable or OCR-corrected.
5. Rebuild `tech-parity.html` and `tech-parity.csv`.

Exit check: zero rows left as `missing / review`.

### Phase 3 - Implement remaining chapters

Build in chronological/stateful groups rather than numerical passage order:

1. Work, downtown, kidnapping and Mantrapper routes.
2. Radd Square and linked creature investigations.
3. Museum, zoo, circus and Ringmaster routes.
4. Poisoner, Ice Queen and other F.E.A.R. clue routes.
5. Murdock Laboratories and Circuit Jammer acquisition.
6. Meeting-day location branches and all failure/death states.
7. F.E.A.R. meeting and Titanium Cyborg finale.

Each group must be tested before starting the next.

### Phase 4 - Stateful route testing

Maintain automated tests for:

- Exact visible choices at every implemented decision point, mapped to the
  extracted book graph in `spec/game-book-contract.json`.
- Negative rules: ordinary combat must not expose invented utility-belt or
  gadget actions. Named equipment appears only when its passage offers it.

- Every winning Technological Skill route.
- Every clue-dependent arithmetic or decoding puzzle.
- Intentional clue omissions.
- Luck and Skill success/failure outcomes.
- Combat victory, defeat and retry.
- Death/end states.
- Save/reload state migration.
- Casebook contents, time, Stamina, Skill, Luck and Hero points.

### Phase 5 - Visual and packaging QA

- Inspect new panels and landscape/mobile layouts.
- Confirm every referenced asset exists and is 16:9.
- Check JavaScript syntax and CSS balance.
- Refresh `Appointment-with-FEAR-campaign.zip`.
- Update README with exact completion status.

## Resume procedure after interruption

1. Read this file.
2. Run `node --check app/assets/js/game.js`.
3. Run `python3 scripts/build-tech-parity.py` only after coverage
   mappings change.
4. Continue the first unchecked item under "Partially completed - resume here".
5. Update this checkpoint before ending a work session.

