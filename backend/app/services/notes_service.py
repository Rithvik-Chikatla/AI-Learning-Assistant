from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.core.config import settings

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.2
)

NOTES_PROMPT = ChatPromptTemplate.from_template("""
Generate comprehensive, structured study notes from the following content.
Format them with clear headings and subheadings using markdown.

Include:
- Key Concepts (with definitions)
- Important Details and Facts
- Examples and Use Cases
- Key Takeaways

Content:
{content}

Study Notes (in Markdown):
""")

async def generate_notes(raw_text: str) -> str:
    chain = NOTES_PROMPT | llm
    result = await chain.ainvoke({"content": raw_text[:12000]})
    return result.content