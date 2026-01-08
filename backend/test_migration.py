"""
Test script to verify database migration and CRUD operations.
"""
import sys
from pathlib import Path

# Add src to path
sys.path.insert(0, str(Path(__file__).parent / "src"))

from persona_manager import PersonaManager
from models import Persona, Demographics, PersonalityInfo


def test_get_all():
    """Test fetching all personas."""
    print("\n=== Test: Get All Personas ===")
    manager = PersonaManager()
    personas = manager.get_all()
    print(f"Found {len(personas)} personas:")
    for p in personas:
        print(f"  - {p.name} (ID: {p.id})")
    return len(personas) > 0


def test_get_by_id():
    """Test fetching persona by ID."""
    print("\n=== Test: Get Persona by ID ===")
    manager = PersonaManager()
    personas = manager.get_all()

    if not personas:
        print("No personas to test with")
        return False

    persona_id = personas[0].id
    persona = manager.get_by_id(persona_id)
    print(f"Retrieved: {persona.name}")
    print(f"  Age: {persona.demographics.age_range}")
    print(f"  Occupation: {persona.demographics.occupation}")
    return persona.id == persona_id


def test_create():
    """Test creating a new persona."""
    print("\n=== Test: Create New Persona ===")
    manager = PersonaManager()

    new_persona = Persona(
        id="test_persona_temp",
        name="Test Persona - Temporary",
        system_prompt="This is a test persona for migration verification",
        temperature_offset=0.5,
        demographics=Demographics(
            age_range="25-35",
            occupation="Software Engineer",
            education="Master's degree"
        ),
        personality=PersonalityInfo(
            traits=["Analytical", "Detail-oriented"],
            communication_style="Technical",
            decision_making_style="Data-driven"
        )
    )

    created = manager.create(new_persona)
    print(f"Created: {created.name}")
    print(f"  ID: {created.id}")
    print(f"  Occupation: {created.demographics.occupation}")
    return created.id == new_persona.id


def test_update():
    """Test updating a persona."""
    print("\n=== Test: Update Persona ===")
    manager = PersonaManager()

    # Get the test persona we just created
    persona = manager.get_by_id("test_persona_temp")
    print(f"Original name: {persona.name}")

    # Update the name
    persona.name = "Test Persona - Updated"
    persona.demographics.occupation = "Senior Software Engineer"

    updated = manager.update(persona.id, persona)
    print(f"Updated name: {updated.name}")
    print(f"Updated occupation: {updated.demographics.occupation}")

    # Verify the update
    fetched = manager.get_by_id(persona.id)
    return fetched.name == "Test Persona - Updated"


def test_delete():
    """Test deleting a persona."""
    print("\n=== Test: Delete Persona ===")
    manager = PersonaManager()

    deleted = manager.delete("test_persona_temp")
    print(f"Deleted: {deleted.name}")

    # Verify deletion
    try:
        manager.get_by_id("test_persona_temp")
        print("ERROR: Persona still exists after deletion")
        return False
    except Exception:
        print("✓ Persona successfully deleted")
        return True


def main():
    """Run all tests."""
    print("Starting CRUD operation tests...\n")

    tests = [
        ("Get All Personas", test_get_all),
        ("Get Persona by ID", test_get_by_id),
        ("Create Persona", test_create),
        ("Update Persona", test_update),
        ("Delete Persona", test_delete),
    ]

    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"ERROR in {test_name}: {e}")
            results.append((test_name, False))

    # Summary
    print("\n" + "=" * 50)
    print("TEST SUMMARY")
    print("=" * 50)
    for test_name, passed in results:
        status = "✓ PASS" if passed else "✗ FAIL"
        print(f"{status}: {test_name}")

    all_passed = all(result for _, result in results)
    print("\n" + ("All tests passed!" if all_passed else "Some tests failed"))
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
