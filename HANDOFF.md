# RepairWise — Developer Handoff

**Last checked:** 2026-12-16

**Repository:** `D:\Coding\RepairWise_Project`

**Current branch:** `feature/ui-working-v4`

**Audience:** a developer or Claude session with no previous RepairWise context

> This file describes the source currently in this checkout. A file's presence does not prove that it runs or is production-ready. Check the verification notes below before claiming a feature works.

## 1. Start here

RepairWise is an Android decision-support app for device repairability and repair-versus-replacement comparisons. The Android client is written in **Kotlin with Jetpack Compose**. It calls a versioned **Python FastAPI** service. The service uses **PostgreSQL**, **SQLAlchemy**, **Alembic**, and deterministic Python calculation services. Image inference can optionally call a hosted Roboflow model.

The project is split into `android/` (mobile client), `backend/` (API and database), and `docs/` (API and scoring contracts). The project requirements are in the supplied implementation guide at `C:\Users\dalal\Downloads\RepairWise_Technical_Implementation_Guide.md`; that guide is external to this Git checkout. Read it together with this handoff, `README.md`, `PROJECT_LOG.md`, `docs/api-contract.md`, `docs/scoring-methodology.md`, and `backend/README.md`.

The current branch is the feature branch `feature/ui-working-v4`; do not change `main`. The user's saved V3 APK is `D:\Coding\RepairWise_Project\RepairWise-v3.0.apk` and is a local fallback. Do not replace it or create another APK unless asked. Do not push to GitHub unless the user explicitly asks and confirms the push. Work on this laptop's main project checkout, not a temporary copy.

### What is actually present

- Android source contains Home, product selection, photo/symptom entry, loading, and result screens; Retrofit calls for catalog search, assessment creation, and assessment retrieval by ID; and image preparation before upload.
- Backend source contains health, catalog/product, repairability, assessment-create, and assessment-get-by-ID routes; PostgreSQL models and one initial migration; scoring/economics/sustainability/CV service code; and a small existing pytest suite.
- Recent Android changes in this branch removed misleading History/Learn/Profile Home navigation, added camera capture alongside photo selection, added select/clear symptom controls, improved evidence display, removed purchase-year entry, and added launcher icon resources.

### What is not established as working

- The current Android changes have not been built or device-tested. The saved V3 APK is from an earlier build and is not proof of the current checkout's UI.
- Backend dependencies/migration/tests/API were not successfully run on the project laptop. Windows Application Control blocked native Python extension modules. PostgreSQL is installed and a local development cluster exists, but the service has not completed a verified startup and database migration in this environment.
- No successful current Android-to-backend assessment round trip has been verified.
- Assessment records can be retrieved by ID, but there is no history-list endpoint, account authentication, or owner/device scoping. There is no implemented Learn or Profile feature.
- The catalog can be empty. Roboflow credentials and model are not configured. Product repairability evidence, repair-cost observations, replacement-price observations, and verified product mass are not guaranteed to exist.
- No production deployment, public HTTPS endpoint, release APK, or hosted inference readiness is verified.

Never fill missing data with made-up model facts, prices, scores, diagnoses, detections, sources, or evidence. Preserve explicit null/unavailable states and the assessment disclaimer.

## 2. Requirements guide: Member 1 and Member 2 status

The implementation guide recommends Android Kotlin/Compose; FastAPI/PostgreSQL; Roboflow-hosted YOLO26n for visible screen-crack detection; and sourced product/repair/sustainability data. Its two results are deliberately separate: **product repairability** is about a model's design/support, while **repair-versus-replace** is about a user's reported issue and sourced costs. A photo cannot prove internal faults.

