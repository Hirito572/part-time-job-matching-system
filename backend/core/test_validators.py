
"""Tests for job data validation."""

import pytest

from core.validators import validate_job_data


@pytest.fixture
def valid_job_data():
    """Return valid job data for testing."""
    return {
        "title": "Part-time Developer",
        "salary": 15.5,
        "description": "Looking for a skilled Python developer.",
    }


def test_valid_job_data_returns_empty_list(valid_job_data):
    assert validate_job_data(valid_job_data) == []


@pytest.mark.parametrize("missing_field", [
    "title",
    "salary",
    "description",
])
def test_missing_required_fields(valid_job_data, missing_field):
    valid_job_data.pop(missing_field)

    errors = validate_job_data(valid_job_data)

    assert len(errors) > 0


@pytest.mark.parametrize("title", [
    "",
    "   ",
    None,
    123,
])
def test_invalid_title(valid_job_data, title):
    valid_job_data["title"] = title

    errors = validate_job_data(valid_job_data)

    assert any("title" in error.lower() for error in errors)


@pytest.mark.parametrize("salary", [
    -1,
    "100",
    None,
    True,
    False,
])
def test_invalid_salary(valid_job_data, salary):
    valid_job_data["salary"] = salary

    errors = validate_job_data(valid_job_data)

    assert any("salary" in error.lower() for error in errors)


@pytest.mark.parametrize("description", [
    "",
    "Short description",
    "   " * 30,
    None,
    123,
])
def test_invalid_description(valid_job_data, description):
    valid_job_data["description"] = description

    errors = validate_job_data(valid_job_data)

    assert any("description" in error.lower() for error in errors)


@pytest.mark.parametrize("invalid_input", [
    None,
    "job data",
    123,
    [],
])
def test_invalid_input_type(invalid_input):
    errors = validate_job_data(invalid_input)

    assert errors == ["Job data must be a dictionary."]


def test_non_finite_salary_is_rejected(valid_job_data):
    valid_job_data["salary"] = float("nan")

    errors = validate_job_data(valid_job_data)

    assert any("finite" in error.lower() for error in errors)


def test_input_dictionary_is_not_modified(valid_job_data):
    original_data = valid_job_data.copy()

    validate_job_data(valid_job_data)

    assert valid_job_data == original_data

from decimal import Decimal


def test_zero_salary_is_valid(valid_job_data):
    valid_job_data["salary"] = 0
    assert validate_job_data(valid_job_data) == []


def test_large_integer_salary_is_valid(valid_job_data):
    valid_job_data["salary"] = 10**1000
    assert validate_job_data(valid_job_data) == []


def test_decimal_salary_is_valid(valid_job_data):
    valid_job_data["salary"] = Decimal("15.50")
    assert validate_job_data(valid_job_data) == []


@pytest.mark.parametrize("salary", [
    float("inf"),
    float("-inf"),
    float("nan"),
    Decimal("Infinity"),
    Decimal("NaN"),
])
def test_non_finite_salary_is_rejected(valid_job_data, salary):
    valid_job_data["salary"] = salary
    errors = validate_job_data(valid_job_data)

    assert any("finite" in error.lower() for error in errors)