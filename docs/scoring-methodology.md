# Scoring and Recommendation Method

## Product Repairability Index

The current backend method is `repairwise-prototype-equal-v1`. Six evidence-backed dimensions are scored from 0–5 with equal weights. The provisional 0–100 score is the mean of recorded dimension scores, multiplied by 20. Four of six known dimensions are required for a provisional score; complete coverage requires all six. The API reports coverage and confidence and labels the score as a prototype, not an official government index.

Each dimension should have an evidence record with claim, source URL, source publication/access date, checked date, confidence, and evidence type. The published official weights and criteria must be reviewed before the product is described as an official score.

## Repair versus replace

The backend selects the latest dated repair-cost record for the symptom's component and the latest replacement price for the exact selected model. It computes `repair_cost / replacement_cost` only when both sourced amounts are available and the replacement price is greater than zero. Missing data yields `insufficient_data`; available costs yield `compare_quotes`. The ratio is informational and is not an automatic decision threshold.

## Sustainability

Verified product mass is reported only as a scenario estimate conditional on successful repair and avoiding replacement. It is not measured e-waste or carbon savings. If verified mass is unavailable, the estimate is `null`.

