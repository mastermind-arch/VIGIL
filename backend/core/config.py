from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "VIGIL"
    PROJECT_VERSION: str = "1.0.0"
    PROJECT_DESCRIPTION: str = "Digital Evidence Preservation Intelligence"

    API_PREFIX: str = "/api/v1"

    class Config:
        env_file = ".env"


settings = Settings()