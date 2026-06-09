from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.core.config import settings

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.3
)

SUMMARY_PROMPT = ChatPromptTemplate.from_template("""
You are an expert educator. Generate a concise, well-structured summary of the following content.
Focus on the main ideas, key arguments, and important conclusions.
Keep it clear and accessible.

Content:
{content}

Summary:
""")

async def generate_summary(raw_text: str) -> str:
    chain = SUMMARY_PROMPT | llm
    result = await chain.ainvoke({"content": raw_text[:12000]})
    return result.content