"""Tests for data models."""

import pytest
from src.models import Question

def test_question_creation():
    """test that a valid question can be created."""
    q = Question(
        id="q1",
        text="Test question?",
        options={"A": "Option A", "B": "Option B"}
    )
    assert q.id == "q1"
    assert q.text == "Test question?"
    assert len(q.options) == 2

def test_question_requires_two_options():
    """Test that questions need at least 2 options."""
    with pytest.raises(ValueError):
        Question(
            id="q1",
            text="Test?",
            options={"A": "Only one"}
        )

