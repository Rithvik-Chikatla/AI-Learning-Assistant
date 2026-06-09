from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.db.postgres import get_db
from app.models.models import Note, ContentSource, Project
from app.schemas.schemas import NotesGenerateRequest, NoteResponse
from app.services.notes_service import generate_notes
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/notes", tags=["notes"])


@router.post("/generate", response_model=NoteResponse)
async def generate(
    payload: NotesGenerateRequest,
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

    # Delete existing notes
    existing = await db.execute(
        select(Note).where(Note.project_id == payload.project_id)
    )
    for note in existing.scalars().all():
        await db.delete(note)

    notes_text = await generate_notes(content.raw_content)
    note = Note(project_id=payload.project_id, content=notes_text)
    db.add(note)
    await db.commit()
    await db.refresh(note)
    return note


@router.get("/{project_id}", response_model=NoteResponse)
async def get_notes(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Note).where(Note.project_id == project_id)
    )
    note = result.scalar_one_or_none()
    if not note:
        raise HTTPException(status_code=404, detail="Notes not found")
    return note
