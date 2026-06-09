from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from typing import List
from app.db.postgres import get_db
from app.models.models import Flashcard, ContentSource, Project
from app.schemas.schemas import FlashcardsGenerateRequest, FlashcardResponse
from app.services.flashcard_service import generate_flashcards
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/flashcards", tags=["flashcards"])


@router.post("/generate", response_model=List[FlashcardResponse])
async def generate(
    payload: FlashcardsGenerateRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)

    proj_result = await db.execute(
        select(Project).where(
            Project.id == payload.project_id,
            Project.user_id == token_data["sub"],
        )
    )
    if not proj_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")

    content_result = await db.execute(
        select(ContentSource).where(ContentSource.project_id == payload.project_id)
    )
    content = content_result.scalar_one_or_none()
    if not content:
        raise HTTPException(status_code=400, detail="Content not yet processed. Please wait.")

    # Delete existing flashcards
    existing = await db.execute(
        select(Flashcard).where(Flashcard.project_id == payload.project_id)
    )
    for fc in existing.scalars().all():
        await db.delete(fc)
    await db.flush()

    cards_data = await generate_flashcards(content.raw_content)
    flashcards = [
        Flashcard(
            project_id=payload.project_id,
            question=card["question"],
            answer=card["answer"],
        )
        for card in cards_data
    ]
    db.add_all(flashcards)
    await db.commit()
    for fc in flashcards:
        await db.refresh(fc)
    return flashcards


@router.get("/{project_id}", response_model=List[FlashcardResponse])
async def get_flashcards(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Flashcard).where(Flashcard.project_id == project_id)
    )
    return result.scalars().all()
