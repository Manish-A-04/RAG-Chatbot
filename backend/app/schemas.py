from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ── Auth ──────────────────────────────────────────────
class RegisterRequest(BaseModel):
    email: EmailStr
    username: str
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


# ── User ──────────────────────────────────────────────
class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    avatar_url: Optional[str] = None
    max_tokens: int = 2048
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateProfileRequest(BaseModel):
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    max_tokens: Optional[int] = None


# ── Conversation ──────────────────────────────────────
class ConversationCreate(BaseModel):
    title: Optional[str] = "New Chat"


class ConversationResponse(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationDetailResponse(ConversationResponse):
    messages: List["MessageResponse"] = []


# ── Message ───────────────────────────────────────────
class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources: Optional[list] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    message: str
    web_search: bool = False
    max_tokens: Optional[int] = None  # override per-request


# ── Upload / Crawl ────────────────────────────────────
class CrawlRequest(BaseModel):
    url: str


class DocumentResponse(BaseModel):
    id: str
    filename: str
    doc_type: str
    chunk_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# Resolve forward references
TokenResponse.model_rebuild()
ConversationDetailResponse.model_rebuild()
