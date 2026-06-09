import { apiRequest } from "./client"
import { TokenResponse, User } from "@/types"

export const authApi = {
  register: (data: { email: string; password: string; name: string }) =>
    apiRequest<TokenResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    apiRequest<TokenResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  me: () => apiRequest<User>("/auth/me"),
}
