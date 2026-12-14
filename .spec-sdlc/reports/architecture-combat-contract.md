# Combat contract architecture

## Capability matrix

| Requirement | Current state | Target mechanism | Verification |
| --- | --- | --- | --- |
| REQ-COMBAT-001 | Partial: only Scarlet Prankster is canonical; ordinary enemies are repeated at action sites | Expand immutable `ENCOUNTERS`; `startEncounter(id, outcome, overrides)` is the only ordinary-combat entry point | Static scan rejects direct low-level calls; registry/contract cross-check |
| REQ-COMBAT-002 | Partial: outcomes are a long control-flow chain containing effects and destinations | Immutable `VICTORY_EFFECTS`, `VICTORY_DESTINATIONS`, and `VICTORY_OUTCOMES`; exceptional sequences remain named special handlers | Unit checks ensure ordinary outcome references resolve in both registries |
| REQ-COMBAT-003 | Partial: several outcome branches inspect `state.power` | Power permission belongs to `spec/combat-contracts.json`; shared encounter stats remain power-neutral; explicit power variants use distinct outcome IDs | Gate rejects undeclared power values and source-uncontracted power resolutions; route suite remains green |
| REQ-COMBAT-004 | Missing | `tests/combat-contract-gate-test.cjs` loads the source fixture, contract and debug engine API | Gate must account for all 54 raw tags and validate all 47 combat contracts |

## Control flow

1. A passage action selects an encounter ID and a passage outcome ID.
2. `startEncounter` creates combat state from `ENCOUNTERS`; optional overrides are limited to source-declared special mechanics such as round limits, mental Stamina, or prior damage.
3. Victory resolves state effects through `VICTORY_EFFECTS` and navigation through `VICTORY_DESTINATIONS`.
4. Multi-enemy sequences and reactive mechanics are named special handlers; they may start the next canonical encounter but may not define enemy statistics themselves.
5. The contract gate checks source coverage, encounter existence, outcome existence, allowed powers, and the absence of direct ordinary `startFight` calls.

## Compatibility

Existing action IDs, scene IDs, save structure and outcome tokens remain stable. The refactor changes where definitions live, not the published story graph. Debug mode exposes read-only snapshots of encounters, effects/destinations and the passage contract so the gate does not parse mutable UI state.

## Implementation slices

1. Registry and constructor boundary: REQ-COMBAT-001.
2. Outcome decomposition and compatibility dispatcher: REQ-COMBAT-002.
3. Contracted power metadata and removal of implicit ordinary power branching: REQ-COMBAT-003.
4. Source-to-runtime gate plus full route regression: REQ-COMBAT-004.
