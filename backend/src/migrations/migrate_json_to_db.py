"""
Migration script to transfer personas from JSON to SQLite database.
Run this script once to migrate existing data.
"""
import json
import sys
import shutil
from datetime import datetime
from pathlib import Path

# Add parent directory to path to import modules
sys.path.insert(0, str(Path(__file__).parent.parent))

from database import init_database, get_db_connection, database_exists, DB_PATH


# Paths
DATA_DIR = Path(__file__).parent.parent.parent / "data" / "input"
JSON_PATH = DATA_DIR / "personas.json"
BACKUP_PATH = DATA_DIR / "personas.json.backup"


def load_json_personas() -> list[dict]:
    """Load personas from JSON file."""
    if not JSON_PATH.exists():
        raise FileNotFoundError(f"JSON file not found: {JSON_PATH}")

    with open(JSON_PATH, 'r', encoding='utf-8') as f:
        data = json.load(f)
        # Handle both array and object formats
        if isinstance(data, list):
            return data
        return data.get('personas', [])


def migrate_personas(overwrite: bool = False) -> None:
    """Migrate personas from JSON to database."""
    print("Starting migration from JSON to SQLite...")

    # Check if database already exists
    if database_exists():
        if not overwrite:
            print(f"Warning: Database already exists at {DB_PATH}")
            print("Use --overwrite flag to replace it")
            return
        print(f"Removing existing database at {DB_PATH}")
        DB_PATH.unlink()

    # Initialize database
    print("Initializing database...")
    init_database()

    # Load personas from JSON
    print(f"Loading personas from {JSON_PATH}...")
    personas = load_json_personas()
    print(f"Found {len(personas)} personas to migrate")

    # Insert personas into database
    print("Inserting personas into database...")
    migrated_count = 0

    with get_db_connection() as conn:
        cursor = conn.cursor()

        for persona in personas:
            try:
                # Extract nested JSON objects
                demographics = json.dumps(persona.get('demographics', {}))
                personality = json.dumps(persona.get('personality', {}))
                technology = json.dumps(persona.get('technology', {}))
                values_goals = json.dumps(persona.get('values_and_goals', {}))
                behavior = json.dumps(persona.get('behavior', {}))

                cursor.execute("""
                    INSERT INTO personas (
                        id, name, system_prompt, temperature_offset,
                        is_ai_generated, generation_model,
                        demographics_json, personality_json, technology_json,
                        values_goals_json, behavior_json,
                        created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    persona['id'],
                    persona['name'],
                    persona['system_prompt'],
                    persona.get('temperature_offset', 0.0),
                    False,  # Existing personas are not AI-generated
                    None,
                    demographics,
                    personality,
                    technology,
                    values_goals,
                    behavior,
                    datetime.now().isoformat(),
                    datetime.now().isoformat()
                ))

                migrated_count += 1
                print(f"  ✓ Migrated: {persona['name']}")

            except Exception as e:
                print(f"  ✗ Failed to migrate {persona.get('name', 'unknown')}: {e}")

        conn.commit()

    print(f"\nMigration complete: {migrated_count}/{len(personas)} personas migrated")

    # Create backup of JSON file
    print(f"\nCreating backup of JSON file at {BACKUP_PATH}...")
    shutil.copy2(JSON_PATH, BACKUP_PATH)
    print("Backup created successfully")

    # Verify migration
    print("\nVerifying migration...")
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT COUNT(*) as count FROM personas")
        db_count = cursor.fetchone()['count']

        if db_count == len(personas):
            print(f"✓ Verification successful: {db_count} personas in database")
        else:
            print(f"✗ Verification failed: Expected {len(personas)}, found {db_count}")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Migrate personas from JSON to SQLite database")
    parser.add_argument("--overwrite", action="store_true", help="Overwrite existing database")
    args = parser.parse_args()

    try:
        migrate_personas(overwrite=args.overwrite)
    except Exception as e:
        print(f"Migration failed: {e}")
        sys.exit(1)
