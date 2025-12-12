from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"

    gemini_api_key: str = ""
    jwt_secret: str = "change-me"

    cost_usd_soft_limit: float = 5.0
    cost_usd_hard_limit: float = 20.0

    database_url: str = (
        "postgresql+asyncpg://postgres:postgres@localhost:5432/insurance_generator"
    )
    redis_url: str = "redis://localhost:6379/0"

    s3_endpoint_url: str = "http://localhost:9000"
    s3_region: str = "us-east-1"
    s3_bucket: str = "insurance-generator"
    s3_access_key_id: str = "minio"
    s3_secret_access_key: str = "minio123"


settings = Settings()
