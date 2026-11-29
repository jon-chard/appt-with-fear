# Narrative compression audit

Updated: 24 November 2026

## Purpose

Identify book passages whose route choices are correctly implemented but whose game panels may omit too much scene-setting, connective action, character motivation or aftermath.

This is a triage audit, not a prose-quality verdict. A short game panel can still work well, and rule-heavy passages often should be compressed.

## Method

- Source: the extracted text of all 440 book passages in `spec/passages.json`.
- Game mapping: each reachable screen's `source` marker, supplemented by the reviewed contracts in `spec/game-book-contract.json` where a shared screen has no inline source marker.
- Long-passage threshold: at least 120 extracted words.
- Game narrative count: panel title, body text and speech bubble. Choice-label text is excluded.
- Screens which split the same source passage within one power route are combined before comparison.
- Initial severe band: the game retains less than 40% of the extracted source word count.
- Practical high-priority band: the game retains less than 20%.

OCR sometimes joins adjacent words, so the counts are approximate. The ratios are best used to rank passages for human review.

## Result

| Measure | Count |
|---|---:|
| Long, reachable power-specific sequences | 213 |
| Unique long source passages represented | 71 |
| Sequences retaining under 40% | 43 |
| Unique passages with at least one version under 40% | 26 |
| Sequences retaining under 20% | 0 |
| Unique passages with at least one version under 20% | 0 |
| Unique under-20% passages without combat/Luck/computed-rule tags | 0 |
| Unique under-15% passages without those mechanics tags | 0 |

The major-gap backlog is now **closed**: no reachable long passage retains less than 20% of its source context. All 29 clear narrative candidates and all 16 mixed narrative/mechanics candidates from the previous checkpoint were reviewed and expanded. Across the complete repair programme, 62 of the 71 long source passages received a focused narrative repair.

By power, the number of under-20% sequences without combat/Luck/computed-rule tags is:

| Power | Long sequences checked | Clear high-priority sequences |
|---|---:|---:|
| Technological Skill | 56 | 0 |
| Psi-Powers | 54 | 0 |
| Super Strength | 50 | 0 |
| Energy Blast | 53 | 0 |

Counts overlap because shared book passages have separate implementations for multiple powers.

## Passage 202

Passage 202 was the first confirmed high-priority example and is now repaired.

The source establishes that Jean is deliberately spending the afternoon downtown, gets cash from the bank, stops for pizza, watches Banner Street from a window seat, recognises Drew Swain and knows why he is famous, sees him enter and leave the bakery, watches him freeze in an off-balance pose, loses sight of him behind the blue van, and realises the kidnappers already have a substantial lead. That sequence explains the location, pacing, recognition and urgency before the three choices appear.

Coverage before and after the repair:

| Power | Entry screen | Source words | Before | After | Current retained |
|---|---|---:|---:|---:|---:|
| Technological Skill | `tech-downtown` | 136 | 15 | 128 | 94% |
| Super Strength | `strength-downtown` | 136 | 21 | 128 | 94% |
| Energy Blast | `energy-downtown` | 136 | 21 | 128 | 94% |
| Psi-Powers | `psi-downtown` | 136 | 29 | 128 | 94% |

The passage is now three panels: arriving downtown and eating; recognising and watching Drew Swain; then the van disappearance and decision. Passage 435's office confrontation was also expanded across the four power routes to give this sequence a proper lead-in.

## Repair progress

| Passage | Applicable routes | Current retained | Restored narrative |
|---:|---|---:|---|
| 435 | All four powers | 43% | Jonah Whyte's confrontation, unpaid suspension and dismissal threat |
| 202 | All four powers | 94% | Downtown, pizza, recognition of Drew and the kidnapping's urgency |
| 215 | All four powers | 58% | Crimewatch alert, animal experiments, Knox's transformation and reactor threat |
| 242 | All four powers | 68% | Emergency cordon, falling victims, police briefing and the Devastator reveal |
| 174 | All four powers | 51% | Fun House scares, trap floor, Grant Morley and the stolen key |
| 114 | All four powers | 69% | Football match, collapsing stand and the Creature of Carnage's threat |
| 16 | Tech, Psi and Strength | 47% | Drew's rescue, Mantrapper devices, diary and observation-tower clue |
| 425 | All four powers | 55% | Exhibition tour, Tireless Butler, Utoshski's disguise and Android rampage |
| 85 | All four powers | 50% | Cemetery atmosphere, the opening grave and the Reincarnation's return |
| 327 | All four powers | 67% | Workday setup, teletext reports and the three investigative leads |
| 140 | Tech, Strength and Energy | 55% | Reactor casualties, restrained victory and why the Circuit Jammer is awarded |
| 58 | Tech, Psi and Energy | 60% | Army-base mobilisation, the Macro Brain's arrival and the competing Crimewatch call |
| 343 | All four powers | 66% | The guarded wait, reactor alarm, Knox's reveal and the guards' dilemma |
| 342 | Tech, Strength and Energy | 70% | Comparing intelligence with Saunders and the unidentified helicopter warning |
| 374 | All four powers | 81% | Presidential aftermath, police questioning and discovery of the decoy gunman |
| 175 | Psi and Energy | 51% | Following the tower clue, capturing Knox and understanding the disaster averted |
| 284 | All four powers | 72% | Journey to Peter Laboratories, the trapped crowd and the dogs' precise danger |

The final closure batch repaired another 45 passages, including the El Greco's dilemma, Aunt Florence transitions, shopkeeper aftermath, Poisoner briefing and reservoir confrontation, Clark Street crowd, Fire Warriors reveal, Dr Macabre raid, Radd Square creature, police-headquarters briefing, F.E.A.R. assassination clues, theatre and Serpent sequences, Macro Brain capture, Titanium Cyborg confrontation and their power-specific variants. These repairs are maintained in the `NARRATIVE_REPAIRS` table in `app/assets/js/game.js`.

## Current highest-priority examples

There are no remaining passages in the major-gap band. The 26 passages still below 40% are moderate compression cases rather than missing-story emergencies; many deliberately condense combat instructions, arithmetic redirects or repeated rules already handled by the game engine. They remain available for optional prose polish, but no longer meet the audit's major-gap threshold.

## Recommended repair pattern

For these passages, preserve the existing choices and source contract but split the source's dramatic beats across short comic panels:

1. **Arrival/context** - where Jean is going and why.
2. **Observation/escalation** - the incident unfolds visually.
3. **Decision point** - only then present the book-defined choices.

This improves continuity without turning the game back into walls of book text.

## Reproduce the audit

```sh
node scripts/audit-narrative-compression.cjs
```

Use `--min=N` to change the long-passage threshold, or `--json` for the complete machine-readable row set.
