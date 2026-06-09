"use client"
import Link from "next/link"
import { Brain, LayoutDashboard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/authStore"

export function LandingNav() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" />
          <span className="font-semibold text-lg">LearnFlow AI</span>
        </div>
        <div className="flex gap-3">
          {isAuthenticated ? (
            <Link href="/dashboard">
              <Button className="gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost">Sign in</Button>
              </Link>
              <Link href="/register">
                <Button>Get Started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
