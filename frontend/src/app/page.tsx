import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, Brain, FileText, MessageSquare, Zap, Youtube, Globe } from "lucide-react"
import { LandingNav } from "@/components/LandingNav"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <LandingNav />

      {/* Hero */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-muted px-3 py-1 rounded-full text-sm text-muted-foreground mb-6">
          <Zap className="w-3 h-3" />
          Powered by Gemini 2.5 Flash
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-6 max-w-3xl mx-auto leading-tight">
          Transform any content into your
          <span className="text-primary"> learning toolkit</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
          Paste a YouTube URL or website link. Get summaries, structured notes,
          flashcards, quizzes, and an AI that answers your questions about the content.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register">
            <Button size="lg" className="gap-2">
              <Zap className="w-4 h-4" />
              Start for free
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline">View Dashboard</Button>
          </Link>
        </div>
      </section>

      {/* Source Types */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <div className="border rounded-xl p-6 flex items-start gap-4">
            <div className="bg-red-50 p-3 rounded-lg">
              <Youtube className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">YouTube Videos</h3>
              <p className="text-sm text-muted-foreground">Extract transcripts and generate learning materials from any YouTube video</p>
            </div>
          </div>
          <div className="border rounded-xl p-6 flex items-start gap-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <Globe className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold mb-1">Websites & Articles</h3>
              <p className="text-sm text-muted-foreground">Turn any web page, blog post, or documentation into structured study material</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Everything you need to learn faster</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: FileText, title: "Smart Summaries", desc: "Concise overviews that capture the key ideas without the fluff" },
            { icon: BookOpen, title: "Structured Notes", desc: "Organized study notes with key concepts, details, and examples" },
            { icon: Brain, title: "Flashcards", desc: "15 auto-generated Q&A cards for active recall practice" },
            { icon: MessageSquare, title: "AI Chat (RAG)", desc: "Ask questions and get source-grounded answers about any content" },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="border rounded-xl p-6">
              <div className="bg-muted w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="bg-muted rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to learn smarter?</h2>
          <p className="text-muted-foreground mb-8">Join students and professionals who use LearnFlow AI to accelerate their learning.</p>
          <Link href="/register">
            <Button size="lg">Get Started — It's Free</Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2025 LearnFlow AI. Built with Next.js, FastAPI, and Gemini.
        </div>
      </footer>
    </div>
  )
}
