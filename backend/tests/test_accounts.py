"""Per-user accounts: each person's data is private and persists across
sessions; guests share one workspace; an expired/invalid session is
rejected instead of silently dropping the person into the guest workspace."""

from datetime import datetime, timedelta, timezone

from jose import jwt


def _signup(client, email: str) -> dict:
    r = client.post("/api/auth/signup", json={"email": email, "password": "password123", "full_name": email.split("@")[0]})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _log_weight(client, headers, day: str, kg: float):
    r = client.post("/api/progress", headers=headers, json={"log_date": f"{day}T00:00:00Z", "weight_kg": kg})
    assert r.status_code == 201, r.text


def _weights(client, headers) -> list[float]:
    r = client.get("/api/progress", headers=headers)
    assert r.status_code == 200
    return [log["weight_kg"] for log in r.json()["logs"]]


def test_each_users_progress_is_private(client):
    asha, ravi = _signup(client, "asha@example.com"), _signup(client, "ravi@example.com")
    _log_weight(client, asha, "2026-10-28", 62.0)
    _log_weight(client, ravi, "2026-10-28", 80.0)
    assert _weights(client, asha) == [62.0]
    assert _weights(client, ravi) == [80.0]
    assert _weights(client, {}) == []  # guest workspace sees neither


def test_progress_is_still_there_after_logging_in_again(client):
    _log_weight(client, _signup(client, "asha@example.com"), "2026-10-28", 62.0)
    # A new day: sign in again (new token) and the earlier entry is still there.
    token = client.post("/api/auth/login", json={"email": "asha@example.com", "password": "password123"}).json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    _log_weight(client, headers, "2026-10-29", 61.6)
    assert _weights(client, headers) == [62.0, 61.6]


def test_guest_mode_still_works_without_a_token(client):
    r = client.get("/api/auth/me")
    assert r.status_code == 200
    assert r.json()["email"] == "guest@nutritionrag.internal"


def test_invalid_token_is_rejected_not_turned_into_guest(client):
    r = client.get("/api/progress", headers={"Authorization": "Bearer not-a-real-token"})
    assert r.status_code == 401
    assert "sign in again" in r.json()["detail"]


def test_expired_token_is_rejected(client):
    me = client.get("/api/auth/me", headers=_signup(client, "asha@example.com")).json()
    expired = jwt.encode({"sub": me["id"], "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
                         "test-secret-key-123456789", algorithm="HS256")
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {expired}"})
    assert r.status_code == 401


def test_sessions_last_30_days_by_default():
    # Checks the built-in default; a deployment can still override it with
    # ACCESS_TOKEN_EXPIRE_MINUTES.
    from app.config import Settings
    assert Settings.model_fields["access_token_expire_minutes"].default == 60 * 24 * 30
