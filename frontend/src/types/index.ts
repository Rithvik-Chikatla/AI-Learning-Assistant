export interface User {
  id: string
  email: string
  name: string
}

export interface Project {
  id: string
  title: string
  source_type: "youtube" | "website"
  source_url: string
  status: "processing" | "ready" | "failed"
  created_at: string
}

export interface Flashcard {
  id: string
  question: string
  answer: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  answer: string
}

export interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  created_at: string
}

export interface Summary {
  id: string
  project_id: string
  summary: string
}

export interface Note {
  id: string
  project_id: string
  content: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}
