import logging
from langchain_text_splitters import RecursiveCharacterTextSplitter
from google import genai
from app.db.chroma import get_or_create_collection
from app.core.config import settings

logger = logging.getLogger(__name__)

_genai_client = genai.Client(
    api_key=settings.GEMINI_API_KEY,
    http_options={"api_version": "v1"}
)
EMBEDDING_MODEL = "models/gemini-embedding-001"

splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)

def _embed_texts(texts: list[str]) -> list[list[float]]:
    result = _genai_client.models.embed_content(model=EMBEDDING_MODEL, contents=texts)
    return [list(e.values) for e in result.embeddings]

def _embed_text(text: str) -> list[float]:
    result = _genai_client.models.embed_content(model=EMBEDDING_MODEL, contents=text)
    return list(result.embeddings[0].values)

async def embed_and_store(project_id: str, raw_text: str):
    logger.info(f"Embedding content for project {project_id}")

    if not raw_text or not raw_text.strip():
        logger.warning(f"Empty content for project {project_id}")
        raise ValueError("No content to embed")

    chunks = splitter.split_text(raw_text)
    if not chunks:
        logger.warning(f"No chunks generated for project {project_id}")
        raise ValueError("Failed to generate content chunks")

    collection = get_or_create_collection(project_id)

    try:
        logger.info(f"Generating embeddings for {len(chunks)} chunks")
        embeddings = _embed_texts(chunks)
        logger.info(f"Successfully generated {len(embeddings)} embeddings")
    except Exception as e:
        logger.error(f"Failed to generate embeddings: {e}")
        raise ValueError(f"Embedding generation failed: {str(e)}")

    try:
        collection.upsert(
            ids=[f"{project_id}_{i}" for i in range(len(chunks))],
            documents=chunks,
            embeddings=embeddings
        )
        logger.info(f"Content embedded and stored for project {project_id}")
    except Exception as e:
        logger.error(f"Failed to upsert to ChromaDB: {e}")
        raise ValueError(f"ChromaDB storage failed: {str(e)}")

    return chunks

async def similarity_search(project_id: str, query: str, n_results: int = 5) -> list[str]:
    logger.info(f"Performing similarity search for project {project_id} with query: {query}")
    collection = get_or_create_collection(project_id)
    try:
        query_embedding = _embed_text(query)
        results = collection.query(query_embeddings=[query_embedding], n_results=n_results)
        logger.info(f"Similarity search completed for project {project_id}, found {len(results['documents'][0])} results")
        return results["documents"][0]
    except Exception as e:
        logger.error(f"Similarity search failed: {e}")
        raise ValueError(f"Similarity search failed: {str(e)}")