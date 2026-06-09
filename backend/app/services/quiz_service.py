import json
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.core.config import settings

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.4
)

QUIZ_PROMPT = ChatPromptTemplate.from_template("""
Generate exactly 10 multiple-choice quiz questions from the following content.
Return ONLY a valid JSON array. No markdown, no preamble.

Format:
[
  {{
    "question": "...",
    "options": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "answer": "A. ..."
  }},
  ...
]

Content:
{content}
""")

async def generate_quiz(raw_text: str) -> list[dict]:
    chain = QUIZ_PROMPT | llm
    result = await chain.ainvoke({"content": raw_text[:10000]})
    text = result.content.strip().strip("```json").strip("```").strip()
    return json.loads(text)