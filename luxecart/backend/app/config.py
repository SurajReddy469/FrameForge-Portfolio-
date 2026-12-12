from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "sqlite:///./luxecart.db"
    secret_key: str = "dev-only-change-me"
    frontend_origin: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @field_validator("secret_key")
    @classmethod
    def validate_secret(cls, value: str) -> str:
        if value == "dev-only-change-me" or value.startswith("replace-with") or len(value) < 32:
            raise ValueError("Set SECRET_KEY to a unique random value of at least 32 characters")
        return value


settings = Settings()
