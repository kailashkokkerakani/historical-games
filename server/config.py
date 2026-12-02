import os
import logging
from pathlib import Path
from dotenv import load_dotenv

# Load .env if present
env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

logger = logging.getLogger("server.config")

class Settings:
    PROJECT_NAME: str = "Student Innovation Platform API"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api"
    
    # Database Settings — use writable /tmp on Vercel serverless unless DATABASE_URL is configured
    SQLITE_DB_PATH: Path = (
        Path("/tmp/student_innovation.db")
        if os.getenv("VERCEL")
        else Path(__file__).resolve().parent.parent / "student_innovation.db"
    )
    SQLITE_URL: str = f"sqlite:///{SQLITE_DB_PATH.as_posix()}"
    
    # Environment provided database URL (e.g. PostgreSQL)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")

settings = Settings()
