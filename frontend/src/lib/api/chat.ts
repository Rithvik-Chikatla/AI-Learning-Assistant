import { apiRequest } from "./client"
import { Message } from "@/types"

export const chatApi = {
  ask: (project_id: string, question: string) =>
    apiRequest<{ answer: string }>("/chat/ask", {
      method: "POST",
      body: JSON.stringify({ project_id, question }),
    }),

  history: (project_id: string) =>
    apiRequest<Message[]>(`/chat/history/${project_id}`),
}
