import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_list_presets_all():
    """Test fetching all expansions"""
    response = client.get("/api/v1/library/presets")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 114
    assert len(data["results"]) <= 20  # Default limit is 20
    assert "facets" in data
    assert "genres" in data["facets"]
    assert "moods" in data["facets"]


def test_list_presets_pagination():
    """Test pagination"""
    response = client.get("/api/v1/library/presets?limit=10&offset=0")
    assert response.status_code == 200
    data = response.json()
    assert len(data["results"]) == 10

    # Get next page
    response2 = client.get("/api/v1/library/presets?limit=10&offset=10")
    data2 = response2.json()
    assert len(data2["results"]) == 10

    # Results should be different
    assert data["results"][0]["id"] != data2["results"][0]["id"]


def test_list_presets_search():
    """Test search functionality"""
    response = client.get("/api/v1/library/presets?search=techno")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    # Check that at least one result has 'techno' in name or description
    has_techno = any(
        "techno" in exp["name"].lower() or "techno" in exp["description"].lower()
        for exp in data["results"]
    )
    assert has_techno


def test_list_presets_genre_filter():
    """Test genre filtering"""
    response = client.get("/api/v1/library/presets?genre=techno")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    # Check that all results have 'techno' in genres
    for exp in data["results"]:
        assert "techno" in exp["genres"]


def test_list_presets_mood_filter():
    """Test mood filtering"""
    response = client.get("/api/v1/library/presets?mood=dark")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    # Check that all results have 'dark' in moods
    for exp in data["results"]:
        assert "dark" in exp["moods"]


def test_list_presets_combined_filters():
    """Test combining multiple filters"""
    response = client.get(
        "/api/v1/library/presets?genre=techno&mood=dark&search=dark"
    )
    assert response.status_code == 200
    data = response.json()
    # Should have some results, but fewer than individual filters
    assert data["total"] >= 0
    for exp in data["results"]:
        assert "techno" in exp["genres"]
        assert "dark" in exp["moods"]


def test_list_presets_expansion_fields():
    """Test that expansion objects have all required fields"""
    response = client.get("/api/v1/library/presets?limit=1")
    assert response.status_code == 200
    data = response.json()
    exp = data["results"][0]

    required_fields = [
        "id",
        "name",
        "description",
        "genres",
        "moods",
        "sound_count",
        "size_gb",
        "demo_count",
        "status",
        "image_url",
        "preview_url",
    ]
    for field in required_fields:
        assert field in exp, f"Missing field: {field}"


def test_list_presets_invalid_limit():
    """Test validation of limit parameter"""
    response = client.get("/api/v1/library/presets?limit=1000")
    assert response.status_code == 422  # Validation error (limit > 100)


def test_list_presets_negative_offset():
    """Test validation of offset parameter"""
    response = client.get("/api/v1/library/presets?offset=-1")
    assert response.status_code == 422  # Validation error (offset < 0)


def test_list_presets_facets():
    """Test that facets are properly returned"""
    response = client.get("/api/v1/library/presets?limit=1")
    assert response.status_code == 200
    data = response.json()

    facets = data["facets"]
    assert isinstance(facets["genres"], list)
    assert isinstance(facets["moods"], list)
    assert len(facets["genres"]) > 0
    assert len(facets["moods"]) > 0
