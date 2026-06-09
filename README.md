# LearnFlow AI - MVP Technical Design Document

## Project Overview

### Project Name

LearnFlow AI

### Tagline

Transform YouTube videos and websites into summaries, notes, quizzes, flashcards, and interactive learning resources.

---

# Objective

Build an AI-powered learning assistant that accepts YouTube URLs and website URLs and generates:

* Summary
* Structured Notes
* Flashcards
* Quiz Questions
* Chat with Content (RAG)

The MVP focuses on building a production-ready application with clean architecture, proper database design, and a scalable backend.

---

# MVP Scope

## Included

### YouTube URL Processing

* Extract transcript
* Generate summary
* Generate notes
* Generate flashcards
* Generate quiz

### Website Processing

* Extract website content
* Generate summary
* Generate notes
* Generate flashcards
* Generate quiz

### Chat with Content

* Ask questions about uploaded content
* Source-grounded answers

### User Authentication

* Email/Password
* Google OAuth (Optional)

### Dashboard

* Create Projects
* View Generated Learning Materials

---

## Not Included (Future Versions)

* LangGraph Agents
* Mind Maps
* Progress Tracking
* PDF Export
* Multi-Agent Workflows
* Voice Support
* Mobile Application

---

# Technology Stack

## Frontend

### Framework

Next.js 15

### UI

* Shadcn UI
* Tailwind CSS

### State Management

Zustand

### Server State

TanStack Query

### Forms

React Hook Form

### Validation

Zod

### Icons

Lucide React

---

## Backend

### Framework

FastAPI

### API Documentation

Swagger (OpenAPI)

### Authentication

JWT Authentication

### Validation

Pydantic

### Async Processing

Celery (Optional)
Background Tasks (Recommended for MVP)

---

## Database

### Primary Database

PostgreSQL

Stores:

* Users
* Projects
* Summaries
* Notes
* Quizzes
* Flashcards
* Chats

---

## Vector Database

ChromaDB

Stores:

* Embeddings
* Chunks

Reason:
Easy local development
No additional infrastructure

---

## AI Layer

### Framework

LangChain

### LLM

Gemini 2.5 Flash

Alternative:

* GPT-4o Mini

### Embeddings

Google Embeddings

Alternative:

* OpenAI text-embedding-3-small

---

# System Architecture

```
                User
                  │
                  ▼
         Next.js Frontend
                  │
                  ▼
            FastAPI API
                  │
    ┌─────────────┼─────────────┐
    ▼             ▼             ▼

PostgreSQL     ChromaDB      Gemini

                  │
                  ▼

            LangChain
```

---

# User Flow

## Create Project

User enters:

* YouTube URL

OR

* Website URL

System creates project

---

## Content Extraction

### YouTube

URL
↓
Transcript Extraction
↓
Raw Text

### Website

URL
↓
HTML Extraction
↓
Content Cleaning
↓
Raw Text

---

## AI Processing

Raw Content
↓
Chunking
↓
Embeddings
↓
Vector Store
↓
Generate:

* Summary
* Notes
* Flashcards
* Quiz

Store Results

---

## Chat Flow

Question
↓
Similarity Search
↓
Relevant Chunks
↓
Prompt + Context
↓
Gemini
↓
Answer

---

# Database Design

