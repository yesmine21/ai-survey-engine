"""
Migration: Add new persona profile fields
Adds columns for accessibility, identity, family, and socioeconomic profiles.
"""
import sqlite3
from pathlib import Path

# Database path
DB_PATH = Path(__file__).parent.parent.parent / "data" / "personas.db"


def run_migration():
    """Add new profile columns to personas table."""
    print("🔄 Running migration: add_new_persona_fields")

    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()

    try:
        # Check if columns already exist
        cursor.execute("PRAGMA table_info(personas)")
        columns = [row[1] for row in cursor.fetchall()]

        new_columns = [
            'accessibility_json',
            'identity_json',
            'family_json',
            'socioeconomic_json'
        ]

        for column in new_columns:
            if column not in columns:
                print(f"  ➕ Adding column: {column}")
                cursor.execute(f"ALTER TABLE personas ADD COLUMN {column} TEXT")
            else:
                print(f"  ✓ Column already exists: {column}")

        conn.commit()
        print("✅ Migration completed successfully!")

    except Exception as e:
        print(f"❌ Migration failed: {e}")
        conn.rollback()
        raise
    finally:
        conn.close()


if __name__ == "__main__":
    run_migration()
