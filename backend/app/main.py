from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, projects, summary, notes, quiz, flashcards, chat

app = FastAPI(title="LearnFlow AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(projects.router)
app.include_router(summary.router)
app.include_router(notes.router)
app.include_router(quiz.router)
app.include_router(flashcards.router)
app.include_router(chat.router)

@app.get("/health")
async def health():
    return {"status": "ok"}