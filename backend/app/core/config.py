import os

from pydantic import BaseModel


class Settings(BaseModel):
    PROJECT_NAME: str = "ATS Resume Analyzer"
    VERSION: str = "1.0.0"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-secret-key-before-production")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_HOURS: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_HOURS", "24"))


settings = Settings()