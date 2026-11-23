# Appointment with F.E.A.R. - Psi-Powers parity plan

Last audit: 17 November 2026

## Source finding

The book calls the pre-game information **clues**, not dossiers.

- Psi-Powers always starts with clue 222: Tiger Cat is in Titan City and can
  disguise herself as a harmless cat.
- The player then chooses one further clue from 280, 152, or 108.
- Every use of Psi-Powers costs 2 Stamina.

## Audit artifacts

- Human-readable audit: `reports/route-audit/psi-parity.html`
- Machine-readable audit: `reports/route-audit/psi-parity.csv`
- Audit builder: `scripts/build-psi-parity.py`

## Final parity verdict

The Psi route is closed against the conservative, power-filtered book audit.
All 208 reviewed candidate passages have an implemented representation, exact
choice contract, or explicit engine representation. Exhaustive traversal
reaches 133,610 states and 247 screens with zero uncontracted screens, zero
foreign-power screens, zero runtime errors and no truncation.

Strong source matches:

- Clark Street opening.
- Gold watch and pawnbroker/diner psychic image.
- Tiger Cat's 5th Avenue thought.
- Bakery delivery boy's 209th Street thought.
- Sidney Knox mental combat and Circuit Jammer reward.
- 5th Avenue + 209th Street + pawnbroker location solution.
- Pawnbroker trapdoor and F.E.A.R. finale.

## Repair order

### 1. Correct the setup and core Psi rule - completed 13 November 2026

- [x] Replace "dossiers" with the book's simpler clue presentation.
- [x] Give clue 222 automatically.
- [x] Let the player choose one of 280, 152, or 108.
- [x] Apply the 2-Stamina Psi cost to every psychic use currently implemented.
- [x] Add regression coverage for starting-clue state and Stamina costs.

### 2. Repair all four Clark Street branches - completed 13 November 2026

- [x] Keep the faithful Psi crowd scene but remove its unsupported Hero Point.
- [x] Restore the park's civilian/costume and evidence decisions.
- [x] Reuse the real newspaper, personal-column, bank, and work routes.
- [x] Replace the invented mind-guided limousine rescue with the book outcome.

### Book-contract gate - added 13 November 2026

- `spec/game-book-contract.json` records the exact visible choices
  and their audited book destinations at implemented decision points.
- `tests/book-route-contract-test.cjs` renders those screens headlessly,
  rejects missing or extra actions, and verifies every declared destination
  against the extracted book graph.
- Ordinary combat has a negative contract: only the book's normal attack is
  available. The previously invented generic utility-belt attack is forbidden.

### 3. Remove the free-roaming Psi hub - completed 13 November 2026

- [x] Remove the hub renderer and every live route into it.
- [x] Reconnect scenes through work, Crimewatch, travel, rest, and day changes.
- [x] Keep passage 18's subway choice separate from passage 438's bus choice.
- [x] Restore the Peter Laboratories aftermath and sweet-shop decisions.
- [x] Permit the Ice Queen clue, Tiger Cat clue, and Mantrapper clue to be missed.
- [x] Migrate old saves parked on the removed hub into the chronological route.

### 4. Restore Cowfield Dairy and Tiger Cat chronology - completed 13 November 2026

- [x] Restore Radd Square versus Cowfield Dairy where passage 438 offers it.
- [x] Preserve pickpocket versus Cowfield Dairy where passage 18 offers it.
- [x] Restore Chainsaw Bronski versus helping the stray cat.
- [x] Restore Tiger Cat combat and the post-fight 5th Avenue Psi reading.
- [x] Restore the police reward, +1 Luck, and Mantrapper metal-slug clue.
- [x] Restore the Radd Square Psi fight and its informer/autograph aftermath.

Validation for phases 3-4:

- 27 exact book-choice contracts pass (up from 15).
- Headless Psi regression verifies hub removal, the Radd Square outcome,
  Tiger Cat's Psi cost, 5th Avenue, +1 Luck, and the Mantrapper clue.
- PDF image checks corrected two OCR errors: passage 201's Psi destination is
  326, and passage 111's direct-to-work destination is 301.

### 5. Restore the kidnapping and bakery branch - completed 14 November 2026

- [x] Witness Drew Swain's kidnapping.
- [x] Follow the van, question the bakery, or ignore it.
- [x] Psi-read the staff and delivery boy for 209th Street.
- [x] Search outside for the Mantrapper clue or pass the van details to police.

### 6. Restore Murdock Labs - completed 14 November 2026

- [x] Reactor versus test-laboratory search.
- [x] Observation-tower shortcut when the Knox clue is known.
- [x] Mental combat with the option to break off and fight physically.
- [x] Continue through the post-Murdock Poisoner/Stanley Pool branches.

### 7. Restore meeting-day risk - completed 14 November 2026

- [x] Trigger meeting day through chronology, not only after collecting the
  correct flags.
- [x] Offer airport, town, and waterfront.
- [x] Keep the in-world evidence version of the 5th/209th arithmetic puzzle.
- [x] Restore wrong-location, incomplete-clue, and no-Jammer failure states.

### 8. Test - completed 14 November 2026

- [x] Starting-clue variants.
- [x] Every Psi use charges exactly 2 Stamina.
- [x] Correct and incomplete clue combinations.
- [x] Mental-to-physical Knox combat switch.
- [x] Pawnbroker success and diner decoy.
- [x] Meeting-day wrong routes and no-Jammer defeat.
- [x] Full winning route and terminal victory.

Validation: `tests/psi-full-plan-test.cjs` passes the complete chronological
route, clue gates, psychic Stamina costs, combat switch, decoy, no-Jammer loss,
and final victory. The full shared contract now contains 140 passing scenarios.
The final closure also restored the civilian/costume opening branch, all three
Daddy Rich combats, the Brain Child's exact +3 Hero/+1 Luck reward and lion-cage
clue, and the Mantrapper roof-entry combat marker.
