from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.db.postgres import get_db
from app.models.models import Summary, ContentSource, Project
from app.schemas.schemas import SummaryGenerateRequest, SummaryResponse
from app.services.summary_service import generate_summary
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/summary", tags=["summary"])


@router.post("/generate", response_model=SummaryResponse)
async def generate(
    payload: SummaryGenerateRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)

    # Verify project belongs to user
    proj_result = await db.execute(
        select(Project).where(
            Project.id == payload.project_id,
            Project.user_id == token_data["sub"],
        )
    )
    if not proj_result.scalar_one_or_none():
        raise HTTPException(status_code=404, detail="Project not found")

    # Get raw content
    content_result = await db.execute(
        select(ContentSource).where(ContentSource.project_id == payload.project_id)
    )
    content = content_result.scalar_one_or_none()
    if not content:
        raise HTTPException(status_code=400, detail="Content not yet processed. Please wait.")

    # Delete existing summary if any
    existing = await db.execute(
        select(Summary).where(Summary.project_id == payload.project_id)
    )
    existing_summary = existing.scalar_one_or_none()
    if existing_summary:
        await db.delete(existing_summary)

    # Generate new summary
    summary_text = await generate_summary(content.raw_content)
    summary = Summary(project_id=payload.project_id, summary=summary_text)
    db.add(summary)
    await db.commit()
    await db.refresh(summary)
    return summary


@router.get("/{project_id}", response_model=SummaryResponse)
async def get_summary(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Summary).where(Summary.project_id == project_id)
    )
    summary = result.scalar_one_or_none()
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")
    return summary
