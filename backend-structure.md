backend/
├── app/
│   ├── api/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── projects.py
│   │   ├── summary.py
│   │   ├── notes.py
│   │   ├── quiz.py
│   │   ├── flashcards.py
│   │   └── chat.py
│   ├── services/
│   │   ├── youtube_service.py
│   │   ├── website_service.py
│   │   ├── embedding_service.py
│   │   ├── summary_service.py
│   │   ├── notes_service.py
│   │   ├── quiz_service.py
│   │   ├── flashcard_service.py
│   │   └── rag_service.py
│   ├── db/
│   │   ├── postgres.py
│   │   └── chroma.py
│   ├── models/
│   │   └── models.py
│   ├── schemas/
│   │   └── schemas.py
│   ├── core/
│   │   ├── config.py
│   │   └── security.py
│   └── main.py
├── alembic/
│   └── versions/
├── requirements.txt
├── .env
└── Dockerfile