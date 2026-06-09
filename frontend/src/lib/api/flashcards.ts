import { apiRequest } from "./client"
import { Flashcard } from "@/types"

export const flashcardsApi = {
  generate: (project_id: string) =>
    apiRequest<Flashcard[]>("/flashcards/generate", {
      method: "POST",
      body: JSON.stringify({ project_id }),
    }),

  get: (project_id: string) =>
    apiRequest<Flashcard[]>(`/flashcards/${project_id}`),
}
