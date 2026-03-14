from app.services.auth_service import create_access_token, verify_token


def test_create_and_verify_token():
    data = {"sub": "test-user-id", "email": "test@example.com"}
    token = create_access_token(data)
    payload = verify_token(token)
    assert payload is not None
    assert payload["sub"] == "test-user-id"
    assert payload["email"] == "test@example.com"


def test_verify_invalid_token():
    payload = verify_token("invalid-token")
    assert payload is None
