from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.auth.auth_handler import create_access_token, get_current_user

from app.auth.auth_handler import create_access_token
from app.auth.password import hash_password, verify_password
from app.database.database import get_db
from app.models.user import User
from app.schemas.user import TokenResponse, UserLogin, UserRegister, UserResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegister, db: Session = Depends(get_db)) -> UserResponse:
    """Register a new user and persist the account in the database."""

    email = user_data.email.strip().lower()

    existing_user = db.query(User).filter(User.email == email).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    new_user = User(
        full_name=user_data.full_name.strip(),
        email=email,
        password=hash_password(user_data.password),
        role="user",
        is_active=True,
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    print("=" * 50)
    print("NEW USER CREATED")
    print("ID:", new_user.id)
    print("EMAIL:", new_user.email)
    print("=" * 50)

    return UserResponse(
        id=new_user.id,
        full_name=new_user.full_name,
        email=new_user.email,
        role=new_user.role,
        is_active=new_user.is_active,
    )


@router.post("/login", response_model=TokenResponse)
def login_user(user_data: UserLogin, db: Session = Depends(get_db)) -> TokenResponse:
    """Authenticate a user and return a JWT access token."""

    email = user_data.email.strip().lower()

    print("=" * 50)
    print("LOGIN REQUEST")
    print("EMAIL:", email)

    user = db.query(User).filter(User.email == email).first()

    print("DATABASE USER:", user)

    if not user:
        print("USER NOT FOUND")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not verify_password(user_data.password, user.password):
        print("PASSWORD MISMATCH")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        print("USER INACTIVE")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )

    token_payload = {
        "user_id": user.id,
        "email": user.email,
        "role": user.role,
    }

    print("TOKEN PAYLOAD:", token_payload)

    access_token = create_access_token(token_payload)

    print("GENERATED TOKEN:")
    print(access_token)
    print("=" * 50)

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
    )