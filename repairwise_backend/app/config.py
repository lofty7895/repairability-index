from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "RepairWise API"
    app_env: str = "development"
    api_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./repairwise.db"
    upload_dir: str = "./storage/uploads"
    max_upload_mb: int = 12
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    cv_module: str = ""
    cv_model_path: str = ""
    cv_function: str = "detect_visible_damage"
    serpapi_api_key: str = ""
    google_maps_api_key: str = ""
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
