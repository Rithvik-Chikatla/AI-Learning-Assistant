from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.services.embedding_service import similarity_search
from app.core.config import settings

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.3
)

RAG_PROMPT = ChatPromptTemplate.from_template("""
You are a helpful learning assistant. Use ONLY the provided context to answer the question.
If the answer is not in the context, say: "I could not find this information in the provided content."

Context:
{context}

Question: {question}

Answer:
""")

async def answer_question(project_id: str, question: str) -> str:
    chunks = await similarity_search(project_id, question, n_results=5)
    context = "\n\n---\n\n".join(chunks)
    chain = RAG_PROMPT | llm
    result = await chain.ainvoke({"context": context, "question": question})
    return result.content