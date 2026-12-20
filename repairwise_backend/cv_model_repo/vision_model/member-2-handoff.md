# RepairWise CV integration for Member 2

On the `cv_model` branch, the service is `vision_model/cv_service.py` and its dependencies are in `vision_model/requirements.txt`.

From the directory containing the service, install the dependencies with `python -m pip install -r requirements.txt`. Set `ROBOFLOW_MODEL_ID` to `jays-workspace-r8zje/repairwise-screen-damage-6-yolo26n-t1` and configure `ROBOFLOW_API_KEY` as a private backend secret. For local development, an adjacent `.env` can provide both values. Environment variables supplied by the host take precedence. Set `CONF_THRESHOLD=0.60` and `MIN_REPORT_CONF=0.20` for the v6 release configuration.

In the backend, call `await detect_visible_damage(image_path)` with the path to a validated photo. The service sends the photo to Roboflow Serverless and returns `model`, `status` and `detections`. Each detection contains `class_name`, `confidence` and `box` (`x`, `y`, `width`, `height`) as fractions of image dimensions, with a top-left origin. Detections are ordered by confidence.

| Status | Meaning |
| --- | --- |
| `possible_visible_damage` | The top reported detection meets the configured `0.60` confidence cutoff. |
| `low_confidence` | At least one detection met the reporting floor of `0.20`, with the top score below the configured cutoff. |
| `no_detection` | The inference succeeded and returned no reportable crack box. |
| `failed` | The request could not be completed or its response could not be interpreted. `detections` is empty. |

Share the Roboflow key through the team's private secret channel. The [model card](model-card.md) records evaluation status and coverage. The [dataset card](dataset-card.md) credits the source datasets and lists the overlap examples.

**v6 evaluation limitation.** A full cross-split check found six near-identical views and four likely shared photo setups across train, validation, and test. No byte-identical copies were found. Keep the reported test metrics with this split-overlap caveat. A `no_detection` result means there was no reportable box on that request.

The local contract passed offline checks. The earlier v3 hosted smoke-test result is recorded in the model card. For a v6 integration check, run `python cv_service.py "path\to\photo.jpg"` from `vision_model` with the private workspace credential. Verify that the result identifies the v6 model and returns one of the documented statuses.
