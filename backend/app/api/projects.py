from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from uuid import UUID
from app.db.postgres import get_db
from app.models.models import Project, ContentSource
from app.schemas.schemas import ProjectCreate, ProjectResponse
from app.services.youtube_service import get_transcript
from app.services.website_service import extract_website_content
from app.services.embedding_service import embed_and_store
from app.api.auth import security, decode_token
from fastapi.security import HTTPAuthorizationCredentials
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/projects", tags=["projects"])


async def process_content(project_id: str, source_type: str, source_url: str):
    """Background task: extract content, store in DB, and embed into ChromaDB."""
    from app.db.postgres import AsyncSessionLocal

    async with AsyncSessionLocal() as db:
        try:
            # Extract raw text
            try:
                if source_type == "youtube":
                    logger.info(f"Extracting YouTube transcript from {source_url}")
                    raw_text = await get_transcript(source_url)
                else:
                    logger.info(f"Extracting website content from {source_url}")
                    raw_text = await extract_website_content(source_url)
                logger.info(f"Successfully extracted {len(raw_text)} characters of content")
            except Exception as e:
                logger.error(f"Failed to extract content for project {project_id}: {e}")
                raise ValueError(f"Content extraction failed: {str(e)}")

            # Store raw content
            logger.info(f"Raw content extracted for project {project_id}, storing in DB")
            try:
                source = ContentSource(project_id=project_id, raw_content=raw_text)
                db.add(source)
                await db.commit()
                logger.info(f"Stored raw content for project {project_id}")
            except Exception as e:
                logger.error(f"Failed to store content for project {project_id}: {e}")
                raise ValueError(f"Database storage failed: {str(e)}")

            # Embed and store in ChromaDB
            try:
                logger.info(f"Embedding content for project {project_id}")
                await embed_and_store(project_id, raw_text)
                logger.info(f"Successfully embedded content for project {project_id}")
            except Exception as e:
                logger.error(f"Failed to embed content for project {project_id}: {e}")
                raise ValueError(f"Embedding failed: {str(e)}")

            # Mark project as ready
            proj_result = await db.execute(select(Project).where(Project.id == project_id))
            project = proj_result.scalar_one_or_none()
            if project:
                project.status = "ready"
                await db.commit()
                logger.info(f"Project {project_id} status updated to ready")

        except Exception as e:
            logger.error(f"Failed to process project {project_id}: {e}")
            # Mark as failed
            try:
                async with AsyncSessionLocal() as db2:
                    proj_result = await db2.execute(select(Project).where(Project.id == project_id))
                    project = proj_result.scalar_one_or_none()
                    if project:
                        project.status = "failed"
                        await db2.commit()
                        logger.info(f"Project {project_id} status updated to failed")
            except Exception as db_error:
                logger.error(f"Failed to update project status to failed: {db_error}")


@router.post("", response_model=ProjectResponse)
async def create_project(
    payload: ProjectCreate,
    background_tasks: BackgroundTasks,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)
    project = Project(
        user_id=token_data["sub"],
        title=payload.title,
        source_type=payload.source_type,
        source_url=payload.source_url,
        status="processing",
    )
    db.add(project)
    await db.commit()
    await db.refresh(project)

    background_tasks.add_task(
        process_content,
        str(project.id),
        payload.source_type,
        payload.source_url,
    )
    return project


@router.get("", response_model=list[ProjectResponse])
async def list_projects(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)
    result = await db.execute(
        select(Project)
        .where(Project.user_id == token_data["sub"])
        .order_by(Project.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)
    result = await db.execute(
        select(Project).where(
            Project.id == project_id,
            Project.user_id == token_data["sub"],
        )
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.delete("/{project_id}", status_code=204)
async def delete_project(
    project_id: UUID,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    token_data = decode_token(credentials.credentials)
    result = await db.execute(
        select(Project).where(
            Project.id == project_id,
            Project.user_id == token_data["sub"],
        )
    )
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Also delete ChromaDB collection
    try:
        from app.db.chroma import client as chroma_client
        chroma_client.delete_collection(f"project_{project_id}")
    except Exception:
        pass  # Collection may not exist yet

    await db.delete(project)
    await db.commit()
