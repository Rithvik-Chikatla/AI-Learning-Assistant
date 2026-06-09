import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.core.config import settings

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.4
)

FLASHCARD_PROMPT = ChatPromptTemplate.from_template("""
Create exactly 15 flashcards from the following content.
Return ONLY a valid JSON array. No markdown, no preamble.

Format:
[
  {{"question": "...", "answer": "..."}},
  ...
]

Content:
{content}
""")

async def generate_flashcards(raw_text: str) -> list[dict]:
    chain = FLASHCARD_PROMPT | llm
    result = await chain.ainvoke({"content": raw_text[:10000]})
    text = result.content.strip().strip("```json").strip("```").strip()
    return json.loads(text)