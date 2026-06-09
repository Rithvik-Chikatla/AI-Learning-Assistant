import { apiRequest } from "./client"
import { QuizQuestion } from "@/types"

export const quizApi = {
  generate: (project_id: string) =>
    apiRequest<QuizQuestion[]>("/quiz/generate", {
      method: "POST",
      body: JSON.stringify({ project_id }),
    }),

  get: (project_id: string) =>
    apiRequest<QuizQuestion[]>(`/quiz/${project_id}`),
}
