import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_generate_guide_success():
    """Test successful guide generation."""
    payload = {
        "style": "techno",
        "tempo": 128,
        "expansion_id": "complete-14-bundle",
        "expansion_name": "Komplete 14 Bundle"
    }

    response = client.post("/api/v1/guide/generate", json=payload)

    assert response.status_code == 200
    data = response.json()
    assert data["total_steps"] == 6
    assert len(data["steps"]) == 6
    assert data["metadata"]["style"] == "techno"
    assert data["metadata"]["tempo"] == 128


def test_generate_guide_all_styles():
    """Test guide generation for all pattern styles."""
    styles = ["techno", "house", "tech_house", "minimal", "dnb"]

    for style in styles:
        payload = {
            "style": style,
            "tempo": 120,
            "expansion_id": "test-expansion",
            "expansion_name": "Test Expansion"
        }

        response = client.post("/api/v1/guide/generate", json=payload)

        assert response.status_code == 200
        data = response.json()
        assert data["metadata"]["style"] == style
        # Verify style appears in the content somewhere
        content = " ".join([step["content"] for step in data["steps"]])
        assert style.replace("_", " ") in content.lower()


def test_generate_guide_tempo_range():
    """Test guide generation with various tempos."""
    tempos = [20, 60, 128, 140, 180, 300]

    for tempo in tempos:
        payload = {
            "style": "house",
            "tempo": tempo,
            "expansion_id": "test",
            "expansion_name": "Test"
        }

        response = client.post("/api/v1/guide/generate", json=payload)

        assert response.status_code == 200
        data = response.json()
        assert data["metadata"]["tempo"] == tempo


def test_generate_guide_step_structure():
    """Test that all steps have required fields."""
    payload = {
        "style": "techno",
        "tempo": 128,
        "expansion_id": "complete-14-bundle",
        "expansion_name": "Komplete 14 Bundle"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    data = response.json()

    required_fields = ["step_number", "title", "content", "action", "details"]

    for step in data["steps"]:
        for field in required_fields:
            assert field in step, f"Missing field {field} in step {step.get('step_number')}"
        # Verify step number is 1-6
        assert 1 <= step["step_number"] <= 6
        # Verify content is HTML
        assert "<" in step["content"] and ">" in step["content"]


def test_generate_guide_expansion_name_in_content():
    """Test that expansion name is embedded in guide content."""
    expansion_name = "My Custom Expansion Pack"

    payload = {
        "style": "house",
        "tempo": 128,
        "expansion_id": "custom-pack",
        "expansion_name": expansion_name
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    data = response.json()

    # Check that expansion name appears in at least one step's content
    all_content = " ".join([step["content"] for step in data["steps"]])
    assert expansion_name in all_content


def test_generate_guide_actions_unique():
    """Test that all action identifiers are unique."""
    payload = {
        "style": "minimal",
        "tempo": 125,
        "expansion_id": "minimal-kit",
        "expansion_name": "Minimal Kit"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    data = response.json()

    actions = [step["action"] for step in data["steps"]]
    # All actions should be unique
    assert len(actions) == len(set(actions))
    # Expected actions
    expected_actions = {
        "load_expansion",
        "select_kit",
        "configure_pattern",
        "generate_pattern",
        "fine_tune",
        "send_to_device"
    }
    assert set(actions) == expected_actions


def test_generate_guide_validation_missing_field():
    """Test validation for missing required fields."""
    payload = {
        "style": "techno",
        "tempo": 128
        # Missing expansion_id and expansion_name
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    assert response.status_code == 422  # Validation error


def test_generate_guide_validation_invalid_style():
    """Test validation for invalid style."""
    payload = {
        "style": "invalid_style",
        "tempo": 128,
        "expansion_id": "test",
        "expansion_name": "Test"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    # Should succeed - style is just a string, not validated against enum
    assert response.status_code == 200


def test_generate_guide_validation_tempo_too_low():
    """Test validation for tempo below minimum."""
    payload = {
        "style": "techno",
        "tempo": 10,  # Too low (min is 20)
        "expansion_id": "test",
        "expansion_name": "Test"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    assert response.status_code == 422


def test_generate_guide_validation_tempo_too_high():
    """Test validation for tempo above maximum."""
    payload = {
        "style": "techno",
        "tempo": 400,  # Too high (max is 300)
        "expansion_id": "test",
        "expansion_name": "Test"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    assert response.status_code == 422


def test_generate_guide_metadata():
    """Test that response metadata is correct."""
    payload = {
        "style": "dnb",
        "tempo": 175,
        "expansion_id": "dnb-arsenal",
        "expansion_name": "DnB Arsenal"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    data = response.json()

    metadata = data["metadata"]
    assert metadata["style"] == "dnb"
    assert metadata["tempo"] == 175
    assert metadata["expansion_id"] == "dnb-arsenal"
    assert metadata["expansion_name"] == "DnB Arsenal"


def test_generate_guide_step_sequence():
    """Test that steps are in correct order."""
    payload = {
        "style": "house",
        "tempo": 128,
        "expansion_id": "house-pack",
        "expansion_name": "House Pack"
    }

    response = client.post("/api/v1/guide/generate", json=payload)
    data = response.json()

    # Verify steps are numbered 1-6 in order
    for i, step in enumerate(data["steps"], 1):
        assert step["step_number"] == i
