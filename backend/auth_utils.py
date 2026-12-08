import os
import hmac
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any

import jwt
from fastapi import Header, HTTPException, Query

from database import get_db

_SECRET_FILE = os.path.join(os.path.dirname(__file__), ".jwt_secret")


def _load_jwt_secret() -> str:
    env_secret = os.environ.get("UDHBHAVA_JWT_SECRET")
    if env_secret:
        return env_secret
    if os.path.exists(_SECRET_FILE):
        with open(_SECRET_FILE, "r", encoding="utf-8") as f:
            secret = f.read().strip()
            if secret:
                return secret
    secret = secrets.token_urlsafe(48)
    with open(_SECRET_FILE, "w", encoding="utf-8") as f:
        f.write(secret)
    return secret


JWT_SECRET = _load_jwt_secret()
JWT_ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    """Hash a password with a per-user random salt using PBKDF2-HMAC-SHA256."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored_hash: Optional[str]) -> bool:
    """Verify a password against a stored salt$digest hash."""
    if not stored_hash or "$" not in stored_hash:
        return False
    salt, expected_digest = stored_hash.split("$", 1)
    actual_digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120_000).hex()
    return hmac.compare_digest(actual_digest, expected_digest)


def create_access_token(user: Dict[str, Any], expires_days: int = 14) -> str:
    """Create a signed JWT session token for a user."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user["id"]),
        "email": user["email"],
        "role": user["role"],
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(days=expires_days)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def get_user_from_token(token: Optional[str]) -> Optional[Dict[str, Any]]:
    """Decode a JWT and fetch the authoritative user record from SQLite."""
    if not token:
        return None
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = int(payload["sub"])
    except Exception:
        return None

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None

    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "phone": row["phone"],
        "role": row["role"] if "role" in row.keys() and row["role"] else "user",
        "company_name": row["company_name"] if "company_name" in row.keys() else None,
        "category": row["category"] if "category" in row.keys() else None,
        "events_quota": row["events_quota"] if "events_quota" in row.keys() and row["events_quota"] is not None else 3,
        "plan": row["plan"] if "plan" in row.keys() and row["plan"] else "free",
        "created_at": str(row["created_at"]) if "created_at" in row.keys() else None,
    }


def extract_bearer_token(authorization: Optional[str]) -> Optional[str]:
    if not authorization:
        return None
    parts = authorization.strip().split(" ", 1)
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1].strip()
    return authorization.strip()


def get_optional_user(
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
) -> Optional[Dict[str, Any]]:
    raw_token = extract_bearer_token(authorization) or token
    return get_user_from_token(raw_token)


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    token: Optional[str] = Query(default=None),
) -> Dict[str, Any]:
    user = get_optional_user(authorization=authorization, token=token)
    if not user:
        raise HTTPException(status_code=401, detail="Authentication required. Please sign in.")
    return user


def require_user_or_admin(user: Dict[str, Any]) -> None:
    """Super Admin is strictly read-only and cannot initiate or modify any action."""
    if user.get("role") == "super_admin":
        raise HTTPException(status_code=403, detail="Monitor-only account cannot initiate or modify actions.")


def require_admin(user: Dict[str, Any]) -> None:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Operations admin authorization required.")


def require_super_admin(user: Dict[str, Any]) -> None:
    if user.get("role") != "super_admin":
        raise HTTPException(status_code=403, detail="Oversight authorization required.")
