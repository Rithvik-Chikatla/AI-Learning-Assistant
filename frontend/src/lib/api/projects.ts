import { apiRequest } from "./client"
import { Project } from "@/types"

export const projectsApi = {
  create: (data: { title: string; source_type: string; source_url: string }) =>
    apiRequest<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: () => apiRequest<Project[]>("/projects"),

  get: (id: string) => apiRequest<Project>(`/projects/${id}`),

  delete: (id: string) =>
    apiRequest<void>(`/projects/${id}`, { method: "DELETE" }),
}