| Guide responsibility | Present in source | Verified complete? | Remaining acceptance work |
| --- | --- | --- | --- |
| Member 1: Android app flow, product/category selection, photo, symptoms, loading/error/result | Screens and API flow exist. Photo Picker and camera capture are represented in source. | No for this latest checkout: no new build/device run; no live API round trip. | Build current branch, install/run, check camera/photo flows, validate every state, complete an assessment against the live API, and create/test a release artifact if required by the guide. |
| Member 1: truthful results and no secrets in APK | DTO-driven result UI and unavailable values; API base URL is configurable; server credentials are not intended for Android. | Source reviewed, runtime behavior still needs a current app run. | Verify result display against actual responses and inspect build configuration for the chosen endpoint; never place DB/CV secrets in client. |
| Member 2: API starts, docs and health route | FastAPI app and `/api/v1/health` code exist. | No; startup not verified on this machine. | Resolve dependency/runtime policy, start API, check `/docs` and health route. |
| Member 2: PostgreSQL tables/migrations and seed data | SQLAlchemy models and initial Alembic migration exist. | No; migration not applied/verified. No trusted catalog seed is included. | Apply migration; obtain sourced dataset from responsible team member; import and validate it. |
| Member 2: catalog/repairability routes and assessment pipeline | Routes, validation, image processing, service calls, response persistence exist in code. | No end-to-end verification. | Exercise endpoints with real DB and test Android multipart request through full response path. |
| Member 2: CV, scoring, economics, sustainability | Optional CV adapter; prototype scoring, sourced-price comparison, conditional mass estimate. | Unit tests exist but could not be run here; CV is unconfigured. | Run tests; obtain/verify YOLO model credentials and model ID if approved; validate model output; add sourced dataset and test null paths. |
| Member 2: safe hosted API reachable over HTTPS | No hosted environment verified. | No. | Choose deployment/database provider, configure secrets and migrations, deploy, add HTTPS health check and app base URL. |
| Optional History | Assessment snapshot and get-by-ID only. | Not implemented. | Decide identity/ownership model before adding list/read/delete routes or exposing history. |

Members 3 and 4 are expected to supply CV/model and product/evidence/cost data per the guide. Those inputs are dependencies, not facts to invent. Keep History out of scope until its data ownership decision is made.

## 3. System flow and API contract

```mermaid
flowchart LR
  U[User] --> A[Android Compose UI]
  A --> V[AssessmentViewModel]
  V --> R[AssessmentRepository]
  R -->|REST JSON or multipart| F[FastAPI /api/v1]
  F --> DB[(PostgreSQL)]
  F --> S[Scoring, economics, impact services]
  F -. optional image inference .-> CV[Roboflow hosted model]
  F -->|AssessmentResponse| R
  R --> V --> A
```

Base path is `/api/v1`. Current routes:

| Method and path | Behavior | Important limitation |
| --- | --- | --- |
| `GET /api/v1/health` | Returns service status/version. | Does not prove database or CV readiness unless implementation explicitly checks those dependencies. |
| `GET /api/v1/catalog/categories` | Lists supported categories (`smartphone`, `tablet`). | Categories do not mean catalog records exist. |
| `GET /api/v1/catalog/products?category=&query=&limit=` | Exact catalog search. | May return empty; no made-up/fuzzy substitution. |
| `GET /api/v1/products/{product_id}` | Product details and metadata. | Requires seeded product. |
| `GET /api/v1/products/{product_id}/repairability` | Score, coverage, confidence, evidence. | Requires evidence/profile; incomplete data should remain unknown. |
| `POST /api/v1/assessments` | Multipart photo + category and optional product/brand/model/year and symptoms JSON; returns/persists a result snapshot. | CV may report `not_configured`; no owner is attached. |
| `GET /api/v1/assessments/{assessment_id}` | Retrieves a saved snapshot by UUID. | ID possession is the only lookup condition; this is not user history or access control. |

The POST image is JPEG/PNG/WebP, maximum 8 MiB on the server. `symptoms_json` is JSON such as `{"symptoms":["screen_cracked"],"description":"..."}`. The API contract and DTO definitions are authoritative for exact field names and nullability; see `docs/api-contract.md`.

