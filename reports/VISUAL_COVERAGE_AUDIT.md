# Visual coverage audit — completed

This audit inventories the artwork attached to every implemented narrative scene and combat action. It distinguishes reusable establishing art from unmistakable setting mismatches. Run it again with:

```sh
node scripts/visual-coverage-audit.cjs
node scripts/visual-coverage-audit.cjs --json
```

The release gate runs the audit with `--gate`. It now fails for a missing image, an incorrect dedicated combat image, an incorrect scene-group image, or any remaining prioritized mismatch.

## Current coverage

- 989 narrative scene definitions
- 55 explicit combat-art mappings
- 42 image assets used by narrative scenes
- 182 scenes use `clark-street-opening.png`, down from 373
- 0 missing image files
- 0 dedicated-art contract failures
- 0 prioritized visual mismatches

The high Clark Street count does not mean all 373 uses are errors. It is also the intentional generic city, home and transition image. The backlog below only counts scenes whose named location or encounter clearly contradicts the assigned artwork.

## Completed illustration backlog

| Priority | Illustration set | Repaired mappings | Implemented artwork |
| --- | --- | ---: | --- |
| P1 | Grand Theatre and the Serpent | 28 | `grand-theatre.png` for the spoiler-free approach and search; `serpent-theatre.png` for the confrontation. |
| P1 | Devastator at Titan Central Library | 22 | `devastator-library.png` |
| P1 | The Reincarnation at Cockney Cemetery | 20 | `reincarnation-cemetery.png` |
| P1 | Presidential assassination sequence | 39 | `president-cavalcade.png` and `regent-rooftop.png` |
| P1 | Egyptian museum and the Mummy | 52 | `egyptian-museum.png`, `mummy-vault.png`, plus `natural-history-museum.png` for the separate museum branch discovered during implementation. |
| P2 | Titan Stadium and Creature of Carnage | 23 | `stadium-carnage.png` |
| P2 | Tireless Butler exhibition | 18 | `tireless-butler.png` |
| P2 | Mantrapper warehouse | 12 | `mantrapper-warehouse.png` |
| P2 | Schuter Mall and Dr Macabre | 22 | `schuter-mall-macabre.png` |
| P3 | Dr Crayfish and the Smoke | 23 | `smoke-crayfish.png` |
| P3 | Macro Brain at Titan Army Base | 11 | `macro-brain-army.png` |

These groups accounted for 270 clearly mismatched scene or combat mappings. Centralized rules now apply their artwork consistently across all four power routes, and opponent-level combat mappings prevent an older per-power handler from restoring a placeholder.

## Ongoing rule

New major locations and named combat encounters should be added to `VISUAL_SCENE_RULES`, `COMBAT_ART`, and the visual audit contracts together. This keeps all four powers synchronized.

