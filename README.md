# RepairWise

RepairWise is an Android repairability and repair-vs-replace decision-support app. This repository contains the Android frontend in `android/` and the FastAPI/PostgreSQL backend in `backend/`.

## Download this branch

```powershell
git clone --branch feature/ui-working-v4 --single-branch https://github.com/lofty7895/repairability-index.git
cd repairability-index
```

## Android frontend

Open `android/` in Android Studio and let Gradle sync. Use Android Studio's emulator or a connected device to run the `app` configuration. The Android source uses `https://YOUR-BACKEND-API-HOST/` as a placeholder until the backend URL is supplied. For an emulator with the backend running on the same computer, set `REPAIRWISE_API_BASE_URL` to `http://10.0.2.2:8000/`.

The Android project includes adaptive launcher icons; the source concept image is in `design/repairwise-app-logo-concept.png`.

For a phone or hosted backend, set the reachable API base URL when building/running Gradle:

```powershell
cd android
.\gradlew.bat assembleDebug -PREPAIRWISE_API_BASE_URL=https://YOUR-BACKEND-API-HOST/
```

For a local phone test, use the computer's LAN address and HTTP only on a trusted development network. A hosted backend should use HTTPS. The checked-in V3 fallback APK is intentionally not included in this branch.

The current API contract does not require an Android API key. Keep CV and database credentials on the backend; do not add them to the Android app.

## FastAPI backend

Requirements: Python 3.12 or 3.13, PostgreSQL, and the packages in `backend/requirements.txt`.

```powershell
cd backend
python3.13 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL` to your PostgreSQL database. Create a PostgreSQL role/database matching that URL, then run:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The health endpoint is `http://localhost:8000/api/v1/health`; interactive API documentation is at `http://localhost:8000/docs`. Run existing checks from `backend/` with `.\.venv\Scripts\python.exe -m pytest`.

Roboflow is optional. Add `ROBOFLOW_API_KEY` and `ROBOFLOW_MODEL_ID` to the ignored `.env` only after the CV model is ready. The optional `requirements-cv.txt` contains the Roboflow client dependency. Until configured, image analysis reports `not_configured`. The product catalogue starts empty; import only researched records with sources. Missing catalog, price, and evidence data remains unavailable.

## Project status and API documentation

- [Project log](PROJECT_LOG.md) — completed work, current verification, and remaining Member 1/2 tasks.
- [Handoff](HANDOFF.md) — latest project state and local setup constraints.
- [API contract](docs/api-contract.md)
- [Scoring methodology](docs/scoring-methodology.md)
- [Backend setup details](backend/README.md)

The Home navigation labels for History, Learn, and Profile are not implemented product features. Assessment history by owner/account has not been added.
