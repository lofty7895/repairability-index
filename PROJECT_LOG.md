# RepairWise Project Log

Updated: 2026-12-16

## Current branch: `feature/ui-working-v4`

This branch is based on the repository's `main` branch. Work here does not modify `main`. The requested scope is the existing Android frontend and FastAPI backend. The V3 fallback APK remains at the local project root and is excluded from this branch.

## Member 1 — Android frontend

### UI follow-up (included in the feature branch; not yet rebuilt or verified)

- Removed the Home bottom navigation items that implied working History, Learn, and Profile features.
- Added a camera capture option using a scoped FileProvider URI under app cache, alongside gallery/photo-picker selection. Added the matching provider and cache-only path configuration.
- Added Select all / Clear all symptom actions, made symptom cards taller for wrapping labels, and improved evidence details in results.
- Removed the purchase-year field from the product form; the current client submission sends `purchase_year` as null. Result/export text omits or labels a missing year honestly.
- Changed the Android default API URL to an explicit HTTPS placeholder. Set `REPAIRWISE_API_BASE_URL` at build time to the actual emulator, LAN, or hosted API address before running the flow.
- Updated the root README with these URL instructions and reiterated that backend secrets do not belong in the APK.
- Added adaptive launcher icon resources, wired them in the Android manifest, and added the matching concept image under `design/`.

These UI changes are included in the current `feature/ui-working-v4` branch (last previously pushed commits: `930da6a` and `379f843`). They have not been rebuilt or tested since those changes, so the updated Android source is not verified compilable until a Gradle build succeeds. No push was performed for this handoff update.

### Completed in source

- Native Kotlin/Jetpack Compose app with Home, product selection, photo/symptom entry, loading, and assessment result screens.
- Retrofit API integration for catalogue search, assessment submission, and retrieval by assessment ID.
- Photo Picker selection, client-side image orientation correction, resizing, and JPEG compression.
- Loading/error states and result rendering from API response values, including unavailable values, evidence, and disclaimer.
- V3 debug APK built previously as `RepairWise-v3.0.apk` (version name 3.0, version code 2; about 19.3 MiB).

### Remaining / not verified

- No end-to-end run from the V3 app to a live backend has been verified. A successful APK build and app launch do not prove the API journey works.
- History, Learn, and Profile are navigation labels only. There is no history API or account/device ownership feature in this version.
- The guide's Member 1 checklist asks for a release APK and a complete end-to-end assessment; these are not verified as complete.

## Member 2 — Backend and database

No backend source files have changed in this local UI follow-up. Backend setup/verification status below is unchanged.

### Implemented in source

- Versioned FastAPI health, catalog, product/repairability, assessment-create, and assessment-get-by-ID routes.
- PostgreSQL SQLAlchemy models and Alembic initial migration.
- Actual image-content validation, an 8 MiB upload limit, EXIF correction, resize, temporary inference file cleanup, and assessment response persistence without raw-photo retention.
- Prototype repairability scoring, sourced-price economics, conditional sustainability estimates, optional Roboflow adapter, and explicit unavailable states.
- Existing tests cover scoring/missing values and CV bounding-box normalization.
- Roboflow dependencies are separated into optional `requirements-cv.txt`; base API setup does not require CV credentials/model.

### Remaining / not verified

- Local PostgreSQL 19 is installed. A separate development cluster was initialized under the ignored `backend/.postgres-data/`, bound to `127.0.0.1:5433`, and started with local trust authentication. This is for local development only, not deployment.
- `backend/.env` is local and ignored. Its URL points to that development database. Do not commit it or the database files.
- Backend migrations and tests could not be run in this environment: Windows Application Control blocked loading compiled Python extension modules from both the project virtual environment and Python 3.13's user package directory. No Windows protection was disabled. Installing dependencies into the system-managed MSYS2 runtime was rejected, so no further system-path changes were made.
- The API has not been started successfully here; deployment and a phone-to-API round trip remain undone.
- The catalog and sourced product/repair price data may be empty. Roboflow credentials/model are not configured. These inputs must come from Members 3 and 4; no facts, scores, diagnoses, prices, detections, or evidence should be fabricated.
- Assessment history is stored but not listable by account/device owner. No account or ownership decision has been implemented.

## Overall completion assessment

Frontend screens and backend source are substantially implemented, but Member 1 and Member 2 are **not fully verified as done** against the guide. The main remaining acceptance gap is a working, reachable backend with migrations applied and a successful Android assessment round trip. Data ingestion, hosted CV, public HTTPS deployment, and history ownership are separate remaining work.

## V3 fallback

Keep `RepairWise-v3.0.apk` at the local project root as the fallback. It is excluded from source control; building another APK requires a separate request.
