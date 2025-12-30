"""Data loading and validation module."""
from importlib.resources import path
import json
from pathlib import Path 
from typing import List
from src.models import Question, Persona
from src.exceptions import DataLoaderError

def load_questions(file_path: Path)-> List[Question]:
    """Load questions from a JSON file.

    Args:

        file_path: Path to the JSON file

    Returns:

        List of validated Question objects

    Raises:

        FileNotFoundError: If file doesn't exist

        ValueError: If JSON is invalid

    """
    path = Path(file_path)
    if not path.exists():
        raise DataLoaderError(f"file not found: {file_path}")
    try:
        with open (path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        raise DataLoaderError(f"invalid JSON in file {file_path}: {e}")
    try:
        # Validate each question using Pydantic
        questions = [Question(**item) for item in data]
    except Exception as e:
        raise DataLoaderError(f"Invalid question data: {e}")
    try:
        #Check for duplicate question IDs
        seen_ids = set()
        for item in data:
            if item["id"] in seen_ids:
                raise DataLoaderError(f"Duplicate ID found: {item['id']}")
            seen_ids.add(item["id"])
    except KeyError as e:
        raise DataLoaderError(f"Missing 'id' field in question data: {e}")
    
    return questions

def load_personas(file_path: Path) -> List[Persona]:
    """Load personas from a JSON file.

    Args:

        file_path: Path to the JSON file

    Returns:

        List of validated Persona objects

    Raises:

        FileNotFoundError: If file doesn't exist

        ValueError: If JSON is invalid

    """
    path = Path(file_path)
    if not path.exists():
        raise DataLoaderError(f"file not found: {file_path}")
    try:
        with open (path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        raise DataLoaderError(f"invalid JSON in file {file_path}: {e}") 
    try:
        # Validate each persona using Pydantic
        personas = [Persona(**item) for item in data]
    except Exception as e:
        raise DataLoaderError(f"Invalid persona data: {e}")
    try:
        #Check for duplicate question IDs
        seen_ids = set()
        for item in data:
            if item["id"] in seen_ids:
                raise DataLoaderError(f"Duplicate ID found: {item['id']}")
            seen_ids.add(item["id"])
    except KeyError as e:
        raise DataLoaderError(f"Missing 'id' field in question data: {e}")
    return personas

def load_survey_data(questions_path: Path, personas_path: Path) -> tuple[List[Question], List[Persona]]:
    """Load both personas and questions.

    Returns:

        Tuple of (personas, questions)

    """
    questions = load_questions(questions_path)
    personas = load_personas(personas_path)
    return questions, personas