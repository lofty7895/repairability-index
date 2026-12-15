# RepairWise Backend

FastAPI + PostgreSQL API for the Android app. The base API uses Python 3.12 or 3.13, Pydantic v2, SQLAlchemy 2, and Alembic. Roboflow is an optional integration; install `requirements-cv.txt` only after the hosted model and credentials are available.

## Local setup (PowerShell)

1. Install PostgreSQL and create a database and role. Keep the database URL and credentials in the ignored `.env` file.
2. From this directory, create an environment and install dependencies:

   ```powershell
   python3.13 -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   Copy-Item .env.example .env
   ```

3. Set `DATABASE_URL` in `.env`, then apply the schema and start the API:

   ```powershell
   .\.venv\Scripts\python.exe -m alembic upgrade head
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

4. Check `http://localhost:8000/api/v1/health` and `http://localhost:8000/docs`.

The default Android API URL `http://10.0.2.2:8000/` is for an emulator. Configure the Android build with `-PREPAIRWISE_API_BASE_URL=http://<computer-lan-address>:8000/` for a trusted local phone test, or an HTTPS URL for a hosted API.

## Configuration and data

- `DATABASE_URL`: PostgreSQL connection string.
- `ROBOFLOW_API_KEY` and `ROBOFLOW_MODEL_ID`: optional hosted inference configuration. Keep secrets in `.env` or the hosting provider's secret settings; never put them in Android.
- `ROBOFLOW_CONFIDENCE_THRESHOLD`: development default is 0.5; the CV owner must set a threshold based on validation results before treating detections as useful.

The catalogue starts empty. Add only sourced product, repairability, repair-price, replacement-price, and mass records. Missing evidence remains unavailable. The CV integration returns `not_configured` until both Roboflow settings are provided. Assessment records retain result snapshots and metadata, not the uploaded raw photo.

## Routes

- `GET /api/v1/health`
- `GET /api/v1/catalog/categories`
- `GET /api/v1/catalog/products?category=smartphone&query=...`
- `GET /api/v1/products/{product_id}`
- `GET /api/v1/products/{product_id}/repairability`
- `POST /api/v1/assessments`
- `GET /api/v1/assessments/{assessment_id}`

## Tests

Run the existing checks from this directory:

```powershell
.\.venv\Scripts\python.exe -m pytest
```

The tests do not require a live database or Roboflow credentials. The current development machine's Windows Application Control policy blocks native Python extension modules from the local virtual environment, so migration/test execution still needs a permitted Python environment or host.
