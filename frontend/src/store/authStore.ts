import { create } from "zustand"
import { persist } from "zustand/middleware"
import { User } from "@/types"

interface AuthStore {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("access_token", token)
          // Also set cookie so Next.js middleware can read it for protected route redirects
          const maxAge = 60 * 60 * 24 * 7 // 7 days
          document.cookie = `access_token=${token}; path=/; max-age=${maxAge}; SameSite=Lax`
        }
        set({ user, token, isAuthenticated: true })
      },

      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token")
          document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax"
        }
        set({ user: null, token: null, isAuthenticated: false })
      },
    }),
    {
      name: "learnflow-auth",
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
