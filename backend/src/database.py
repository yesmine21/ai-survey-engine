"""
Database connection and setup for SQLite.
Provides connection management and schema initialization.
"""
import sqlite3
import os
from contextlib import contextmanager
from typing import Generator
from pathlib import Path


# Database file path
DB_DIR = Path(__file__).parent.parent / "data"
DB_PATH = DB_DIR / "personas.db"

# Track if database has been initialized
_db_initialized = False


def get_connection() -> sqlite3.Connection:
    """Get a database connection with row factory enabled."""
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


@contextmanager
def get_db_connection() -> Generator[sqlite3.Connection, None, None]:
    """Context manager for database connections."""
    conn = get_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_database() -> None:
    """Initialize the database with the personas table schema."""
    global _db_initialized

    # Skip if already initialized
    if _db_initialized:
        return

    os.makedirs(DB_DIR, exist_ok=True)

    with get_db_connection() as conn:
        cursor = conn.cursor()

        # Create personas table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS personas (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                system_prompt TEXT NOT NULL,
                temperature_offset REAL DEFAULT 0.0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                is_ai_generated BOOLEAN DEFAULT FALSE,
                generation_model TEXT,
                demographics_json TEXT,
                personality_json TEXT,
                technology_json TEXT,
                values_goals_json TEXT,
                behavior_json TEXT
            )
        """)

        # Create index on name for faster lookups
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_persona_name ON personas(name)
        """)

        # Create index on is_ai_generated for filtering
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS idx_ai_generated ON personas(is_ai_generated)
        """)

        conn.commit()

    _db_initialized = True


def database_exists() -> bool:
    """Check if the database file exists."""
    return DB_PATH.exists()


def backup_database(backup_path: str) -> None:
    """Create a backup of the database."""
    if not database_exists():
        raise FileNotFoundError("Database does not exist")

    import shutil
    shutil.copy2(DB_PATH, backup_path)