## 4. Data and calculation rules

- Main entities in `backend/app/models.py`: `Product`, `RepairabilityProfile`, `RepairabilityEvidence`, `RepairCost`, `ReplacementPrice`, `Component`, `FaultCatalogue`, and `Assessment`.
- An assessment stores user inputs and a JSON snapshot of its response, plus scoring/CV version strings. This supports get-by-ID and audit snapshots; it does **not** create owner-scoped history.
- Repairability version is `repairwise-prototype-equal-v1`: six dimensions scored 0–5, equal weight, converted to 0–100. A provisional result requires configured minimum coverage (default/settings controlled); the API marks coverage/confidence and does not call it official.
- Economics use latest dated repair-cost data for a symptom-mapped component and latest replacement price for the selected exact product. Ratio is repair cost divided by replacement price only when both sourced amounts exist and denominator is positive. It is informational, not a universal decision threshold.
- Sustainability reports a conditional scenario estimate only if verified product mass exists; it is not measured carbon or e-waste savings.
- CV statuses distinguish possible visible damage, no visible damage, low confidence, not configured, and inference error. This is visible-image inference, not an internal diagnosis.

### History ownership is an unresolved product decision

Before adding history, decide what identifies the owner and how a person can regain access: (a) account/authentication, (b) anonymous installation/device identifier, or (c) no cross-installation history. This affects schema, privacy/deletion rules, authentication, API paths, and Android storage. A bare assessment UUID is not a safe substitute for ownership. Ask the project owner before choosing. Then define whether history supports list, detail, delete, retention, and migration of existing anonymous records.

## 5. Setup and verification known so far

Requirements documented by the project: Python 3.12/3.13, PostgreSQL, packages in `backend/requirements.txt`; optional CV package in `backend/requirements-cv.txt`. Do not assume Python 3.14 compatibility without verifying dependencies. PostgreSQL 19 and Python 3.13 were found on the project laptop. A local cluster was created under ignored `backend/.postgres-data`, bound to `127.0.0.1:5433`, with local-only trust authentication; `.env` is ignored and points at it. Never commit `.env`, database data, or credentials.

The attempted backend verification was blocked because Windows Application Control rejected compiled Python extension modules in the project virtual environment and Store-managed package location. Do not disable Windows security or move installations to system-managed runtimes to work around it. The correct next step is to use an approved Python/runtime environment or choose a hosted development environment with the owner, then install dependencies, apply migrations, run the existing tests, start the API, and verify routes. Do not describe the API as running until those checks pass.

Standard backend commands (from `backend/`, in a suitable permitted Python 3.13 environment):

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
# Copy .env.example to .env and set DATABASE_URL to an authorized PostgreSQL DB.
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Then check `http://127.0.0.1:8000/api/v1/health` and `/docs`. For Android emulator, the host computer is usually `http://10.0.2.2:8000/`; a physical phone needs a reachable LAN address or hosted HTTPS URL. Android's default is a placeholder until `REPAIRWISE_API_BASE_URL` is supplied. Never expose a development server publicly without deliberate deployment/security setup.

No tests/builds were run as part of preparing this handoff. Existing backend tests are `backend/tests/test_scoring.py` and `backend/tests/test_cv_normalization.py`. Latest Android UI follow-up is unbuilt. Keep the root V3 APK untouched.

## 6. Code walkthrough: Android frontend

These ranges cover the current Android source files. Line numbers are navigation aids and may shift; re-run `rg -n` or inspect the source before editing. In Compose files, a range can contain many layout statements; see its explanation for their role. Every named function's parameters are explained below.

### Kotlin source files

