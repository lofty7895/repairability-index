# RepairWise screen-crack dataset card

## Release dataset

- Roboflow project: `repairwise-screen-damage`
- Dataset version: **v6**
- Trained model: `jays-workspace-r8zje/repairwise-screen-damage-6-yolo26n-t1`
- Task: locate visible screen cracks in smartphone photos.
- Labeling rule: draw a `screen_crack` box around each labeled crack region. An intact screen is a **Null** image with zero boxes. The v6 export lists `screen_crack` as its only class. All 1,523 image files had matching label files, and all nonempty label rows used class ID 0.

## Sources and attribution

The table describes sources documented in earlier RepairWise work. The exact files retained from each source in v6 still need to be checked against the v6 export.

| Source and credit | Recorded use and modifications |
| --- | --- |
| [Broken Interfaces](https://github.com/MHCI/broken-interfaces) by Florian Schaub, Julian Seifert, Frank Honold, Michael Müller, Enrico Rukzio and Michael Weber. [CHI 2014 paper](https://doi.org/10.1145/2556288.2557067). | Original cracked-smartphone photos were selected and manually boxed. The project log records removal of duplicate cropped and overlaid views after v1. |
| [Mobile Damage Diagnosis](https://universe.roboflow.com/abhinavpoc/mobile-damage-diagnosis) by the `abhinavpoc` Roboflow workspace. | The export was filtered to crack boxes and selected negatives. The local filter excludes DataCluster files and applies a cap to each group. |
| [phone-crack](https://universe.roboflow.com/noregrets/phone-crack-nld4n) by the `noregrets` Roboflow workspace. | A filtered single-class archive exists locally. The final v6 contribution is unverified. |
| [Smartphone images](https://universe.roboflow.com/algoconcept/smartphone-images) by the `algoconcept` Roboflow workspace. | Used to select intact phone candidates. The exact retained set is unverified. |

The original Broken Interfaces README and the three Roboflow export notices identify their respective datasets as [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The filtering, relabeling and selection described above were done for RepairWise.

### Intact-screen upload batch

The [131-photo Null upload batch](../outputs/RepairWise-131-Intact-Null.zip) was prepared for the training split. It includes 68 photos from Mobile Detector v2, 27 from Crackedscreen v2, 13 from phone_classification v2, and 23 from smartphone-display v1. The source exports list CC BY 4.0. The ZIP includes per-image credits in `README.attribution.txt`. The photos were renamed and paired with zero-object annotations, with their image bytes preserved. By filename, 129 of 131 source photos appear in v6: 100 unique originals in train (200 exported images), 16 in validation, and 13 in test. All 229 matching exported images have empty labels. Two source filenames did not match the export: `smartphone-display-034` and `smartphone-display-043`.

## Coverage and splits

| Exported v6 split | Images | With crack boxes | Null |
| --- | ---: | ---: | ---: |
| Train | 1,254 | 810 | 444 |
| Validation | 179 | 94 | 85 |
| Test | 90 | 40 | 50 |
| **Total** | **1,523** | **944** | **579** |

Counts are from the v6 YOLOv8 export, including exported training variants. Null means an empty annotation file.

### Full v6 cross-split overlap check

Compared all 1,523 exported images across the three splits (353,436 cross-split pairs). Used SHA-256, normalized source filenames, and visual fingerprints, then reviewed the strongest visual matches side by side. Found zero byte-identical pairs and zero exact normalized filename matches. The ten findings below include six near-identical views and four likely shared photo setups. A shared setup does not establish that the physical phone is the same. No exact repeat was confirmed in all three splits.

Paths below are relative to the extracted `repairwise-screen-damage.v6i.yolov8` folder.

| # | First export path | Second export path | Finding |
| ---: | --- | --- | --- |
| 1 | `train/images/intact_10_jpg.rf.c2c5cfbcd108816cab4db37eabd81b4b.jpg` | `valid/images/intact_LINE_ALBUM_-_230825_69_jpg.rf.2374185215dce1810f2e2e3cf11c0967.jpg` | Near-identical image: matching phone position, textile patterns, reflections and surrounding objects. |
| 2 | `train/images/nocrack_29_jpg.rf.835dcd053f3366f8015aabc8e6e76f39.jpg` | `valid/images/nocrack_28_jpg.rf.6d020e0dafd584984f5bb558a9a3623a.jpg` | Near-identical view: same screen content, fixed blue tabs, and matching framing. |
| 3 | `train/images/nocrack_75_jpg.rf.3537f2eaab59cb729e2a445df4f5c905.jpg` | `test/images/nocrack_99_jpg.rf.1dede2f8eb0c07ae1bb241c4cc04ca79.jpg` | Near-identical view: same blue screen content, icons and dark framing, with different image noise. |
| 4 | `valid/images/nocrack_Scr_0063_jpg.rf.7615730a0f2320b43ccab20ec86fe84d.jpg` | `test/images/nocrack_Scr_0064_jpg.rf.51ebe7cef886867c01dfcaf61c2a765f.jpg` | Near-identical view: same white bezel and distinctive scratch pattern on the dark screen. |
| 5 | `train/images/aps7_jpeg_jpg.rf.e8d7ae76163125823e1b87128fdc1ce7.jpg` | `valid/images/aps8_jpeg_jpg.rf.436f5676e993c8a5eefa7fa82c49838d.jpg` | Near-identical view: same iPhone 16 Pro display stand, wood surface and charging lead. |
| 6 | `train/images/aps23_jpeg_jpg.rf.42a3001df3577c2479deac64d2054215.jpg` | `valid/images/aps24_jpeg_jpg.rf.6b1a9a7cd3ea5e8273afaf8d0ce5fe15.jpg` | Near-identical view: same iPhone 13 mini display stand, cable and background. |
| 7 | `train/images/crack_149_jpg.rf.a4c5cf49a5923a0f5580144b0bbc0089.jpg` | `test/images/crack_139_jpg.rf.296ae91817422afe19f67d2bb9968a36.jpg` | Likely same recording session: the hand, tree, table and room match as the phone angle changes. |
| 8 | `train/images/crack_Abd29_JPG_jpg.rf.49217a818978942dc2b9d09eba5ed88f.jpg` | `test/images/Abd36_JPG_jpg.rf.cd99d22ac14b1bc9d4a5e837cd813388.jpg` | Likely same recording session: the same patterned surface and dark room appear behind the handheld phone. |
| 9 | `train/images/intact_2ab200b0-8265-11ed-b726-0242ac1c000c_jpg.rf.2c1ffb115c61a4b59cdea8d1e292ecc9.jpg` | `valid/images/intact_096f4a7a-8265-11ed-b726-0242ac1c000c_jpg.rf.dbc2dc81e269c1bba13b52a7023b4203.jpg` | Likely same recording session: the same person, room and door appear with the phone held at two angles. |
| 10 | `train/images/nocrack_020_006_04_jpg.rf.3cc48778443b06941e94c36d4b8666a7.jpg` | `test/images/nocrack_020_006_03_jpg.rf.221c62325048bae91addf42e3bd6304f.jpg` | Likely same photo setup: similar foldable phone, Google Play screen, light tabletop and handwritten note. |

Some validation and test images are visually similar to images in other splits. Treat the reported scores as results for this v6 export, with split overlap as a limitation when estimating performance on new phones. Tablet coverage and performance are unverified.

See the [model card](model-card.md) for model metrics and example detections.
