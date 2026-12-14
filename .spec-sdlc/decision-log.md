# Specification decisions

Record only authority, interpretation, scope, deviation, exclusion and ambiguity decisions. Give each one a stable `DEC-` heading so requirements and traceability can reference it; the validator checks that referenced IDs exist.

<!--
## DEC-0001 — Short title

- Date: YYYY-MM-DD
- Type: precedence | interpretation | deviation | exclusion | scope | supersession
- Affected requirements: REQ-...
- Decision owner: name (must be a human for deviations and exclusions)
- Evidence: source location, report, or conversation reference
- Decision and rationale:
-->

## DEC-0001 — Bound this slice to combat semantics

- Date: 2026-12-05
- Type: scope
- Affected requirements: REQ-COMBAT-001 through REQ-COMBAT-004
- Decision owner: Jonathan (requester)
- Evidence: user request dated 2026-12-05
- Decision and rationale: Background, character creation, narrative presentation and unrelated non-combat choices are outside this refactor. The full numbered passage inventory remains in scope only to identify every passage tagged `combat` and its specified transitions.
