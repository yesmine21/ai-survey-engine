"""Tests for data loader functions."""

import json
import pytest
from pathlib import Path
from src.loader import load_questions, load_personas, load_survey_data
from src.exceptions import DataLoaderError


def write_json(tmp_path: Path, filename: str, data) -> Path:
    p = tmp_path / filename
    p.write_text(json.dumps(data), encoding="utf-8")
    return p

def test_load_questions_valid_file(tmp_path: Path):
    data = [
        {"id": "q1", "text": "Pick one", "options": {"A": "Yes", "B": "No"}},
        {"id": "q2", "text": "Pick one", "options": {"A": "Cat", "B": "Dog"}},
    ]
    file_path = write_json(tmp_path, "questions.json", data)

    questions = load_questions(file_path)

    assert len(questions) == 2
    assert questions[0].id == "q1"
    assert questions[1].id == "q2"


def test_load_questions_missing_file(tmp_path: Path):
    missing = tmp_path / "does_not_exist.json"

    with pytest.raises(DataLoaderError) as exc:
        load_questions(missing)

    assert "file not found" in str(exc.value)


def test_load_questions_duplicate_ids(tmp_path: Path):
    data = [
        {"id": "q1", "text": "Pick one", "options": {"A": "Yes", "B": "No"}},
        {"id": "q1", "text": "Pick one again", "options": {"A": "X", "B": "Y"}},
    ]
    file_path = write_json(tmp_path, "questions_dup.json", data)

    with pytest.raises(DataLoaderError) as exc:
        load_questions(file_path)

    assert "Duplicate ID found: q1" in str(exc.value)


def test_load_personas_valid_file(tmp_path: Path):
    data = [
        {"id": "p1", "name": "Alice", "description": "An introvert."},
        {"id": "p2", "name": "Bob", "description": "An extrovert."},
    ]
    file_path = write_json(tmp_path, "personas.json", data)

    personas = load_personas(file_path)

    assert len(personas) == 2
    assert personas[0].id == "p1"
    assert personas[1].id == "p2"           

def test_load_personas_missing_file(tmp_path: Path):
    missing = tmp_path / "does_not_exist.json"

    with pytest.raises(DataLoaderError) as exc:
        load_personas(missing)

    assert "file not found" in str(exc.value)       

def test_load_personas_duplicate_ids(tmp_path: Path):
    data = [
        {"id": "p1", "name": "Alice", "description": "An introvert."},
        {"id": "p1", "name": "Bob", "description": "An extrovert."},
    ]
    file_path = write_json(tmp_path, "personas_dup.json", data)

    with pytest.raises(DataLoaderError) as exc:
        load_personas(file_path)

    assert "Duplicate ID found: p1" in str(exc.value)   

def test_load_survey_data_valid_files(tmp_path: Path):
    questions_data = [
        {"id": "q1", "text": "Pick one", "options": {"A": "Yes", "B": "No"}},
    ]
    personas_data = [
        {"id": "p1", "name": "Alice", "description": "An introvert."},
    ]
    questions_file = write_json(tmp_path, "questions.json", questions_data)
    personas_file = write_json(tmp_path, "personas.json", personas_data)

    questions, personas = load_survey_data(questions_file, personas_file)

    assert len(questions) == 1
    assert len(personas) == 1
    assert questions[0].id == "q1"
    assert personas[0].id == "p1"
