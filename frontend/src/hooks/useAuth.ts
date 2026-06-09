"use client"
import { useAuthStore } from "@/store/authStore"
import { authApi } from "@/lib/api/auth"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function useAuth() {
  const { user, token, isAuthenticated, setAuth, logout } = useAuthStore()
  const router = useRouter()

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data) => {
      localStorage.setItem("access_token", data.access_token)
      const me = await authApi.me()
      setAuth(me, data.access_token)
      toast.success("Welcome back!")
      router.push("/dashboard")
    },
    onError: (err: Error) => {
      toast.error(err.message || "Login failed")
    },
  })

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: async (data) => {
      localStorage.setItem("access_token", data.access_token)
      const me = await authApi.me()
      setAuth(me, data.access_token)
      toast.success("Account created!")
      router.push("/dashboard")
    },
    onError: (err: Error) => {
      toast.error(err.message || "Registration failed")
    },
  })

  const handleLogout = () => {
    logout()
    router.push("/")
    toast.success("Logged out")
  }

  return {
    user,
    token,
    isAuthenticated,
    login: loginMutation.mutate,
    register: registerMutation.mutate,
    logout: handleLogout,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  }
}