## users

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    password_hash TEXT,
    name VARCHAR(255),
    created_at TIMESTAMP
);
```

## projects

```sql
CREATE TABLE projects (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    title VARCHAR(255),
    source_type VARCHAR(50),
    source_url TEXT,
    created_at TIMESTAMP
);
```

## content_sources

```sql
CREATE TABLE content_sources (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    raw_content TEXT,
    extracted_at TIMESTAMP
);
```

## summaries

```sql
CREATE TABLE summaries (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    summary TEXT
);
```

## notes

```sql
CREATE TABLE notes (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    content TEXT
);
```

## flashcards

```sql
CREATE TABLE flashcards (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    question TEXT,
    answer TEXT
);
```

## quizzes

```sql
CREATE TABLE quizzes (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id),
    question TEXT,
    options JSONB,
    answer TEXT
);
```

## chats

```sql
CREATE TABLE chats (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES projects(id)
);
```

## messages

```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY,
    chat_id UUID REFERENCES chats(id),
    role VARCHAR(50),
    content TEXT,
    created_at TIMESTAMP
);
```

---

# Backend Folder Structure

backend/

app/

api/
├── auth.py
├── projects.py
├── summary.py
├── notes.py
├── quiz.py
├── flashcards.py
├── chat.py

services/
├── youtube_service.py
├── website_service.py
├── embedding_service.py
├── summary_service.py
├── notes_service.py
├── quiz_service.py
├── flashcard_service.py
├── rag_service.py

db/
├── postgres.py
├── chroma.py

models/
schemas/

main.py

---

# Frontend Folder Structure

src/

app/
├── login
├── register
├── dashboard
├── project

components/
├── dashboard
├── summary
├── notes
├── quiz
├── flashcards
├── chat

lib/
├── api
├── auth
├── query

hooks/

store/

types/

---

# API Endpoints

## Authentication

POST /auth/register

POST /auth/login

GET /auth/me

---

## Projects

POST /projects

GET /projects

GET /projects/{id}

DELETE /projects/{id}

---

## Summary

POST /summary/generate

GET /summary/{project_id}

---

## Notes

POST /notes/generate

GET /notes/{project_id}

---

## Flashcards

POST /flashcards/generate

GET /flashcards/{project_id}

---

## Quiz

POST /quiz/generate

GET /quiz/{project_id}

---

## Chat

POST /chat/ask

GET /chat/history/{project_id}

---

# LangChain Pipeline

## Step 1

Extract Content

Returns:

```python
raw_text
```

---

## Step 2

Chunk Content

Recommended:

```python
RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200
)
```

---

## Step 3

Generate Embeddings

```python
chunks
    ↓
embeddings
```

Store in ChromaDB

---

## Step 4

Generate Summary

Prompt:

Generate a concise summary of the following content.

---

## Step 5

Generate Notes

Prompt:

Generate structured study notes from the following content.

Include:

* Key Concepts
* Important Details
* Examples

---

## Step 6

Generate Flashcards

Prompt:

Create 15 flashcards in JSON format.

Question
Answer

---

## Step 7

Generate Quiz

Prompt:

Generate 10 multiple-choice questions in JSON format.

Include:

* Question
* 4 options
* Correct answer

---

# RAG Chat Implementation

Question
↓
Vector Search
↓
Top 5 Chunks
↓
Prompt Construction
↓
Gemini
↓
Answer

Prompt Template:

Use the provided context to answer the question.

If the answer is not found in the context, say:

"I could not find this information in the provided content."

---

# UI Pages

## Landing Page

/

Features
Benefits
Demo

---

## Dashboard

/dashboard

Projects List

Create Project

---

## Project Page

/project/[id]

Tabs:

* Summary
* Notes
* Flashcards
* Quiz
* Chat

---

# Development Roadmap

## Week 1

Setup

* Next.js
* Shadcn
* FastAPI
* PostgreSQL
* Authentication

---

## Week 2

Content Processing

* YouTube Extraction
* Website Extraction
* Summary Generation

---

## Week 3

Learning Materials

* Notes
* Flashcards
* Quiz

---

## Week 4

RAG Chat

* ChromaDB
* Embeddings
* Retrieval
* Chat Interface

---

## Week 5

Polish

* Error Handling
* Loading States
* Docker
* Deployment

---

# Resume Description

Built LearnFlow AI, a full-stack AI learning assistant using Next.js, FastAPI, PostgreSQL, ChromaDB, LangChain, and Gemini. The platform transforms YouTube videos and websites into structured summaries, notes, quizzes, flashcards, and provides source-grounded conversational learning through Retrieval-Augmented Generation (RAG).