| File and lines | What the code does |
| --- | --- |
| `MainActivity.kt` 1–23 | Android entry point. `MainActivity` creates the `AssessmentViewModel` with `by viewModels()` and installs the Compose app under `RepairWiseTheme`. Android lifecycle/manifest launches this Activity. |
| `viewmodel/AssessmentViewModel.kt` 1–137 | `AssessmentUiState` (18–32) is immutable screen state: category, typed/search product values, selected product ID, photo URI, symptoms, description, busy flags, error, and response. `AssessmentViewModel` (34–137) owns a `StateFlow`, updates it immutably, and launches repository work in `viewModelScope`. |
| same | `setCategory(category)` changes category and clears incompatible selection/search. `setBrand(brand)`, `setModelName(model)`, `setSearchText(value)`, `setImage(uri)`, `showError(message)`, and `setDescription(value)` update one field; description is limited to 1,000 characters. `toggleSymptom(code)` adds/removes a code with a 12-code cap; `setSymptoms(codes)` replaces the set. `selectProduct(product)` copies exact catalog identity into state. |
| same | `searchProducts()` validates nonblank query, marks busy, calls repository with current category/query, then stores matches or a no-exact-match message; failures go through `friendlyError(error)`. `submit()` requires an image, calls repository with current product/symptom details and `purchaseYear=null`, then stores response or a friendly error. `clearError()` clears error. `reset()` creates a fresh state preserving category. `friendlyError(error)` maps I/O and HTTP 413/415/422/other failures to user-readable messages. |
| `data/repository/AssessmentRepository.kt` 1–116 | Data boundary between ViewModel and Retrofit. Constructor `AssessmentRepository(context)` retains application context; `api` comes from `ApiClient`, and `json` omits explicit nulls. `searchProducts(category, query)` delegates catalog search; `getAssessment(id)` delegates ID retrieval. `submit(imageUri, category, brand, modelName, productId, purchaseYear, symptoms, description)` compresses the selected image, builds multipart form fields and JSON symptoms, invokes POST, and deletes its temp image in `finally`. |
| same | Local `form(value)` converts text to `text/plain`; nullable/blank fields are omitted. `compressForUpload(contentResolver, uri, cacheDir)` validates/decode bounds, downsamples, reads EXIF, rotates/flips, limits the largest dimension to 1,280 px, writes JPEG quality 82 to cache, and recycles bitmaps. `applyOrientation(bitmap, orientation)` applies EXIF transforms. `MAX_IMAGE_DIMENSION` is the resize limit. |
| `data/remote/ApiClient.kt` 1–23 | `ApiClient` builds Retrofit/OkHttp and JSON converter; `api` exposes the `RepairWiseApi` implementation. Reads `REPAIRWISE_API_BASE_URL` build configuration or the placeholder default. Network timeouts/interceptors here affect all API calls. |
| `data/remote/RepairWiseApi.kt` 1–40 | Retrofit interface: health, category/catalog search, assessment create with multipart parts and form bodies, and assessment get by ID. Retrofit annotations define HTTP method, path, query, content type, and parameter names; keep these in sync with FastAPI and `docs/api-contract.md`. |
| `data/remote/dto/ApiModels.kt` 1–110 | Kotlin serialization data classes mirror API JSON. `ProductSummary` is catalog identity; `BoxDto` normalized rectangle; `DetectionDto` detection class/confidence/box; `VisibleDamageDto` status/model/detections/interpre­tation; `RepairabilityDto` score/dimensions/coverage/confidence/evidence/version metadata; `EvidenceDto` source-backed claim; `PriceObservationDto` amount/region/date/source; `EconomicsDto` cost/ratio/recommendation/explanation/sources; `SustainabilityDto` conditional impact fields; `ProductAssessmentDto` selected product values; `AssessmentResponse` top-level result; `SymptomsPayload` serializes symptom codes and optional description. Nullable DTO fields must remain nullable when data can be absent. |
| `ui/theme/RepairWiseTheme.kt` 1–30 | Declares palette/color tokens and `RepairWiseTheme(content)`, which provides Material theme to child composables. `content` is the composable subtree. |
| `ui/RepairWiseApp.kt` 1–1512 | Single large Compose UI/navigation file. Keep API/business logic in ViewModel/repository. The top imports (1–131) supply Compose UI/layout/material, lifecycle, URI/photo/camera, navigation/animation and DTO dependencies. `Screen` (132+) names route constants; `enterRight`, `enterLeft`, `exitLeft`, `exitRight` (148–164) return navigation transition lambdas. `RepairWiseApp(viewModel)` (166–295) collects state, creates navigation, routes screens and wires callbacks to ViewModel. |
| same | `HomeScreen(onStart)` (296–405) is introductory landing UI; `HomeBrandHeader()` (406–431) logo/title; `HomeBenefitCard(title, description, icon, modifier)` (432–450) reusable benefit tile; `HeroPhoneIllustration(modifier)` (451–501) and `DeviceArtwork(modifier)` (502–544) draw decorative device art; `MiniStepCard(number, title, subtitle, modifier)` (545–570) explains a step; `SectionHeading(title, trailing)` (571–582) reusable heading. Parameters are display text, icon/slot, modifier, or navigation callback as named. |
| same | `ProductScreen(...)` (583–674) handles category selection, exact search/manual entry and selected product; its arguments are state, ViewModel and navigation callbacks. `ProductStepTitle(number,title)` (675–684), `ProductPageHeader(onBack)` (685–713), `AssessmentProgress(active)` (714–749), `ProductCategoryCard(label, selected, modifier, onClick)` (750–791), `ProductResultRow(product,onClick)` (792–821) are presentation helpers. `active` is current progress step; `product` is API catalog data; `onClick` is user action. |
| same | `DetailsScreen(state, viewModel, onBack, onContinue)` (822–1005) handles image picker/camera, symptoms, description, and validation. Camera uses a cache-scoped FileProvider URI; picker/camera results update the ViewModel. `SymptomCard(label, selected, icon, modifier, onClick)` (1006–1044) renders one selectable symptom. `LoadingScreen()` (1045–1078) communicates in-flight assessment. |
| same | `ResultScreen(response, imageUri, onBack, onRestart)` (1079–1180) renders server-returned result sections. `formatAssessmentForExport(response)` (1181–1204) formats a share/export text from response; `EvidenceDto.sourceNameOrUrl()` (1205–1206) chooses source label/URL. `ResultProductCard(productName,response,imageUri)` (1208–1246) displays device context/photo; `RepairabilitySummaryCard(data,modifier)` (1247–1286), `RepairDecisionSummaryCard(data,modifier)` (1287–1310), `SustainabilitySummaryCard(data)` (1323–1339), `RepairabilityFactorsCard(dimensions)` (1348–1368) render corresponding API sections. |
| same | Result UI helpers: `CompactDataRow(label,value)` (1311–1317), `formatInr(amount)` (1318–1321; nullable INR display), `SustainabilityMetric(title,value,modifier)` (1340–1347), `ResultCard(...)` (1369–1398), `DataRow(label,value)` (1399–1410), `StatusPill(text,background,foreground)` (1411–1423), `FlowStepHeader(step,title,subtitle,progress)` (1424–1441), `PrimaryActionButton(...)` (1442–1466), `InlineHint(text,icon)` (1467–1480), `NoticeCard(text,icon)` (1481–1494), and `ErrorCard(message)` (1495–1512). These are display components; `modifier` customizes layout and callbacks run actions. |

