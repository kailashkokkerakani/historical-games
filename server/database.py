import logging
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.orm import declarative_base, sessionmaker
from server.config import settings

logger = logging.getLogger("server.database")
logging.basicConfig(level=logging.INFO)

Base = declarative_base()

def determine_engine():
    """
    Connect to configured DATABASE_URL (e.g., PostgreSQL).
    If connection fails or is not configured, fall back gracefully to SQLite.
    """
    db_url = settings.DATABASE_URL.strip()
    
    if db_url:
        # Standardize postgres:// to postgresql:// for SQLAlchemy compatibility
        if db_url.startswith("postgres://"):
            db_url = db_url.replace("postgres://", "postgresql://", 1)
            
        try:
            logger.info("Attempting connection to configured DATABASE_URL...")
            test_engine = create_engine(db_url, pool_pre_ping=True)
            with test_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Successfully connected to primary database: %s", db_url.split("@")[-1] if "@" in db_url else "database")
            return test_engine, db_url
        except Exception as exc:
            logger.warning("Primary DATABASE_URL connection failed: %s. Falling back to SQLite.", exc)
    
    logger.info("Using SQLite database at %s", settings.SQLITE_URL)
    sqlite_engine = create_engine(
        settings.SQLITE_URL,
        connect_args={"check_same_thread": False}
    )
    return sqlite_engine, settings.SQLITE_URL

engine, ACTIVE_DB_URL = determine_engine()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """
    Dependency provider for FastAPI route handlers.
    Yields a database session and ensures proper closure.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """
    Create all tables in the database if they do not exist, and ensure lightweight additive columns exist.
    """
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if inspector.has_table("explorers"):
        cols = {col["name"] for col in inspector.get_columns("explorers")}
        if "smriti_shards" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE explorers ADD COLUMN smriti_shards INTEGER NOT NULL DEFAULT 0"))
                conn.execute(text("UPDATE explorers SET smriti_shards = CAST(xp / 5 AS INTEGER) WHERE xp > 0"))
            logger.info("Migrated explorers table: added smriti_shards column.")
