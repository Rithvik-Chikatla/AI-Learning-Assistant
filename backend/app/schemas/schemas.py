from pydantic import BaseModel, EmailStr
from uuid import UUID
from datetime import datetime
from typing import Optional, List

# Auth
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    name: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserResponse(BaseModel):
    id: UUID
    email: str
    name: str

# Projects
class ProjectCreate(BaseModel):
    title: str
    source_type: str   # "youtube" | "website"
    source_url: str

class ProjectResponse(BaseModel):
    id: UUID
    title: str
    source_type: str
    source_url: str
    created_at: datetime
    status: str

    class Config:
        from_attributes = True

# Summary
class SummaryGenerateRequest(BaseModel):
    project_id: UUID

class SummaryResponse(BaseModel):
    id: UUID
    project_id: UUID
    summary: str

# Notes
class NotesGenerateRequest(BaseModel):
    project_id: UUID

class NoteResponse(BaseModel):
    id: UUID
    project_id: UUID
    content: str

# Flashcards
class FlashcardsGenerateRequest(BaseModel):
    project_id: UUID

class FlashcardResponse(BaseModel):
    id: UUID
    question: str
    answer: str

# Quiz
class QuizGenerateRequest(BaseModel):
    project_id: UUID

class QuizResponse(BaseModel):
    id: UUID
    question: str
    options: List[str]
    answer: str

# Chat
class ChatAskRequest(BaseModel):
    project_id: UUID
    question: str

class MessageResponse(BaseModel):
    id: UUID
    role: str
    content: str
    created_at: datetime