from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "RepairWise API"
    app_version: str = "0.1.0"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://repairwise:change-me@localhost:5432/repairwise"
    cors_origins: str = "http://localhost,http://127.0.0.1"
    roboflow_api_key: str | None = None
    roboflow_model_id: str | None = None
    max_upload_bytes: int = Field(default=8 * 1024 * 1024, gt=0)
    min_dimensions_for_provisional_score: int = Field(default=4, ge=1, le=6)
    confidence_threshold: float = Field(default=0.5, ge=0, le=1)

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()

