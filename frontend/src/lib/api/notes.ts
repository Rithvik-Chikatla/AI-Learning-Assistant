import { apiRequest } from "./client"
import { Note } from "@/types"

export const notesApi = {
  generate: (project_id: string) =>
    apiRequest<Note>("/notes/generate", {
      method: "POST",
      body: JSON.stringify({ project_id }),
    }),

  get: (project_id: string) =>
    apiRequest<Note>(`/notes/${project_id}`),
}