### Android build/config/resource files

| Files | Purpose |
| --- | --- |
| `android/settings.gradle.kts`, `android/build.gradle.kts` | Gradle plugin/dependency repositories and project modules/build plugins. |
| `android/gradle/libs.versions.toml` | Central versions and aliases for Android/Compose/Retrofit/serialization and related libraries. |
| `android/gradle.properties` | Gradle/JVM and AndroidX build flags. |
| `android/app/build.gradle.kts` | App ID, SDK levels, version, Kotlin/Compose/serialization configuration, dependencies, and API URL build field. `REPAIRWISE_API_BASE_URL` is an endpoint, not a credential. |
| `android/app/proguard-rules.pro` | Rules for code shrinking/obfuscation; review before release if reflection/serialization requires keep rules. |
| `android/app/src/main/AndroidManifest.xml` | Declares app, launcher Activity, network/camera-related configuration and FileProvider. The provider shares only configured cache paths to capture a photo. |
| `res/xml/file_paths.xml` | Restricts FileProvider URI access to app cache paths; do not broaden casually. |
| `res/drawable*/`, `res/mipmap-anydpi-v26/`, `res/values/launcher_colors.xml`, `res/values/styles.xml` | Foreground/adaptive launcher icon and theme resources. `design/repairwise-app-logo-concept.png` is the concept asset, not runtime logic. |
| `gradlew`, `gradlew.bat`, `gradle/wrapper/*` | Generated Gradle wrapper launch scripts and pinned wrapper distribution metadata/JAR; normally invoked, not hand-edited. |

