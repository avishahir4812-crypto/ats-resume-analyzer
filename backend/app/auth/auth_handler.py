from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database.database import get_db
from app.models.user import User

security = HTTPBearer()


def create_access_token(subject: Dict[str, Any]) -> str:
    """Create a JWT access token with standard claims."""
    expires_at = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode = dict(subject)
    to_encode.update({"exp": expires_at})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def verify_access_token(token: str) -> Dict[str, Any]:
    """Decode and validate a JWT access token."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        ) from exc


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:

    print("=" * 50)
    print("Credentials:", credentials)

    token = credentials.credentials
    print("Token:", token)

    payload = verify_access_token(token)
    print("Payload:", payload)

    user_id = payload.get("user_id")
    email = payload.get("email")

    print("User ID:", user_id)
    print("Email:", email)

    user = db.query(User).filter(
        User.id == user_id,
        User.email == email
    ).first()

    print("User Found:", user)

    if user is None:
        print("USER NOT FOUND")
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    if not user.is_active:
        print("USER INACTIVE")
        raise HTTPException(
            status_code=401,
            detail="User inactive",
        )

    return user