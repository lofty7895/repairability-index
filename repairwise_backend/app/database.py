import json
import sqlite3
from pathlib import Path
from app.config import settings

def _db_path():
    if not settings.database_url.startswith("sqlite:///"):
        raise RuntimeError("This starter expects a SQLite DATABASE_URL.")
    return settings.database_url.replace("sqlite:///", "", 1)

def connect():
    path = Path(_db_path())
    if str(path) != ":memory:":
        path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with connect() as conn:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS assessments ("
            "id TEXT PRIMARY KEY, created_at TEXT NOT NULL, product_name TEXT, "
            "brand TEXT, model TEXT, category TEXT, symptoms TEXT, "
            "image_path TEXT NOT NULL, status TEXT NOT NULL, result_json TEXT)"
        )
        conn.commit()

def save_assessment(r):
    with connect() as conn:
        conn.execute(
            "INSERT INTO assessments VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (r["id"], r["created_at"], r.get("product_name"), r.get("brand"),
             r.get("model"), r.get("category"), r.get("symptoms"),
             r["image_path"], r["status"], json.dumps(r.get("result")))
        )
        conn.commit()

def get_assessment(assessment_id):
    with connect() as conn:
        row = conn.execute("SELECT * FROM assessments WHERE id = ?", (assessment_id,)).fetchone()
    if not row:
        return None
    result = dict(row)
    result["result"] = json.loads(result.pop("result_json") or "null")
    return result
