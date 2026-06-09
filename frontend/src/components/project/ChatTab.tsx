"use client"
import { useState, useRef, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { chatApi } from "@/lib/api/chat"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Message } from "@/types"
import { Send, Bot, User, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"

export function ChatTab({ projectId }: Readonly<{ projectId: string }>) {
  const [input, setInput] = useState("")
  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([])
  const [showScrollTop, setShowScrollTop] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const isUserScrolledUp = useRef(false)
  const qc = useQueryClient()

  const { data: history = [] } = useQuery({
    queryKey: ["chat", projectId],
    queryFn: () => chatApi.history(projectId),
  })

  const { mutate: ask, isPending } = useMutation({
    mutationFn: (question: string) => chatApi.ask(projectId, question),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["chat", projectId] })
      setOptimisticMessages([])
    },
  })

  const messages = [...history, ...optimisticMessages]

  useEffect(() => {
    if (!isUserScrolledUp.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    isUserScrolledUp.current = false
    
    // Add user message optimistically
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: input,
      created_at: new Date().toISOString(),
    }
    setOptimisticMessages([...optimisticMessages, userMessage])
    
    ask(input)
    setInput("")
  }

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleScroll = () => {
    const el = scrollContainerRef.current
    if (!el) return
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    isUserScrolledUp.current = distFromBottom > 80
    setShowScrollTop(el.scrollTop > 100)
  }

  return (
    <div className="relative flex flex-col h-full">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4"
      >
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
            <Bot className="w-10 h-10" />
            <p>Ask anything about this content</p>
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-3 mb-4",
              msg.role === "user" ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
              msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
            )}>
              {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={cn(
              "max-w-[75%] rounded-2xl px-4 py-2 text-sm",
              msg.role === "user"
                ? "bg-primary text-primary-foreground rounded-tr-none"
                : "bg-muted rounded-tl-none"
            )}>
              {msg.content}
            </div>
          </div>
        ))}
        {isPending && (
          <div className="flex gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-muted rounded-2xl rounded-tl-none px-4 py-2">
              <span className="flex gap-1">
                <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-foreground/40 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {showScrollTop && (
        <div className="absolute bottom-24 right-4 z-10">
          <Button
            size="icon"
            variant="outline"
            onClick={scrollToTop}
            className="rounded-full shadow-md"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
        </div>
      )}

      <div className="border-t p-4 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this content..."
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
        />
        <Button onClick={handleSend} disabled={isPending || !input.trim()}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}