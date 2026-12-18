from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_status_endpoint():
    response = client.get("/api/v1/status")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_generate_pattern_endpoint():
    response = client.post(
        "/api/v1/patterns/generate",
        json={"style": "techno", "tempo": 128, "seed": 42},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["style"] == "techno"
    assert body["tempo"] == 128
    assert body["seed"] == 42
    assert len(body["grid"]) == 8
    assert all(len(row) == 16 for row in body["grid"])


def test_generate_pattern_without_seed():
    response = client.post(
        "/api/v1/patterns/generate",
        json={"style": "house", "tempo": 122},
    )
    assert response.status_code == 200
    assert response.json()["seed"] is not None


def test_generate_pattern_rejects_invalid_tempo():
    response = client.post(
        "/api/v1/patterns/generate",
        json={"style": "techno", "tempo": 999},
    )
    assert response.status_code == 422


def test_generate_pattern_rejects_invalid_style():
    response = client.post(
        "/api/v1/patterns/generate",
        json={"style": "dubstep", "tempo": 128},
    )
    assert response.status_code == 422