## 7. Code walkthrough: backend

### FastAPI, schemas, database, and services

| File | Classes/functions and responsibility |
| --- | --- |
| `backend/app/main.py` | Creates FastAPI application, configures metadata/CORS, includes versioned router under `/api/v1`. This is the Uvicorn import target `app.main:app`. |
| `backend/app/core/config.py` | `Settings` loads environment configuration (database URL, CORS, minimum provisional coverage, optional Roboflow settings); `cors_origin_list` parses configured origins; `get_settings()` returns cached settings. Secrets belong in ignored environment config, never source. |
| `backend/app/db/base.py` | SQLAlchemy declarative `Base`, shared by ORM models and Alembic metadata. |
| `backend/app/db/session.py` | Creates engine/session factory from settings. `get_db()` yields a request-scoped `Session` and closes it in cleanup; FastAPI `Depends(get_db)` injects it. |
| `backend/app/models.py` | `utc_now()` gives a UTC timestamp. ORM classes: `Product` (catalog identity), `RepairabilityProfile` (per-product dimension scores/metadata), `RepairabilityEvidence` (claim and provenance), `RepairCost` (component cost breakdown and observation/source), `ReplacementPrice` (price/source/date), `Component` and `FaultCatalogue` (component/fault reference data), `Assessment` (input/result snapshot and version fields). SQLAlchemy columns, constraints and relationships are the database mapping. |
| `backend/app/schemas.py` | Pydantic API contracts: `ProductCategory` and `Confidence` enums; `ProductSummary`/`ProductDetails`; `EvidenceItem`; `RepairabilityResult`; `DetectionBox`/`DamageDetection`/`VisibleDamage`; `PriceObservation`/`EconomicsResult`/`SustainabilityResult`; `ProductInAssessment`; `AssessmentResponse`/`AssessmentSummary`; `HealthResponse`; `SymptomsPayload`; category and repairability-profile response. Types, defaults, validators and nullable fields define accepted/returned JSON. |
| `backend/app/api/v1/router.py` | Collects endpoint routers into versioned API router. |
| `backend/app/api/v1/endpoints/health.py` | `health()` returns the documented status/version model. |
| `backend/app/api/v1/endpoints/catalog.py` | `categories()` returns supported categories. `search_products(category, query, limit, db)` validates/filter/searches catalog and returns summaries. `get_product(product_id, db)` returns exact product or 404. `get_repairability(product_id, db)` loads product/profile/evidence, calculates/returns score or 404. Query arguments are supplied by HTTP; `db` is dependency-injected. |
| `backend/app/api/v1/endpoints/assessments.py` | `_resolve_product(db, category, product_id, brand, model_name)` resolves exact ID or exact case-insensitive brand/model; raises 404/422 on invalid selection; otherwise allows unknown product. `create_assessment(image, category, brand, model_name, product_id, purchase_year, symptoms_json, db)` validates symptoms, resolves product, validates/prepares image, runs optional CV off event loop, cleans temp file, calls scoring/economics/impact services, constructs response snapshot, commits `Assessment`, and returns 201. On DB failure it rolls back. `get_assessment(assessment_id, db)` retrieves snapshot or 404. `DISCLAIMER` explains non-diagnostic limits. |
| `backend/app/services/image_service.py` | `prepare_image(upload)` checks content/size/type, decodes safely, corrects orientation/resizes image, writes a temporary inference image and returns path/width/height. Assessment endpoint is responsible for deleting it in `finally`. |
| `backend/app/services/cv_service.py` | `_normalized_box(prediction,image_width,image_height)` validates provider box and converts coordinates to normalized image bounds; `_unavailable(status,model_id,interpretation)` returns explicit unavailable result; `detect_visible_damage(image_path,image_width,image_height)` calls optional configured provider and normalizes detections/errors to schema states. Not proof of internal damage. |
| `backend/app/services/repairability_service.py` | `DIMENSIONS` defines six rubric fields; `SCORING_METHOD_VERSION` identifies prototype. `calculate_repairability(product, profile, evidence_rows)` gathers available scores, checks configured minimum, calculates equal-weight mean and 0–100 conversion, coverage/confidence, and returns evidence provenance. Missing profile remains null/unknown. |
| `backend/app/services/recommendation_service.py` | `SYMPTOM_COMPONENTS` maps known user symptom codes to components. `_price_observation(amount,row,source_name)` makes source-bearing API observation. `calculate_economics(db,product,symptoms)` selects latest relevant repair and replacement observations, sums repair parts/labor/diagnostic amounts only when complete, calculates ratio only with positive comparable replacement price, otherwise returns `insufficient_data`. |
| `backend/app/services/impact_service.py` | `estimate_sustainability(product)` derives a qualified scenario estimate from verified product mass when present; otherwise returns null/unavailable rather than inventing environmental impact. |
| `backend/app/__init__.py`, package `__init__.py` files | Mark Python directories as importable packages; generally no runtime logic. |

