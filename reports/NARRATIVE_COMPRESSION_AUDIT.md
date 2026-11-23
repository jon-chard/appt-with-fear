# Narrative compression audit

Date: 22 November 2026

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
| Sequences retaining under 40% | 202 |
| Unique passages with at least one version under 40% | 69 |
| Sequences retaining under 20% | 157 |
| Unique passages with at least one version under 20% | 60 |
| Unique under-20% passages without combat/Luck/computed-rule tags | 41 |
| Unique under-15% passages without those mechanics tags | 32 |

The useful current planning number is therefore **41 clear narrative candidates**, with another **19 mixed narrative/mechanics passages** needing a manual decision. The broad backlog remains 71 long passages. The original baseline was 43 clear candidates; passages 435 and 202 were the first repair checkpoint.

By power, the number of under-20% sequences without combat/Luck/computed-rule tags is:

| Power | Long sequences checked | Clear high-priority sequences |
|---|---:|---:|
| Technological Skill | 56 | 27 |
| Psi-Powers | 54 | 22 |
| Super Strength | 50 | 30 |
| Energy Blast | 53 | 24 |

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

## Highest-compression examples

These are representative first-review targets, not an assertion that every omitted sentence must be restored.

| Passage | Example power/screen | Retained | Likely missing narrative function |
|---:|---|---:|---|
| 215 | Strength / `strength-murdock-day` | 6% | Morning setup, overlapping Crimewatch calls and why Murdock becomes the chosen destination |
| 425 | Psi / `psi-exhibition` | 6% | Arrival at the exhibition, public spectacle and the incident developing inside it |
| 242 | Tech / `tech-library` | 7% | Crowd, police/army/fire-brigade response and the discovery of the library emergency |
| 16 | Strength / `strength-mantrapper-win` | 7% | Rescuing Drew Swain, inspecting the traps and discovering the Knox evidence |
| 174 | Strength / `strength-funhouse` | 8% | The complete Fun House progression before the real danger appears |
| 114 | Strength / `strength-football` | 8% | Why Jean attends the match, the match atmosphere and the crisis interrupting it |
| 43 | Strength / `strength-theatre` | 10% | Getting the ticket, watching *Rats* and the disturbance that turns an evening out into a case |
| 85 | Tech / `tech-reincarnation` | 10% | Cemetery atmosphere and the gradual reveal of the Reincarnation |
| 238 | Tech / `tech-brain-child` | 10% | Meeting the child, his explanation and how the Ringmaster clue emerges |
| 140 | Strength / `strength-knox-win` | 10% | Reactor aftermath, escalating damage and why the Circuit Jammer is awarded |
| 327 | Psi / `psi-home-rest` | 10% | The next-morning work setup and Crimewatch interruption |
| 58 | Tech / `tech-macro-brain` | 11% | Army-base chaos and how the helicopter assault becomes clear |
| 202 | All powers / downtown sequence | **Repaired: 94%** | Downtown/pizza setup, recognition of Drew and urgency of the kidnapping restored across three panels |
| 435 | All powers / suspension sequence | **Repaired: 43%** | Jonah Whyte confrontation and the reason the afternoon opens up restored |
| 398 | Strength / `strength-lunch` | 12% | Working under supervision, going to El Greco's and overhearing the scientists |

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
