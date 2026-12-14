# Combat contract extraction

The source fixture contains all 54 passages labelled `combat` by the OCR feature extractor. Comparison with the passage text found seven false-positive tags (28, 176, 185, 187, 269, 357 and 425); each is retained with a disposition in `spec/combat-contracts.json` so it cannot disappear from coverage.

The remaining 47 passages declare at least one ordinary/special encounter or an explicit source-backed power resolution. Enemy statistics remain properties of encounter definitions; rewards, state effects and destinations are separate victory obligations.

Uncertainty: OCR corruption is visible in several printed Stamina values. Values used by existing route audits and source images are retained, but this extraction has not received an independent human sample review.