### Migrations, dependencies, tests

| File | Purpose |
| --- | --- |
| `backend/alembic.ini` | Alembic configuration and migration script location/logging. Database URL is supplied/configured by migration environment rather than committing a secret. |
| `backend/migrations/env.py` | Connects Alembic to application settings and `Base.metadata`; supports offline SQL and online migration execution. |
| `backend/migrations/versions/0001_initial_schema.py` | Initial create/drop operations for model tables, constraints and indexes. Review this file whenever models change; generate a follow-up migration rather than editing an already-applied migration. |
| `backend/migrations/script.py.mako` | Template Alembic uses when generating migration files. |
| `backend/requirements.txt` | Core API/runtime/test dependencies. |
| `backend/requirements-cv.txt` | Optional Roboflow inference dependency; only install/configure when model is ready. |
| `backend/tests/test_scoring.py` | Checks minimum score coverage, provisional mean and unknown mass behavior. |
| `backend/tests/test_cv_normalization.py` | Checks normalized bounding-box coordinates and rejects malformed provider boxes. These tests are present, not confirmed passing on this laptop. |

For exact fields and constraints, the code is the source of truth. This table maps every current backend application, migration, dependency, and test file; inspect actual definitions before altering contracts.

## 8. Documentation and repository files

- `README.md`: clone/use instructions for feature branch, Android endpoint setup, backend prerequisites, optional CV, current limitations.
- `PROJECT_LOG.md`: chronological project progress and verification; keep it synchronized with handoff and branch state.
- `HANDOFF.md`: this newcomer guide. Update its date/status after meaningful work.
- `docs/api-contract.md`: HTTP paths, multipart fields, response shapes and unavailable states.
- `docs/scoring-methodology.md`: score/economics/impact methodology and claims limits.
- `backend/README.md`: backend-local setup and operational notes.
- `RepairWise-v3.0.apk`: local fallback artifact at project root; do not overwrite unless explicitly requested. It is not necessarily tracked by Git.
- `.codex-attachments/` and `NEXT_CHAT_PROMPT.md` may exist as local/untracked artifacts. Treat as workspace artifacts, not source deliverables, unless their owner asks otherwise.

