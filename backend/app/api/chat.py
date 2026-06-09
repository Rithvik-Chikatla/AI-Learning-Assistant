from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.db.postgres import get_db
from app.models.models import Chat, Message
from app.schemas.schemas import ChatAskRequest, MessageResponse
from app.services.rag_service import answer_question
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials

router = APIRouter(prefix="/chat", tags=["chat"])

@router.post("/ask")
async def ask(
    payload: ChatAskRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Chat).where(Chat.project_id == payload.project_id))
    chat = result.scalar_one_or_none()
    if not chat:
        chat = Chat(project_id=payload.project_id)
        db.add(chat)
        await db.commit()
        await db.refresh(chat)

    user_msg = Message(chat_id=chat.id, role="user", content=payload.question)
    db.add(user_msg)

    answer = await answer_question(str(payload.project_id), payload.question)

    ai_msg = Message(chat_id=chat.id, role="assistant", content=answer)
    db.add(ai_msg)
    await db.commit()

    return {"answer": answer}

@router.get("/history/{project_id}", response_model=list[MessageResponse])
async def get_history(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Chat).where(Chat.project_id == project_id))
    chat = result.scalar_one_or_none()
    if not chat:
        return []
    messages = await db.execute(
        select(Message).where(Message.chat_id == chat.id).order_by(Message.created_at)
    )
    return messages.scalars().all()