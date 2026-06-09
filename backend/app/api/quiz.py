from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from typing import List
from app.db.postgres import get_db
from app.models.models import Quiz, ContentSource, Project
from app.schemas.schemas import QuizGenerateRequest, QuizResponse
from app.services.quiz_service import generate_quiz
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/quiz", tags=["quiz"])


@router.post("/generate", response_model=List[QuizResponse])
async def generate(
    payload: QuizGenerateRequest,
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

    # Delete existing quiz questions
    existing = await db.execute(
        select(Quiz).where(Quiz.project_id == payload.project_id)
    )
    for q in existing.scalars().all():
        await db.delete(q)
    await db.flush()

    questions_data = await generate_quiz(content.raw_content)
    questions = [
        Quiz(
            project_id=payload.project_id,
            question=q["question"],
            options=q["options"],
            answer=q["answer"],
        )
        for q in questions_data
    ]
    db.add_all(questions)
    await db.commit()
    for q in questions:
        await db.refresh(q)
    return questions


@router.get("/{project_id}", response_model=List[QuizResponse])
async def get_quiz(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Quiz).where(Quiz.project_id == project_id)
    )
    return result.scalars().all()
