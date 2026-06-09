import { apiRequest } from "./client"
import { Summary } from "@/types"

export const summaryApi = {
  generate: (project_id: string) =>
    apiRequest<Summary>("/summary/generate", {
      method: "POST",
      body: JSON.stringify({ project_id }),
    }),

  get: (project_id: string) =>
    apiRequest<Summary>(`/summary/${project_id}`),
}
