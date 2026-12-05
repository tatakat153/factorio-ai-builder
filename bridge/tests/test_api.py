import pytest
from fastapi.testclient import TestClient

import main


class FakeRCON:
    """Stands in for a live RCON connection."""

    def __init__(self):
        self.client = object()


@pytest.fixture
def api(monkeypatch):
    monkeypatch.setattr(main, "rcon", FakeRCON())
    monkeypatch.setattr(main, "BRIDGE_TOKEN", "")
    return TestClient(main.app)


def test_health_reports_connection(api):
    body = api.get("/api/v1/health").json()
    assert body["connected"] is True
    assert body["token_required"] is False


def test_token_auth_enforced(monkeypatch):
    monkeypatch.setattr(main, "rcon", FakeRCON())
    monkeypatch.setattr(main, "BRIDGE_TOKEN", "s3cret")
    client = TestClient(main.app)

    assert client.get("/api/v1/health").status_code == 401
    ok = client.get("/api/v1/health", headers={"X-Bridge-Token": "s3cret"})
    assert ok.status_code == 200
    assert ok.json()["token_required"] is True


def test_pickup_requires_target(api):
    assert api.post("/api/v1/agent/pickup", json={}).status_code == 422


def test_approach_forwards_distance(api, monkeypatch):
    seen = {}

    async def fake_call(method, *args):
        seen["method"] = method
        seen["args"] = args
        return {"success": True, "data": {}}

    monkeypatch.setattr(main, "call", fake_call)
    resp = api.post("/api/v1/agent/walk/approach",
                    json={"goal": {"x": 10, "y": -5}, "distance": 4})

    assert resp.status_code == 200
    assert seen["method"] == "approach_to"
    assert seen["args"][1] == 4


def test_batch_forwards_grid_options(api, monkeypatch):
    seen = {}

    async def fake_call(method, *args):
        seen["args"] = args
        return {"success": True, "data": {"batch_id": "b1"}}

    monkeypatch.setattr(main, "call", fake_call)
    resp = api.post("/api/v1/agent/build/batch", json={
        "template_name": "assembler_grid",
        "anchor": {"x": 0, "y": 0},
        "count": 4,
        "recipe_name": "iron-gear-wheel",
        "rows": 2,
        "cols": 2,
    })

    assert resp.status_code == 200
    options = seen["args"][3]
    assert options == {"recipe_name": "iron-gear-wheel", "rows": 2, "cols": 2}


def test_recipe_filter_params(api, monkeypatch):
    seen = {}

    async def fake_call_ok(method, *args):
        seen["method"] = method
        seen["args"] = args
        return {}

    monkeypatch.setattr(main, "call_ok", fake_call_ok)
    resp = api.get("/api/v1/recipes?name_filter=plate&limit=10")

    assert resp.status_code == 200
    assert seen["method"] == "get_recipes"
    assert seen["args"] == ("plate", 10)


def test_mod_error_detail_is_preserved(api, monkeypatch):
    async def fake_call(method, *args):
        return {"success": False, "error": "too_far",
                "detail": {"max_distance": 10, "actual_distance": 42}}

    monkeypatch.setattr(main, "call", fake_call)
    resp = api.post("/api/v1/agent/walk", json={"goal": {"x": 1, "y": 1}})

    assert resp.status_code == 400
    assert resp.json()["detail"]["detail"]["actual_distance"] == 42
