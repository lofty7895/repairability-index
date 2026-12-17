# RepairWise screen-crack model card

RepairWise uses a fine-tuned YOLO26 Nano object detector hosted on Roboflow Serverless to flag possible visible cracks in smartphone photos. The configured release model is dataset version 6, training run 1.

```text
jays-workspace-r8zje/repairwise-screen-damage-6-yolo26n-t1
```

## Performance and limitations

### v6 release results

- Model ID: `jays-workspace-r8zje/repairwise-screen-damage-6-yolo26n-t1`
- App cutoff: 60%
- Minimum reporting confidence: 20%
- Roboflow test precision: 20.8%
- Roboflow test recall: 13.9%
- Roboflow test mAP@50: 7.2%
- Roboflow test mAP@50–95: Not shown

| Training run | mAP@50 | Precision | Recall |
| --- | ---: | ---: | ---: |
| v1 | 14.6% | 37.5% | 19.8% |
| v3 | 9.2% | 27.7% | 16.0% |

These figures come from the Member 3 log. The v3 split, evaluation settings and metrics have yet to be independently reproduced. The reported recall indicates that a real crack can be missed. Tablet performance is untested. Use detections as a visual cue for review and interpret `no_detection` as the absence of a qualifying box in that inference.

### v6 photo examples

Originals are in [test_data](../test_data/). Annotated copies are in [outputs/model-evaluation/v6](../outputs/model-evaluation/v6/).

- **Missed crack region:** [Phone on a wooden table](../outputs/model-evaluation/v6/cracked-phone-on-wooden-table_check.jpg). The box is near the lower-right edge, away from the main visible cracks in the upper-left part of the screen.
- **Partial localization:** [Phone with a shattered right edge](../outputs/model-evaluation/v6/cracked-handheld-right-edge-dreamstime_check.jpg). The box covers a small crack to the left of the main impact, while the larger fracture pattern on the right is outside the box.
- **False alarms:** No boxes were drawn on the four intact-screen photos in these saved outputs. One other photo shows only the back of a phone. The images alone do not establish the status of each request or whether drawn boxes passed the 60% app cutoff.

## Historical v3 smoke test on 17 December 2026

The earlier photo then named `test_data/images.jpg` showed a visibly cracked phone screen. There were no exact hash matches in eight local source archives and no close perceptual-hash matches among their 5,686 image entries. The full v3 training manifest was unavailable, so training-set membership could not be verified directly.

With a private workspace key, the CLI returned `possible_visible_damage` and one `screen_crack` box at 0.8955 confidence. The box covered the central impact and most of the visible crack pattern, with some lower branches extending beyond it. A prior direct call with the publishable key returned HTTP 401. Offline checks passed for all four response statuses and missing configuration. The v3 validation threshold and held-out metrics are still pending.

## Deployment and licensing

The backend calls the version-specific model ID above. The release tag remains pending validation. Roboflow documents AGPL-3.0 for YOLO26 and plan-dependent use rights. Its documentation describes Serverless access for free customers and commercial-use rights for paid customers. Check the workspace terms for the intended deployment. [Roboflow YOLO26 licensing](https://inference-models.roboflow.com/models/yolo26-object-detection/#license)

Source credits and dataset changes are recorded in the [dataset card](dataset-card.md).
