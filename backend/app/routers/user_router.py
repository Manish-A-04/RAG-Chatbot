from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import UserResponse, UpdateProfileRequest
from app.auth import get_current_user

router = APIRouter(prefix="/api/user", tags=["User"])


@router.get("/profile", response_model=UserResponse)
def get_profile(user: User = Depends(get_current_user)):
    return user


@router.put("/profile", response_model=UserResponse)
def update_profile(
    body: UpdateProfileRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if body.username is not None:
        user.username = body.username
    if body.avatar_url is not None:
        user.avatar_url = body.avatar_url
    if body.max_tokens is not None:
        if body.max_tokens < 100 or body.max_tokens > 8192:
            raise HTTPException(status_code=400, detail="max_tokens must be between 100 and 8192")
        user.max_tokens = body.max_tokens

    db.commit()
    db.refresh(user)
    return user
