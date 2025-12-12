from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False)

    database_url: str = "postgresql://postgres:password@localhost:5432/insurance_generator"
    redis_url: str = "redis://localhost:6379/0"
    redis_ttl: int = 3600
    upstream_api_url: str = "http://api.example.com"
    upstream_api_key: str = ""
    environment: str = "development"
    log_level: str = "INFO"


settings = Settings()
