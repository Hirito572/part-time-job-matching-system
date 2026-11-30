
"""Validation utilities for job-related data."""

import math
from decimal import Decimal


def validate_job_data(data):
    """Validate job data and return a list of error messages."""
    if not isinstance(data, dict):
        return ["Job data must be a dictionary."]

    errors = []

    title = data.get("title")
    if not isinstance(title, str) or not title.strip():
        errors.append(
            "Job title is required and must be a non-empty string."
        )

    if "salary" not in data:
        errors.append("Salary is required.")
    else:
        salary = data["salary"]

        if isinstance(salary, bool) or not isinstance(
            salary, (int, float, Decimal)
        ):
            errors.append("Salary must be a valid numeric value.")
        elif isinstance(salary, float) and not math.isfinite(salary):
            errors.append("Salary must be a finite number.")
        elif isinstance(salary, Decimal) and not salary.is_finite():
            errors.append("Salary must be a finite number.")
        elif salary < 0:
            errors.append("Salary cannot be negative.")

    description = data.get("description")
    if not isinstance(description, str):
        errors.append("Description is required and must be a string.")
    else:
        non_whitespace_count = sum(
            not character.isspace() for character in description
        )

        if non_whitespace_count < 20:
            errors.append(
                "Description must contain at least "
                "20 non-whitespace characters."
            )

    return errors
