# RepairWise API Contract

Base path: `/api/v1`. JSON uses `snake_case`, dates use ISO `YYYY-MM-DD`, timestamps use ISO 8601, costs use INR, missing facts are `null`, and the CV model version is kept separate from the repairability rubric version.

## Product routes

- `GET /health` returns API status and version.
- `GET /catalog/categories` returns `smartphone` and `tablet`.
- `GET /catalog/products?category=&query=&limit=` returns stable product IDs, category, brand, and exact model name. No fuzzy substitution is performed.
- `GET /products/{product_id}` returns the selected product and source metadata.
- `GET /products/{product_id}/repairability` returns the score, dimensions, coverage, confidence, verification date, and evidence.

## Create assessment

`POST /assessments` uses `multipart/form-data`:

| Field | Required | Meaning |
| --- | --- | --- |
| `image` | Yes | JPEG, PNG, or WebP photo, maximum 8 MB |
| `category` | Yes | `smartphone` or `tablet` |
| `brand` | No | User-entered brand |
| `model_name` | No | User-entered model |
| `product_id` | No | Exact catalogue product ID selected by the user |
| `purchase_year` | No | Integer year |
| `symptoms_json` | No | JSON object with `symptoms` string list and optional `description` |

Example `symptoms_json`:

```json
{"symptoms":["screen_cracked","charging_problem"],"description":"Crack near the corner"}
```

The response includes `assessment_id`, `status`, `created_at`, `product`, `visible_damage`, `repairability`, `economics`, `sustainability`, and `disclaimer`. `visible_damage.status` is one of `possible_visible_damage`, `no_visible_damage`, `low_confidence`, `not_configured`, or `inference_error`.

The repairability dimensions are `disassembly_depth`, `repair_information`, `spare_parts`, `software_updates`, `tools`, and `fasteners`, each from 0–5 or `null`. The response includes a coverage count and evidence records. Costs and price source dates are separate fields; a missing value stays `null`.

## Retrieve assessment

`GET /assessments/{assessment_id}` returns the persisted assessment response. The stored response is an audit snapshot, so later catalogue edits do not silently rewrite an old result.

