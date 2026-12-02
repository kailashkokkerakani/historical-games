import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text

import sys
from pathlib import Path

_server_dir = str(Path(__file__).resolve().parent)
if _server_dir not in sys.path:
    sys.path.insert(0, _server_dir)

from config import settings
from database import init_db, SessionLocal, get_db, ACTIVE_DB_URL
from seed import seed_database
from models import Explorer, Realm, Quest, Artifact, ExplorerProgress
from schemas import HealthCheckResponse
from routers import (
    explorers,
    realms,
    quests,
    artifacts,
    progress,
)

logger = logging.getLogger("server.main")
logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.
    Initializes database schema and automatically seeds initial normalized dataset
    with SQLite fallback on server launch.
    """
    logger.info("Starting Student Innovation Platform Backend...")
    logger.info("Active Database URL: %s", ACTIVE_DB_URL)
    
    # 1. Initialize Tables
    init_db()
    
    # 2. Automatically Seed with SQLite fallback if empty
    with SessionLocal() as db:
        seed_result = seed_database(db, force=False)
        logger.info("Automatic seed check: %s", seed_result.get("status"))
        
    yield
    
    logger.info("Shutting down Student Innovation Platform Backend...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="""
# 🚀 Student Innovation Platform API
Backend service for tracking exploratory quests, realms, artifacts, and student progress across innovation journeys.

### Core Domain Models
* **Explorers**: Students and researchers embarking on quests.
* **Realms**: Thematic domains of exploration (Algorithms, AI, Quantum, Cybernetics).
* **Quests**: Structured challenges with concrete objectives and XP rewards.
* **Artifacts**: Rare and legendary discoveries unlocked by completing challenges.
* **Explorer Progress**: Relational tracking of quest states, scores, and timestamps.

### Database Persistence & Fallback
* Supports **PostgreSQL** when `DATABASE_URL` is configured and available.
* Defaults automatically to **SQLite** (`student_innovation.db`) if unconfigured or unreachable.
    """,
    version=settings.VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# ---------------------------------------------------------
# CORS Configuration
# ---------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# Register Domain Routers
# ---------------------------------------------------------
app.include_router(explorers.router, prefix=settings.API_V1_PREFIX)
app.include_router(realms.router, prefix=settings.API_V1_PREFIX)
app.include_router(quests.router, prefix=settings.API_V1_PREFIX)
app.include_router(artifacts.router, prefix=settings.API_V1_PREFIX)
app.include_router(progress.router, prefix=settings.API_V1_PREFIX)


# ---------------------------------------------------------
# Root & Health Endpoints
# ---------------------------------------------------------
@app.get("/", tags=["General"], summary="Root service entrypoint")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "documentation": "/docs",
        "health_check": f"{settings.API_V1_PREFIX}/health"
    }


@app.get(f"{settings.API_V1_PREFIX}/health", response_model=HealthCheckResponse, tags=["General"], summary="Service and database health check")
def health_check(db: Session = Depends(get_db)):
    # Test DB query
    db.execute(text("SELECT 1"))
    
    dialect = "sqlite" if "sqlite" in ACTIVE_DB_URL else "postgresql"
    table_counts = {
        "explorers": db.query(Explorer).count(),
        "realms": db.query(Realm).count(),
        "quests": db.query(Quest).count(),
        "artifacts": db.query(Artifact).count(),
        "explorer_progress": db.query(ExplorerProgress).count(),
    }
    
    return {
        "status": "healthy",
        "database": dialect,
        "active_url": ACTIVE_DB_URL.split("@")[-1] if "@" in ACTIVE_DB_URL else ACTIVE_DB_URL,
        "table_counts": table_counts
    }


@app.post(f"{settings.API_V1_PREFIX}/seed", tags=["Admin"], summary="Trigger database re-seeding")
def trigger_seed(force: bool = False, db: Session = Depends(get_db)):
    """
    Manually trigger database seeding. Pass ?force=true to reset existing data.
    """
    return seed_database(db, force=force)