The implementation guide itself is currently at the Downloads path above and is not in this repository. If another developer needs a portable copy, ask/coordinate before adding it, as it may be a separately supplied document.

## 9. Recommended next work, in safe order

1. **Reconfirm the working tree/branch and preserve local files.** `git status --short`, `git branch --show-current`; do not reset, switch to `main`, overwrite the fallback APK, or push without authorization.
2. **Make backend execution possible in an approved environment.** Use Python 3.13 and PostgreSQL; resolve the laptop's Application Control block through an allowed runtime/host, not by weakening Windows security. Keep `.env` and database files private.
3. **Run baseline backend checks.** Install core requirements, apply Alembic migration, run pytest, start Uvicorn; record exact results and failures. Check health/docs and catalog empty behavior.
4. **Do not add fake seed data.** Request Member 3/4 sources and agree an import format; validate provenance, units, dates, and exact model matching before loading.
5. **Only after backend baseline passes, verify Android integration.** Build current debug APK to the Android build output path (not the root fallback), use a real reachable API base URL, exercise picker and camera, submit an image, and inspect response/null/error rendering. Record emulator/phone/network conditions.
6. **Decide deployment.** Pick database/API host with the owner, configure secrets, migration release process, HTTPS, logs/retention, and health monitoring. No public endpoint is presently verified.
7. **Ask before designing History.** Obtain owner decision on account versus device ownership and retention/deletion. Then propose schema/API/app changes as one coherent slice.
8. **Update README, API contract, scoring docs, PROJECT_LOG, and this handoff** whenever the verified behavior changes. Keep claims limited to checks actually run.

## 10. Prompt for Claude / next developer

> You are continuing RepairWise in `D:\Coding\RepairWise_Project`, branch `feature/ui-working-v4`. First read `HANDOFF.md`, `README.md`, `PROJECT_LOG.md`, `docs/api-contract.md`, `docs/scoring-methodology.md`, `backend/README.md`, then the implementation guide at `C:\Users\dalal\Downloads\RepairWise_Technical_Implementation_Guide.md`. Treat the guide as requirements but verify every progress claim against source and actual environment. Preserve the existing root V3 fallback APK. Do not modify Android UI unless specifically asked, do not build another APK unless asked, do not switch to or modify `main`, and do not push to GitHub without the user's explicit request and confirmation. No contact with external services or messaging people.
>
> First inspect git status, branch, FastAPI routes, schemas, SQLAlchemy models/migration, services, existing tests, and Android API calls. Current source includes catalog, assessment creation/get-by-ID, scoring/economics/sustainability, and optional CV. Current verification is incomplete: laptop Windows Application Control blocked native Python extensions; migration/tests/API startup and Android round trip were not verified. Catalog, CV credentials/model and sourced product data may be absent. Never fabricate values or evidence. History is not implemented: assessments are retrievable by UUID only, with no account/device owner. Before implementing History, ask the owner to decide account/authentication versus anonymous device ownership and retention/deletion behavior. Continue with the next smallest safe backend verification task, report exact evidence/results, and update docs. Do not claim a feature works until the corresponding check succeeds.

## 11. Accuracy note on the requested “every line” explanation

This handoff gives a source map that covers every current source file and line range, and explains every public/top-level function and its parameters, along with the role of grouped Compose/layout and configuration statements. It is a navigation and onboarding guide, not a second copy of the source or a literal paraphrase of every punctuation mark. When changing code, Claude should open the referenced range and explain any newly added or subtle statement in context; this keeps the documentation useful as source evolves.
